# The short talk

What Ms. Maryam Sajjad asked for: at most 5 slides, not wordy, 2 to 3 minutes, then the demo. The first slide has the names and the project title.

| File | What it is |
|---|---|
| `PAKNET-5-slides.pptx` | **The file to show.** The clips start by themselves and each speaker's words are in the notes. Right arrow: next. On slide 3, a press before its list is complete only completes the list. |
| `PAKNET-5-slides.pdf` | The same slides without motion |
| `PAKNET-script-2-minutes.pdf` | Who says what (about 1 min 45 s of speaking), the demo in three steps, and short answers if ma'am asks |

Syed Muhammad Nadey Ali: slides 1 and 2. Maarij Moeen: slide 3. Abdullah Farhan: slides 4 and 5.

## Change something
The words are in `source/script.mjs`, the slides in `source/build.mjs`. The colours and the tools come from the long talk in `../source/`. Then:

```bash
node docs/presentation/short/source/make.mjs
```

It needs the clips in `.cache/deck-media` and, for PowerPoint, the Python setup described in `../README.md`.
