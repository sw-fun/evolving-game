// Land: the land map's player (docs/plan.md D109). It draws the calls of
// a land scene (lib/View's vw:l_andScene), a line each, and decides
// nothing about the game:
//   view(w, h, background)              the picture's size
//   land(name, columns, rows)           the land's regions, the models
//                                       NAME-ROW-COLUMN.glb (meters: x
//                                       east, z south, y up)
//   clouds(nums('x z c ...', 3))        every place and how it is
//                                       clouded: 0 under cloud, 1 thin,
//                                       2 clear
//   ways(nums('ax az bx bz ...', 4))    the roads out of the cloud
//   banner(model, nums('x z ...', 2))   the banner walks these places,
//                                       first to last, and stands there
//   place(n, x, z, flag, 'words')       a place shown: its flag (0 none,
//                                       1 won: checkered, 2 open: a green
//                                       arrowhead, 3 lost: a red X) and
//                                       its words, shown under the pointer
//   sign(x, z, 'up')                    a sign over a road at a fork,
//                                       naming the arrow key it answers
// Low cloud covers the land but round the places clear and along the
// roads between them; it parts slowly as they clear. The camera looks
// from one fixed direction and never turns: the wheel zooms toward the
// pointer, a drag flies, and it follows the banner while it walks. A
// click (not a drag) on a place is told as its number (onPlace); any
// other is told in the picture's units, as the board's is (so the menu
// bar and the coins over the land are clicked as ever).
//
// A workaround, as small as can be: the board player of
// X_eTaL-extensions has no land module (docs/xetal-extensions-asks.md,
// "A land map module"), so the page draws a land scene with this in
// the board's place. Remove it when that lands.
import * as THREE from 'three';
import { GLTFLoader } from '../ext/vendor/three/loaders/GLTFLoader.js';

// Is this scene a land's (it has a land call)?
export const isLand = (calls) => /^land\(/m.test(calls);

const STEP = 40, WIDE = 1600, DEEP = 1000; // the cloud's grid, the land's size (meters)
const OPEN = 120, ROAD = 60, THIN = 0.5, SPEED = 90; // clear round a place, along a road; a thin cloud's size; the banner, m/s
const DIR = new THREE.Vector3(0, -1380, -1220).normalize();

export function landPlayer(host, calls, options = {}) {
  const folder = options.models || './models/';
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!options.keep });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.AgXToneMapping;
  host.appendChild(renderer.domElement);
  const el = renderer.domElement;
  el.style.display = 'block';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9fb4c4');
  scene.fog = new THREE.Fog('#9fb4c4', 1800, 4200);
  scene.add(new THREE.HemisphereLight('#dfe8f0', '#5a5040', 1.4));
  const sun = new THREE.DirectionalLight('#fff2dd', 2.6);
  sun.position.set(1400, 900, 940);
  sun.target.position.set(800, 0, 540);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -1000, right: 1000, top: 700, bottom: -700, near: 10, far: 3000 });
  sun.shadow.mapSize.set(4096, 4096);
  scene.add(sun, sun.target);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 8000);
  const look = { w: 1200, h: 800, target: new THREE.Vector3(800, 0, 540), dist: 1300, follow: true };
  const loader = new GLTFLoader(), gone = new AbortController(), until = { signal: gone.signal };
  const ground = [], state = { regions: 0, loaded: 0, name: '', clouds: '', ways: '', banner: '', marks: '' };
  let running = true;

  const nums = (text, k) => {
    const v = text.trim() ? text.trim().split(/\s+/).map(Number) : [], rows = [];
    for (let i = 0; i < v.length; i += k) rows.push(v.slice(i, i + k));
    return rows;
  };
  const glb = (model) => fetch(`${folder}${model}.glb`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
    .then((bytes) => (bytes && running ? loader.parseAsync(bytes, folder).catch(() => null) : null));

  // the land's regions, once
  const lands = (name, columns, rows) => {
    if (state.name === name) return;
    state.name = name;
    state.regions = columns * rows;
    for (let r = 1; r <= rows; r++) for (let c = 1; c <= columns; c++) {
      glb(`${name}-${r}-${c}`).then((g) => {
        if (!g || !running) return;
        g.scene.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = true;
          if (!o.isInstancedMesh) ground.push(o);
        });
        scene.add(g.scene);
        state.loaded += 1;
        stand();
        restand();
        if (state.loaded === state.regions) for (const p of puffs) p.y = height(p.x, p.z) + 45 + p.u * 20;
      });
    }
  };

  // the cloud: a puff every STEP meters, each easing to its size
  const puffs = [];
  for (let z = STEP / 2; z < DEEP; z += STEP) for (let x = STEP / 2; x < WIDE; x += STEP) {
    const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, u = h - Math.floor(h);
    puffs.push({ x: x + (u - 0.5) * STEP * 0.6, z: z + (0.5 - u) * STEP * 0.6, u, y: 90 + u * 20, r: 30 + u * 18, now: 1, want: 1 });
  }
  const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#7d8894', transparent: true, opacity: 0.94 }), puffs.length);
  cloud.frustumCulled = false;
  scene.add(cloud);
  const near = (p, q) => Math.hypot(p.x - q[0], p.z - q[1]);
  const off = (p, w) => { // how far a puff is from a road
    const [ax, az, bx, bz] = w, dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / l));
    return Math.hypot(p.x - ax - t * dx, p.z - az - t * dz);
  };
  const part = () => {
    const places = nums(state.clouds, 3), ways = nums(state.ways, 4);
    for (const p of puffs) {
      const clear = places.some((q) => q[2] >= 2 && near(p, q) < OPEN) || ways.some((w) => off(p, w) < ROAD);
      const thin = places.some((q) => q[2] === 1 && near(p, q) < OPEN);
      p.want = clear ? 0 : thin ? THIN : 1;
    }
  };
  const m = new THREE.Matrix4(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
  const puffed = () => {
    puffs.forEach((p, i) => {
      at.set(p.x, p.y, p.z);
      size.set(p.r * p.now, p.r * 0.45 * p.now + 0.001, p.r * p.now);
      cloud.setMatrixAt(i, m.compose(at, turn, size));
    });
    cloud.instanceMatrix.needsUpdate = true;
  };

  // the banner: a model, scaled to the land, walking its places
  const banner = { root: new THREE.Group(), model: '', route: [], at: null, dest: '' };
  scene.add(banner.root);
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  const height = (x, z) => {
    ray.set(new THREE.Vector3(x, 2000, z), down);
    const hit = ray.intersectObjects(ground, false)[0];
    return hit ? hit.point.y : 0;
  };
  const stand = () => { if (banner.at) banner.root.position.set(banner.at.x, height(banner.at.x, banner.at.z), banner.at.z); };
  const flag = (model, text) => {
    if (model !== banner.model) {
      banner.model = model;
      banner.root.clear();
      glb(model).then((g) => { if (g && running && banner.model === model) { g.scene.scale.setScalar(36); g.scene.traverse((o) => { if (o.isMesh) o.castShadow = true; }); banner.root.add(g.scene); } });
    }
    if (text === banner.dest) return;
    banner.dest = text;
    const route = nums(text, 2).map(([x, z]) => new THREE.Vector3(x, 0, z));
    if (!route.length) return;
    if (!banner.at) { banner.at = route[route.length - 1].clone(); look.target.copy(banner.at); stand(); banner.route = []; return; }
    banner.route = route.slice(1);
    look.follow = true;
  };
  const walk = (dt) => {
    let go = SPEED * dt;
    while (go > 0 && banner.route.length) {
      const next = banner.route[0], d = Math.hypot(next.x - banner.at.x, next.z - banner.at.z);
      if (d <= go) { banner.at.copy(next); banner.route.shift(); go -= d; } else { banner.at.lerp(next, go / d); go = 0; }
    }
    stand();
  };

  // the places' flags and the signs at a fork: sprites standing on the
  // ground, drawn once each kind on a canvas
  const marks = { root: new THREE.Group(), places: [], signs: [], next: [], nextSigns: [] };
  scene.add(marks.root);
  const skins = {};
  const skin = (kind) => {
    if (skins[kind]) return skins[kind];
    const c = document.createElement('canvas');
    c.width = 64; c.height = 96;
    const g = c.getContext('2d');
    if (kind.startsWith('sign-')) {
      c.height = 64;
      g.fillStyle = '#6e5530'; g.fillRect(29, 34, 6, 30);
      g.fillStyle = '#e8d6a8'; g.strokeStyle = '#3a2a14'; g.lineWidth = 4;
      g.fillRect(6, 4, 52, 34); g.strokeRect(6, 4, 52, 34);
      g.fillStyle = '#2a1c0c'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText({ 'sign-up': '\u2191', 'sign-down': '\u2193', 'sign-left': '\u2190', 'sign-right': '\u2192' }[kind] || '?', 32, 22);
    } else {
      g.fillStyle = '#3a2a14'; g.fillRect(6, 4, 5, 92);
      if (kind === 'flag-1') {
        for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { g.fillStyle = (r + q) % 2 ? '#111111' : '#f4f4f4'; g.fillRect(11 + q * 10, 6 + r * 10, 10, 10); }
        g.strokeStyle = '#111111'; g.lineWidth = 2; g.strokeRect(11, 6, 50, 40);
      } else if (kind === 'flag-2') {
        g.fillStyle = '#2f9e44'; g.strokeStyle = '#0b3d18'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(11, 4); g.lineTo(60, 26); g.lineTo(11, 48); g.lineTo(24, 26); g.closePath(); g.fill(); g.stroke();
      } else if (kind === 'flag-3') {
        g.strokeStyle = '#5c0f0f'; g.lineWidth = 16; g.lineCap = 'round';
        g.beginPath(); g.moveTo(20, 10); g.lineTo(56, 44); g.moveTo(56, 10); g.lineTo(20, 44); g.stroke();
        g.strokeStyle = '#d63a3a'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(20, 10); g.lineTo(56, 44); g.moveTo(56, 10); g.lineTo(20, 44); g.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    skins[kind] = new THREE.SpriteMaterial({ map: tex, depthWrite: false });
    return skins[kind];
  };
  const stood = (kind, x, z, w, h) => {
    const s = new THREE.Sprite(skin(kind));
    s.center.set(kind.startsWith('sign-') ? 0.5 : 0.09, 0);
    s.scale.set(w, h, 1);
    s.position.set(x, height(x, z) + 2, z);
    s.userData = { x, z, w, h };
    marks.root.add(s);
  };
  const remark = () => {
    const key = JSON.stringify([marks.next, marks.nextSigns]);
    if (key === state.marks) return;
    state.marks = key;
    marks.root.clear();
    marks.places = marks.next;
    marks.signs = marks.nextSigns;
    for (const p of marks.places) if (p.flag) stood(`flag-${p.flag}`, p.x, p.z, 40, 60);
    for (const s of marks.signs) stood(`sign-${s.key}`, s.x, s.z, 34, 34);
  };
  const restand = () => marks.root.children.forEach((s) => s.position.setY(height(s.userData.x, s.userData.z) + 2));

  const api = {
    nums,
    view(w, h) { look.w = w; look.h = h; },
    land: lands,
    clouds(rows) { state.clouds = rows.map((r) => r.join(' ')).join(' '); },
    ways(rows) { state.ways = rows.map((r) => r.join(' ')).join(' '); },
    banner(model, rows) { state.banner = model; flag(model, rows.map((r) => r.join(' ')).join(' ')); },
    place(n, x, z, f, words) { marks.next.push({ n, x, z, flag: f, words }); },
    sign(x, z, key) { marks.nextSigns.push({ x, z, key }); },
  };
  // nums gives rows here, and the calls take them as they come
  const show = (text) => {
    const before = state.clouds + '|' + state.ways;
    marks.next = []; marks.nextSigns = [];
    for (const line of text.split('\n').filter((l) => l.trim())) new Function(...Object.keys(api), line)(...Object.values(api));
    if (state.clouds + '|' + state.ways !== before) part();
    remark();
  };

  // the camera: one direction always, the wheel zooms toward the pointer, a drag flies
  const placed = () => { camera.position.copy(look.target).addScaledVector(DIR, -look.dist); camera.lookAt(look.target); };
  const flatGround = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pick = new THREE.Raycaster();
  const onGround = (e) => {
    const r = el.getBoundingClientRect();
    pick.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    return pick.ray.intersectPlane(flatGround, new THREE.Vector3());
  };
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = onGround(e), d = Math.min(2600, Math.max(120, look.dist * Math.exp(e.deltaY * 0.0015)));
    if (p) look.target.lerp(p, 1 - d / look.dist);
    look.dist = d;
    look.follow = false;
  }, { passive: false, signal: gone.signal });
  // the place under the pointer: the nearest shown within 28 pixels of
  // its foot on the screen
  const under = (e) => {
    let best = null, d = 28;
    for (const p of marks.places) {
      const [sx, sy] = api2.screen(p.x, p.z), dd = Math.hypot(sx - e.clientX, sy - e.clientY);
      if (dd < d) { d = dd; best = p; }
    }
    return best;
  };
  const tip = document.createElement('div');
  Object.assign(tip.style, { position: 'absolute', pointerEvents: 'none', display: 'none', maxWidth: '320px', padding: '5px 9px', background: 'rgba(14, 15, 21, 0.88)', color: '#f2ead8', border: '1px solid #6e5530', borderRadius: '6px', font: '15px Georgia, serif', zIndex: 3 });
  host.appendChild(tip);
  const hover = (e) => {
    const p = drag ? null : under(e);
    el.style.cursor = p ? 'pointer' : '';
    if (!p) { tip.style.display = 'none'; return; }
    const r = host.getBoundingClientRect();
    tip.textContent = p.words;
    tip.style.left = `${e.clientX - r.left + 14}px`;
    tip.style.top = `${e.clientY - r.top + 14}px`;
    tip.style.display = 'block';
  };
  el.addEventListener('pointerleave', () => { tip.style.display = 'none'; }, until);
  let drag = null, moved = 0;
  el.addEventListener('pointerdown', (e) => { drag = onGround(e); moved = 0; }, until);
  el.addEventListener('pointermove', (e) => {
    hover(e);
    if (!drag) return;
    const p = onGround(e);
    if (!p) return;
    moved += drag.distanceTo(p);
    look.target.add(drag.clone().sub(p));
    look.follow = false;
  }, until);
  el.addEventListener('pointerup', () => { drag = null; }, until);
  el.addEventListener('click', (e) => {
    if (moved > 4) return;
    const p = under(e);
    if (p && options.onPlace) { options.onPlace(p.n); return; }
    if (!options.onPoint) return;
    const r = el.getBoundingClientRect(), fit = Math.min(r.width / look.w, r.height / look.h);
    options.onPoint(look.w / 2 + (e.clientX - r.left - r.width / 2) / fit, look.h / 2 + (e.clientY - r.top - r.height / 2) / fit, e);
  }, until);
  const resize = () => {
    const w = host.clientWidth || 1200, h = host.clientHeight || 800;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize, until);
  resize();
  show(calls);
  placed();

  let before = performance.now(), shown = 0, rate = 0, since = before;
  const frame = (now) => {
    if (!running) return;
    const dt = Math.min(0.1, Math.max(0, (now - before) / 1000));
    before = now;
    walk(dt);
    if (look.follow && banner.at) look.target.lerp(banner.at, Math.min(1, dt * 2.5));
    placed();
    for (const p of puffs) p.now += (p.want - p.now) * Math.min(1, dt * 0.8);
    puffed();
    renderer.render(scene, camera);
    shown += 1;
    if (now - since > 500) { rate = (shown * 1000) / (now - since); shown = 0; since = now; }
    if (options.onFrame) options.onFrame({ rate, ...count() });
    requestAnimationFrame(frame);
  };
  const count = () => ({
    regions: state.loaded,
    clouds: puffs.filter((p) => p.want > 0).length,
    thin: puffs.filter((p) => p.want > 0 && p.want < 1).length,
    walking: banner.route.length,
    flags: marks.places.filter((p) => p.flag).length,
    signs: marks.signs.length,
    banner: banner.at ? [Math.round(banner.at.x), Math.round(banner.at.z)] : null,
  });
  requestAnimationFrame(frame);

  const api2 = {
    // where a point of the land (meters) is in the window (for tests)
    screen(x, z) {
      const r = el.getBoundingClientRect(), v = new THREE.Vector3(x, height(x, z), z).project(camera);
      return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
    },
  };
  return {
    land: true,
    show,
    count,
    screen: api2.screen,
    // the places shown and their words (for tests)
    places: () => marks.places.map((p) => ({ ...p })),
    stop() {
      running = false;
      gone.abort();
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((x) => x.dispose()); });
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
      tip.remove();
    },
  };
}
