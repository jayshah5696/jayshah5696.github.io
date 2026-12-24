#!/usr/bin/env node
// Writes a 640px-wide phone copy (<name>-640.webp) next to each halftone backdrop print.
// Every print also needs a <name>-night.webp. The ones not painted by hand came from ImageMagick:
//   magick day.webp -modulate 100,122 -fill '#2a2f66' -colorize 9 \( -size 1x1 xc:'#9a94bd' -scale 1000x400! \)
//     -compose multiply -composite -level 4%,97%,0.86 -quality 78 day-night.webp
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
