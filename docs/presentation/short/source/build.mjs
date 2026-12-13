// the 5 slides of the short talk: writes project/deck.json, project/deck.css and project/slides/*.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { NAMES } from './script.mjs';
const D = dirname(fileURLToPath(import.meta.url)), P = join(D, 'project'); mkdirSync(join(P, 'slides'), { recursive: true });
const B = { title: ['2632f8fb007a2ce95d1ed038023f17e6', '22dcba5bf6c6c378198f540021ac9c80'], night: ['28de48daebe7313f74cc0601627cf3e2', '76ed0e69432dcf33ce2aea6445509095'], pakistan: ['62ff01053371651d49ea96bb7be82454', '36f149762baf8594caa15133aeadf918'], zoom: ['05dc9969701a840dbb56004076a74000', '988970e17eaf3c591dbdfafe10d857f0'], cut: ['8052e5a88262746fb731dc21409d61bf', 'af68ce5b6d51613b63f23591ec0dca01'], wireshark: ['e57180465f249455c20c576216745d17'], tracer: ['ea22034d448071ec8fb802d660aee215'] };
const film = (n, alt, loop = true) => `<img class="bleed" src="/_blob/${B[n][0]}" data-video="/_blob/${B[n][1]}"${loop ? '' : ' data-video-loop="off"'} alt="${alt}">`;
const ttl = n => `<div class="ttl"><p class="ttl-text">TTL ${n}</p></div>`;
const NOTES = JSON.parse(readFileSync(join(D, 'notes.json'), 'utf8'));
const slides = {}; const add = (id, cls, html) => { slides[id] = `<section id="${id}" class="${cls}" data-transition="fade">\n${html.trim()}\n<aside>${NOTES[id].replace(/&/g, '&amp;').replace(/</g, '&lt;')}</aside>\n</section>\n`; };

/* 1: speaker 1 */
add('title', 'day', `
${film('title', 'The Earth with Pakistan in green and the sea cables that connect it')}
<div class="cover">
<div class="sign"><h1 class="brand">PAKNET</h1></div>
<p class="promise">Pakistan’s internet,<br>rebuilt packet by packet</p>
<div class="people">
<p class="who">${NAMES.join('<br>')}</p>
<p class="course">Computer Networks, Ms. Maryam Sajjad<br>SEECS, NUST</p>
</div>
</div>
${ttl(4)}`);

/* 2: speaker 1 */
add('map', 'day', `
${film('pakistan', 'PAKNET: a map of Pakistan with its cities, the cables between them and packets on their way')}
<h2>We built Pakistan’s internet<br>as a map you can play with</h2>
<div class="left low">
<div class="count a1"><p class="big">12</p><p class="unit">cities</p></div>
<div class="count a2"><p class="big">16</p><p class="unit">routers</p></div>
<div class="count a3"><p class="big">24</p><p class="unit">long cables</p></div>
<p class="send a4">Send a <b>ping</b>, a <b>web page</b>, an <b>email</b> or a <b>phone call</b>, and watch every packet.</p>
</div>
${ttl(3)}`);

/* 3: speaker 2 */
const stop = (n, t, d, last) => `<div class="stop s${n}"><div class="track"><x-shape kind="ellipse" class="dot"></x-shape>${last ? '' : '<div class="rail"></div>'}</div><div class="stop-text"><h3>${t}</h3><p class="where">${d}</p></div></div>`;
add('zoom', 'day', `
${film('zoom', 'From the whole Earth to Pakistan, to Karachi and into one office', false)}
<h2>Zoom from the whole Earth<br>into one office</h2>
<div class="left stops">
${stop(1, 'Earth', 'Sea cables to the world')}
${stop(2, 'Pakistan', 'Routers in every city')}
${stop(3, 'Karachi', 'A data centre')}
${stop(4, 'Office', 'PCs, a switch, a router', true)}
</div>
${ttl(2)}`);

/* 4: speaker 3 */
add('cut', 'day', `
${film('cut', 'The cable from Multan to Lahore is cut, and the yellow way now goes through Faisalabad', false)}
<h2>Cut a cable, and the network<br>finds a new way by itself</h2>
<div class="left race">
<p class="label">A new way to Lahore after</p>
<div class="runner r1"><p class="big">0.05 s</p><p class="unit">faster than a blink</p></div>
<div class="checks proof1"><div class="check"><x-icon name="CheckCircle" class="tick-icon"></x-icon><p class="check-text">Cisco Packet Tracer picks <b>the same ways</b></p></div></div>
</div>
${ttl(1)}`);

/* 5: speaker 3 */
const qr = readFileSync(join(D, 'qr.txt'), 'utf8').trim().split('\n'), N = qr.length; let q = ''; qr.forEach((l, y) => { for (const m of l.matchAll(/#+/g)) q += `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`; });
add('end', 'board', `
<div class="edge"></div>
<div class="end">
<div class="end-text">
<h2 class="end-title">Now, the demo</h2>
<p class="end-what">Or try it yourself: scan the code,<br>cut a cable, open a packet.</p>
<p class="url">snadishah.github.io/paknet-live</p>
<div class="plate"><p class="plate-text">TTL 0: time exceeded. Thank you!</p></div>
</div>
<div class="qr"><svg aria-label="QR code for snadishah.github.io/paknet-live" width="520" height="520" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><path d="${q}" fill="#01411c"/></svg></div>
</div>`);

const css = `:root{--page:#e8edec;--ink:#12261d;--soft:#45574f;--line:#c9d3ce;--card:#fbfcfb;--green:#01411c;--green2:#0b5f30;--yellow:#ffc400;--red:#b92a19;--night:#071711;--pale:#eef4f0;--mist:#b4c9be}
body{font-family:'Overpass',Arial,sans-serif;font-size:32px;line-height:1.3;color:var(--ink)}
section{padding:128px;background:var(--page);color:var(--ink)}
.night{background:var(--night);color:var(--pale)}
.board{background:var(--green);color:var(--pale)}
h1{font-size:164px;font-weight:800;line-height:1}
h2{font-size:60px;font-weight:800;line-height:1.1;letter-spacing:-0.5px}
h3{font-size:40px;font-weight:800;line-height:1.15}
p{font-size:32px;font-weight:400;line-height:1.3}
.bleed{position:absolute;left:0px;top:0px;width:1920px;height:1080px;object-fit:cover}
.ttl{position:absolute;right:64px;bottom:56px;background:var(--green);padding:5px;border-radius:11px}
.ttl-text{border:2px solid #f7faf8;border-radius:7px;padding:11px 16px 5px;font-size:28px;font-weight:700;line-height:1.1;color:#f7faf8;white-space:nowrap}
.sign{background:var(--green);padding:10px;border-radius:26px;align-self:flex-start}
.brand{border:5px solid #f7faf8;border-radius:17px;padding:40px 46px 12px;color:#f7faf8;letter-spacing:3px;white-space:nowrap}
.cover{display:flex;flex-direction:column;height:824px;width:760px;justify-content:space-between}
.promise{font-size:60px;font-weight:700;line-height:1.15}
.people{display:flex;flex-direction:column;gap:24px}
.who{font-size:34px;font-weight:700;line-height:1.35}
.course{font-size:30px;color:var(--soft);line-height:1.35}
.left{width:440px}
.wide{width:800px;display:flex;flex-direction:column;height:760px}
.clock{font-size:176px;font-weight:800;line-height:1;color:var(--yellow);letter-spacing:-4px;white-space:nowrap}
.date{font-size:40px;font-weight:600;color:var(--mist);margin-top:4px;margin-bottom:64px}
.facts{display:flex;gap:56px;margin-top:88px}
.fact{width:360px}
.num{font-size:60px;font-weight:800;line-height:1.1}
.what{font-size:32px;color:var(--mist);margin-top:6px}
.source{position:absolute;left:128px;bottom:64px;width:1400px;font-size:24px;line-height:1.2;color:var(--mist)}
.day-source{color:var(--soft)}
.low{margin-top:196px;display:flex;flex-direction:column;gap:14px}
.count{display:flex;align-items:baseline;gap:18px}
.big{font-size:88px;font-weight:800;line-height:1;color:var(--green)}
.unit{font-size:36px;font-weight:600}
.send{font-size:32px;margin-top:22px;width:400px}
.stops{margin-top:72px;display:flex;flex-direction:column}
.stop{display:flex;gap:26px}
.track{width:34px;height:146px;position:relative}
.dot{position:absolute;left:0px;top:4px;width:34px;height:34px;background:var(--yellow);border:6px solid var(--green)}
.rail{position:absolute;left:13px;top:44px;width:8px;height:98px;background:var(--green)}
.stop-text{width:400px}
.where{font-size:28px;line-height:1.25;color:var(--ink)}
.proto{font-size:28px;line-height:1.25;font-weight:700;color:var(--green2)}
.label{font-size:30px;font-weight:700;color:var(--soft);line-height:1.2}
.two{display:flex;gap:56px;margin-top:56px}
.half{width:804px;display:flex;flex-direction:column;gap:18px}
.env{border-radius:18px;padding:20px 24px 24px;border:4px solid}
.env-head{display:flex;justify-content:space-between;align-items:baseline}
.bytes{font-size:28px;font-weight:700}
.env-what{font-size:28px;line-height:1.3}
.env .env{margin-top:16px}
.env.link{background:#f5e7cb;border-color:#9a6408}
.env.net{background:#d9eadf;border-color:#0b5f30}
.env.trans{background:#e2dffa;border-color:#5a4fcf}
.env.app{background:#d5e7f6;border-color:#1463a5}
.shot{width:804px;height:581px;object-fit:contain;border-radius:14px}
.bands{display:flex;flex-direction:column;gap:14px;margin-top:52px}
.band{display:flex;align-items:center;gap:36px;height:104px;background:var(--card);border-radius:14px;padding:0px 32px 0px 0px}
.band-name{width:300px;height:104px;box-sizing:border-box;border-radius:14px 0px 0px 14px;padding:18px 0px 0px 28px;color:#f7faf8}
.band-name h3{font-size:36px;line-height:1.1}
.ch{font-size:26px;line-height:1.2}
.band-list{font-size:30px;line-height:1.25;width:600px;font-weight:500}
.band-dots{width:640px;display:flex;align-items:center;gap:14px}
.band-n{font-size:32px;font-weight:800;line-height:1;padding-top:6px}
.band.app .band-name{background:#1463a5}
.band.trans .band-name{background:#5a4fcf}
.band.net .band-name{background:#0b5f30}
.band.link .band-name{background:#9a6408}
.band.whole .band-name{background:#4f6159}
.sum{margin-top:34px;font-size:36px}
.plot{position:relative;width:1664px;height:600px;margin-top:56px}
.chart{position:absolute;left:0px;top:0px;width:1664px;height:600px}
.tick{position:absolute;font-size:26px;line-height:1.3;color:var(--soft)}
.tick.y{text-align:right}
.tick.x{text-align:center}
.call{position:absolute;background:var(--page);padding:4px 12px 0px}
.call h3{color:#4a3fc0}
.call .red{color:var(--red)}
.call-text{font-size:32px;line-height:1.3}
.race{margin-top:110px;display:flex;flex-direction:column;width:460px}
.proof1{margin-top:64px}
.r1 .unit{margin-top:14px}
.proof1 .check{width:460px;align-items:flex-start}
.proof1 .tick-icon{flex:none;margin-top:2px}
.runner{display:flex;flex-direction:column;margin-top:36px}
.bar{height:22px;border-radius:4px;margin-top:12px}
.b1{width:4px;background:var(--green2)}
.b2{width:460px;background:var(--red)}
.r2 .big{color:var(--red)}
.scale{font-size:26px;color:var(--soft);margin-top:28px}
.proof{display:flex;gap:48px;align-items:center;margin-top:40px}
.tracer{background:#ffffff;border-radius:16px;padding:20px 24px;width:1096px;box-sizing:border-box}
.tracer-img{width:1048px;height:327px;object-fit:contain}
.score{width:520px}
.huge{font-size:104px;font-weight:800;line-height:1;color:var(--green);letter-spacing:-3px;white-space:nowrap}
.what2{font-size:34px;line-height:1.35;margin-top:10px}
.cards{display:flex;gap:32px;margin-top:28px}
.card{width:816px;box-sizing:border-box;background:var(--night);border-radius:16px;padding:22px 28px 20px}
.card-label{font-size:26px;font-weight:600;line-height:1.2;color:var(--mist)}
.mono{font-family:'Overpass Mono','Courier New',monospace;font-size:28px;line-height:1.35;color:var(--pale);margin-top:6px;white-space:nowrap}
.mono b{color:var(--yellow)}
.checks{display:flex;gap:32px;margin-top:28px}
.check{display:flex;gap:16px;width:816px;align-items:center}
.tick-icon{width:44px;height:44px;color:var(--green2)}
.check-text{font-size:32px}
.matches{display:flex;flex-direction:column;gap:22px;margin-top:64px}
.match{display:flex;align-items:center;gap:44px;height:84px}
.match-name{width:420px}
.m-who{font-size:28px;color:var(--mist);line-height:1.2}
.m-net{font-family:'Overpass Mono','Courier New',monospace;font-size:36px;line-height:1.25;white-space:nowrap}
.m2 .m-net{color:var(--yellow)}
.cure{display:flex;gap:56px;margin-top:56px;padding-top:36px;border-top:3px solid #2c493c}
.cure-title{width:700px}
.cure-title h3{margin-bottom:8px}
.cure-num{width:400px}
.huge2{font-size:88px;font-weight:800;line-height:1;letter-spacing:-2px;white-space:nowrap}
.bad{color:#ff9a85}
.good{color:#8fe3b4}
.cure-what{font-size:32px;color:var(--mist)}
.edge{position:absolute;left:40px;top:40px;width:1828px;height:988px;border:6px solid #f7faf8;border-radius:36px}
.end{display:flex;justify-content:space-between;align-items:center;height:824px}
.end-text{width:1040px;display:flex;flex-direction:column}
.end-title{font-size:120px;line-height:1.05;letter-spacing:-2px}
.end-what{font-size:44px;line-height:1.35;margin-top:28px}
.url{font-size:52px;font-weight:800;line-height:1.2;margin-top:56px;color:var(--yellow);white-space:nowrap}
.plate{margin-top:72px;background:var(--yellow);border-radius:12px;padding:20px 30px 12px;align-self:flex-start}
.plate-text{font-size:44px;font-weight:800;line-height:1.15;color:var(--ink);white-space:nowrap}
.qr{background:#fbfcfb;border-radius:24px;padding:24px}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0px)}}
@keyframes light{from{opacity:.22}to{opacity:1}}
@keyframes grow{from{opacity:0}to{opacity:1}}
.a1{animation:rise .5s .1s both}
.a2{animation:rise .5s .25s both}
.a3{animation:rise .5s .4s both}
.a4{animation:rise .5s .55s both}
.a5{animation:rise .5s .7s both}
.s2{animation:light .7s 5.2s both}
.s3{animation:light .7s 10.2s both}
.s4{animation:light .7s 14.8s both}
.c1{animation:grow .5s .7s both}
.c2{animation:grow .5s 1.3s both}
.c3{animation:grow .5s 2.6s both}
.env.link{animation:rise .5s .2s both}
.env.net{animation:rise .5s .9s both}
.env.trans{animation:rise .5s 1.6s both}
.env.app{animation:rise .5s 2.3s both}
.m1{animation:rise .5s .3s both}
.m2{animation:rise .5s .8s both}
.fragment{opacity:0;transform:translateY(18px);transition:opacity .45s,transform .45s}
.fragment.visible{opacity:1;transform:translateY(0px)}
`;
const order = Object.keys(slides), deck = { v: 5, createdOnFiles: { v: 1, at: '2026-12-03T20:20:00Z' }, lists: 'css', format: { v: 1, shared: ['project/deck.css'] }, title: 'PAKNET, Computer Networks project (short talk)', order, cover: 'title', sections: { s1: { description: 'Syed Muhammad Nadey Ali: who we are, and what PAKNET is', start: 'title' }, s2: { description: 'Maarij Moeen: zooming in, and opening a packet', start: 'zoom' }, s3: { description: 'Abdullah Farhan: a cable breaks, the check with Cisco, and the demo', start: 'cut' } }, faces: { overpass: { family: 'Overpass', href: 'https://fonts.googleapis.com/css2?family=Overpass:wght@400..800&display=swap' }, 'overpass-mono': { family: 'Overpass Mono', href: 'https://fonts.googleapis.com/css2?family=Overpass+Mono:wght@400..700&display=swap' } }, designSystems: [] };
writeFileSync(join(P, 'deck.json'), JSON.stringify(deck)); writeFileSync(join(P, 'deck.css'), css); for (const id of order) writeFileSync(join(P, 'slides', id + '.html'), slides[id]);
console.log(order.map(id => `${id} ${slides[id].length}`).join('  '));
