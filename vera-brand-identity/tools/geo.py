"""Geometria compartilhada da identidade Vera.

Tudo é construído em unidades da fonte Syne Bold (1000 por eme), para que o
isotipo e a assinatura "vera." falem a mesma língua geométrica.

Medidas tiradas do arquivo oficial Syne 2.200 (google/fonts, ofl/syne), wght=700:
  v      : caixa 15..611 x 0..497, pé chato de 123 (249..372), entalhe interno
           chato de 47 (287..334) na altura 85, braços com 143 de largura
           horizontal e inclinação de atan(234/497) = 25,2 graus.
  period : retângulo 151 x 114 (60..211 x 0..114). O ponto da Syne é um bloco,
           não um círculo.
"""
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "..", "fonts", "Syne-Bold.ttf")

AMBAR = "#D96C2F"
AMBAR_ESCURO = "#A84D14"
PRETO = "#05060A"
OFF = "#F2EFE8"

# Medidas da Syne (unidades da fonte)
V_H = 497            # altura-x
V_STROKE = 143       # largura horizontal do braço
V_SLOPE = 234 / 497  # dx por dy da borda externa
PER_W, PER_H = 151, 114
ANG = math.degrees(math.atan(V_SLOPE))

_font = None
_tt = None


def tt():
    global _tt
    if _tt is None:
        _tt = TTFont(FONT)
    return _tt


def text_path(text, size, x=0, y=0, letter_spacing=0):
    """Desenha o texto com a Syne Bold real (com kerning do GPOS via HarfBuzz)
    e devolve (path_d, largura, lista de caixas por glifo)."""
    blob = hb.Blob.from_file_path(FONT)
    face = hb.Face(blob)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    upem = face.upem
    s = size / upem
    gs = tt().getGlyphSet()
    order = tt().getGlyphOrder()
    d = []
    pen_x = 0
    boxes = []
    from fontTools.pens.boundsPen import BoundsPen
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        ox = x + (pen_x + pos.x_offset) * s
        oy = y - pos.y_offset * s
        sp = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        tp = TransformPen(sp, (s, 0, 0, -s, ox, oy))
        gs[name].draw(tp)
        d.append(sp.getCommands())
        bp = BoundsPen(gs)
        gs[name].draw(bp)
        if bp.bounds:
            b = bp.bounds
            boxes.append((text[len(boxes)] if len(boxes) < len(text) else "?", ox + b[0] * s, oy - b[3] * s, ox + b[2] * s, oy - b[1] * s))
        else:
            boxes.append((" ", ox, oy, ox, oy))
        pen_x += pos.x_advance + letter_spacing
    return " ".join(d), pen_x * s, boxes


def poly(pts):
    return "M" + " L".join("%.2f %.2f" % p for p in pts) + " Z"


def rect(x, y, w, h):
    return poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])


def syne_v(cx, base, k=1.0):
    """O 'v' da Syne Bold, centrado em cx, com a base em y=base (SVG, y para baixo)."""
    pts = [(15, 497), (158, 497), (287, 85), (334, 85), (469, 497), (611, 497), (372, 0), (249, 0)]
    mid = (15 + 611) / 2
    return poly([(cx + (px - mid) * k, base - py * k) for px, py in pts])


def svg(paths, vb=(0, 0, 1000, 1000), bg=None, title=None):
    x, y, w, h = vb
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (x, y, w, h)]
    if title:
        out.append("<title>%s</title>" % title)
    if bg:
        out.append('<rect x="%g" y="%g" width="%g" height="%g" fill="%s"/>' % (x, y, w, h, bg))
    for d, fill in paths:
        out.append('<path d="%s" fill="%s"/>' % (d, fill))
    out.append("</svg>")
    return "\n".join(out)


def glyphs(text, size, x=0, y=0):
    """Como text_path, mas devolve um path por glifo: [(char, d)], largura."""
    blob = hb.Blob.from_file_path(FONT)
    face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True})
    s = size / face.upem
    gs = tt().getGlyphSet(); order = tt().getGlyphOrder()
    out = []; pen = 0
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        sp = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        gs[order[info.codepoint]].draw(TransformPen(sp, (s, 0, 0, -s, x + (pen + pos.x_offset) * s, y)))
        out.append((text[info.cluster], sp.getCommands()))
        pen += pos.x_advance
    return out, pen * s
