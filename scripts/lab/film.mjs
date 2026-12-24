// A 5-second film of each direction, and of each real page as `<page>/today`. Frames are rendered one by one from the page's own animation clock,
// so a slow computer cannot drop any. That makes the films good for judging taste and useless for judging speed: see perf.mjs.
// Usage: film.mjs outdir [filter]. Needs ffmpeg.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LAB, REAL, DIRECTIONS, launch, open } from './shared.mjs';
const [, , out = 'films', filter = ''] = process.argv;
const FPS = 30, LENGTH = 5, size = { width: 1440, height: 900 };
// Where the signature follows the scroll, start scrolling at once. Elsewhere let it finish first.
const BY_SCROLL = ['post/a', 'post/d', 'projects/b', 'projects/c', 'about/a'];
const DISTANCE = { 'post/a': 2600, 'post/d': 2600, 'about/a': 1500 };
fs.mkdirSync(out, { recursive: true });
const browser = await launch({ args: ['--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=gl-egl'] });
const targets = [...DIRECTIONS, ...Object.entries(REAL).map(([p, path]) => ({ name: `${p}/today`, path }))];
for (const { name, path } of targets.filter((d) => d.name.match(filter))) {
  const id = name.replace('/', '-'), frames = `${out}/.${id}`;
  fs.mkdirSync(frames, { recursive: true });
  const page = await open(browser, LAB + path, { viewport: size, colorScheme: 'light' });
  await page.waitForTimeout(700); // the living print loads and starts
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 1000);
  await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  const from = name === 'about/d' ? 4.4 : BY_SCROLL.includes(name) ? 0.4 : 2.7;
  const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const distance = Math.min(room, DISTANCE[name] ?? 1100);
  for (let i = 0; i < FPS * LENGTH; i++) {
    const t = i / FPS, p = Math.max(0, Math.min(1, (t - from) / (LENGTH - 0.3 - from)));
    await page.evaluate(([ms, y]) => {
      scrollTo({ top: y, behavior: 'instant' });
      for (const a of document.getAnimations()) if (a.timeline === document.timeline) { a.pause(); a.currentTime = ms; }
    }, [t * 1000, distance * p * p * (3 - 2 * p)]);
    await page.clock.runFor(Math.round(1000 / FPS)); // scripts (the living print) move on by one frame
    await page.screenshot({ path: `${frames}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}/%03d.jpg`, '-vf', 'scale=1080:-2:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', `${out}/${id}.mp4`]);
  fs.rmSync(frames, { recursive: true });
  await page.context().close();
}
await browser.close();
