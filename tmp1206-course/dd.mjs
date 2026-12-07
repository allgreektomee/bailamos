import { chromium } from 'playwright-core';

const base = process.env.BASE || 'http://localhost:3100';
const out = process.env.OUT || '/tmp/shots';
const tag = process.env.TAG || 'local';
const browser = await chromium.launch();
const log = (k, v) => console.log(k, JSON.stringify(v));

async function open(viewport, mobile, lang = 'ko') {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript((l) => localStorage.setItem('bailamos-lang', l), lang);
  const page = await ctx.newPage();
  await page.goto(`${base}/apply`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: /닫기|Close|Close/ }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(400);
  return { ctx, page };
}

const state = (page) => page.evaluate(() => ({
  course: !!document.querySelector('#apply-course-menu'),
  day: !!document.querySelector('#apply-day-menu'),
  expandedCourse: document.querySelector('.apply-course-box')?.getAttribute('aria-expanded'),
  expandedDay: document.querySelector('.apply-day-box')?.getAttribute('aria-expanded'),
  sw: document.documentElement.scrollWidth,
  cw: document.documentElement.clientWidth,
}));

for (const [w, h, mobile] of [[1440, 1000, false], [1920, 1080, false], [390, 900, true]]) {
  const { ctx, page } = await open({ width: w, height: h }, mobile);
  const btn = page.locator('.apply-course-box');
  await btn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);

  const field = page.locator('.apply-field').first();
  await field.screenshot({ path: `${out}/${tag}-${w}-closed.png` });
  const closed = await page.evaluate(() => {
    const b = document.querySelector('.apply-course-box');
    const r = b.getBoundingClientRect();
    const v = b.querySelector('.apply-course-view');
    return { w: Math.round(r.width), h: Math.round(r.height), text: v.innerText, size: getComputedStyle(v).fontSize, color: getComputedStyle(v).color };
  });
  log(`${w}-closed`, closed);

  await btn.click();
  await page.waitForTimeout(300);

  const dims = await page.evaluate(() => {
    const m = document.querySelector('#apply-course-menu');
    const rect = m.getBoundingClientRect();
    const first = m.querySelector('[role="option"]');
    const giroRow = [...m.querySelectorAll('[role="option"]')].find((el) => el.innerText.includes('히로'));
    const cs = (el) => { const s = getComputedStyle(el); return { size: s.fontSize, weight: s.fontWeight, color: s.color, display: s.display }; };
    return {
      menu: { x: Math.round(rect.x), top: Math.round(rect.top), w: Math.round(rect.width), h: Math.round(rect.height), sw: m.scrollWidth, sh: m.scrollHeight, overflowY: getComputedStyle(m).overflowY, bg: getComputedStyle(m).backgroundColor },
      rows: m.querySelectorAll('[role="option"]').length,
      firstRow: first.innerText.replace(/\n/g, ' | '),
      brand: cs(first.querySelector('.apply-course-brand')),
      key: cs(first.querySelector('.apply-course-key')),
      giroText: giroRow?.innerText.replace(/\n/g, ' | '),
      giroBrand: cs(giroRow.querySelector('.apply-course-brand')),
      giroKey: cs(giroRow.querySelector('.apply-course-key')),
      giroTopic: giroRow.querySelector('.apply-course-topic') ? cs(giroRow.querySelector('.apply-course-topic')) : null,
      rowHeights: [...m.querySelectorAll('[role="option"]')].map((el) => Math.round(el.getBoundingClientRect().height)),
      overflowRows: [...m.querySelectorAll('[role="option"]')].filter((el) => el.scrollWidth > el.clientWidth + 1).length,
    };
  });
  log(`${w}-open`, dims);
  log(`${w}-stateOpen`, await state(page));

  // 필드 + 펼친 목록 캡처
  const box = await btn.boundingBox();
  const menuBox = await page.locator('#apply-course-menu').boundingBox();
  const clipX = Math.max(0, Math.min(box.x, menuBox.x) - 16);
  const clipY = Math.max(0, box.y - 16);
  await page.screenshot({
    path: `${out}/${tag}-${w}-open.png`,
    clip: { x: clipX, y: clipY, width: Math.min(menuBox.width + 60, w - clipX), height: Math.min(menuBox.y + menuBox.height - clipY + 16, h - clipY) },
  });

  // 중상급 특강(히로 콤비네이션) 선택 → 박스 표시 확인
  await page.locator('#apply-course-menu [role="option"]').filter({ hasText: '히로 콤비네이션' }).first().click();
  await page.waitForTimeout(400);
  const picked = await page.evaluate(() => {
    const b = document.querySelector('.apply-course-box');
    const cs = (el) => (el ? { size: getComputedStyle(el).fontSize, weight: getComputedStyle(el).fontWeight, color: getComputedStyle(el).color, display: getComputedStyle(el).display } : null);
    const r = b.getBoundingClientRect();
    return {
      text: b.innerText.replace(/\n/g, ' | '),
      w: Math.round(r.width), h: Math.round(r.height),
      brand: cs(b.querySelector('.apply-course-brand')),
      key: cs(b.querySelector('.apply-course-key')),
      topic: cs(b.querySelector('.apply-course-topic')),
      focus: document.activeElement === b,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      batch: [...document.querySelectorAll('fieldset.apply-field legend')].map((l) => l.innerText.trim()),
    };
  });
  log(`${w}-picked`, picked);
  await field.screenshot({ path: `${out}/${tag}-${w}-picked.png` });

  // 배타 동작: 과정 목록을 연 채로 Escape → 닫힘, 초점은 박스
  await btn.click();
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  const esc = await page.evaluate(() => ({ open: !!document.querySelector('#apply-course-menu'), focus: document.activeElement?.className }));
  log(`${w}-escape`, esc);

  // 일일수강 과정(중급)에서 두 드롭다운이 겹쳐 열리지 않는지
  await btn.click();
  await page.waitForTimeout(200);
  await page.locator('#apply-course-menu [role="option"]').filter({ hasText: 'BAILAMOS TANGO 중급' }).first().click().catch(async () => {
    await page.locator('#apply-course-menu [role="option"]').nth(2).click();
  });
  await page.waitForTimeout(400);
  const dayCount = await page.locator('.apply-day-box').count();
  if (dayCount) {
    await page.locator('.apply-day-box').scrollIntoViewIfNeeded();
    await page.locator('.apply-day-box').click();
    await page.waitForTimeout(300);
    log(`${w}-dayOpen`, await state(page));
    // 이제 과정 박스를 누르면 주차 목록이 닫혀야 한다
    await btn.click({ force: true });
    await page.waitForTimeout(300);
    log(`${w}-courseOpenWhileDay`, await state(page));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 키보드: ArrowDown 으로 열면 첫 항목 초점
  await btn.focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(350);
  const kb1 = await page.evaluate(() => ({ open: !!document.querySelector('#apply-course-menu'), focusText: document.activeElement?.innerText?.replace(/\n/g, ' | ') }));
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(350);
  const kb2 = await page.evaluate(() => ({ open: !!document.querySelector('#apply-course-menu'), box: document.querySelector('.apply-course-box').innerText.replace(/\n/g, ' | '), focus: document.activeElement?.className }));
  log(`${w}-keyboard`, { kb1, kb2 });

  await ctx.close();
}

// 5개 언어
for (const lang of ['ko', 'en', 'zh', 'ja', 'es']) {
  const { ctx, page } = await open({ width: 1440, height: 1000 }, false, lang);
  const btn = page.locator('.apply-course-box');
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await page.waitForTimeout(300);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#apply-course-menu [role="option"]')].map((el) => el.innerText.replace(/\n/g, ' | ')));
  const geo = await page.evaluate(() => {
    const m = document.querySelector('#apply-course-menu');
    const r = m.getBoundingClientRect();
    return { right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), overflowRows: [...m.querySelectorAll('[role="option"]')].filter((el) => el.scrollWidth > el.clientWidth + 1).length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  const box = await btn.boundingBox();
  const mb = await page.locator('#apply-course-menu').boundingBox();
  await page.screenshot({ path: `${out}/${tag}-${lang}.png`, clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: Math.min(box.width + 60, 1440), height: 620 } });
  log(`lang-${lang}`, { geo, rows });
  await ctx.close();
}

await browser.close();
console.log('DONE');
