// The music: the page plays what the program's picture says, and
// decides nothing. A picture's metadata id="music" says what to play
// (lib/Music) and how loud (lib/Mode: the sound strip's level):
//   music('set', 'calm-A calm-B calm-80bpm-A ... explore-C ...')
//   bridge('release', 14.25, 2.25, 11.25)   (only when the set changes)
//   fade()                                  (or this: no bridge)
//   ready('bridge-release', 'calm-A', ...)  (fetched ahead: what a change could need)
//   seconds('calm', 26.666667, 8)
//   seconds('calm-80bpm', 24.0, 8)
//   volume(0.6)
// The plan's phrases (music/VERSION-PHRASE.ogg; a version is a set or
// one of its tempos) play back to back, each for exactly the seconds
// its version's line gives (in that many bars), scheduled on the audio
// clock so they join without a gap, round and round. A new plan with
// a bridge changes fast: at the playing phrase's next bar line it
// fades out (0.75 s) while the bridge (music/bridge-NAME.ogg) starts,
// its lead-in swelling over the fade; at the bridge's handoff the new
// plan's first phrase comes in (a 0.3 s fade-in), the bridge's tail
// ringing under it. A new plan with fade() changes as fast with no
// bridge: at the next bar line the phrase playing fades out and the new
// plan's first phrase comes in at once (the same 0.3 s fade-in). A new
// plan with neither starts where the phrase playing ends. A new volume alone is a short ramp. Browsers let sound
// start only after a key or a click: the first one starts it. A phrase
// that cannot be fetched or decoded (a browser without Opus) is
// silence, and nothing is said.
//
// A character's voice (a talk's greeting, D113): a picture's metadata
// id="voice" says voice('art/NAME.ogg') while the words it speaks are
// up. When it first appears it is heard once, at the sound strip's
// level, and the moving picture shown with it (the portrait) is shown
// afresh from its start (a new in-memory copy: an animated image shown
// again at the same address would not start over), so the two begin
// together. A replay of it (the greeting's replay button, D116) numbers
// the line, voice('art/NAME.ogg', N): a new line, so heard again, the
// picture again from its start. A workaround: the board player has no voice call
// (docs/xetal-extensions-asks.md).

const AHEAD = 2;    // seconds before a phrase ends that the next is scheduled
const FADE = 0.75;  // the fade out at a bridge
const FADE_IN = 0.3;

export function music(faced = () => {}) {
  let ctx = null, gain = null;
  let line = '';      // the last metadata seen
  let want = null;    // the plan it says
  let volume = 0;     // and how loud
  let now = null;     // the plan playing
  let index = 0;      // its next phrase
  let next = 0;       // when that phrase starts, on the audio clock
  let bridged = { name: '', at: 0 };  // the last bridge played, for tests
  let ready = [];     // the sounds a change could need: fetched ahead
  const sounding = [];  // the phrases scheduled: { source, level, start, end, bar }
  const buffers = new Map();
  let heard = [];     // the phrases scheduled last: { name, step, start, seconds }
  let voiced = '';    // the voice line last seen ('' none): its name and number
  let spoken = null;  // the last voice heard, for tests: { name, at }
  let face = null;    // the moving picture shown with it: { href, url }
  const faces = new Map();  // a moving picture's address: its bytes, fetched once

  const parse = (text) => {
    const m = /music\('([^']*)', '([^']*)'\)/.exec(text);
    if (!m) return null;
    const seconds = {}, bars = {};
    for (const [, v, s, b] of text.matchAll(/seconds\('([^']*)', ([\d.]+)(?:, (\d+))?\)/g)) { seconds[v] = +s; bars[v] = +(b || 8); }
    const b = /bridge\('([^']*)', ([\d.]+), ([\d.]+), ([\d.]+)\)/.exec(text);
    const plan = m[2].split(' ');
    const version = (t) => t.replace(/-[^-]*$/, '');
    return {
      set: m[1], plan, key: `${m[1]} ${m[2]}`,
      length: plan.map((t) => seconds[version(t)] || 0),
      bar: plan.map((t) => (seconds[version(t)] || 0) / (bars[version(t)] || 8)),
      bridge: b ? { name: b[1], seconds: +b[2], lead: +b[3], handoff: +b[4] }
        : /^fade\(\)$/m.test(text) ? { name: 'fade', seconds: 0, lead: 0, handoff: 0 } : null,
    };
  };
  // A sound, fetched and decoded once (null until it is; false if it
  // cannot be).
  const load = (name) => {
    if (!buffers.has(name)) {
      buffers.set(name, null);
      fetch(`music/${name}.ogg`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((b) => ctx.decodeAudioData(b))
        .then((sound) => buffers.set(name, sound), () => buffers.set(name, false));
    }
    return buffers.get(name);
  };
  // Play a sound from a time, for so long, through a level of its own;
  // a phrase is remembered so a bridge can fade it.
  const play = (sound, when, seconds, fadeIn, bar) => {
    const source = ctx.createBufferSource();
    source.buffer = sound;
    const level = ctx.createGain();
    if (fadeIn) { level.gain.setValueAtTime(0, when); level.gain.linearRampToValueAtTime(1, when + fadeIn); }
    source.connect(level);
    level.connect(gain);
    source.start(when, 0, seconds);
    if (bar) sounding.push({ source, level, start: when, end: when + seconds, bar });
  };
  // The fast change: the phrases playing fade out at the next bar line
  // (those not begun are stopped), the bridge starts there, and the new
  // plan's first phrase at its handoff (at once for the fade: no bridge).
  const cross = (plan, bridge, first, t) => {
    const playing = sounding.filter((s) => s.end > t);
    const current = playing.find((s) => s.start <= t) || playing[0];
    const at = current ? current.start + Math.ceil((t - current.start) / current.bar) * current.bar : t;
    for (const s of playing) {
      if (s.start >= at) { s.source.stop(at); continue; }
      s.level.gain.setValueAtTime(1, at);
      s.level.gain.linearRampToValueAtTime(0, at + FADE);
      s.source.stop(at + FADE + 0.05);
    }
    sounding.length = 0;
    if (bridge) play(bridge, at, bridge.duration, 0, 0);
    const seconds = Math.min(plan.length[0] || first.duration, first.duration);
    const start = at + plan.bridge.handoff;
    play(first, start, seconds, FADE_IN, plan.bar[0]);
    now = plan; index = 1 % plan.plan.length; next = start + seconds;
    heard = [...heard.slice(-2), { name: plan.plan[0], step: 1, steps: plan.plan.length, start, seconds }];
    bridged = { name: plan.bridge.name, at };
  };
  // Schedule the next phrase when the one playing is about to end; a
  // new plan with a bridge, as soon as its sounds are here.
  const tick = () => {
    if (!ctx || !want) return;
    if (!now && volume === 0) return; // silent: nothing to fetch yet
    if (now) for (const r of ready) load(r); // ahead, once each (load keeps them)
    const t = ctx.currentTime;
    if (now && now.key !== want.key && want.bridge) {
      const fade = want.bridge.name === 'fade';
      const bridge = fade ? true : load(`bridge-${want.bridge.name}`), first = load(want.plan[0]);
      for (const p of new Set(want.plan.slice(1, 4))) load(p);
      if (bridge && first) return cross(want, fade ? null : bridge, first, t + 0.05);
      if (bridge !== false && first !== false) return; // not here yet
    }
    if (now && t < next - AHEAD) return;
    const plan = now && now.key === want.key ? now : want;
    const at = plan === now ? index : 0;
    for (const p of new Set(plan.plan.slice(at, at + 4))) load(p);
    const sound = load(plan.plan[at]);
    if (sound === false) return; // cannot be played: silence
    if (!sound) return;          // not here yet: the next tick
    now = plan;
    const when = Math.max(next, t + 0.05);
    const seconds = Math.min(plan.length[at] || sound.duration, sound.duration);
    for (let i = sounding.length - 1; i >= 0; i--) if (sounding[i].end < t) sounding.splice(i, 1);
    play(sound, when, seconds, 0, plan.bar[at] || seconds);
    next = when + seconds;
    heard = [...heard.slice(-2), { name: plan.plan[at], step: at + 1, steps: plan.plan.length, start: when, seconds }];
    index = (at + 1) % plan.plan.length;
  };
  setInterval(tick, 250);

  // A voice first seen: its sound and its moving picture fetched (once
  // each), then both started at once.
  const speak = (name, href, line) => {
    if (!buffers.has(name)) {
      buffers.set(name, fetch(name)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((b) => (ctx ? ctx.decodeAudioData(b) : null))
        .catch(() => null));
    }
    if (href && !faces.has(href)) faces.set(href, fetch(href).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
    Promise.all([buffers.get(name), href ? faces.get(href) : null]).then(([sound, blob]) => {
      if (voiced !== line) return; // gone before it was here
      if (face) URL.revokeObjectURL(face.url);
      face = blob ? { href, url: URL.createObjectURL(blob) } : null;
      if (sound && ctx) {
        const source = ctx.createBufferSource();
        source.buffer = sound;
        source.connect(gain);
        source.start(ctx.currentTime + 0.02);
      }
      spoken = { name, at: ctx ? ctx.currentTime : 0, sounded: !!(sound && ctx) };
      faced();
    });
  };

  // Sound starts with the first key or click.
  const wake = () => {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      ctx = new Context();
      gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    tick();
  };
  for (const e of ['keydown', 'pointerdown']) window.addEventListener(e, wake, { capture: true });

  return {
    // The picture shown: its music lines, if they have changed.
    show(svg) {
      const m = /<metadata id="voice">voice\('([^']*)'(?:, \d+)?\)<\/metadata>/.exec(svg);
      const v = m ? m[0] : '';
      if (v !== voiced) {
        voiced = v;
        // the copy shown with the last line goes at once: the picture
        // drawn keeps its own address until the new copy is here
        if (face) { URL.revokeObjectURL(face.url); face = null; }
        if (v) speak(m[1], (/class="portrait" href="([^"]*)"/.exec(svg) || ['', ''])[1], v);
      }
      const text = (svg.match(/<metadata id="music">([\s\S]*?)<\/metadata>/) || ['', ''])[1];
      if (text === line) return;
      line = text;
      want = parse(text);
      ready = ((/^ready\(([^)]*)\)$/m.exec(text) || ['', ''])[1].match(/[^', ]+/g)) || [];
      volume = +((/volume\(([\d.]+)\)/.exec(text) || ['', '0'])[1]);
      if (gain) gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.1);
    },
    // The moving picture to show afresh in the picture, while its voice
    // line is up: { href, url }, or null.
    face: () => (voiced ? face : null),
    // For tests: the last voice heard.
    spoken: () => spoken,
    // For tests and the debug panel: the line, what is playing (the set,
    // the phrase sounding), and the last bridge played.
    state: () => {
      const t = ctx ? ctx.currentTime : 0;
      const on = heard.filter((h) => h.start <= t).pop();
      const phrase = on ? { name: on.name, step: on.step, steps: on.steps, into: t - on.start, seconds: on.seconds } : null;
      return { line, volume, playing: now ? now.set : '', index, running: !!ctx && ctx.state === 'running', phrase, bridge: bridged.name, bridgeAt: bridged.at, clock: t };
    },
  };
}
