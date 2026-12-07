import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';

const url = process.env.CAL_URL || 'http://localhost:3121/';
const out = process.env.CAL_OUT || '/workspace/work/bailamos/tmp1207-cal';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();

async function run(width, height, isMobile, tag, lang) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    locale: 'ko-KR',
    isMobile,
    hasTouch: isMobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  // 언어 바꾸기(있으면)
  if (lang && lang !== 'ko') {
    await page.evaluate((l) => window.localStorage.setItem('bailamos-lang', l), lang);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
  }
  const cal = page.locator('#week');
  await cal.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  // 12월 9일(수) 칸을 눌러 상세를 연다.
  const day = page.locator('.cal-cell button, button.cal-cell').filter({ hasText: /^9/ }).first();
  const cells = page.locator('button.cal-cell');
  const n = await cells.count();
  let clicked = false;
  for (let i = 0; i < n; i += 1) {
    const c = cells.nth(i);
    const label = (await c.getAttribute('aria-label')) || '';
    if (label.includes('9') && (label.includes('수') || label.includes('Wed'))) {
      await c.click();
      clicked = true;
      break;
    }
  }
  await page.waitForTimeout(500);

  const detailText = (await page.locator('.cal-detail').count())
    ? await page.locator('.cal-detail').innerText()
    : '(no detail)';
  const footText = await page.locator('.cal-foot').innerText();

  const foot = page.locator('.cal-foot');
  await foot.screenshot({ path: `${out}/foot-${tag}.png` });
  const calEl = page.locator('#week');
  await calEl.screenshot({ path: `${out}/cal-${tag}.png` });
  // 상세가 보이게 달력+상세를 함께
  await page.evaluate(() => {
    const el = document.querySelector('.cal-detail');
    if (el) el.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/viewport-${tag}.png` });

  // 넘침 검사: cal-foot 안 요소가 박스를 벗어나는지
  const overflow = await page.evaluate(() => {
    const box = document.querySelector('.cal-foot').getBoundingClientRect();
    const bad = [];
    document.querySelectorAll('.cal-foot *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) {
        bad.push(`${el.className}:${Math.round(r.left)}-${Math.round(r.right)} vs ${Math.round(box.left)}-${Math.round(box.right)}`);
      }
    });
    return { box: [Math.round(box.width), Math.round(box.height)], bad };
  });

  console.log(JSON.stringify({ tag, clicked, detailText, footText, overflow, errors }, null, 1));
  await ctx.close();
}

await run(1440, 900, false, 'pc', 'ko');
await run(390, 844, true, 'mobile', 'ko');
await run(1440, 900, false, 'pc-en', 'en');
await run(390, 844, true, 'mobile-en', 'en');

await browser.close();
