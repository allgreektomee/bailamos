import pw from '/workspace/tools/shot/node_modules/playwright-core/index.js';
const { chromium } = pw;

const base = process.env.BASE || 'https://btstango.com';
const out = process.env.OUT || '/workspace/downloads';
const browser = await chromium.launch();

const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  localStorage.setItem('bailamos-lang', 'ko');
  localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-01');
});
const page = await ctx.newPage();
await page.goto(`${base}/?v=${Date.now()}`, { waitUntil: 'networkidle' });
const close = page.locator('button', { hasText: '닫기' }).first();
if (await close.count()) await close.click().catch(() => {});
await page.waitForTimeout(800);

async function shotCourse(href, file, extraTop = 60) {
  const card = page.locator(`a[href^="${href}"]`).first();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate((n) => window.scrollBy(0, -n), extraTop);
  await page.waitForTimeout(400);
  const li = card.locator('xpath=ancestor::li[1]');
  const box = await li.boundingBox();
  const badge = await card.locator('.stair-status').first().textContent().catch(() => null);
  await page.screenshot({ path: file, clip: { x: 0, y: Math.max(0, box.y - 10), width: 390, height: Math.min(box.height + 20, 900) } });
  console.log(href, 'badge=', badge, 'box=', JSON.stringify(box));
}

await shotCourse('/classes/beginner', `${out}/soon-beginner-390.png`);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(200);
await shotCourse('/classes/ocho', `${out}/soon-ocho-390.png`);

await ctx.close();
await browser.close();
console.log('DONE');
