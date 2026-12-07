import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const stats = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'data', 'github-stats.json'), 'utf8')
);

const W = 1200;
const H = 630;

// 1. Tile paper.webp across 1200x630
const paperTile = await sharp(path.join(ROOT, 'public', 'vox', 'paper.webp'))
  .resize(400, 400)
  .toBuffer();

const base = sharp({
  create: { width: W, height: H, channels: 4, background: { r: 243, g: 243, b: 241, alpha: 1 } },
});

// Helper to tint torn.webp into a solid color strip
async function colorTorn(hex, width, height) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const { data, info } = await sharp(path.join(ROOT, 'public', 'vox', 'torn.webp'))
    .resize(width, height, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = data[i + 3];
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
}

const [stripBlue, stripRed, stripYellow, aviBuf, tapeBuf] = await Promise.all([
  colorTorn('#2f55ff', 680, 58),
  colorTorn('#ef3b2d', 660, 58),
  colorTorn('#ffc81a', 680, 58),
  sharp(path.join(ROOT, 'public', 'vox', 'avi.webp')).resize({ height: 470 }).png().toBuffer(),
  sharp(path.join(ROOT, 'public', 'vox', 'tape-h1.webp')).resize({ width: 170 }).png().toBuffer(),
]);

const textSvg = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="64" y="64" width="152" height="36" fill="#111111" transform="rotate(-2 140 82)"/>
  <text x="80" y="88" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="800" letter-spacing="2" fill="#f3f3f1" transform="rotate(-2 140 82)">EXPLAINED</text>

  <text x="64" y="210" font-family="Georgia, serif" font-size="88" fill="#111111" letter-spacing="-2">Ahmed Ali</text>
  <text x="64" y="294" font-family="Georgia, serif" font-size="88" fill="#111111" letter-spacing="-2">Ghori</text>

  <rect x="64" y="330" width="460" height="44" fill="#ffc81a"/>
  <text x="76" y="360" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#111111">${stats.repos} Repos · 3D WebGL · Applied AI</text>

  <text x="64" y="438" font-family="Georgia, serif" font-size="26" fill="#555555">How one developer from Hyderabad, Sindh</text>
  <text x="64" y="474" font-family="Georgia, serif" font-size="26" fill="#555555">ended up building three worlds.</text>

  <text x="64" y="566" font-family="Courier New, monospace" font-size="18" fill="#111111" letter-spacing="1">github.com/AHMEDALIGHORI</text>
</svg>
`);

await base
  .composite([
    { input: paperTile, tile: true, blend: 'over' },
    { input: stripBlue, left: 615, top: 410 },
    { input: stripRed, left: 630, top: 454 },
    { input: stripYellow, left: 605, top: 498 },
    { input: aviBuf, left: 775, top: 82 },
    { input: tapeBuf, left: 865, top: 68 },
    { input: textSvg, left: 0, top: 0 },
  ])
  .jpeg({ quality: 90 })
  .toFile(path.join(ROOT, 'public', 'og.jpg'));

console.log('Generated public/og.jpg (1200x630)');
