"""Fase 2 de direção criativa: 30 estudos a partir de E39 (passagem),
E37 (impulso), E25 (redução radical), com híbridos de E20 e E01.

Unidades: altura-x da Syne Bold = 497. Braço = 143 de largura horizontal,
inclinação da Syne = 234/497 (25,2°). Ponto: 151 x 114 (o ponto da Syne)
ou quadrado de 143 x 143 (o "ponto quadrado", lado = largura do braço).
"""
import math, os, json
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from shapely import affinity
import geo
from finalistas import arm_poly, center, gpath, SL

H = 497.0
S = 143.0
PW, PH = 151.0, 114.0
Q = 143.0                    # ponto quadrado: lado = largura do braço
PHI = (1 + 5 ** 0.5) / 2
G = 30.0                     # folga padrão (mesma em todos os estudos)

E = []


def est(code, linha, nome, ideia):
    def deco(fn):
        E.append(dict(code=code, linha=linha, nome=nome, ideia=ideia, fn=fn))
        return fn
    return deco


def sq(x0, y0, a=Q, b=None):
    return box(x0, y0, x0 + a, y0 + (b if b is not None else a))


def arms_channel(ch, top=-H, bot=0.0, s=S, sl=SL, sr=None, slope_r=None, top_r=None):
    """Dois braços da Syne separados por um canal vertical de largura ch no pé."""
    slope_r = sl if slope_r is None else slope_r
    sr = s if sr is None else sr
    top_r = top if top_r is None else top_r
    xl = -ch / 2 - s - SL * (bot - top)
    left = arm_poly(xl + 0, top, bot, s, -1)
    # recalcula para o pé ficar em -ch/2
    left = Polygon([(-ch / 2 - s - SL * (bot - top), top), (-ch / 2 - SL * (bot - top), top), (-ch / 2, bot), (-ch / 2 - s, bot)])
    right = Polygon([(ch / 2 + slope_r * (bot - top_r), top_r), (ch / 2 + sr + slope_r * (bot - top_r), top_r), (ch / 2 + sr, bot), (ch / 2, bot)])
    return left, right


def knock(shape, cutter, g=G):
    return shape.difference(cutter.buffer(g, join_style=2))


# ---------------------------------------------------------------------------
LA = "A · Passagem (E39)"
LB = "B · Impulso (E37)"
LC = "C · Redução radical (E25)"
LD = "D · Híbridos (E20, E01, E39 × E37)"


@est("P01", LA, "Passagem áurea", "Canal com a largura exata do ponto; o ponto fecha o v na seção áurea da altura.")
def _():
    l, r = arms_channel(Q)
    y = -H / PHI
    return [(l, "k"), (r, "k"), (sq(-Q / 2, y - Q / 2), "a")]


@est("P02", LA, "Saída", "O ponto já atravessou: metade fora do pé do v. Dinheiro saindo com destino.")
def _():
    l, r = arms_channel(Q + 2 * G)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -Q * 0.5), "a")]


@est("P03", LA, "Comporta", "Braços em alturas diferentes; o ponto no canal, na altura do braço mais baixo.")
def _():
    l, r = arms_channel(Q + 2 * G, top=-H * 0.78, top_r=-H)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -H * 0.78), "a")]


@est("P04", LA, "Canal negativo", "Cunha maciça atravessada por um canal; o ponto é a única coisa dentro dele.")
def _():
    w = H * 0.62
    wedge = Polygon([(-w - 30, -H), (w + 30, -H), (Q / 2 + 70, 0), (-Q / 2 - 70, 0)])
    ch = box(-Q / 2 - G, -H - 10, Q / 2 + G, 10)
    return [(wedge.difference(ch), "k"), (sq(-Q / 2, -H * 0.55), "a")]


@est("P05", LA, "Portal inclinado", "Dois braços paralelos inclinados no ângulo da Syne; o ponto passa entre eles.")
def _():
    a = Polygon([(-260, -H), (-260 + S, -H), (-260 + S + SL * H, 0), (-260 + SL * H, 0)])
    b = affinity.translate(a, S + Q + 2 * G + 40, 0)
    yb = -H * 0.52
    xc = -260 + S + SL * (H + yb) + G + 20
    return [(a, "k"), (b, "k"), (sq(xc, yb - Q / 2), "a")]


@est("P06", LA, "Fenda de cima", "O ponto ainda acima do canal: o instante antes de entrar.")
def _():
    l, r = arms_channel(Q + 2 * G)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -H - G - Q), "a")]


@est("P07", LA, "Eixo deslocado", "Braço esquerdo leve, direito pesado; canal fora do centro.")
def _():
    l, r = arms_channel(Q + 2 * G, s=S * 0.7, sr=S * 1.3)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -H * 0.62), "a")]


@est("P08", LA, "Corte", "O ponto é maior que o canal e corta os dois braços: ele interrompe o v.")
def _():
    l, r = arms_channel(G * 2)
    blk = box(-PW * 0.95, -H * 0.56, PW * 0.95, -H * 0.56 + PH * 1.5)
    blk = sq(-Q * 0.85, -H * 0.62, Q * 1.7, Q * 1.25)
    return [(knock(unary_union([l, r]), blk), "k"), (blk, "a")]


@est("P09", LA, "Passagem em itálico", "Todo o sistema inclinado 12°: a passagem ganha velocidade.")
def _():
    l, r = arms_channel(Q + 2 * G)
    d = sq(-Q / 2, -H * 0.6)
    return [(affinity.skew(l, xs=-12, origin=(0, 0)), "k"), (affinity.skew(r, xs=-12, origin=(0, 0)), "k"), (affinity.skew(d, xs=-12, origin=(0, 0)), "a")]


@est("P10", LA, "Fechamento", "Canal justo: os braços tocam o ponto dos dois lados. O v só existe com o ponto.")
def _():
    l, r = arms_channel(Q)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -Q), "a")]


@est("I01", LB, "Impulso", "Braço do futuro mais deitado e mais longo; o ponto no fim dele.")
def _():
    left = Polygon([(-70 - S - SL * H * 0.8, -H * 0.8), (-70 - SL * H * 0.8, -H * 0.8), (-70 + 0, 0), (-70 - S + 0, 0)])
    sr = 0.78
    right = Polygon([(-70 + 0, 0), (-70 + S * 0.0 + 140, 0), (-70 + 140 + sr * H, -H), (-70 + sr * H, -H)])
    v = unary_union([left, right])
    x = -70 + sr * H + 140 + G
    return [(v, "k"), (sq(x - Q * 0.2, -H - G - Q), "a")]


@est("I02", LB, "Impulso alinhado", "O ponto senta exatamente no topo do braço, com a mesma largura.")
def _():
    sr = 0.72
    left = Polygon([(-S - SL * H * 0.72, -H * 0.72), (-SL * H * 0.72, -H * 0.72), (0, 0), (-S, 0)])
    right = Polygon([(0, 0), (S, 0), (S + sr * (H - Q - G), -(H - Q - G)), (sr * (H - Q - G), -(H - Q - G))])
    x0 = sr * H
    top = Polygon([(sr * H, -H), (sr * H + S, -H), (sr * (H - Q) + S, -(H - Q)), (sr * (H - Q), -(H - Q))])
    return [(unary_union([left, right]), "k"), (top, "a")]


@est("I03", LB, "Ganho", "O braço do futuro engrossa ao subir: ganha força no caminho.")
def _():
    left = Polygon([(-S - SL * H * 0.7, -H * 0.7), (-SL * H * 0.7, -H * 0.7), (0, 0), (-S * 0.9, 0)])
    right = Polygon([(-S * 0.9, 0), (40, 0), (0.6 * H + S * 1.4, -H), (0.6 * H - 10, -H)])
    return [(unary_union([left, right]), "k"), (sq(0.6 * H + S * 1.4 + G, -H - G - Q * 0.8, Q * 0.8), "a")]


@est("I04", LB, "Canto", "O v do impulso cortado de um quadrado âmbar; o canto que sobra é o ponto.")
def _():
    a = 560
    sqr = box(-a / 2, -a / 2, a / 2, a / 2)
    left = Polygon([(-a / 2 + 40, -a / 2 - 10), (-a / 2 + 40 + 120, -a / 2 - 10), (-20, a / 2 - 60), (-120, a / 2 - 60)])
    right = Polygon([(-120, a / 2 - 60), (-20, a / 2 - 60), (a / 2 + 60, -a / 2 + 40), (a / 2 - 60, -a / 2 - 60)])
    cut = unary_union([left, right]).buffer(0, join_style=2)
    rest = sqr.difference(cut)
    parts = sorted(rest.geoms, key=lambda g: g.area) if rest.geom_type == "MultiPolygon" else [rest]
    return [(p, "a") for p in parts]


@est("I05", LB, "Partida curta", "Presente curto, futuro longo: proporção 1 : 1,618 entre os braços.")
def _():
    hl = H / PHI
    left = Polygon([(-S - SL * hl, -hl), (-SL * hl, -hl), (0, 0), (-S, 0)])
    right = Polygon([(-S, 0), (0, 0), (SL * H, -H), (SL * H - S, -H)])
    right = Polygon([(-S, 0), (0, 0), (SL * (H - Q - G) , -(H - Q - G)), (SL * (H - Q - G) - S, -(H - Q - G))])
    tip = sq(SL * H - S, -H, S, Q)
    return [(unary_union([left, right]), "k"), (affinity.skew(tip, xs=-geo.ANG, origin=(SL * H - S / 2, -H + Q / 2)), "a")]


@est("I06", LB, "Toque", "O ponto encosta no braço por um único canto: tensão máxima.")
def _():
    left = Polygon([(-S - SL * H * 0.75, -H * 0.75), (-SL * H * 0.75, -H * 0.75), (0, 0), (-S, 0)])
    sr = 0.7
    right = Polygon([(-S, 0), (0, 0), (sr * H, -H), (sr * H - S, -H)])
    return [(unary_union([left, right]), "k"), (sq(sr * H, -H - Q), "a")]


@est("I07", LB, "Ângulo de Syne × 2", "Braço esquerdo a 25,2°, direito a 50,4°: o dobro do ângulo da fonte.")
def _():
    t2 = math.tan(math.radians(2 * geo.ANG))
    hl = H * 0.85
    left = Polygon([(-S - SL * hl, -hl), (-SL * hl, -hl), (0, 0), (-S, 0)])
    hr = H * 0.82
    right = Polygon([(-S, 0), (0, 0), (t2 * hr + S * 0.3, -hr), (t2 * hr + S * 0.3 - S * 1.25, -hr)])
    x = t2 * hr + S * 0.3
    return [(unary_union([left, right]), "k"), (sq(x + G, -hr - G - Q * 0.85, Q * 0.85), "a")]


@est("I08", LB, "Impulso + passagem", "A assimetria do E37 com o canal do E39: o ponto escapa pelo vão em direção ao alto.")
def _():
    l, r = arms_channel(Q + 2 * G, top=-H * 0.72, top_r=-H, slope_r=0.62)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -H * 0.72 + 0), "a")]


@est("R01", LC, "Barra e ponto", "Uma diagonal da Syne e o ponto quadrado no pé, com a mesma largura do braço.")
def _():
    a = Polygon([(-S - SL * H, -H), (-SL * H, -H), (0, 0), (-S, 0)])
    return [(a, "k"), (sq(G, -Q), "a")]


@est("R02", LC, "Barra áurea", "O ponto afastado da barra pela proporção áurea do braço.")
def _():
    a = Polygon([(-S - SL * H, -H), (-SL * H, -H), (0, 0), (-S, 0)])
    return [(a, "k"), (sq(S / PHI, -Q), "a")]


@est("R03", LC, "Partida", "O ponto no alto, onde a barra começa: a decisão vem antes do caminho.")
def _():
    a = Polygon([(-S - SL * (H - Q - G) + SL * 0, -(H - Q - G)), (-SL * (H - Q - G), -(H - Q - G)), (0, 0), (-S, 0)])
    x = -S - SL * H
    return [(a, "k"), (sq(x, -H), "a")]


@est("R04", LC, "Pouso", "A barra termina sobre o ponto, recortada por ele.")
def _():
    a = Polygon([(-S - SL * H, -H), (-SL * H, -H), (40, 0), (-S + 40, 0)])
    d = sq(-Q * 0.25, -Q)
    return [(knock(a, d), "k"), (d, "a")]


@est("R05", LC, "Bota", "Barra e ponto fundidos num único corpo. Lê-se como bota ou L itálico: descartado.")
def _():
    a = Polygon([(-S - SL * H, -H), (-SL * H, -H), (0, -Q), (Q + 20, -Q), (Q + 20, 0), (-S, 0)])
    return [(a, "k")]


@est("R06", LC, "Ascensão", "Barra subindo para a direita e o ponto no alto: barra-ponto lida como ambição.")
def _():
    a = Polygon([(0, 0), (S, 0), (S + SL * (H - Q - G), -(H - Q - G)), (SL * (H - Q - G), -(H - Q - G))])
    return [(a, "k"), (sq(SL * H + S - Q + 0, -H), "a")]


@est("R07", LC, "Vértice implícito", "Barra à esquerda e ponto à direita, posicionados onde estaria o pé do outro braço: o olho completa o v.")
def _():
    a = Polygon([(-S - SL * H, -H), (-SL * H, -H), (0, 0), (-S, 0)])
    # o ponto ocupa o lugar do topo do braço direito ausente
    x = SL * H - S + 60
    return [(a, "k"), (sq(x, -H), "a")]


@est("H01", LD, "Cunha-destino", "Quadrado partido por um canal em v; a cunha de baixo é o destino.")
def _():
    a = 600
    sqr = box(-a / 2, -a, a / 2, 0)
    ch = unary_union([LineString([(-a / 2, -a), (0, 0)]).buffer(G, cap_style=2, join_style=2), LineString([(a / 2, -a), (0, 0)]).buffer(G, cap_style=2, join_style=2)])
    rest = sqr.difference(ch)
    parts = sorted(rest.geoms, key=lambda g: g.centroid.y)
    top = parts[0]
    sides = parts[1:]
    return [(top, "a")] + [(p, "k") for p in sides]


@est("H02", LD, "Fundo do vale", "Quadrado com canal em v; no fundo do canal sobra um quadrado: o ponto.")
def _():
    a = 600
    sqr = box(-a / 2, -a, a / 2, 0)
    ch = Polygon([(-a / 2 + 120, -a - 5), (a / 2 - 120, -a - 5), (Q / 2 + G, -Q - G), (-Q / 2 - G, -Q - G)])
    body = sqr.difference(ch).difference(box(-Q / 2 - G, -Q - G, Q / 2 + G, 1))
    return [(body, "k"), (sq(-Q / 2, -Q), "a")]


@est("H03", LD, "Pé quadrado", "Os braços pousam no ponto; o pé do v tem a largura exata do quadrado.")
def _():
    l, r = arms_channel(Q, bot=-Q - G)
    return [(l, "k"), (r, "k"), (sq(-Q / 2, -Q), "a")]


@est("H04", LD, "Placa de passagem", "A passagem (E39) vazada num quadrado de tinta: o ícone já é a placa.")
def _():
    a = 640
    plate = box(-a / 2, -a / 2 - 250, a / 2, a / 2 - 250)
    l, r = arms_channel(Q + 2 * G, top=-H, bot=0)
    l = affinity.translate(l, 0, 0)
    return [(plate.difference(l).difference(r), "k"), (sq(-Q / 2, -H * 0.6), "a")]


@est("H05", LD, "Destrava", "O ponto no vértice, maior que o vão, recorta os dois braços: ele destrava o v.")
def _():
    l, r = arms_channel(0, bot=0)
    v = unary_union([l, r])
    d = sq(-Q * 0.75, -Q * 1.5, Q * 1.5, Q * 1.5)
    return [(knock(v, d), "k"), (d, "a")]


def render_svg(parts, fg=geo.PRETO, am=geo.AMBAR, bg=None):
    body = []
    if bg:
        body.append('<rect width="1000" height="1000" fill="%s"/>' % bg)
    for g, r in parts:
        body.append('<path fill-rule="evenodd" d="%s" fill="%s"/>' % (gpath(g), fg if r == "k" else am))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">' + "".join(body) + "</svg>"


def built():
    out = []
    for e in E:
        parts, _, _ = center(e["fn"](), target=620)
        out.append(dict(e, parts=parts))
    return out


if __name__ == "__main__":
    D = os.path.join(geo.HERE, "..", "estudos-fase2")
    os.makedirs(D, exist_ok=True)
    meta = []
    for e in built():
        fn = e["code"].lower() + ".svg"
        open(os.path.join(D, fn), "w").write(render_svg(e["parts"]))
        meta.append(dict(code=e["code"], linha=e["linha"], nome=e["nome"], ideia=e["ideia"], arquivo=fn))
    json.dump(meta, open(os.path.join(D, "estudos.json"), "w"), ensure_ascii=False, indent=1)
    # folha de contato
    cells = []
    for e in built():
        light = render_svg(e["parts"])
        dark = render_svg(e["parts"], fg=geo.OFF)
        mono = render_svg(e["parts"], am=geo.PRETO)
        sm = "".join('<span style="width:%dpx">%s</span>' % (z, dark) for z in (32, 24, 16))
        sm += '<span style="width:16px;filter:blur(.7px)">%s</span>' % dark
        cells.append('<div class=c><div class=big>%s</div><div class=sm>%s<span class=mono style="width:32px">%s</span></div><b>%s %s</b><i>%s</i></div>' % (light, sm, mono, e["code"], e["nome"], e["linha"]))
    html = '<!doctype html><meta charset=utf-8><style>body{margin:0;background:#E8E4DC;font:12px system-ui;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px}.c{background:#F2EFE8;padding:8px}.big svg{width:100%;display:block}.sm{background:#05060A;display:flex;gap:10px;align-items:center;padding:8px}.sm span{line-height:0}.sm svg{width:100%}.sm .mono{background:#F2EFE8}b{display:block;margin-top:4px}i{color:#666}</style>' + "".join(cells)
    open(os.path.join(D, "_folha.html"), "w").write(html)
    print(len(meta))
