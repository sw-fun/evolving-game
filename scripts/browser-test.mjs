#!/usr/bin/env node
// Test the built page (web/dist; run scripts/web.sh first) in headless
// Chrome, over the DevTools protocol with Node's own WebSocket (no
// packages): the page starts and says so; the scene is drawn in 3D by
// the board player (a canvas: terrain, water, light, the built tiles,
// the walker); ticks move the
// walker; a real click on the bridge reaches the program, which names
// the tile; a real space bar stops the walker; the flat picture alone
// (?flat) takes the same click; nothing is asked of another site; the
// page fits its window at three sizes; the footer is one line naming
// the build; Help says how to play in the game's words; About says what
// this is and names the four pins; the Sources dialog shows the game's own files as
// X_eTaL renders them, colored, in JuliaMono (the font is the one thing
// taken from another site, and only then). Then a
// screen capture of the walker on the bridge is written to
// images/screencapture.png.
//   scripts/browser-test.mjs [--no-capture] [--dir pages] [--url https://...] [--look NAME]
// --look NAME writes the capture to images/look/NAME.png instead (the
// look's before and after pictures, docs/look.md).
// --dir tests another built directory (pages/, as it will be served);
// --url a deployed site instead (no local server).
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : null; };
const dist = join(root, arg("--dir") || "web/dist");
const live = arg("--url") ? arg("--url").replace(/\/?$/, "/") : null;
if (!live && !existsSync(join(dist, "index.html"))) { console.error(`browser-test: no ${dist} (just web, or just pages)`); process.exit(1); }
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const capture = !process.argv.includes("--no-capture") && !arg("--url");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freePort = () => new Promise((r) => { const s = createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const webPort = await freePort(), cdpPort = await freePort();
// Served under a path, as GitHub Pages serves it: the site must not
// assume it is at the root.
const base = live || `http://127.0.0.1:${webPort}/evolving-game/`;
const served = mkdtempSync(join(tmpdir(), "evolving-game-site-"));
if (!live) (await import("node:fs")).symlinkSync(dist, join(served, "evolving-game"));
const server = live ? { kill() {} } : spawn(join(root, ".venv/bin/python"), ["-m", "http.server", String(webPort), "--bind", "127.0.0.1", "--directory", served], { stdio: "ignore" });
const profile = mkdtempSync(join(tmpdir(), "evolving-game-chrome-"));
const browser = spawn(chrome, ["--headless=new", "--mute-audio", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars",
  `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, "--window-size=1280,800", "about:blank"], { stdio: "ignore" });
let failed = 0;
const done = async (code) => {
  server.kill();
  const exited = new Promise((r) => browser.once("exit", r));
  browser.kill();
  await exited;
  // Chrome may still be writing its profile as it goes: try again, and
  // a temporary directory left behind is not a failed test
  for (const dir of [profile, served]) {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* left for the system to clear */ }
  }
  process.exit(code);
};
const check = (ok, what) => { console.log(`${ok ? "ok" : "FAIL"}: ${what}`); if (!ok) failed += 1; };

// The DevTools connection to the page.
let target = null;
for (let i = 0; i < 100 && !target; i++) {
  await sleep(100);
  try { target = (await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ }
}
if (!target) { console.error("browser-test: Chrome did not start"); await done(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let next = 0;
const waiting = new Map(), asked = [];
ws.addEventListener("message", (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg.result || msg); waiting.delete(msg.id); }
  if (msg.method === "Network.requestWillBeSent") asked.push(msg.params.request.url);
});
const send = (method, params = {}) => new Promise((r) => { const id = ++next; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const page = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
const until = async (expression, ms = 20000) => {
  for (let t = 0; t < ms; t += 100) { if (await page(expression)) return true; await sleep(100); }
  return false;
};
const open = async (query, level = "3") => {
  await send("Page.navigate", { url: base + query });
  const ready = await until("document.title.endsWith(': ready')");
  // the castle opens with its splash and then the front door: any key
  // goes on, and a profile "test" (made, or chosen if it is there) plays
  // as a defender (both checked once, below)
  if (ready && await page("!!document.querySelector('#flat svg#splash')")) await page("window.game.feed('key space'), 1");
  if (ready && await page("!!document.querySelector('#flat svg#front')")) await enter(level);
  return ready;
};
// Through the front door as the profile "debug" (which plays on the
// map of every venue), a Soldier, defending at Normal (or the
// difficulty given, 1 Novice to 5 Impossible): made new, or chosen when
// the save has it.
const enter = async (level = "3") => {
  const fresh = !(await page("document.querySelector('#flat svg').textContent")).includes("Debug of ");
  const keys = fresh ? ["enter", "1", "d", "e", "b", "u", "g", "enter", "1", "5", "1", "1", level] : ["1", "1", "1", level];
  for (const k of keys) await page(`window.game.feed('key ${k}'), 1`);
};
const key = async (type, k, code, n) => send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: n, nativeVirtualKeyCode: n });
// The caption the program wrote in its picture.
// (the picture's other words, labels over its pieces, are centered: text-anchor)
const caption = () => page("[...document.querySelectorAll('#flat svg text:not([text-anchor])')].map((x) => x.textContent).join(' ')");
// Where a point of the picture is in the window (the picture is fitted
// whole into the stage, about its middle).
const where = (x, y) => page(`(() => {
  const r = document.getElementById('stage').getBoundingClientRect();
  const [w, h] = document.querySelector('#flat svg').getAttribute('viewBox').split(' ').slice(2).map(Number);
  const fit = Math.min(r.width / w, r.height / h);
  return [r.left + r.width / 2 + (${x} - w / 2) * fit, r.top + r.height / 2 + (${y} - h / 2) * fit];
})()`);
const click = async (x, y) => {
  const [cx, cy] = await where(x, y);
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: cx, y: cy, button: "left", clickCount: 1 });
};
// W held (the walk's held-key command) until the caption says the
// walker has got where a check wants, or four times the usual wait:
// the page's ticks run on the wall clock, so a fixed wait is flaky.
const hold = async (ms, done) => {
  await page("window.game.feed('choose 2 87'), 1");
  const end = Date.now() + ms * 4;
  await sleep(ms);
  while (!done(await caption()) && Date.now() < end) await sleep(100);
  await page("window.game.feed('choose 3 87'), 1");
};
const space = async () => {
  for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: " ", code: "Space", windowsVirtualKeyCode: 32, text: type === "keyDown" ? " " : undefined });
};

await send("Page.enable");
await send("Network.enable");

// 3D, the clock held: events are given here.
check(await open("?hold&game=walk&fresh"), "the page starts and says it is ready");
check((await page("document.title")) === "Evolving Game: Walk: ready", "its title is X_eTaL's (Evolving Game: Walk)");
check(await page("!!document.querySelector('#view canvas')"), "the board player made a canvas");
await sleep(300);
const count = await page("window.game.player().count()");
check(count && count.terrains === 2 && count.terrainTriangles > 1600 && count.water === 1 && count.beyond === 1 && count.lights === 3 && count.tiles === 22 && count.pieces === 1,
  `the scene is drawn: the ground and the band round it, ground beyond, the river, the light, 22 built tiles, the walker (${JSON.stringify(count)})`);
check(await until("window.game.player().count().models === 1", 8000), "the walker is its model (models/walker.glb), not a plain shape");
check(await until("window.game.skins().parts > 0 && window.game.skins().textures.includes('stone')", 8000), `the pieces made with Sculta wear their textures, laid on by material name (${JSON.stringify(await page("window.game.skins()"))})`);
check(await page("Promise.all(['snowman', 'christmas-tree', 'candy-cane', 'snowflake', 'sleigh', 'elf', 'reindeer', 'santa', 'santas-village'].map((m) => fetch(`models/${m}.glb`).then((r) => r.ok))).then((all) => all.every(Boolean))"), "the page serves the holiday pieces made with Bob (models/NAME.glb)");
check((await caption()).startsWith("Row 20, column 4; 37 steps to walk, 0 walked. Space stops and starts"), "the walker starts at the entrance, and the program says how to play");
await page("window.game.feed('tick 1'), window.game.feed('tick 1'), 1");
check((await caption()).includes("5 walked"), "two seconds of ticks walk it five tiles");
await click(364, 221);
check((await caption()).includes("Pointing at row 10, column 7: bridge."), "a click on the bridge reaches the program, which names the tile");
await space();
check((await caption()).includes("Stopped."), "the space bar stops the walker");
check(await page("getComputedStyle(document.querySelector('#flat .flat')).display === 'none'"), "the flat board is hidden behind the 3D one");

// The footer, a line: whose it is, the license, the repository, the
// README, the build (host, commit, time).
const footer = await page("document.querySelector('footer').textContent.replace(/\\s+/g, ' ')");
check(/Copyright \(c\) 2026 Michael A Wright/.test(footer) && footer.includes("MIT License"), "the footer says whose it is and its license");
const links = await page("[...document.querySelectorAll('footer a')].map((a) => [a.textContent, a.href, a.target])");
check(links.length === 3 && links.every((l) => l[1].startsWith("https://github.com/sw-fun/evolving-game") && l[2] === "_blank"), `it links to the license, the repository and the README, as external links (${links.map((l) => l[0]).join(", ")})`);
check(/Build: \S+ [0-9a-f]{7} 20\d\d-\d\d-\d\dT/.test(footer), "it names the build: host, commit and time");
check(await page("document.querySelector('footer').getBoundingClientRect().height < 40"), "the footer is one line at this width");
// Help: how to play, in the game's own words; Escape closes it, and a
// key pressed while it is open is not the game's.
const said = await caption();
await page("document.getElementById('open-help').click(), 1");
check(await page("document.getElementById('help').open"), "the Help button opens a dialog");
const helped = await page("[...document.querySelectorAll('#help-text p')].map((p) => p.textContent)");
check(helped.length === 4 && helped[2].startsWith("Space: stop the walker"), `it says how to play, as the game says it (${helped.length} lines)`);
await space();
check((await caption()) === said, "the space bar is not the game's while a dialog is open");
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
check(!(await page("document.getElementById('help').open")), "Escape closes it");
// About: what this is, who draws it, thanks, links, the pins.
await page("document.getElementById('open-about').click(), 1");
check(await page("document.getElementById('about').open"), "the About button opens a dialog");
const about = await page("document.getElementById('about').textContent.replace(/\\s+/g, ' ')");
check(["X_eTaL", "WebAssembly", "Three.js", "Bob", "Sculta", "Blender", "JuliaMono", "decides nothing", "holidays", "why I use X_eTaL"].every((w) => about.includes(w)), "it says what runs here, what draws it and whose work it stands on");
for (const pin of ["XETAL", "EXTENSIONS", "GAMES", "LIBRARIES"]) {
  const sha = readFileSync(join(root, `${pin}_COMMIT`), "utf8").slice(0, 7);
  check(about.includes(sha), `it names the pin ${pin}_COMMIT (${sha})`);
}
check(await page("[...document.querySelectorAll('#about a')].every((a) => a.target === '_blank' && a.rel.includes('noopener'))"), "its links are external links");
check(await page("(() => { const d = document.getElementById('about'), r = d.getBoundingClientRect(), last = d.querySelector('.prose').lastElementChild.getBoundingClientRect(); return r.bottom <= innerHeight && r.bottom - last.bottom < 40; })()"), "it fits the window, and is as tall as what it says");
await page("document.getElementById('about').close(), 1");

// The sources: a dialog showing the game's own files, X_eTaL drawn as
// X_eTaL renders it (decorated, colored by token, in JuliaMono), the
// whole file.
const before = asked.length;
await page("document.getElementById('open-sources').click(), 1");
await sleep(200);
check(await page("document.getElementById('sources').open"), "the Sources button opens a dialog");
const names = await page("[...document.querySelectorAll('#files button')].map((b) => b.textContent)");
check(["play.xtl", "Walking.xtl", "Mode.xtl", "View.xtl", "bridge.toml"].every((n) => names.includes(n)), `it lists the game's files (${names.length})`);
const shown = () => page("document.getElementById('source').textContent");
const typed = readFileSync(join(root, "games/walk/play.xtl"), "utf8");
check((await shown()).split("\n").length === typed.split("\n").length, `play.xtl is shown first, every line of it (${typed.split("\n").length - 1})`);
check((await shown()).includes("u\u0332se<") && !(await shown()).includes("u_se<"), "as X_eTaL renders it: u_se< is drawn with its u underlined");
const colors = await page("['c-builtin', 'c-libfunc', 'c-string', 'c-doc'].map((c) => { const s = document.querySelector('#source .' + c); return s ? getComputedStyle(s).color : ''; })");
check(colors.every((c) => c) && new Set(colors).size === 4, `colored by the kind of token (${colors.join(" ")})`);
check((await page("getComputedStyle(document.getElementById('source')).fontFamily")).startsWith("JuliaMono"), "in JuliaMono");
check(await page("(() => { const s = document.getElementById('source'); return s.clientHeight > 300 && s.scrollHeight >= s.clientHeight; })()"), "the pane is tall enough to read a file in");
await page("[...document.querySelectorAll('#files button')].find((b) => b.textContent === 'bridge.toml').click(), 1");
check((await shown()) === readFileSync(join(root, "games/walk/bridge.toml"), "utf8"), "data (bridge.toml) is shown as it is");
if (!process.argv.includes("--offline")) check(await until("document.fonts.check('14px JuliaMono')", 15000), "the font arrives");
const font = "https://cdnjs.cloudflare.com/ajax/libs/juliamono/0.63.2/JuliaMono-Regular.woff2";
const outside = asked.slice(before).filter((u) => !u.startsWith(base) && !u.startsWith("data:"));
check(outside.every((u) => u === font), `the sources ask another site for the font only${outside.length ? "" : " (not asked yet)"}`);
await page("document.getElementById('sources').close(), 1");

// The page fits its window at three sizes: nothing scrolls.
for (const [w, h] of [[1280, 800], [800, 600], [420, 760]]) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await sleep(150);
  const fits = await page("document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight && document.getElementById('stage').clientHeight > 100");
  check(fits, `the page fits a window of ${w} by ${h}`);
}
// back to the usual window, captured or not
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

// The walker on the bridge, for the README.
if (capture) {
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await open("?hold&game=walk&fresh");
  await page("(() => { for (let i = 0; i < 212; i++) window.game.feed('tick 0.05'); return 1; })()");
  await sleep(600);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const to = arg("--look") ? `images/look/${arg("--look")}.png` : "images/screencapture.png";
  mkdirSync(join(root, dirname(to)), { recursive: true });
  writeFileSync(join(root, to), Buffer.from(shot.data, "base64"));
  check((await caption()).startsWith("Row 10, column 7"), "the capture shows the walker on the bridge (images/screencapture.png)");
}

// The castle: what the page starts with. The map shows the places found;
// a real click on a marker goes into its game; the Map button comes
// back; a place not built yet says what it will be and can be called
// done, which is then counted; ?debug shows every place.
check(await open("?hold&fresh"), "the page starts with the castle");
check((await page("document.title")) === "Evolving Game: The castle: ready", "its title is the castle's");
check((await caption()).startsWith("The castle and its country: 6 of 26 places known, 0 won. Gold 0, experience 0."), "the map shows six places to begin with, and your gold and experience");
await sleep(300);
check((await page("window.game.player().count().pieces")) === 6, "each a marker on the map");
check((await page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).join('|')")).includes("2 The battlefield on foot"), "with its number and name written over it");
// The music: the picture names it (lib/Music); the page serves and
// decodes its phrases at the length the program gives (headless Chrome
// may play no sound: that is not asked).
const tune = () => page("(document.querySelector('#flat svg metadata#music') || {}).textContent || ''");
check(/^music\('calm', 'calm-A( [a-z0-9]+-[A-Za-z0-9-]+)+'\)\nready\('[^)]*'\)\n(seconds\('[a-z0-9-]+', [\d.]+, \d+\)\n)+status\('atlas', '', 'debug'\)\nvolume\(0\.0\)$/.test(await tune()) && (await tune()).includes("seconds('calm', 26.666667, 8)"), `the map's picture names its music: a plan from the calm set's A, each version's seconds, the default loudness (${(await tune()).slice(0, 40)}...)`);
check(await page("window.game.music().line === (document.querySelector('#flat svg metadata#music') || {}).textContent"), "and the page has read it");
const decoded = await page(`fetch('music/calm-A.ogg').then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
  .then((b) => new OfflineAudioContext(2, 48000, 48000).decodeAudioData(b)).then((s) => s.duration, (e) => -1)`);
check(Math.abs(decoded - 26.666667) < 0.05, `the page serves its first phrase (music/calm-A.ogg), which decodes to the phrase's length (${decoded} s)`);
const faster = await page(`fetch('music/battle-132bpm-A.ogg').then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
  .then((b) => new OfflineAudioContext(2, 48000, 48000).decodeAudioData(b)).then((s) => s.duration, (e) => -1)`);
check(Math.abs(faster - 29.090907) < 0.05, `and a phrase in another tempo (music/battle-132bpm-A.ogg) decodes to its length (${faster} s)`);
// The sound strip every picture has (lib/Mode, lib/View): a new game is
// at volume 1, muted (front.toml's sound). A click on its speaker, the
// keys ] and [, and - and + (or =), the keys its icons show, change the
// loudness the picture says.
check(await page("!!document.querySelector('#flat svg .sound [data-control=mute]')"), "the map's picture has the sound strip, muted at first");
const speaker = await page("(() => { const r = document.querySelector('#flat svg .sound [data-control=mute] rect').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: speaker[0], y: speaker[1], button: "left", clickCount: 1 });
check(/volume\(0\.1\)$/.test(await tune()) && (await caption()).startsWith("The castle and its country"), "a click on its speaker plays it at 1 of 10, and the map is not clicked");
for (const type of ["keyDown", "keyUp"]) await key(type, "]", "BracketRight", 221);
check(/volume\(0\.2\)$/.test(await tune()) && (await page("document.querySelector('#flat svg .sound').textContent")).includes("2"), "the key ] makes the music louder: 2 of 10, on the strip and in the music");
for (const type of ["keyDown", "keyUp"]) await key(type, "+", "Equal", 187);
const plus = await tune();
for (const type of ["keyDown", "keyUp"]) await key(type, "-", "Minus", 189);
const minus = await tune();
for (const type of ["keyDown", "keyUp"]) await key(type, "=", "Equal", 187);
check(/volume\(0\.3\)$/.test(plus) && /volume\(0\.2\)$/.test(minus) && /volume\(0\.3\)$/.test(await tune()), "+ makes it louder, - quieter, and = (the + key unshifted) louder");
for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: speaker[0], y: speaker[1], button: "left", clickCount: 1 });
check(/volume\(0\.0\)$/.test(await tune()), "a click on its speaker mutes it");
for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: speaker[0], y: speaker[1], button: "left", clickCount: 1 });
for (const type of ["keyDown", "keyUp"]) await key(type, "[", "BracketLeft", 219);
check(/volume\(0\.2\)$/.test(await tune()), "clicked again it plays, and [ makes it quieter");
// A person's click: the picture is drawn again between the press and the
// release (every tick draws it), and the strip still takes it.
const louder = await page("(() => { const r = document.querySelector('#flat svg .sound [data-control=up] rect').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: louder[0], y: louder[1], button: "left", clickCount: 1 });
await page("(() => { document.getElementById('flat').innerHTML = window.game.picture(); return 1; })()");
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: louder[0], y: louder[1], button: "left", clickCount: 1 });
check(/volume\(0\.3\)$/.test(await tune()), "its + takes a click whose press and release land on two drawings of the picture");
for (const type of ["keyDown", "keyUp"]) await key(type, "[", "BracketLeft", 219);
// The front door's Settings and the strip are one sound: a change in
// Settings is heard with the very key that made it. (Leave the map for
// the profile's home, Settings, down to the music's volume, Left; then
// back and on to the map: Back, play, defend, Normal.)
for (const k of ['choose 0 0', 'key 5', 'key down', 'key down', 'key down', 'key down']) await page(`window.game.feed('${k}'), 1`);
const loudBefore = await page("window.game.music().volume");
await page("window.game.feed('key left'), 1");
check(loudBefore === 0.2 && (await page("window.game.music().volume")) === 0.1 && (await caption()).includes("Music volume: 1 of 10"), `in Settings, Left on the music's volume is heard at once (${loudBefore} to ${await page("window.game.music().volume")})`);
for (const k of ['key 7', 'key 1', 'key 1', 'key 3']) await page(`window.game.feed('${k}'), 1`);
check(/volume\(0\.1\)$/.test(await tune()), `back on the map the sound is the one Settings left (F68: ${(await tune()).slice(-12)})`);
// One sound for the whole game (F68): muted with the key \ on the map,
// it stays muted in a place and back on the map, its volume kept.
for (const type of ["keyDown", "keyUp"]) await key(type, "\\", "Backslash", 220);
check(/volume\(0\.0\)$/.test(await tune()), "the key \\ mutes the music on the map");
await click(190, 195);
check((await caption()).includes("W A S D walk"), "a click on the far end of the second place's name goes into the battlefield on foot");
check(/^music\('explore', 'explore-A /.test(await tune()), "where the explore set plays");
check(/volume\(0\.0\)$/.test(await tune()), "still muted there (F68)");
// The debug panel: the key ` shows what is playing, from the program's
// own status line (mode, place, profile) and the music player; again
// hides it.
for (const type of ["keyDown", "keyUp"]) await key(type, "`", "Backquote", 192);
const shownDebug = await page("window.game.debug()");
check(/mode +roam/.test(shownDebug) && /place +on-foot/.test(shownDebug) && /profile +debug/.test(shownDebug) && /music +explore/.test(shownDebug) && !(await page("document.getElementById('debug').hidden")), "the key ` shows the debug panel: the mode, the place, the profile and the music");
for (const type of ["keyDown", "keyUp"]) await key(type, "`", "Backquote", 192);
check(await page("document.getElementById('debug').hidden") && (await caption()).includes("W A S D walk"), "and hides it, the game not given the key");
await page("document.getElementById('leave').click(), 1");
check((await caption()).startsWith("The castle and its country: 6 of 26"), "the Map button comes back to the map");
check(/volume\(0\.0\)$/.test(await tune()), "still muted back on the map (F68)");
for (const type of ["keyDown", "keyUp"]) await key(type, "\\", "Backslash", 220);
check(/volume\(0\.1\)$/.test(await tune()), "and \\ again plays it at the volume it had");
// Leaving a battle changes the music fast: once the battle's set is
// playing, the map's lines name a bridge (left: release), and the page
// fades the battle out at its next bar line and plays the bridge
// there, the map's calm A at the bridge's handoff.
await page("window.game.feed('choose 1 1'), 1");
check(await until("window.game.music().playing === 'battle'", 40000), "the first bridge's battle music plays");
// left with at least 8 s of the battle's phrase still to play, so the
// bridge coming well before that end is the fast change, not the old
// wait for the phrase to end (a loaded machine fetches and decodes the
// bridge slowly: a fixed bar's wait was flaky)
// The wait and the leaving are one call, so the time measured is the
// page's own: (seconds of the phrase to go, the audio clock) when left.
const leaveWith = (playing) => page(`new Promise((done) => {
  const end = Date.now() + 40000;
  const go = () => {
    const m = window.game.music(), p = m.phrase;
    if (p && p.name.startsWith('${playing}-') && p.seconds - p.into > 8) { window.game.feed('choose 0 0'); return done([p.seconds - p.into, m.clock]); }
    if (Date.now() > end) return done([0, 0]);
    setTimeout(go, 100);
  };
  go();
})`);
const [remaining, leftAt] = await leaveWith("battle");
check((await tune()).includes("bridge('release', 14.25, 2.25, 11.25)"), "left, the map's music lines name the bridge release");
check(await until("window.game.music().bridge === 'release'", 5000), "the page plays the bridge at once");
const bridgeAt = await page("window.game.music().bridgeAt");
check(bridgeAt - leftAt < remaining - 4, `at the battle's next bar line, not its phrase's end (${(bridgeAt - leftAt).toFixed(2)} s after leaving, ${remaining.toFixed(1)} s before the phrase's end)`);
check(await until("window.game.music().playing === 'calm'", 5000), "and the map's calm plan follows it");
// Leaving a walk changes the music as fast with no bridge to fit: the
// map's lines say fade(), and at the walk's next bar line its phrase
// fades out and the map's calm A comes in (left, as above, with at least
// 8 s of the walk's phrase to go).
await page("window.game.feed('choose 1 2'), 1");
check(await until("window.game.music().playing === 'explore'", 40000), "the walk's explore music plays");
const [walkLeft, walkLeftAt] = await leaveWith("explore");
check(/^fade\(\)$/m.test(await tune()) && !(await tune()).includes("bridge("), "left, the map's music lines name the fade, no bridge");
check(await until("window.game.music().bridge === 'fade'", 5000), "the page changes the music at once");
const fadeAt = await page("window.game.music().bridgeAt");
check(fadeAt - walkLeftAt < walkLeft - 4, `at the walk's next bar line, not its phrase's end (${(fadeAt - walkLeftAt).toFixed(2)} s after leaving, ${walkLeft.toFixed(1)} s before the phrase's end)`);
check(await until("window.game.music().playing === 'calm' && window.game.music().phrase.name.startsWith('calm-')", 8000), "and the map's calm plan comes in with it");
check(await open("?hold&debug&fresh"), "the page starts with ?debug");
check((await caption()).startsWith("The castle and its country: 26 of 26 places known"), "and every place is shown");
await page("window.game.feed('choose 1 7'), 1");
check((await caption()).startsWith("Siege Engineer (not built yet)."), "a place not built yet says what it will be");
check((await page("document.querySelectorAll('#flat svg text:not([text-anchor])').length")) === 3, "in three lines under the map");
await space();
check((await caption()).includes("1 won"), "called done, it is counted on the map");
check(/Gold 1, experience 2\./.test(await caption()), "and it brought a coin and some experience");
await page("window.game.feed('choose 1 17'), 1");
check((await caption()).startsWith("The hall of deeds of the Lowlands. Experience 2, gold 1. Quests 0 of 7; achievements 0 of 11."), "the hall of deeds shows experience, gold, quests and achievements");
check((await caption()).includes("[ ] Hold the bridge in summer") && (await caption()).includes("? ? ?"), "quests to do are named, achievements not earned are hidden");
// The hall is a page X_eTaL draws (D41): one long list in sections,
// so many lines in view, its own scroll bar; real keys and the wheel
// scroll it.
const hallText = "[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).join('|')";
check(/\|Common\. Quests 0 of 1; achievements 0 of 4\.\|/.test(await page(hallText)) && /\|Defender\. /.test(await page(hallText)) && /\|Attacker\. /.test(await page(hallText)), "in sections: Common, Defender, Attacker, each with its count");
check(await page("!!document.querySelector('#flat svg[data-scrolls] #scroll') && document.querySelectorAll('#flat svg > text').length === 21"), "only the lines in view are drawn (18), with a scroll bar");
check(await page("(() => { const s = document.querySelector('#flat svg').getBoundingClientRect(); const st = document.getElementById('stage').getBoundingClientRect(); const bar = document.querySelector('#scroll rect').getBoundingClientRect(); return s.top >= st.top - 1 && s.bottom <= st.bottom + 1 && [...document.querySelectorAll('#flat svg text')].every((x) => { const r = x.getBoundingClientRect(); return r.left >= s.left && r.right <= bar.left && r.bottom <= s.bottom; }); })()"), "the page fits the view, every line left of the scroll bar");
check((await caption()).includes("Lines 1 to 18 of 23."), "the first 18 lines of 23 are in view");
for (const type of ["keyDown", "keyUp"]) await key(type, "End", "End", 35);
check((await caption()).includes("Lines 6 to 23 of 23.") && (await caption()).includes("[ ] Walk the besiegers' camp"), "End scrolls to the attacker's last deeds");
const [mx, my] = await where(600, 400);
await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: mx, y: my, deltaX: 0, deltaY: -40 });
check(await until("window.game.picture().includes('Lines 3 to 20 of 23.')", 3000), "a notch of the mouse wheel up scrolls three lines");
for (const type of ["keyDown", "keyUp"]) await key(type, "Home", "Home", 36);
check((await caption()).includes("Lines 1 to 18 of 23."), "Home goes back to the top");
for (const type of ["keyDown", "keyUp"]) await key(type, "PageDown", "PageDown", 34);
check((await caption()).includes("Lines 6 to 23 of 23."), "Page Down goes a page down (to the end: the list is little more than a page)");
for (const type of ["keyDown", "keyUp"]) await key(type, "Home", "Home", 36);
await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: mx, y: my, deltaX: 0, deltaY: 40 });
check(await until("window.game.picture().includes('Lines 4 to 21 of 23.')", 3000), "and a notch down three lines down");
if (capture) {
  await sleep(500);
  const hall = await send("Page.captureScreenshot", { format: "png" });
  mkdirSync(join(root, "images/look"), { recursive: true });
  writeFileSync(join(root, "images/look/hall.png"), Buffer.from(hall.data, "base64"));
}
await space();
check((await caption()).startsWith("The castle and its country"), "a key goes back to the map");

// The three games taken from X_eTaL-games, each entered from the map:
// they draw themselves, so the page shows their picture flat.
// The dungeon opens with a card of its painting first.
for (const [n, says, key, shot, art] of [[10, "Steps 0 | Facing", "w", "maze", ""], [13, "HP 12", "d", "dungeon", "art/block-damp-torches.jpg"], [14, "Find the way out (the teal door)", "w", "raycaster", ""]]) {
  check(await open("?hold&debug&fresh"), `the map opens for venue ${n}`);
  await page(`window.game.feed('choose 1 ${n}'), 1`);
  if (art) {
    check(await page(`(() => { const i = document.querySelector('#flat svg image'); return !!i && i.getAttribute('href') === '${art}'; })()`), `venue ${n} opens with a card of ${art}`);
    check(await page(`fetch('${art}').then((r) => r.ok)`), "which the page serves");
    if (capture) {
      await sleep(800);
      const img = await send("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(root, `images/look/${shot}-card.png`), Buffer.from(img.data, "base64"));
    }
    await space();
  }
  check((await caption()).includes(says), `venue ${n} is a game, which says: ${says}`);
  // the dungeon's gear, a symbol each, for the next siege (F17, F56)
  if (n === 13) {
    check((await caption()).includes("Gear for the next siege: armor 0 ([), health kits 0 (%), revives 0 (*)"), "the dungeon says the gear carried, under its map");
    check(await page("['[', '%', '*'].every((g) => [...document.querySelectorAll('#flat svg text.entity')].some((t) => t.textContent === g))"), "and draws its gear on the floor as symbols: [ armor, % a health kit, * a revive");
    // F52: D held 1 s (twenty ticks fed while it is down) is five turns.
    const turns = async () => Number(((await caption()).match(/Turn (\d+)/) || [0, -1])[1]);
    const t0 = await turns();
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "d", code: "KeyD", windowsVirtualKeyCode: 68, nativeVirtualKeyCode: 68 });
    for (let i = 0; i < 20; i++) await page("window.game.feed('tick 0.05'), 1");
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "d", code: "KeyD", windowsVirtualKeyCode: 68, nativeVirtualKeyCode: 68 });
    check(t0 >= 0 && (await turns()) === t0 + 5, `in the dungeon D held 1 s is five turns (${t0} to ${await turns()})`);
    // F70, D79: G bribes the monsters; a fresh profile carries no gold,
    // and a real G says so under the map.
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "g", code: "KeyG", windowsVirtualKeyCode: 71, nativeVirtualKeyCode: 71, text: type === "keyDown" ? "g" : undefined });
    const bribe = "document.querySelector('#flat svg text.bribe')?.textContent || ''";
    check((await page(bribe)) === "The monsters want 50 gold; you carry 0.", `in the dungeon G with too little gold says so, under the map (${await page(bribe)})`);
  }
  // the second maze's chaser, seen ahead in the corridor at the start
  // and a dot on the mini map; its walls the castle's stone (F16)
  if (n === 14) {
    check(await page("!!document.querySelector('#flat svg g.chaser') && !!document.querySelector('#flat svg .chaser-dot')"), "the second maze draws its chaser among the walls and on the mini map");
    check(await page("[...document.querySelectorAll('#flat svg rect[fill^=\"rgb(\"]')].every((r) => { const [red, green, blue] = r.getAttribute('fill').slice(4, -1).split(',').map(Number); return Math.max(red, green, blue) - Math.min(red, green, blue) <= 16 || (green > red && blue > red); })"), "its walls are the castle's gray stone (the door alone a color)");
    // F70, D79: P drinks a potion of invincibility, a way bought through
    // the maze; a fresh profile carries none, and a real P says so.
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "p", code: "KeyP", windowsVirtualKeyCode: 80, nativeVirtualKeyCode: 80, text: type === "keyDown" ? "p" : undefined });
    const potion = "document.querySelector('#flat svg text.potion')?.textContent || ''";
    check((await page(potion)) === "No potion of invincibility: the market sells them", `in the second maze P with no potion says the market sells them, in the picture (${await page(potion)})`);
  }
  // the arrow keys as a player presses them (the user, 2026-11-26: "8
  // maze ... ignores arrow keys")
  if (n === 10) {
    // F70, D79: the gate maze offers a guide, at the foot of its picture
    const guide = "document.querySelector('#flat svg text.guide')?.textContent || ''";
    check((await page(guide)) === "G: hire a guide to the way out, 40 gold.", `the gate maze offers a guide, in the picture (${await page(guide)})`);
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "ArrowUp", code: "ArrowUp", windowsVirtualKeyCode: 38, nativeVirtualKeyCode: 38 });
    check((await caption()).includes("Steps 1"), `the gate maze takes the Up arrow: a step (${(await caption()).slice(0, 50)})`);
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40, nativeVirtualKeyCode: 40 });
    check((await caption()).includes("Steps 2"), `and the Down arrow: a step back, the second step (${(await caption()).slice(0, 30)})`);
    // F52: a key held goes on (lib/Held): the Right arrow held 0.6 s
    // (twelve ticks fed while it is down) turns you three times, the
    // first at once and one at 0.3 s and 0.5 s.
    const facing = async () => ((await caption()).match(/Facing ([NESW])/) || [0, ""])[1];
    const f0 = await facing();
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
    for (let i = 0; i < 12; i++) await page("window.game.feed('tick 0.05'), 1");
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
    for (let i = 0; i < 10; i++) await page("window.game.feed('tick 0.05'), 1");
    const f1 = await facing();
    check(f0 && "NESW"[("NESW".indexOf(f0) + 3) % 4] === f1, `the Right arrow held 0.6 s turns you three times (${f0} to ${f1})`);
    // The light that grows near the way out (F15): walked by the left
    // hand on the wall (a perfect maze: it passes every block) until
    // the glow shows; it is steady (no animation) and not at full.
    const steps = async () => Number(((await caption()).match(/Steps (\d+)/) || [0, -1])[1]);
    const glows = () => page("!!document.querySelector('#flat svg .glow')");
    // The ends of dead ends hold finds (F14): on the way, one is seen
    // ahead (its shape on the floor, F53: coins, a shield, a rat ...)
    // and one is taken (the caption says what), unless the way out
    // comes first.
    let at = await steps(), steady = false, sawFind = false, took = "", brightest = 0;
    const finding = /A purse in the dust|yours now|A giant rat/;
    for (let i = 0; i < 1500 && at >= 0 && !(steady && sawFind && took && brightest >= 0.3); i++) {
      await page("window.game.feed('key a'), 1");
      for (let t = 0; t < 4; t++) {
        if (!sawFind && await page("!!document.querySelector('#flat svg g.find[data-find]')")) {
          sawFind = await page("document.querySelector('#flat svg g.find').getAttribute('data-find')");
          if (process.env.SHOT) writeFileSync(process.env.SHOT, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
        }
        await page("window.game.feed('key w'), 1");
        const now = await steps();
        if (now !== at) { at = now; break; }
        await page("window.game.feed('key d'), 1");
      }
      const said = await caption();
      if (!took && finding.test(said)) took = said.match(finding)[0];
      const glow = await page("Number(document.querySelector('#flat svg .glow')?.getAttribute('opacity') || 0)");
      if (!steady && glow > 0) {
        steady = await page("(() => { const g = document.querySelector('#flat svg .glow'); const o = Number(g && g.getAttribute('opacity')); return o > 0 && o < 0.8 && !document.querySelector('#flat svg animate, #flat svg animateTransform'); })()");
        check(steady, `walking the gate maze, a steady glow shows near the way out, dimmer than on it (${said.slice(0, 30)})`);
      }
      // the picture kept: the glow once it is plain to see
      if (glow > brightest) {
        if (capture && brightest < 0.3 && glow >= 0.3) {
          await sleep(300);
          const img = await send("Page.captureScreenshot", { format: "png" });
          writeFileSync(join(root, "images/look/maze-glow.png"), Buffer.from(img.data, "base64"));
        }
        brightest = glow;
      }
    }
    check(brightest >= 0.3 && brightest < 0.8, `nearer the way out it grows brighter (${brightest})`);
    check(steady, "the glow was seen on the way");
    check(sawFind, `a find at a dead end is seen ahead, its shape on the floor (${sawFind})`);
    check(took !== "", `and one is taken, the caption says what (${took})`);
  }
  check(await page("(() => { const r = document.querySelector('#flat svg').getBoundingClientRect(); return r.width > 300 && r.height > 200 && getComputedStyle(document.getElementById('flat')).display !== 'none'; })()"), "and its own picture is shown");
  check(await page("getComputedStyle(document.getElementById('view')).visibility === 'hidden'"), "alone, the 3D board hidden behind it");
  await page(`window.game.feed('key ${key}'), 1`);
  if (capture) {
    await sleep(300);
    const img = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(root, `images/look/${shot}.png`), Buffer.from(img.data, "base64"));
  }
  await page("document.getElementById('leave').click(), 1");
  check((await caption()).startsWith("The castle and its country"), "and the Map button leaves it");
  check(await page("getComputedStyle(document.getElementById('view')).visibility === 'visible'"), "and the map's 3D board is back");
}

// A key is answered at once in the dungeon, as in the gate maze (F33:
// the dungeon answered a key about a second late; every event drew its
// picture, and finding a text in it took the X_eTaL a long time): with
// the clock running, the time from a real key going down to the
// caption it changes, the slowest of five, under 400 ms in both.
const answer = async (venue, card, k, code, n) => {
  await open("?debug&fresh");
  await page(`window.game.feed('choose 1 ${venue}'), 1`);
  if (card) await page("window.game.feed('key space'), 1");
  await sleep(1000);
  let slowest = 0;
  for (let i = 0; i < 5; i++) {
    const before = await caption();
    const t0 = Date.now();
    await key("keyDown", k, code, n);
    await until(`[...document.querySelectorAll('#flat svg text:not([text-anchor])')].map((x) => x.textContent).join(' ') !== ${JSON.stringify(before)}`, 4000);
    slowest = Math.max(slowest, Date.now() - t0);
    await key("keyUp", k, code, n);
    await sleep(200);
  }
  await page("document.getElementById('leave').click(), 1");
  return slowest;
};
const gateKey = await answer(10, false, "d", "KeyD", 68);
const dungeonKey = await answer(13, true, "d", "KeyD", 68);
check(gateKey < 400, `the gate maze answers a key in ${gateKey} ms (at most 400)`);
check(dungeonKey < 400, `the dungeon answers a key in ${dungeonKey} ms (at most 400), as the gate maze does`);

// The city inside the gate: the village walked on foot. W held walks
// you up the way from the gate; a house stops you.
check(await open("?debug&fresh"), "the map opens for the city");
await page("window.game.feed('choose 1 18'), 1");
check((await caption()).startsWith("The city Inside the gate"), "the city opens with its card");
check(await page("document.querySelector('#flat svg image').getAttribute('href') === 'art/block-castle-keep.jpg'"), "the card shows the keep painting");
check(await page("fetch('art/block-castle-keep.jpg').then((r) => r.ok)"), "which the page serves");
if (capture) {
  await sleep(800);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/city-card.png"), Buffer.from(img.data, "base64"));
}
await space();
// a fresh save's game is the first begun in it (game.seed 1, plan D83),
// so its city is the first game's: it starts deep in at row 2, column 6
check(/^Row 2, column 6, facing \w+\./.test(await caption()) && (await caption()).includes("Find the way through the streets to the keep's door."), "space goes on into the city, deep in the first game's maze, and it says what to find");
check((await caption()).includes("M: map."), "its caption names the mini map's key (M: map)");
check((await page("window.game.player().count().pieces")) >= 0 && /tiles\('house'/.test(await page("document.querySelector('#flat svg metadata').textContent")), "its scene has the village's houses");
check(await page("(() => { const t = document.querySelector('#flat svg metadata').textContent; return ['house-ochre', 'house-rose', 'hall-blue'].every((m) => t.includes(`tiles('${m}'`)); })()") && await page("fetch('models/house-rose.glb').then((r) => r.ok)"), "and houses and halls of other colors, whose models the page serves");
// the keep stands at its tile's middle, so the tiles it stops you on
// are the ones it is drawn over (F69)
check(await page("(() => { const m = /tiles\\('keep', '[^']*', nums\\('([-\\d.]+) /.exec(document.querySelector('#flat svg metadata').textContent); return !!m && Math.abs(Number(m[1]) % 1 - 0.5) < 0.001; })()"), "the city's keep stands at its tile's middle (no tile stops you beside it where nothing is drawn)");
await hold(900, (c) => /^Row \d+, column \d+/.test(c) && !c.startsWith("Row 2, column 10,"));
check(/^Row \d+, column \d+/.test(await caption()) && !(await caption()).startsWith("Row 2, column 10,"), "W held walks you on along the street you face");
if (capture) {
  await sleep(600);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/city.png"), Buffer.from(img.data, "base64"));
}
// W held on against the house at the street's end (its wall at x 1.0):
// you stop a margin short of it, so the camera stays outside.
const eyeAt = () => page("(() => { const m = /eye\\(nums\\('([-\\d.]+) ([-\\d.]+)/.exec(document.querySelector('#flat svg metadata').textContent); return m ? [Number(m[1]), Number(m[2])] : null; })()");
await hold(3000, (c) => c.startsWith("Row 2, column 2,"));
await page("window.game.feed('choose 2 87'), 1");
await sleep(1500);
await page("window.game.feed('choose 3 87'), 1");
const stopped = await eyeAt();
check((await caption()).startsWith("Row 2, column 2,") && !!stopped && stopped[0] >= 1.3, `W held against a house stops you a margin off its wall, the camera outside it (eye at ${stopped})`);
// M, a real key, shows the mini map of the streets over the 3D view,
// with you on it; M again hides it.
const mini = () => page("(() => { const g = document.querySelector('#flat svg g.minimap'); return !!g && g.querySelectorAll('rect.street').length > 20 && !!g.querySelector('g.you') && g.getBoundingClientRect().width > 100 && getComputedStyle(g).display !== 'none'; })()");
await key("keyDown", "m", "KeyM", 77);
await key("keyUp", "m", "KeyM", 77);
check(await until("(() => !!document.querySelector('#flat svg g.minimap'))()", 4000) && await mini(), "M shows the city's mini map: its streets and you on them");
// F55 (D94): the city's finds lie in its dead ends, drawn near you as
// pieces of their own (coins, a token, a rat, a dog), served with the page
check(await page("Promise.all(['coins', 'token', 'rat', 'dog'].map((n) => fetch(`models/${n}.glb`).then((r) => r.ok))).then((v) => v.every(Boolean))"), "the city's finds have their pieces on the page: coins, token, rat and dog");
// It reads as a maze: the streets you walk dark, the ground under them
// (the walls, the houses) light.
check(await page("(() => { const g = document.querySelector('#flat svg g.minimap'); const lum = (c) => { const n = parseInt(c.slice(1), 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255); }; return lum(g.querySelector('rect.street').getAttribute('fill')) + 200 < lum(g.querySelector('rect:not([class])').getAttribute('fill')); })()"), "the city's mini map reads as a maze: its streets dark, its walls light");
if (capture) {
  await sleep(600);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/city-map.png"), Buffer.from(img.data, "base64"));
}
await key("keyDown", "m", "KeyM", 77);
await key("keyUp", "m", "KeyM", 77);
check(await until("!document.querySelector('#flat svg g.minimap')", 4000), "and M again hides it");
await page("document.getElementById('leave').click(), 1");

// The winter camp: tents and fires in the snow, a free roam (no road
// to keep to) where towers rise from the ground as you near the wall
// and shoot while you are within their reach (games/walk/camp.xtl).
// The clock held, ticks are fed one at a time, so the towers rise
// where the goldens say. The fresh profile is a Soldier, whose calling
// gives 2 more health on foot (world/callings.toml): 10, not 8.
const campScene = () => page("document.querySelector('#flat svg metadata').textContent");
const feedTicks = async (n) => { for (let i = 0; i < n; i++) await page("window.game.feed('tick 0.05'), 1"); };
const heldFor = async (code, n) => {
  await page(`window.game.feed('choose 2 ${code}'), 1`);
  await feedTicks(n);
  await page(`window.game.feed('choose 3 ${code}'), 1`);
};
check(await open("?hold&debug&fresh"), "the map opens for the camp");
await page("window.game.feed('choose 1 4'), 1");
check((await caption()).startsWith("Row 22, column 14, facing north. Health 10 of 10."), `the winter camp is entered from the south, in good health (${(await caption()).slice(0, 50)})`);
check(/tiles\('tent'/.test(await campScene()) && /particles\('fire'/.test(await campScene()), "its scene has tents and fires");
check(!/piece\('archer'/.test(await campScene()), "and no tower stands yet: they are hidden in the ground");
// F72: a gauge over the 3D view (not in the flat group it hides) shows
// your health, armor and shields, with a Shield and a Kit button; a
// real click on the Shield button is the program's (the fresh profile
// carries none, and it says so).
const gauged = await page("(() => { const g = document.querySelector('#flat svg g.gauge'); const b = g && g.querySelector('[data-gear=shield] rect'); if (!b || g.closest('.flat')) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, g.textContent]; })()");
check(gauged && /Health 10 of 10/.test(gauged[2]) && /Shield \(R\)/.test(gauged[2]) && /Kit \(H\)/.test(gauged[2]), `the camp's gauge shows your health, with Shield and Kit buttons, over the 3D view (${gauged && gauged[2]})`);
if (gauged) for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: gauged[0], y: gauged[1], button: "left", clickCount: 1 });
check((await caption()).includes("You carry no shield") && /^Row 22, column 14,/.test(await caption()), `a click on the Shield button is answered, and walks you nowhere (${(await caption()).slice(0, 160)})`);
// D97: the gauge's second row, Run (F) and Smoke (X); a real click on
// Run is the program's too.
const run = await page("(() => { const g = document.querySelector('#flat svg g.gauge'); const b = g && g.querySelector('[data-gear=run] rect'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, g.textContent]; })()");
check(run && /Run \(F\): 0/.test(run[2]) && /Smoke \(X\): 0/.test(run[2]), `the gauge has Run and Smoke buttons (${run && run[2]})`);
if (run) for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: run[0], y: run[1], button: "left", clickCount: 1 });
check((await caption()).includes("You carry no potion of agility") && /^Row 22, column 14,/.test(await caption()), `a click on the Run button is answered, and walks you nowhere (${(await caption()).slice(0, 160)})`);
// No road margin: D held two seconds steps five tiles east of the road,
// to column 19, where the margin used to stop you at 15.
await heldFor(68, 40);
check(/^Row 22, column 19,/.test(await caption()), `walking east off the road, nothing stops you (${(await caption()).slice(0, 30)})`);
// Running north (Shift and W) up the gap: the tower at row 9, column
// 17 rises in its dust as you come within its reach.
await page("window.game.feed('choose 2 16'), 1");
await page("window.game.feed('choose 2 87'), 1");
await feedTicks(48);
check(/piece\('archer'/.test(await campScene()) && /particles\('dust'/.test(await campScene()), "running north, a tower rises in its dust as you near it");
if (capture) {
  await sleep(600);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/camp.png"), Buffer.from(img.data, "base64"));
}
await feedTicks(36);
await page("window.game.feed('choose 3 87'), 1");
check(/Health 10 of 10\./.test(await caption()), `it rises slowly: you are out of its reach before it shoots (${(await caption()).slice(0, 60)})`);
// West along the wall and into the gate: won, and counted on the map.
await heldFor(65, 20);
await heldFor(87, 20);
check(await until("document.title.endsWith(': ready')", 4000) && (await caption()).includes("1 won"), `running round the towers' reach to the gate wins the camp (${(await caption()).slice(0, 60)})`);
// The straight way: W held up the road, the attacker's tutorial. No
// tower stands on it: a tower beside it rises, the caption warns of
// it, and it shoots you once (towers rise in 3 s and shoot every 3 s);
// at Normal you still come to the gate and win.
check(await open("?hold&debug&fresh"), "the map opens for the camp again");
await page("window.game.feed('choose 1 4'), 1");
await page("window.game.feed('choose 2 87'), 1");
await feedTicks(84);
check((await caption()).includes("A tower is rising"), `walking up the road, the caption warns of a tower rising (${(await caption()).slice(0, 90)})`);
await feedTicks(67);
check(/Hit! Health 9 of 10\./.test(await caption()), `then a tower's shot hits you (${(await caption()).slice(0, 60)})`);
// F48: the hit is hard to miss: the view's edges framed in red, shown
// over the 3D view (not in the flat group it hides), and the health red.
const hurt = () => page("(() => { const g = document.querySelector('#flat svg g.hurt'); const t = document.querySelector('#flat svg tspan'); return JSON.stringify({ frame: !!g && !g.closest('.flat') && getComputedStyle(g).display !== 'none', red: t ? t.getAttribute('fill') + ' ' + t.textContent : '' }); })()");
check(await hurt() === JSON.stringify({ frame: true, red: "#ff5a4f Health 9 of 10." }), `hit, the view's edges flash red and the health is red (${await hurt()})`);
await feedTicks(12);
check(await hurt() === JSON.stringify({ frame: false, red: "" }), `0.6 s on, the red has faded (${await hurt()})`);
await feedTicks(28);
check(await until("document.title.endsWith(': ready')", 4000) && (await caption()).includes("1 won"), `walking straight up the road takes hits but wins the camp at Normal (${(await caption()).slice(0, 60)})`);
// Novice: you cannot lose. W held into the towers' reach, then standing
// there thirty seconds while they shoot: still in the camp, with 1 of
// 8 health, and the caption hints the way round. (?debug enters at
// Normal; ?fresh goes through the front door at the difficulty given,
// and D opens every place.)
const oneLine = async () => (await caption()).replace(/\s+/g, " ");
const manyTicks = (n) => page(`(() => { for (let i = 0; i < ${n}; i++) window.game.feed('tick 0.05'); return 1; })()`);
check(await open("?hold&fresh", "1"), "the map opens for the camp at Novice");
await page("window.game.feed('key d'), window.game.feed('choose 1 4'), 1");
check((await oneLine()).includes("Hint:"), `at Novice the camp's caption hints the way round (${(await oneLine()).slice(-80)})`);
await heldFor(87, 120);
await manyTicks(600);
check(/^Row \d+, column 14,/.test(await oneLine()) && /Health 1 of 10\./.test(await oneLine()) && !(await oneLine()).includes("Shot down"), `at Novice the towers cannot shoot you down (${(await oneLine()).slice(0, 80)})`);
// Hard: the reckless way (into their reach, standing there) is shot down, and the walk holds there,
// saying so and what to do; Enter tries again from the entrance, and B
// gives up: back on the map, nothing won.
check(await open("?hold&fresh", "4"), "the map opens for the camp at Hard");
await page("window.game.feed('key d'), window.game.feed('choose 1 4'), 1");
await heldFor(87, 120);
await manyTicks(600);
check(/^Row \d+, column 14,/.test(await oneLine()) && (await oneLine()).includes("Shot down: the attack is lost. Enter or click: try again; B or Esc: back to the map."), `at Hard, shot down, the walk holds and says what to do (${(await oneLine()).slice(0, 80)})`);
await page("window.game.feed('key enter'), 1");
check((await oneLine()).startsWith("Row 22, column 14, facing north. Health 8 of 8."), `Enter tries again from the entrance, health whole (${(await oneLine()).slice(0, 60)})`);
await heldFor(87, 120);
await manyTicks(600);
await page("window.game.feed('key b'), 1");
check(!(await oneLine()).startsWith("Row ") && (await oneLine()).includes("0 won"), `shot down again, B gives up: the attack is lost and nothing is won (${(await oneLine()).slice(0, 60)})`);

// The road through the fields, at dusk: a lantern lights what is near
// you (its light after the stage's, a second sun line), and lightning
// now and then shows the dark field. The clock held, ticks are fed one
// at a time until the scene carries a strike's light (a third sun
// line), and the 3D view is brighter then than between strikes; half
// a second on it is dark again. L calls a strike at once.
check(await open("?hold&debug&fresh"), "the map opens for the fields");
await page("window.game.feed('choose 1 22'), 1");
check(await page("document.querySelector('#flat svg image')?.getAttribute('href') === 'art/block-view-from-tower.jpg'"), "the fields open with the painting from the tower");
await space();
check((await caption()).includes("Follow the road through the fields"), "space goes on to the walk through the fields");
const suns = () => page("(document.querySelector('#flat svg metadata').textContent.match(/^sun\\(/gm) || []).length");
// how bright the window is as it is shown, a mean of 0 to 255: a
// screenshot, read back in the page
const luma = async (y0 = 0, y1 = 1) => {
  const shot = await send("Page.captureScreenshot", { format: "png" });
  return page(`new Promise((ok) => {
    const i = new Image();
    i.onload = () => {
      const d = document.createElement('canvas');
      d.width = 128; d.height = 80;
      const g = d.getContext('2d');
      g.drawImage(i, 0, 0, 128, 80);
      const p = g.getImageData(0, ${Math.round(y0 * 80)}, 128, ${Math.round((y1 - y0) * 80)}).data;
      let s = 0;
      for (let k = 0; k < p.length; k += 4) s += p[k] + p[k + 1] + p[k + 2];
      ok(s / (p.length / 4) / 3);
    };
    i.src = 'data:image/png;base64,${shot.data}';
  })`);
};
const tick = () => page("(() => { const t = performance.now(); window.game.feed('tick 0.05'); return performance.now() - t; })()");
for (let i = 0; i < 10; i++) await tick();
await sleep(600);
const dark = await luma();
check((await suns()) === 2 && (await page("window.game.player().count().lights")) === 6, "between strikes the scene has the dusk's light and the lantern's");
// the ground just ahead of you, the band of the view from 55 to 90 in
// a hundred down: 3.8 (of 255) before the lantern, 30 with it (D82)
const near = await luma(0.55, 0.9);
check(near > 15, `the lantern lights the ground near you (mean ${near.toFixed(1)}; 3.8 without it)`);
check(await page("!!document.querySelector('#flat svg ellipse.lantern')") && (await caption()).includes("L: 3 strikes."), "the flat picture has the lantern's glow, and the caption says L and the strikes left");
let fed = 10, took = 0;
while (fed < 400 && (await suns()) < 3) { took += await tick(); fed += 1; }
const perTick = took / Math.max(1, fed - 10);
await sleep(600);
const lit = await luma();
check((await suns()) === 3 && (await page("window.game.player().count().lights")) === 9 && /class="flash"/.test(await page("window.game.picture()")), `lightning strikes ${(fed * 0.05).toFixed(2)} s in: the scene carries its light and the flat picture its wash`);
check(lit > dark * 1.3 + 4, `and the 3D view is brighter during the strike (mean ${lit.toFixed(1)} against ${dark.toFixed(1)})`);
console.log(`info: the fields' tick, X_eTaL and the scene shown: ${perTick.toFixed(1)} ms (the budget is about 28)`);
if (capture) {
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/fields-lightning.png"), Buffer.from(img.data, "base64"));
}
for (let i = 0; i < 10; i++) await tick();
await sleep(600);
check((await suns()) === 2 && (await luma()) < lit, "half a second later it is dark again");
for (let i = 0; i < 60; i++) await tick();
await page("window.game.feed('key l'), 1");
check((await suns()) === 3 && (await caption()).includes("L: 2 strikes (in 3 s)."), `L calls a strike at once, one fewer left (${(await caption()).slice(0, 70)})`);
for (let i = 0; i < 10; i++) await tick();
// Higher contrast in dark places (the settings panel's third row, kept
// in the world as settings.contrast): turned on, the fields' light is
// lifted (the sky's light stronger, the sun higher), the 3D view is
// brighter, and the flat picture is drawn through the filter; turned
// off again, it is as it was.
{
  const sky = () => page("Number((/^sky\\('[^']*', '[^']*', ([\\d.]+)\\)/m.exec(document.querySelector('#flat svg metadata#scene').textContent) || [0, -1])[1])");
  const turn = async () => { for (const k of ["key ,", "key 3", "key ,"]) await page(`window.game.feed('${k}'), 1`); await sleep(600); };
  const [before, plain] = [await sky(), await luma()];
  await page("window.game.feed('key ,'), 1");
  check(await page("[...document.querySelectorAll('#flat svg .panel text')].some((t) => t.textContent === 'Dark places: as they are')"), "the settings panel has a row for dark places, off at first");
  await page("window.game.feed('key ,'), 1");
  await turn();
  const [after, raised] = [await sky(), await luma()];
  check(after > before + 1 && raised > plain + 10, `turned on, the fields' light is lifted: the sky's light ${before} to ${after}, the view's brightness ${plain.toFixed(1)} to ${raised.toFixed(1)}`);
  check(await page("document.querySelector('#flat svg g.flat').getAttribute('filter') === 'url(#contrast)' && !!document.querySelector('#flat svg filter#contrast')"), "and the flat picture is drawn through the filter that lightens it");
  await turn();
  check((await sky()) === before && !(await page("document.querySelector('#flat svg g.flat').getAttribute('filter')")), "turned off, the light is as it was");
}
await page("document.getElementById('leave').click(), 1");

// The long bridge: a card with the bridge painting, then the walk. It
// needs the bridge held and the way past the bridge troll; the debug
// profile's map opens every place, so it is walked here without them
// (the goldens castle.xtl and road-check.xtl prove the gate).
check(await open("?debug&fresh"), "the map opens for the long bridge");
await page("window.game.feed('choose 1 9'), 1");
check((await caption()).startsWith("The long bridge The crossing"), "the long bridge opens with its card");
check(await page("(() => { const i = document.querySelector('#flat svg image'); return !!i && i.getAttribute('href') === 'art/block-bridge-far.jpg'; })()"), "the card shows the bridge painting");
check(await page("fetch('art/block-bridge-far.jpg').then((r) => r.ok && r.headers.get('content-type').startsWith('image/'))"), "which the page serves");
if (capture) {
  await sleep(800);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/bridge-card.png"), Buffer.from(img.data, "base64"));
}
// F75: the card says a click goes on, and a real click on it does.
check((await caption()).includes("Space or a click: go on."), "the card says a click goes on");
await click(600, 400);
await sleep(300);
check((await caption()).startsWith("Row 30, column 11, facing north."), "a click on the card goes on to the walk across");
await hold(2500, (c) => /^Row (1\d|2\d), column 11/.test(c));
check(/^Row (1\d|2\d), column 11/.test(await caption()), "W held walks you onto the bridge");
// The mouse: a click on the 3D view a little below its middle is the
// bridge some tiles ahead; the page tells it as "down U V" and the
// walker goes there by itself.
{
  const rowOf = "Number((/^Row (\\d+)/.exec([...document.querySelectorAll('#flat svg text:not([text-anchor])')].map((x) => x.textContent).join(' ')) || [0, 0])[1])";
  const before = await page(rowOf);
  const at = await page("(() => { const r = document.getElementById('view').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.55]; })()");
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: at[0], y: at[1], button: "left", clickCount: 1 });
  const told = (await page("window.game.said().filter((l) => l.startsWith('down ')).join('|')")) || "nothing";
  check(/^down -?0\.00\d 0\.0(49|50|51)$/.test(told), `a click on the view seen through your eyes is told as where on it, from its middle (${told})`);
  check(await until(`${rowOf} > 0 && ${rowOf} <= ${before - 4}`, 15000), `and the walker walks by itself along the bridge toward it (row ${before} to ${await page(rowOf)})`);
}
// The pointer held (F26). Headless Chrome refuses a pointer lock (a
// pointerlockerror), so the browser's lock is stood in for: the stage
// holds it, and letting it go is counted. In the walk, seen through
// your eyes, the ticks keep it.
await page(`(() => {
  window.held = { by: document.getElementById('stage'), gone: 0 };
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => window.held.by });
  document.exitPointerLock = () => { window.held.by = null; window.held.gone += 1; };
  return 1;
})()`);
await sleep(300);
check(await page("window.held.by === document.getElementById('stage') && window.held.gone === 0"), "the walk seen through your eyes keeps the pointer as it ticks");
if (capture) {
  await sleep(600);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/bridge-walk.png"), Buffer.from(img.data, "base64"));
}
// F45: the pointer held, a click is "down 0 0", straight ahead, and the
// walker goes; a second click stops it. The pointer free and the
// browser granting it, the click that takes it is only that: no walk.
{
  const rowOf = "Number((/^Row (\\d+)/.exec([...document.querySelectorAll('#flat svg text:not([text-anchor])')].map((x) => x.textContent).join(' ')) || [0, 0])[1])";
  const downs = "window.game.said().filter((l) => l.startsWith('down ')).length";
  const at = await page("(() => { const r = document.getElementById('view').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.3]; })()");
  const click = async () => { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: at[0], y: at[1], button: "left", clickCount: 1 }); };
  // the walk the click above began over first (a click during it would stop it)
  for (let last = -1, row = await page(rowOf), i = 0; row !== last && i < 20; i++) { last = row; await sleep(700); row = await page(rowOf); }
  const n = await page(downs);
  await click();
  check(await page(`window.game.said().filter((l) => l.startsWith('down ')).slice(${n}).join('|') === 'down 0.000 0.000'`), "the pointer held, a click on the view is told as its middle, the way you look");
  const before = await page(rowOf);
  check(await until(`${rowOf} > 0 && ${rowOf} < ${before}`, 5000), `and walks you on (row ${before} to ${await page(rowOf)})`);
  await click();
  await sleep(400);
  const stopped = await page(rowOf);
  await sleep(1200);
  check(await page(rowOf) === stopped, `a second click stops the walk (row ${stopped}, then ${await page(rowOf)})`);
  await page(`(() => {
    window.held.by = null;
    document.getElementById('stage').requestPointerLock = () => { window.held.by = document.getElementById('stage'); document.dispatchEvent(new Event('pointerlockchange')); return Promise.resolve(); };
    return 1;
  })()`);
  const m = await page(downs);
  await click();
  await sleep(300);
  check(await page(`${downs} === ${m} && window.held.by === document.getElementById('stage')`), "the pointer free, the click that takes it walks nowhere");
}
// Back on the map (the loop's leave, as the Map button and Esc give
// it), the pointer is free: the map is not a view through your eyes, so
// a real click on it acts with no Esc first (F26). Here the speaker on
// the sound strip, clicked twice: the sound turned (muted to playing,
// or playing to muted), then back as it was.
await page("window.game.feed('choose 0 0'), 1");
check((await caption()).startsWith("The castle and its country") && await until("document.pointerLockElement === null && window.held.gone === 1", 4000), "leaving the walk for the map lets the pointer go");
{
  const tune = "(document.querySelector('#flat svg metadata#music') || {}).textContent || ''";
  const speaker = await page("(() => { const r = document.querySelector('#flat svg .sound [data-control=mute] rect').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
  const before = /volume\(0\.0\)$/.test(await page(tune));
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: speaker[0], y: speaker[1], button: "left", clickCount: 1 });
  check(/volume\(0\.0\)$/.test(await page(tune)) !== before, "and a click on the map acts at once, with no Esc first (its speaker mutes or unmutes the music)");
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: speaker[0], y: speaker[1], button: "left", clickCount: 1 });
}

// The bridge troll: a talk, drawn as its own picture; answered by a
// real key, by a click on an answer, and by the arrows and Enter, until
// a poem of his own name wins the way across.
check(await open("?debug&fresh&hold"), "the map opens for the bridge troll");
await page("window.game.feed('choose 1 24'), 1");
check(await until("!!document.querySelector('#flat svg#talk')"), "the troll's talk is its own picture");
check((await caption()).startsWith("The bridge troll Halt! This is Grubb's bridge"), "he greets you and asks his toll");
check((await caption()).includes("1. I will take the riddle.") && !(await caption()).includes("Fifty gold it is"), "the answers are numbered; with no gold, paying is not one of them");
check(/^You carry (no|\d+) gold\.$/.test(await page("document.querySelector('#flat svg#talk text.purse')?.textContent")), "the gold you carry is in the talk's picture");
// His greeting moves and is heard (D113): the picture names his voice,
// the page speaks it once and shows the moving picture afresh (a copy
// in memory, so it starts with the voice).
check(await page("document.querySelector('#flat svg#talk metadata#voice')?.textContent === \"voice('art/bridge-troll-greet.ogg')\""), "his greeting names his voice");
check(await until("window.game.spoken()?.name === 'art/bridge-troll-greet.ogg'"), "which the page speaks");
check(await until("(document.querySelector('#flat svg#talk image.portrait')?.getAttribute('href') || '').startsWith('blob:')"), "and his moving greeting is shown afresh with it");
check(await page("Promise.all(['art/bridge-troll-greet.webp', 'art/bridge-troll-greet.ogg', 'art/bridge-troll.webp'].map((f) => fetch(f).then((r) => r.status))).then((s) => s.every((x) => x === 200))"), "the page serves the moving greeting, the voice and the painting");
check(await page("new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth > 0); i.onerror = () => ok(false); i.src = 'art/bridge-troll.webp'; })"), "and the painting loads as a picture");
// A replay button at the foot of his greeting's frame (D116): a click
// on it plays the greeting again, voice and moving picture anew.
check(await page("!!document.querySelector('#flat svg#talk g.replay')"), "his greeting has a replay button");
const firstFace = await page("document.querySelector('#flat svg#talk image.portrait')?.getAttribute('href')");
await click(362, 442);
check(await until("document.querySelector('#flat svg#talk metadata#voice')?.textContent === \"voice('art/bridge-troll-greet.ogg', 1)\""), "a click on it plays the greeting again");
check(await until(`(() => { const h = document.querySelector('#flat svg#talk image.portrait')?.getAttribute('href') || ''; return h.startsWith('blob:') && h !== ${JSON.stringify(firstFace)}; })()`), "and its moving picture starts afresh");
if (capture) {
  await sleep(800);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/troll.png"), Buffer.from(img.data, "base64"));
}
for (const type of ["keyDown", "keyUp"]) await key(type, "2", "Digit2", 50);
check(await until("document.querySelector('#flat svg').textContent.includes('Three hundred years')"), "the key 2 says the second answer, and he replies");
check((await caption()).includes("4. (While he gazes at his bridge, tiptoe past him.)"), "praising his bridge, a sneak past him is an answer");
check(await page("document.querySelector('#flat svg#talk image.portrait')?.getAttribute('href') === 'art/bridge-troll.webp' && !document.querySelector('#flat svg#talk metadata#voice')"), "once answered, his portrait is the painting, and silent");
await click(400, 560);
check(await until("document.querySelector('#flat svg').textContent.includes('Grubb Stonebelly, of the under-bridge')"), "a click on the first answer says it: you learn his name");
for (const k of [["ArrowDown", "ArrowDown", 40], ["Enter", "Enter", 13]]) for (const type of ["keyDown", "keyUp"]) await key(type, ...k);
check(await until("document.querySelector('#flat svg').textContent.includes('Make it rhyme')"), "Down and Enter say the second: a poem");
check((await caption()).includes("1. Grubb Stonebelly, broad and bold"), "knowing his name, the poem of it is an answer");
await click(400, 560);
check(await until("document.querySelector('#flat svg').textContent.includes('The way is open')"), "and it wins the way across");
await space();
check(await until("document.querySelector('#flat svg').textContent.includes('The castle and its country')"), "a key goes back to the map");
check((await caption()).includes("1 won") && /experience 5\./.test(await caption()), "where the talk is counted won, and brought experience");

// The treasury, from the same map (D57): your gold is its coins, and
// they come in while you watch, up to this visit's: the talk just won
// left 15 coins and every visit brings a purse of 30, so 2 a second;
// 1 buys a mint, and the count still rises after it.
const coins = async () => Number((await page("document.querySelector('#flat svg').textContent")).match(/^The treasury(\d+)coins/)?.[1] ?? NaN);
await page("window.game.feed('choose 1 15'), 1");
const opened = await coins();
check(/0 of 45 coins in this visit, 2\.0 a second; 10 strikes by hand left/.test(await page("document.querySelector('#flat svg').textContent")), `it opens with your gold as its coins (${opened}), and says what this visit brings: the place won's 15 and the purse's 30, 2 a second`);
await page("window.game.feed('tick 6.0'), 1");
check(await coins() === opened + 12, `six seconds watched bring 12 coins (${await coins()})`);
await page("window.game.feed('key 1'), 1");
check(/1: Mint x1/.test(await page("document.querySelector('#flat svg').textContent")), "1 buys a mint");
const bought = await coins();
await page("window.game.feed('tick 1.0'), window.game.feed('tick 1.0'), 1");
check(await coins() === bought + 6, `and the count rises after it, faster: 3 a second (${bought} to ${await coins()})`);
check(/2: Counting house: opens with 5 of Mint \(4 more\)/.test(await page("document.querySelector('#flat svg').textContent")), "and the counting house says what opens it");
check(await page("document.querySelector('#flat svg image').getAttribute('href') === 'art/block-castle-treasury.jpg'"), "the treasury painting is behind it");
// Ten real presses of a key that changes nothing (the counting house
// is not open) each say why, and the page never takes the treasury
// for a hung game: each was answered (F42).
for (let i = 0; i < 10; i++) for (const type of ["keyDown", "keyUp"]) await key(type, "2", "Digit2", 50);
check(/Counting house is not open yet: it opens with 5 of Mint/.test(await page("document.querySelector('#flat svg').textContent")), "a key that changes nothing says why");
check((await page("window.game.stuck()")) === "", `ten such keys never raise the hang warning (${(await page("window.game.stuck()")).slice(0, 60)})`);
const struck = Number((await page("document.querySelector('#flat svg').textContent")).match(/^The treasury(\d+)coins/)[1]);
await page("window.game.feed('key c'), window.game.feed('key c'), 1");
check(Number((await page("document.querySelector('#flat svg').textContent")).match(/^The treasury(\d+)coins/)[1]) === struck + 2, "C strikes a coin by hand");
check(/Renown: none yet/.test(await page("document.querySelector('#flat svg').textContent")) && /Relics: none yet/.test(await page("document.querySelector('#flat svg').textContent")), "it says what renown and relics would do");
if (capture) {
  await sleep(300);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/treasury.png"), Buffer.from(img.data, "base64"));
}
await page("document.getElementById('leave').click(), 1");

// In the second maze a real click walks you and a real arrow key,
// held, turns you; Escape leaves
// any game for the map.
check(await open("?debug&fresh"), "the map opens, its clock running");
await page("window.game.feed('choose 1 14'), 1");
// A real click on the floor ahead walks you there (F35): your dot on
// the mini map moves.
const dotAt = "(() => { const c = document.querySelector('#flat svg g.you circle'); return c ? c.getAttribute('cx') + ' ' + c.getAttribute('cy') : ''; })()";
const dotBefore = await page(dotAt);
await click(400, 420);
check(await until(`${dotAt} !== ${JSON.stringify(dotBefore)}`, 4000), `a click on the second maze's floor walks you toward it (your dot from ${dotBefore} to ${await page(dotAt)})`);
await sleep(1500);
const turnBefore = await page("document.querySelector('#flat svg').innerHTML.length + ':' + document.querySelector('#flat svg').innerHTML.slice(2000, 2600)");
await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
// held until the view changes, or four times the usual 700 ms: the
// page's ticks run on the wall clock, so a fixed wait was flaky
const turnSeen = "document.querySelector('#flat svg').innerHTML.length + ':' + document.querySelector('#flat svg').innerHTML.slice(2000, 2600)";
await sleep(700);
for (const end = Date.now() + 2800; (await page(turnSeen)) === turnBefore && Date.now() < end;) await sleep(100);
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
await sleep(200);
const turnAfter = await page(turnSeen);
check(turnBefore !== turnAfter, "the right arrow held turns you in the second maze (what the rays see changes)");
await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
await sleep(200);
check((await caption()).startsWith("The castle and its country"), "Escape leaves the game for the map");

// The sound outlasts a reload (F68, the user: kept in the browser's
// store, one for the whole game): a new store's game is muted at 1 of
// 10; unmuted and made louder, a reload that skips the cache (as
// Shift-reload) plays at the same sound.
{
  await page("localStorage.removeItem('evolving-game/castle.save'), document.title = '', 1");
  await send("Page.navigate", { url: base + "?hold" });
  check(await until("document.title.endsWith(': ready')"), "the castle loads with the browser's store");
  check(/volume\(0\.0\)$/.test(await tune()), `a new store's sound is muted (${(await tune()).slice(-12)})`);
  for (const type of ["keyDown", "keyUp"]) await key(type, "\\", "Backslash", 220);
  for (const type of ["keyDown", "keyUp"]) await key(type, "+", "Equal", 187);
  for (const type of ["keyDown", "keyUp"]) await key(type, "+", "Equal", 187);
  check(/volume\(0\.3\)$/.test(await tune()), "unmuted and louder: 3 of 10");
  await page("document.title = '', 1");
  await send("Page.reload", { ignoreCache: true });
  check(await until("document.title.endsWith(': ready')"), "reloaded");
  check(/volume\(0\.3\)$/.test(await tune()), `the sound is kept across the reload (${(await tune()).slice(-12)})`);
  await page("localStorage.removeItem('evolving-game/castle.save'), document.title = '', 1");
}

// The castle opens with its splash: the keep painting, the name, and
// how to begin; a click goes on to the map.
await send("Page.navigate", { url: base + "?fresh" });
check(await until("document.title.endsWith(': ready')"), "the castle loads");
check(await page("!!document.querySelector('#flat svg#splash image[href=\"art/block-castle-keep.jpg\"]')"), "it opens with its splash, over the keep painting");
check(/Evolving Game/.test(await page("document.querySelector('#flat svg').textContent")) && /press any key, to begin/.test(await page("document.querySelector('#flat svg').textContent")), "which says the game's name and how to begin");
if (capture) {
  await sleep(800);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, "images/look/splash.png"), Buffer.from(img.data, "base64"));
}
await click(600, 400);
check((await caption()).startsWith("Choose a game"), "a click goes on to the front door: the game slots");
const front = async (name) => {
  if (!capture) return;
  await sleep(300);
  const img = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(root, `images/look/front-${name}.png`), Buffer.from(img.data, "base64"));
};
await front("profiles");
check((await page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).filter((t) => /^\\d\\. Empty: begin a new game$/.test(t)).length")) === 5, "five slots, all empty");
await page("window.game.feed('key enter'), 1");
check((await caption()).startsWith("Good or evil?") && (await caption()).includes("Good: Blue-blood the Pure, the Lowlands") && (await caption()).includes("swore one oath") && (await caption()).includes("They fight for peace, stability and fairness."), "an empty slot begins a new game: good or evil, the Lowlands' story told");
check((await page("[...document.querySelectorAll('#flat svg g.banner')].map((g) => g.dataset.kingdom).join(' ')")) === "1 2 1", "both kingdoms' banners are drawn, the one chosen large");
await page("window.game.feed('key b'), 1");
check((await caption()).startsWith("Choose a game"), "B on good or evil goes back to the slots, keeping no game");
await page("window.game.feed('key enter'), 1");
await page("window.game.feed('key down'), 1");
check((await caption()).includes("Evil: Crimson the Cruel, the Craggy Coast") && (await caption()).includes("longships") && (await caption()).includes("They fight for conquest, expansion and absolute control."), "Down tells the Craggy Coast's story");
await page("window.game.feed('key up'), window.game.feed('key enter'), 1");
check((await caption()).startsWith("A new game"), "good chosen, it asks for a name");
for (const k of ["a", "l", "d", "r", "x"]) await key("keyDown", k, `Key${k.toUpperCase()}`, k.toUpperCase().charCodeAt(0)), await key("keyUp", k, `Key${k.toUpperCase()}`, k.toUpperCase().charCodeAt(0));
await key("keyDown", "Backspace", "Backspace", 8); await key("keyUp", "Backspace", "Backspace", 8);
await key("keyDown", "a", "KeyA", 65); await key("keyUp", "a", "KeyA", 65);
check((await caption()).includes("Name: aldra_"), "a name is typed with real keys, Backspace erasing");
// On a tablet (F86) there are no keys until the page opens the on-screen
// keyboard: the name screen says it takes typing, a tap focuses the
// page's hidden field, and what is typed there (as a tablet's keyboard
// types: text, no keys) and erased is the name's, once each.
check(await page("!!document.querySelector('#flat svg[data-types]')"), "the name screen says it takes typing");
await click(600, 500);
check(await page("document.activeElement?.id === 'typer'"), "a tap on it focuses the field that opens a tablet's keyboard");
await send("Input.insertText", { text: "N" });
check((await caption()).includes("Name: aldran_"), `a letter typed as a tablet types it is the name's, once (${(await caption()).match(/Name: \S*/)?.[0]})`);
await page("(() => { const t = document.getElementById('typer'); t.value = t.value.slice(0, -1); t.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' })); return 1; })()");
check((await caption()).includes("Name: aldra_"), "and the tablet's erase erases it");
await front("name");
await key("keyDown", "Enter", "Enter", 13); await key("keyUp", "Enter", "Enter", 13);
check((await caption()).startsWith("Choose a calling"), "Enter goes on to the calling");
check(await page("document.activeElement?.id !== 'typer'"), "and the field is let go, the calling taking no typing");
await front("calling");
await page("window.game.feed('key 5'), 1");
check((await caption()).startsWith("Aldra the Witch (they)"), "a Witch/Warlock is called by the title chosen");
await page("window.game.feed('key right'), window.game.feed('key down'), window.game.feed('key right'), 1");
check((await caption()).startsWith("Aldra the Witch (he)"), "Left and Right change the look: the build, the pronouns");
check(await page("!!document.querySelector('#flat svg g:not(#menu)')"), "the character is drawn beside the look");
await front("look");
await page("window.game.feed('key 5'), 1");
// Why we fight (talks.toml): a new game begins with the king's word,
// over his banner, in the picture; a click goes on.
check((await caption()).startsWith("Blue-blood the Pure Aldra, you stand in Fordhall") && await page("document.querySelector('#flat svg g.banner')?.dataset.kingdom === '1' && !!document.querySelector('#flat svg#rally, #flat svg #rally')"), `Done: the king of the Lowlands speaks, under his banner (${(await caption()).slice(0, 60)})`);
await click(600, 400);
check((await caption()).startsWith("Aldra the Witch (he) For Blue-blood the Pure and the Lowlands. Level 1 Witch:"), "a click goes on, home");
// The idle games are a reward (plan D27): a fresh profile's home does
// not offer the treasury or the war chest, not even grayed.
const homeWords = await page("document.querySelector('#flat svg').textContent");
check(!/Treasury|War chest/.test(homeWords) && /3\. Scoreboard: the war/.test(homeWords) && /4\. Market: gold buys armor/.test(homeWords) && /5\. Settings/.test(homeWords), "a fresh profile's home has no treasury and no war chest: the scoreboard is third, the market fourth (known from the start), Settings fifth");
// The scoreboard (plan D73): the war, each kingdom's banner and numbers,
// your kingdom framed; B goes home.
await page("window.game.feed('key 3'), 1");
check((await caption()).startsWith("The scoreboard.") && (await caption()).includes("The Lowlands, your kingdom") && (await caption()).includes("Blue-blood the Pure") && await page("document.querySelectorAll('#flat svg#scoreboard g.banner, #flat svg #scoreboard g.banner').length === 2"), `the home's Scoreboard shows the war, a banner for each kingdom (${(await caption()).slice(0, 60)})`);
await page("window.game.feed('key b'), 1");
check((await caption()).startsWith("Aldra the Witch (he) For Blue-blood"), "and B goes home again");
// A match against the AI (plan D74): the scoreboard's M is the Craggy
// Coast's turn, a siege of the summer bridge against its waves; left,
// home again.
await page("window.game.feed('key 3'), 1");
check((await caption()).includes("M: a match, the AI's turn."), `the scoreboard offers a match (${(await caption()).slice(-60)})`);
await page("window.game.feed('key m'), 1");
check((await caption()).includes("wave 0 of 5"), `M: the AI besieges the summer bridge, you defend (${(await caption()).slice(0, 60)})`);
await page("window.game.feed('choose 0 0'), 1");
check((await caption()).startsWith("Aldra the Witch (he) For Blue-blood"), "and left, home again");
await page("window.game.feed('key 4'), 1");
check((await caption()).startsWith("The market"), `the home's Market goes to the market (${(await caption()).slice(0, 40)})`);
check((await caption()).includes("8: Potion of invincibility, 55 gold (you carry 0 of 1) Second maze: P drinks it"), "the market sells a potion of invincibility, a way through the second maze (F70, D79)");
await page("window.game.feed('key b'), 1");
check((await caption()).startsWith("Aldra the Witch (he) For Blue-blood"), "and done there, home again");
await front("home");
check(await page("!!document.querySelector('#flat svg #menu')"), "the menu bar is drawn along the top");
// ? is Shift and the slash key: the page gives the game "key ?"
for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "?", code: "Slash", modifiers: 8, windowsVirtualKeyCode: 191, nativeVirtualKeyCode: 191, text: type === "keyDown" ? "?" : undefined });
check(await page("/Menu bar: H home/.test(document.querySelector('#flat svg #help')?.textContent)"), "? shows the help over the screen");
await page("window.game.feed('key down'), 1");
check(!(await page("!!document.querySelector('#flat svg #help')")) && (await caption()).startsWith("Aldra the Witch (he) For Blue-blood the Pure and the Lowlands. Level 1 Witch:"), "and a key closes it");
await page("window.game.feed('key 1'), 1");
check((await caption()).startsWith("Defend or attack?"), "Play asks for the side");
// The painting behind (plan D115): defending Fordhall, its street
// bright; the painting is served.
const behind = () => page("document.querySelector('#flat svg image')?.getAttribute('href') || ''");
check((await behind()) === "art/fordhall-bright.jpg", `defending Fordhall, the side is chosen over its bright painting (${await behind()})`);
check(await page("fetch('art/fordhall-gloom.jpg').then((r) => r.ok && r.headers.get('content-type').startsWith('image/'))"), "and its painting in gloom is served");
await front("side");
await page("window.game.feed('key 1'), 1");
check((await caption()).startsWith("How hard?"), "then how hard");
await front("difficulty");
await page("window.game.feed('key 3'), 1");
check((await caption()).startsWith("Defend Fordhall"), "and then the defender's road of levels");
check(await page("document.querySelector('#flat svg image').getAttribute('href') === 'art/block-castle-keep.jpg'"), "over the keep painting");
await front("road");
// The land map (plan D109): the level map's picture carries the land's
// scene, which the page's land player draws in 3D (8 regions made with
// Bloodshot), the land under cloud but round Fordhall, the tutorial and
// the road between; your banner walks from the castle to the tutorial.
const landScene = await page("document.querySelector('#flat svg metadata')?.textContent || ''");
check(/^land\('land', 4, 2\)$/m.test(landScene) && /^banner\('banner-lowlands', nums\('440\.0 540\.0 470\.0 605\.0 560\.0 440\.0', 2\)\)$/m.test(landScene), "the level map's picture carries the land's scene: the regions, and the banner's walk from Fordhall to the tutorial");
check(await until("window.game.player()?.land && window.game.player().count().regions === 8", 20000), "the page's land player draws it: the 8 regions of the land");
const landCount = await page("window.game.player().count()");
check(landCount.clouds > 800 && landCount.clouds < 1000 && landCount.thin > 0, `low cloud over most of the land, thin round the two levels ahead (${landCount.clouds} puffs, ${landCount.thin} thin)`);
check(await until("window.game.player().count().walking === 0 && window.game.player().count().banner.join(' ') === '560 440'", 20000), "and the banner walks the road to the tutorial's place, Millrace Bridge");
check(await page("document.body.classList.contains('solid') && getComputedStyle(document.querySelector('#flat svg g.flat')).display === 'none' && getComputedStyle(document.querySelector('#flat svg #menu')).display !== 'none'"), "the flat map gives way to the land; the title, the menu bar and the words stay over it");
// The land map's interaction (plan D110): a flag on each place by how
// its level stands, its words under the pointer, a click on a place
// told as its number; the flat map's hidden circles take no click.
const landAt = (n, what) => page(`(() => {
  const p = window.game.player().places().find((q) => q.n === ${n});
  const [x, y] = window.game.player().screen(p.x, p.z), c = document.querySelector('#view canvas');
  c.dispatchEvent(new MouseEvent('${what}', { bubbles: true, clientX: x, clientY: y }));
  return true;
})()`);
check(await page("(() => { const ps = window.game.player().places(); return ps.length === 3 && ps.filter((p) => p.flag === 2).length === 1 && ps.filter((p) => p.flag === 0).length === 2 && window.game.player().count().flags === 1; })()"), "the land shows the three places, the tutorial's a green arrowhead (open, not yet played), the outlines none");
await landAt(4, 'pointermove');
check(await page("[...document.querySelectorAll('#view div')].some((d) => d.style.display === 'block' && d.textContent === 'Millrace Bridge: Defend the Bridge: summer, open, the tutorial')"), "resting the pointer on the tutorial's place shows its words: the place, its level, how it stands");
const beforeCircle = await caption();
check(await page(`(() => {
  const svg = document.querySelector('#flat svg'), c = [...svg.querySelectorAll('#levels circle[stroke-dasharray]')][0];
  const m = svg.getScreenCTM(), x = m.a * +c.getAttribute('cx') + m.e, y = m.d * +c.getAttribute('cy') + m.f;
  document.querySelector('#view canvas').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }));
  return true;
})()`) && (await caption()) === beforeCircle, "a click on the land where the flat map's outline is hidden does nothing");
await landAt(2, 'click');
const chosenLine = (words) => `[...document.querySelectorAll('#flat svg text:not([text-anchor])')].some((x) => x.textContent === '${words}')`;
check(await until(chosenLine("Not yet known: locked, win a level joined to it first"), 5000), "a click on an outline's place chooses it and says what opens it");
await landAt(4, 'click');
check(await until(chosenLine("Summer bridge: open, the tutorial"), 5000), "a click on the tutorial's place chooses it again");
// The level map is a graph that grows (plan D40): at the start the
// tutorial, named, and the two levels joined to it as dim outlines; the
// page needs no scrolling and every circle is inside the picture.
// (in the picture's own units: in 3D its flat map is not shown, but
// the same picture is all there is in a browser without it)
const levelsFit = () => page(`(() => {
  const [w, h] = document.querySelector('#flat svg').getAttribute('viewBox').split(' ').slice(2).map(Number);
  const inside = [...document.querySelectorAll('#flat svg #levels circle')].every((c) => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'), r = +c.getAttribute('r'); return x - r >= 0 && x + r <= w && y - r >= 0 && y + r <= h; });
  return inside && document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight;
})()`);
check(await page("document.querySelectorAll('#flat svg #levels circle[stroke-dasharray]').length === 2 && /Summer bridge/.test(document.querySelector('#flat svg #levels').textContent) && !/Snow bridge|Hill fort/.test(document.querySelector('#flat svg #levels').textContent)"), "the level map shows the tutorial and two dim outlines, unnamed");
check(await levelsFit(), "and fits the window: nothing scrolls");
// No numbers (plan D51): each circle has a tooltip X_eTaL draws (an SVG
// <title>), and no text of the levels is a bare number.
check(await page("(() => { const t = [...document.querySelectorAll('#flat svg #levels circle > title')].map((x) => x.textContent); return t.length === 3 && t.includes('Defend the Bridge: summer (the tutorial), held by the Lowlands') && t.filter((x) => x.startsWith('Not yet known: ')).length === 2; })()"), "each level's circle has a tooltip: the venue's title (the tutorial named), an outline's what opens it");
check(await page("![...document.querySelectorAll('#flat svg #levels text')].some((x) => /^\\s*\\d+\\s*$/.test(x.textContent))"), "and no circle shows a bare number");
await page("window.game.feed('key enter'), 1");
// Before the first siege, a captain of the Lowlands speaks (once).
check((await caption()).startsWith("Marra of the Heron, captain of the ford They come up the road") && await page("document.querySelector('#flat svg g.banner')?.dataset.kingdom === '1'"), `before the first siege the Lowlands' captain speaks, under the banner (${(await caption()).slice(0, 60)})`);
await page("window.game.feed('key space'), 1");
check((await caption()).startsWith("Gold 100, lives 10, wave 0 of 5."), "a key goes on, and Enter on the first level plays it: Castle Defense in summer");
// F73, D99: the river under the bridge runs on past the board's edge in
// the scene the 3D player is given (its water surface from x -24 to 44,
// the 20 tiles of the board and the ground round it), not stopping short.
const river = await page("(() => { const m = /water\\(nums\\('([^']*)'/.exec(document.querySelector('#flat svg metadata').textContent); if (!m) return null; const v = m[1].split(' ').map(Number).filter((_, i) => i % 3 === 0); return [Math.min(...v), Math.max(...v)]; })()");
check(river && river[0] === -24 && river[1] === 44, `the summer siege's river runs past the board, west and east (${river})`);
await page("document.getElementById('leave').click(), 1");
check((await caption()).startsWith("Defend Fordhall"), "Map (Esc) leaves the level for the road");
{
  // a real click on the tutorial's circle takes it, as Enter did
  const at = await page("(() => { const c = [...document.querySelectorAll('#flat svg #levels circle')].find((c) => c.getAttribute('fill') === '#c9a66b'); return [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]; })()");
  await click(at[0], at[1]);
  check((await caption()).startsWith("Gold 100, lives 10, wave 0 of 5."), `a click on the summer bridge's circle (${at}) plays it`);
  await page("document.getElementById('leave').click(), 1");
  check((await caption()).startsWith("Defend Fordhall"), "and Map leaves it for the level map again");
}
await page("document.getElementById('leave').click(), 1");
check((await caption()).startsWith("Aldra the Witch (he) For Blue-blood the Pure and the Lowlands. Level 1 Witch:"), "and again goes back home");

// What is won is kept: a place called done is still won after the page
// is loaded again; starting over (home's Start over, Yes) forgets it,
// for this profile alone (feedback F1: New game erased a profile).
await page("try { localStorage.clear(); } catch {} 1");
check(await open("?hold"), "the page starts, keeping what is won");
await page("window.game.feed('key d'), window.game.feed('choose 1 7'), 1");
await space();
check((await caption()).includes("1 won"), "a place is won");
check(await open("?hold"), "the page is loaded again");
check((await caption()).includes("1 won") && /experience 2\b/.test(await caption()), "and it is still won, with its experience");
check(!(await page("!!document.getElementById('forget')")), "the page has no button of its own that forgets the save");
// another profile in the same save, which starting over must not touch
await page("localStorage.setItem('evolving-game/castle.save', localStorage.getItem('evolving-game/castle.save') + '\\np.zed.profile 1\\np.zed.resource.gold 9'), 1");
check(await open("?hold"), "loaded again, with a second profile stored");
await page("window.game.feed('choose 0 0'), 1");
check(/Experience 2\b/.test(await caption()), `the map left, the profile's home (${(await caption()).slice(0, 60)})`);
await page("window.game.feed('key 7'), 1");
check((await caption()).startsWith("Start over as") && (await caption()).includes("No, keep my progress"), `Start over asks first, No chosen (${(await caption()).slice(0, 60)})`);
await page("window.game.feed('key 1'), 1");
check(/Experience 2\b/.test(await caption()), "No goes home, forgetting nothing");
await page("window.game.feed('key 7'), window.game.feed('key 2'), 1");
check(/Experience 0, gold 0\b/.test(await caption()), `Yes starts over: home again, nothing won (${(await caption()).slice(0, 60)})`);
check(await page("/p\\.zed\\.resource\\.gold 9/.test(localStorage.getItem('evolving-game/castle.save'))"), "and the other profile is kept as it was");
check(await open("?hold"), "loaded again");
check(await page("!/^p\\.(?!zed\\.)[^.\\n]+\\.venue\\.[^ ]+\\.done 1$/m.test(localStorage.getItem('evolving-game/castle.save'))"), "it stays forgotten: no place won in the saved profile");
// A profile that has held the first bridge has the treasury at home,
// and taken it plays the treasury (plan D27).
await page("localStorage.setItem('evolving-game/castle.save', localStorage.getItem('evolving-game/castle.save') + '\\np.zed.venue.bridge-1.done 1'), 1");
check(await open("?hold"), "loaded again, the other profile having held the first bridge");
await page("window.game.feed('choose 0 0'), window.game.feed('key q'), 1");
const zed = await page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).find((t) => /^\\d+\\. Zed of /.test(t)) || ''");
await page(`window.game.feed('key ${zed.slice(0, 1)}'), 1`);
check(/4\. Treasury: earns while you defend elsewhere/.test(await page("document.querySelector('#flat svg').textContent")) && !/War chest/.test(await page("document.querySelector('#flat svg').textContent")), `its home offers the treasury, fourth (after the scoreboard), and not the war chest (${zed})`);
await page("window.game.feed('key 4'), 1");
check(/^The treasury/.test(await page("document.querySelector('#flat svg').textContent")), "taken, it is the treasury");
// It is on the level map too (F36): left, home, Play, the side and how
// hard show the defender's map, with the treasury's coin at the top
// right and its tooltip; a real click on the coin plays the treasury.
await page("window.game.feed('choose 0 0'), 1");
for (const k of ["1", "1", "3"]) await page(`window.game.feed('key ${k}'), 1`);
check((await caption()).startsWith("Defend Fordhall") && await page("[...document.querySelectorAll('#flat svg #idle g.idle text')].map((x) => x.textContent).join('|') === 'T|The treasury'") && await page("/^The treasury \\(an idle game, unlocked\\): /.test(document.querySelector('#flat svg #idle g.idle circle > title')?.textContent)"), `the level map shows the treasury unlocked: a coin, its letter T and its name at the top right, with a tooltip (${(await caption()).slice(0, 60)})`);
// The market is known from the start: its coin follows the treasury's.
check(await page("[...document.querySelectorAll('#flat svg #idle g.market text')].map((x) => x.textContent).join('|') === 'M|The market'"), "the level map shows the market's coin, M, after the treasury's");
await click(1140, 100);
check(await until("/^The treasury/.test(document.querySelector('#flat svg').textContent)", 4000), "a click on its coin plays the treasury");
// ?debug with profiles stored: the map of every place all the same (it
// once typed its keys into the first stored profile's screens, where D
// is the hall of deeds), and the save left as it was.
const stored = await page("localStorage.getItem('evolving-game/castle.save')");
check(await open("?hold&debug"), "loaded with ?debug, profiles stored");
check((await caption()).includes("26 of 26 places known"), `?debug opens the map of every place though profiles are stored (${(await caption()).slice(0, 60)})`);
check(await page("localStorage.getItem('evolving-game/castle.save')") === stored, "and the stored save is untouched");
// Every level shown (campaign.all, the key D of the realm's map, here
// stored in a profile): the attacker's whole graph, eleven levels over
// seven columns, still fits the window (plan D40).
await page("localStorage.setItem('evolving-game/castle.save', 'p.all.profile 1\\np.all.campaign.all 1'), 1");
await send("Page.navigate", { url: base + "?hold" });
check(await until("document.title.endsWith(': ready')"), "loaded with a profile that shows every level");
await page("window.game.feed('key space'), 1");
{
  const all = await page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).find((t) => /^\\d+\\. All/.test(t)) || ''");
  for (const k of [all.slice(0, 1), "1", "2", "3"]) await page(`window.game.feed('key ${k}'), 1`);
  check((await caption()).startsWith("Attack Skerryhold") && (await page("document.querySelectorAll('#flat svg #levels circle[fill=\"#c9a66b\"]').length")) === 11, `the attacker's level map with all eleven levels named (${(await caption()).slice(0, 40)})`);
  check(await levelsFit(), "and every level fits the window: nothing scrolls");
}
// Each side's own wins (F64): a profile that won the summer bridges,
// the troll, the city, the gate maze and the dungeon defending (the
// venue done and done defending, as the castle records a win), and one
// from before the sides were kept (the venue done alone): the
// attacker's map names the winter camp alone, open.
for (const tag of ["defend", ""]) {
  const won = ["bridge-1", "bridge-2", "bridge-3", "troll", "city", "gate-maze", "dungeon"].map((id) => `\\np.def.venue.${id}.done 1` + (tag ? `\\np.def.venue.${id}.done.${tag} 1` : "")).join("");
  await page(`localStorage.setItem('evolving-game/castle.save', 'p.def.profile 1${won}'), document.title = '', 1`);
  await send("Page.navigate", { url: base + "?hold" });
  await until("document.title.endsWith(': ready') && !!document.querySelector('#flat svg')");
  await page("window.game.feed('key space'), 1");
  const def = await page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).find((t) => /^\\d+\\. Def/.test(t)) || ''");
  for (const k of [def.slice(0, 1), "1", "2", "3"]) await page(`window.game.feed('key ${k}'), 1`);
  const named = await page("document.querySelectorAll('#flat svg #levels circle[fill=\"#c9a66b\"]').length");
  check((await caption()).startsWith("Attack Skerryhold") && named === 1, `won defending${tag ? "" : " (an old save)"}, the attacker's map names its tutorial alone (${named} named; ${(await caption()).slice(0, 40)})`);
}
// Game slots (plan D62): a game kept from before the slots is in the
// first; an evil game begun in an empty slot serves Crimson the Cruel,
// shows his banner and besieges Fordhall; a slot freed is asked first,
// then forgotten, every other game kept.
{
  const slotTexts = () => page("[...document.querySelectorAll('#flat svg text')].map((x) => x.textContent).filter((t) => /^\\d\\. /.test(t)).join('|')");
  const banners = () => page("[...document.querySelectorAll('#flat svg g.banner')].map((g) => g.dataset.kingdom).join(' ')");
  const feedKeys = async (keys) => { for (const k of keys) await page(`window.game.feed('key ${k}'), 1`); };
  await page("localStorage.setItem('evolving-game/castle.save', 'p.ann.profile 1\\np.ann.front.name.ann 1\\np.ann.resource.xp 250\\np.ann.stat.won 3'), 1");
  await send("Page.navigate", { url: base + "?hold" });
  check(await until("document.title.endsWith(': ready')"), "loaded with a game saved before the slots");
  await feedKeys(["space"]);
  check((await slotTexts()).startsWith("1. Ann of the Lowlands: Soldier, level 3, 3 places held|2. Empty: begin a new game|3. Empty: begin a new game|4. Empty: begin a new game|5. Empty: begin a new game|6. Free a slot"), `it is in the first slot, serving the Lowlands; the others are empty (${await slotTexts()})`);
  await feedKeys(["2", "2", "v", "a", "l", "enter", "4", "5"]);
  check((await caption()).startsWith("Crimson the Cruel So, Val.") && (await banners()) === "2", `evil: Crimson the Cruel speaks, proud and ruthless, under his banner (${(await caption()).slice(0, 60)})`);
  await feedKeys(["space"]);
  check((await caption()).startsWith("Val the Thief (") && (await caption()).includes("For Crimson the Cruel and the Craggy Coast.") && (await banners()) === "2", `evil, in the second slot: Val serves Crimson the Cruel, under his banner (${(await caption()).slice(0, 80)})`);
  check(await page("(() => { const s = localStorage.getItem('evolving-game/castle.save'); return /^p\\.val\\.character\\.kingdom 2$/m.test(s) && /^p\\.val\\.front\\.slot 2$/m.test(s); })()"), "the new game is kept at once, its kingdom and its slot in the save");
  await feedKeys(["q"]);
  check((await slotTexts()).includes("2. Val of the Craggy Coast: Thief, level 1, 0 places held") && (await banners()) === "1 2", `the slots show both games and their banners (${await slotTexts()})`);
  await feedKeys(["2", "1", "2", "3"]);
  check((await caption()).startsWith("Attack Fordhall"), `resumed, Val's attack besieges the Lowlands' castle (${(await caption()).slice(0, 40)})`);
  await page("window.game.feed('choose 0 0'), 1");
  await feedKeys(["q", "6"]);
  check((await caption()).startsWith("Free a slot"), "Free a slot lists the games");
  await feedKeys(["2"]);
  check((await caption()).startsWith("Free the slot of Val?") && (await caption()).includes("No, keep this game"), "one chosen is asked again in the picture, No chosen");
  await feedKeys(["1"]);
  check((await caption()).startsWith("Free a slot") && await page("/p\\.val\\.profile/.test(localStorage.getItem('evolving-game/castle.save'))"), "No keeps it");
  await feedKeys(["2", "2"]);
  check((await caption()).startsWith("Choose a game") && (await slotTexts()).includes("2. Empty: begin a new game"), `Yes frees the slot (${await slotTexts()})`);
  check(await page("(() => { const s = localStorage.getItem('evolving-game/castle.save'); return !/p\\.val\\./.test(s) && /^p\\.ann\\.resource\\.xp 250$/m.test(s); })()"), "the freed game is forgotten in the save, the other kept");
}
await page(`localStorage.setItem('evolving-game/castle.save', ${JSON.stringify(stored)}), 1`);

// On foot: the second game, seen through an eye, walked with held keys.
const ticks = (n) => page(`(() => { for (let i = 0; i < ${n}; i++) window.game.feed('tick 0.05'); return 1; })()`);
check(await open("?hold&game=foot&fresh"), "the page starts on foot (?game=foot)");
check((await caption()).startsWith("Row 20, column 4, facing north."), "you stand at the entrance, facing north");
await sleep(300);
check((await page("window.game.player().count().eye")) === 1 || /eye\(/.test(await page("window.game.picture()")), "the scene is seen through an eye");
await key("keyDown", "w", "KeyW", 87);
await ticks(40);
check((await caption()).startsWith("Row 15, column 4"), "W held for two seconds walks five tiles north");
await key("keyUp", "w", "KeyW", 87);
await ticks(20);
check((await caption()).startsWith("Row 15, column 4"), "let go, you stand still");
await key("keyDown", "ArrowRight", "ArrowRight", 39);
await ticks(18);
await key("keyUp", "ArrowRight", "ArrowRight", 39);
check((await caption()).includes("facing east"), "the right arrow turns you to the east");
// Many keys in a walk seen through your eyes, the clock held, some
// changing nothing: each is answered (the picture shown again), so the
// page's hang warning never comes up (F42).
for (let i = 0; i < 12; i++) for (const type of ["keyDown", "keyUp"]) await key(type, i % 2 ? "x" : "ArrowLeft", i % 2 ? "KeyX" : "ArrowLeft", i % 2 ? 88 : 37);
check((await page("window.game.stuck()")) === "", `a walk with many keys never raises the hang warning (${(await page("window.game.stuck()")).slice(0, 60)})`);
await page("document.getElementById('open-help').click(), 1");
check((await page("document.querySelector('#help-text').textContent")).includes("W A S D"), "Help is this game's own");
await page("document.getElementById('help').close(), 1");
check(await page("document.getElementById('pick-foot').classList.contains('on') && !document.getElementById('pick-watch').classList.contains('on')"), "the header shows which game is played");
await page("document.getElementById('pick-watch').click(), 1");
check((await caption()).startsWith("Row 20, column 4; 37 steps to walk"), "the other button goes back to watching the walk");

// Castle Defense: the third game, seen from behind the wall looking
// out (the map turned). A real click on grass beside the road builds
// the tower chosen; the space bar sends a wave; enemies
// come and the tower's shots pay.
check(await open("?hold&game=defense&fresh"), "the page starts Castle Defense (?game=defense)");
check((await page("document.title")) === "Evolving Game: Castle Defense: ready", "its title is the game's");
check((await caption()).startsWith("Gold 100, lives 10, wave 0 of 5. Building: archer (40 gold)."), "it starts with 100 gold and no wave sent");
await click(464, 203);
check((await caption()).startsWith("Gold 60,") && (await caption()).endsWith("Built."), "a click on open ground beside the road builds an archer tower for 40 gold");
check((await page("window.game.picture()")).includes("piece('archer', nums('7.5 5.5 "), "on the tile clicked (row 6, column 8 of the map seen from behind the wall), though the header has wrapped since the board was made");
await click(444, 193);
check((await caption()).endsWith("Towers stand on open ground."), `a click on the road builds nothing, and the game says why (${await caption()}; ${JSON.stringify(await page("window.game.said()"))})`);
await key("keyDown", "2", "Digit2", 50);
await key("keyUp", "2", "Digit2", 50);
check((await caption()).includes("Building: fire (70 gold)"), "the key 2 chooses the fire tower");
await space();
check((await caption()).includes("wave 1 of 5"), "the space bar sends the first wave");
await ticks(200);
check(/Gold (6[5-9]|[7-9]\d),/.test(await caption()), `the tower's shots pay (${(await caption()).slice(0, 30)})`);
await sleep(400);
const army = await page("window.game.player().count().pieces");
check(army >= 2, `the tower and the enemies on the road are drawn (${army} pieces)`);
// Tall towers hide what is behind them (F59): V sees the board from
// high above, O turns it a quarter round (the loop's keys, kept as
// settings.view). The scene's camera follows; a real click on a tile
// as it is drawn now builds on that tile: where the tile lands is
// worked out here from the scene's camera line, apart from the
// program's own inverse (lib/View's vw:f_lat).
{
  const camera = async () => (await page("window.game.picture()")).match(/camera\(nums\('([^']+)', 3\)\[0\], nums\('([^']+)', 3\)\[0\], ([\d.]+)\)/);
  const before = await camera();
  for (const [k, c, n] of [["v", "KeyV", 86], ["o", "KeyO", 79]]) { await key("keyDown", k, c, n); await key("keyUp", k, c, n); }
  await sleep(400);
  const turned = await camera();
  check(before[2] === "0.612 0.5 0.612" && turned[2] === "-0.354 0.866 0.354", `V and O: the board seen from high above, turned a quarter (camera ${before[2]} to ${turned[2]})`);
  const view = (await page("window.game.picture()")).match(/view\((\d+), (\d+),/).slice(1).map(Number);
  const [t, d, sc] = [turned[1].split(" ").map(Number), turned[2].split(" ").map(Number), Number(turned[3])];
  const len = Math.hypot(d[2], d[0]), r = [d[2] / len, 0, -d[0] / len];
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
  const ground = Number((await page("window.game.picture()")).match(/piece\('archer', nums\('7.5 5.5 ([\d.]+)/)[1]);
  const spot = (x, z) => { const q = [x - t[0], ground - t[1], z - t[2]]; return [view[0] / 2 + sc * (q[0] * r[0] + q[1] * r[1] + q[2] * r[2]), view[1] / 2 - sc * (q[0] * u[0] + q[1] * u[1] + q[2] * u[2])]; };
  const [tx, tz] = [9.5, 5.5];
  await click(...spot(tx, tz));
  console.log(`info: turned, a click at the tile ${tx} ${tz}: ${(await caption()).slice(-40)}`);
  check((await caption()).endsWith("Built.") && new RegExp(`piece\\('(archer|fire|ice)', nums\\('${tx} ${tz} `).test(await page("window.game.picture()")), `seen so, a real click on a tile builds on that tile (${tx}, ${tz})`);
  for (const [k, c, n] of [["o", "KeyO", 79], ["o", "KeyO", 79], ["o", "KeyO", 79], ["v", "KeyV", 86]]) { await key("keyDown", k, c, n); await key("keyUp", k, c, n); }
  check((await camera())[2] === "0.612 0.5 0.612", "three more turns and V again: the board as it was");
}
// The settings panel every game has (lib/Mode): a real click on the
// strip's gear opens it over the game; ticks while it is open change
// nothing (the game is paused); the gear again resumes it.
const gearAt = () => page("(() => { const r = document.querySelector('#flat svg .sound [data-control=settings] rect').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
const press = async ([x, y]) => { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); };
await press(await gearAt());
check(await page("!!document.querySelector('#flat svg .panel')"), "the strip's gear opens the settings panel over the game");
const scene = () => page("document.querySelector('#flat svg metadata#scene').textContent");
const heldCaption = await caption(), heldScene = await scene();
await ticks(60);
check((await caption()) === heldCaption && (await scene()) === heldScene, "ticks while it is open change nothing: the game is paused");
await press(await gearAt());
await ticks(20);
check(!(await page("!!document.querySelector('#flat svg .panel')")) && (await scene()) !== heldScene, "the gear again resumes it from where it was");
if (capture) {
  await sleep(600);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  mkdirSync(join(root, "images/look"), { recursive: true });
  writeFileSync(join(root, "images/look/defense.png"), Buffer.from(shot.data, "base64"));
}
// The dark places' light (F27, F9): the path in the storm (the sixth
// place) and at the hill fort (the twenty-third) reads as well as in
// the snow (the third). Measured on the 3D view as shown: the mean
// brightness (0 to 255) of the window's pixels at the middle of every
// road tile, found where the flat picture (hidden, but drawn where the
// 3D board is) draws road tops.
const pathLuma = async (place) => {
  await open("?hold&debug&fresh");
  await page(`window.game.feed('choose 1 ${place}'), 1`);
  await ticks(2);
  await sleep(1200);
  const at = await page(`(() => {
    const svg = document.querySelector('#flat svg'), r = document.getElementById('stage').getBoundingClientRect();
    const [w, h] = svg.getAttribute('viewBox').split(' ').slice(2).map(Number);
    const fit = Math.min(r.width / w, r.height / h);
    return [...svg.querySelectorAll('.flat polygon[fill="#b9a37a"]')].map((p) => {
      const n = p.getAttribute('points').split(/[ ,]+/).map(Number);
      const x = (n[0] + n[2] + n[4] + n[6]) / 4, y = (n[1] + n[3] + n[5] + n[7]) / 4;
      return [r.left + r.width / 2 + (x - w / 2) * fit, r.top + r.height / 2 + (y - h / 2) * fit];
    });
  })()`);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  return page(`new Promise((ok) => {
    const i = new Image();
    i.onload = () => {
      const d = document.createElement('canvas');
      d.width = i.width; d.height = i.height;
      const g = d.getContext('2d');
      g.drawImage(i, 0, 0);
      const k = i.width / window.innerWidth;
      let s = 0, n = 0;
      for (const [x, y] of ${JSON.stringify(at)}) {
        const p = g.getImageData(Math.round(x * k) - 2, Math.round(y * k) - 2, 5, 5).data;
        for (let j = 0; j < p.length; j += 4) { s += (p[j] + p[j + 1] + p[j + 2]) / 3; n += 1; }
      }
      ok([n ? s / n : 0, ${at.length}]);
    };
    i.src = 'data:image/png;base64,${shot.data}';
  })`);
};
{
  const [snow, n3] = await pathLuma(3), [storm, n6] = await pathLuma(6), [hill, n23] = await pathLuma(23);
  console.log(`info: the path's brightness: snow ${snow.toFixed(1)} (${n3} tiles), storm ${storm.toFixed(1)} (${n6}), hill fort ${hill.toFixed(1)} (${n23})`);
  check(n3 > 10 && n6 > 10 && n23 > 10, "the path's tiles are found in each");
  // the snow's path is lit by a sun twice as high and set in white; two
  // thirds of it reads plainly on grass and keeps the dusk a dusk (they
  // were a quarter and an eighth before their light was lifted)
  check(storm >= 0.65 * snow, `the storm's path reads, near the snow's (${storm.toFixed(1)} against ${snow.toFixed(1)})`);
  check(hill >= 0.65 * snow, `and the hill fort's (${hill.toFixed(1)} against ${snow.toFixed(1)})`);
  // F58: the hill fort's path no longer ends at a wall with nothing
  // behind it: its own town stands there, houses and chimney smoke
  check(await page("(() => { const t = document.querySelector('#flat svg metadata').textContent; return /tiles\\('house'/.test(t) && t.includes(\"particles('smoke'\"); })()"), "behind the hill fort's wall stands its town: houses and smoke in its scene");
  // F74: and its wall runs on past the map's edges all round the town,
  // lengths of wall stood beyond the map's own wall row
  check(await page("(() => { const t = document.querySelector('#flat svg metadata').textContent; return (t.match(/tiles\\('wall'/g) || []).length === 2 && /tiles\\('wall', '[^']*', nums\\('-3\\.5 16\\.5 /.test(t); })()"), "and the hill fort's wall runs round its town, from past the map's west edge");
  if (capture) {
    await sleep(600);
    const img = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(root, "images/look/hill-fort.png"), Buffer.from(img.data, "base64"));
  }
}
// A road that branches (the storm, the castle's sixth place): each
// enemy takes the road or a track cutting the corner of the road's
// loop, as the seed chooses, and one is seen on the track (rows 6 and
// 7 of column 17 of the map seen from behind the wall), where the road
// itself never runs.
check(await open("?hold&debug&fresh"), "the castle's map of every place");
await page("window.game.feed('choose 1 6'), 1");
check((await caption()).startsWith("Gold 100, lives 12, wave 0 of 5."), "its sixth place is a level of Castle Defense, the storm");
await space();
let onTrack = false;
for (let k = 0; k < 60 && !onTrack; k++) {
  await ticks(4);
  onTrack = await page("[...window.game.picture().matchAll(/piece\\('runner', nums\\('([-0-9.]+) ([-0-9.]+) /g)].some((m) => Math.abs(Number(m[1]) - 16.5) < 0.01 && Number(m[2]) > 5.0 && Number(m[2]) < 7.4)");
}
check(onTrack, "an enemy walks the track beside the road's loop: the road branches");

// The attack: Storm the Bridge in summer (the castle's twentieth
// place), Castle Defense as the besieger. The wave counts up with the
// time and its loot a tile grows (feedback F41).
check(await open("?hold&debug&fresh"), "the castle's map of every place, for the attack");
await page("window.game.feed('choose 1 20'), 1");
check((await caption()).startsWith("Gold 150, through 0 of 5, sent 0, towers 2, wave 1 of 5 (0.5 gold a tile), its goal 1 through."), `its twentieth place is the summer siege, in its first wave, with its goal (${(await caption()).slice(0, 110)})`);
check(await page("[...document.querySelectorAll('#flat svg text')].some((t) => t.textContent === 'Wave 1 of 5: goal 1 through, 0 so far')"), "the wave's goal is drawn on the board (F46)");
// The stats and the rest on lines of their own, none running off the
// picture (F71).
const fits = await page("(() => { const svg = document.querySelector('#flat svg'); const w = svg.viewBox.baseVal.width; const ts = [...svg.querySelectorAll('text:not([text-anchor])')]; return [ts.length, ts.every((t) => { const b = t.getBBox(); return b.width > 0 && b.x + b.width <= w; })]; })()");
check(fits[0] >= 2 && fits[1], `the siege's caption is on lines of its own, each inside the picture (F71: ${fits})`);
await ticks(620);
check((await caption()).includes("wave 2 of 5 (1.0 gold a tile), its goal 2 through") && (await caption()).includes("Wave 1's goal of 1 through was missed"), "thirty seconds on, the second wave, whose loot is more, and the first wave's goal missed is said");
// A real click on a creep's button sends one of it at once (feedback
// F40); there is no Send button; the keys still choose and send.
const labels = () => page("[...document.querySelectorAll('#flat svg text')].map((t) => t.textContent)");
check(!(await labels()).some((t) => t.trim() === "Send"), "the siege has no Send button");
const brute = await page("(() => { const t = [...document.querySelectorAll('#flat svg text')].find((x) => x.textContent.includes('brute (20 gold)')); if (!t) return null; const r = t.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()");
check(brute !== null, "the brute's button is drawn");
if (brute) await press(brute);
check(/sent 1,/.test(await caption()) && (await caption()).includes("Sending: brute (20 gold). Sent."), `a click on the brute's button sends a brute at once (${(await caption()).slice(0, 120)})`);
await key("keyDown", "3", "Digit3", 51);
await key("keyUp", "3", "Digit3", 51);
check((await caption()).includes("Sending: shield bearer (25 gold)") && /sent 1,/.test(await caption()), "the key 3 chooses the shield bearer, sending nothing");
await space();
check(/sent 2,/.test(await caption()) && (await caption()).includes(" Sent."), "and the space bar sends one");

// The way at a fork (F50): in the snow siege (the twenty-first place)
// arrows at the fork pulse until the first creep is sent; a real click
// on the track's arrow chooses it, F the next way, and the caption says
// which.
check(await open("?hold&debug&fresh"), "the castle's map, for the snow siege");
await page("window.game.feed('choose 1 21'), 1");
const arrow = (name) => page(`(() => { const t = [...document.querySelectorAll('#flat svg text')].find((x) => x.textContent.endsWith('${name}') && x.textContent.length < 12); if (!t) return null; const r = t.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, !!t.querySelector('animate')]; })()`);
const [road, track] = [await arrow("-> road"), await arrow("-> track")];
check(road && track && road[2] && track[2], "arrows at the fork name the road and the track, pulsing");
check((await caption()).includes("Way: either (F)."), "the caption says either way is taken, and how to choose");
if (track) await press(track.slice(0, 2));
check((await caption()).includes("Way: the track") && !!(await arrow("=> track")), `a click on the track's arrow chooses it (${(await caption()).slice(-90)})`);
await key("keyDown", "f", "KeyF", 70);
await key("keyUp", "f", "KeyF", 70);
check((await caption()).includes("Way: either"), "F chooses the next way: either again");
await space();
const still = await arrow("-> track");
check(still && !still[2], "once a creep is sent the arrows stay, no longer pulsing");

// The flat picture alone.
check(await open("?flat&hold&game=walk&fresh"), "the flat page starts");
check(!(await page("!!document.querySelector('#view canvas')")), "no 3D is drawn there");
check((await page("document.querySelectorAll('#flat .flat polygon').length")) > 400, "the flat board is drawn");
await click(364, 221);
check((await caption()).includes("Pointing at row 10, column 7: bridge."), "a click on the flat picture names the tile too");

// The clock: left alone, the walk goes by itself and ends.
check(await open("?game=walk&fresh"), "the page starts with its clock");
check(await until("document.querySelector('#flat svg text').textContent.includes(' 3 walked')", 8000), "the clock's ticks walk the walker");

// The watchdog: a walk played to its end says so on the stage (the
// walk's programs have no menu), and Esc goes to the castle's menu; the
// debug panel tells the engine's state and saves a report with every
// event; ~ always starts the castle again.
check(await open("?hold&game=walk&fresh"), "the walk starts held");
check(await page("(() => { for (let i = 0; i < 20000 && !document.body.classList.contains('over'); i++) window.game.feed('tick 0.05'); return document.body.classList.contains('over'); })()"), "fed ticks, the walk ends");
check((await page("window.game.stuck()")).includes("This game is over"), `the stage says the game is over and how to go on (${(await page("window.game.stuck()")).slice(0, 60)})`);
for (const type of ["keyDown", "keyUp"]) await key(type, "Escape", "Escape", 27);
check((await page("window.game.program()")) === "castle/play.xtl" && !(await page("window.game.stuck()")) && !(await page("document.body.classList.contains('over')")), "Esc then goes to the castle, the banner gone");
for (const type of ["keyDown", "keyUp"]) await key(type, "`", "Backquote", 192);
check(/engine +running/.test(await page("window.game.debug()")) && /events +\d+ keys and clicks/.test(await page("window.game.debug()")), "the debug panel tells the engine running and the events given");
for (const k of ["space", "enter"]) await page(`window.game.feed('key ${k}'), 1`);
check((await page("window.game.report()")).includes("--- the events since (2)\nkey space\nkey enter"), "the report has every event since the start, for the command line");
for (const type of ["keyDown", "keyUp"]) await key(type, "`", "Backquote", 192);
await page("window.game.feed('key enter'), 1");
const beforeTilde = await caption();
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "~", code: "Backquote", modifiers: 8, windowsVirtualKeyCode: 192 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "~", code: "Backquote", modifiers: 8, windowsVirtualKeyCode: 192 });
check((await page("window.game.report()")).includes("--- the events since (0)") && (await caption()) !== beforeTilde, "~ starts the castle again from its start");

// Self-contained: every request was to the page's own address.
const foreign = asked.filter((u) => !u.startsWith(base) && !u.startsWith("data:") && !u.startsWith("blob:") && u !== "about:blank" && u !== font);
check(foreign.length === 0, `the game asks nothing of another site${foreign.length ? ": " + foreign.join(" ") : ""}`);
const missing = await page("document.getElementById('err').textContent");
check(!missing, `no error on the page${missing ? ": " + missing : ""}`);

console.log(failed ? `browser-test: ${failed} failed` : "browser-test: ok");
await done(failed ? 1 : 0);
