import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ko-KR' });
const page = await ctx.newPage();
await page.goto('https://btstango.com/', { waitUntil: 'networkidle', timeout: 90000 });
console.log(await page.evaluate(() => {
  const out = [];
  document.querySelectorAll('body *').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.position === 'sticky') {
      const r = el.getBoundingClientRect();
      if (r.height > 10) out.push(`${el.tagName}.${el.className} ${cs.position} ${Math.round(r.top)}-${Math.round(r.bottom)}`);
    }
  });
  return out.slice(0, 20).join('\n');
}));
await browser.close();
