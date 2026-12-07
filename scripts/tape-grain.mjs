import sharp from 'sharp';
for (const n of [1,2,3]) {
  const src = `public/vox/tape-${n}.webp`;
  const buf = await sharp(src).rotate(90).png().toBuffer();
  await sharp(buf).resize(700, 104, { fit: 'fill' }).webp({ quality: 90, alphaQuality: 95 }).toFile(`public/vox/tape-h${n}.webp`);
}
// grain: 240px monochrome noise, mid-grey centred so multiply darkens subtly
const w = 240, h = 240, px = Buffer.alloc(w*h*3);
for (let i = 0; i < w*h; i++) { const v = 150 + Math.floor(Math.random()*106); px[i*3]=px[i*3+1]=px[i*3+2]=v; }
await sharp(px, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 80 }).toFile('public/vox/grain.webp');
console.log('ok');
