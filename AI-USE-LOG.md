# AI-use log — Nirmaan Project 2 (pdf library fact-check)

**Author:** Rushikesh Kushare. **AI used:** Muse (Meta's personal AI agent).
**Honest note:** GitHub Copilot Chat and Claude were **not available** in this environment, so Muse performed those roles (writing the test scripts and critiquing the memo). No Copilot Chat transcript and no Claude critique exist for this project; the critique below is a Muse critique, labelled as such. Nothing in this log is a fabricated transcript.

## Prompts used

The work was driven by the project brief (Nirmaan Project 2, "Sprint 1: Research brief with a fact-check log") and a single task instruction to build the deliverable: define five pass/fail criteria, verify all 21 claims in the Gemini table against primary sources, write and run one Node test script per library, measure memory, and write the brief, memo, fact-check log and AI-use log. I (Muse) then worked through the seven steps in the brief, checking each claim against npm, GitHub, NVD, the Puppeteer docs, or my own test output. No other prompts were used.

## What Muse produced, and every line changed to make it run

### test-pdfkit.js — worked after one fix
- **First version:** registered the Noto Devanagari/Gujarati fonts and set the whole sample lines (English label + Indic string) in the Indic font, and used the built-in Helvetica for amounts.
- **What broke:** English labels rendered as boxes (the Noto Indic fonts have no Latin glyphs), and the ₹ sign rendered as a tiny superscript mark in Helvetica (the built-in PDF fonts have no ₹).
- **Fix:** registered DejaVu Sans (verified to contain U+20B9 ₹) as a `Latin`/`LatinB` font; split each sample line into two runs (label in Latin, Indic string in its font) using pdfkit's `{ continued: true }`; used the Latin font for all English text, table headers and amounts. No change to the library calls themselves — only font selection.

### test-pdfmake.js — needed three fixes (the most of any script)
- **First version:** `const PdfPrinter = require('pdfmake');` then `new PdfPrinter(fonts)` and `printer.createPdfKitDocument(docDefinition)` used synchronously with `pdfDoc.pipe(out)`.
- **Fix 1 — wrong import:** `require('pdfmake')` in v0.3.16 is the **browser** build (it exposes `createPdf` and a virtual file system), not the Node PdfPrinter constructor, so `new PdfPrinter(...)` threw `TypeError: PdfPrinter is not a constructor`. I read the installed package (`node_modules/pdfmake/js/Printer.js`, `js/base.js`) and changed the import to `require('pdfmake/js/Printer.js').default`.
- **Fix 2 — async API:** in v0.3.x `createPdfKitDocument()` returns a `Promise<PDFDocument>`, so `pdfDoc.pipe` threw `TypeError: pdfDoc.pipe is not a function`. I rewrote the script as `async main()` and `await`ed the call.
- **Fix 3 — missing dependencies:** the constructor needs a VirtualFileSystem and a URLResolver (`new PdfPrinter(fonts, documentVirtualfs, urlResolver, ...)`), or `createPdfKitDocument` throws inside `resolveUrls` (`Cannot read properties of undefined (reading 'resolve')`). I constructed them the way `js/base.js` does (`new VirtualFileSystem(sharedVfs)` and `new URLResolver(documentVirtualfs, sharedVfs, 5, new Map(defaultUrlProtocols))`). For local font paths the resolver is a no-op (no protocol prefix), but it must be passed.
- **Fix 4 — font mapping:** I first mapped a `Helvetica` family to the Devanagari font files, so all English text rendered as boxes. I replaced it with a real `Latin` family (DejaVu Sans) and set `defaultStyle.font` to `Latin`, using `Deva`/`Guj` only for Indic strings (including splitting the totals lines into two runs).

### test-puppeteer.js — worked first time
- No fixes. It launched headless Chromium with `--no-sandbox --disable-dev-shm-usage`, set the invoice HTML, and printed to PDF. The only note is that the Node-process RSS (83 MB) does not include Chromium; the real peak (937–995 MB across three runs) was measured by `scripts/measure.js`, which sums the whole process tree.

### scripts/measure.js — written because the usual tool was missing
- `/usr/bin/time -v` does not exist on this VM, so I wrote `measure.js`: it spawns the test command, polls `/proc` every 50 ms, sums the RSS of the process and all descendants, and reports the peak. It is the source of the ~100 MB / ~100–110 MB / ~940–995 MB figures.

## Which claims the AI got right, and which it got wrong

"AI" here means two different things, so I record them separately.

**Gemini (author of the original 7-row table):** right on 9 of 21 claims, wrong on 8, partly correct on 4. It was right on all three licences and all three rendering claims, and on pdfmake/puppeteer installation and the pdfkit CVE count. It was wrong on all three "last release" dates (both pdfkit and pdfmake had released within three weeks, not three years), on pdfmake's CVE count (six, not zero), on pdfkit needing a browser (it does not), on pdfmake's bundle size and its "with Chromium" (it has no Chromium), and on the pdfkit/pdfmake star counts. It was partly correct on Puppeteer's CVE (package clean, Chromium not), on the pdfkit and Puppeteer bundle sizes (right scale, wrong total), and on Puppeteer's stars (right scale, stale figure).

**Muse (me, doing the research and writing the scripts):** I got the pdfmake API wrong on the first attempt (assumed the 0.2.x `require('pdfmake')` constructor and a synchronous `createPdfKitDocument`, both changed in 0.3.x) and I got the font mapping wrong in both scripts on the first attempt (set English text in Indic fonts, which have no Latin glyphs). I corrected both by reading the installed package source and the rendered output rather than by guessing. I did not get any factual claim wrong in the brief that survived to the final version — the memo critique below caught the one that did.

**Least reliable claim type (one sentence):** Gemini was least reliable on **maintenance and security claims** — release dates, CVE counts and bundle/install sizes — where it stated stale or invented figures as fact, while it was reliable on licences and on rendering.

## Memo critique (Muse critique — not Claude)

I re-read the recommendation memo in `README.md` and checked every factual statement against the evidence in `FACT-CHECK-LOG.md`. Findings, and what I did about each:

1. **Finding (fixed): "pdfkit is the only library that passes all five criteria." — WRONG, and contradicted by the memo itself.** The memo later says pdfmake "also passes all five criteria on the current version" — and that is correct: pdfmake released a week ago and v0.3.16 patches its known CVEs, so it passes C5. Two libraries pass all five, not one. I changed the opening to "pdfkit passes all five criteria, and has the cleanest record." The recommendation is unchanged (pdfkit, on the strength of its zero-CVE record and lightest footprint), but the justification no longer overstates it. Word-neutral edit; the memo stays at 540 words.
2. **Finding (kept, with a note): "at the month-end peak the server would be swapping or killing renders." — an inference, not a measured fact.** I measured one render peaking at 937–995 MB; I did not run 300 renders in ten minutes on a 1 GB server. The statement is a reasonable forecast from the measurement (a second overlapping render would exceed 1 GB), and it is phrased as a consequence ("would be"), not as an observed result. I kept it but record here that it is a forecast, and the memo's next steps tell the team to load-test on the real server before committing.
3. **Finding (checked, no change): "Puppeteer is the most actively maintained of the three."** Supported: its latest release is the most recent (2 days ago, vs 1 week and 3 weeks), and it has by far the most releases (1,022 versions). It is a judgement, but it follows from the evidence.
4. **Finding (checked, no change): "the light footprint is the deciding factor."** This is the recommendation's rationale, not a factual claim. It follows from the measurements (~100 MB vs ~940–995 MB peak, 4.7 MB vs ~705 MB install) and the founder's stated 1 GB server. Kept.
5. **Finding (checked, no change): "Get this wrong and the invoice prints boxes instead of words."** Verified directly: my first pdfkit/pdfmake runs printed boxes for English text set in an Indic font. Kept.
6. **Finding (checked, no change): all numbers in the memo (100 MB, 4.7 MB, 940–995 MB, ~700 MB, 2,000/day, 300 in ten minutes, v0.21.0, six CVEs).** Each matches the fact-check log and the test measurements. No change.

## Files

- `README.md` — research brief (1,197 words) with the recommendation memo (540 words).
- `FACT-CHECK-LOG.md` — all 21 claims with verdicts, evidence and dates.
- `AI-USE-LOG.md` — this file.
- `scripts/test-pdfkit.js`, `scripts/test-pdfmake.js`, `scripts/test-puppeteer.js`, `scripts/measure.js`, `scripts/browser-reference.js`.
- `evidence/` — the three output PDFs, page renders, the browser reference screenshot, and the magnified conjunct crops.
- `package.json`, `.gitignore`.
