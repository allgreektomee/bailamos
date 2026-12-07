import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'https://btstango.com';
const out = '/workspace/downloads';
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

async function measure(width, lang, path) {
  const { ctx, page } = await open(width, lang, path);
  const info = await page.evaluate(() => {
    const row = document.querySelector('.next-preview-row');
    if (!row) return { row: null, docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    const tog = row.querySelector('.next-preview-toggle');
    const act = row.querySelector('.ongoing-btn');
    const rb = row.getBoundingClientRect();
    const tb = tog.getBoundingClientRect();
    const ab = act.getBoundingClientRect();
    return {
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      rowW: +rb.width.toFixed(1),
      rowH: +rb.height.toFixed(1),
      gap: +(ab.left - tb.right).toFixed(1),
      sameRow: ab.left > tb.left && Math.abs((tb.top + tb.height / 2) - (ab.top + ab.height / 2)) < 12,
      tog: { w: +tb.width.toFixed(1), h: +tb.height.toFixed(1), lines: Math.round(tb.height / parseFloat(getComputedStyle(tog).lineHeight)) },
      act: { w: +ab.width.toFixed(1), h: +ab.height.toFixed(1), fs: getComputedStyle(act).fontSize, ws: getComputedStyle(act).whiteSpace, ta: getComputedStyle(act).textAlign, text: act.innerText.replace(/\n/g, ' / ') },
      disabled: act.disabled ?? null,
    };
  });
  await ctx.close();
  return info;
}

for (const path of ['/classes/intermediate', '/classes/upper-intermediate', '/classes/vals', '/classes/giro']) {
  for (const width of [1440, 390]) {
    console.log(path, width, JSON.stringify(await measure(width, 'ko', path)));
  }
}
for (const path of ['/classes/intensive', '/classes/competition']) {
  const { ctx, page } = await open(1440, 'ko', path);
  console.log(path, 'rowCount', await page.locator('.next-preview-row').count());
  await ctx.close();
}
await browser.close();
