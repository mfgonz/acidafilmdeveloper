---
name: 3d-hero-animation
description: Build a procedural three.js hero animation of real-world objects (film canisters, cans, bottles, cameras, boxes, products) that float, drift and rotate across a transparent background. Use when the user asks for a 3D hero, a floating or rotating 3D object, 3D product animation, or "objects drifting across the screen", especially from reference photos, without model files.
---

# 3D hero animation (procedural, transparent, floating objects)

Make a hero animation where several 3D objects drift from left to right and tumble slowly over a transparent background. Model the objects in code from reference photos: three.js primitives for the shapes, canvas-drawn textures for the labels. The result has no model files, no image assets, and only one dependency (three.js).

There's a worked example in `references/`:
- `example-film-canister.js`: a complete object model (35mm film canister) built with the pattern below.
- `float-field.js`: the reusable drifting/tumbling engine. Pass it any object factory.

Read both before you start. Copy `float-field.js` as is, and write a new model file for the new object, using the canister file as a template.

## 1. Read the brief and the references

- From the reference photos, list the object's **parts** (body, caps, lids, handles, protrusions), **materials** (painted metal, bare metal, plastic, glass, paper, film) and **printed surfaces** (labels, wraps).
- Write down real proportions. For example, a 35mm canister is Ø 25 mm × 39 mm. Pick 1 scene unit ≈ 1 cm and keep the object 2–5 units tall.
- **Brands:** reference photos often show trademarked packaging (Kodak, Coca-Cola…). Copy the *shape* and the *kind* of details (stripes, DX codes, barcodes), but design original labels: generic names, no logos, no copied layouts. If the user wants the real look, ask for scans they have rights to, and map those as `labelImage`.
- If the project has a design system, take colours and fonts from it.

## 2. Model the object in code

Build each object as one `THREE.Group`, centred on the origin, with its long axis on Y. Use the primitive that fits each part:

| Part | Primitive |
|---|---|
| Cylindrical body or label | `CylinderGeometry(r, r, h, 96, 1, true)`. Open-ended, and its UVs wrap the label once around. |
| Caps, lids, bottle shoulders, rims | `LatheGeometry(profilePoints, 96)`: trace the side silhouette as `[radius, y]` pairs |
| Tabs, lips, slots, boxes | `BoxGeometry`. Pass an array of 6 materials to colour faces separately (order: +x, −x, +y, −y, +z, −z) |
| Thin flexible parts (film, ribbon, paper) | `PlaneGeometry(w, h, 32, 1)`, bent by moving vertex `z` (e.g. `z = k·d²`), then `computeVertexNormals()` |
| Small knobs, spools, screws | `CylinderGeometry` / `SphereGeometry` with 32–48 segments |

Rules:
- Share geometries across instances, and make materials per variant, not per instance.
- Hide texture seams under a part (the canister's film lip covers u 0.875–1).
- Overlap parts slightly rather than leaving gaps. A gap shows as a dark line.
- Use `side: DoubleSide` on lathe parts and thin sheets, so winding order never bites.

## 3. Textures drawn on canvas

- Draw the label on a 2048×1024 canvas (2:1 for a cylinder; size it to the real circumference ÷ height). Then use `new THREE.CanvasTexture(canvas)`, set `colorSpace = SRGBColorSpace` (or `encoding = sRGBEncoding` on three.js < r152), and set `anisotropy` to 8.
- Lay out the label as an unrolled strip, and keep the hidden band clear. Add realistic detail: large numbers, a process or type line, a DX-style checker, a barcode on a light patch, and stripes.
- Shrink text to fit its column (measure, then scale down the font size) so nothing runs under hidden parts.
- For an analog feel, overlay a 256×256 noise pattern with `globalCompositeOperation = 'overlay'` at `globalAlpha` 0.1–0.16.
- For cutouts (sprocket holes, die-cut shapes), draw them with `globalCompositeOperation = 'destination-out'`, and use `alphaTest: 0.5` plus `transparent: true` on the material.
- Fonts: wait for `document.fonts.load(...)`, then repaint the canvases and set `texture.needsUpdate = true`. Draw once straight away with fallback fonts so nothing waits.
- Accept an optional `labelImage` so the user can drop in real scans later.

## 4. Materials and light

- Label: `MeshPhysicalMaterial` with `{ roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }`, which reads as printed and lacquered.
- Bare metal: `MeshStandardMaterial` with `{ metalness: 1, roughness: 0.28 }`. **Metal needs an environment map**, or it renders black.
- Plastic: `roughness` 0.5. Felt and rubber: `roughness` 1, near-black.
- Environment: build a tiny scene (a gradient sphere with `BackSide` and vertex colours, plus 3–4 bright `PlaneGeometry` "softboxes" tinted with the palette), then call `PMREMGenerator.fromScene(env, 0.03).texture` and assign it to `scene.environment`. There's no HDRI download. `createStudioEnvironment` in the example does this.
- Lights for three.js r155+ (physical units): hemisphere at about 1.7, key directional at about 4.7 from the top-right front, and a cool rim directional at about 2.8 from the back-left. On r150–154, divide these by about 3.
- Renderer: `{ alpha: true, antialias: true }`, `setClearColor(0x000000, 0)`, `toneMapping = ACESFilmicToneMapping`, and pixel ratio capped at 2.

## 5. Motion

Use `float-field.js`, which gives you:
- Objects at random depths (`z` −14…6, camera at z 30, fov 30). Nearer ones look bigger and faster, so there's parallax for free.
- Constant drift to the right. An object respawns off the left edge when it passes `halfWidth(z) + margin`, where `halfWidth = (camZ − z)·tan(fov/2)·aspect`.
- Starting x values spread evenly across the span, so the first frame is already full.
- A tumble: a random angular velocity per axis, with the long-axis spin the strongest (0.35–0.9 rad/s), plus a sine bob on y.
- Pointer parallax: the camera eases towards `pointer × (1.4, 0.9)` and keeps looking at the origin.
- `speed` and `spin` multipliers, and `count`, which you can change live.

For a single rotating element (a turntable) you don't need the field: rotate `group.rotation.y` each frame, add a small fixed tilt on z and a sine float on y.

## 6. Performance and accessibility

- Pause when off screen (`IntersectionObserver`), and let `requestAnimationFrame` handle hidden tabs.
- Resize with a `ResizeObserver` on the container, calling `renderer.setSize(w, h, false)` and updating `camera.aspect`.
- Under `prefers-reduced-motion: reduce`, slow drift to about 15% and spin to about 20%, or render one still frame.
- Set `aria-hidden="true"` on the canvas: it's decoration.
- Clamp `dt` to 50 ms so a tab switch doesn't make objects jump.
- Dispose of every geometry, material and texture on unmount, then call `renderer.dispose()`.
- Budget roughly 8–12 objects × about 10 meshes. Shared geometry keeps this cheap.

## 7. Check it before you hand it over

Render it headless and look at the result:

```js
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1440, height: 720 } });
p.on('pageerror', e => console.log(e.message));
await p.goto('http://localhost:PORT/example.html');
await p.waitForTimeout(2500);
await p.screenshot({ path: 'check.png' });
```

What to look for:
- **Metal** that looks black means the environment map is missing.
- **Washed-out colours** mean the texture's colour space wasn't set.
- **Text cut off or running under parts** means it isn't fitted to its column.
- **Seams** mean the hidden band isn't under the covering part.
- **Gaps between parts** mean they need to overlap.
- **Transparent background:** the page colour should show around the objects.

## 8. Delivery options

- **Plain three.js:** a model module plus `float-field.js`, and an `example.html` that uses an import map (`"three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"`).
- **React:** use `useMemo(() => createX())` and render with `<primitive object={...} />`. Animate in `useFrame`, and dispose in the effect cleanup.
- **Other tools** (Blender, Spline, Unity, AR): export with `GLTFExporter` (`{ binary: true }`) to `.glb`.
- **Sandboxed pages without network access:** upload `three.min.js` (r149 is the last UMD build) as an asset and load it with `<script src>`. Then use `THREE.ColorManagement.legacyMode = false`, `renderer.outputEncoding = sRGBEncoding`, and the lower light values.
