import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3111';
const out = '/workspace/work/bailamos/tmp1206-dd';
const browser = await chromium.launch();
const paths = ['/classes/advanced', '/classes/upper-intermediate', '/classes/vals', '/classes/walk', '/classes/practica', '/classes/beginner', '/classes/intermediate'];
for (const [width, lang] of [[1440, 'ko'], [390, 'ko']]) {
  const ctx = await browser.newContext({ viewport: { width, height: 1400 }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: width < 600, hasTouch: width < 600 });
  await ctx.addInitScript((l) => {
    window.localStorage.setItem('bailamos-lang', l);
    window.localStorage.setItem('popup-hide-luminoso-2026-12-04', '2026-12-06');
  }, lang);
  const page = await ctx.newPage();
  for (const p of paths) {
    await page.goto(`${base}${p}`, { waitUntil: 'networkidle' });
    const close = page.locator('button', { hasText: '닫기' }).first();
    if (await close.count()) await close.click().catch(() => {});
    await page.waitForTimeout(250);
    const has = await page.locator('.next-preview-toggle').count();
    if (!has) { console.log(width, p, 'NO ROW'); continue; }
    await page.locator('.next-preview-toggle').click();
    await page.waitForTimeout(450);
    const facts = await page.evaluate(() => [...document.querySelectorAll('.next-preview-facts dt, .next-preview-facts dd')].map((n) => n.innerText.trim()));
    const btn = await page.evaluate(() => { const b = document.querySelector('.ongoing-btn'); return b ? { tag: b.tagName, disabled: b.disabled ?? null, title: b.title, href: b.getAttribute('href'), text: b.innerText.replace(/\n/g, ' | ') } : null; });
    const rowH = await page.evaluate(() => { const r = document.querySelector('.next-preview-row'); return { h: +r.getBoundingClientRect().height.toFixed(1), sw: r.scrollWidth, cw: r.clientWidth }; });
    console.log(width, p, JSON.stringify({ facts, btn, rowH }));
    if (width === 390 && p === '/classes/advanced') {
      const card = await page.locator('.detail .card').first().boundingBox();
      const row = await page.locator('.next-preview').first().boundingBox();
      await page.screenshot({ path: `${out}/panel-advanced-390.png`, clip: { x: card.x - 4, y: row.y - 10, width: card.width + 8, height: Math.min(600, card.height) } });
    }
  }
  await ctx.close();
}
await browser.close();
