import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';

const out = '/workspace/downloads';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function grab(width, height, isMobile, file) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    locale: 'ko-KR',
    isMobile,
    hasTouch: isMobile,
  });
  const page = await ctx.newPage();
  await page.goto('https://btstango.com/', { waitUntil: 'networkidle', timeout: 90000 });
  // 붙어 따라오는 메뉴가 달력 위를 덮지 않게 캡처 동안만 감춘다.
  await page.addStyleTag({ content: 'header.topbar { display: none !important; }' });
  await page.locator('#week').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const cells = page.locator('button.cal-cell');
  const n = await cells.count();
  for (let i = 0; i < n; i += 1) {
    const c = cells.nth(i);
    const label = (await c.getAttribute('aria-label')) || '';
    if (label.includes('9일')) {
      await c.click();
      break;
    }
  }
  await page.waitForTimeout(600);
  await page.locator('#week').screenshot({ path: file });
  await ctx.close();
}

await grab(1440, 1000, false, `${out}/calendar-inmudang-onada.png`);
await grab(390, 900, true, `${out}/calendar-inmudang-onada-mobile.png`);
await browser.close();
console.log('done');
