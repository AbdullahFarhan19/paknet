# python3 powerpoint.py <measure.json> <source dir> <clips dir> <fonts dir> <out.pptx>   builds the PowerPoint file. Needs python-pptx, fonttools, brotli, pillow and ffmpeg.
import io, json, re, struct, subprocess, sys, uuid
from pathlib import Path
from fontTools.ttLib import TTFont
from lxml import etree
from PIL import Image
from pptx import Presentation
from pptx.chart.data import XyChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_MARKER_STYLE, XL_TICK_LABEL_POSITION, XL_TICK_MARK
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.opc.package import Part
from pptx.opc.packuri import PackURI
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Pt

MEASURE, SRC, MEDIA, FONTS, OUT = (Path(a) for a in sys.argv[1:6])
PX, LINE = 6350, 1.266                     # 1 px of the slide in EMU; height of a line of Overpass, in letter sizes
NS = nsdecls('a', 'p', 'r')
deck = json.loads(MEASURE.read_text()); notes = json.loads((SRC / 'notes.json').read_text()); meta = json.loads((SRC / 'project/deck.json').read_text())
CLIP = {'22dcba5bf6c6c378198f540021ac9c80': 'title', '76ed0e69432dcf33ce2aea6445509095': 'night', '36f149762baf8594caa15133aeadf918': 'pakistan', '988970e17eaf3c591dbdfafe10d857f0': 'zoom', 'af68ce5b6d51613b63f23591ec0dca01': 'cut'}
IMG = {'e57180465f249455c20c576216745d17': 'wireshark.png', 'ea22034d448071ec8fb802d660aee215': 'packet-tracer.jpg'}

# ---------- colours: those of the theme by name, so that the deck can be restyled in one place
THEME = dict(dk1='12261D', lt1='E8EDEC', dk2='01411C', lt2='EEF4F0', accent1='0B5F30', accent2='FFC400', accent3='B92A19', accent4='1463A5', accent5='5A4FCF', accent6='9A6408', hlink='0B5F30', folHlink='45574F')
NAME = {v: {'dk1': 'tx1', 'lt1': 'bg1', 'dk2': 'tx2', 'lt2': 'bg2'}.get(k, k) for k, v in reversed(THEME.items()) if k not in ('hlink', 'folHlink')}
NIGHT, SOFT = '071711', '45574F'
def hexa(c):
    if c.startswith('#'): h = c[1:].upper(); return h if len(h) == 6 else ''.join(x * 2 for x in h)
    h = '%02X%02X%02X' % tuple(int(float(v)) for v in re.findall(r'[\d.]+', c)[:3]); return 'EEF4F0' if h == 'F7FAF8' else h
def col(c): h = hexa(c); return f'<a:schemeClr val="{NAME[h]}"/>' if h in NAME else f'<a:srgbClr val="{h}"/>'
def fill(c): return f'<a:solidFill>{col(c)}</a:solidFill>' if c else '<a:noFill/>'
def line(c, w): return f'<a:ln w="{round(w * PX)}">{fill(c)}</a:ln>' if c else '<a:ln><a:noFill/></a:ln>'
def E(v): return Emu(round(v * PX))
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

# ---------- text
def body(i, top=0, wrap=None, align=None):
    size, mono = round(i['fs'] * 50), '<a:latin typeface="Overpass Mono"/><a:cs typeface="Overpass Mono"/>' if i['mono'] else ''
    spc = f' spc="{round(i["ls"] * 50)}"' if i['ls'] else ''; algn = align or {'right': 'r', 'center': 'ctr'}.get(i['align'], 'l')
    wrap = wrap if wrap is not None else i['lines'] > sum('br' in r for r in i['runs']) + 1
    rpr = lambda r, t: f'<a:{t} lang="en-GB" sz="{size}" b="{int(r.get("b", 0))}"{spc} dirty="0">{fill(r["c"])}{mono}</a:{t}>'
    runs = ''; last = next(r for r in i['runs'] if 's' in r)
    for r in i['runs']:
        if 'br' in r: runs += f'<a:br>{rpr(last, "rPr")}</a:br>'
        else: runs += f'<a:r>{rpr(r, "rPr")}<a:t>{esc(r["s"])}</a:t></a:r>'; last = r
    pct = round(i['lh'] / (LINE * i['fs']) * 100000)
    return f'<p:txBody {NS}><a:bodyPr wrap="{"square" if wrap else "none"}" lIns="0" tIns="{round(top * PX)}" rIns="0" bIns="0" anchor="t" rtlCol="0"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="{algn}"><a:lnSpc><a:spcPct val="{pct}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef></a:pPr>{runs}</a:p></p:txBody>'
def put_text(shape, xml):
    e = shape._element; old = e.find(qn('p:txBody')); new = parse_xml(xml)
    if old is not None: e.replace(old, new)
    else: e.append(new)
def words(i): return ''.join(r.get('s', ' ') for r in i['runs']).strip()
def down(i): return .41 * i['fs'] - .3 * i['lh']                       # PowerPoint puts the letters a little higher in the line than the browser: measured in both

def text(to, i):
    x, y, w, h = i['r']; align = 'r' if 'bytes' in i['cls'] else None
    wrap = i['lines'] > sum('br' in r for r in i['runs']) + 1
    if not wrap and align is None and i['align'] == 'start': w = min(w, i['ink'] + 8)
    t = to.shapes.add_textbox(E(x), E(y + down(i)), E(w + (6 if wrap else 0)), E(h)); t.name = words(i)[:40]; put_text(t, body(i, align=align)); return t

# ---------- shapes
def shape(to, kind, r, f=None, l=None, lw=0, name=None, radius=0):
    x, y, w, h = r
    if l: x, y, w, h = x + lw / 2, y + lw / 2, w - lw, h - lw
    s = to.shapes.add_shape(kind, E(x), E(y), E(w), E(h)); p = s._element.spPr
    if kind == MSO_SHAPE.ROUNDED_RECTANGLE: s.adjustments[0] = min(.5, max(0, radius - (lw / 2 if l else 0)) / min(w, h))
    for old in p.findall(qn('a:solidFill')) + p.findall(qn('a:ln')): p.remove(old)
    for x_ in (fill(f), line(l, lw)): p.append(parse_xml(x_.replace('>', f' {nsdecls("a")}>', 1) if not x_.endswith('/>') or '><' in x_ else x_.replace('/>', f' {nsdecls("a")}/>', 1)))
    st = s._element.find(qn('p:style')); s._element.remove(st) if st is not None else None
    if name: s.name = name
    return s
def box(to, i, name=None):
    a, b = i['radius']
    if a == b: return shape(to, MSO_SHAPE.ROUNDED_RECTANGLE if a else MSO_SHAPE.RECTANGLE, i['r'], i['fill'], i['line'], i['lw'], name, a)
    s = shape(to, MSO_SHAPE.RECTANGLE, i['r'], i['fill'], name=name); w, h, q = round(i['r'][2] * PX), round(i['r'][3] * PX), round(a * PX)   # only the left corners are round
    g = parse_xml(f'<a:custGeom {nsdecls("a")}><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="{w}" h="{h}"><a:moveTo><a:pt x="{q}" y="0"/></a:moveTo><a:lnTo><a:pt x="{w}" y="0"/></a:lnTo><a:lnTo><a:pt x="{w}" y="{h}"/></a:lnTo><a:lnTo><a:pt x="{q}" y="{h}"/></a:lnTo><a:arcTo wR="{q}" hR="{q}" stAng="5400000" swAng="5400000"/><a:lnTo><a:pt x="0" y="{q}"/></a:lnTo><a:arcTo wR="{q}" hR="{q}" stAng="10800000" swAng="5400000"/><a:close/></a:path></a:pathLst></a:custGeom>')
    old = s._element.spPr.find(qn('a:prstGeom')); s._element.spPr.replace(old, g); return s
def alt(s, t): s._element.xpath('.//p:cNvPr')[0].set('descr', t); return s
def stroke(to, r, pts, c, w, name):
    s = shape(to, MSO_SHAPE.RECTANGLE, r, None, None, 0, name); W, H = round(r[2] * PX), round(r[3] * PX); P = [f'<a:pt x="{round(x * W)}" y="{round(y * H)}"/>' for x, y in pts]
    s._element.spPr.replace(s._element.spPr.find(qn('a:prstGeom')), parse_xml(f'<a:custGeom {nsdecls("a")}><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="{W}" h="{H}" fill="none"><a:moveTo>{P[0]}</a:moveTo>{"".join(f"<a:lnTo>{p}</a:lnTo>" for p in P[1:])}</a:path></a:pathLst></a:custGeom>'))
    s._element.spPr.replace(s._element.spPr.find(qn('a:ln')), parse_xml(f'<a:ln {nsdecls("a")} w="{round(w * PX)}" cap="rnd">{fill(c)}<a:round/></a:ln>')); return s

def svg(to, i, cells):
    x0, y0 = i['r'][:2]; parts = i['parts']; n = i['label']
    if n.startswith('QR'):
        rows = (SRC / 'qr.txt').read_text().split(); im = Image.new('RGB', (len(rows[0]), len(rows)), '#fbfcfb')
        for y, row in enumerate(rows):
            for x, c in enumerate(row): c == '#' and im.putpixel((x, y), (1, 65, 28))
        b = io.BytesIO(); im.resize((im.width * 24, im.height * 24), Image.NEAREST).save(b, 'PNG'); b.seek(0)
        s = to.shapes.add_picture(b, *(E(v) for v in i['r'])); s.name = 'QR code'; return alt(s, n)
    g = to.shapes.add_group_shape(); g.name = n[:60]; alt(g, n)
    if n.startswith('The address'):
        for p, (cx, cy, w, h) in zip(parts, cells):
            t = g.shapes.add_textbox(E(x0 + cx), E(y0), E(w), E(48 + 7)); t.name = 'Bit'; d = '1' if p['n'] == 'path' else '0'
            put_text(t, body(dict(fs=39, lh=48, ls=0, mono=True, align='center', lines=1, runs=[dict(s=d, b=1, c=p['stroke'])]), 6.5))
        return g
    for p in parts:
        v = {k: float(p[k]) for k in ('cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'rx') if k in p}; f = None if p['fill'] == 'none' else p['fill']; l, w = p.get('stroke'), float(p.get('stroke-width', 0))
        if p['n'] == 'circle': shape(g, MSO_SHAPE.OVAL, [x0 + v['cx'] - v['r'], y0 + v['cy'] - v['r'], 2 * v['r'], 2 * v['r']], f, l, w, 'Scenario')
        else: o = w / 2; shape(g, MSO_SHAPE.ROUNDED_RECTANGLE, [x0 + v['x'] - o, y0 + v['y'] - o, v['width'] + w, v['height'] + w], f, l, w, 'Bit', v['rx'] + o)
    return g

# ---------- slide 7: a real chart with its numbers
def chart(slide, i):
    pts, last, run = json.loads((SRC / 'slow.json').read_text()), None, []; loss = []
    for k, (t, w, phase) in enumerate(pts):
        if t > 2000: break
        if w != last:
            if last is not None: run.append((t / 1000, last))
            run.append((t / 1000, w))
        last = w
    run.append((2, last))
    for c in i['parts']:
        if c['n'] == 'circle': loss.append((round((float(c['cx']) - 84) / 783, 3), round((540 - float(c['cy'])) / 6.45)))
    d = XyChartData(); s = d.add_series('Congestion window (packets)')
    for x, y in run: s.add_data_point(x, y)
    for n, (x, y) in enumerate(loss, 1): d.add_series(f'Loss {n}').add_data_point(x, y)
    x0, y0 = i['r'][:2]; W, H = 1720, 612
    f = slide.shapes.add_chart(XL_CHART_TYPE.XY_SCATTER_LINES_NO_MARKERS, E(x0), E(y0), E(W), E(H), d); f.name = 'TCP congestion window'; alt(f, i['label']); c = f.chart
    c.has_legend = False; c.has_title = False; c.font.size = Pt(13); c.font.name = '+mn-lt'
    for a, top, unit in ((c.value_axis, 80, 20), (c.category_axis, 2, .5)):
        a.minimum_scale, a.maximum_scale, a.major_unit = 0, top, unit; a.has_major_gridlines = a is c.value_axis or top == 80; a.has_minor_gridlines = False; a.major_tick_mark = a.minor_tick_mark = XL_TICK_MARK.NONE; a.tick_label_position = XL_TICK_LABEL_POSITION.LOW
        a.tick_labels.font.size = Pt(13); a.tick_labels.font.fill.solid(); solid(a.tick_labels.font.fill, SOFT)
    c.category_axis.has_major_gridlines = False; c.value_axis.has_major_gridlines = True
    c.category_axis.tick_labels.number_format = '[=0]"";General" s"'; c.category_axis.tick_labels.number_format_is_linked = False; c.value_axis.tick_labels.number_format = '0'; c.value_axis.tick_labels.number_format_is_linked = False
    g = c.value_axis.major_gridlines.format.line; g.width = Pt(1); g.fill.solid(); solid(g.fill, 'C9D3CE'); c.value_axis.format.line.fill.background(); l = c.category_axis.format.line; l.width = Pt(1.5); l.fill.solid(); solid(l.fill, SOFT)
    for k, s in enumerate(c.plots[0].series):
        s.smooth = False
        if k == 0: s.marker.style = XL_MARKER_STYLE.NONE; s.format.line.width = Pt(3.5); s.format.line.fill.solid(); solid(s.format.line.fill, '5A4FCF')
        else: s.format.line.fill.background(); m = s.marker; m.style = XL_MARKER_STYLE.CIRCLE; m.size = 14; m.format.fill.solid(); solid(m.format.fill, 'E8EDEC'); m.format.line.width = Pt(3); m.format.line.fill.solid(); solid(m.format.line.fill, 'B92A19')
    pa = c._chartSpace.chart.plotArea; old = pa.find(qn('c:layout')); new = parse_xml(f'<c:layout {nsdecls("c")}><c:manualLayout><c:layoutTarget val="inner"/><c:xMode val="edge"/><c:yMode val="edge"/><c:x val="{84 / W:.5f}"/><c:y val="{24 / H:.5f}"/><c:w val="{1566 / W:.5f}"/><c:h val="{516 / H:.5f}"/></c:manualLayout></c:layout>')
    pa.replace(old, new) if old is not None else pa.insert(0, new)
    return f
def solid(f, h): e = f._xPr.find(qn('a:solidFill')); [e.remove(x) for x in list(e)]; e.append(parse_xml(col('#' + h).replace('/>', f' {nsdecls("a")}/>')))

# ---------- clips: they start by themselves, without sound, behind everything
def movie(slide, i):
    n = CLIP[i['video']]; still = Path(MEASURE).parent / f'{n}.jpg'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(MEDIA / f'{n}.mp4'), '-frames:v', '1', '-update', '1', '-q:v', '1', '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj444p', str(still)], check=True)
    m = slide.shapes.add_movie(str(MEDIA / f'{n}.mp4'), 0, 0, E(1920), E(1080), poster_frame_image=str(still), mime_type='video/mp4'); m.name = f'Clip {n}'; alt(m, i['alt'])
    for h in m._element.xpath('.//a:hlinkClick'): h.getparent().remove(h)
    tree = slide.shapes._spTree; tree.remove(m._element); tree.insert(2, m._element)
    ms = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(MEDIA / f'{n}.mp4')], capture_output=True, text=True, check=True).stdout) * 1000
    return m.shape_id, round(ms), i['loop']

# ---------- what happens when
class Timing:
    def __init__(s): s.n = 2; s.auto = []; s.clicks = {}; s.media = ''; s.build = ''
    def id(s): s.n += 1; return s.n
    def effect(s, sp, dur, delay, preset, sub, filt, node):
        return f'<p:par><p:cTn id="{s.id()}" presetID="{preset}" presetClass="entr" presetSubtype="{sub}" fill="hold" nodeType="{node}"><p:stCondLst><p:cond delay="{round(delay * 1000)}"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="{s.id()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl>{sp}</p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="{filt}"><p:cBhvr><p:cTn id="{s.id()}" dur="{round(dur * 1000)}"/><p:tgtEl>{sp}</p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>'
    def fade(s, shape, a):
        sp = f'<p:spTgt spid="{shape.shape_id}"/>'
        if 'click' in a: s.clicks[a['click']] = lambda: s.effect(sp, .5, 0, 10, 0, 'fade', 'clickEffect')
        else: s.auto.append((a['delay'], lambda node: s.effect(sp, a['dur'], a['delay'], 10, 0, 'fade', node)))
    def graph(s, f):
        el = lambda k: f'<p:spTgt spid="{f.shape_id}"><p:graphicEl><a:chart seriesIdx="{k}" categoryIdx="-3" bldStep="series"/></p:graphicEl></p:spTgt>'
        s.auto.append((0, lambda node: s.effect(el(0), 5, 0, 22, 8, 'wipe(left)', node)))
        for k, t in ((1, .54), (2, 2.58), (3, 4.49)): s.auto.append((t, lambda node, k=k, t=t: s.effect(el(k), .3, t, 10, 0, 'fade', node)))
        s.build = f'<p:bldLst><p:bldGraphic spid="{f.shape_id}" grpId="0"><p:bldSub><a:bldChart bld="series" animBg="0"/></p:bldSub></p:bldGraphic></p:bldLst>'
    def clip(s, sp, ms, loop):
        s.auto.append((-1, lambda node: f'<p:par><p:cTn id="{s.id()}" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="{node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="{s.id()}" dur="{ms}" fill="hold"/><p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl></p:cBhvr></p:cmd></p:childTnLst></p:cTn></p:par>'))
        s.media = lambda: f'<p:video><p:cMediaNode mute="1"><p:cTn id="{s.id()}"{" repeatCount=" + chr(34) + "indefinite" + chr(34) if loop else ""} fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl></p:cMediaNode></p:video>'
    def step(s, inner, auto):
        a, b = s.id(), s.id(); start = '<p:cond delay="indefinite"/>' + ('<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' if auto else '')
        return f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst>{start}</p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner()}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
    def xml(s):
        steps = ''
        if s.auto: steps += s.step(lambda: ''.join(f('afterEffect' if k == 0 else 'withEffect') for k, (_, f) in enumerate(sorted(s.auto, key=lambda v: v[0]))), True)
        for k in sorted(s.clicks): steps += s.step(s.clicks[k], False)
        if not steps: return None
        return f'<p:timing {NS}><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{steps}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>{s.media() if s.media else ""}</p:childTnLst></p:cTn></p:par></p:tnLst>{s.build}</p:timing>'

# ---------- theme, master and the four layouts
prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000); master = prs.slide_master
for p in master.part.rels.values():
    if p.reltype == RT.THEME:
        x = p.target_part.blob.decode('utf8')
        for k, v in THEME.items(): x = re.sub(rf'<a:{k}>.*?</a:{k}>', f'<a:{k}><a:srgbClr val="{v}"/></a:{k}>', x, flags=re.S)
        x = re.sub(r'(<a:(?:major|minor)Font>\s*)<a:latin[^>]*/>', r'\1<a:latin typeface="Overpass"/>', x); x = re.sub(r'(<a:theme [^>]*?name=")[^"]*', r'\1PAKNET', x, count=1); x = re.sub(r'(<a:(?:clr|font)Scheme name=")[^"]*', r'\1PAKNET', x); p.target_part._blob = x.encode('utf8')
HOLD = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
def ph(n, name, kind, r, style='', prompt='Click to write the title', bp=''):
    x, y, w, h = (round(v * PX) for v in r); return f'<p:sp><p:nvSpPr><p:cNvPr id="{n}" name="{name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="{kind}"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"{bp}><a:normAutofit/></a:bodyPr><a:lstStyle>{style}</a:lstStyle><a:p><a:r><a:rPr lang="en-GB"/><a:t>{prompt}</a:t></a:r></a:p></p:txBody></p:sp>'
def csld(name, bg, shapes): return parse_xml(f'<p:cSld {NS} name="{name}"><p:bg><p:bgPr>{fill(bg)}<a:effectLst/></p:bgPr></p:bg><p:spTree>{HOLD}{shapes}</p:spTree></p:cSld>')
def swap(el, new): el.replace(el.find(qn('p:cSld')), new)
m = csld('', '#E8EDEC', ph(2, 'Title', 'title', [128, 128, 1664, 132]) + ph(3, 'Text', 'body', [128, 300, 1664, 600], prompt='Click to write')); del m.attrib['name']; swap(master._element, m)
hf = master._element.find(qn('p:hf')); master._element.remove(hf) if hf is not None else None
ts = master._element.find(qn('p:txStyles')); t = ts.find(qn('p:titleStyle')); [t.remove(e) for e in list(t)]
t.append(parse_xml(f'<a:lvl1pPr {nsdecls("a")} algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="86900"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="3000" b="1" kern="1200" spc="-25"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr>'))
for k, e in enumerate(ts.find(qn('p:bodyStyle'))):
    d = e.find(qn('a:defRPr')); d.set('sz', str([2000, 1800, 1600, 1600, 1600, 1600, 1600, 1600, 1600][k])) if d is not None else None
LIGHT = '<a:lvl1pPr><a:defRPr><a:solidFill><a:schemeClr val="bg2"/></a:solidFill></a:defRPr></a:lvl1pPr>'
keep = [prs.slide_layouts[k] for k in (0, 5, 6, 3)]; [prs.slide_layouts.remove(l) for l in list(prs.slide_layouts) if l not in keep]
LAY = dict(cover=('Cover', '#E8EDEC', [189, 183, 700, 164], '<a:lvl1pPr><a:defRPr sz="8200" spc="150"><a:solidFill><a:schemeClr val="bg2"/></a:solidFill></a:defRPr></a:lvl1pPr>'), day=('Day: one sentence and one picture', '#E8EDEC', [128, 128, 1664, 132], ''), night=('Night: the story of 2008', '#' + NIGHT, [128, 128, 1664, 132], LIGHT), board=('Green board: the end', '#01411C', [128, 267, 1040, 126], LIGHT.replace('<a:defRPr>', '<a:defRPr sz="6000">')))
layouts = {}
for l, (k, (name, bg, r, style)) in zip(keep, LAY.items()):
    swap(l._element, csld(name, bg, ph(2, 'Title', 'title', r, style))); l._element.set('type', 'titleOnly'); layouts[k] = l; l._element.set('preserve', '1')

# ---------- the slides
for s in deck:
    kind = 'cover' if s['id'] == 'title' else s['cls'].split()[0]; slide = prs.slides.add_slide(layouts[kind]); title = slide.shapes.title; T = Timing(); groups = {}; cells = []; items = s['items']; k = 0
    for i in items:
        if i['t'] == 'svg' and i['parts'][0]['n'] == 'rect':
            cells = [(float(p['x']) - float(p.get('stroke-width', 0)) / 2, 4, 32, 40) for p in i['parts']]; break
    while k < len(items):
        i = items[k]; k += 1; to = slide
        if i['k'] is not None:
            if i['k'] not in groups: groups[i['k']] = slide.shapes.add_group_shape(); T.fade(groups[i['k']], s['anims'][i['k']])
            to = groups[i['k']]
        t, cls = i['t'], i.get('cls', '')
        if t == 'clip': T.clip(*movie(slide, i))
        elif t == 'img':
            p = to.shapes.add_picture(str(MEDIA / IMG[i['src']]), *(E(v) for v in i['r'])); alt(p, i['alt']); p.name = IMG[i['src']].split('.')[0]
            if i['radius']: p.auto_shape_type = MSO_SHAPE.ROUNDED_RECTANGLE; p._element.spPr.find(qn('a:prstGeom')).find(qn('a:avLst')).append(parse_xml(f'<a:gd {nsdecls("a")} name="adj" fmla="val {round(i["radius"] / min(i["r"][2:]) * 100000)}"/>'))
        elif t == 'svg' and s['id'] == 'tcp': T.graph(chart(slide, i))
        elif t == 'svg': svg(to, i, cells)
        elif t == 'check':
            x, y, w, h = i['r']; g = to.shapes.add_group_shape(); g.name = 'Tick'; shape(g, MSO_SHAPE.OVAL, [x + 3, y + 3, w - 6, h - 6], None, i['color'], 4, 'Ring'); stroke(g, [x + 14, y + 16, 16, 12], [(0, .5), (.36, 1), (1, 0)], i['color'], 4, 'Tick')
        elif t == 'oval': shape(to, MSO_SHAPE.OVAL, i['r'], i['fill'], i['line'], i['lw'], 'Stop')
        elif t == 'box' and cls == 'ttl':                      # the sign at the bottom right: two frames and the number
            inner, txt = items[k], items[k + 1]; k += 2; g = slide.shapes.add_group_shape(); g.name = words(txt); box(g, i, 'Sign'); b = box(g, inner, words(txt)); txt['align'] = 'center'; put_text(b, body(txt, txt['r'][1] - inner['r'][1] - inner['lw'] / 2 + down(txt)))
        elif t == 'box' and cls == 'plate': b = box(to, i, 'Plate'); txt = items[k]; k += 1; txt['align'] = 'center'; put_text(b, body(txt, txt['r'][1] - i['r'][1] + down(txt)))
        elif t == 'box' and i['top']: x, y, w, h = i['r']; c = to.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(x), E(y + i['lw'] / 2), E(x + w), E(y + i['lw'] / 2)); c.name = 'Line'; st = c._element.find(qn('p:style')); c._element.remove(st); c._element.spPr.append(parse_xml(line(i['top'], i['lw']).replace('<a:ln ', f'<a:ln {nsdecls("a")} ', 1)))
        elif t == 'box': box(to, i, {'sign': 'Road sign', 'brand': 'Frame', 'rail': 'Rail', 'card': 'Console', 'tracer': 'Frame', 'qr': 'QR card', 'edge': 'Frame of the board', 'env': 'Envelope', 'band': 'Row', 'band-name': 'Layer', 'call': 'Background'}.get(cls.split()[0], cls.split()[0].capitalize()))
        elif i['tag'] in ('h1', 'h2'):
            tree = slide.shapes._spTree; e = title._element; tree.remove(e); tree.append(e); x, y, w, h = i['r']; title.left, title.top, title.width, title.height = E(x), E(y + down(i)), E(w if s['id'] != 'title' else w + 12), E(h); title.name = 'Title'; put_text(title, body(i, wrap=s['id'] != 'title'))
        elif s['id'] == 'tcp' and 'tick' in cls: pass          # the chart has its own numbers
        else: text(to, i)
    for key, g in groups.items(): g.name = words(next(i for i in items if i['k'] == key and i['t'] == 'text'))[:40]
    el = slide._element; [el.remove(e) for e in el.findall(qn('p:timing'))]; ext = el.find(qn('p:extLst')); add = lambda x: ext.addprevious(x) if ext is not None else el.append(x)
    if s['id'] != 'title': add(parse_xml(f'<p:transition {NS} spd="{"med" if s["id"] in ("story", "longest") else "fast"}"><p:fade{" thruBlk=" + chr(34) + "1" + chr(34) if s["id"] in ("story", "longest") else ""}/></p:transition>'))
    x = T.xml(); x and add(parse_xml(x)); slide.notes_slide.notes_text_frame.text = notes[s['id']]

# ---------- the three speakers as sections, no play buttons on the clips
ids = {d['id']: e.get('id') for d, e in zip(deck, prs.slides._sldIdLst)}; P14 = 'xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"'; starts = [(v['start'], v['description'].split(':')[0]) for v in meta['sections'].values()]; secs = ''
for n, (st, who) in enumerate(starts):
    a = meta['order'].index(st); b = meta['order'].index(starts[n + 1][0]) if n + 1 < len(starts) else len(deck)
    secs += f'<p14:section name="{esc(who)}" id="{{{str(uuid.uuid5(uuid.NAMESPACE_URL, "paknet/" + st)).upper()}}}"><p14:sldIdLst>{"".join(f"<p14:sldId id={chr(34)}{ids[x]}{chr(34)}/>" for x in meta["order"][a:b])}</p14:sldIdLst></p14:section>'
pe = prs.part._element; [pe.remove(e) for e in pe.findall(qn('p:extLst'))]
for r in prs.part.rels.values():
    if r.reltype == RT.PRES_PROPS:
        x = etree.fromstring(r.target_part.blob); [x.remove(e) for e in x.findall(qn('p:extLst'))]; x.append(etree.fromstring(f'<p:extLst {NS}><p:ext uri="{{2FDB2607-1784-4EEB-B798-7EB5836EED8A}}"><p14:showMediaCtrls {P14} val="0"/></p:ext></p:extLst>')); r.target_part._blob = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)

# ---------- the typeface travels inside the file
def ttf(path, family, bold):
    f = TTFont(path); f.flavor = None; o, h = f['OS/2'], f['head']; sub = 'Bold' if bold else 'Regular'; f['name'].names = [n for n in f['name'].names if n.nameID in (0, 5, 13, 14)]
    for nid, v in ((1, family), (2, sub), (3, f'{family} {sub} PAKNET'), (4, f'{family} {sub}' if bold else family), (6, family.replace(' ', '') + '-' + sub)): f['name'].setName(v, nid, 3, 1, 0x409); f['name'].setName(v, nid, 1, 0, 0)
    if 'STAT' in f: del f['STAT']
    o.usWeightClass = 700 if bold else 400; o.fsSelection = (o.fsSelection & ~0b1100001) | (0x20 if bold else 0x40); h.macStyle = 1 if bold else 0; o.usWinAscent, o.usWinDescent = f['hhea'].ascent, -f['hhea'].descent; b = io.BytesIO(); f.save(b); return b.getvalue(), family, sub
def eot(data, family, sub):
    f = TTFont(io.BytesIO(data)); o = f['OS/2']; pan = o.panose; z = lambda t: struct.pack('<H', len(t.encode('utf-16-le'))) + t.encode('utf-16-le'); ver = 'Version 4'
    head = struct.pack('<III', len(data), 0x00020001, 0) + bytes(getattr(pan, a) for a in ('bFamilyType', 'bSerifStyle', 'bWeight', 'bProportion', 'bContrast', 'bStrokeVariation', 'bArmStyle', 'bLetterForm', 'bMidline', 'bXHeight')) + struct.pack('<BBIHH', 1, 0, o.usWeightClass, 0, 0x504C) + struct.pack('<6I', o.ulUnicodeRange1, o.ulUnicodeRange2, o.ulUnicodeRange3, o.ulUnicodeRange4, getattr(o, 'ulCodePageRange1', 1), getattr(o, 'ulCodePageRange2', 0)) + struct.pack('<I', f['head'].checkSumAdjustment) + b'\0' * 16 + b'\0\0' + z(family) + b'\0\0' + z(sub) + b'\0\0' + z(ver) + b'\0\0' + z(f'{family} {sub}') + b'\0\0' + z('')
    return struct.pack('<I', len(head) + 4 + len(data)) + head + data
lst = f'<p:embeddedFontLst {NS}>'; n = 0
for family, d, w in (('Overpass', 'overpass', (400, 800)), ('Overpass Mono', 'overpass-mono', (400, 700))):
    lst += f'<p:embeddedFont><p:font typeface="{family}"/>'
    for tag, weight in zip(('regular', 'bold'), w):
        n += 1; part = Part(PackURI(f'/ppt/fonts/font{n}.fntdata'), 'application/x-fontdata', prs.part.package, eot(*ttf(FONTS / d / 'files' / f'{d}-latin-{weight}-normal.woff2', family, tag == 'bold'))); lst += f'<p:{tag} r:id="{prs.part.relate_to(part, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/font")}"/>'
    lst += '</p:embeddedFont>'
pe.find(qn('p:notesSz')).addnext(parse_xml(lst + '</p:embeddedFontLst>')); pe.set('embedTrueTypeFonts', '1'); pe.set('saveSubsetFonts', '1')
pe.append(parse_xml(f'<p:extLst {NS}><p:ext uri="{{521415D9-36F7-43E2-AB2F-B90AF26B5E84}}"><p14:sectionLst {P14}>{secs}</p14:sectionLst></p:ext></p:extLst>'))
c = prs.core_properties; c.title = meta['title']; c.author = ', '.join(w for _, w in starts); c.subject = 'Computer Networks'; c.keywords = ''; c.comments = ''; c.last_modified_by = ''
prs.save(str(OUT)); print(OUT, round(OUT.stat().st_size / 1e6, 1), 'MB,', len(prs.slides), 'slides')
