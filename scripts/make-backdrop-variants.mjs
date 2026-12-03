#!/usr/bin/env node
// Writes a 640px-wide phone copy (<name>-640.webp) next to each halftone backdrop print.
// BaseLayout serves it to narrow screens. Re-run after adding or replacing a print.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'public/assets/images/halftone';
const WIDTH = 640;
const QUALITY = 70;

for (const file of fs.readdirSync(DIR)) {
  if (!file.endsWith('.webp') || file.endsWith(`-${WIDTH}.webp`)) continue;
  const out = path.join(DIR, file.replace(/\.webp$/, `-${WIDTH}.webp`));
  const info = await sharp(path.join(DIR, file))
    .resize({ width: WIDTH })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(out);
  console.log(`${out}  ${Math.round(info.size / 1024)} KB`);
}
