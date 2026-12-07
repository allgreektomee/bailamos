import { chromium } from 'playwright-core';

const base = process.env.BASE || 'http://localhost:3100';
const browser = await chromium.launch();
const log = (k, v) => console.log(k, JSON.stringify(v));

const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'ko-KR' });
await ctx.addInitScript(() => localStorage.setItem('bailamos-lang', 'ko'));
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

// 과정 미선택 + 나머지 필수 항목을 채운 뒤 제출 → JS 필수 검증
await page.goto(`${base}/apply`, { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
await page.locator('.apply-choice', { hasText: '리더' }).first().click();
await page.locator('input[name="name"]').fill('테스트');
await page.locator('input[name="phone"]').fill('01000000000');
await page.locator('input[name="depositor"]').fill('테스트');
await page.locator('input[name="source"][value="지인 추천"]').check({ force: true });
await page.locator('button[type="submit"]').click();
await page.waitForTimeout(500);
log('emptyCourseSubmit', await page.evaluate(() => ({ error: document.querySelector('.apply-error')?.innerText, stillForm: !!document.querySelector('.apply-form'), courseMenu: !!document.querySelector('#apply-course-menu') })));

// 정상 제출 값 확인 (API 가로채기)
let posted = null;
await page.route('**/api/apply', async (route) => {
  posted = route.request().postDataJSON();
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
});
await page.locator('.apply-course-box').click();
await page.waitForTimeout(250);
await page.locator('#apply-course-menu [role="option"]').filter({ hasText: 'BAILAMOS TANGO 중급' }).first().click();
await page.waitForTimeout(350);
log('afterPickFocus', await page.evaluate(() => ({ focus: document.activeElement?.className, box: document.querySelector('.apply-course-box').innerText.replace(/\n/g, ' | ') })));
await page.locator('input[name="role"][value="리더"]').check({ force: true });
await page.locator('.apply-day-box').click();
await page.waitForTimeout(250);
await page.locator('#apply-day-menu [role="option"]').first().click();
await page.waitForTimeout(300);
await page.locator('button[type="submit"]').click();
await page.waitForTimeout(1500);
log('posted', posted);
log('sent', await page.evaluate(() => ({ done: document.querySelector('.apply-sent')?.innerText, h1: document.querySelector('h1')?.innerText })));
log('consoleErrors', errors);
await browser.close();
