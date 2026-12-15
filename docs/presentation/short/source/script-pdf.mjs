// node docs/presentation/short/source/script-pdf.mjs   writes PAKNET-script-2-minutes.pdf: who says what, the demo stop by stop, and short answers
import { chromium } from 'playwright'; import { writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { NAMES, SHORT, READY, WALK, SHORTER, ASKED } from './script.mjs'; import { rows } from './notes.mjs';
const OUT = 'docs/presentation/short/PAKNET-script-2-minutes.pdf', SHOTS = '.cache/deck-shots-short', FONT = 'node_modules/@fontsource/overpass/files/overpass-latin-';
const url = f => pathToFileURL(resolve(f)).href, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TITLES = { title: 'Names and project title', map: 'What PAKNET is', zoom: 'Zoom in, open a packet', cut: 'A cable breaks', end: 'Now, the demo' };
const COLOR = ['#01411c', '#1463a5', '#9a6408'], first = n => SHORT[n - 1];
const SMALL = '.cache/ppt/script-thumbs'; mkdirSync(SMALL, { recursive: true });
const shots = rows.map((r, i) => { const big = `${SHOTS}/${String(i + 1).padStart(2, '0')}-${r.id}.png`, small = `${SMALL}/${r.id}.jpg`; if (existsSync(big)) execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', '-Z', '480', big, '--out', small], { stdio: 'ignore' }); return small; });
const mine = n => rows.filter(r => r.who === n), span = n => { const m = mine(n); return `${m[0].from} to ${m.at(-1).to}`; }, slidesOf = n => mine(n).map(r => r.n).join(' and ');
const total = rows.at(-1).to, bold = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const secs = t => { const [m, s] = t.split(':').map(Number); return m * 60 + s; }, demo = WALK.reduce((a, w) => a + secs(w.time), 0), stopsOf = n => WALK.map((w, i) => (w.who === n ? i + 1 : 0)).filter(Boolean);

const face = w => `@font-face{font-family:Overpass;font-weight:${w};src:url(${url(FONT + w + '-normal.woff2')})}`;
const css = `${[400, 600, 700, 800].map(face).join('')}
@page{size:A4;margin:14mm 15mm 14mm}
*{box-sizing:border-box;margin:0}
body{font-family:Overpass,Arial,sans-serif;color:#12261d;font-size:11.5pt;line-height:1.42}
.top{display:flex;align-items:center;gap:16px;margin-bottom:12px}
.sign{background:#01411c;padding:4px;border-radius:9px}.sign b{display:block;border:2px solid #f7faf8;border-radius:6px;padding:7px 12px 3px;color:#f7faf8;font-size:20pt;font-weight:800;letter-spacing:1px;line-height:1}
h1{font-size:17pt;font-weight:800;line-height:1.15}.sub{color:#45574f;font-size:10pt}
.who{display:flex;gap:8px;margin:4px 0 14px}
.person{flex:1;border-radius:8px;padding:8px 10px 6px;background:#eef4f0;border-left:5px solid}
.person b{display:block;font-size:10.5pt}.person span{font-size:9.5pt;color:#45574f}
.slide{display:flex;gap:14px;padding:11px 0;border-top:1.5px solid #c9d3ce;break-inside:avoid}
.slide img{width:150px;height:84px;border-radius:5px;flex:none;object-fit:cover;border:1px solid #c9d3ce}
.meta{display:flex;align-items:baseline;gap:8px;margin-bottom:3px}
.chip{color:#fff;font-size:8.5pt;font-weight:700;border-radius:4px;padding:2px 6px 0}
.meta .t{font-weight:800;font-size:10.5pt}.meta .time{margin-left:auto;color:#45574f;font-size:9.5pt;white-space:nowrap}
.say{font-size:12pt;line-height:1.45}
.total{margin:6px 0 0;padding:8px 12px 6px;border-radius:8px;background:#ffc400;font-weight:700;font-size:10.5pt;break-inside:avoid}
h2{font-size:13pt;font-weight:800;margin:16px 0 6px;color:#01411c}
h2.next{break-before:page;margin-top:0}
ol{padding-left:0;list-style:none;counter-reset:s}ol li{display:flex;gap:10px;margin:5px 0;break-inside:avoid}
ol li .chip{flex:none;height:fit-content;margin-top:2px;width:64px;text-align:center}
ol li span:last-child{font-size:12pt}
.ready{background:#eef4f0;border-radius:8px;padding:8px 12px 6px;margin:2px 0 10px;font-size:10pt}.ready b{display:block;font-size:10.5pt;margin-bottom:2px}.ready li{margin:2px 0 2px 16px}
.stop{display:flex;gap:12px;padding:8px 0 7px;border-top:1.5px solid #c9d3ce;break-inside:avoid}.stop .n{flex:none;width:26px;height:26px;border-radius:50%;background:#01411c;color:#fff;font-weight:800;font-size:11pt;display:grid;place-items:center;padding-top:2px}
.stop .do{font-size:10.5pt;line-height:1.42}.stop .do b{font-weight:700}.stop .said{font-size:10.5pt;color:#01411c;font-weight:600;margin-top:3px}.stop .said::before{content:'Say: ';color:#45574f;font-weight:400}
.short{margin:8px 0 0;padding:7px 12px 5px;border-radius:8px;background:#ffc400;font-weight:700;font-size:10pt;break-inside:avoid}
.qa{display:grid;grid-template-columns:1fr 1.5fr;gap:5px 14px;font-size:10.5pt;break-inside:avoid}.qa b{font-weight:700}
.tip{margin-top:12px;color:#45574f;font-size:9.5pt}`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PAKNET: the 2-minute script</title><style>${css}</style></head><body>
<div class="top"><div class="sign"><b>PAKNET</b></div><div><h1>The 2-minute script</h1><p class="sub">Computer Networks, Ms. Maryam Sajjad, SEECS, NUST. 5 slides, then the demo.</p></div></div>
<div class="who">${[1, 2, 3].map(n => `<div class="person" style="border-color:${COLOR[n - 1]}"><b>${esc(NAMES[n - 1])}</b><span>Slide ${slidesOf(n)}, ${span(n)}</span></div>`).join('')}</div>
${rows.map((r, i) => `<div class="slide">${existsSync(shots[i]) ? `<img src="${url(shots[i])}" alt="">` : ''}<div><div class="meta"><span class="chip" style="background:${COLOR[r.who - 1]}">${esc(first(r.who))}</span><span class="t">Slide ${r.n}: ${TITLES[r.id]}</span><span class="time">${r.from} to ${r.to}</span></div><p class="say">${esc(r.text)}</p></div></div>`).join('\n')}
<p class="total">About ${total} of speaking. With the slide changes, about 2 minutes. Speak slowly, and press the right arrow when your part ends.</p>
<h2 class="next">The demo, stop by stop (about ${Math.round(demo / 60)} minutes)</h2>
<div class="who">${[1, 2, 3].map(n => `<div class="person" style="border-color:${COLOR[n - 1]}"><b>${esc(first(n))}</b><span>Stops ${stopsOf(n).join(', ')}</span></div>`).join('')}</div>
<div class="ready"><b>Before the class</b><ul>${READY.map(t => `<li>${bold(t)}</li>`).join('')}</ul></div>
${WALK.map((w, i) => `<div class="stop"><span class="n">${i + 1}</span><div><div class="meta"><span class="chip" style="background:${COLOR[w.who - 1]}">${esc(first(w.who))}</span><span class="t">${esc(w.title)}</span><span class="time">${w.time}</span></div><p class="do">${bold(w.do)}</p><p class="said">${bold(w.say)}</p></div></div>`).join('\n')}
<p class="short">${esc(SHORTER)}</p>
<h2>If ma'am asks</h2>
<div class="qa">${ASKED.map(([q, a]) => `<b>${esc(q)}</b><span>${esc(a)}</span>`).join('')}</div>
<p class="tip">Keep each answer to one or two sentences. If you do not know something, say: "We can show it in the app." Then show it.</p>
</body></html>`;

const tmp = '.cache/ppt/script-short.html'; writeFileSync(tmp, html);
const br = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })), p = await br.newPage();
await p.goto(url(tmp)); await p.evaluate(() => document.fonts.ready); await p.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
await br.close(); console.log('wrote', OUT);
