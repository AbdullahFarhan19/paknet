# The presentation

11 slides, about 4 minutes 50 seconds. Syed Muhammad Nadey Ali speaks on slides 1 to 4, Maarij Moeen on 5 to 7, Abdullah Farhan on 8 to 11.

| File | What it is |
|---|---|
| `PAKNET-slides.pptx` | **For PowerPoint.** The clips are inside and start by themselves, the script is in the notes, and every word can be changed. Right arrow: next. Slide 10 needs two presses more. If you press before the list on slide 4 is complete, it only completes the list. |
| `PAKNET-slides.html` | The same slides for a laptop without PowerPoint. Open it in Chrome. It needs no internet. F: full screen. Right arrow or a click: next. Left arrow: back. R: play the slide again. |
| `PAKNET-slides.pdf` | The same slides without motion, to print or to send |
| `PAKNET-script.docx` | What each speaker says, with times |
| `one-web-page.pcap` | The capture on slide 5. Open it in Wireshark. |

Online: the [slides](https://claude.ai/artifact/HHMA3MmYrP6vk17RWZ6KRS) (with speaker notes) and the [script](https://claude.ai/artifact/Tpxrq5s2a5iUdTeBxXNTbK).

## Where the facts come from
- The night of 24 February 2008: [RIPE NCC](https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/) and [Renesys at NANOG 43](https://archive.nanog.org/meetings/nanog43/presentations/Brown_youtube_light_N43.pdf). 18:47 UTC is 11:47 pm in Pakistan.
- The TCP line, 0.05 s and 7.24 s, 156 and 149 routes, 0.02 ms, 5 and 0 companies: measured in PAKNET.
- The style of the slides (one sentence, one picture, no lists): the [assertion-evidence method](https://writing.engr.psu.edu/research.html) of Michael Alley, Penn State.

## Change something
The names, the words and the times are in `source/script.mjs`, the slides in `source/build.mjs`. Then:

```bash
node docs/presentation/source/make.mjs
```

This writes the HTML, the PDF and the PowerPoint file again, so changes made by hand in PowerPoint are lost: save such a file under another name. The PowerPoint file needs Python once: `python3 -m venv .cache/ppt/env && .cache/ppt/env/bin/pip install python-pptx fonttools brotli`. `source/measure.mjs` measures the finished slides in the browser, and `source/powerpoint.py` builds them again from real text boxes, shapes and a real chart.

The online slides are a copy of `source/project/`. They have to be updated there too.
