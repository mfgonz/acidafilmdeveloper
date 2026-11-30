// Generates the Film Dev Kit app icon set from one SVG design.
// Usage: npm install --no-save sharp && node scripts/make-icons.mjs . [preview.png]
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const repo = process.argv[2];
const pub = join(repo, 'public');
const brand = join(repo, 'src/assets/brand');
mkdirSync(brand, { recursive: true });

const TINTA = '#2b2b27';
const LIMON = '#f5efa7';
const NARANJA = '#dd7130';

const C = 256;

function wedge(r, fromDeg, toDeg) {
  const p = (deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [C + r * Math.cos(a), C + r * Math.sin(a)].map((n) => n.toFixed(2));
  };
  const [x1, y1] = p(fromDeg);
  const [x2, y2] = p(toDeg);
  const large = toDeg - fromDeg > 180 ? 1 : 0;
  return `M${C} ${C} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

/**
 * detail=true: film-strip ring with sprocket holes (home screen / large).
 * detail=false: plain bold ring for tiny favicons where holes would turn to mush.
 * scale shrinks the artwork toward the centre (maskable safe zone).
 */
function svg({ detail = true, scale = 1, rounded = false } = {}) {
  const ringR = 150;
  const ringW = detail ? 64 : 84;
  const wedgeR = detail ? 92 : 98;
  const holes = [];
  if (detail) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const deg = (360 / n) * i;
      holes.push(
        `<rect x="${C - 9}" y="${C - ringR - 13}" width="18" height="26" rx="4" transform="rotate(${deg} ${C} ${C})" fill="${TINTA}"/>`,
      );
    }
  }
  const art = `
    <circle cx="${C}" cy="${C}" r="${ringR}" fill="none" stroke="${LIMON}" stroke-width="${ringW}"/>
    ${holes.join('\n    ')}
    <path d="${wedge(wedgeR, 0, 130)}" fill="${NARANJA}"/>
    ${detail ? `<circle cx="${C}" cy="${C}" r="14" fill="${LIMON}"/>` : ''}`;
  const t = scale === 1 ? '' : ` transform="translate(${C} ${C}) scale(${scale}) translate(${-C} ${-C})"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" ${rounded ? 'rx="112"' : ''} fill="${TINTA}"/>
  <g${t}>${art}
  </g>
</svg>
`;
}

const full = svg({ detail: true, scale: 1.1 });
const maskable = svg({ detail: true, scale: 0.96 });
const tiny = svg({ detail: false, rounded: true, scale: 1.12 });

writeFileSync(join(brand, 'app-icon.svg'), full);
writeFileSync(join(pub, 'favicon.svg'), tiny);

// Plain truecolor PNGs: home-screen icons are opaque RGB (no alpha, no palette) for the widest phone support;
// favicons keep alpha for their rounded corners.
const png = (src, size, file) => {
  let img = sharp(Buffer.from(src)).resize(size, size);
  if (!file.startsWith('favicon')) img = img.removeAlpha();
  return img.png({ compressionLevel: 9, palette: false }).toFile(join(pub, file));
};

await png(full, 180, 'apple-touch-icon.png');
await png(full, 192, 'android-chrome-192.png');
await png(full, 512, 'android-chrome-512.png');
await png(maskable, 512, 'maskable-512.png');
await png(tiny, 48, 'favicon-48.png');
await png(tiny, 32, 'favicon-32.png');
await png(tiny, 16, 'favicon-16.png');

// Preview sheet: home-screen sizes, a circle-masked Android view, and favicons.
const prevIcons = await Promise.all([
  sharp(Buffer.from(full)).resize(180, 180).png().toBuffer(),
  sharp(Buffer.from(maskable)).resize(180, 180).composite([{ input: Buffer.from('<svg width="180" height="180"><circle cx="90" cy="90" r="90"/></svg>'), blend: 'dest-in' }]).png().toBuffer(),
  sharp(Buffer.from(full)).resize(60, 60).png().toBuffer(),
  sharp(join(pub, 'favicon-32.png')).png().toBuffer(),
  sharp(join(pub, 'favicon-16.png')).png().toBuffer(),
]);
await sharp({ create: { width: 560, height: 240, channels: 4, background: '#ebe9d8' } })
  .composite([
    { input: prevIcons[0], left: 20, top: 30 },
    { input: prevIcons[1], left: 220, top: 30 },
    { input: prevIcons[2], left: 420, top: 30 },
    { input: prevIcons[3], left: 420, top: 120 },
    { input: prevIcons[4], left: 470, top: 128 },
  ])
  .png()
  .toFile(process.argv[3] ?? 'preview.png');
console.log('ok');
