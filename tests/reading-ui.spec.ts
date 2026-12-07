import { test, expect } from '@playwright/test';

const origin = 'http://localhost:4321';
const post = '/posts/how-text-watermarks-hide-in-plain-sight/';

test('home writing and mobile contents work without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    await page.goto(origin);
    await expect(page.locator('main header').first()).toHaveCSS('opacity', '1');
    const writing = page.getByRole('region', { name: 'Writing', exact: true });
    await expect(writing).toHaveCSS('opacity', '1');

    await page.goto(`${origin}${post}`);
    await page.locator('summary').filter({ hasText: 'On this page' }).press('Enter');
    const contents = page.getByRole('navigation', { name: 'Table of contents' });
    const link = contents.getByRole('link').first();
    const hash = await link.getAttribute('href');
    const title = (await link.innerText()).trim();
    await link.press('Enter');
    await expect.poll(() => new URL(page.url()).hash).toBe(hash);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await page.close();
  }
});

test('deployed sidebar and rotating title stay intact across navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(origin);
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(nav.getByRole('link')).toHaveText(['Home', 'Blog', 'Projects', 'Reads', 'About']);
  const blog = nav.getByRole('link', { name: 'Blog' });
  const diamond = blog.locator('.vav-nav-diamond');
  await blog.hover();
  await expect(blog).toHaveCSS('color', 'rgb(163, 72, 36)');
  await expect(diamond).toHaveCSS('background-color', 'rgb(163, 72, 36)');
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  await blog.focus();
  await expect(blog).toHaveCSS('outline-width', '2px');
  await expect(diamond).toHaveCSS('background-color', 'rgb(163, 72, 36)');

  await expect(page.locator('.role-slot').last()).toHaveText('my meditation practice.');
  const trace = page.locator('.home-logo-trace').first();
  await expect(trace).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(trace).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.role-slot').first()).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await blog.click();
  await expect(page.getByRole('heading', { name: 'Blog', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(page.locator('.role-rotator, .home-logo-trace')).toHaveCount(0);
});
