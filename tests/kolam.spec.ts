import { test, expect } from '@playwright/test';

const port = process.env.PORT || '4321';

test.describe('Kolam Divider Component', () => {
  test('draws two still strands that move only when plucked', async ({ page }) => {
    await page.goto(`http://localhost:${port}/`);

    const terraStrand = page.locator('.wave-terra-strand').first();
    const goldStrand = page.locator('.wave-gold-strand').first();

    await expect(terraStrand).toBeVisible();
    await expect(goldStrand).toBeVisible();

    expect(await terraStrand.evaluate((el) => el.getAnimations().length)).toBe(0);

    const at = await terraStrand.getAttribute('d');
    const box = (await terraStrand.boundingBox())!;
    await terraStrand.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const y = await terraStrand.evaluate((el) => { const b = el.getBoundingClientRect(); return b.y + b.height / 2; });
    await page.mouse.move(box.x + box.width / 2, y - 60);
    await page.mouse.move(box.x + box.width / 2, y + 60, { steps: 6 });
    await expect.poll(() => terraStrand.getAttribute('d')).not.toBe(at);
    await expect.poll(() => terraStrand.getAttribute('d'), { timeout: 5000 }).toBe(at);
  });
});
