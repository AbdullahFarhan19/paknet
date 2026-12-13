// the 11 slides: writes project/deck.json, project/deck.css and project/slides/*.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { NAMES } from './script.mjs';
const D = dirname(fileURLToPath(import.meta.url)), P = join(D, 'project'); mkdirSync(join(P, 'slides'), { recursive: true });
const B = { title: ['2632f8fb007a2ce95d1ed038023f17e6', '22dcba5bf6c6c378198f540021ac9c80'], night: ['28de48daebe7313f74cc0601627cf3e2', '76ed0e69432dcf33ce2aea6445509095'], pakistan: ['62ff01053371651d49ea96bb7be82454', '36f149762baf8594caa15133aeadf918'], zoom: ['05dc9969701a840dbb56004076a74000', '988970e17eaf3c591dbdfafe10d857f0'], cut: ['8052e5a88262746fb731dc21409d61bf', 'af68ce5b6d51613b63f23591ec0dca01'], wireshark: ['e57180465f249455c20c576216745d17'], tracer: ['ea22034d448071ec8fb802d660aee215'] };
const film = (n, alt, loop = true) => `<img class="bleed" src="/_blob/${B[n][0]}" data-video="/_blob/${B[n][1]}"${loop ? '' : ' data-video-loop="off"'} alt="${alt}">`;
const ttl = n => `<div class="ttl"><p class="ttl-text">TTL ${n}</p></div>`;
const NOTES = JSON.parse(readFileSync(join(D, 'notes.json'), 'utf8'));
const slides = {}; const add = (id, cls, html) => { slides[id] = `<section id="${id}" class="${cls}" data-transition="fade">\n${html.trim()}\n<aside>${NOTES[id].replace(/&/g, '&amp;').replace(/</g, '&lt;')}</aside>\n</section>\n`; };

/* 1 */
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
${ttl(10)}`);

/* 2 */
add('story', 'night', `
${film('night', 'The Earth at night, seen from the north. The yellow way from Europe and Japan no longer ends at YouTube but in Pakistan, where the packets are lost', false)}
<div class="left wide">
<p class="clock">11:47 pm</p>
<p class="date">Sunday, 24 February 2008</p>
<h2>One route from Pakistan<br>takes YouTube offline</h2>
<div class="facts">
<div class="fact"><p class="num">1 min 45 s</p><p class="what">until the wrong route is everywhere</p></div>
<div class="fact"><p class="num">2 hours</p><p class="what">until everything is repaired</p></div>
</div>
</div>
<p class="source">Sources: RIPE NCC and Renesys, 2008</p>
${ttl(9)}`);

/* 3 */
add('map', 'day', `
${film('pakistan', 'PAKNET: a map of Pakistan with its cities, the cables between them and packets on their way')}
<h2>So we rebuilt Pakistan’s internet,<br>to watch how it works</h2>
<div class="left low">
<div class="count a1"><p class="big">12</p><p class="unit">cities</p></div>
<div class="count a2"><p class="big">16</p><p class="unit">routers</p></div>
<div class="count a3"><p class="big">24</p><p class="unit">long cables</p></div>
<p class="send a4">Send a <b>ping</b>, a <b>traceroute</b>, a <b>web page</b>, a <b>download</b>, an <b>email</b> or a <b>phone call</b>.</p>
</div>
${ttl(8)}`);

/* 4 */
const stop = (n, t, d, p, last) => `<div class="stop s${n}"><div class="track"><x-shape kind="ellipse" class="dot"></x-shape>${last ? '' : '<div class="rail"></div>'}</div><div class="stop-text"><h3>${t}</h3><p class="where">${d}</p><p class="proto">${p}</p></div></div>`;
add('zoom', 'day', `
${film('zoom', 'From the whole Earth to Pakistan, to Karachi and into one office', false)}
<h2>You can travel from the<br>whole Earth into one room</h2>
<div class="left stops">
${stop(1, 'Earth', 'Sea cables to the world', 'BGP')}
${stop(2, 'Pakistan', 'Routers in every city', 'OSPF and RIP')}
${stop(3, 'Karachi', 'Data centre, sea cable station', 'DNS and web servers')}
${stop(4, 'Office', 'PCs, a switch, a router', 'Ethernet, ARP, DHCP, NAT', true)}
</div>
${ttl(7)}`);

/* 5 */
const env = (c, n, size, d, inner = '') => `<div class="env ${c}"><div class="env-head"><h3>${n}</h3><p class="bytes">${size} bytes</p></div><p class="env-what">${d}</p>${inner}</div>`;
add('packet', 'day', `
<h2>Every packet opens, down to its real bytes</h2>
<div class="two">
<div class="half">
<p class="label">One packet in PAKNET</p>
${env('link', 'Ethernet', 14, '<b>To the next device:</b> 02:00:00:00:02:03', env('net', 'IP', 20, '<b>Across the country:</b> 198.18.2.80', env('trans', 'TCP', 20, '<b>Nothing gets lost:</b> port 54101 to port 80', env('app', 'HTTP', 64, '<b>The question:</b> GET / at www.lahore.example'))))}
</div>
<div class="half">
<p class="label">The same packet in the real Wireshark</p>
<img class="shot" src="/_blob/${B.wireshark[0]}" alt="Wireshark with the capture that PAKNET saved: ARP, DNS, TCP and HTTP. Packet 8 is open and shows the same 118 bytes and the same layers">
</div>
</div>
${ttl(6)}`);

/* 6 */
const dots = (n, c) => `<svg aria-label="${n} scenarios" width="${n * 30}" height="28" viewBox="0 0 ${n * 30} 28">${Array.from({ length: n }, (_, i) => `<circle cx="${12 + i * 30}" cy="14" r="10.5" fill="${c}"/>`).join('')}</svg>`;
const band = (i, c, name, ch, list, n, col) => `<div class="band ${c} a${i}"><div class="band-name"><h3>${name}</h3><p class="ch">${ch}</p></div><p class="band-list">${list}</p><div class="band-dots">${dots(n, col)}<p class="band-n">${n}</p></div></div>`;
add('layers', 'day', `
<h2>Every layer of the course is inside, in our own code</h2>
<div class="bands">
${band(1, 'app', 'Application', 'Chapter 2', 'DNS, HTTP, email (SMTP), voice (RTP)', 7, '#1463a5')}
${band(2, 'trans', 'Transport', 'Chapter 3', 'TCP Tahoe, Reno and CUBIC, UDP,<br>Go-Back-N, Selective Repeat', 12, '#5a4fcf')}
${band(3, 'net', 'Network', 'Chapters 4, 5', 'IP, ICMP, NAT, DHCP, access lists,<br>OSPF, RIP, BGP', 19, '#0b5f30')}
${band(4, 'link', 'Link', 'Chapter 6', 'Ethernet, ARP, switch, hub, VLAN', 7, '#9a6408')}
${band(5, 'whole', 'All together', 'Chapter 1', 'Delay, loss, full queues, attacks', 6, '#4f6159')}
</div>
<p class="sum"><b>51 guided scenarios</b> in the order of our book. Each dot is one of them.</p>
${ttl(5)}`);

/* 7 */
const pts = JSON.parse(readFileSync(join(D, 'slow.json'), 'utf8')), W = 1664, H = 600, X0 = 84, X1 = 1650, Y0 = 24, Y1 = 540, TM = 2000, X = t => X0 + (X1 - X0) * t / TM, Y = v => Y1 - (Y1 - Y0) * v / 80;
let path = '', lastY = null; for (const [t, v] of pts) { if (t > TM) break; const x = X(t).toFixed(1), y = Y(v).toFixed(1); path += path ? (lastY === y ? `H${x}` : `H${x}V${y}`) : `M${x} ${y}`; lastY = y; }
const loss = pts.filter(p => p[2] === 'fast' && p[0] < TM), before = loss.map(l => pts[pts.indexOf(l) - 1]);
const chart = `<svg class="chart" aria-label="The congestion window of one TCP download, measured in PAKNET. It climbs from 1 to 77 packets in 0.2 seconds, falls after the first loss, then grows by one packet per trip and is cut in half at every new loss" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${[20, 40, 60, 80].map(v => `<path d="M${X0} ${Y(v).toFixed(1)}H${X1}" stroke="#c9d3ce" stroke-width="2"/>`).join('')}<path d="M${X0} ${Y1}H${X1}" stroke="#4f6159" stroke-width="3"/>
<path d="${path}" fill="none" stroke="#5a4fcf" stroke-width="7" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" style="animation:draw 5s linear both"/>
${before.map(b => `<circle cx="${X(b[0]).toFixed(1)}" cy="${Y(b[1]).toFixed(1)}" r="13" fill="#e8edec" stroke="#b92a19" stroke-width="6" style="animation:show .3s ${(5 * b[0] / TM).toFixed(2)}s both"/>`).join('')}
<style>@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes show{from{opacity:0}to{opacity:1}}</style></svg>`;
add('tcp', 'day', `
<h2>TCP starts with one packet and learns the speed</h2>
<div class="plot">
${chart}
${[0, 20, 40, 60, 80].map(v => `<p class="tick y" style="left:0px;top:${Math.round(Y(v) - 17)}px;width:64px">${v}</p>`).join('\n')}
${[0.5, 1, 1.5, 2].map(v => `<p class="tick x" style="left:${Math.round(X(v * 1000) - 60)}px;top:558px;width:120px">${v} s</p>`).join('\n')}
<div class="call c1" style="left:290px;top:8px;width:550px"><h3>Slow start</h3><p class="call-text">1, 2, 4, 8, 16: it doubles on every trip,<br>up to 77 packets</p></div>
<div class="call c2" style="left:290px;top:166px;width:550px"><h3 class="red">A packet is lost</h3><p class="call-text">A queue was full, so TCP slows down</p></div>
<div class="call c3" style="left:1000px;top:96px;width:430px"><h3>Congestion avoidance</h3><p class="call-text">Only 1 packet more per trip,<br>and half after every loss</p></div>
</div>
<p class="source day-source">Congestion window in packets, measured in PAKNET: a download from Lahore to Quetta, TCP Reno</p>
${ttl(4)}`);

/* 8 */
add('cut', 'day', `
${film('cut', 'The cable from Multan to Lahore is cut, and the yellow way now goes through Faisalabad', false)}
<h2>When a cable breaks, the routers<br>find a new way</h2>
<div class="left race">
<p class="label">Time without a way to Lahore</p>
<div class="runner r1"><p class="big">0.05 s</p><p class="unit"><b>OSPF</b>, with Dijkstra</p><div class="bar b1"></div></div>
<div class="runner r2"><p class="big">7.24 s</p><p class="unit"><b>RIP</b>, with Bellman-Ford</p><div class="bar b2"></div></div>
<p class="scale">The bars are drawn to scale.</p>
</div>
${ttl(3)}`);

/* 9 */
add('proof', 'day', `
<h2>Cisco’s routers choose the same ways as ours</h2>
<div class="proof">
<div class="tracer"><img class="tracer-img" src="/_blob/${B.tracer[0]}" alt="Nine cities of PAKNET built in Cisco Packet Tracer, with all lights green"></div>
<div class="score"><p class="huge">156 of 156</p><p class="what2">routes are the same in Cisco Packet Tracer. After we cut a cable: <b>149 of 149</b>.</p></div>
</div>
<div class="cards">
<div class="card"><p class="card-label">Cisco’s console</p><p class="mono">Karachi#show ip route ospf<br>O 198.18.2.0 [110/<b>166</b>] via 10.0.1.2, …</p></div>
<div class="card"><p class="card-label">PAKNET’s console</p><p class="mono">Karachi#show ip route<br>O 198.18.2.0/24 [110/<b>166</b>] via 10.0.1.2, …</p></div>
</div>
<div class="checks">
<div class="check"><x-icon name="CheckCircle" class="tick-icon"></x-icon><p class="check-text">Wireshark reads all <b>14 captures</b> without an error</p></div>
<div class="check"><x-icon name="CheckCircle" class="tick-icon"></x-icon><p class="check-text">Ping times match the formula within <b>0.02 ms</b></p></div>
</div>
${ttl(2)}`);

/* 10 */
const PIT = 36, GAP = 16, cx = i => i * PIT + Math.floor(i / 8) * GAP, SW = cx(31) + 32, bits = [208, 65, 153, 238].map(n => n.toString(2).padStart(8, '0')).join('');
const digits = `<svg aria-label="The address 208.65.153.238 in 32 bits" width="${SW}" height="48" viewBox="0 0 ${SW} 48">${[...bits].map((b, i) => b === '0' ? `<ellipse cx="${cx(i) + 16}" cy="24" rx="8" ry="13.5" fill="none" stroke="#eef4f0" stroke-width="4"/>` : `<path d="M${cx(i) + 11} 15L${cx(i) + 18} 10.5V38" fill="none" stroke="#eef4f0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</svg>`;
const cells = (n, c, label) => `<svg aria-label="${label}" width="${SW}" height="48" viewBox="0 0 ${SW} 48">${Array.from({ length: 32 }, (_, i) => i < n ? `<rect x="${cx(i)}" y="4" width="32" height="40" rx="6" fill="${c}"/>` : `<rect x="${cx(i) + 1.5}" y="5.5" width="29" height="37" rx="5" fill="none" stroke="#3d5a4d" stroke-width="3"/>`).join('')}</svg>`;
const row = (c, who, net, svg) => `<div class="match ${c}"><div class="match-name"><p class="m-who">${who}</p><p class="m-net">${net}</p></div>${svg}</div>`;
add('longest', 'night', `
<h2>The longest match wins, so the packets go to Pakistan</h2>
<div class="matches">
${row('m0', 'A YouTube server', '208.65.153.238', digits)}
${row('m1', 'YouTube says', '208.65.152.0<b>/22</b>', cells(22, '#8fb7a3', '22 bits are the same'))}
${row('m2', 'Pakistan says', '208.65.153.0<b>/24</b>', cells(24, '#ffc400', '24 bits are the same: a longer match'))}
${row('m3 fragment', 'YouTube’s answer', '208.65.153.128<b>/25</b>', cells(25, '#ffffff', '25 bits are the same: the longest match'))}
</div>
<div class="cure fragment">
<div class="cure-title"><h3>The cure today: RPKI</h3><p class="cure-what">Owners sign their routes, and routers refuse a wrong one. We tried both in PAKNET.</p></div>
<div class="cure-num"><p class="huge2 bad">5 of 5</p><p class="cure-what">companies fooled without it</p></div>
<div class="cure-num"><p class="huge2 good">0 of 5</p><p class="cure-what">fooled with RPKI</p></div>
</div>
${ttl(1)}`);

/* 11 */
const qr = readFileSync(join(D, 'qr.txt'), 'utf8').trim().split('\n'), N = qr.length; let q = ''; qr.forEach((l, y) => { for (const m of l.matchAll(/#+/g)) q += `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`; });
add('end', 'board', `
<div class="edge"></div>
<div class="end">
<div class="end-text">
<h2 class="end-title">Try it yourself</h2>
<p class="end-what">Cut a cable. Open a packet.<br>See what happens.</p>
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
const order = Object.keys(slides), deck = { v: 5, createdOnFiles: { v: 1, at: '2026-12-03T20:20:00Z' }, lists: 'css', format: { v: 1, shared: ['project/deck.css'] }, title: 'PAKNET, Computer Networks project', order, cover: 'title', sections: { s1: { description: 'Syed Muhammad Nadey Ali: the night YouTube disappeared, and the network we built to understand it', start: 'title' }, s2: { description: 'Maarij Moeen: inside a packet, the layers and TCP', start: 'packet' }, s3: { description: 'Abdullah Farhan: routing, the proof, and the answer to the story', start: 'cut' } }, faces: { overpass: { family: 'Overpass', href: 'https://fonts.googleapis.com/css2?family=Overpass:wght@400..800&display=swap' }, 'overpass-mono': { family: 'Overpass Mono', href: 'https://fonts.googleapis.com/css2?family=Overpass+Mono:wght@400..700&display=swap' } }, designSystems: [] };
writeFileSync(join(P, 'deck.json'), JSON.stringify(deck)); writeFileSync(join(P, 'deck.css'), css); for (const id of order) writeFileSync(join(P, 'slides', id + '.html'), slides[id]);
console.log(order.map(id => `${id} ${slides[id].length}`).join('  '));
