// test-pdfmake.js — Nirmaan Project 2
// Renders a GST invoice with the four sample strings + a 3-row table using pdfmake.
// Fonts: Noto Sans Devanagari + Noto Sans Gujarati (local files, Google Fonts family).
//
// pdfmake 0.3.x notes (verified against the installed package, 11 Dec 2026):
// - require('pdfmake') is the BROWSER build (createPdf + vfs); it is NOT the
//   Node PdfPrinter constructor. The server-side class is the default export
//   of pdfmake/js/Printer.js.
// - createPdfKitDocument() is ASYNC in 0.3.x: it returns a Promise<PDFDocument>.
// - The PdfPrinter constructor needs a VirtualFileSystem and a URLResolver
//   (see node_modules/pdfmake/js/base.js, which builds them the same way).
//   For local font file paths the URLResolver is a no-op (no protocol prefix),
//   but it must still be passed or createPdfKitDocument throws.
// Run: node scripts/test-pdfmake.js   (from project root)
// Output: evidence/pdfmake-invoice.pdf
const PdfPrinter = require('pdfmake/js/Printer.js').default;
const { VirtualFileSystem, default: sharedVfs } = require('pdfmake/js/virtual-fs.js');
const URLResolver = require('pdfmake/js/URLResolver.js').default;
const { defaultUrlProtocols } = require('pdfmake/js/URLResolver.js');
const fs = require('fs');
const path = require('path');

const F = '/usr/share/fonts/truetype/noto/';
const D = '/usr/share/fonts/truetype/dejavu/';
const fonts = {
  Deva: {
    normal: F + 'NotoSansDevanagari-Regular.ttf',
    bold: F + 'NotoSansDevanagari-Bold.ttf',
    italics: F + 'NotoSansDevanagari-Regular.ttf',
    bolditalics: F + 'NotoSansDevanagari-Bold.ttf',
  },
  Guj: {
    normal: F + 'NotoSansGujarati-Regular.ttf',
    bold: F + 'NotoSansGujarati-Bold.ttf',
    italics: F + 'NotoSansGujarati-Regular.ttf',
    bolditalics: F + 'NotoSansGujarati-Bold.ttf',
  },
  // Latin font (has the ₹ U+20B9 sign). The Noto Devanagari/Gujarati fonts
  // have no Latin glyphs, so English text must NOT be set in them.
  Latin: {
    normal: D + 'DejaVuSans.ttf',
    bold: D + 'DejaVuSans-Bold.ttf',
    italics: D + 'DejaVuSans.ttf',
    bolditalics: D + 'DejaVuSans-Bold.ttf',
  },
};

const rssMB = () => Math.round(process.memoryUsage().rss / 1024 / 1024);

async function main() {
  const startRss = rssMB();
  let peakRss = startRss;
  const sample = () => { const r = rssMB(); if (r > peakRss) peakRss = r; };
  sample();

  const documentVirtualfs = new VirtualFileSystem(sharedVfs);
  const urlResolver = new URLResolver(documentVirtualfs, sharedVfs, 5, new Map(defaultUrlProtocols));
  const printer = new PdfPrinter(fonts, documentVirtualfs, urlResolver, undefined, false);
  sample();

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [50, 50, 50, 50],
    defaultStyle: { font: 'Latin', fontSize: 11 },
    content: [
      { text: 'श्री गणेश टेक्सटाइल्स', font: 'Deva', bold: true, fontSize: 20 },
      { text: 'TAX INVOICE  |  GSTIN: 24ABCDE1234F1Z5  |  Surat, Gujarat', font: 'Latin', fontSize: 10, margin: [0, 4, 0, 12] },
      { text: 'Sample strings (from the brief):', font: 'Latin', bold: true, fontSize: 12, margin: [0, 0, 0, 6] },
      { text: [{ text: 'Gujarati total label: ', font: 'Latin', fontSize: 12 }, { text: 'કુલ રકમ', font: 'Guj', fontSize: 14 }] },
      { text: [{ text: 'Hindi total label: ', font: 'Latin', fontSize: 12 }, { text: 'कुल राशि', font: 'Deva', fontSize: 14 }] },
      { text: [{ text: 'Company name: ', font: 'Latin', fontSize: 12 }, { text: 'श्री गणेश टेक्सटाइल्स', font: 'Deva', fontSize: 14 }] },
      { text: 'Amount: ₹12,450.00', font: 'Latin', fontSize: 14, margin: [0, 0, 0, 12] },
      { text: 'Items:', font: 'Latin', bold: true, fontSize: 12, margin: [0, 0, 0, 6] },
      {
        table: {
          widths: [30, 110, 170, 60, 90],
          body: [
            [{ text: 'No', font: 'Latin' }, { text: 'Item', font: 'Latin' }, { text: 'Description', font: 'Latin' }, { text: 'Qty', font: 'Latin' }, { text: 'Amount', font: 'Latin' }],
            [{ text: '1', font: 'Latin' }, { text: 'Cotton fabric', font: 'Latin' }, { text: 'कुल राशि', font: 'Deva' }, { text: '10 m', font: 'Latin' }, { text: '₹4,500.00', font: 'Latin' }],
            [{ text: '2', font: 'Latin' }, { text: 'Silk saree', font: 'Latin' }, { text: 'श्री गणेश टेक्सटाइल्स', font: 'Deva' }, { text: '2 pc', font: 'Latin' }, { text: '₹5,200.00', font: 'Latin' }],
            [{ text: '3', font: 'Latin' }, { text: 'Linen cloth', font: 'Latin' }, { text: 'કુલ રકમ', font: 'Guj' }, { text: '5 m', font: 'Latin' }, { text: '₹2,750.00', font: 'Latin' }],
          ],
        },
      },
      { text: [{ text: 'કુલ રકમ: ', font: 'Guj', bold: true, fontSize: 14 }, { text: '₹12,450.00', font: 'Latin', bold: true, fontSize: 14 }], margin: [0, 14, 0, 0] },
      { text: [{ text: 'कुल राशि: ', font: 'Deva', fontSize: 14 }, { text: '₹12,450.00', font: 'Latin', fontSize: 14 }] },
      { text: '[ QR code image goes here ]', font: 'Latin', fontSize: 9, margin: [0, 16, 0, 0] },
    ],
  };

  const pdfDoc = await printer.createPdfKitDocument(docDefinition);
  sample();
  const out = fs.createWriteStream(path.join(__dirname, '..', 'evidence', 'pdfmake-invoice.pdf'));
  pdfDoc.pipe(out);
  pdfDoc.end();
  await new Promise((resolve, reject) => { out.on('finish', resolve); out.on('error', reject); });
  sample();
  console.log(JSON.stringify({
    library: 'pdfmake',
    output: 'evidence/pdfmake-invoice.pdf',
    startRssMB: startRss,
    peakRssMB: peakRss,
    endRssMB: rssMB(),
  }));
}

main().catch((e) => { console.error(e); process.exit(1); });
