import { test, expect } from '@playwright/test';

// Run against a build that includes /lab: LAB_URL=http://localhost:4321 pnpm exec playwright test tests/lab.spec.ts
const origin = process.env.LAB_URL ?? 'http://localhost:4321';
const REAL: Record<string, string> = {
  home: '/',
  post: '/posts/stop-renting-your-workflow/',
  reads: '/reads/2026/08/reinforcement-learning-for-llms-a-complete-guide/',
  projects: '/projects/',
  about: '/about/',
};
// `d` is the merged version. Projects has none: its `a` was picked as it is.
const versions = (page: string) => (page === 'projects' ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']);
const LABS = Object.keys(REAL).flatMap((page) => versions(page).map((v) => ({ page, v, path: `/lab/${page}/${v}/` })));

test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
});

// Every word a reader can see, sorted. Decoration, list numbers and the comments embed are not copy.
const words = () => {
  const main = document.querySelector('main')!.cloneNode(true) as HTMLElement;
  main.querySelectorAll('[aria-hidden=true]:not(.about-slot), script, style, svg, #giscus-container, .copy-code-btn, astro-island').forEach((e) => e.remove());
  main.querySelectorAll('h2').forEach((e) => e.textContent === 'Comments' && e.remove());
  main.querySelectorAll('*').forEach((e) => { e.before(' '); e.append(' '); });
  return main.textContent!.split(/\s+/).filter((w) => w && !/^\d\d$|^[∞·]$/.test(w));
};
const count = (list: string[]) => list.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map<string, number>());

for (const { page: name, v, path } of LABS) {
  test(`${path} keeps the copy of the real page`, async ({ page }) => {
    await page.goto(origin + REAL[name]);
    const real = count(await page.evaluate(words));
    await page.goto(origin + path);
    const lab = count(await page.evaluate(words));
    const missing = [...real].filter(([w]) => !lab.has(w)).map(([w]) => w);
    const added = [...lab].filter(([w]) => !real.has(w)).map(([w]) => w);
    expect({ missing, added }).toEqual({ missing: [], added: [] });
  });

  test(`${path} animates only transform, opacity and stroke-dashoffset`, async ({ page }) => {
    await page.goto(origin + path);
    const animated = await page.evaluate(() => {
      const main = document.querySelector('main')!;
      const props = main.getAnimations({ subtree: true }).flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap(Object.keys));
      const transitions = [...main.querySelectorAll('*')].filter((e) => !e.closest('.copy-code-btn, [data-pagefind-ignore], .prose')).flatMap((e) => {
        const s = getComputedStyle(e);
        return s.transitionDuration.split(',').some((d) => parseFloat(d) > 0) ? s.transitionProperty.split(', ') : [];
      });
      return [...new Set([...props, ...transitions])].filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p));
    });
    expect(animated.length).toBeGreaterThan(0);
    // The merged post keeps the reading thread and colour changes of the real page's contents list.
    const kept = v === 'd' && name === 'post' ? ['clip-path', 'box-shadow', 'color', 'background-color', 'border-color', 'text-decoration-color', 'outline-color', 'fill', 'stroke', '--tw-gradient-from', '--tw-gradient-via', '--tw-gradient-to'] : [];
    expect(animated.filter((p) => !['transform', 'opacity', 'strokeDashoffset', ...kept].includes(p))).toEqual([]);
  });

  test(`${path} is complete with reduced motion and with JavaScript off`, async ({ browser }) => {
    for (const options of [{ reducedMotion: 'reduce' as const }, { javaScriptEnabled: false }]) {
      const context = await browser.newContext({ ...options, viewport: { width: 320, height: 800 } });
      const page = await context.newPage();
      await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
      await page.goto(origin + path);
      await expect(page.locator('main h1')).toBeVisible();
      if (options.javaScriptEnabled !== false) {
        const state = await page.evaluate(() => ({
          moving: document.querySelector('main')!.getAnimations({ subtree: true }).length,
          undrawn: [...document.querySelectorAll('main path')].filter((p) => parseFloat(getComputedStyle(p).strokeDashoffset) !== 0).length,
          hidden: [...document.querySelectorAll('main :is(h1, h2, h3, p, li)')].filter((e) => getComputedStyle(e).opacity !== '1').length,
          overflow: document.documentElement.scrollWidth - innerWidth,
        }));
        expect(state).toEqual({ moving: 0, undrawn: 0, hidden: 0, overflow: 0 });
      } else {
        // The signature runs in CSS, so it plays without scripts and leaves everything visible.
        await page.waitForTimeout(3500);
        await expect(page.locator('main h1')).toHaveCSS('opacity', '1');
        const text = (await page.locator('main').innerText()).length;
        expect(text).toBeGreaterThan(300);
      }
      await context.close();
    }
  });
}

test('the merged pages keep the small living details of the real pages', async ({ page }) => {
  // About: the four selves take turns, one at a time.
  await page.goto(`${origin}/lab/about/d/`);
  const showing = () => page.evaluate(() => [...document.querySelectorAll('.words')].filter((e) => getComputedStyle(e).opacity === '1').map((e) => e.textContent));
  await page.waitForTimeout(1500);
  expect(await showing()).toEqual(['an ML engineer.']);
  await expect.poll(showing, { timeout: 5000 }).toEqual(['a tool builder.']);

  // The stroke and the window that uncovers it pause together. Otherwise the stroke lands under the wrong word.
  await page.reload();
  await page.waitForFunction(() => Number(document.querySelector('.words')!.getAnimations()[0]?.currentTime) > 3500);
  await page.locator('.say').hover();
  await page.waitForTimeout(600);
  const drift = await page.locator('.self').evaluateAll((all) => all.map((e) => {
    const x = (q: string) => new DOMMatrix(getComputedStyle(e.querySelector(q)!).transform).e;
    return Math.abs(x('.stroke') + x('.ink'));
  }));
  expect(Math.max(...drift)).toBeLessThan(2);
  await page.mouse.move(0, 0);

  // Home: the lamp behind the jali follows the pointer, and the lead image grows a little on hover.
  await page.goto(`${origin}/lab/home/d/`);
  const jali = page.locator('.jali').first();
  await jali.scrollIntoViewIfNeeded();
  const before = await jali.evaluate((e) => e.style.getPropertyValue('--x'));
  await page.locator('.works li').last().hover({ position: { x: 60, y: 60 } });
  await expect.poll(() => jali.evaluate((e) => e.style.getPropertyValue('--x'))).not.toBe(before);
  await page.locator('.plate').hover();
  await expect(page.locator('.plate img')).toHaveCSS('transform', 'matrix(1.02, 0, 0, 1.02, 0, 0)');

  // Post: the thread marks the section being read.
  await page.goto(`${origin}/lab/post/d/`);
  await page.locator('main h2').nth(2).evaluate((e) => e.scrollIntoView());
  await expect(page.locator('.codex-thread li.is-read')).toHaveCount(3);
});

// These three are shared parts, so the real pages are tested as well as the merged ones.
for (const path of ['/', '/lab/home/d/']) test(`${path}: the logo, the divider and the living print come to rest, and wake for the pointer`, async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { draws: number };
    w.draws = 0;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...a) { w.draws++; return draw.apply(this, a); };
  });
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  await page.goto(origin + path);
  await expect.poll(draws, { message: `${path} moves at first` }).toBeGreaterThan(5);
  await page.waitForTimeout(6500);
  const rested = await draws();
  await page.waitForTimeout(700);
  expect(await draws(), `${path} rests`).toBe(rested);
  const loops = () => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity)
    .map((a) => ((a.effect as KeyframeEffect).target as Element).getAttribute('class')).filter((c) => !c?.includes('portrait-halo'));
  expect(await page.evaluate(loops), path).toEqual([]);

  const print = (await page.locator('.living-print').boundingBox())!;
  await page.mouse.move(print.x + print.width - 200, print.y + 40);
  await page.mouse.move(print.x + print.width - 100, print.y + 80, { steps: 4 });
  await expect.poll(draws, { message: `${path} wakes` }).toBeGreaterThan(rested + 5);

  const orbit = page.locator('aside .kolam-orbit-spin');
  await expect(orbit).toHaveCSS('transform', 'none');
  await page.locator('aside a:has(.kolam-orbit-spin)').hover();
  await expect(orbit).toHaveCSS('transform', /^matrix\(-1, /);
});

test('merged home shows work no later than today, and a whole row is the link', async ({ page }) => {
  for (const width of [1440, 820, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const top = async (path: string) => {
      await page.goto(origin + path);
      return page.locator('main h3').first().evaluate((e) => e.getBoundingClientRect().top + scrollY);
    };
    expect(await top('/lab/home/d/')).toBeLessThanOrEqual(await top('/'));
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${origin}/lab/home/d/`);
  await page.locator('.pair li').first().scrollIntoViewIfNeeded();
  const box = (await page.locator('.pair li .mono').first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/posts\//);
  await page.goto(`${origin}/lab/home/d/`);
  const arch = page.locator('.works .jali').first();
  await arch.scrollIntoViewIfNeeded();
  const a = (await arch.boundingBox())!;
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('target'), [a.x + a.width / 2, a.y + a.height / 2])).toBe('_blank');
});

test('a project loop lights up under the pointer and is one link', async ({ page }) => {
  for (const width of [1440, 900, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${origin}/lab/projects/a/`);
    const cell = page.locator('.loops li').nth(4);
    await cell.scrollIntoViewIfNeeded();
    const b = (await cell.boundingBox())!;
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.12);
    const seen = await page.evaluate(() => {
      const lit = [...document.querySelectorAll('.lit')].find((e) => getComputedStyle(e).display !== 'none')!, a = document.querySelectorAll('.loops li')[4].getBoundingClientRect(), s = lit.getBoundingClientRect();
      const [t, r = t, d = t, l = r] = getComputedStyle(lit).clipPath.match(/[\d.]+(?=%)/g)!.map((v) => +v / 100);
      return { on: getComputedStyle(lit).opacity, off: Math.max(Math.abs(s.top + t * s.height - a.top), Math.abs(s.bottom - d * s.height - a.bottom), Math.abs(s.left + l * s.width - a.left), Math.abs(s.right - r * s.width - a.right)) };
    });
    expect(seen.on).toBe('1');
    expect(seen.off).toBeLessThan(4);
  }
});

test('focus stays visible on the dyed read header', async ({ page }) => {
  await page.goto(`${origin}/lab/reads/d/`);
  await page.locator('main .back').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('main a.domain')).toHaveCSS('outline-color', 'rgb(253, 249, 241)');
});

test('lab pages stay out of search engines and the sitemap', async ({ page, request }) => {
  await page.goto(`${origin}/lab/about/a/`);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://jayshah.dev/about/');
  expect(await (await request.get(`${origin}/sitemap-0.xml`)).text()).not.toContain('/lab/');
});
