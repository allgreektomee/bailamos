import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';

const base = 'https://btstango.com';
const out = '/workspace/work/bailamos/tmp1207-tt';
const browser = await chromium.launch();
const report = {};

async function open(width, height, isMobile, lang = 'ko') {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile, hasTouch: isMobile, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 90000 });
  if (lang !== 'ko') {
    await page.evaluate((l) => window.localStorage.setItem('bailamos-lang', l), lang);
    await page.reload({ waitUntil: 'networkidle' });
  }
  return { ctx, page, errors };
}

async function run(name, width, height, isMobile, shotPath) {
  const { ctx, page, errors } = await open(width, height, isMobile);
  await page.locator('#techtree').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  // 그림이 다 뜰 때까지
  await page.waitForFunction(() => {
    const shot = [...document.querySelectorAll('.techtree-shot')].find((el) => getComputedStyle(el).display !== 'none');
    const img = shot?.querySelector('img');
    return img && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 20000 });
  await page.locator('#techtree').screenshot({ path: shotPath });
  if (name === 'pc') await page.screenshot({ path: `${out}/live-pc-viewport.png` });
  if (name === 'mobile') await page.screenshot({ path: `${out}/live-mobile-viewport.png` });

  const m = await page.evaluate(() => {
    const shot = [...document.querySelectorAll('.techtree-shot')].find((el) => getComputedStyle(el).display !== 'none');
    const img = shot.querySelector('img');
    const ir = img.getBoundingClientRect();
    const spots = [...shot.querySelectorAll('.techtree-spot')].map((a) => {
      const r = a.getBoundingClientRect();
      return {
        href: a.getAttribute('href'),
        left: +(((r.left - ir.left) / ir.width) * 100).toFixed(2),
        top: +(((r.top - ir.top) / ir.height) * 100).toFixed(2),
        width: +((r.width / ir.width) * 100).toFixed(2),
        label: a.getAttribute('aria-label'),
      };
    });
    const h2 = document.querySelector('#techtree .section-head h2').innerText;
    const lead = document.querySelector('#techtree .section-lead').innerText;
    return { src: img.getAttribute('src'), natural: [img.naturalWidth, img.naturalHeight], h2, lead, spots };
  });

  // 14개 전부 클릭해서 상세로 가는지
  const clicks = {};
  for (const href of m.spots.map((s) => s.href)) {
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#techtree').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const spot = page.locator(`.techtree-shot:visible .techtree-spot[href="${href}"]`).first();
    await spot.click();
    await page.waitForTimeout(1200);
    const url = page.url();
    const heading = await page.locator('h1, .detail-title, .course-title').first().innerText().catch(() => '');
    clicks[href] = { url: url.replace(base, ''), heading: heading.replace(/\s+/g, ' ').slice(0, 60) };
  }

  report[name] = { errors, m, clicks };
  await ctx.close();
}

await run('pc', 1440, 1000, false, '/workspace/downloads/techtree-live-pc.png');
await run('mobile', 390, 844, true, '/workspace/downloads/techtree-live-mobile.png');

fs.writeFileSync(`${out}/live-report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ pc: { errors: report.pc.errors, spots: report.pc.m.spots.length, h2: report.pc.m.h2, clicks: report.pc.clicks }, mobile: { errors: report.mobile.errors, spots: report.mobile.m.spots.length, h2: report.mobile.m.h2, clicks: report.mobile.clicks } }, null, 2));
await browser.close();
process.exit(0);
