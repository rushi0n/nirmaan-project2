# Which PDF library for a GST invoicing tool?

**For:** a founder in Surat building a closed-source commercial GST invoicing tool (Node.js 20, 1 GB RAM server, 2,000 invoices/day, peak 300 in 10 minutes, six-person team). **Question:** Gemini compared pdfkit, pdfmake and Puppeteer; I checked every row against a primary source or a test I ran. **Method:** npm registry, GitHub and NVD for each library, the Puppeteer install docs, then one Node script per library rendering the four sample strings and a three-row table with Noto Sans Devanagari/Gujarati fonts, compared against the same strings in a browser, with peak memory measured. Node v24.22.1 used. Checked 11–12 Dec 2026.

## Five pass/fail criteria (from the founder's requirements)

| # | Criterion | Pass mark |
|---|-----------|-----------|
| C1 | Indic text renders correctly | Indic conjuncts and vowel signs match the browser |
| C2 | Peak memory for one render | Under 600 MB |
| C3 | Install footprint fits a 1 GB server | Install well under 500 MB |
| C4 | Commercial use allowed | Licence permits closed-source commercial use, no fee or disclosure |
| C5 | Maintained, patched security record | Release in last 12 months; no unpatched CVE in shipped version |

## Verified comparison table

Gemini's claim first, my verdict after it. Evidence: `FACT-CHECK-LOG.md`.

| # | | pdfkit | pdfmake | Puppeteer |
|---|---|--------|---------|-----------|
| L1 | Licence | MIT — **correct** | MIT — **correct** | Apache 2.0 — **correct** |
| L2 | Last release | "3 years ago" — **wrong**: v0.21.0, 20 Nov 2026 | "3 years ago" — **wrong**: v0.3.16, 4 Dec 2026 | "3 weeks ago" — **wrong**: v26.1.0, 9 Dec 2026 |
| L3 | Rendering | "Renders Devanagari and Gujarati correctly" — **correct** (tested) | Same — **correct** (tested) | Same — **correct** (tested) |
| L4 | CVE | "0 CVEs" — **correct** (no NVD CVE for the npm package) | "0 CVEs" — **wrong**: 6 NVD CVEs; v0.3.16 patches them | "0 CVEs" — **partly correct**: package 0 CVEs; Chromium has hundreds |
| L5 | Installation | "Needs a headless browser" — **wrong**: pure JavaScript | "Runs standalone" — **correct** | "Needs a headless browser" — **correct** (downloads Chrome) |
| L6 | Bundle size | "1.5 MB" — **partly correct**: installed 4.7 MB | "19.1 MB with Chromium" — **wrong**: installed 12 MB, no Chromium | "350 MB" — **partly correct**: package 43 KB; install ~696 MB Chrome |
| L7 | GitHub stars | "18k" — **wrong**: 10,743 | "16k" — **wrong**: 12,379 | "89k" — **partly correct**: 95,961 |

**Score:** 9 of 21 correct, 8 wrong, 4 partly correct. Gemini was reliable on licences and rendering, unreliable on maintenance dates, security, install size and stars. Worst: pdfkit and pdfmake looked abandoned ("3 years ago") when both released within three weeks.

## What the tests showed

**Rendering (C1).** All three passed. I rendered the four sample strings plus a three-row table and compared each PDF with the browser. Conjuncts (श्री, क्स) and vowel signs match in all three. Two gotchas: the developer must supply an Indic font (built-in PDF fonts cannot render Devanagari or Gujarati), and each script needs its own font. Screenshots in `evidence/`.

**Memory (C2) and install (C3).** pdfkit peaked at ~100 MB and pdfmake at ~100–110 MB per render; installs are 4.7 MB and 12 MB — both pass. Puppeteer peaked at ~940–995 MB and installs to ~705 MB — it fails both on a 1 GB server. Measured with `scripts/measure.js`.

**Security and maintenance (C4, C5).** All three licences allow closed-source commercial use; all are maintained (releases 3 weeks, 1 week, 2 days ago). On CVEs, pdfkit is clean (0 NVD CVEs); pdfmake has six (patched in v0.3.16, but two are server-side SSRF/RCE); Puppeteer's package is clean but its Chromium must be kept updated.

## Recommendation memo

**Recommendation: use pdfkit.**

pdfkit passes all five criteria, and has the cleanest record. It renders Gujarati and Hindi correctly, peaks at 100 MB per invoice, installs to 4.7 MB, is MIT-licensed for closed-source commercial use, was released three weeks ago, and has no known CVE in the npm package. For a 1 GB server doing 2,000 invoices a day with a month-end peak of 300 in ten minutes, the light footprint is the deciding factor: there is headroom for Node, the operating system and a queue, where Puppeteer would already be using nearly the whole machine for one render.

Why not pdfmake? It is a close second and the easiest to write tables in, because its API is declarative — you describe a table and it lays it out, where pdfkit makes you draw the lines and position the text yourself. It also passes all five criteria on the current version. I still put it second for one reason: its security record. The NVD lists six CVEs against pdfmake, including server-side request forgery and remote code execution in the 0.3.x line. The latest version patches them, but a library that has needed repeated security patches for server-side flaws is a riskier dependency for a commercial tool that handles customer and tax data. If the team values the declarative table API more than that difference, pdfmake is a defensible choice — but then pin the version, subscribe to its security advisories, and upgrade on every patch release.

Why not Puppeteer? It renders text perfectly and is the most actively maintained of the three, but it fails on the founder's own hardware. One invoice render peaks at roughly 940–995 MB of memory, and the install downloads roughly 700 MB of browser binaries. On a 1 GB server that leaves almost nothing for anything else, and at the month-end peak the server would be swapping or killing renders. Puppeteer is the right tool when the server is bigger or the layout is a web page you already have; here it is the wrong fit for the machine.

**The risk to watch first is fonts, not the library.** pdfkit ships no Indic font and the built-in PDF fonts cannot render Devanagari or Gujarati at all. The team must bundle the Noto Sans Devanagari and Gujarati fonts, register them, and set each script in its own font — Hindi in Devanagari, Gujarati in Gujarati, English and the rupee sign in a Latin font. Get this wrong and the invoice prints boxes instead of words, which is worse than a crash because it looks like the invoice was generated. Before going live, add a render check to the test suite: generate one invoice with all four sample strings, render it, and fail the build if any expected glyph is missing. The second risk is that pdfkit has no table helper, so budget time for the first invoice template — the layout code is manual, and the team should treat that template as a shared component, not copy it per invoice type.

**Next steps:** pin pdfkit to v0.21.0, bundle the two Noto fonts, build one invoice template with the render check above, and load-test 300 invoices in ten minutes on the real 1 GB server before committing.

## Sources and reproduction

Sources (11–12 Dec 2026): npm registry, GitHub, NVD, Puppeteer install docs. Scripts: `scripts/test-*.js`; memory: `scripts/measure.js`. Outputs: `evidence/`. Full log: `FACT-CHECK-LOG.md`. AI use and memo critique: `AI-USE-LOG.md`.
