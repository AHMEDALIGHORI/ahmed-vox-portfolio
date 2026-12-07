import sharp from 'sharp';

const srcPath = 'public/vox/cutout.webp';
const meta = await sharp(srcPath).metadata();
const cropH = Math.round(meta.height * 0.312);

const { data, info } = await sharp(srcPath)
  .extract({ left: 0, top: 0, width: meta.width, height: cropH })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const w = info.width;
const h = info.height;
const out = Buffer.from(data);
const cx = w * 0.505;

// Step 1: Identify actual dark halftone ink pixels (lum < 215) to build a tight head+neck mask
const ink = new Uint8Array(w * h);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const idx = (y * w + x) * 4;
    const a = out[idx + 3];
    const lum = 0.299 * out[idx] + 0.587 * out[idx + 1] + 0.114 * out[idx + 2];
    // Curved bottom cut right above the polo collar
    const neckY = h * 0.85 + Math.cos(((x - cx) / (w * 0.28)) * Math.PI * 0.5) * (h * 0.12);
    const inNeckBounds = y <= neckY && !(y > h * 0.72 && Math.abs(x - cx) > w * 0.22);
    if (a > 128 && lum < 218 && inNeckBounds) {
      ink[y * w + x] = 1;
    }
    // Warm monochrome newsprint mapping
    const t = Math.min(1, Math.max(0, (lum - 12) / 228));
    out[idx] = Math.round(18 + t * (248 - 18));
    out[idx + 1] = Math.round(17 + t * (246 - 17));
    out[idx + 2] = Math.round(15 + t * (240 - 15));
    if (!inNeckBounds) out[idx + 3] = 0;
  }
}

// Step 2: Build a smooth filled silhouette by dilating ink by 18px (closes halftone dots + creates clean sticker border)
const pad = 28;
const pw = w + pad * 2;
const ph = h + pad * 2;
const sil = new Uint8Array(pw * ph);
const R = 17;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    if (!ink[y * w + x]) continue;
    const py = y + pad;
    const px = x + pad;
    for (let dy = -R; dy <= R; dy++) {
      const ny = py + dy;
      if (ny < 0 || ny >= ph) continue;
      for (let dx = -R; dx <= R; dx++) {
        if (dx * dx + dy * dy > R * R) continue;
        const nx = px + dx;
        if (nx >= 0 && nx < pw) sil[ny * pw + nx] = 1;
      }
    }
  }
}

// Step 3: Compose final crisp cream-white sticker (#f8f6f0) with warm halftone ink inside
const padded = Buffer.alloc(pw * ph * 4, 0);
for (let y = 0; y < ph; y++) {
  for (let x = 0; x < pw; x++) {
    const pi = y * pw + x;
    if (!sil[pi]) continue;
    const sx = x - pad;
    const sy = y - pad;
    let r = 248, g = 246, b = 240;
    if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
      const si = (sy * w + sx) * 4;
      if (out[si + 3] > 128) {
        r = out[si];
        g = out[si + 1];
        b = out[si + 2];
      }
    }
    padded[pi * 4] = r;
    padded[pi * 4 + 1] = g;
    padded[pi * 4 + 2] = b;
    padded[pi * 4 + 3] = 255;
  }
}

const trimmed = await sharp(padded, { raw: { width: pw, height: ph, channels: 4 } })
  .trim({ threshold: 10 })
  .resize({ width: 900, withoutEnlargement: false })
  .png()
  .toBuffer();

await sharp(trimmed).webp({ quality: 92, alphaQuality: 96 }).toFile('public/vox/avi.webp');
await sharp(trimmed).toFile('C:/Users/user/.gemini/antigravity/brain/d57da8ae-cd4d-4a75-b26c-6736d59af0eb/scratch/avi_preview2.png');
console.log('Refined public/vox/avi.webp');
