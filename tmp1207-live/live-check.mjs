import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';

const url = 'https://btstango.com/';
const out = '/workspace/work/bailamos/tmp1207-live';
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync('/workspace/downloads', { recursive: true });

const browser = await chromium.launch();

async function open(width, height, isMobile, lang) {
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
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  if (lang && lang !== 'ko') {
    await page.evaluate((l) => window.localStorage.setItem('bailamos-lang', l), lang);
    await page.reload({ waitUntil: 'networkidle' });
  }
  await page.locator('#week').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  return { ctx, page, errors };
}

async function clickDay(page, monthText, day) {
  // 달력 머리의 월을 확인하고 필요하면 넘긴다.
  for (let guard = 0; guard < 8; guard += 1) {
    const head = await page.locator('.cal-month-text').innerText();
    if (head.replace(/\s/g, '').startsWith(monthText.replace(/\s/g, ''))) break;
    await page.locator('.cal-nav').last().click();
    await page.waitForTimeout(400);
  }
  const cells = page.locator('button.cal-cell');
  const n = await cells.count();
  for (let i = 0; i < n; i += 1) {
    const c = cells.nth(i);
    const label = (await c.getAttribute('aria-label')) || '';
    if (label.includes(`${day}일`) || label.includes(` ${day}`)) {
      await c.click();
      await page.waitForTimeout(500);
      return true;
    }
  }
  return false;
}

const report = {};

// ── PC 1440 ──────────────────────────────────────────────
{
  const { ctx, page, errors } = await open(1440, 900, false, 'ko');
  const month = await page.locator('.cal-month-text').innerText();
  const dec = await clickDay(page, '2026년 12월', 9);
  const detailDec = await page.locator('.cal-detail').innerText();
  const footDec = await page.locator('.cal-foot').innerText();
  await page.locator('.cal-foot').screenshot({ path: `${out}/pc-foot.png` });
  await page.locator('.cal-detail').screenshot({ path: `${out}/pc-detail-dec9.png` });
  // 달력 + 상세 + 범례까지 한 장
  await page.locator('#week').screenshot({ path: `${out}/pc-calendar.png` });
  await page.locator('#week').screenshot({ path: '/workspace/downloads/calendar-inmudang-onada.png' });
  // 페이지 전체 뷰포트
  await page.evaluate(() => document.querySelector('.cal-detail')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/pc-viewport.png` });

  // 수업(12/7 중급) 상세는 스튜디오 엘리 그대로인지
  await clickDay(page, '2026년 12월', 7);
  const detailClass = await page.locator('.cal-detail').innerText();

  // 1월 인무땅(1/13)
  await clickDay(page, '2027년 1월', 13);
  const detailJan = await page.locator('.cal-detail').innerText();

  report.pc = { month, dec, detailDec, footDec, detailClass, detailJan, errors };
  await ctx.close();
}

// ── 모바일 390 ───────────────────────────────────────────
{
  const { ctx, page, errors } = await open(390, 844, true, 'ko');
  await clickDay(page, '2026년 12월', 9);
  await page.locator('.cal-foot').screenshot({ path: `${out}/mobile-foot.png` });
  await page.locator('.cal-foot').screenshot({ path: '/workspace/downloads/calendar-inmudang-onada-mobile.png' });
  await page.evaluate(() => document.querySelector('.cal-detail')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/mobile-viewport.png` });
  await page.locator('.cal-detail').screenshot({ path: `${out}/mobile-detail-dec9.png` });
  const detail = await page.locator('.cal-detail').innerText();
  const foot = await page.locator('.cal-foot').innerText();
  const overflow = await page.evaluate(() => {
    const box = document.querySelector('.cal-foot').getBoundingClientRect();
    const bad = [];
    document.querySelectorAll('.cal-foot *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) bad.push(el.className);
    });
    return bad;
  });
  report.mobile = { detail, foot, overflow, errors };
  await ctx.close();
}

// ── 영어 PC ──────────────────────────────────────────────
{
  const { ctx, page, errors } = await open(1440, 900, false, 'en');
  await clickDay(page, 'December 2026', 9);
  await page.locator('.cal-foot').screenshot({ path: `${out}/pc-en-foot.png` });
  report.en = {
    detail: await page.locator('.cal-detail').innerText(),
    foot: await page.locator('.cal-foot').innerText(),
    errors,
  };
  await ctx.close();
}

console.log(JSON.stringify(report, null, 1));
await browser.close();
