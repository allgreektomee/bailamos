import { chromium } from '/workspace/tools/shot/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const base = process.env.BASE || 'http://127.0.0.1:3010';
let server = null;
if (!process.env.BASE) {
  server = spawn('/workspace/tools/node-v22.23.5-linux-x64/bin/npx', ['next', 'start', '-p', '3010'], {
    cwd: '/workspace/work/bailamos',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PATH: '/workspace/tools/node-v22.23.5-linux-x64/bin:' + process.env.PATH },
  });
  server.stdout.on('data', (d) => fs.appendFileSync('/workspace/work/bailamos/tmp1207-tt/next.log', d));
  server.stderr.on('data', (d) => fs.appendFileSync('/workspace/work/bailamos/tmp1207-tt/next.log', d));
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(base + '/');
      if (r.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}
const out = '/workspace/work/bailamos/tmp1207-tt';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const report = {};

async function open(width, height, isMobile) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile, hasTouch: isMobile, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 90000 });
  return { ctx, page, errors };
}

// 클릭 영역이 그림 위 제 위치에 있는지 % 로 되짚어 확인한다.
async function measure(page) {
  return page.evaluate(() => {
    const shot = [...document.querySelectorAll('.techtree-shot')].find((el) => getComputedStyle(el).display !== 'none');
    if (!shot) return null;
    const img = shot.querySelector('img');
    const ir = img.getBoundingClientRect();
    const spots = [...shot.querySelectorAll('.techtree-spot')].map((a) => {
      const r = a.getBoundingClientRect();
      return {
        id: a.getAttribute('href'),
        left: +(((r.left - ir.left) / ir.width) * 100).toFixed(2),
        top: +(((r.top - ir.top) / ir.height) * 100).toFixed(2),
        width: +((r.width / ir.width) * 100).toFixed(2),
        height: +((r.height / ir.height) * 100).toFixed(2),
        label: a.getAttribute('aria-label'),
      };
    });
    return { src: img.getAttribute('src'), natural: [img.naturalWidth, img.naturalHeight], box: [ir.width, ir.height], spots };
  });
}

async function run(name, width, height, isMobile) {
  const { ctx, page, errors } = await open(width, height, isMobile);
  await page.locator('#week').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator('#techtree').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator('#techtree').screenshot({ path: `${out}/${name}-section.png` });
  await page.screenshot({ path: `${out}/${name}-viewport.png` });
  const m = await measure(page);

  // 디버그: 클릭 영역을 점선으로 그려 그림과 맞는지 눈으로 확인
  await page.evaluate(() => {
    document.querySelectorAll('.techtree-spot').forEach((a, i) => {
      a.style.boxShadow = '0 0 0 2px rgba(255,0,0,.85)';
      a.style.background = 'rgba(255,0,0,.05)';
    });
  });
  await page.locator('#techtree').screenshot({ path: `${out}/${name}-debug.png` });
  await page.evaluate(() => document.querySelectorAll('.techtree-spot').forEach((a) => { a.style.boxShadow = ''; a.style.background = ''; }));

  // 대표 수업 클릭 → 상세 이동 확인
  const clicks = {};
  const visibleSpots = page.locator('.techtree-shot:visible .techtree-spot');
  const ids = await page.evaluate(() => {
    const shot = [...document.querySelectorAll('.techtree-shot')].find((el) => getComputedStyle(el).display !== 'none');
    return [...shot.querySelectorAll('.techtree-spot')].map((a) => a.getAttribute('href'));
  });
  for (const href of ids) {
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await page.locator('#techtree').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const spot = page.locator(`.techtree-shot:visible .techtree-spot[href="${href}"]`);
    const n = await spot.count();
    if (!n) { clicks[href] = 'spot-missing'; continue; }
    await spot.first().click();
    await page.waitForTimeout(900);
    clicks[href] = page.url().replace(base, '');
  }

  report[name] = { errors, measure: m, clicks };
  await ctx.close();
}

await run('pc1440', 1440, 1000, false);
await run('mobile390', 390, 844, true);

fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
if (server) server.kill('SIGTERM');

process.exit(0);
