import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'https://btstango.com';
const out = '/workspace/work/bailamos/tmp1206-dd';
const browser = await chromium.launch();

async function open(width, lang, path) {
  const ctx = await browser.newContext({ viewport: { width, height: 1400 }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: width < 600, hasTouch: width < 600 });
  await ctx.addInitScript((l) => {
    window.localStorage.setItem('bailamos-lang', l);
    window.localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-06');
  }, lang);
  const page = await ctx.newPage();
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(500);
  return { ctx, page };
}

// 수업 상세 라벨 박스 안의 두 알약 줄 + 아래 '수업 신청/문의하기' 줄까지 한 장에 담는다.
async function shotRow(width, lang, path, name, extra = 0) {
  const { ctx, page } = await open(width, lang, path);
  const row = page.locator('.next-preview-row').first();
  await row.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const box = await row.boundingBox();
  const card = await page.locator('.detail .card').first().boundingBox();
  const clip = { x: Math.round(card.x - 2), y: Math.round(box.y - 22), width: Math.round(card.width + 4), height: Math.round(box.height + 44 + extra) };
  const file = `${out}/${name}-${width}-${lang}.png`;
  await page.screenshot({ path: file, clip });
  await ctx.close();
  console.log(file);
}

await shotRow(1440, 'ko', '/classes/intermediate', 'live-intermediate');
await shotRow(390, 'ko', '/classes/intermediate', 'live-intermediate');
await shotRow(1440, 'ko', '/classes/upper-intermediate', 'live-upper');
await shotRow(390, 'ko', '/classes/upper-intermediate', 'live-upper');
await shotRow(390, 'ko', '/classes/vals', 'live-vals');
await shotRow(390, 'ja', '/classes/intermediate', 'live-ja');
await shotRow(390, 'es', '/classes/intermediate', 'live-es');

// 열린 미리보기(중상급 폴백: 개강 예정일 + 커리큘럼 준비 중)
{
  const { ctx, page } = await open(390, 'ko', '/classes/upper-intermediate');
  await page.locator('.next-preview-toggle').click();
  await page.waitForTimeout(500);
  const box = await page.locator('.next-preview-row').boundingBox();
  const card = await page.locator('.detail .card').first().boundingBox();
  await page.screenshot({ path: `${out}/live-upper-open-390.png`, clip: { x: Math.round(card.x - 2), y: Math.round(box.y - 22), width: Math.round(card.width + 4), height: 320 } });
  console.log(`${out}/live-upper-open-390.png`);
  await ctx.close();
}
await browser.close();
