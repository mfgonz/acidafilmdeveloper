# Film canister · 3D kit

A procedural 35mm film canister for **three.js** (r155 or newer). It uses no model files or images. The label and film leader are drawn on canvases at runtime, so the whole thing is one JS file.

```
film-canister-kit/
├── film-canister.js   ← the model (copy this into any project)
├── example.html       ← one canister rotating on a transparent background
└── README.md
```

## 1 · Try it

`example.html` loads three.js from a CDN through an import map, but it has to be served over HTTP. Opening it as a file won't work, because ES modules are blocked on `file://`.

```bash
cd film-canister-kit
```

```bash
npx serve .
```

Then open the URL it prints and click `example.html`.

## 2 · Add it to another project

**Install three.js**

```bash
npm install three
```

**Copy `film-canister.js`** into your source folder. It imports `three` by its bare name, so any bundler (Vite, Next, webpack) or an import map resolves it.

**Minimal scene: one canister rotating, transparent background**

```js
import * as THREE from 'three';
import { createFilmCanister, createStudioEnvironment, addStudioLights } from './film-canister.js';

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setClearColor(0x000000, 0);              // transparent
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = createStudioEnvironment(renderer); // reflections for the metal caps
addStudioLights(scene);

const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
camera.position.z = 14;                           // ~14 frames one canister; ~30 frames a row of them

const can = createFilmCanister({ preset: 'color400' });
scene.add(can);

renderer.setAnimationLoop(() => {
  can.rotation.y += 0.01;                         // spin on its long axis
  renderer.render(scene, camera);
});
```

## 3 · Options

`createFilmCanister(options)` returns a `THREE.Group` centred on the origin, with its long axis on Y.

| Option | Default | What it does |
|---|---|---|
| `preset` | `'color400'` | `color400`, `portrait160`, `color200`, `bw400`, `tungsten800`, `bw3200`, `daylight50`, `slide100`, or your own object with the same fields (`iso, fam, sub, proc, note, field, ink, accent, stripes[3], bw`) |
| `labelImage` | none | Your own label art (an `<img>` or `<canvas>`), which replaces the drawn label |
| `leader` | `true` | Shows or hides the film leader |
| `anisotropy` | `8` | Label sharpness at grazing angles |

What you can do with the group afterwards:
- `can.userData.leader.visible = false` toggles the leader at runtime.
- `can.userData.dispose()` frees textures, materials and geometry when you remove the canister.
- `can.scale.setScalar(0.5)` resizes it. One unit is about 1 cm, and the body is Ø 2.4 × 3.6.

## 4 · Using real label scans

Make a **2048 × 1024** image of the flat, unrolled label:

- The left edge (x = 0) is where the label comes out from under the film lip.
- Keep everything important between **x 0 and 1790**. The last ~12% (x > 1792) is hidden under the lip.
- The top and bottom ~30 px sit under the metal caps.

```js
const img = new Image();
img.src = '/labels/my-scan.jpg';
await img.decode();
const can = createFilmCanister({ labelImage: img });
```

## 5 · Rotation recipes

```js
// Turntable
can.rotation.y += dt * 0.6;

// Floating tumble (the hero look)
can.rotation.x += dt * 0.15;
can.rotation.y += dt * 0.6;
can.rotation.z += dt * 0.1;
can.position.y = Math.sin(t * 0.8) * 0.15;

// Follow the pointer
can.rotation.y += ((pointerX * 0.8) - can.rotation.y) * 0.08;
can.rotation.x += ((pointerY * 0.4) - can.rotation.x) * 0.08;
```

Respect reduced motion: check `matchMedia('(prefers-reduced-motion: reduce)').matches` and slow or stop the rotation when it's true.

## 6 · React (react-three-fiber)

```jsx
import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createFilmCanister, createStudioEnvironment, addStudioLights } from './film-canister.js';

function Canister({ preset = 'color400' }) {
  const can = useMemo(() => createFilmCanister({ preset }), [preset]);
  useEffect(() => () => can.userData.dispose(), [can]);
  useFrame((_, dt) => { can.rotation.y += dt * 0.6; });
  return <primitive object={can} />;
}

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    scene.environment = createStudioEnvironment(gl);
    const lights = addStudioLights(scene);
    return () => Object.values(lights).forEach((l) => scene.remove(l));
  }, [gl, scene]);
  return null;
}

export default function CanisterView() {
  return (
    <Canvas gl={{ alpha: true }} camera={{ position: [0, 0, 14], fov: 30 }}>
      <Studio />
      <Canister preset="tungsten800" />
    </Canvas>
  );
}
```

## 7 · Using it outside three.js (Blender, Spline, Unity, AR)

Export the canister as a **.glb** file from any page where it's running:

```js
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

new GLTFExporter().parse(can, (glb) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' }));
  a.download = 'film-canister.glb';
  a.click();
}, console.error, { binary: true });
```

The labels are baked in as images. In other tools, add your own lighting or an HDRI, since the studio environment above is three.js-only.

## Fonts

The labels use **Apfel Grotezk** (bold) and **IBM Plex Mono**. If a page hasn't loaded those fonts, the label falls back to Helvetica/Arial and Menlo. To use the brand fonts, load them with `@font-face`, wait for `document.fonts.ready`, and then create the canisters.

## Notes

- Tested with three.js r170. On releases before r155, divide the light intensities in `addStudioLights` by about 3.
- The film names are generic families (COLOR, PORTRAIT, B&W, TUNGSTEN, DAYLIGHT, SLIDE). Leave other manufacturers' logos and trade dress off the labels unless you have the rights to use them.
