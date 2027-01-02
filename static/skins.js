// Skins: the textures the pieces made with Sculta wear, laid on in the
// page by each material's name (docs/plan.md D103). Sculta writes no
// image, so a part skinned with texture NAME (assets/Castle.xtl) comes
// with a material named NAME ("NAME turned": the other way round) and
// one color. X_eTaL describes each texture (models/textures.txt, the
// golden assets/expected/sculta-textures.out: NAME KIND a b c cells
// rough, colors linear); this paints it, a meter of the world to 256
// pixels, as Blender's assets/skins.py does, and lays it over each face
// along the face's own two directions.
//
// A workaround, as small as can be: the board player of X_eTaL-extensions
// lays no texture on by name (docs/xetal-extensions-asks.md, "Textures
// by material name"), so this wraps its loader's parse. Remove it when
// that lands.
import * as THREE from 'three';
import { GLTFLoader } from '../ext/vendor/three/loaders/GLTFLoader.js';

const SIZE = 256;
// what has been laid on so far: the textures painted, and the parts (for the browser test)
export const laid = { textures: [], parts: 0 };
const table = fetch('./models/textures.txt').then((r) => (r.ok ? r.text() : '')).catch(() => '').then((text) => {
  const all = new Map();
  for (const line of text.split('\n')) {
    const [name, kind, ...v] = line.trim().split(/\s+/);
    if (v.length === 11) all.set(name, { name, kind, v: v.map(Number), map: null });
  }
  return all;
});

// numbers from 0 to 1, the same every time for a seed (mulberry32)
const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// noise 0 to 1 that repeats across the edge: cells lumps across, four layers
const noise = (cells, next) => {
  const out = new Float32Array(SIZE * SIZE);
  for (let o = 0, k = 1; o < 4; o++, cells *= 2, k *= 0.5) {
    const g = Array.from({ length: cells * cells }, next), at = (x, y) => g[(y % cells) * cells + (x % cells)];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const gx = x * cells / SIZE, gy = y * cells / SIZE, x0 = Math.floor(gx), y0 = Math.floor(gy);
      const sx = (gx - x0) ** 2 * (3 - 2 * (gx - x0)), sy = (gy - y0) ** 2 * (3 - 2 * (gy - y0));
      const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx, low = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      out[y * SIZE + x] += k * 0.5333 * (top + (low - top) * sy);
    }
  }
  return out;
};
const srgb = (c) => 255 * Math.min(1, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

// bricks: courses of blocks a or b (cells courses a meter, half a block
// over each), mortar c; boards: cells boards across, gaps c; each worn
// by noise and lifted. grain: a and b mixed by noise.
function paint(t) {
  const v = t.v, a = v.slice(0, 3), b = v.slice(3, 6), c = v.slice(6, 9), cells = v[9];
  let seed = 7;
  for (const ch of t.name) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
  const next = random(seed), grain = noise(t.kind === 'grain' ? Math.round(cells) : 9, next);
  const rows = t.kind === 'bricks' ? cells : 1, across = t.kind === 'bricks' ? Math.max(1, Math.round(cells / 2)) : cells;
  const gap = (t.kind === 'bricks' ? 0.018 : 0.008) * SIZE, tint = Array.from({ length: rows * across * 2 }, next);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const draw = canvas.getContext('2d'), img = draw.createImageData(SIZE, SIZE);
  for (let y = 0, i = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i++) {
    const n = grain[i];
    let rgb;
    if (t.kind === 'grain') rgb = a.map((k, j) => k + (b[j] - k) * n);
    else {
      const high = SIZE / rows, wide = SIZE / across, row = Math.floor(y / high);
      const u = (x + (row % 2) * wide / 2) % SIZE, col = Math.floor(u / wide), m = tint[row * across * 2 + col];
      const mortar = y - row * high < gap || u - col * wide < gap;
      rgb = (mortar ? c : a.map((k, j) => k + (b[j] - k) * m)).map((k) => k * (0.55 + 0.45 * n) + 0.22);
    }
    rgb.forEach((k, j) => { img.data[i * 4 + j] = srgb(k); });
    img.data[i * 4 + 3] = 255;
  }
  draw.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// each face's texture coordinates, in meters along its own two
// directions (glTF: y up, the front +z), as skins.py's
function lay(geometry, turned) {
  const p = geometry.attributes.position, n = geometry.attributes.normal;
  if (!p || !n) return;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    const [u, w] = nx >= ny && nx >= nz ? [-p.getZ(i), p.getY(i)] : nz >= ny ? [p.getX(i), p.getY(i)] : [p.getX(i), -p.getZ(i)];
    uv[i * 2] = turned ? w : u;
    uv[i * 2 + 1] = turned ? u : w;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

async function dress(root) {
  const all = await table;
  root.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.name) return;
    const [name, how] = o.material.name.split(' '), t = all.get(name);
    if (!t) return;
    if (!o.geometry.userData.laid) { lay(o.geometry, how === 'turned'); o.geometry.userData.laid = true; }
    laid.parts += 1;
    if (o.material.map) return;
    if (!t.map) { t.map = paint(t); laid.textures.push(name); }
    o.material.map = t.map;
    o.material.color.set(0xffffff);
    o.material.roughness = t.v[10];
    o.material.needsUpdate = true;
  });
}

const parse = GLTFLoader.prototype.parse;
GLTFLoader.prototype.parse = function (data, path, onLoad, onError) {
  return parse.call(this, data, path, (gltf) => { dress(gltf.scene).then(() => onLoad(gltf), () => onLoad(gltf)); }, onError);
};
