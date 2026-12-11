# Which PDF library for a GST invoicing tool?

**For:** a founder in Surat building a closed-source commercial GST invoicing tool (Node.js 20, 1 GB RAM server, 2,000 invoices/day, peak 300 in 10 minutes). **Question:** Gemini compared pdfkit, pdfmake and Puppeteer; I checked every row against a primary source or a test I ran. **Method:** npm registry, GitHub and NVD, the Puppeteer install docs, then one Node script per library rendering the four sample strings and a three-row table with Noto Sans fonts, compared against the browser, with peak memory measured (Node v24.22.1). Checked 11–12 Dec 2026.

## Five pass/fail criteria (from the founder's requirements)

| # | Criterion | Pass mark |
|---|-----------|-----------|
| C1 | Indic text renders correctly | Conjuncts and vowel signs match the browser |
| C2 | Peak memory for one render | Under 600 MB |
| C3 | Install footprint fits a 1 GB server | Install well under 500 MB |
| C4 | Commercial use allowed | Licence permits closed-source commercial use |
| C5 | Maintained, patched security record | Release in last 12 months; no unpatched CVE |

## Verified comparison table

Gemini's claim first, my verdict after it. Evidence: `FACT-CHECK-LOG.md`.

| # | | pdfkit | pdfmake | Puppeteer |
|---|---|--------|---------|-----------|
| L1 | Licence | MIT — **correct** | MIT — **correct** | Apache 2.0 — **correct** |
| L2 | Last release | "3 years ago" — **wrong**: v0.21.0, 20 Nov 2026 | "3 years ago" — **wrong**: v0.3.16, 4 Dec 2026 | "3 weeks ago" — **wrong**: v26.1.0, 9 Dec 2026 |
| L3 | Rendering | "Renders Devanagari and Gujarati correctly" — **correct** | Same — **correct** | Same — **correct** |
| L4 | CVE | "0 CVEs" — **correct** (no NVD CVE for the npm package) | "0 CVEs" — **wrong**: 6 NVD CVEs; v0.3.16 patches them | "0 CVEs" — **partly correct**: package 0 CVEs; Chromium has hundreds |
| L5 | Installation | "Needs a headless browser" — **wrong**: pure JavaScript | "Runs standalone" — **correct** | "Needs a headless browser" — **correct** (downloads Chrome) |
| L6 | Bundle size | "1.5 MB" — **partly correct**: installed 4.7 MB | "19.1 MB with Chromium" — **wrong**: installed 12 MB, no Chromium | "350 MB" — **partly correct**: package 43 KB; install ~696 MB Chrome |
| L7 | GitHub stars | "18k" — **wrong**: 10,743 | "16k" — **wrong**: 12,379 | "89k" — **partly correct**: 95,961 |

**Score:** 9 of 21 correct, 8 wrong, 4 partly correct. Gemini was reliable on licences and rendering, unreliable on maintenance dates, security, install size and stars. Worst: pdfkit and pdfmake looked abandoned.

## What the tests showed

**Rendering (C1).** All three passed: the four sample strings plus a three-row table, compared with the browser — conjuncts (श्री, क्स) and vowel signs match. The developer must supply an Indic font, each script in its own font. Screenshots in `evidence/`.

**Memory (C2) and install (C3).** pdfkit ~100 MB, pdfmake ~100–110 MB per render; installs 4.7 MB and 12 MB — both pass. Puppeteer ~940–995 MB, installs to ~705 MB — fails both (`scripts/measure.js`).

**Security and maintenance (C4, C5).** All three licences allow closed-source commercial use; all maintained (releases 3 weeks, 1 week, 2 days ago). pdfkit clean (0 NVD CVEs); pdfmake six (patched in v0.3.16); Puppeteer's package clean but its Chromium must be updated.

## Recommendation memo

**Recommendation: use pdfkit — conditional on the load test below.**

The five criteria are C1 Indic rendering, C2 peak memory under 600 MB, C3 install well under 500 MB, C4 licence for closed-source commercial use, C5 a release in the last 12 months with no unpatched CVE. pdfkit passes all five on the version tested (v0.21.0, 20 Nov 2026), with the lightest footprint and the fewest known CVEs.

It renders Gujarati and Hindi correctly, but only with the Noto Sans Devanagari and Gujarati fonts bundled and registered — pdfkit ships no Indic font. I verified it by generating the four sample strings ("કુલ રકમ", "कुल राशि", "श्री गणेश टेक्सटाइल्स", "₹12,450.00") plus a three-row table and comparing the PDF with the browser; the श्री and क्स conjuncts match (screenshots in evidence/).

Measured with scripts/measure.js (Node v24.22.1): pdfkit peaked at ~100 MB for one render, including the Node baseline — a single render, not a load test. Install is 4.7 MB for pdfkit plus dependencies; the two Noto fonts (SIL OFL) add to the footprint. v0.21.0 is recent (20 Nov 2026); the library is long-established, so pin the version. NVD (11 Dec 2026): the npm pdfkit package has 0 CVEs — a search result, not proof of safety.

For a 1 GB server doing 2,000 invoices a day with a peak of 300 in ten minutes (the founder's figures), the light footprint decides — assuming renders run one at a time through a queue. At ~100 MB per render there is headroom for Node, the OS and a queue; Puppeteer peaks at ~940–995 MB. But I have not measured throughput, so I cannot say pdfkit sustains 30 a minute — the load test is the condition.

Why not pdfmake? A close second; it passes all five criteria on v0.3.16 too. Its table API is declarative, where pdfkit is manual — easier for invoices. I put it second for one reason: its security record. NVD lists six CVEs against the npm pdfmake package (worst: CVE-2024-25180, RCE; CVE-2026-26801, SSRF; full list in FACT-CHECK-LOG.md), all patched in v0.3.16, so the current version is not known-vulnerable. A history of server-side flaws is a reason to prefer the cleaner record — my judgment. If the team values the declarative tables more, pdfmake is defensible.

Why not Puppeteer? It renders Indic text through the browser's own shaping, and is the most actively maintained (v26.1.0, 9 Dec 2026). But it does not fit the founder's 1 GB server. One render, measured with a fresh browser per invoice (cold launch), peaks at ~940–995 MB including Node and Chromium; install is ~700 MB. A warm browser would use less, but must stay resident. At the peak it risks swapping or killing renders — a tight fit, not a proven impossibility.

**The risk to watch first is fonts, not the library.** The C1 pass depends on bundling and registering the Noto fonts and setting each script in its own font. Get this wrong and the invoice prints boxes instead of words — worse than a crash, because the document looks complete but is unreadable. Before going live, add a render check: generate one invoice with all four sample strings and fail the build if any glyph is missing or any conjunct is wrong. Second risk: no table helper — budget time for the first template.

**Next steps:** pin pdfkit to v0.21.0 (the version tested), bundle the two Noto fonts (SIL OFL), build one invoice template with the render check above, and load-test 300 invoices in ten minutes on the real 1 GB server. If it fails, revisit pdfmake.

## Sources and reproduction

Sources (11–12 Dec 2026): npm registry, GitHub, NVD, Puppeteer install docs. Scripts: `scripts/test-*.js`; memory: `scripts/measure.js`. Outputs: `evidence/`. Full log: `FACT-CHECK-LOG.md`. AI use and critique: `AI-USE-LOG.md`.
