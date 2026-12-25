import { test, expect } from '@playwright/test';

// The art-directed pages: home, about, projects, a post and a read. Run against a build, like the other specs.
const origin = `http://localhost:${process.env.PORT || '4321'}`;
const POST = '/posts/stop-renting-your-workflow/', READ = '/reads/2026/08/reinforcement-learning-for-llms-a-complete-guide/';
const PAGES = ['/', '/about/', '/projects/', POST, READ];

test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
});

for (const path of PAGES) {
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
    // The reading thread in a post also moves a clip path and changes colour.
    const kept = path === POST ? ['clip-path', 'box-shadow', 'color', 'background-color', 'border-color', 'text-decoration-color', 'outline-color', 'fill', 'stroke', '--tw-gradient-from', '--tw-gradient-via', '--tw-gradient-to'] : [];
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

test('hover lamp, photo zoom and reading thread work', async ({ page }) => {
  // Home: the lamp behind the jali follows the pointer, and the lead image grows a little on hover.
  await page.goto(`${origin}/`);
  const jali = page.locator('.jali').first();
  await jali.scrollIntoViewIfNeeded();
  const before = await jali.evaluate((e) => e.style.getPropertyValue('--x'));
  await page.locator('.works li').last().hover({ position: { x: 60, y: 60 } });
  await expect.poll(() => jali.evaluate((e) => e.style.getPropertyValue('--x'))).not.toBe(before);
  await page.locator('.plate').hover();
  await expect(page.locator('.plate img')).toHaveCSS('transform', 'matrix(1.02, 0, 0, 1.02, 0, 0)');

  // Post: the thread marks the section being read.
  await page.goto(`${origin}${POST}`);
  await page.locator('main h2').nth(2).evaluate((e) => e.scrollIntoView());
  await expect(page.locator('.codex-thread li.is-read')).toHaveCount(3);
});

test('the logo, the divider and the living print come to rest, and wake for the pointer', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { draws: number };
    w.draws = 0;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...a) { w.draws++; return draw.apply(this, a); };
  });
  const draws = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  await page.goto(origin);
  await expect.poll(draws, { message: 'moves at first' }).toBeGreaterThan(5);
  await page.waitForTimeout(6500);
  const rested = await draws();
  await page.waitForTimeout(700);
  expect(await draws(), 'rests').toBe(rested);
  const loops = () => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity)
    .map((a) => ((a.effect as KeyframeEffect).target as Element).getAttribute('class'));
  expect(await page.evaluate(loops)).toEqual([]);

  const print = (await page.locator('.living-print').boundingBox())!;
  await page.mouse.move(print.x + print.width - 200, print.y + 40);
  await page.mouse.move(print.x + print.width - 100, print.y + 80, { steps: 4 });
  await expect.poll(draws, { message: 'wakes' }).toBeGreaterThan(rested + 5);

  const orbit = page.locator('aside .kolam-orbit-spin');
  await expect(orbit).toHaveCSS('transform', 'none');
  await page.locator('aside a:has(.kolam-orbit-spin)').hover();
  await expect(orbit).toHaveCSS('transform', /^matrix\(-1, /);
});

test('home: a whole row and a whole arch are the link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${origin}/`);
  await page.locator('.pair li').first().scrollIntoViewIfNeeded();
  const box = (await page.locator('.pair li .mono').first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/posts\//);
  await page.goto(`${origin}/`);
  const arch = page.locator('.works .jali').first();
  await arch.scrollIntoViewIfNeeded();
  const a = (await arch.boundingBox())!;
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('target'), [a.x + a.width / 2, a.y + a.height / 2])).toBe('_blank');
});

test('a project loop lights up under the pointer and is one link', async ({ page }) => {
  for (const width of [1440, 900, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${origin}/projects/`);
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
  await page.goto(`${origin}${READ}`);
  await page.locator('main .back').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('main a.domain')).toHaveCSS('outline-color', 'rgb(253, 249, 241)');
});

test('about: the four lines play once, then the first one stays', async ({ page }) => {
  await page.goto(`${origin}/about/`);
  const at = (ms: number) => page.evaluate((ms) => {
    for (const a of document.querySelector('.say')!.getAnimations({ subtree: true })) { a.pause(); a.currentTime = ms; }
    const x = (e: Element) => new DOMMatrix(getComputedStyle(e).transform).e;
    return {
      words: [...document.querySelectorAll('.words')].filter((e) => getComputedStyle(e).opacity === '1').map((e) => e.textContent),
      // The stroke and the window that uncovers it move together. Otherwise the stroke lands under the wrong word.
      drift: Math.max(...[...document.querySelectorAll('.self')].map((e) => Math.abs(x(e.querySelector('.stroke')!) + x(e.querySelector('.ink')!)))),
    };
  }, ms);
  const lines = ['an ML engineer.', 'a tool builder.', 'a tea drinker, never coffee.', 'a quiet meditator.'];
  for (const [i, line] of [...lines, lines[0]].entries()) {
    const seen = await at(i * 3000 + 1500);
    expect(seen.words).toEqual([line]);
    expect(seen.drift).toBeLessThan(1);
    expect((await at(i * 3000 + 700)).drift).toBeLessThan(1);
  }
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState !== 'finished').length)).toBe(0);
  expect((await page.evaluate(() => [...document.querySelectorAll('.words')].filter((e) => getComputedStyle(e).opacity === '1').map((e) => e.textContent)))).toEqual([lines[0]]);
});

test('projects: the line stays drawn when the layout changes and on paper', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await page.goto(`${origin}/projects/`);
  const undrawn = () => page.locator('.loops .kolam:not(.lit)').evaluateAll((all) =>
    all.filter((k) => getComputedStyle(k).display !== 'none').map((k) => parseFloat(getComputedStyle(k.querySelector('.kolam-strand')!).strokeDashoffset)));
  await expect.poll(undrawn, { timeout: 6000 }).toEqual([0]);
  for (const width of [1000, 500, 1300]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await undrawn()).toEqual([0]);
  }
  await page.reload();
  await page.emulateMedia({ media: 'print' });
  expect(await undrawn()).toEqual([0]);
});
