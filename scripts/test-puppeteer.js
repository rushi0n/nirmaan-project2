// test-puppeteer.js — Nirmaan Project 2
// Renders a GST invoice with the four sample strings + a 3-row table using Puppeteer
// (headless Chromium) and prints it to PDF.
// Fonts: Noto Sans Devanagari + Noto Sans Gujarati (system fonts via fontconfig).
// Run: node scripts/test-puppeteer.js   (from project root)
// Output: evidence/puppeteer-invoice.pdf
const puppeteer = require('puppeteer');
const path = require('path');

const rssMB = () => Math.round(process.memoryUsage().rss / 1024 / 1024);

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  body { font-family: 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif; margin: 50px; color: #111; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .sub { font-size: 10px; color: #444; margin-bottom: 16px; }
  .logo { display: inline-block; background: #1a5276; color: #fff; padding: 10px 18px; font-weight: bold; margin-bottom: 10px; }
  .samples { font-size: 14px; line-height: 1.9; }
  table { border-collapse: collapse; width: 100%; margin-top: 14px; }
  th, td { border: 1px solid #999; padding: 6px 8px; font-size: 11px; text-align: left; }
  .total { font-size: 14px; font-weight: bold; margin-top: 16px; }
  .qr { border: 1px solid #999; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; font-size: 9px; margin-top: 16px; }
</style></head><body>
  <div class="logo">SG</div>
  <h1>श्री गणेश टेक्सटाइल्स</h1>
  <div class="sub">TAX INVOICE &nbsp;|&nbsp; GSTIN: 24ABCDE1234F1Z5 &nbsp;|&nbsp; Surat, Gujarat</div>
  <div class="samples">
    <b>Sample strings (from the brief):</b><br>
    Gujarati total label: કુલ રકમ<br>
    Hindi total label: कुल राशि<br>
    Company name: श्री गणेश टेक्सटाइल्स<br>
    Amount: ₹12,450.00
  </div>
  <table>
    <tr><th>No</th><th>Item</th><th>Description</th><th>Qty</th><th>Amount</th></tr>
    <tr><td>1</td><td>Cotton fabric</td><td>कुल राशि</td><td>10 m</td><td>₹4,500.00</td></tr>
    <tr><td>2</td><td>Silk saree</td><td>श्री गणेश टेक्सटाइल्स</td><td>2 pc</td><td>₹5,200.00</td></tr>
    <tr><td>3</td><td>Linen cloth</td><td>કુલ રકમ</td><td>5 m</td><td>₹2,750.00</td></tr>
  </table>
  <div class="total">કુલ રકમ: ₹12,450.00</div>
  <div class="total">कुल राशि: ₹12,450.00</div>
  <div class="qr">QR code</div>
</body></html>`;

(async () => {
  const startRss = rssMB();
  let peakRss = startRss;
  const sample = () => { const r = rssMB(); if (r > peakRss) peakRss = r; };
  sample();
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  sample();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  sample();
  await page.pdf({
    path: path.join(__dirname, '..', 'evidence', 'puppeteer-invoice.pdf'),
    format: 'A4',
    printBackground: true,
  });
  sample();
  // Peak RSS of the Chromium child is not visible from Node; report Node RSS and
  // measure the browser process separately with /usr/bin/time -v (see run log).
  await browser.close();
  sample();
  console.log(JSON.stringify({
    library: 'puppeteer',
    output: 'evidence/puppeteer-invoice.pdf',
    startRssMB: startRss,
    peakRssMB: peakRss,
    endRssMB: rssMB(),
    note: 'Node-process RSS only; Chromium child RSS measured separately with /usr/bin/time -v.',
  }));
})();
