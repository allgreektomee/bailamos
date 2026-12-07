import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';

const base = 'http://localhost:3111';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 1000 }, deviceScaleFactor: 2, locale: 'ko-KR', isMobile: true, hasTouch: true });
await ctx.addInitScript(() => window.localStorage.setItem('bailamos-lang', 'ko'));
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${base}/classes/intermediate/ongoing`, { waitUntil: 'networkidle' });
const close = page.locator('button', { hasText: '닫기' }).first();
if (await close.count()) await close.click().catch(() => {});
await page.waitForTimeout(300);
console.log(JSON.stringify({ rows: await page.locator('.next-preview-row').count(), badge: await page.locator('.ongoing-badge').count(), errors }));
await page.screenshot({ path: '/workspace/work/bailamos/tmp1206-dd/ongoing-390.png', fullPage: false });
await ctx.close();
await browser.close();
