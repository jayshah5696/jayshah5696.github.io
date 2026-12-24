// Shared by the /lab proof scripts. MAIN serves a build of the base branch, LAB serves this branch.
import { chromium } from '@playwright/test';
export const MAIN = process.env.MAIN_URL ?? 'http://localhost:4801';
export const LAB = process.env.LAB_URL ?? 'http://localhost:4802';
export const REAL = {
  home: '/',
  post: '/posts/stop-renting-your-workflow/',
  reads: '/reads/2026/08/reinforcement-learning-for-llms-a-complete-guide/',
  projects: '/projects/',
  about: '/about/',
};
export const DIRECTIONS = Object.keys(REAL).flatMap((page) => ['a', 'b', 'c', ...(page === 'projects' ? [] : ['d'])].map((v) => ({ page, v, name: `${page}/${v}`, path: `/lab/${page}/${v}/` })));

/** Opens a page with third-party requests blocked, so only the site itself is measured. */
export async function open(browser, url, options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Runs jobs a few at a time. */
export async function pool(items, size, job) {
  const queue = [...items];
  const out = [];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) out.push(await job(queue.shift())); }));
  return out;
}
export const launch = (o) => chromium.launch(o);
