// Floating 35mm film canisters (Three.js r149), ported from the "Film Canister Hero" design canvas.
// startFilmHero(canvas, opts) builds the scene on a transparent canvas and returns a stop() function.
import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);

// Generic, unbranded stocks: the label art is original to this design.
const VARIANTS = [
  { iso: 400, fam: 'COLOR', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'WARM · FINE GRAIN', field: '#e9b53b', ink: '#2a1a0e', accent: '#c3312a', stripes: ['#c3312a', '#2a1a0e', '#f4e9d0'] },
  { iso: 160, fam: 'PORTRAIT', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'NATURAL SKIN TONES', field: '#f2ead6', ink: '#3b2a18', accent: '#c98e22', stripes: ['#c98e22', '#e8c56a', '#3b2a18'] },
  { iso: 200, fam: 'COLOR', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'VIVID · SATURATED', field: '#2f7d4f', ink: '#f6f3e8', accent: '#f6f3e8', stripes: ['#e3d24a', '#f6f3e8', '#1e4d31'] },
  { iso: 400, fam: 'B&W', sub: 'BLACK & WHITE · B&W', proc: 'B&W', note: 'CLASSIC GRAIN', bw: true, field: '#f4f3ee', ink: '#141414', accent: '#141414', stripes: ['#141414', '#b9b9b4', '#141414'] },
  { iso: 800, fam: 'TUNGSTEN', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'BALANCED 3200K', field: '#a8232b', ink: '#f7efe4', accent: '#f7efe4', stripes: ['#f7efe4', '#2a1414', '#e07a2f'] },
  { iso: 3200, fam: 'B&W', sub: 'BLACK & WHITE · B&W', proc: 'B&W', note: 'LOW LIGHT · PUSH', bw: true, field: '#141414', ink: '#f4f3ee', accent: '#f4f3ee', stripes: ['#f4f3ee', '#6e6e6e', '#f4f3ee'] },
  { iso: 50, fam: 'DAYLIGHT', sub: 'COLOR NEGATIVE · C-41', proc: 'C-41', note: 'BALANCED 5500K', field: '#8fbcd8', ink: '#12263a', accent: '#12263a', stripes: ['#12263a', '#f2a23a', '#f4f3ee'] },
  { iso: 100, fam: 'SLIDE', sub: 'COLOR REVERSAL · E-6', proc: 'E-6', note: 'POSITIVE · VIVID', field: '#1e5f86', ink: '#f4f3ee', accent: '#9fd3e8', stripes: ['#9fd3e8', '#f4f3ee', '#0f3550'] },
];

function track(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px';
}

function makeNoise() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function paintLabel(ctx, v, W, H, noise) {
  const sans = '"Apfel Grotezk", "Helvetica Neue", Arial, sans-serif';
  const mono = '"IBM Plex Mono", ui-monospace, Menlo, monospace';
  const din = { 50: 18, 100: 21, 125: 22, 160: 23, 200: 24, 400: 27, 800: 30, 3200: 36 }[v.iso] || 27;
  const fit = (text, weight, size, maxW, tr) => {
    let s = size;
    ctx.font = weight + ' ' + s + 'px ' + sans;
    track(ctx, tr * s);
    const tw = ctx.measureText(text).width;
    if (tw > maxW) {
      s = Math.floor((s * maxW) / tw);
      ctx.font = weight + ' ' + s + 'px ' + sans;
      track(ctx, tr * s);
    }
  };
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = v.field;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = v.ink;
  ctx.fillRect(0, 0, W, 40);
  ctx.fillRect(0, H - 40, W, 40);

  const lx = 72;
  ctx.fillStyle = v.ink;
  fit('35mm FILM', '700', 44, 600, 0.04);
  ctx.fillText('35mm FILM', lx, 150);

  ctx.fillStyle = v.accent;
  fit(String(v.iso), '700', 440, 800, -0.03);
  ctx.fillText(String(v.iso), lx - 14, 560);

  ctx.fillStyle = v.ink;
  fit(v.fam, '700', 130, 800, -0.01);
  ctx.fillText(v.fam, lx - 4, 724);

  ctx.font = '500 34px ' + mono;
  track(ctx, 2.7);
  ctx.fillText(v.sub, lx, 806);
  ctx.fillText('ISO ' + v.iso + '/' + din + '°  ·  36 EXP', lx, 858);

  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = v.stripes[i];
    ctx.fillRect(930 + i * 110, 40, 96, H - 80);
  }

  const sx = 1300;
  ctx.fillStyle = v.ink;
  fit(v.proc + ' PROCESS', '700', 66, 450, 0);
  ctx.fillText(v.proc + ' PROCESS', sx, 190);
  ctx.font = '500 32px ' + mono;
  track(ctx, 2.6);
  ctx.fillText('135-36  ·  ' + v.note, sx, 250);
  ctx.fillRect(sx, 290, 450, 4);

  ctx.fillStyle = v.accent;
  fit('36', '700', 220, 260, -0.03);
  ctx.fillText('36', sx - 6, 520);
  const w36 = ctx.measureText('36').width;
  ctx.fillStyle = v.ink;
  ctx.font = '500 40px ' + mono;
  track(ctx, 3);
  ctx.fillText('EXP', sx + w36 + 18, 520);

  const bits = (v.iso * 2654435761) >>> 0;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 11; c++) {
      const on = r === 0 ? c % 2 === 0 : (bits >>> c) & 1;
      ctx.fillStyle = on ? '#151515' : '#c9c8c0';
      ctx.fillRect(sx + c * 41, 580 + r * 41, 38, 38);
    }
  }

  ctx.fillStyle = '#f4f3ee';
  ctx.fillRect(sx, 700, 450, 250);
  ctx.fillStyle = '#151515';
  let seed = (v.iso * 7919 + v.fam.length * 104729 + v.field.charCodeAt(2)) >>> 0;
  let bx = sx + 24;
  while (bx < sx + 420) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const bw = 3 + (seed % 4) * 3;
    ctx.fillRect(bx, 724, bw, 160);
    bx += bw + 4 + ((seed >>> 8) % 3) * 4;
  }
  ctx.font = '500 26px ' + mono;
  track(ctx, 6);
  ctx.fillText('0 ' + String(seed).slice(0, 5) + ' ' + String(v.iso * 37).padStart(5, '0'), sx + 24, 924);

  if (noise) {
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = ctx.createPattern(noise, 'repeat');
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function paintFilm(ctx, S, base, print) {
  const mono = '"IBM Plex Mono", ui-monospace, Menlo, monospace';
  const X = (d) => S * (1 - d);
  const half = S * 0.5;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  ctx.globalCompositeOperation = 'source-over';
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
  ctx.font = '500 24px ' + mono;
  track(ctx, 2);
  ['1A', '2', '2A', '3'].forEach((s, i) => ctx.fillText('▸ ' + s, X(0.08 + i * 0.22), 42));

  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  const hole = (cx, y) => {
    const w = 60,
      h = 82,
      r = 12,
      x = cx - w / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();
  };
  for (let cx = S - 70; cx > 90; cx -= 147) hole(cx, 58);
  for (let cx = S - 70; cx > X(0.3) + 40; cx -= 147) hole(cx, S - 140);
  ctx.restore();
}

function makeEnv(renderer) {
  const T = THREE;
  const pmrem = new T.PMREMGenerator(renderer);
  const env = new T.Scene();
  const geo = new T.SphereGeometry(50, 48, 24);
  const pos = geo.attributes.position;
  const top = new T.Color('#fffdf2'),
    mid = new T.Color('#a7a37c'),
    bot = new T.Color('#3a3926');
  const cols = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    const c = y > 0 ? mid.clone().lerp(top, Math.pow(y, 0.7)) : mid.clone().lerp(bot, Math.pow(-y, 0.8));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  env.add(new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const panel = (w, h, hex, k, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(40, 14, '#ffffff', 4, 0, 32, 18);
  panel(12, 44, '#f5efa7', 2.2, -42, 4, 12);
  panel(12, 40, '#aed2d3', 1.8, 40, -2, -14);
  panel(30, 8, '#dd7130', 0.9, 10, -30, 20);
  const tex = pmrem.fromScene(env, 0.03).texture;
  env.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  pmrem.dispose();
  return tex;
}

function buildKit(w) {
  const T = THREE,
    R = 1.2,
    H = 3.6;
  const keep = (x) => {
    w.disposables.push(x);
    return x;
  };
  const kit = { R, H };
  w.kit = kit;

  kit.bodyGeo = keep(new T.CylinderGeometry(R, R, H, 96, 1, true));
  kit.lipGeo = keep(new T.BoxGeometry(0.85, H + 0.16, 0.6));
  const pts = [
    [0.0, 0.13], [0.55, 0.13], [0.62, 0.15], [0.98, 0.15], [1.05, 0.13], [1.16, 0.12],
    [1.24, 0.08], [1.275, 0.02], [1.275, -0.07], [1.25, -0.1], [1.2, -0.1],
  ].map((p) => new T.Vector2(p[0], p[1]));
  kit.capGeo = keep(new T.LatheGeometry(pts, 96));
  kit.hubGeo = keep(new T.CylinderGeometry(0.42, 0.42, 0.5, 48));
  kit.keyGeo = keep(new T.CylinderGeometry(0.28, 0.28, 0.02, 40));
  kit.slotGeo = keep(new T.BoxGeometry(0.62, 0.03, 0.1));
  kit.stubGeo = keep(new T.CylinderGeometry(0.3, 0.3, 0.12, 32));

  const L = 3.0,
    Wf = 3.2;
  const fg = new T.PlaneGeometry(L, Wf, 32, 1);
  fg.translate(-L / 2, 0, 0);
  const fp = fg.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const d = -fp.getX(i);
    fp.setZ(i, 0.09 * d * d + 0.02 * d);
  }
  fg.computeVertexNormals();
  kit.filmGeo = keep(fg);

  kit.metal = keep(new T.MeshStandardMaterial({ color: '#d9d8cf', metalness: 1, roughness: 0.28, envMapIntensity: 1.1, side: T.DoubleSide }));
  kit.plastic = keep(new T.MeshStandardMaterial({ color: '#232320', metalness: 0, roughness: 0.5 }));
  kit.dark = keep(new T.MeshStandardMaterial({ color: '#0c0c0b', metalness: 0, roughness: 0.9 }));
  kit.felt = keep(new T.MeshStandardMaterial({ color: '#141210', metalness: 0, roughness: 1 }));

  const aniso = w.renderer.capabilities.getMaxAnisotropy();
  const noise = makeNoise();
  kit.labels = VARIANTS.map((v) => {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1024;
    const tex = keep(new T.CanvasTexture(c));
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = aniso;
    return { v, c, tex };
  });
  kit.labelMats = kit.labels.map((l) =>
    keep(new T.MeshPhysicalMaterial({ map: l.tex, roughness: 0.38, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.8 })),
  );
  kit.lipMats = VARIANTS.map((v) => keep(new T.MeshStandardMaterial({ color: v.field, roughness: 0.4, metalness: 0.05 })));

  kit.films = [
    { base: 'rgba(122, 58, 22, 0.9)', print: 'rgba(240, 170, 90, 0.8)' },
    { base: 'rgba(36, 36, 38, 0.95)', print: 'rgba(210, 210, 205, 0.7)' },
  ].map((f) => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const tex = keep(new T.CanvasTexture(c));
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = aniso;
    return { f, c, tex };
  });
  kit.filmMats = kit.films.map((fl) =>
    keep(new T.MeshStandardMaterial({ map: fl.tex, transparent: true, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.22, metalness: 0 })),
  );

  kit.paint = () => {
    kit.labels.forEach((l) => {
      paintLabel(l.c.getContext('2d'), l.v, 2048, 1024, noise);
      l.tex.needsUpdate = true;
    });
    kit.films.forEach((fl) => {
      paintFilm(fl.c.getContext('2d'), 1024, fl.f.base, fl.f.print);
      fl.tex.needsUpdate = true;
    });
  };
  kit.paint();

  // Repaint once the brand fonts arrive so the labels use them.
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('400 120px "Apfel Grotezk"'),
      document.fonts.load('700 120px "Apfel Grotezk"'),
      document.fonts.load('500 32px "IBM Plex Mono"'),
    ])
      .then(() => {
        if (!w.stopped) kit.paint();
      })
      .catch(() => {});
  }
}

function makeCanister(w, vi) {
  const T = THREE,
    kit = w.kit,
    R = kit.R,
    H = kit.H;
  const g = new T.Group();
  g.add(new T.Mesh(kit.bodyGeo, kit.labelMats[vi]));
  const lm = kit.lipMats[vi];
  const lip = new T.Mesh(kit.lipGeo, [lm, kit.felt, kit.metal, kit.metal, lm, lm]);
  lip.position.set(-0.425, 0, R - 0.3);
  g.add(lip);
  const top = new T.Mesh(kit.capGeo, kit.metal);
  top.position.y = H / 2;
  g.add(top);
  const bot = new T.Mesh(kit.capGeo, kit.metal);
  bot.rotation.x = Math.PI;
  bot.position.y = -H / 2;
  g.add(bot);
  const hub = new T.Mesh(kit.hubGeo, kit.plastic);
  hub.position.y = H / 2 + 0.13 + 0.25;
  g.add(hub);
  const keyhole = new T.Mesh(kit.keyGeo, kit.dark);
  keyhole.position.y = H / 2 + 0.13 + 0.5 + 0.006;
  g.add(keyhole);
  const slot = new T.Mesh(kit.slotGeo, kit.plastic);
  slot.position.y = H / 2 + 0.13 + 0.5 + 0.01;
  g.add(slot);
  const stub = new T.Mesh(kit.stubGeo, kit.plastic);
  stub.position.y = -H / 2 - 0.13 - 0.06;
  g.add(stub);
  const film = new T.Mesh(kit.filmGeo, kit.filmMats[kit.labels[vi].v.bw ? 1 : 0]);
  film.position.set(-0.85, 0, R - 0.3);
  g.add(film);
  g.userData.film = film;
  return g;
}

function bounds(w, z) {
  const hh = (w.camera.position.z - z) * w.tanHalf;
  return { hh, hw: hh * w.camera.aspect };
}

function respawn(w, it, initial, i, n) {
  it.z = rand(-14, 6);
  const b = bounds(w, it.z);
  const margin = 4.5;
  it.baseY = rand(-1, 1) * b.hh * 0.62;
  if (initial) {
    it.x = -b.hw - margin + ((i + rand(0.25, 0.75)) / n) * (2 * b.hw + 2 * margin);
    it.obj.rotation.set(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28));
  } else {
    it.x = -b.hw - margin - rand(0, 4);
  }
  it.v = rand(1.4, 2.2);
  it.wx = rand(-0.25, 0.25);
  it.wy = (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 0.9);
  it.wz = rand(-0.3, 0.3);
  it.phase = rand(0, 6.28);
  it.bob = rand(0.2, 0.55);
  it.freq = rand(0.4, 0.8);
}

function populate(w, n) {
  w.items.forEach((it) => w.scene.remove(it.obj));
  w.items = [];
  const V = w.kit.labelMats.length;
  const offset = Math.floor(Math.random() * V);
  for (let i = 0; i < n; i++) {
    const it = { obj: makeCanister(w, (i + offset) % V) };
    respawn(w, it, true, i, n);
    w.scene.add(it.obj);
    w.items.push(it);
  }
}

function step(w, dt, opts) {
  const reduce = !!(w.reduce && w.reduce.matches);
  const speed = opts.speed * (reduce ? 0.15 : 1);
  const spin = opts.spin * (reduce ? 0.2 : 1);
  w.t += dt;
  const k = Math.min(1, dt * 2.5);
  w.cx += (w.px * 1.4 - w.cx) * k;
  w.cy += (-w.py * 0.9 - w.cy) * k;
  w.camera.position.x = w.cx;
  w.camera.position.y = w.cy;
  w.camera.lookAt(0, 0, 0);
  for (const it of w.items) {
    it.x += it.v * speed * dt;
    const b = bounds(w, it.z);
    if (it.x > b.hw + 4.5) respawn(w, it, false);
    const o = it.obj;
    o.position.set(it.x, it.baseY + Math.sin(w.t * it.freq + it.phase) * it.bob, it.z);
    o.rotation.x += it.wx * spin * dt;
    o.rotation.y += it.wy * spin * dt;
    o.rotation.z += it.wz * spin * dt;
    o.userData.film.visible = opts.leader;
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{count?: number, speed?: number, spin?: number, leader?: boolean}} [options]
 * @returns {() => void} stop
 */
export function startFilmHero(canvas, options = {}) {
  const opts = { count: 8, speed: 0.4, spin: 0.3, leader: true, ...options };
  const T = THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  } catch {
    return () => {}; // no WebGL: the hero just stays empty
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 2, 0.1, 200);
  camera.position.set(0, 0, 30);
  const host = canvas.parentElement || canvas;
  const w = {
    renderer, scene, camera, host, items: [], disposables: [], t: 0, last: performance.now(),
    visible: true, px: 0, py: 0, cx: 0, cy: 0, tanHalf: Math.tan(T.MathUtils.degToRad(15)), stopped: false,
  };

  const envTex = makeEnv(renderer);
  w.disposables.push(envTex);
  scene.environment = envTex;
  scene.add(new T.HemisphereLight(0xfffbea, 0x403f0e, 0.55));
  const key = new T.DirectionalLight(0xffffff, 1.5);
  key.position.set(6, 9, 12);
  scene.add(key);
  const rim = new T.DirectionalLight(0xaed2d3, 0.9);
  rim.position.set(-8, -3, -6);
  scene.add(rim);

  const resize = () => {
    const cw = Math.max(1, host.clientWidth),
      ch = Math.max(1, host.clientHeight);
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
  };
  resize();
  buildKit(w);
  populate(w, Math.max(2, Math.min(16, Math.round(opts.count))));

  const ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
  ro?.observe(host);
  const io = window.IntersectionObserver
    ? new IntersectionObserver((es) => {
        w.visible = es.length ? es[es.length - 1].isIntersecting : true;
      })
    : null;
  io?.observe(canvas);
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w.px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    w.py = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const onLeave = () => {
    w.px = 0;
    w.py = 0;
  };
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);
  w.reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  let raf = 0;
  const loop = (now) => {
    if (w.stopped) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (now - w.last) / 1000));
    w.last = now;
    if (!w.visible || document.hidden) return;
    step(w, dt, opts);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    w.stopped = true;
    cancelAnimationFrame(raf);
    ro?.disconnect();
    io?.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    w.disposables.forEach((d) => {
      try {
        d.dispose();
      } catch {
        /* already gone */
      }
    });
    renderer.dispose();
  };
}
