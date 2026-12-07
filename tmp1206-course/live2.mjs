import { chromium } from 'playwright-core';
const base = 'https://btstango.com';
const browser = await chromium.launch();
const log = (k, v) => console.log(k, JSON.stringify(v));

for (const [w, h] of [[1920, 1080], [1440, 1000]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ko-KR' });
  await ctx.addInitScript(() => {
    localStorage.setItem('bailamos-lang', 'ko');
    localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-01');
  });
  const page = await ctx.newPage();
  await page.goto(`${base}/apply?course=intermediate`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(500);
  const base1 = await page.evaluate(() => ({
    box: document.querySelector('.apply-course-box').innerText.replace(/\n/g, ' | '),
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  }));
  // 일일수강 드롭다운 회귀 확인
  await page.locator('.apply-day-box').scrollIntoViewIfNeeded();
  await page.locator('.apply-day-box').click();
  await page.waitForTimeout(400);
  const day = await page.evaluate(() => {
    const m = document.querySelector('#apply-day-menu');
    const r = m.getBoundingClientRect();
    return { open: !!m, rows: m.querySelectorAll('[role="option"]').length, w: Math.round(r.width), right: Math.round(r.right), text: m.querySelector('[role="option"]').innerText.replace(/\n/g, ' | ') };
  });
  // 과정 목록을 열면 주차가 닫히는지
  await page.locator('.apply-course-box').click();
  await page.waitForTimeout(350);
  const excl = await page.evaluate(() => ({ course: !!document.querySelector('#apply-course-menu'), day: !!document.querySelector('#apply-day-menu') }));
  // 과정 선택 후 주차 목록 다시 열어 선택
  await page.locator('#apply-course-menu [role="option"]').filter({ hasText: 'BAILAMOS TANGO 중급' }).first().click();
  await page.waitForTimeout(350);
  await page.locator('.apply-day-box').click();
  await page.waitForTimeout(300);
  await page.locator('#apply-day-menu [role="option"]').nth(1).click();
  await page.waitForTimeout(400);
  const picked = await page.evaluate(() => ({
    course: document.querySelector('.apply-course-box').innerText.replace(/\n/g, ' | '),
    day: document.querySelector('.apply-day-box').innerText.replace(/\n/g, ' | '),
    price: document.querySelector('.apply-price').innerText.replace(/\n/g, ' '),
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  }));
  log(`${w}`, { base1, day, excl, picked });
  await ctx.close();
}
await browser.close();
