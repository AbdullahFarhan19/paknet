// node docs/presentation/short/source/make.mjs   writes the 5 slides (PowerPoint and PDF) and the script (PDF) again
import { execFileSync } from 'node:child_process'; import { existsSync, mkdirSync } from 'node:fs';
const S = 'docs/presentation/short/source/', T = 'docs/presentation/source/', M = '.cache/deck-media', F = 'node_modules/@fontsource', O = 'docs/presentation/short/PAKNET-5-slides', P = '.cache/ppt/env/bin/python', run = (f, ...a) => execFileSync('node', [f, ...a], { stdio: 'inherit' });
run(S + 'notes.mjs'); run(S + 'build.mjs'); run(T + 'preview.mjs', S, M, '.cache/deck-shots-short', '99', O + '.pdf'); run(S + 'script-pdf.mjs');
if (!existsSync(P)) console.log('PowerPoint skipped. First: python3 -m venv .cache/ppt/env && .cache/ppt/env/bin/pip install python-pptx fonttools brotli');
else { mkdirSync('.cache/ppt', { recursive: true }); run(T + 'measure.mjs', S, '.cache/ppt/measure-short.json'); execFileSync(P, [T + 'powerpoint.py', '.cache/ppt/measure-short.json', S, M, F, O + '.pptx'], { stdio: 'inherit', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }); }
