# AI-use log — Nirmaan Project 2 (pdf library fact-check)

**Author:** Rushikesh Kushare. **AI used:** Muse (Meta's personal AI agent) and Claude (Anthropic).
**Honest note:** GitHub Copilot Chat was **not available** in this environment, so Muse performed that role (writing the test scripts). Claude **was** used for the memo critique: on 11 Dec 2026 Rishi signed in to claude.ai and Muse asked Claude to critique the recommendation memo for unsupported statements. Claude's full critique is reproduced below (chat https://claude.ai/chat/98cb446d-f730-4ebf-b02e-aa7764c0057e), with my response to each point. No Copilot Chat transcript exists for this project; nothing in this log is a fabricated transcript.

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

## Memo critique (Claude's critique, 11 Dec 2026)

I (Muse) first critiqued the memo myself and fixed one error it caught (see the note at the end of this section). Then, as task 7 requires, I asked **Claude** to critique the recommendation memo for unsupported statements. Claude returned 22 points. I revised the memo to address them; the recommendation (pdfkit) is unchanged, because the evidence still supports it — but the claims are now qualified, sourced, and conditional. Each point below is Claude's, quoted or closely paraphrased, followed by what I did about it.

1. **"pdfkit passes all five criteria, and has the cleanest record."** The memo never lists the five criteria, so the reader can't check the claim; "cleanest" is vague; the memo later says Puppeteer is "the most actively maintained," which undercuts "cleanest." — **Changed.** The memo now lists the five criteria in its opening paragraph, and "cleanest" is defined as fewest known CVEs and smallest install, not the fastest release cadence.
2. **"It renders Gujarati and Hindi correctly."** This contradicts the memo's own warning that pdfkit ships no Indic font; the memo offers no evidence pdfkit shapes conjuncts correctly. — **Changed.** The memo now says rendering works "only with the Noto Sans Devanagari and Gujarati fonts bundled and registered" and cites the verification (four sample strings plus a three-row table compared against the browser; श्री and क्स conjuncts match; screenshots in evidence/).
3. **"peaks at 100 MB per invoice."** No source or method; oddly round. — **Changed.** The memo now gives the method (scripts/measure.js, polls /proc RSS every 50 ms, Node v24.22.1), says it includes the Node baseline, and says it is a single-render figure, not a load test.
4. **"installs to 4.7 MB."** Unclear whether dependencies are counted; the Noto fonts add to the footprint. — **Changed.** The memo now says "4.7 MB for pdfkit plus dependencies" and "the two Noto fonts (SIL OFL) add to the footprint."
5. **"was released three weeks ago."** A three-week-old release is a risk factor, not a point in favour; inconsistent with penalising pdfmake's patch history. — **Changed.** The memo now says v0.21.0 is recent "with limited field exposure; the library is long-established, so pin the version" — recency is a reason to pin, not a selling point.
6. **"has no known CVE in the npm package."** Doesn't say where or when it looked; covers only the npm package. — **Changed.** The memo now says "NVD (11 Dec 2026): the npm pdfkit package has 0 CVEs — a search result, not proof of safety."
7. **"is MIT-licensed for closed-source commercial use."** Doesn't say whether the Noto font licences were checked. — **Changed.** The memo now states the Noto fonts are SIL OFL-licensed (free for commercial use).
8. **"the light footprint is the deciding factor" / "there is headroom."** An inference on unsourced numbers; the concurrency assumption is unstated. — **Changed.** The memo now says "assuming renders run one at a time through a queue" and "The load test is the condition."
9. **"a month-end peak of 300 in ten minutes."** No per-invoice render time; the figures' origin is unstated. — **Changed.** The memo now says "(the founder's figures)" and "I have not measured throughput, so I cannot say pdfkit sustains 30 a minute."
10. **"It also passes all five criteria on the current version" (pdfmake).** Same problem as point 1; unclear whether rendering was tested on pdfmake. — **Changed.** The criteria are now listed in the memo's opening paragraph (applies to both libraries), and the rendering test covered all three libraries (see "What the tests showed" and FACT-CHECK-LOG.md).
11. **"The NVD lists six CVEs against pdfmake..."** A specific, checkable claim with no citation or version ranges; unclear whether the CVEs affect normal use. — **Changed.** The memo now names the two worst CVEs with version ranges (CVE-2024-25180, RCE in 0.2.9; CVE-2026-26801, SSRF in 0.3.0-beta.2–0.3.5) and points to the full list in FACT-CHECK-LOG.md. I did not determine whether the CVEs require remote URL loading; the memo does not claim they affect the default invoice use.
12. **"a library that has needed repeated security patches... is a riskier dependency."** Overstated as a general rule; patched CVEs can indicate active maintenance. — **Changed.** The memo now says "A history of server-side flaws is a reason to prefer the cleaner record — my judgment." It is explicitly labelled as a judgment, not a fact.
13. **"pdfmake... is the easiest to write tables in."** Plausible but unsupported by any comparison. — **Changed.** The memo now grounds it in the API difference observed in the scripts ("Its table API is declarative, where pdfkit is manual").
14. **"It renders text perfectly and is the most actively maintained of the three" (Puppeteer).** "Perfectly" is absolute and unsupported; "most actively maintained" has no data. — **Changed.** The memo drops "perfectly" ("renders Indic text through the browser's own shaping") and gives the release date as evidence for maintenance (v26.1.0, 9 Dec 2026).
15. **"One invoice render peaks at roughly 940–995 MB... install downloads roughly 700 MB."** No source or method; a warm browser would use far less than a cold launch. — **Changed.** The memo now says "measured with a fresh browser per invoice (cold launch)" and adds "A warm browser would use less, but must stay resident."
16. **"at the month-end peak the server would be swapping or killing renders."** Stated as certain, but follows from the unverified numbers. — **Changed.** The memo now says "At the peak it risks swapping or killing renders."
17. **"it fails on the founder's own hardware."** "Fails" is stronger than the evidence supports. — **Changed.** The memo now says "A tight fit, not a proven impossibility."
18. **"Get this wrong and the invoice prints boxes instead of words, which is worse than a crash..."** "Worse than a crash" is a judgment presented as fact. — **Changed.** The memo now adds the reasoning ("because the document looks complete but is unreadable").
19. **"generate one invoice with all four sample strings..."** The strings are never defined; a missing-glyph check won't catch bad shaping. — **Changed.** The memo now lists the four sample strings in the rendering paragraph and strengthens the check to "fail the build if any glyph is missing or any conjunct is wrong."
20. **"The risk to watch first is fonts, not the library."** Conflicts with "renders correctly" as a pass. — **Changed.** The memo now reconciles it: C1 passes "only when the fonts are set up correctly — which is why fonts are the first risk below."
21. **"pin pdfkit to v0.21.0."** Doesn't say why this version or whether it was tested. — **Changed.** The memo now says "pin pdfkit to v0.21.0 (the version tested)."
22. **"load-test 300 invoices in ten minutes... before committing."** The memo recommends and ranks libraries before the key claims have been tested. — **Changed.** The memo now frames the recommendation as "conditional on the load test below" (in the heading) and "The load test is the condition."

**Claude's overall assessment:** the strongest issue was that the headline claims were undefined or contradicted by the risk section; the second was that nearly every number lacked a source or method; the comparison was lopsided (pdfmake marked down for visible CVEs while pdfkit got credit for a short track record, and pdfkit's manual-layout cost understated). The revised memo addresses all three: the criteria are stated, the numbers carry methods and dates, and the pdfmake/pdfkit comparison is balanced with the judgment labelled as such.

**Earlier Muse critique (before Claude):** I re-read the memo first and caught one error Claude did not need to repeat: the draft said "pdfkit is the only library that passes all five criteria," which was wrong — pdfmake also passes all five on v0.3.16. I changed it to "pdfkit passes all five criteria, and has the cleanest record" before sending the memo to Claude. The recommendation was unchanged.

## Files

- `README.md` — research brief (1,199 words) with the recommendation memo (596 words).
- `FACT-CHECK-LOG.md` — all 21 claims with verdicts, evidence and dates.
- `AI-USE-LOG.md` — this file.
- `scripts/test-pdfkit.js`, `scripts/test-pdfmake.js`, `scripts/test-puppeteer.js`, `scripts/measure.js`, `scripts/browser-reference.js`.
- `evidence/` — the three output PDFs, page renders, the browser reference screenshot, and the magnified conjunct crops.
- `package.json`, `.gitignore`.
