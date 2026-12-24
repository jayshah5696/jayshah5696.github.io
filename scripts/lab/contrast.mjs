// Text contrast from rendered pixels. Each page is shot with and without its text. Where the two differ is
// glyph; the ground is what the second shot shows there and within 2px, so patterns, prints and paper
// texture all count. Ground = the least favourable of the 5th and 95th luminance percentiles.
// A part of the pages can be checked alone: contrast.mjs out.json post
import sharp from 'sharp';
import fs from 'node:fs';
import { LAB, DIRECTIONS, launch, open, pool } from './shared.mjs';
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const browser = await launch();
const cases = DIRECTIONS.filter((d) => !process.argv[3] || d.name.match(process.argv[3])).flatMap((d) => [390, 1440].flatMap((w) => ['light', 'dark'].map((c) => [d, w, c])));
const rows = await pool(cases, 5, async ([d, width, colorScheme]) => {
  const page = await open(browser, LAB + d.path, { viewport: { width, height: 900 }, colorScheme, reducedMotion: 'reduce' });
  // Sticky boxes move while the page is scrolled, away from where their text was found.
  await page.evaluate(() => { for (const e of document.querySelectorAll('main *')) if (getComputedStyle(e).position === 'sticky') { e.style.position = 'relative'; e.style.top = 'auto'; } });
  await page.evaluate(() => document.querySelectorAll('main details').forEach((e) => { e.open = true; }));
  const texts = await page.evaluate(() => {
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const out = [];
    const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode, el = n.parentElement;
      if (!n.data.trim() || el.closest('.sr, .sr-only, script, style, title')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || el.closest('.copy-code-btn')) continue; // the copy button shows on hover only
      let alpha = 1; for (let e = el; e; e = e.parentElement) alpha *= +getComputedStyle(e).opacity;
      probe.clearRect(0, 0, 1, 1); probe.fillStyle = cs.color; probe.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
      const range = document.createRange(); range.selectNodeContents(n);
      const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
      for (const q of range.getClientRects()) if (q.width > 2 && q.height > 2)
        out.push({ text: n.data.trim().slice(0, 40), c: [r, g, b], a: (a / 255) * alpha, need: large ? 3 : 4.5, x: q.left, y: q.top + scrollY, w: q.width, h: q.height, deco: !!el.closest('[aria-hidden=true]') });
    }
    return out;
  });
  const CLEAR = ':root[lang] body main#main-content *,:root[lang] body main#main-content pre.astro-code.astro-code span,:root[lang] body main#main-content *::first-letter{color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important}';
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
  const raw = async () => sharp(await page.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const worst = { ratio: 99 }; const fails = []; let n = 0;
  for (let top = 0; top < height; top += 780) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);
    await page.evaluate(() => Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < 900; }).map((i) => i.decode().catch(() => {}))));
    const y0 = await page.evaluate(() => scrollY);
    const withText = (await raw()).data;
    const style = await page.addStyleTag({ content: CLEAR });
    const { data, info } = await raw();
    await style.evaluate((el) => el.remove());
    const glyph = (x, y) => { const i = (y * info.width + x) * 3; return x >= 0 && y >= 0 && x < info.width && y < info.height && Math.abs(withText[i] - data[i]) + Math.abs(withText[i + 1] - data[i + 1]) + Math.abs(withText[i + 2] - data[i + 2]) > 60; };
    const near = (x, y) => glyph(x, y) || glyph(x - 2, y) || glyph(x + 2, y) || glyph(x, y - 2) || glyph(x, y + 2);
    for (const t of texts) {
      if (t.done || (y0 && t.y < y0 + (width < 1024 ? 60 : 0)) || t.y + t.h > y0 + 900) continue;
      t.done = true; n++;
      const L = [];
      for (let y = Math.max(0, Math.round(t.y - y0)); y < Math.min(info.height, t.y - y0 + t.h); y++)
        for (let x = Math.max(0, Math.round(t.x)); x < Math.min(info.width, t.x + t.w); x++) { if (!near(x, y)) continue; const i = (y * info.width + x) * 3; L.push([lum(data[i], data[i + 1], data[i + 2]), i]); }
      if (L.length < 4) { if (!t.deco) fails.push({ text: t.text, ratio: 1, need: t.need, note: 'no visible glyphs' }); continue; }
      L.sort((p, q) => p[0] - q[0]);
      const r = Math.min(...[0.05, 0.95].map((p) => { const [bg, i] = L[Math.floor((L.length - 1) * p)]; const mix = t.c.map((v, k) => v * t.a + data[i + k] * (1 - t.a)); return ratio(lum(...mix), bg); }));
      if (t.deco) continue;
      if (r / t.need < worst.ratio / (worst.need ?? 1)) Object.assign(worst, { ratio: +r.toFixed(2), need: t.need, text: t.text });
      if (r < t.need) fails.push({ text: t.text, ratio: +r.toFixed(2), need: t.need });
    }
  }
  await page.context().close();
  return { name: d.name, width, scheme: colorScheme, checked: n, total: texts.length, worst, fails };
});
await browser.close();
rows.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(process.argv[2] ?? 'contrast.json', JSON.stringify(rows, null, 1));
const bad = rows.filter((r) => r.fails.length);
console.log(`${rows.length} pages, ${rows.reduce((s, r) => s + r.checked, 0)} of ${rows.reduce((s, r) => s + r.total, 0)} text boxes checked, ${bad.length} pages with failures`);
for (const r of bad) console.log(r.name, r.width, r.scheme, r.fails.length, JSON.stringify(r.fails.slice(0, 5)));
if (bad.length) process.exitCode = 1;
