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
const LABS = Object.keys(REAL).flatMap((page) => ['a', 'b', 'c'].map((v) => ({ page, path: `/lab/${page}/${v}/` })));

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

for (const { page: name, path } of LABS) {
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
    expect(animated.filter((p) => !['transform', 'opacity', 'strokeDashoffset'].includes(p))).toEqual([]);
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

test('lab pages stay out of search engines and the sitemap', async ({ page, request }) => {
  await page.goto(`${origin}/lab/about/a/`);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://jayshah.dev/about/');
  expect(await (await request.get(`${origin}/sitemap-0.xml`)).text()).not.toContain('/lab/');
});
