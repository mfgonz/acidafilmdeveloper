// float-field.js — objects drift left → right across a transparent three.js canvas,
// tumbling and bobbing, with depth parallax and pointer parallax.
// Works with any object factory: (index) => THREE.Object3D.
//
//   import { createFloatField } from './float-field.js';
//   const field = createFloatField(container, {
//     factory: (i) => createFilmCanister({ preset: PRESET_KEYS[i % PRESET_KEYS.length] }),
//     setupScene: (scene, renderer) => { scene.environment = createStudioEnvironment(renderer); addStudioLights(scene); },
//     count: 8,
//   });
//   field.set({ speed: 0.4, spin: 0.3 });   // live tweaks
//   field.destroy();                         // on unmount

import * as THREE from 'three';

export function createFloatField(container, opts) {
  const o = {
    count: 8, speed: 1, spin: 1,
    depth: [-14, 6],          // z range; camera sits at z = 30
    drift: [1.4, 2.2],        // world units / second
    margin: 4.5,              // off-screen distance before respawn (≈ object radius incl. protrusions)
    spread: 0.62,             // fraction of half-height used for y positions
    parallax: [1.4, 0.9],     // camera pointer travel (x, y)
    fov: 30, cameraZ: 30,
    ...opts
  };

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(o.fov, 2, 0.1, 200);
  camera.position.set(0, 0, o.cameraZ);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(o.fov / 2));
  if (o.setupScene) o.setupScene(scene, renderer, camera);

  const rand = (a, b) => a + Math.random() * (b - a);
  const bounds = (z) => { const hh = (camera.position.z - z) * tanHalf; return { hh, hw: hh * camera.aspect }; };

  let items = [];
  function respawn(it, initial, i, n) {
    it.z = rand(o.depth[0], o.depth[1]);
    const b = bounds(it.z);
    it.baseY = rand(-1, 1) * b.hh * o.spread;
    if (initial) {
      it.x = -b.hw - o.margin + ((i + rand(0.25, 0.75)) / n) * (2 * b.hw + 2 * o.margin);
      it.obj.rotation.set(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28));
    } else {
      it.x = -b.hw - o.margin - rand(0, 4);
    }
    it.v = rand(o.drift[0], o.drift[1]);
    it.wx = rand(-0.25, 0.25);
    it.wy = (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 0.9); // long-axis spin dominates
    it.wz = rand(-0.3, 0.3);
    it.phase = rand(0, 6.28); it.bob = rand(0.2, 0.55); it.freq = rand(0.4, 0.8);
  }
  function populate(n) {
    items.forEach((it) => { scene.remove(it.obj); it.obj.userData.dispose?.(); });
    items = [];
    for (let i = 0; i < n; i++) {
      const it = { obj: o.factory(i) };
      respawn(it, true, i, n);
      scene.add(it.obj);
      items.push(it);
    }
  }

  const resize = () => {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  populate(o.count);

  const ro = new ResizeObserver(resize); ro.observe(container);
  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }); io.observe(container);
  let px = 0, py = 0, cx = 0, cy = 0;
  const onMove = (e) => { const r = container.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width - 0.5) * 2; py = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  const onLeave = () => { px = 0; py = 0; };
  window.addEventListener('pointermove', onMove);
  document.addEventListener('pointerleave', onLeave);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let t = 0, last = performance.now(), raf;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!visible) return;
    const sp = o.speed * (reduce.matches ? 0.15 : 1), sn = o.spin * (reduce.matches ? 0.2 : 1);
    t += dt;
    const k = Math.min(1, dt * 2.5);
    cx += (px * o.parallax[0] - cx) * k; cy += (-py * o.parallax[1] - cy) * k;
    camera.position.x = cx; camera.position.y = cy; camera.lookAt(0, 0, 0);
    for (const it of items) {
      it.x += it.v * sp * dt;
      if (it.x > bounds(it.z).hw + o.margin) respawn(it, false);
      it.obj.position.set(it.x, it.baseY + Math.sin(t * it.freq + it.phase) * it.bob, it.z);
      it.obj.rotation.x += it.wx * sn * dt;
      it.obj.rotation.y += it.wy * sn * dt;
      it.obj.rotation.z += it.wz * sn * dt;
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    scene, camera, renderer,
    get items() { return items.map((it) => it.obj); },
    set(next) {
      const n = next.count != null && next.count !== o.count;
      Object.assign(o, next);
      if (n) populate(o.count);
    },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      items.forEach((it) => it.obj.userData.dispose?.());
      scene.environment?.dispose?.();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
