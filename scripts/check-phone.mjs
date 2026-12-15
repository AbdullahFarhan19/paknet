// Uses the built site on phones of common sizes, with touch, and takes a picture of every screen.
// It also lists text that leaves the screen, is cut off, or lies on other text.
//   npm run build && node scripts/check-phone.mjs [390x657 …]        pictures: .verify/phone/<size>/
// The default sizes are what a browser on a real phone leaves for the page (its own bars taken away).
import { chromium } from 'playwright'; import { mkdirSync, rmSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const SIZES = process.argv.slice(2).length ? process.argv.slice(2) : ['375x548', '360x720', '390x657', '412x839', '430x739', '844x340'];
const ONLY = process.env.ONLY?.split(',');
const br = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }).catch(() => chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] }));
let bad = 0;

// runs in the page: text that is outside the screen, cut off, or on top of other text
const look = () => {
  const out = [], W = innerWidth, H = innerHeight, boxes = [];
  const seen = e => { for (let q = e; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.35) return false; } return true; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.trim(), e = n.parentElement; if (!t || /^(STYLE|SCRIPT)$/.test(e.tagName) || e.closest('svg') || !seen(e)) continue;
    let clip = { l: 0, t: 0, r: W, b: H }, scroller = false; for (let q = e; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); if (/hidden|auto|scroll/.test(s.overflow + s.overflowX + s.overflowY)) { const b = q.getBoundingClientRect(); clip = { l: Math.max(clip.l, b.left), t: Math.max(clip.t, b.top), r: Math.min(clip.r, b.right), b: Math.min(clip.b, b.bottom) }; if (/auto|scroll/.test(s.overflow + s.overflowX + s.overflowY)) scroller = true; } }
    const g = document.createRange(); g.selectNodeContents(n);
    for (const c of g.getClientRects()) {
      if (c.width < 2 || c.height < 4) continue;
      if (!scroller && (c.left < -1 || c.right > W + 1 || c.top < -1 || c.bottom > H + 1)) out.push(`leaves the screen: "${t.slice(0, 40)}"`);
      const r = { l: Math.max(c.left, clip.l), r: Math.min(c.right, clip.r), t: Math.max(c.top, clip.t), b: Math.min(c.bottom, clip.b) }; if (r.r - r.l < 3 || r.b - r.t < 3) continue;
      const m = document.elementFromPoint((r.l + r.r) / 2, (r.t + r.b) / 2); if (!m || !(m === e || e.contains(m) || m.contains(e))) continue; // under something else: not seen
      boxes.push({ t, e, r });
    }
    const s = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(s.overflowX) && e.clientWidth && !e.closest('.rows, .layer')) out.push(`cut off${s.textOverflow === 'ellipsis' ? ' with …' : ''}: "${t.slice(0, 40)}"`);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l), y = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t); if (x < 2 || y < 3) continue;
    out.push(`text on text: "${a.t.slice(0, 26)}" and "${b.t.slice(0, 26)}"`);
  }
  // things you press must be big enough for a finger
  for (const e of document.querySelectorAll('button, [role=option]')) { if (!seen(e) || e.closest('#stage .tags') || e.matches('.grab')) continue; const r = e.getBoundingClientRect(); if (r.width && r.height && (r.height < 30 || r.width < 30) && r.bottom > 0 && r.top < H) out.push(`small to press (${Math.round(r.width)}×${Math.round(r.height)}): "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}"`); }
  return [...new Set(out)];
};

for (const size of SIZES) {
  const [W, H] = size.split('x').map(Number), dir = `.verify/phone/${size}`; if (!ONLY) rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await ctx.newPage(), errors = [];
  p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(e.message));
  const wait = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a); let n = 0;
  const shot = async (name, settle = 700) => { n++; if (ONLY && !ONLY.includes(name)) return; await wait(settle); const id = String(n).padStart(2, '0') + '-' + name; await p.screenshot({ path: `${dir}/${id}.png` }); const found = await ev(look); if (found.length) { bad += found.length; console.log(`  ${id}: ${found.join(' | ')}`); } };
  const tap = async sel => { const b = await p.locator(sel).first().boundingBox(); if (!b) throw new Error('not on screen: ' + sel); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const at = (x, y) => p.touchscreen.tap(x, y);
  console.log(`${W} × ${H}`);
  await p.goto(pathToFileURL('dist/index.html').href); await p.waitForFunction(() => !document.querySelector('#go').disabled); await shot('start', 1200);
  await tap('#go'); await wait(4300); await shot('pakistan', 800);
  await tap('.pickb >> nth=0'); await shot('what-to-send'); await tap('.pickb >> nth=0'); await wait(200);
  await tap('.pickb >> nth=1'); await shot('from-where'); await tap('.pickb >> nth=1'); await wait(200);
  await ev(() => paknet.bar.set({ kind: 'web' })); await shot('web-page', 300); await ev(() => paknet.bar.set({ kind: 'ping', to: 'lhe-pc' })); await wait(200);
  await tap('#bar .main'); await wait(1600); await shot('sending', 0);
  await p.waitForFunction(() => !document.querySelector('#result').hidden, null, { timeout: 30000 }).catch(() => {}); await shot('answer', 300);
  const c = await ev(() => { const w = paknet.stage.view.wires.get('mul-lhe'); let best = null; for (let t = 0.15; t <= 0.85; t += 0.05) { const q = paknet.stage.project(w.path.at(t)), h = paknet.stage.hit(q.x, q.y); if (h?.what === 'cable' && document.elementFromPoint(q.x, q.y)?.tagName === 'CANVAS') { best = [q.x, q.y]; break; } } return best; }); if (c) { await at(...c); await shot('cable'); } else console.log('  no free point on the cable to tap');
  await ev(() => paknet.closePop()); await ev(() => paknet.panel.open('packets')); await shot('packets', 900);
  const row = p.locator('#panel tr[data-n]').last(); if (await row.count()) { const b = await row.boundingBox(); await at(b.x + 40, b.y + b.height / 2); await shot('packet', 900); }
  await ev(() => paknet.panel.close()); await wait(500);
  await ev(() => paknet.go('city', 'khi')); await wait(1400); await shot('karachi');
  await ev(() => paknet.go('room', 'khi', 'office')); await wait(1400); await shot('office');
  await ev(() => paknet.machine('pc1')); await shot('a-machine');
  await ev(() => { paknet.closePop(); paknet.panel.open('console', { id: 'khi' }); }); await shot('console', 900);
  await ev(() => paknet.panel.close()); await ev(() => paknet.go('world')); await wait(1900); await shot('world');
  await ev(() => paknet.go('country')); await wait(1600);
  await tap('#about'); await shot('about'); await ev(() => paknet.closePop());
  await tap('#bar .plain >> text=Scenarios'); await shot('scenarios'); await ev(() => { const m = document.querySelector('#menu'); m.scrollTop = m.scrollHeight; }); await shot('scenarios-end', 300);
  for (const [id, step] of [['ping', 0], ['delays', -1], ['web', -1], ['slow', -1], ['queue', -1], ['near', -1], ['bgp', -1], ['day', -1]]) {
    await ev(([id, step]) => paknet.labs.start(id, Math.max(0, step)), [id, step]); await wait(2200);
    if (step < 0) for (let i = 0; i < 12 && !(await ev(() => paknet.panel.kind)); i++) { await ev(() => paknet.labs.next()); await wait(500); }
    await shot('scenario-' + id, 1200);
  }
  await ev(() => paknet.labs.free(true)); await wait(1500); await shot('after-scenarios');
  if (errors.length) { bad += errors.length; console.log('  errors: ' + [...new Set(errors)].join(' | ')); }
  await ctx.close();
}
await br.close(); console.log(bad ? `${bad} things to look at` : 'all good'); process.exitCode = bad ? 1 : 0;
