// لقطات لمراجعة رسوم الذكريات: node tests/screens.js [رقم الذكرى]
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const { start } = require('./serve');

(async () => {
  const server = await start(8091);
  const out = path.join(__dirname, 'screens');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:8091/?debug=1&tts=0');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'room.png') });
  const only = process.argv[2] != null ? [Number(process.argv[2])] : null;
  const times = {
    0: [1, 3.5, 5.5, 8], 1: [1.5, 4, 6, 9.5], 2: [1.5, 4.2, 8, 12.8, 14.6, 16.6], 3: [2, 4.5, 7, 6.4],
    4: [1.8, 4.5, 6.8, 8], 5: [2.2, 3.4, 6.5], 6: [1, 2.6, 4.2, 5.4, 9.4, 10.4], 7: [2, 4.5, 9],
    8: [1, 4, 8], 9: [2, 5.2, 8.5],
  };
  for (const [i, ts] of Object.entries(times)) {
    if (only && !only.includes(Number(i))) continue;
    for (const t of ts) {
      await page.evaluate(([i, t]) => window.__debugRender(i, t, { pulses: true }), [Number(i), t]);
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(out, `m${i}-t${t}.png`) });
    }
  }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await browser.close();
  server.close();
})();
