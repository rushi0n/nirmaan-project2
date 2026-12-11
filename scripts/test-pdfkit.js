// test-pdfkit.js — Nirmaan Project 2
// Renders a GST invoice with the four sample strings + a 3-row table using pdfkit.
// Fonts: Noto Sans Devanagari + Noto Sans Gujarati (local files, Google Fonts family).
// Run: node scripts/test-pdfkit.js   (from project root)
// Output: evidence/pdfkit-invoice.pdf
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const DEVA = '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf';
const DEVA_B = '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf';
const GUJ = '/usr/share/fonts/truetype/noto/NotoSansGujarati-Regular.ttf';
const GUJ_B = '/usr/share/fonts/truetype/noto/NotoSansGujarati-Bold.ttf';
// Latin font (has the ₹ U+20B9 sign). The Noto Devanagari/Gujarati fonts have
// no Latin glyphs, so English text must NOT be set in them.
const LATIN = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const LATIN_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';

const rssMB = () => Math.round(process.memoryUsage().rss / 1024 / 1024);
const startRss = rssMB();
let peakRss = startRss;
const sample = () => { const r = rssMB(); if (r > peakRss) peakRss = r; };

const doc = new PDFDocument({ size: 'A4', margin: 50 });
doc.pipe(fs.createWriteStream(path.join(__dirname, '..', 'evidence', 'pdfkit-invoice.pdf')));
sample();

doc.registerFont('Deva', DEVA);
doc.registerFont('DevaB', DEVA_B);
doc.registerFont('Guj', GUJ);
doc.registerFont('GujB', GUJ_B);
doc.registerFont('Latin', LATIN);
doc.registerFont('LatinB', LATIN_B);

// --- Logo placeholder (a coloured box + text) ---
doc.rect(50, 50, 90, 40).fill('#1a5276');
doc.fillColor('white').font('LatinB').fontSize(11).text('SG', 50, 62, { width: 90, align: 'center' });
doc.fillColor('black');
// --- Header ---
doc.font('DevaB').fontSize(20).text('श्री गणेश टेक्सटाइल्स', 150, 50);
doc.font('Latin').fontSize(10).text('TAX INVOICE  |  GSTIN: 24ABCDE1234F1Z5  |  Surat, Gujarat', 150, 78);
doc.moveDown(2);

// --- The four sample strings, each labelled ---
// Label in Latin, Indic string in its own font (one font per run).
doc.font('LatinB').fontSize(12).text('Sample strings (from the brief):');
doc.font('Latin').fontSize(12).text('Gujarati total label: ', { continued: true }).font('Guj').fontSize(14).text('કુલ રકમ');
doc.font('Latin').fontSize(12).text('Hindi total label: ', { continued: true }).font('Deva').fontSize(14).text('कुल राशि');
doc.font('Latin').fontSize(12).text('Company name: ', { continued: true }).font('Deva').fontSize(14).text('श्री गणेश टेक्सटाइल्स');
doc.font('Latin').fontSize(14).text('Amount: ₹12,450.00');
sample();
doc.moveDown(1);

// --- Three-row table (drawn with lines + text) ---
doc.font('LatinB').fontSize(12).text('Items:');
const rows = [
  ['1', 'Cotton fabric', 'कुल राशि', '10 m', '₹4,500.00'],
  ['2', 'Silk saree', 'श्री गणेश टेक्सटाइल्स', '2 pc', '₹5,200.00'],
  ['3', 'Linen cloth', 'કુલ રકમ', '5 m', '₹2,750.00'],
];
const x0 = 50, colW = [30, 110, 170, 60, 90], y0 = doc.y + 6;
let y = y0;
// header row
let x = x0;
['No', 'Item', 'Description', 'Qty', 'Amount'].forEach((h, i) => {
  doc.font('LatinB').fontSize(10).text(h, x + 2, y + 2, { width: colW[i] - 4 });
  x += colW[i];
});
y += 18;
doc.moveTo(x0, y).lineTo(x0 + colW.reduce((a, b) => a + b, 0), y).stroke();
rows.forEach((r) => {
  x = x0; y += 4;
  doc.font('Latin').fontSize(10).text(r[0], x + 2, y, { width: colW[0] - 4 }); x += colW[0];
  doc.font('Latin').fontSize(10).text(r[1], x + 2, y, { width: colW[1] - 4 }); x += colW[1];
  // Description in Devanagari or Gujarati depending on content
  const isGuj = /[\u0A80-\u0AFF]/.test(r[2]);
  doc.font(isGuj ? 'Guj' : 'Deva').fontSize(11).text(r[2], x + 2, y, { width: colW[2] - 4 }); x += colW[2];
  doc.font('Latin').fontSize(10).text(r[3], x + 2, y, { width: colW[3] - 4 }); x += colW[3];
  doc.font('Latin').fontSize(10).text(r[4], x + 2, y, { width: colW[4] - 4 });
  y += 18;
  sample();
});
doc.moveTo(x0, y).lineTo(x0 + colW.reduce((a, b) => a + b, 0), y).stroke();

// --- Totals + QR placeholder ---
doc.moveDown(1);
doc.font('GujB').fontSize(14).text('કુલ રકમ: ₹12,450.00');
doc.font('Deva').fontSize(14).text('कुल राशि: ₹12,450.00');
doc.moveDown(1);
doc.rect(50, doc.y, 80, 80).stroke();
doc.font('Latin').fontSize(9).text('QR code', 50, doc.y + 34, { width: 80, align: 'center' });
sample();

doc.end();
doc.on('end', () => {
  console.log(JSON.stringify({
    library: 'pdfkit',
    output: 'evidence/pdfkit-invoice.pdf',
    startRssMB: startRss,
    peakRssMB: peakRss,
    endRssMB: rssMB(),
  }));
});
