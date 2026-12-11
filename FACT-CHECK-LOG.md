# Fact-check log — Gemini comparison of pdfkit, pdfmake and Puppeteer

**Checked:** 11–12 Dec 2026. **Checker:** Rushikesh Kushare (with Muse).
**Verdicts:** correct / wrong / partly correct / not verifiable.
**Primary sources only:** npm registry, GitHub (licence files, releases, API), NVD, Puppeteer docs, and my own test runs. No claim rests on a summary or a search snippet.

**Summary:** 9 correct, 8 wrong, 4 partly correct out of 21.

## L1 — Licence

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | MIT | **correct** | npm registry `license: MIT`; GitHub `foliojs/pdfkit` LICENSE file ("MIT LICENSE, Copyright (c) 2014 Devon Govett"); GitHub API `license.spdx_id: MIT`. |
| pdfmake | MIT | **correct** | npm registry `license: MIT`; GitHub `bpampuch/pdfmake` LICENSE file on master ("The MIT License (MIT), Copyright (c) 2014-2015 bpampuch, 2016-2026 liborm85"). Note: the GitHub API returned `license: NOASSERTION` (a detection miss); the LICENSE file itself is MIT, so the claim stands. |
| Puppeteer | Apache 2.0 | **correct** | npm registry `license: Apache-2.0`; GitHub `puppeteer/puppeteer` LICENSE file (Apache License, Version 2.0, January 2004); GitHub API `license.spdx_id: Apache-2.0`. |

## L2 — Last release

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | 3 years ago | **wrong** | Latest v0.21.0 published 20 Nov 2026 (npm `time["0.21.0"]` = 2026-11-20T03:58:22Z; GitHub release v0.21.0 published 2026-11-20T04:48:30Z). That is ~3 weeks ago, not 3 years. |
| pdfmake | 3 years ago | **wrong** | Latest v0.3.16 published 4 Dec 2026 (npm `time["0.3.16"]` = 2026-12-04T17:02:56Z; GitHub release 0.3.16 published 2026-12-04T16:59:28Z). That is ~1 week ago, not 3 years. |
| Puppeteer | 3 weeks ago | **wrong** | Latest v26.1.0 published 9 Dec 2026 (npm `time["26.1.0"]` = 2026-12-09T11:53:22Z; GitHub release browsers-v3.3.2 published 2026-12-09T11:49:04Z). That is ~2 days ago, not 3 weeks. Directionally "recent" but the figure is wrong. |

## L3 — Rendering (Devanagari and Gujarati)

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | Renders Devanagari and Gujarati correctly | **correct** | My test (`scripts/test-pdfkit.js`, Noto Sans Devanagari/Gujarati fonts) rendered "કુલ રકમ", "कुल राशि", "श्री गणेश टेक्सटाइल्स", "₹12,450.00" plus a 3-row table. The PDF (`evidence/pdfkit-invoice.pdf`) matches the browser reference (`evidence/browser-reference.png`): the श्री and क्स conjuncts are proper ligatures and vowel signs are placed correctly (confirmed by 3x magnification of the title, `evidence/title-pdfkit.png`). One open GitHub issue asks about Hindi support (#1140, open), but the current version renders it correctly. |
| pdfmake | Renders Devanagari and Gujarati correctly | **correct** | My test (`scripts/test-pdfmake.js`, same fonts) rendered the same strings and table. The PDF (`evidence/pdfmake-invoice.pdf`) matches the browser reference; the श्री ligature is confirmed by magnification (`evidence/shri-pdfmake.png`). pdfmake uses pdfkit's engine, so the shaping is the same. One closed Gujarati issue (#643). |
| Puppeteer | Renders Devanagari and Gujarati correctly | **correct** | My test (`scripts/test-puppeteer.js`, headless Chromium) rendered the same strings and table. The PDF (`evidence/puppeteer-invoice.pdf`) is the browser rendering and is correct. Two closed issues about Unicode fonts in PDFs (#7401, #3668) do not affect the current version. |

**Caveat (applies to all three):** the developer must supply an Indic font and set each script in its own font. The built-in PDF fonts cannot render Devanagari or Gujarati, and no single font covers Devanagari, Gujarati and Latin — English set in an Indic font comes out as boxes. I hit this in my first run and fixed it by adding a Latin font (DejaVu Sans) for English text; see `AI-USE-LOG.md`.

## L4 — CVE

| Library | Gemini claim | Verdict | Evidence (11–12 Dec 2026) |
|---------|-------------|---------|---------------------------|
| pdfkit | 0 CVEs | **correct** | NVD keyword search for "pdfkit" returned 7 CVEs, but none applies to the npm `pdfkit` package (foliojs/pdfkit). CVE-2022-25765 is the **Ruby** pdfkit gem (CPE `...:pdfkit:...:ruby:*`, references to `pdfkit.rb`); CVE-2007-2405 and CVE-2013-0971 are Apple PDFKit; CVE-2013-1607 is the Ruby gem; CVE-2006-0301/1244 are xpdf/poppler; CVE-2026-109603 is Frappe. The npm package has 0 NVD CVEs. |
| pdfmake | 0 CVEs | **wrong** | NVD lists 6 CVEs against the npm `pdfmake` package: CVE-2022-46161, CVE-2024-25180 (RCE, 0.2.9), CVE-2025-11362 (0.3.0-beta.1 to before 0.3.0-beta.17), CVE-2026-26801 (SSRF, 0.3.0-beta.2–0.3.5), CVE-2026-114491 (0.3.8 before 0.3.12), CVE-2026-119743 (before 0.3.14). The latest v0.3.16 patches the known ones, so the current version is not known-vulnerable — but the claim that the library has "0 CVEs" is false. |
| Puppeteer | 0 CVEs | **partly correct** | NVD keyword search for "puppeteer" returned 8 CVEs, but none is in the `puppeteer` npm package itself: CVE-2024-36527 is the separate `puppeteer-renderer` package, and the rest are applications that embed Puppeteer (Flowise, Huly). So the package itself has 0 CVEs. However, Puppeteer downloads Chromium, which has hundreds of CVEs; the founder's CVE exposure is Chromium's, and it is patched only by updating Puppeteer. The bare "0 CVEs" hides that. |

## L5 — Installation

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | Needs a headless browser | **wrong** | pdfkit is pure JavaScript. npm dependencies: `fflate`, `png-js`, `fontkit`, `linebreak`, `@noble/hashes`, `@noble/ciphers`. No browser, no binary. I installed and ran it with no browser present. |
| pdfmake | Runs standalone | **correct** | pdfmake is pure JavaScript. npm dependencies: `pdfkit`, `xmldoc`, `linebreak`, `@noble/hashes`, `@pdfmake/svg-to-pdfkit`. No browser. I installed and ran it with no browser present. |
| Puppeteer | Needs a headless browser | **correct** | Puppeteer docs (`pptr.dev/guides/installation`, v26.1.0): "When you install Puppeteer, it automatically downloads a recent version of Chrome for Testing (~170MB macOS, ~282MB Linux, ~280MB Windows) and a `chrome-headless-shell` binary." The docs also state `puppeteer-core` "will not download Chrome when installed" and is for when you manage the browser yourself. My install downloaded both binaries (see L6). |

## L6 — Bundle size

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | 1.5 MB | **partly correct** | npm `dist.unpackedSize` for v0.21.0 = 4,832,337 bytes (~4.8 MB); installed `node_modules/pdfkit` = 4.7 MB. The 1.5 MB figure is the right order of magnitude but understates the installed package by ~3x (it may be the compressed tarball or an older version). |
| pdfmake | 19.1 MB with Chromium | **wrong** | npm `dist.unpackedSize` for v0.3.16 = 12,112,898 bytes (~12.1 MB); installed `node_modules/pdfmake` = 12 MB. The figure is wrong, and "with Chromium" is wrong — pdfmake does not use Chromium at all (see L5). |
| Puppeteer | 350 MB | **partly correct** | npm `dist.unpackedSize` for v26.1.0 = 43,250 bytes (~43 KB) — the package itself is tiny. But `npm install puppeteer` downloaded Chrome for Testing (414 MB) + chrome-headless-shell (282 MB) = ~696 MB in `~/.cache/puppeteer`, plus ~9 MB in `node_modules`. The 350 MB figure is roughly one browser binary, but the real total download is ~696 MB, about double the claim. |

## L7 — GitHub stars

| Library | Gemini claim | Verdict | Evidence (11 Dec 2026) |
|---------|-------------|---------|------------------------|
| pdfkit | 18k | **wrong** | GitHub API `foliojs/pdfkit`: 10,743 stars. The claim overstates it by ~68%. |
| pdfmake | 16k | **wrong** | GitHub API `bpampuch/pdfmake`: 12,379 stars. The claim overstates it by ~29%. |
| Puppeteer | 89k | **partly correct** | GitHub API `puppeteer/puppeteer`: 95,961 stars. Right scale and ranking (largest by far), but the figure is stale — the current count is ~96k, not 89k. |

## Test measurements (my own runs, 11 Dec 2026)

Machine: this VM (Linux, 6 GB RAM). Node v24.22.1, npm 10.9.4. Method: `scripts/measure.js` polls `/proc` every 50 ms and sums the RSS of the Node process plus all descendants; each script also logs its own `process.memoryUsage()`.

| Library | Peak total RSS (one render) | Install footprint | Output PDF |
|---------|----------------------------|-------------------|------------|
| pdfkit | 100–101 MB | 4.7 MB (`node_modules/pdfkit`) | `evidence/pdfkit-invoice.pdf` (40 KB) |
| pdfmake | 99–110 MB | 12 MB (`node_modules/pdfmake`) | `evidence/pdfmake-invoice.pdf` (39 KB) |
| Puppeteer | 937–995 MB (three runs: 937, 984, 995) | ~705 MB (43 KB package + ~696 MB Chrome in `~/.cache/puppeteer`) | `evidence/puppeteer-invoice.pdf` (55 KB) |

Fonts used: Noto Sans Devanagari Regular/Bold and Noto Sans Gujarati Regular/Bold from `/usr/share/fonts/truetype/noto/` (the Google Fonts families the brief names), plus DejaVu Sans Regular/Bold for Latin text (verified to contain U+20B9 ₹). The `₹` sign and Latin digits render in the Noto Indic fonts; English labels were set in DejaVu Sans because the Noto Indic fonts have no Latin glyphs.
