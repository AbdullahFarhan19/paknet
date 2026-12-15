# Where things stand

Done
- The network, the consoles, the Wireshark files, 51 scenarios, the four views, all screens, tips, About.
- Checked: `npm test` 82/82, `npm run check:wireshark` all captures, `npm run check:site` at 1280×720, 1440×900 and 1728×1080.
- Old code removed here. It is in the tag `globe-version-dec3` and in the folder `paknet-globe-version (saved 3 Dec)` next to this one.

After the site, done
- Packet Tracer: the nine cities are built in `docs/packet-tracer/PAKNET.pkt` (Packet Tracer 9.0.1). Cisco's routes are the same as ours: 156 of 156, after the cut Multan to Lahore 149 of 149, and 4 of 4 `tracert` runs. Their answers are in `cisco-output/`, and `npm test` compares them every time. What to show and what may be asked: `docs/packet-tracer/README.md`.
- Experiments and charts: `scripts/experiments.mjs`, `scripts/charts.py`, `docs/results/`. Pictures: `docs/pictures/` (`scripts/pictures.mjs`).
- New Word report: `docs/PAKNET-report-new.docx` (`scripts/report.mjs`). The names are missing; page breaks not checked in Word. The old report with the author's edits is untouched.

Online since 3 December 2026: https://snadishah.github.io/paknet-live/ (repository `snadishah/paknet-live`, the three files of `dist/`; the old site is its tag `globe-version-dec3`). `main` is the new version; the old code is the tag `globe-version-dec3`.

Checked on 3 December 2026: 79 tests, Wireshark, a visitor with a real mouse at three sizes, 354 button presses, and about 4,500 looks for overlapping text.

Still to do (the deadline of 5 December was extended; the new date is not known yet)
1. The report (the author will say when).
2. Viva sheet.
3. The author: names in the new Word report (on the slides and in the script they are done), and a look at its page breaks. Try the Packet Tracer file once alone before the viva.

Added on 3 December 2026, late
- **Muzaffarabad** is the 12th city (router `muz`, network 198.18.12.0/24, one cable to Islamabad). It stands last in `CITIES` and `LINKS`, because the place in these lists gives the router ids and the cable addresses. The nine cities in Packet Tracer are not touched by it.
- The map and the globe colour **all of Jammu and Kashmir**, with the Line of Control as a dashed line and the words "Jammu and Kashmir (disputed)". The author chose this (close to Pakistan's official map). Data: `scripts/fetch-kashmir.mjs`, then the two `bake` scripts.
- Scenario 51, "A city with only one cable" (`single` in `src/labs/ch5.js`).
- Cable names that should be hidden lay in the top left corner of the globe. Fixed in `src/world/tags.js`; `check:text` now reports any label that was never put in its place.

Good to know
- `.cache/` (not in git) has the downloaded map tiles and small test tools: `.cache/tour.mjs` plays scenarios and makes picture sheets.
- A cost in OSPF counts for one direction. Lahore to Quetta goes through Peshawar, not Sukkur (152 against 154).

Added on 4 December 2026
- **Slides and script** for three speakers, about 4 min 50 s: `docs/presentation/` (start with its `README.md`). `PAKNET-slides.pptx` is the file to show (checked in PowerPoint for Mac, not on Windows), `PAKNET-slides.html` is the same for Chrome. Names, words and times are in `source/script.mjs`; `node docs/presentation/source/make.mjs` writes the HTML, the PDF and the PowerPoint file again. The clips are in `.cache/deck-media/` (not in git) and were filmed from the app with `source/film.mjs` and `source/shots.mjs`.
- Fixed on 6 December: our router console now answers `show ip route ospf` (and `connected`, `static`, `rip`) like Cisco.

Added on 13 December 2026
- **The short talk** that Ms. Maryam Sajjad asked for (at most 5 slides, 2 to 3 minutes, then the demo): `docs/presentation/short/`. `PAKNET-5-slides.pptx` (checked in PowerPoint for Mac) and `PAKNET-script-2-minutes.pdf` (the words, the demo steps and short answers). Nadey: slides 1 and 2, Maarij: slide 3, Abdullah: slides 4 and 5.

Added on 15 December 2026
- **Phones work.** The last slide has a QR code, so the site now has a phone layout: upright, everything lies full width (the map above, the panel, the bar of two rows at the bottom; lists and cards open as sheets above the bar; a touch on a panel's title folds it down). On its side, the panel is on the right and the bar full width. Two fingers step in or out. `npm run check:phone` takes pictures of every screen at six phone sizes (`.verify/phone/`).
- **The demo walkthrough** (8 stops, about 7 minutes, with Cisco Packet Tracer as stop 6) is page 2 of `docs/presentation/short/PAKNET-script-2-minutes.pdf`; its words are in `source/script.mjs` (`WALK`).
