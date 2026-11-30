// film-canister.js — a procedural 35mm film canister for three.js (r155+).
// No external assets: labels and the film leader are drawn on canvases at runtime.
//
//   import * as THREE from 'three';
//   import { createFilmCanister, createStudioEnvironment } from './film-canister.js';
//   scene.environment = createStudioEnvironment(renderer);
//   const can = createFilmCanister({ preset: 'color400' });
//   scene.add(can);
//   // per frame: can.rotation.y += dt * 0.6;
//   // when done: can.userData.dispose();

import * as THREE from 'three';

// ---------------------------------------------------------------- presets
export const PRESETS = {
  color400:   { iso: 400,  fam: 'COLOR',    sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'WARM · FINE GRAIN',  field: '#e9b53b', ink: '#2a1a0e', accent: '#c3312a', stripes: ['#c3312a', '#2a1a0e', '#f4e9d0'] },
  portrait160:{ iso: 160,  fam: 'PORTRAIT', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'NATURAL SKIN TONES', field: '#f2ead6', ink: '#3b2a18', accent: '#c98e22', stripes: ['#c98e22', '#e8c56a', '#3b2a18'] },
  color200:   { iso: 200,  fam: 'COLOR',    sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'VIVID · SATURATED',  field: '#2f7d4f', ink: '#f6f3e8', accent: '#f6f3e8', stripes: ['#e3d24a', '#f6f3e8', '#1e4d31'] },
  bw400:      { iso: 400,  fam: 'B&W',      sub: 'BLACK & WHITE · B&W',   proc: 'B&W',  note: 'CLASSIC GRAIN',      bw: true, field: '#f4f3ee', ink: '#141414', accent: '#141414', stripes: ['#141414', '#b9b9b4', '#141414'] },
  tungsten800:{ iso: 800,  fam: 'TUNGSTEN', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'BALANCED 3200K',     field: '#a8232b', ink: '#f7efe4', accent: '#f7efe4', stripes: ['#f7efe4', '#2a1414', '#e07a2f'] },
  bw3200:     { iso: 3200, fam: 'B&W',      sub: 'BLACK & WHITE · B&W',   proc: 'B&W',  note: 'LOW LIGHT · PUSH',   bw: true, field: '#141414', ink: '#f4f3ee', accent: '#f4f3ee', stripes: ['#f4f3ee', '#6e6e6e', '#f4f3ee'] },
  daylight50: { iso: 50,   fam: 'DAYLIGHT', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'BALANCED 5500K',     field: '#8fbcd8', ink: '#12263a', accent: '#12263a', stripes: ['#12263a', '#f2a23a', '#f4f3ee'] },
  slide100:   { iso: 100,  fam: 'SLIDE',    sub: 'COLOR REVERSAL · E-6',  proc: 'E-6',  note: 'POSITIVE · VIVID',   field: '#1e5f86', ink: '#f4f3ee', accent: '#9fd3e8', stripes: ['#9fd3e8', '#f4f3ee', '#0f3550'] }
};

// Model size in scene units (1 unit ≈ 1 cm). Body Ø 2.4 × 3.6 tall.
export const DIMENSIONS = { radius: 1.2, height: 3.6, labelVisibleU: 0.875 };

const SANS = '"Apfel Grotezk", "Helvetica Neue", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, monospace';

function srgb(tex) {
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  else tex.encoding = THREE.sRGBEncoding; // three < r152
  return tex;
}

function track(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; }

let noiseCanvas = null;
function noise() {
  if (noiseCanvas) return noiseCanvas;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return (noiseCanvas = c);
}

// ---------------------------------------------------------------- label art
// 2048×1024 canvas wraps once around the body. u 0 → 0.875 is visible;
// the last 12.5% (x > 1792px) sits under the film-exit lip.
export function paintLabel(ctx, v, W = 2048, H = 1024) {
  const din = { 50: 18, 100: 21, 125: 22, 160: 23, 200: 24, 400: 27, 800: 30, 3200: 36 }[v.iso] || 27;
  const fit = (text, weight, size, maxW, tr) => {
    let s = size;
    ctx.font = `${weight} ${s}px ${SANS}`; track(ctx, tr * s);
    const tw = ctx.measureText(text).width;
    if (tw > maxW) { s = Math.floor(s * maxW / tw); ctx.font = `${weight} ${s}px ${SANS}`; track(ctx, tr * s); }
  };
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = v.field; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = v.ink; ctx.fillRect(0, 0, W, 40); ctx.fillRect(0, H - 40, W, 40);

  const lx = 72;
  ctx.fillStyle = v.ink; fit('35mm FILM', 700, 44, 600, 0.04); ctx.fillText('35mm FILM', lx, 150);
  ctx.fillStyle = v.accent; fit(String(v.iso), 700, 440, 800, -0.03); ctx.fillText(String(v.iso), lx - 14, 560);
  ctx.fillStyle = v.ink; fit(v.fam, 700, 130, 800, -0.01); ctx.fillText(v.fam, lx - 4, 724);
  ctx.font = `500 34px ${MONO}`; track(ctx, 2.7);
  ctx.fillText(v.sub, lx, 806);
  ctx.fillText(`ISO ${v.iso}/${din}°  ·  36 EXP`, lx, 858);

  for (let i = 0; i < 3; i++) { ctx.fillStyle = v.stripes[i]; ctx.fillRect(930 + i * 110, 40, 96, H - 80); }

  const sx = 1300;
  ctx.fillStyle = v.ink; fit(`${v.proc} PROCESS`, 700, 66, 450, 0); ctx.fillText(`${v.proc} PROCESS`, sx, 190);
  const noteLine = `135-36  ·  ${v.note}`;
  let ns = 32;
  ctx.font = `500 ${ns}px ${MONO}`; track(ctx, 0.08 * ns);
  while (ctx.measureText(noteLine).width > 450 && ns > 16) { ns--; ctx.font = `500 ${ns}px ${MONO}`; track(ctx, 0.08 * ns); }
  ctx.fillText(noteLine, sx, 250);
  ctx.fillRect(sx, 290, 450, 4);
  ctx.fillStyle = v.accent; fit('36', 700, 220, 260, -0.03); ctx.fillText('36', sx - 6, 520);
  const w36 = ctx.measureText('36').width;
  ctx.fillStyle = v.ink; ctx.font = `500 40px ${MONO}`; track(ctx, 3); ctx.fillText('EXP', sx + w36 + 18, 520);

  const bits = (v.iso * 2654435761) >>> 0;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 11; c++) {
    const on = r === 0 ? c % 2 === 0 : (bits >>> c) & 1;
    ctx.fillStyle = on ? '#151515' : '#c9c8c0';
    ctx.fillRect(sx + c * 41, 580 + r * 41, 38, 38);
  }

  ctx.fillStyle = '#f4f3ee'; ctx.fillRect(sx, 700, 450, 250);
  ctx.fillStyle = '#151515';
  let seed = (v.iso * 7919 + v.fam.length * 104729 + v.field.charCodeAt(2)) >>> 0;
  for (let bx = sx + 24; bx < sx + 420;) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const bw = 3 + (seed % 4) * 3;
    ctx.fillRect(bx, 724, bw, 160);
    bx += bw + 4 + ((seed >>> 8) % 3) * 4;
  }
  ctx.font = `500 26px ${MONO}`; track(ctx, 6);
  ctx.fillText(`0 ${String(seed).slice(0, 5)} ${String(v.iso * 37).padStart(5, '0')}`, sx + 24, 924);

  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------------------------------------------------------------- film leader art
function paintFilm(ctx, S, base, print) {
  const X = (d) => S * (1 - d); // d = distance from the slot, 0..1
  const half = S * 0.5;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(X(0), 0);
  ctx.lineTo(X(1) + 60, 0);
  ctx.quadraticCurveTo(X(1), 0, X(1), 60);
  ctx.lineTo(X(1), half - 60);
  ctx.quadraticCurveTo(X(1), half, X(1) + 60, half);
  ctx.lineTo(X(0.5), half);
  ctx.bezierCurveTo(X(0.42), half, X(0.4), S, X(0.3), S);
  ctx.lineTo(X(0), S);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = print;
  ctx.font = `500 24px ${MONO}`; track(ctx, 2);
  ['1A', '2', '2A', '3'].forEach((s, i) => ctx.fillText('▸ ' + s, X(0.08 + i * 0.22), 42));
  ctx.globalCompositeOperation = 'destination-out';
  const hole = (cx, y) => {
    const w = 60, h = 82, r = 12, x = cx - w / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();
  };
  for (let cx = S - 70; cx > 90; cx -= 147) hole(cx, 58);
  for (let cx = S - 70; cx > X(0.3) + 40; cx -= 147) hole(cx, S - 140);
  ctx.restore();
}

// ---------------------------------------------------------------- the model
/**
 * @param {object}  [opts]
 * @param {string|object} [opts.preset='color400']  a PRESETS key or your own preset object
 * @param {HTMLImageElement|HTMLCanvasElement} [opts.labelImage]  your own 2:1 label art (overrides preset)
 * @param {boolean} [opts.leader=true]  show the film leader
 * @param {number}  [opts.anisotropy=8]
 * @returns {THREE.Group} centred on the origin, long axis = Y. group.userData.dispose() frees GPU memory.
 */
export function createFilmCanister(opts = {}) {
  const v = typeof opts.preset === 'object' ? opts.preset : PRESETS[opts.preset || 'color400'];
  const R = DIMENSIONS.radius, H = DIMENSIONS.height;
  const owned = [];
  const keep = (x) => { owned.push(x); return x; };

  // label texture
  let labelCanvas = opts.labelImage;
  if (!labelCanvas) {
    labelCanvas = document.createElement('canvas');
    labelCanvas.width = 2048; labelCanvas.height = 1024;
    paintLabel(labelCanvas.getContext('2d'), v);
  }
  const labelTex = keep(srgb(new THREE.CanvasTexture(labelCanvas)));
  labelTex.anisotropy = opts.anisotropy ?? 8;
  if (opts.labelImage instanceof HTMLImageElement) labelTex.needsUpdate = true;

  // film leader texture
  const filmCanvas = document.createElement('canvas');
  filmCanvas.width = filmCanvas.height = 1024;
  paintFilm(filmCanvas.getContext('2d'), 1024,
    v.bw ? 'rgba(36, 36, 38, 0.95)' : 'rgba(122, 58, 22, 0.9)',
    v.bw ? 'rgba(210, 210, 205, 0.7)' : 'rgba(240, 170, 90, 0.8)');
  const filmTex = keep(srgb(new THREE.CanvasTexture(filmCanvas)));

  // materials
  const label = keep(new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.38, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.8 }));
  const lipMat = keep(new THREE.MeshStandardMaterial({ color: v.field, roughness: 0.4, metalness: 0.05 }));
  const metal = keep(new THREE.MeshStandardMaterial({ color: '#d9d8cf', metalness: 1, roughness: 0.28, envMapIntensity: 1.1, side: THREE.DoubleSide }));
  const plastic = keep(new THREE.MeshStandardMaterial({ color: '#232320', roughness: 0.5 }));
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#0c0c0b', roughness: 0.9 }));
  const felt = keep(new THREE.MeshStandardMaterial({ color: '#141210', roughness: 1 }));
  const film = keep(new THREE.MeshStandardMaterial({ map: filmTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.22 }));

  // geometry
  const capProfile = [
    [0.0, 0.13], [0.55, 0.13], [0.62, 0.15], [0.98, 0.15], [1.05, 0.13], [1.16, 0.12],
    [1.24, 0.08], [1.275, 0.02], [1.275, -0.07], [1.25, -0.1], [1.2, -0.1]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const bodyGeo = keep(new THREE.CylinderGeometry(R, R, H, 96, 1, true));
  const lipGeo = keep(new THREE.BoxGeometry(0.85, H + 0.16, 0.6));
  const capGeo = keep(new THREE.LatheGeometry(capProfile, 96));
  const hubGeo = keep(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 48));
  const keyGeo = keep(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 40));
  const slotGeo = keep(new THREE.BoxGeometry(0.62, 0.03, 0.1));
  const stubGeo = keep(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 32));
  const L = 3.0, Wf = 3.2;
  const filmGeo = keep(new THREE.PlaneGeometry(L, Wf, 32, 1));
  filmGeo.translate(-L / 2, 0, 0);
  const fp = filmGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) { const d = -fp.getX(i); fp.setZ(i, 0.09 * d * d + 0.02 * d); } // gentle curl
  filmGeo.computeVertexNormals();

  // assembly
  const g = new THREE.Group();
  g.name = 'FilmCanister';
  const add = (geo, mat, x = 0, y = 0, z = 0, name) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (name) m.name = name; g.add(m); return m; };
  add(bodyGeo, label, 0, 0, 0, 'label');
  // lip faces: +x hidden, -x slot (felt), ±y metal, +z/-z label colour
  add(lipGeo, [lipMat, felt, metal, metal, lipMat, lipMat], -0.425, 0, R - 0.3, 'lip');
  add(capGeo, metal, 0, H / 2, 0, 'capTop');
  add(capGeo, metal, 0, -H / 2, 0, 'capBottom').rotation.x = Math.PI;
  add(hubGeo, plastic, 0, H / 2 + 0.38, 0, 'spool');
  add(keyGeo, dark, 0, H / 2 + 0.636, 0);
  add(slotGeo, plastic, 0, H / 2 + 0.64, 0);
  add(stubGeo, plastic, 0, -H / 2 - 0.19, 0);
  const leader = add(filmGeo, film, -0.85, 0, R - 0.3, 'leader');
  leader.visible = opts.leader !== false;

  g.userData.leader = leader;
  g.userData.labelTexture = labelTex;
  g.userData.dispose = () => owned.forEach((o) => o.dispose());
  return g;
}

// ---------------------------------------------------------------- lighting
/** A small procedural studio environment so the metal caps have something to reflect. */
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 48, 24);
  const pos = geo.attributes.position;
  const top = new THREE.Color('#fffdf2'), mid = new THREE.Color('#a7a37c'), bot = new THREE.Color('#3a3926');
  const cols = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    const c = y > 0 ? mid.clone().lerp(top, Math.pow(y, 0.7)) : mid.clone().lerp(bot, Math.pow(-y, 0.8));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  env.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })));
  const panel = (w, h, hex, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(40, 14, '#ffffff', 4, 0, 32, 18);
  panel(12, 44, '#f5efa7', 2.2, -42, 4, 12);
  panel(12, 40, '#aed2d3', 1.8, 40, -2, -14);
  panel(30, 8, '#dd7130', 0.9, 10, -30, 20);
  const tex = pmrem.fromScene(env, 0.03).texture;
  env.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  pmrem.dispose();
  return tex;
}

/** Key + rim + fill lights tuned for three r155+ (physical light units). */
export function addStudioLights(scene) {
  const hemi = new THREE.HemisphereLight(0xfffbea, 0x403f0e, 1.7);
  const key = new THREE.DirectionalLight(0xffffff, 4.7); key.position.set(6, 9, 12);
  const rim = new THREE.DirectionalLight(0xaed2d3, 2.8); rim.position.set(-8, -3, -6);
  scene.add(hemi, key, rim);
  return { hemi, key, rim };
}
