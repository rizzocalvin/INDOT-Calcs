# INDOT IDM Roadway Calculators

A static website of roadway design calculators based on the INDOT **Indiana Design Manual (IDM)**: the 2013 IDM as revised by the Design Memoranda listed on each chapter. It is plain HTML, CSS and JavaScript with no build step and no network dependencies. It runs by opening `index.html` from disk, and can be hosted on any static web server. The shared copy is on Cloudflare Pages behind an HNTB-only sign-in (see Hosting and sign-in below).

> **Verify before use.** These tools are design aids. Every result must be checked against the current IDM and engineering judgment. They do not replace the design-exception process.

## Calculators

| Section | Page | IDM basis |
|---|---|---|
| Alignment | `alignment/sight-distance.html` | Stopping sight distance, Eq. 42-1.1 and Fig. 42-1A; decision sight distance, Fig. 42-2A; passing sight distance, Fig. 42-3B |
| | `alignment/horizontal-curve.html` | Minimum radius, Eq. 305-3.1 and Figs. 305-4B/C/D/E; curve length, 305-3.02; curve elements, Fig. 305-6B |
| | `alignment/superelevation.html` | Design e from Figs. 305-4B to 4E; runoff, Eq. 305-4.1; tangent runout, Eq. 305-4.2; 2/3–1/3 runoff distribution; shoulders, 305-4.06 |
| | `alignment/hso.html` | Horizontal sight-line offset, Eq. 305-5.1 |
| | `alignment/vertical-curve.html` | Crest and sag K, Figs. 44-3A to 3D; Eqs. 44-3.1 to 44-3.5; geometry, Fig. 44-3F; curve through a fixed point, Fig. 44-3 I |
| Cross Section | `cross-section/design-criteria.html` | Lane and shoulder widths: Ch. 53 (4R), Ch. 55 (3R), Ch. 54 (freeway 3R / partial 4R), Ch. 56 (partial 3R) |
| | `cross-section/cross-slope.html` | Lane, auxiliary-lane and shoulder cross slopes: 45-1.01(02), 45-1.02(05), Figs. 45-1A(1) and 45-1A(2) |
| | `cross-section/curve-widening.html` | 305-3.06 (full-depth shoulders instead of widening; ignore widening of 2 ft or less), using the Green Book 3.3.10 equations |
| | `cross-section/side-slope.html` | Figs. 45-3A to 45-3D; 2:1 policy, 45-3.03; Ch. 49 recoverable-slope rules |
| Intersections | `intersections/isd.html` | Section 46-10, Figs. 46-10A to 46-10J (stop: left, right, crossing; yield; left turn from major road; no control; skew) |
| | `intersections/turn-lane.html` | Taper, deceleration and storage: 46-4.02(02); Figs. 46-4H, 46-4J, 46-4K, 46-4L |
| | `intersections/taper.html` | Fig. 502-2J taper rates; Fig. 46-7A added through lanes |
| Roadside Safety | `roadside/clear-zone.html` | Fig. 49-2A; Kcz, Fig. 49-2B; transition 3.1V, Fig. 49-2C; slope averaging, 49-2.02(02) |
| | `roadside/length-of-need.html` | Eqs. 49-4.1 to 49-4.4; LR and Ls, Fig. 49-4E; minimum lengths, Fig. 49-4E(1); deflections, Fig. 49-4A |
| | `roadside/flare-rate.html` | Fig. 49-4F |
| Maintenance of Traffic | `mot/lane-closure.html` | Tapers, IMUTCD Table 6B-4 and Figs. 503-7D/7E; buffer, IMUTCD Table 6B-2; device spacing, Fig. 503-7F; advance signs, Fig. 503-7B and 503-7.01(03); arrow boards, Fig. 503-7C; staggered shifts, 503-3.04(03) |
| | `mot/temp-signal.html` | One-lane, two-way temporary signal timing, 503-7.04(02) item 6b (Gq = 3 + 2n, yellow, all-red); fixed vs portable, item 3a |
| | `mot/detour-cost.html` | Detour user cost, 503-2.07(02) |
| | `mot/wz-speed.html` | Construction-zone design speed, 503-3.04(01); suggested WZ/WS speed limits, Fig. 503-7A |
| | `mot/wz-width.html` | Work-zone lane, shoulder and offset widths, wide-load signing and capacity triggers, 503-3.04(02) |
| | `mot/dropoff.html` | Drop-off treatment, Fig. 503-3F; construction clear zone, Fig. 503-3E; TCB flare rate, Fig. 503-3C; deflection and terminals, 503-3.05(03) |
| | `mot/temp-curves.html` | Temporary roadway curves, Fig. 503-3B (Method 2); sag K, Fig. 503-3D |
| | `mot/detour-capacity.html` | Detour route capacity, Fig. 503-2A (pages 1 and 2) |

Each page leads with the answer. Results show the key numbers and one overall status (all checks OK, check the notes, or how many checks are not met), plus any failures or warnings. The full results table, the calculation steps, the diagram and the IDM context fold open and closed, and each page remembers which you opened. The diagram starts open; the rest start closed. A slim line under the title lists the IDM chapters and revisions, with "Verify before use", Print and Reset. Printing expands every section.

Each calculator page has:
- inputs and results, with pass/fail or governing-value messages;
- a context section (purpose, when it applies, assumptions, IDM section, figure and equation numbers);
- an inline SVG diagram that redraws as inputs change;
- a verification note and the revision of each IDM chapter used.

A **Calculation steps** card under the results shows every equation, first in symbols and then with the current numbers substituted, updating as you type. Values you entered are orange (click one to jump to its input); earlier results and table values are blue; each step cites its IDM equation, figure or section. The card prints with the page, so it can go in the design file.

Every input has an **i** button that opens a short explanation with a sketch of where the value comes from. The **Input Guide** (`guide.html`) lists every input with its IDM reference, typical values and common mistakes.

Inputs are saved in the URL hash, so a calculation can be bookmarked or shared. Pages print cleanly, and work on phones and in light or dark themes.

## IDM edition and chapter versions used

The values were transcribed from these IDM chapter PDFs (current INDOT versions). The same list is in `data/sources.js` and on the home page.

| Chapter | Title | Latest revision on chapter cover | PDF date |
|---|---|---|---|
| 40 | Basic Design Controls | Sep. 2023 (DM 23-12) | 2025-04-21 |
| 42 | Sight Distance | No design-memo revisions listed | 2025-03-17 |
| 44 | Vertical Alignment | No design-memo revisions listed | 2025-03-17 |
| 45 | Cross-Section Elements | Feb. 2019 (DM 19-01) | 2025-03-17 |
| 46 | Intersections At-Grade | Aug. 2018 (DM 18-18, 18-19) | not embedded |
| 49 | Roadside Safety | Aug. 2017 (DM 17-17) | 2026-11-12 (values from the 2025-03-14 PDF; the 2026 reissue was checked and changes no values) |
| 53 | Geometric Design Tables (New Construction/Reconstruction) | Jul. 2014 (DM 14-10); being rewritten as Ch. 302 | 2025-04-07 |
| 54 | Geometric Design of Existing Freeway (3R) or (4R) Partial Reconstruction | Jun. 2023 (DM 23-06) | 2025-04-07 |
| 55 | Geometric Design of Existing Non-Freeway (3R) | Jun. 2023 (DM 23-06) | 2025-09-30 |
| 56 | Partial 3R Projects | Jun. 2023 (DM 23-06) | 2025-10-01 |
| 305 | Horizontal Alignment (formerly Ch. 43) | Apr. 2025 (DM 25-09) | 2025-12-15 |
| 502 | Traffic Design (Fig. 502-2J, Rev. Aug. 2018) | Apr. 2026 (DM 26-10/26-11) | not embedded |
| 503 | Maintenance of Traffic Design | Jun. 2026 (DM 26-14) | 2026-06-04 |

Where Chapter 503 points to the **2025 Indiana MUTCD** (11th Edition, Dec. 2025), the MOT pages use its Part 6 tables: Table 6B-2 (buffer lengths) and Tables 6B-3 and 6B-4 (taper lengths). INDOT Standard Drawing 801-TCDV-03 also tabulates taper lengths; it was not available, so the pages use the IMUTCD formulas and say to confirm against the drawing.

The chapter numbers in the original scope were approximate; the actual ones are listed above. Horizontal alignment is now **Chapter 305** (the old Chapter 43 was rewritten and renumbered in April 2025).

## Folder layout

```
index.html                 home page
css/style.css              shared styles (light/dark, mobile, print)
js/common.js               page chrome, navigation, input binding, SVG helpers
js/calcs.js                pure calculation functions (browser and Node)
js/calcs-mot.js            maintenance-of-traffic calculation functions (adds to IDMCalc)
js/refs.js                 links IDM references to the in.gov chapter PDFs (page-level)
js/steps.js                calculation steps card and equation renderer (stacked fractions, roots)
js/help.js                 input help: (i) buttons, popup, sketch toolkit, Input Guide renderer
help/defs-*.js             input help text and sketches (common + one file per section; MOT: defs-mot.js + one file per page)
guide.html                 Input Guide: every input with sketch, IDM reference, typical values
data/*.js                  IDM design tables, one file per topic, tagged by chapter/section/figure
alignment/ cross-section/ intersections/ roadside/ mot/   section index pages and calculators
tests/spot-checks.js       checks against IDM worked examples and tables
tests/help-check.js        every input has a help entry; every sketch builds
tools/build_links.py       regenerates data/links.js from the chapter PDFs
functions/_middleware.js   Cloudflare Pages Function: Teams message on each person's first visit of the day
_routes.json               which paths run through the function (static files skip it)
_headers                   Cloudflare response headers (no search indexing)
```

## Page layout (summary first)

`js/common.js` does this for every page, so a page only needs to write its results as before:
- `UI.page()` replaces the chapter chips, verification banner and toolbar with the slim source bar, and folds every `section.card.diagram` (open) and `section.card.context` (closed).
- After each calculation, `UI.foldResults()` moves the `U.stats()` tiles (or, if a page has none, its `gov` rows), an overall status badge, and any `fail`/`warn` messages to the top, and puts everything else in "Result details". Give every page `U.stats()` tiles for its main answers.
- Open and closed choices are kept in `localStorage` per page (only choices that differ from the default). `beforeprint` expands everything.

## IDM reference links

Every IDM reference on the site links to the official chapter PDF on in.gov, opening at the page where it appears: figures (`Figure 53-1`, `Figs. 305-4B/C/D`), sections (`305-4.03`, `Section 46-10.03(01)`), equations (`Eq. 305-4.1`), examples (`Example 44-3.1`) and chapters (`Ch. 53`, `Chapters 53 to 56`). This covers the text, results, calculation steps, input help and the Input Guide. `js/refs.js` finds the references in the page text after each calculation; the URLs and page numbers are in `data/links.js`.

`data/links.js` is generated by `python tools/build_links.py "<folder of chapter PDFs>"`. Page numbers are included only for chapters whose PDF matched the file posted on in.gov when checked (2026-11-29).

**Chapter 49 reissue (12 Nov 2026).** INDOT reposted Chapter 49 with no new Design Memo; the latest is still 17-17, Aug. 2017. It was compared with the 2025-03-14 PDF the values were transcribed from:
- The text changes are editorial: Example 49-2.3 moved, wording and line breaks changed, and the list lettering in 49-3.03 was corrected.
- Figure 49-2A changed only in the whitespace of its notes.
- Every figure page is pixel-identical; each moved 2 pages earlier.
- No value used by the calculators changed. The page numbers for Chapter 49 come from the new PDF.

To update after any revision:
1. Download the new PDF.
2. Compare it with the old one and update `data/` if values changed.
3. Add the chapter to `VERIFIED` in the script.
4. Run the script, listing the folder of the new PDF last.

For figures that are drawings with no text caption, the script places them using the chapter's list of figures; the ones the site cites were checked visually.

## Calculation steps

Each page's `compute()` builds its steps with `IDMSteps` (`js/steps.js`): `W = IDMSteps.start()`, then `W.eq({...})` for equations, `W.lookup({...})` for table reads, `W.check({...})` for pass/fail comparisons, and `W.end()`. The header comment in `js/steps.js` documents the expression helpers (`E.frac`, `E.inp`, `E.val`, and so on), and `alignment/superelevation.html` is the reference example. Steps use the same variables as the results, so they cannot drift from them. When you change a calculation, update its steps in the same function.

## Input help

The help text lives in `help/defs-common.js` (inputs shared by several pages, such as design speed and lane width) and one `help/defs-<section>.js` file per section. The Maintenance of Traffic section has `help/defs-mot.js` for its shared inputs plus one `help/defs-mot-<page>.js` per page. Each file calls `IDMHelp.define(key, {...})` once per input concept and `IDMHelp.pages("<section>/<page>.html", { inputId: key })` to map each input on a page to its entry. The fields and the sketch toolkit are documented at the top of `js/help.js`. In the sketches, orange marks the value the user enters.

When you add an input to a page, add it to that page's map (and a definition if it is new), then run `node tests/help-check.js`. The check fails if any input or dropdown on a calculator page has no help entry.

## Data files and how to update them

All design values live in `data/`. Each file is a plain script that adds to a global `IDM` object; ES modules and `fetch` are not used, so the site works from `file://`. Each table carries its IDM chapter, section, figure and revision.

| File | Contents |
|---|---|
| `data/sources.js` | Chapter titles, revision memos and dates (shown on every page) |
| `data/sight-distance.js` | Figs. 42-1A, 42-2A, 42-3B, 42-3C |
| `data/horizontal.js` | Figs. 305-4A to 305-4G, curve-length and shoulder rules |
| `data/vertical.js` | Figs. 44-3A to 44-3D, minimum lengths, drainage K limits |
| `data/cross-section.js` | Ch. 45 cross slopes, Figs. 45-1A(1)/(2), 45-3A to 45-3D, 305-3.06 widening text |
| `data/intersections.js` | Figs. 46-10A to 46-10J, 46-4H to 46-4L, 46-7A, and Fig. 502-2J (`IDM.taper502`) |
| `data/roadside.js` | Figs. 49-2A, 49-2B, 49-2C, 49-4A, 49-4E, 49-4E(1), 49-4F |
| `data/geometric-4r.js` | All rows and footnotes of Figs. 53-1 to 53-9 |
| `data/geometric-3r.js` | All rows and footnotes of Figs. 55-3A to 55-3H |
| `data/geometric-3r-freeway-partial.js` | Figs. 54-2A, 54-3A, 54-3B and 56-4A to 56-4F |
| `data/mot.js` | Ch. 503: Figs. 503-2A, 503-3B to 3F, 503-7A to 7D, 503-7F and the section rules used; IMUTCD Table 6B-2 and the Table 6B-4 taper formula |

To update after an IDM revision:

1. Get the revised chapter PDF and note the Design Memorandum number and date from its cover page.
2. Edit the affected table in `data/`. Keep values exactly as printed, and update the `figure`, `revision` or `source` fields on the table.
3. Update the chapter entry in `data/sources.js` (`revisions`, `latest`, `pdfDate`). Every page that uses the chapter then shows the new revision.
4. In the geometric-design files, each figure has `columns` (with `table: "main"` or `"alignment"`) and `rows` (with `element`, `section`, `controlling`, `values` keyed by column, optional `key` and parsed `numeric` widths, `notes`), plus `footnotes` and `transcriptionNotes`. The `conventions` object at the top of `geometric-4r.js` and `geometric-3r.js` documents the format; `geometric-3r-freeway-partial.js` follows the same format and lists figures it did not capture in `notCaptured`.
5. Run `node tests/spot-checks.js` (Node 18+). It recomputes IDM tables from their equations, reproduces the IDM worked examples, and checks that every geometric-table row has a value for every column. It exits non-zero on a failure. Add a check for any new example.

If a chapter is renumbered (for example, Ch. 53 moving to Ch. 302), update the chapter keys in `sources.js` and the `chapters` list passed to `IDMUI.page()` in the affected HTML pages.

## Running locally

Open `index.html` in a browser. Or serve the folder:

```
python -m http.server 8765
```

then browse to `http://localhost:8765/`.

## Hosting and sign-in

The shared copy is hosted on **Cloudflare Pages** at `https://indot-calcs.pages.dev/`, behind **Cloudflare Access**:

- **Deploys:** Cloudflare Pages is connected to this GitHub repository (Git integration). Every push to the production branch (`claude/indot-idm-calc-tools-rbhwqy`) redeploys the site in about a minute. Other branches get preview addresses under `*.indot-calcs.pages.dev`. There is no build command; the output directory is the repository root.
- **Sign-in:** visitors enter their email and get a one-time code by email (Access "One-time PIN" login). The Access policy allows only addresses ending in `@hntb.com`. A sign-in lasts 1 week (Access application > Session Duration; the policy uses the application's setting).
- **Coverage:** the Access application covers both `indot-calcs.pages.dev` and `*.indot-calcs.pages.dev`, so preview and per-deployment addresses are locked too.
- **Headers:** `_headers` tells search engines not to index the site.
- **Seats:** the Cloudflare Zero Trust free plan covers 50 users. Each person who signs in uses a seat; remove inactive users under Zero Trust > Users.
- **The repository itself stays public.** Access protects the hosted link, not the source code.
- **Visit alerts in Teams:** `functions/_middleware.js` (a Cloudflare Pages Function) posts a Teams message with the visitor's email, page and time the first time each person opens a page that day. A cookie (`idm_seen`) stops repeat messages. It needs a secret named `TEAMS_WEBHOOK_URL` under Workers & Pages > indot-calcs > Settings > Variables and secrets, holding the URL of a Teams workflow "Post to a channel when a webhook request is received". Without the secret it sends nothing. Changing the secret takes effect on the next deployment. `_routes.json` keeps the CSS, JS and data files from running through the function.
- **GitHub Pages is turned off** (repository Settings > Pages > Source: None), so the old `rizzocalvin.github.io/INDOT-Calcs/` link returns 404. Do not turn it back on, or the site will be public again at that address.

## Spot-check results

`node tests/spot-checks.js` currently reports **591 checks passed, 0 failed**. They include:

- **Figure 42-1A:** every row reproduced from Eq. 42-1.1. Decision sight distance (DSD) maneuvers A and B are reproduced within rounding.
- **Figures 305-4B/C/D:** minimum radii reproduced by Eq. 305-3.1 within 1%. Low-speed Examples 305-4.1 to 305-4.3, the Figure 305-6C curve (T, L, E, M, PC, PT) and Figure 305-5B (HSO = 27 ft) are reproduced.
- **Figures 44-3A and 44-3C:** K values reproduced. Example 44-3.1 is reproduced for stations and low-point station, and Example 44-3.2 for X = 566.24 ft and L = 1480.5 ft.
- **Figures 46-10G, 46-10H, 46-10J and 46-10D:** reproduced from ISD = 1.47 V tg. Deceleration grade factors and storage rules are checked.
- **Figure 49-2A:** the Section 49-2.01 text example (40 ft and 20 ft) is reproduced. So are Examples 49-2.1 (Kcz 1.2, CZc 18 ft, L = 171 ft), 49-2.3 (weighted foreslope 6.8:1, CZADJ 21.5 ft), and 49-4.1 to 49-4.3 (CZ 46/30/38 ft, LR 290/250/290 ft).
- **Chapter 503:** IMUTCD taper formulas against the IDM's 840-ft freeway merge and 420-ft full-shift values, Table 6B-2 buffers, Fig. 503-7F spacing, Fig. 503-7B sign spacing, the one-lane signal iteration, the detour cost equations, Figs. 503-7A, 503-3C, 503-3E and 503-3F lookups, Fig. 503-3B radii (and the note 3 example, e = +0.07), Fig. 503-3D K values, and Fig. 503-2A two-way stop capacities.
- **Geometric design tables:** every row has a value in every column. Figure 53-2 page 1 was also compared cell-by-cell against the PDF image.

## Inconsistencies found in the IDM itself

These are kept as printed in the data, and the affected pages flag them:

- **Equation 42-1.1** is printed as `.147Vt`; the Figure 42-1A values use 1.47Vt.
- **Equations 44-3.4/44-3.5** print `400 + 5.3S`; the Figure 44-3C K values use 400 + 3.5S, which the calculator uses.
- **Figure 44-3D (sag K for DSD)** is computed with DSD²/(120 + 3.5S), as printed on the figure. The US-customary sag equation gives smaller K values. The DSD values for 20 and 25 mph in Figures 44-3B and 44-3D are not in Figure 42-2A, and several of those K values do not follow the stated formula.
- **Example 44-3.1:** the low-point elevation (580.33) and offset table contain arithmetic errors. The Figure 44-3F equations give 579.96, and the calculator follows the equations.
- **Figure 305-4G:** it disagrees with Eq. 305-4.1 in 102 of 384 cells, mostly by 5 ft. Clear misprints: e 6.0% at 40 mph (160 vs 125 ft), e 7.6% at 30 mph (170 vs 140 ft), and e 3.2% at 25 mph (45 vs 55 ft). The calculator uses the equation and shows the table value beside it.
- **Figure 49-2B / Section 49-2.02(01):** the curve-adjustment threshold is 2860 ft in the figure note and 3000 ft in the text.
- **Example 49-2.3:** 100(20)/22 = 90.9%, but it is printed as 92%. The final 21.5 ft is unaffected at the precision shown.
- **Figure 46-10G:** several ISD entries do not follow consistent rounding. For example, 1.47 × 50 × 8.5 = 624.8 ft is printed as 630 ft.
- **Figure 46-7A vs Figure 502-2J:** lane-drop taper rates differ at some speeds (e.g., 55 mph: 60:1 vs 55:1).
- **Storage figures:** the page captioned "Figure 46-4K(1)" in the PDF contains the adjustment-factor table, and the storage chart is on the preceding page.
- **Chapters 53 to 56:** transcription notes cover typos and inconsistencies. Examples: overlapping speed conditions in 53-4 and 55-3C/D footnote 4, the AADT gap at exactly 2000 in 53-3, decision sight distance and ISD values that differ between figures, and mislabeled footnotes. They are stored in each figure's `transcriptionNotes` and shown on the Lane & Shoulder Widths page.
- **Chapter 503:**
  - Figure 503-3B rounds its radii up to the next 10 ft, except two values that are rounded down: 510 ft for the normal crown at 35 mph (calculated 510.4 ft) and 960 ft superelevated at 55 mph (960.3 ft). The page uses the figure values and shows the calculation.
  - Section 503-3.04(01) requires a two-stage speed reduction for reductions over 10 mph (15 mph on a rural interstate); Figure 503-7A note 2 says over 15 mph. The speed page shows both.
  - Section 503-3.05(02) item 3 refers to 503-3.05(06) for pavement drop-offs; drop-offs are 503-3.05(05).
  - The Worksite Added Penalty sign distances in 503-7.01(03) read "½ mile on an interstate or other freeway, 500 ft on freeways or a non-freeway in a rural area"; the lane closure page uses 500 ft for expressways.
  - The terminal test level text in 503-3.05(03) item 7a is garbled by revision marks; the drop-off page uses TL-3 for an interstate or a permanent posted speed of 50 mph or more, otherwise TL-2.
- **Found while writing the input help** (noted in the Input Guide entries where they matter):
  - Section 305-3.03 says Rmin comes from "Equation 305-2.1"; the equation is 305-3.1.
  - Figures 44-3E and 44-3F call the same quantity M "External Distance" and "Mid-ordinate".
  - Section 46-7.0 says DE is acceleration to 5 mph below the average running speed; Figure 46-7A note 1 says 6 mph (the calculator follows the figure).
  - Section 46-4.02(02) uses "exceeds 10%" trucks in item 4 and "10% or more" in item 5.
  - Figure 45-3C notes refer to Section 45-8.0, which does not exist. Section 45-3.02(02) says a rock-cut backslope "should not exceed 1:6".
  - Figure 53-1 footnote 5: item 5a sets left-shoulder usable width equal to paved width; item 5c says paved plus 1 ft for 4 ft or wider.
  - Slope averaging starts at the edge of the shoulder in 49-2.01 item 2 and at the edge of the travel lane in 49-2.02(02); Figure 49-2E prints "12(-0.4)" for 12(-0.04). Example 49-2.2 reads 35 ft where Figure 49-2A gives 30 to 34 ft.
  - Section 49-4.02(04) calls Figure 49-4K "Support Protection"; the figure's title is "Pier Protection".

## Not sourced from the current IDM

- **Curve widening:** the IDM refers to the Green Book (Section 3.3.10) for calculated traveled-way widening and does not reproduce the equations. The page implements the Green Book equations, with lateral clearance C = 2.0/2.5/3.0 ft for 20/22/24-ft roadways. Its vehicle defaults are the WB-65 dimensions from IDM Figure 40-4A (the IDM says the Indiana Design Vehicle is equivalent to the WB-65). Track width u is not in the IDM; the default uses the 8.5-ft overall width. Verify against the Green Book.
- **Storage chart:** the signalized storage-length chart (the graph labeled Figure 46-4K in the PDF) is a graph and was not digitized. The page accepts a value read from it and applies the tabulated adjustment factor.
- **Not tabulated by the IDM:**
  - Kcz for design speeds below 40 mph: the 40 mph column is used and flagged.
  - Flare rates above 65 mph: the 65 mph rates are used and flagged.
  - Figure 46-4J deceleration lengths outside 25 to 60 mph.
  - Figure 49-4E runout lengths at 35 and 65 mph: interpolated, as the IDM does in Example 49-4.1.
- **Maintenance of Traffic pages:** each page labels its own assumptions. The main ones:
  - Taper lengths use the IMUTCD Table 6B-4 formulas; INDOT Standard Drawing 801-TCDV-03 was not available to compare.
  - The buffer uses the taper's basis speed without the 10-mph truck increase.
  - A double lane closure separates the two merge tapers by 2L (IMUTCD TA-37).
  - Device counts are estimates.
  - Temporary signal greens are kept in whole seconds, and the cycle is taken as G1 + G2 + 2(Y + AR).
  - The clear distance behind a barrier, when not entered, assumes a 2-ft barrier base.
  - Two-way stop capacities are interpolated between the Figure 503-2A rows.
  - Truck passenger-car equivalents (default 2.0) come from the HCM.
- **Truck right turns from a stop:** the IDM tabulates passenger cars only. The page uses the Figure 46-10H(1) crossing gaps for trucks turning right.
- **Not covered:** unsymmetrical vertical curves (Figure 44-3H), the outside-of-curve graphical length-of-need method (Figure 49-4H), the barrier-warrant embankment charts (Figures 49-3B/3C), and the divided-highway trailing-end layout (Figure 49-4J). The pages point to the figures.
- **Input help entries marked "Not defined by the IDM":** curve-widening track width, wheelbases, front overhang and front-overhang wheelbase (Green Book method), and the turn-lane truck length for storage (the IDM asks for room for one truck but gives no length; Figure 40-4A lengths are quoted).
