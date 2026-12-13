// node docs/presentation/source/make.mjs   writes PAKNET-slides.html, .pdf and .pptx again (the clips are in .cache/deck-media)
import { execFileSync } from 'node:child_process'; import { existsSync, mkdirSync } from 'node:fs';
const S = 'docs/presentation/source/', M = '.cache/deck-media', F = 'node_modules/@fontsource', O = 'docs/presentation/PAKNET-slides', P = '.cache/ppt/env/bin/python', run = (f, ...a) => execFileSync('node', [S + f, ...a], { stdio: 'inherit' });
run('notes.mjs'); run('build.mjs'); run('offline.mjs', M, F, O + '.html'); run('preview.mjs', S, M, '.cache/deck-shots', '99', O + '.pdf');
if (!existsSync(P)) console.log('PowerPoint skipped. First: python3 -m venv .cache/ppt/env && .cache/ppt/env/bin/pip install python-pptx fonttools brotli');
else { mkdirSync('.cache/ppt', { recursive: true }); run('measure.mjs', S, '.cache/ppt/measure.json'); execFileSync(P, [S + 'powerpoint.py', '.cache/ppt/measure.json', S, M, F, O + '.pptx'], { stdio: 'inherit', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }); }
