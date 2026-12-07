import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'ko-KR' });
const page = await ctx.newPage();
await page.goto('https://btstango.com/', { waitUntil: 'networkidle', timeout: 90000 });
await page.locator('#week').scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
const cells = page.locator('button.cal-cell');
const n = await cells.count();
for (let i = 0; i < n; i += 1) {
  const c = cells.nth(i);
  const label = (await c.getAttribute('aria-label')) || '';
  if (label.includes('30일')) {
    await c.click();
    break;
  }
}
await page.waitForTimeout(500);
console.log(await page.locator('.cal-detail').innerText());
await page.locator('.cal-detail').screenshot({ path: '/workspace/work/bailamos/tmp1207-live/pc-detail-dec30.png' });
await browser.close();
