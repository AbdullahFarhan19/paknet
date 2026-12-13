// the speaker notes with the times, from script.mjs
import { NAMES, SAY, words } from './script.mjs'; import { writeFileSync } from 'node:fs';
const PACE = 130; let t = 0; const N = {}, mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const rows = SAY.map(([id, who, text], i) => { const d = words(text) / PACE * 60 + 1.5 + (text.match(/\(click\)/g) || []).length; const r = { id, who, text, from: mmss(t), to: mmss(t + d), n: i + 1 }; t += d; return r; });
for (const r of rows) N[r.id] = `SPEAKER ${r.who}: ${NAMES[r.who - 1].toUpperCase()}  (${r.from} to ${r.to})\n\n${r.text.replace(/\(click\)/g, '[CLICK]')}`;
writeFileSync(new URL('./notes.json', import.meta.url), JSON.stringify(N, null, 1));
console.log(rows.map(r => `${r.n} ${r.id} S${r.who} ${r.from}-${r.to}`).join('\n'));
