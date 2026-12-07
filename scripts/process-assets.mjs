import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'raw-assets');
const OUT = path.join(ROOT, 'public', 'vox');

fs.mkdirSync(OUT, { recursive: true });

function findRaw(prefix) {
  const files = fs.readdirSync(RAW);
  const match = files.find((f) => f.toLowerCase().startsWith(prefix.toLowerCase()));
  if (!match) throw new Error(`Missing raw asset with prefix: ${prefix}`);
  return path.join(RAW, match);
}

/** Convert black ink on white paper -> pure black with smooth alpha mask */
async function makeInkMask(inputPath, outputPath, maxWidth = 1400) {
  const { data, info } = await sharp(inputPath)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // White (>232) -> 0 alpha; dark (<70) -> 255 alpha
    let alpha = 255 - ((lum - 70) / (232 - 70)) * 255;
    alpha = Math.max(0, Math.min(255, Math.round(alpha)));
    out[i] = 0;
    out[i + 1] = 0;
    out[i + 2] = 0;
    out[i + 3] = alpha;
  }

  let img = sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  });

  try {
    img = img.trim({ threshold: 10 });
  } catch {
    // ignore if trim fails
  }

  await img.webp({ quality: 90, alphaQuality: 95 }).toFile(outputPath);
  console.log('Created ink mask:', path.basename(outputPath));
}

/** Chroma-key solid magenta (#FF00FF) with edge despill */
async function chromaKeyMagenta(inputPath, outputPath, maxWidth = 1200) {
  const { data, info } = await sharp(inputPath)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const minRB = Math.min(r, b);
    const magenta = minRB - g; // high for magenta (#FF00FF -> 255)

    // Smooth transparency ramp
    let alpha = 255;
    if (magenta > 70) {
      alpha = 0;
    } else if (magenta > 22) {
      alpha = Math.round(255 * (1 - (magenta - 22) / (70 - 22)));
    }

    // Despill: pull excess magenta out of semi-transparent edge pixels
    if (magenta > 12 && alpha > 0) {
      const cap = g + 10;
      out[i] = Math.min(r, cap);
      out[i + 2] = Math.min(b, cap);
    }

    out[i + 3] = alpha;
  }

  let img = sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  });

  try {
    img = img.trim({ threshold: 12 });
  } catch {
    // ignore
  }

  await img.webp({ quality: 90, alphaQuality: 95 }).toFile(outputPath);
  console.log('Created keyed cutout:', path.basename(outputPath));
}

/** Split 3 tape pieces from a single magenta-keyed image into tape-1..3.webp */
async function splitTapePieces(inputPath) {
  const { data, info } = await sharp(inputPath)
    .resize({ width: 1500, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const magenta = Math.min(r, b) - g;
    let alpha = 255;
    if (magenta > 65) alpha = 0;
    else if (magenta > 20) alpha = Math.round(255 * (1 - (magenta - 20) / 45));
    if (magenta > 12 && alpha > 0) {
      const cap = g + 10;
      out[i] = Math.min(r, cap);
      out[i + 2] = Math.min(b, cap);
    }
    // Slight realistic masking tape translucency
    out[i + 3] = Math.round(alpha * 0.88);
  }

  // Decide whether strips are arranged horizontally (3 columns) or vertically (3 rows)
  const w = info.width;
  const h = info.height;
  // Check empty column gaps vs empty row gaps in middle third
  const colCounts = new Array(w).fill(0);
  const rowCounts = new Array(h).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = out[(y * w + x) * 4 + 3];
      if (a > 30) {
        colCounts[x]++;
        rowCounts[y]++;
      }
    }
  }

  const findSegments = (counts) => {
    const segs = [];
    let start = -1;
    for (let i = 0; i < counts.length; i++) {
      if (counts[i] > 5 && start === -1) start = i;
      else if (counts[i] <= 5 && start !== -1) {
        if (i - start > 30) segs.push([start, i]);
        start = -1;
      }
    }
    if (start !== -1 && counts.length - start > 30) segs.push([start, counts.length]);
    return segs;
  };

  const xSegs = findSegments(colCounts);
  const ySegs = findSegments(rowCounts);

  const saveSlice = async (rect, idx) => {
    const left = Math.max(0, Math.min(w - 1, rect.left));
    const top = Math.max(0, Math.min(h - 1, rect.top));
    const width = Math.max(1, Math.min(w - left, rect.width));
    const height = Math.max(1, Math.min(h - top, rect.height));
    const buf = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
      .extract({ left, top, width, height })
      .png()
      .toBuffer();
    let piece = sharp(buf);
    try {
      piece = piece.trim({ threshold: 10 });
    } catch {
      // ignore
    }
    await piece
      .webp({ quality: 90, alphaQuality: 95 })
      .toFile(path.join(OUT, `tape-${idx + 1}.webp`));
    console.log(`Created tape-${idx + 1}.webp`);
  };

  if (xSegs.length >= 3) {
    for (let idx = 0; idx < 3; idx++) {
      const [x0, x1] = xSegs[idx];
      await saveSlice({ left: x0, top: 0, width: x1 - x0, height: h }, idx);
    }
  } else if (ySegs.length >= 3) {
    for (let idx = 0; idx < 3; idx++) {
      const [y0, y1] = ySegs[idx];
      await saveSlice({ left: 0, top: y0, width: w, height: y1 - y0 }, idx);
    }
  } else {
    const sliceW = Math.floor(w / 3);
    for (let idx = 0; idx < 3; idx++) {
      await saveSlice({ left: idx * sliceW, top: 0, width: sliceW, height: h }, idx);
    }
  }
}

async function run() {
  // 1. Tileable paper texture
  await sharp(findRaw('Top-down_scan_of_archival_paper'))
    .resize(768, 768, { fit: 'cover' })
    .webp({ quality: 86 })
    .toFile(path.join(OUT, 'paper.webp'));
  console.log('Created paper.webp');

  // 2. Vintage map of Pakistan / South Asia
  await sharp(findRaw('Vintage_map_of_Pakistan'))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(OUT, 'map.webp'));
  console.log('Created map.webp');

  // 3. Ink-on-white masks
  await makeInkMask(findRaw('Black_highlighter_stroke'), path.join(OUT, 'highlighter.webp'));
  await makeInkMask(findRaw('Hand-drawn_ellipse'), path.join(OUT, 'circle.webp'));
  await makeInkMask(findRaw('Hand-drawn_curved_pointer_arrow'), path.join(OUT, 'arrow.webp'));
  await makeInkMask(findRaw('Torn_black_paper_strip'), path.join(OUT, 'torn.webp'));

  // 4. Magenta-keyed objects
  await chromaKeyMagenta(findRaw('Red_push-pin'), path.join(OUT, 'pin.webp'), 400);
  await splitTapePieces(findRaw('Three_masking_tape'));

  // 5. Halftone portrait cut-out (if generated)
  const cutoutFile = fs
    .readdirSync(RAW)
    .find((f) => f.toLowerCase().startsWith('cutout'));
  if (cutoutFile) {
    await chromaKeyMagenta(path.join(RAW, cutoutFile), path.join(OUT, 'cutout.webp'), 1100);
  } else {
    console.warn('No cutout raw file found yet — skipping cutout.webp');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
