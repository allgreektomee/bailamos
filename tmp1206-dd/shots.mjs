import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3111';
const out = '/workspace/work/bailamos/tmp1206-dd';
const browser = await chromium.launch();

async function shot(width, lang, path, name, cropRow = true) {
  const ctx = await browser.newContext({ viewport: { width, height: 1400 }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: width < 600, hasTouch: width < 600 });
  await ctx.addInitScript((l) => {
    window.localStorage.setItem('bailamos-lang', l);
    window.localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-06');
  }, lang);
  const page = await ctx.newPage();
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(400);
  const file = `${out}/${name}-${width}-${lang}.png`;
  if (cropRow) {
    const row = page.locator('.next-preview-row').first();
    if (await row.count()) {
      await row.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const box = await row.boundingBox();
      const card = await page.locator('.detail .card').first().boundingBox();
      await page.screenshot({ path: file, clip: { x: card.x - 4, y: Math.max(0, box.y - 16), width: card.width + 8, height: box.height + 34 } });
    } else {
      await page.screenshot({ path: file });
    }
  } else {
    await page.screenshot({ path: file, fullPage: false });
  }
  await ctx.close();
  console.log(file);
}

const jobs = [
  [1440, 'ko', '/classes/intermediate', 'row-intermediate'],
  [390, 'ko', '/classes/intermediate', 'row-intermediate'],
  [390, 'ja', '/classes/intermediate', 'row-intermediate'],
  [390, 'es', '/classes/intermediate', 'row-intermediate'],
  [1440, 'ko', '/classes/advanced', 'row-advanced'],
  [390, 'ko', '/classes/advanced', 'row-advanced'],
  [1440, 'ko', '/classes/vals', 'row-vals'],
  [390, 'ko', '/classes/vals', 'row-vals'],
  [1440, 'ko', '/classes/intensive', 'row-intensive'],
  [390, 'ko', '/classes/competition', 'row-competition'],
  [390, 'ko', '/classes/practica', 'row-practica'],
];
for (const j of jobs) await shot(...j);
await browser.close();
