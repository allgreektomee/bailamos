import { chromium } from 'playwright-core';

const base = process.env.BASE || 'https://btstango.com';
const out = process.env.OUT;
const browser = await chromium.launch();

async function shot(width, height, mobile, file) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(() => {
    localStorage.setItem('bailamos-lang', 'ko');
    localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-01');
  });
  const page = await ctx.newPage();
  await page.goto(`${base}/apply`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(600);
  const box = page.locator('.apply-course-box');
  await box.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -140));
  await page.waitForTimeout(300);
  await box.click();
  await page.waitForTimeout(500);
  const label = page.locator('.apply-field').first();
  const labelBox = await label.boundingBox();
  const menuBox = await page.locator('#apply-course-menu').boundingBox();
  const clip = {
    x: Math.max(0, Math.min(labelBox.x, menuBox.x) - 18),
    y: Math.max(0, labelBox.y - 18),
  };
  clip.width = Math.min(Math.max(labelBox.width, menuBox.width) + 36, width - clip.x);
  clip.height = Math.min(menuBox.y + menuBox.height - clip.y + 18, height - clip.y);
  const data = await page.evaluate(() => {
    const m = document.querySelector('#apply-course-menu');
    const r = m.getBoundingClientRect();
    return { menuW: Math.round(r.width), menuH: Math.round(r.height), rows: m.querySelectorAll('[role="option"]').length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  await page.screenshot({ path: file, clip });
  console.log(width, JSON.stringify({ clip, data }));
  await ctx.close();
}

await shot(1440, 1000, false, `${out}/live-1440.png`);
await shot(390, 844, true, `${out}/live-390.png`);
await browser.close();
console.log('DONE');
