import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3111';
const browser = await chromium.launch();
const width = 390;
async function probe(lang, path) {
  const ctx = await browser.newContext({ viewport: { width, height: 1200 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  await ctx.addInitScript((l) => {
    window.localStorage.setItem('bailamos-lang', l);
    window.localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-06');
  }, lang);
  const page = await ctx.newPage();
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  const close = page.locator('button', { hasText: '닫기' }).first();
  if (await close.count()) await close.click().catch(() => {});
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const culprits = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right > w + 0.5) culprits.push(`${el.tagName}.${el.className}`.slice(0, 70) + ` right=${r.right.toFixed(0)}`);
    });
    const act = document.querySelector('.ongoing-btn');
    const tog = document.querySelector('.next-preview-toggle');
    return {
      docOverflow: document.documentElement.scrollWidth - w,
      culprits: culprits.slice(0, 6),
      htmlLang: document.documentElement.lang,
      rowTop: document.querySelector('.next-preview-row')?.getBoundingClientRect().top,
      tog: tog && { w: +tog.getBoundingClientRect().width.toFixed(1), h: +tog.getBoundingClientRect().height.toFixed(1) },
      act: act && { w: +act.getBoundingClientRect().width.toFixed(1), h: +act.getBoundingClientRect().height.toFixed(1), text: act.innerText.replace(/\n/g, ' | ') },
    };
  });
  await ctx.close();
  return { lang, path, ...info };
}
for (const path of ['/classes/intensive', '/classes/advanced', '/classes/intermediate']) {
  for (const lang of ['ko', 'ja', 'es']) console.log(JSON.stringify(await probe(lang, path)));
}
await browser.close();
