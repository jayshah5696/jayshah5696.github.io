// Before and after films. Each side is rendered frame by frame from the page's own clock, as in film.mjs.
//   <page>: the real page on the base branch beside the merged page: it settles, the pointer visits, the page scrolls.
//   motion: the shared parts close up, base branch beside this branch. Both sides get the same pointer.
// Usage: compare.mjs outdir [filter]. Needs ffmpeg.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { LAB, MAIN, REAL, launch, open } from './shared.mjs';
const [, , out = 'compare', filter = ''] = process.argv;
const FPS = 30, size = { width: 1440, height: 900 }, PAPER = '#fdf9f1';
const ease = (p) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
const label = (text, width) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="44"><rect width="100%" height="100%" fill="${PAPER}"/><text x="${width / 2}" y="30" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="22" fill="#2c2416">${text}</text></svg>`)).png().toBuffer();
const lab = (page) => `/lab/${page}/${page === 'projects' ? 'a' : 'd'}/`;

/** Steps one page through `seconds`, calling `at(t, page)` before each frame. Saves what `shoot(page)` returns. */
async function film(url, dir, seconds, at, shoot) {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await launch({ args: ['--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=gl-egl'] });
  const context = await browser.newContext({ viewport: size, colorScheme: 'light' });
  const page = await context.newPage();
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await page.clock.install({ time: 0 });
  await page.goto(url);
  await page.clock.pauseAt(1500);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
    // Every animation keeps its own age, so one that a hover starts late also plays from its beginning.
    window.ages = new Map(document.getAnimations().map((a) => [a, 0]));
    window.step = (ms) => {
      for (const a of document.getAnimations()) if (a.timeline === document.timeline) {
        if (!window.ages.has(a)) window.ages.set(a, 0);
        a.pause();
        const now = window.ages.get(a);
        a.currentTime = now;
        window.ages.set(a, now + ms);
        const end = a.effect.getComputedTiming().endTime;
        if (now >= end) a.finish();
      }
    };
  });
  for (let i = 0; i < FPS * seconds; i++) {
    await at(i / FPS, page);
    await page.evaluate((ms) => window.step(ms), 1000 / FPS);
    await page.clock.runFor(Math.round(1000 / FPS));
    fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, await shoot(page));
  }
  await browser.close();
}
function join(name, dirs, width) {
  const input = dirs.flatMap((d) => ['-framerate', String(FPS), '-i', `${d}/%03d.jpg`]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...input, '-filter_complex', `hstack=inputs=2,scale=${width}:-2:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p`, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', `${out}/${name}.mp4`]);
  for (const d of dirs) fs.rmSync(d, { recursive: true });
}
const sides = (name) => ['before', 'after'].map((s) => `${out}/.${name}-${s}`);

/** A pointer drawn on the page, because headless Chrome shows none. */
const cursor = (page, x, y) => page.evaluate(([x, y]) => {
  let c = document.getElementById('film-pointer');
  if (!c) {
    c = Object.assign(document.createElement('div'), { id: 'film-pointer' });
    c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:9999;pointer-events:none;background:#2c2416;border:0;clip-path:polygon(0 0,0 85%,24% 65%,42% 100%,58% 92%,41% 59%,72% 56%)';
    document.documentElement.append(c);
  }
  c.style.transform = `translate(${x}px,${y}px)`;
}, [x, y]);
const point = async (page, x, y) => { await page.mouse.move(x, y); await cursor(page, x, y); };

async function pageFilm(name) {
  const SECONDS = 10, dirs = sides(name);
  await Promise.all([[MAIN + REAL[name], 'Before (live today)'], [LAB + lab(name), 'After (merged)']].map(async ([url, text], i) => {
    const tag = await label(text, 720);
    let room;
    await film(url, dirs[i], SECONDS, async (t, page) => {
      room ??= Math.min(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 1700);
      if (t > 4.4 && t < 5.6) await point(page, 700 + 500 * ease((t - 4.4) / 1.1), 90 + 60 * ease((t - 4.4) / 1.1));
      if (t > 5.8) await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), room * ease((t - 5.8) / 3.9));
    }, async (page) => sharp(await page.screenshot({ type: 'jpeg', quality: 94 })).resize(720).extend({ top: 44, background: PAPER }).composite([{ input: tag, left: 0, top: 0 }]).jpeg({ quality: 93 }).toBuffer());
  }));
  join(`compare-${name}`, dirs, 1440);
}

const crop = (shot, b, w) => sharp(shot).extract({ left: Math.round(b.x), top: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) }).resize(w).png().toBuffer();
const boxOf = (page, selector) => page.locator(selector).first().evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });

/** The logo and the picture come from the home page. The divider comes from a post, where it is on the first screen. */
async function motionFilm() {
  const SECONDS = 14, W = 640, dirs = sides('motion');
  await Promise.all([[MAIN, 'Before: never stops'], [LAB, 'After: settles, then answers']].map(async ([origin, text], i) => {
    const tag = await label(text, W);
    let logo, line;
    // Still for 7s. Then the pointer visits the picture, the divider and the logo.
    await film(`${origin}/`, `${dirs[i]}-top`, SECONDS, async (t, page) => {
      logo ??= await boxOf(page, 'aside [role=img]');
      if (t >= 7 && t < 9) await point(page, 760 + 420 * ease((t - 7) / 1.8), 60 + 70 * ease((t - 7) / 1.8));
      if (t >= 11.3 && t < 12) await point(page, 400 + (logo.x + logo.width * 0.7 - 400) * ease((t - 11.3) / 0.6), 200 + (logo.y + logo.height * 0.8 - 200) * ease((t - 11.3) / 0.6));
    }, async (page) => {
      const shot = await page.screenshot();
      return sharp({ create: { width: W, height: 500, channels: 3, background: PAPER } }).composite([
        { input: tag, left: 0, top: 0 },
        { input: await crop(shot, { x: logo.x - 6, y: logo.y - 6, width: logo.width + 12, height: logo.height + 12 }, 250), left: (W - 250) / 2, top: 56 },
        { input: await crop(shot, { x: 320, y: 0, width: 1120, height: 300 }, 620), left: 10, top: 325 },
      ]).jpeg({ quality: 94 }).toBuffer();
    });
    fs.mkdirSync(dirs[i], { recursive: true });
    await film(origin + REAL.post, `${dirs[i]}-line`, SECONDS, async (t, page) => {
      line ??= await boxOf(page, '[data-pluck]');
      if (t >= 9.2 && t < 9.8) await point(page, line.x + 350, line.y - 40 + 100 * ease((t - 9.2) / 0.5));
    }, async (page) => crop(await page.screenshot(), { x: line.x, y: line.y - 18, width: 700, height: line.height + 36 }, 620));
    for (const f of fs.readdirSync(`${dirs[i]}-top`)) await sharp(`${dirs[i]}-top/${f}`).extend({ bottom: 70, background: PAPER })
      .composite([{ input: `${dirs[i]}-line/${f}`, left: 10, top: 500 }]).jpeg({ quality: 94 }).toFile(`${dirs[i]}/${f}`);
    for (const d of ['top', 'line']) fs.rmSync(`${dirs[i]}-${d}`, { recursive: true });
  }));
  join('compare-motion', dirs, 1280);
}
fs.mkdirSync(out, { recursive: true });
for (const name of ['motion', ...Object.keys(REAL)].filter((n) => n.match(filter))) await (name === 'motion' ? motionFilm() : pageFilm(name));
