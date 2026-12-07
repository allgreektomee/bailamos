import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3011';
const out = '/workspace/work/bailamos/tmp1206-open';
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
  await page.waitForTimeout(400);
  return { ctx, page };
}

// 정보표(개강일 + 요일·시간 + 기간)가 한 장에 담기게 자른다.
async function shotMeta(width, lang, path, name) {
  const { ctx, page } = await open(width, lang, path);
  const meta = page.locator('dl.meta').first();
  await meta.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const box = await meta.boundingBox();
  const card = await page.locator('.detail .card').first().boundingBox();
  const clip = { x: Math.round(card.x - 2), y: Math.round(box.y - 16), width: Math.round(card.width + 4), height: Math.round(box.height + 32) };
  const file = `${out}/${name}-${width}-${lang}.png`;
  await page.screenshot({ path: file, clip });
  const text = await meta.innerText();
  console.log(`${file}\n${text.replace(/\n/g, ' | ')}\n`);
  await ctx.close();
}

for (const [w] of [[1440], [390]]) {
  await shotMeta(w, 'ko', '/classes/intermediate', 'meta-intermediate');
  await shotMeta(w, 'ko', '/classes/vals', 'meta-vals');
}
await shotMeta(390, 'ko', '/classes/beginner', 'meta-beginner');
await shotMeta(390, 'ko', '/classes/upper-intermediate', 'meta-upper');
await shotMeta(390, 'ko', '/classes/advanced', 'meta-advanced');
await shotMeta(390, 'ko', '/classes/intensive', 'meta-intensive');
await shotMeta(390, 'ko', '/classes/competition', 'meta-competition');
await shotMeta(390, 'ko', '/classes/practica', 'meta-practica');
await shotMeta(390, 'ko', '/classes/giro', 'meta-giro');
await shotMeta(390, 'en', '/classes/intermediate', 'meta-intermediate');
await shotMeta(390, 'ja', '/classes/intermediate', 'meta-intermediate');
await shotMeta(390, 'zh', '/classes/intermediate', 'meta-intermediate');
await shotMeta(390, 'es', '/classes/intermediate', 'meta-intermediate');
await shotMeta(390, 'ko', '/classes/intermediate/ongoing', 'meta-ongoing');
await browser.close();
