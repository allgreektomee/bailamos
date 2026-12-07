import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3111';
const paths = process.argv.slice(2);
const browser = await chromium.launch();

async function probe(width, lang, path) {
  const ctx = await browser.newContext({ viewport: { width, height: 1200 }, locale: 'ko-KR', isMobile: width < 600, hasTouch: width < 600 });
  await ctx.addInitScript((l) => {
    window.localStorage.setItem('bailamos-lang', l);
    window.localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-06');
  }, lang);
  const page = await ctx.newPage();
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  const btn = page.locator('button[class*="popup"]');
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => {
    const row = document.querySelector('.next-preview-row');
    if (!row) return { row: null };
    const r = row.getBoundingClientRect();
    const [tog, act] = [row.querySelector('.next-preview-toggle'), row.querySelector('.ongoing-btn')];
    const box = (el) => el ? { w: +el.getBoundingClientRect().width.toFixed(1), h: +el.getBoundingClientRect().height.toFixed(1), top: +el.getBoundingClientRect().top.toFixed(1), fs: getComputedStyle(el).fontSize, lh: getComputedStyle(el).lineHeight, ws: getComputedStyle(el).whiteSpace } : null;
    return {
      row: { w: +r.width.toFixed(1), h: +r.height.toFixed(1), scrollW: row.scrollWidth },
      card: +document.querySelector('.detail .card').getBoundingClientRect().width.toFixed(1),
      tog: box(tog), act: box(act),
      actText: act ? act.innerText.replace(/\n/g, ' | ') : null,
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      sameLine: tog && act ? Math.abs(tog.getBoundingClientRect().top + tog.getBoundingClientRect().height / 2 - (act.getBoundingClientRect().top + act.getBoundingClientRect().height / 2)) < 40 && tog.getBoundingClientRect().top === act.getBoundingClientRect().top : null,
      wrapped: tog && act ? (act.getBoundingClientRect().top >= tog.getBoundingClientRect().bottom - 1) : null,
    };
  });
  await ctx.close();
  return { width, lang, path, ...info };
}

for (const p of paths) {
  for (const w of [1440, 390]) {
    for (const lang of ['ko', 'en', 'ja', 'zh', 'es']) {
      console.log(JSON.stringify(await probe(w, lang, p)));
    }
  }
}
await browser.close();
