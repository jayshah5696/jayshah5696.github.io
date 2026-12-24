// Layout shift, long tasks and frames for each direction and for the real page it studies, on a 4x CPU throttle.
// One page at a time: load, watch the signature for 3s, then scroll the page with the wheel for 3s.
// `lost` comes from the compositor's own frame reports in a Chrome trace, so slow raster counts too.
// Usage: perf.mjs out.json [runs] [filter]. WIDTHS=390 or WIDTHS=1440 measures one width.
// FAULT=1 is the negative control: it blocks the main thread and pushes the page down, and every row must fail.
import fs from 'node:fs';
import { LAB, MAIN, REAL, DIRECTIONS, launch, open } from './shared.mjs';
const [, , out = 'perf.json', runs = '3', filter = ''] = process.argv;
const targets = [...Object.entries(REAL).map(([p, path]) => ({ name: `${p}/real`, url: MAIN + path })), ...DIRECTIONS.map((d) => ({ name: d.name, url: LAB + d.path }))].filter((t) => t.name.match(filter));
// Set before the results were read. CLS and scrolling are far stricter than Core Web Vitals ask for.
const LIMITS = { cls: 0.01, loadLong: 200, scrollLong: 0, lost: 0.01, scrollP95: 17.5 };
// The header prints on the real pages use WebGL. Without the last two flags headless Chrome on Linux emulates the graphics card
// on the CPU, and those pages look far slower than they are.
const browser = await launch({ headless: !process.env.HEADED, args: ['--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=gl-egl'] });
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const pct = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0;

async function measure(url, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const m = (window.__m = { cls: 0, tasks: [], frames: [], shifts: [] });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { m.cls += e.value; m.shifts.push([e.value, ...e.sources.map((s) => s.node?.className || s.node?.nodeName)]); } })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => m.tasks.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true });
    let last; const tick = (t) => { if (last) m.frames.push([t, t - last]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  if (process.env.FAULT) await page.addInitScript(() => {
    setInterval(() => { const t = performance.now(); while (performance.now() - t < 80); }, 300);
    setTimeout(() => { document.querySelector('main').style.paddingTop = '200px'; }, 1500);
  });
  await browser.startTracing(page, { categories: ['cc', 'benchmark', 'disabled-by-default-devtools.timeline.frame'] });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  const from = await page.evaluate(() => performance.now());
  await page.mouse.move(viewport.width * 0.6, viewport.height / 2);
  const end = Date.now() + 3000;
  while (Date.now() < end) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); }
  const m = await page.evaluate(() => window.__m);
  const settled = 1000; // frames after the page has loaded, while the signature is drawing
  const trace = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
  const states = trace.filter((e) => e.name === 'PipelineReporter' && e.ph === 'b').map((e) => e.args?.chrome_frame_reporter ?? e.args?.frame_reporter).filter(Boolean);
  const shown = states.filter((s) => /PRESENTED/.test(s.state)).length;
  const lost = states.filter((s) => s.state === 'STATE_DROPPED' && s.affects_smoothness).length;
  await context.close();
  const play = m.frames.filter(([t]) => t > settled && t < from).map((f) => f[1]), scroll = m.frames.filter(([t]) => t > from + 100).map((f) => f[1]);
  return {
    lost: lost / (shown + lost || 1), presented: shown,
    cls: m.cls, shifts: m.shifts,
    loadLong: m.tasks.filter(([t]) => t < from).reduce((s, [, d]) => s + d - 50, 0),
    scrollLong: m.tasks.filter(([t]) => t > from).length,
    playP95: pct(play, 0.95), scrollP95: pct(scroll, 0.95),
    playDrop: play.filter((d) => d > 25).length / (play.length || 1), scrollDrop: scroll.filter((d) => d > 25).length / (scroll.length || 1),
    fps: 1000 / (scroll.reduce((a, b) => a + b, 0) / scroll.length),
  };
}
const rows = [];
for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }].filter((v) => (process.env.WIDTHS ?? '1440,390').includes(v.width))) for (const t of targets) {
  const r = []; for (let i = 0; i < +runs; i++) r.push(await measure(t.url, viewport));
  const row = { name: t.name, width: viewport.width };
  for (const k of ['loadLong', 'scrollLong', 'playP95', 'scrollP95', 'playDrop', 'scrollDrop', 'fps', 'lost', 'presented']) row[k] = +median(r.map((x) => x[k])).toFixed(3);
  row.cls = +Math.max(...r.map((x) => x.cls)).toFixed(4); // the worst run, not the median
  row.shifts = r.sort((a, b) => b.cls - a.cls)[0].shifts.slice(0, 3);
  row.fails = Object.keys(LIMITS).filter((k) => row[k] > LIMITS[k]);
  rows.push(row); console.log(row.fails.length ? 'FAIL' : 'pass', row.width, row.name.padEnd(11), `cls ${row.cls}`, `tbt ${row.loadLong}`, `scrollLong ${row.scrollLong}`, `p95 ${row.playP95}/${row.scrollP95}`, `drop ${row.playDrop}/${row.scrollDrop}`, `lost ${row.lost} of ${row.presented}`);
}
await browser.close();
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
