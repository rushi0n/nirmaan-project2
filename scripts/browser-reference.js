// browser-reference.js — screenshot the same strings in headless Chromium
// (the browser reference for the L3 comparison).
const puppeteer = require('puppeteer');
const path = require('path');
(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 500 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
    body { font-family: 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif; margin: 30px; font-size: 22px; line-height: 2; }
    h1 { font-size: 28px; }
  </style></head><body>
    <h1>श्री गणेश टेक्सटाइल्स</h1>
    <div>Gujarati total label: કુલ રકમ</div>
    <div>Hindi total label: कुल राशि</div>
    <div>Company name: श्री गणेश टेक्सटाइल्स</div>
    <div>Amount: ₹12,450.00</div>
  </body></html>`, { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(__dirname, '..', 'evidence', 'browser-reference.png') });
  await browser.close();
  console.log('saved evidence/browser-reference.png');
})();
