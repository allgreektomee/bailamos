import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const base = 'http://127.0.0.1:3011';
const out = '/workspace/work/bailamos/tmp1207-tt';
const server = spawn('/workspace/tools/node-v22.23.5-linux-x64/bin/npx', ['next', 'start', '-p', '3011'], {
  cwd: '/workspace/work/bailamos', stdio: ['ignore', 'pipe', 'pipe'],
  env: process.env,
});
server.stdout.on('data', () => {});
server.stderr.on('data', () => {});
for (let i = 0; i < 60; i += 1) {
  try { const r = await fetch(base + '/'); if (r.ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch();
const res = {};
for (const lang of ['ko', 'en', 'ja', 'zh', 'es']) {
  for (const [w, h, mob, tag] of [[1440, 1000, false, 'pc'], [390, 844, true, 'mob']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mob, hasTouch: mob });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await page.evaluate((l) => window.localStorage.setItem('bailamos-lang', l), lang);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const title = await page.locator('#techtree .section-head h2').innerText();
    const eyebrow = await page.locator('#techtree .section-head p').innerText();
    const over = await page.evaluate(() => {
      const h2 = document.querySelector('#techtree .section-head h2');
      const r = h2.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height), scrollW: document.documentElement.scrollWidth, vw: window.innerWidth };
    });
    if (lang === 'ko' || lang === 'es' || lang === 'en') {
      await page.locator('#techtree').screenshot({ path: `${out}/lang-${lang}-${tag}.png` });
    }
    res[`${lang}-${tag}`] = { title, eyebrow, ...over };
    await ctx.close();
  }
}
console.log(JSON.stringify(res, null, 2));
await browser.close();
server.kill('SIGTERM');
process.exit(0);
