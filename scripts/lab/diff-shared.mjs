// Proves that nav and footer are unchanged: pixel diff of each against the same element on the base branch.
// The footer sits at a different height on every page, so the repeating paper texture behind it is out of
// phase. The texture is switched off on both sides; it belongs to <body>, not to the footer.
// The mobile bar is translucent and blurs what scrolls under it, so page content is hidden while it is shot.
// CONTROL=1 compares the base branch with itself, to show the method has no noise of its own.
// Animations are off on both sides, so every frame is the resting state.
import sharp from 'sharp';
import fs from 'node:fs';
import { MAIN, LAB, REAL, DIRECTIONS, launch, open, pool } from './shared.mjs';

const FREEZE = 'body{background-image:none!important;padding-bottom:1500px!important}*,*::before,*::after{animation:none!important;transition:none!important}';
async function shots(browser, url, width, colorScheme) {
  const page = await open(browser, url, { viewport: { width, height: 900 }, colorScheme, reducedMotion: 'reduce' });
  await page.addStyleTag({ content: FREEZE });
  const nav = page.locator(width < 1024 ? 'header.fixed' : 'aside[aria-label="Site"]');
  const footer = page.locator('footer:has(a[href="/llms.txt"])');
  const hide = await page.addStyleTag({ content: 'main,.page-backdrop{visibility:hidden!important}' });
  await page.waitForTimeout(250);
  const out = { nav: await nav.screenshot() };
  await hide.evaluate((el) => { el.textContent = 'main,.page-backdrop{display:none!important}'; });
  // Put the footer at the same height on both sides. Otherwise raster tiles cut its text at different places.
  await footer.evaluate((el) => {
    const top = el.getBoundingClientRect().top + scrollY;
    el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + 1200 - top}px`;
    scrollTo({ top: 1000, behavior: 'instant' });
  });
  const clip = await footer.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: Math.round(r.y), width: r.width, height: Math.ceil(r.height) }; });
  out.footer = await page.screenshot({ clip });
  out.box = await footer.evaluate((el) => { const r = el.getBoundingClientRect(); return [r.left, r.width, r.height]; });
  await page.context().close();
  return out;
}
async function changed(a, b) {
  const [x, y] = await Promise.all([a, b].map((i) => sharp(i).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  if (x.info.width !== y.info.width || x.info.height !== y.info.height) return `size ${x.info.width}x${x.info.height} vs ${y.info.width}x${y.info.height}`;
  let n = 0;
  for (let i = 0; i < x.data.length; i += 3) if (x.data[i] !== y.data[i] || x.data[i + 1] !== y.data[i + 1] || x.data[i + 2] !== y.data[i + 2]) n++;
  return n;
}
// Chromium's threaded rasteriser is not deterministic (up to 3/255 on the emblem's edges), so use one thread.
const browser = await launch({ args: ['--disable-partial-raster', '--num-raster-threads=1'] });
const cases = [390, 1440].flatMap((w) => ['light', 'dark'].map((c) => [w, c]));
const base = {};
await pool(Object.keys(REAL).flatMap((p) => cases.map((c) => [p, ...c])), 5, async ([p, w, c]) => { base[`${p}${w}${c}`] = await shots(browser, MAIN + REAL[p], w, c); });
const rows = await pool(DIRECTIONS.flatMap((d) => cases.map((c) => [d, ...c])), 5, async ([d, w, c]) => {
  const s = await shots(browser, (process.env.CONTROL ? MAIN + REAL[d.page] : LAB + d.path), w, c), m = base[`${d.page}${w}${c}`];
  return { name: d.name, width: w, scheme: c, nav: await changed(m.nav, s.nav), footer: await changed(m.footer, s.footer), moved: JSON.stringify(m.box) !== JSON.stringify(s.box) };
});
await browser.close();
rows.sort((a, b) => a.name.localeCompare(b.name) || a.width - b.width);
fs.writeFileSync(process.argv[2] ?? 'diff.json', JSON.stringify(rows, null, 1));
const bad = rows.filter((r) => r.nav !== 0 || r.footer !== 0 || r.moved);
console.log(`${rows.length * 2} comparisons, ${bad.length} rows differ`);
if (bad.length) { console.table(bad); process.exitCode = 1; }
