"""Fase de refinamento: cinco finalistas construídos com precisão.

Todos em uma caixa de 1000 x 1000, centrados opticamente, nas medidas da Syne
Bold (braço de 143/497 da altura, inclinação 25,2°, ponto 151 x 114).
Cada finalista devolve: lista de (geometria, papel) e guias de construção.
"""
import math, os
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely import affinity
import geo

C = 500
SL = geo.V_SLOPE                    # 0,4708 dx/dy
R_STROKE = 143 / 497                # braço / altura-x
R_PW, R_PH = 151 / 497, 114 / 497   # ponto / altura-x


def blk(x0, y0, w, h):
    return box(x0, y0, x0 + w, y0 + h)


def arm_poly(x_top_outer, y_top, y_bot, s, side):
    """Braço da Syne: topo e base horizontais, bordas com inclinação SL.
    side=-1 braço esquerdo (desce para a direita), +1 direito (desce para a esquerda)."""
    dy = y_bot - y_top
    if side < 0:
        x0 = x_top_outer
        return Polygon([(x0, y_top), (x0 + s, y_top), (x0 + s + SL * dy, y_bot), (x0 + SL * dy, y_bot)])
    x1 = x_top_outer
    return Polygon([(x1 - s, y_top), (x1, y_top), (x1 - SL * dy, y_bot), (x1 - s - SL * dy, y_bot)])


def center(parts, guides=None, target=640, oy=0.0):
    """Escala e centraliza (centro óptico levemente acima do centro geométrico)."""
    g = unary_union([p for p, _ in parts])
    x0, y0, x1, y1 = g.bounds
    k = target / max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    def tf(p):
        p = affinity.translate(p, -cx, -cy)
        p = affinity.scale(p, k, k, origin=(0, 0))
        return affinity.translate(p, C, C + oy)
    out = [(tf(p), r) for p, r in parts]
    gl = [(tf(p), kind) for p, kind in (guides or [])]
    return out, gl, k


# ---------------------------------------------------------------------------
# F1 · DESTINO — a trajetória que termina no ponto
# ---------------------------------------------------------------------------
def f1():
    H = 497.0
    s = 143.0
    foot = 123.0
    # braço direito (o futuro) mais alto que o esquerdo (o presente)
    yb = 0.0
    y_left = -H * 0.80        # o presente começa mais baixo
    y_right = -H * 1.06       # o futuro vai mais longe
    gap = 34.0
    ph = 114.0
    # braço esquerdo: termina no pé chato
    xl_top = -foot / 2 - SL * (yb - y_left)
    left = arm_poly(xl_top, y_left, yb, s, -1)
    # braço direito inteiro até y_right, depois cortado: o topo vira o ponto
    xr_top = foot / 2 + SL * (yb - y_right)
    right_full = arm_poly(xr_top, y_right, yb, s, +1)
    cut = y_right + ph
    right = right_full.difference(box(-2000, -2000, 2000, cut + gap))
    # o ponto: retângulo da Syne (151x114) assentado no eixo do braço
    arm_center_top = xr_top - s / 2 - SL * ph / 2
    pw = 151.0 * (s / 143.0) * 1.0
    dot = blk(arm_center_top - pw / 2 + 8, y_right, pw, ph)
    v = unary_union([left, right, box(-foot / 2, yb - 1, foot / 2, yb)])
    guides = [
        (box(-2000, y_left - 0.5, 2000, y_left + 0.5), "h"),
        (box(-2000, y_right - 0.5, 2000, y_right + 0.5), "h"),
        (box(-2000, yb - 0.5, 2000, yb + 0.5), "h"),
        (box(-2000, cut + gap - 0.5, 2000, cut + gap + 0.5), "h"),
    ]
    return center([(v, "k"), (dot, "a")], guides, target=620, oy=6)


# ---------------------------------------------------------------------------
# F2 · ENCAIXE — o vazio do v tem a forma exata do ponto
# ---------------------------------------------------------------------------
def f2():
    H = 497.0
    s = 143.0
    pw, ph = 151.0, 114.0
    g = 30.0
    notch_w = pw + 2 * g               # largura do fundo do entalhe
    floor = 0.0                        # fundo do entalhe
    depth_below = 150.0                # massa abaixo do entalhe
    top = -(H - depth_below) - 60
    # bordas internas sobem do fundo do entalhe com a inclinação da Syne
    xin = notch_w / 2
    xin_top = xin + SL * (floor - top)
    xout_top = xin_top + s
    xout_bot = xout_top - SL * (floor + depth_below - top)
    body = Polygon([(-xout_top, top), (-xin_top, top), (-xin, floor), (xin, floor), (xin_top, top), (xout_top, top),
                    (xout_bot, floor + depth_below), (-xout_bot, floor + depth_below)])
    dot = blk(-pw / 2, floor - g - ph, pw, ph)
    guides = [(box(-xin, floor - g - ph, xin, floor), "slot")]
    return center([(body, "k"), (dot, "a")], guides, target=640, oy=10)


# ---------------------------------------------------------------------------
# F3 · MARCO — o próprio ponto da Syne, entalhado pelo v
# ---------------------------------------------------------------------------
def f3():
    pw, ph = 151.0, 114.0
    k = 4.2
    w, h = pw * k, ph * k            # bloco na proporção exata do ponto (1,325)
    b0 = box(-w / 2, -h / 2, w / 2, h / 2)
    floor_w = 47.0 / 143.0 * (w * 0.23)   # fundo chato do entalhe, como na Syne
    depth = h * 0.56
    top_half = floor_w / 2 + SL * depth
    notch = Polygon([(-top_half, -h / 2 - 1), (top_half, -h / 2 - 1), (floor_w / 2, -h / 2 + depth), (-floor_w / 2, -h / 2 + depth)])
    mark = b0.difference(notch)
    guides = [(box(-w / 2, -h / 2, w / 2, h / 2).exterior.buffer(1.5), "line")]
    return center([(mark, "a")], guides, target=640, oy=0)


# ---------------------------------------------------------------------------
# F4 · PÉ — as duas trajetórias pousam no ponto
# ---------------------------------------------------------------------------
def f4():
    H = 497.0
    s = 143.0
    pw, ph = 151.0, 114.0
    gap = 30.0
    yb = 0.0
    top = -H
    # o pé do v tem exatamente a largura do ponto
    v_bot = yb - ph - gap
    xl_top = -pw / 2 - SL * (v_bot - top) - 6
    left = arm_poly(xl_top, top, v_bot, s, -1)
    right = arm_poly(-xl_top, top, v_bot, s, +1)
    v = unary_union([left, right])
    dot = blk(-pw / 2, yb - ph, pw, ph)
    guides = [(box(-pw / 2 - 0.5, -900, -pw / 2 + 0.5, 100), "v"), (box(pw / 2 - 0.5, -900, pw / 2 + 0.5, 100), "v")]
    return center([(v, "k"), (dot, "a")], guides, target=620, oy=4)


# ---------------------------------------------------------------------------
# F5 · LIGADURA — v e ponto viram um único sinal
# ---------------------------------------------------------------------------
def f5():
    H = 497.0
    pts = [(15, 497), (158, 497), (287, 85), (334, 85), (469, 497), (611, 497), (372, 0), (249, 0)]
    v = Polygon([(x, -y) for x, y in pts])
    pw, ph = 151.0, 114.0
    # o ponto entra no vão sob o braço direito, tocando a linha de base
    # posição: a borda externa do braço passa a 30 un. do canto do ponto
    yx = -ph - 30
    x_arm = 372 + SL * (ph + 30)       # borda externa do braço na altura do topo do ponto + folga
    dot = blk(x_arm - pw * 0.30, -ph, pw, ph)
    dot = blk(560, -ph, pw, ph)
    return center([(v, "k"), (dot, "a")], [], target=660, oy=0)


FINALISTAS = [
    dict(id="f1", nome="Destino", fn=f1, territorio="Assimetria e escolha (E21 → E37)",
         frase="A trajetória que termina no ponto."),
    dict(id="f2", nome="Encaixe", fn=f2, territorio="Encaixe (E06)",
         frase="O vazio tem a forma exata do que vai ocupá-lo."),
    dict(id="f3", nome="Marco", fn=f3, territorio="Monolitos / derivados do ponto (E17 → E29)",
         frase="O ponto da Syne, entalhado pelo v."),
    dict(id="f4", nome="Pé", fn=f4, territorio="Vértice-destino (E01 → E28)",
         frase="As duas trajetórias pousam no mesmo ponto."),
    dict(id="f5", nome="Ligadura", fn=f5, territorio="Encaixe / tipográfico (E10)",
         frase="v e ponto fundidos num único sinal."),
]


def gpath(g):
    polys = [g] if g.geom_type == "Polygon" else list(getattr(g, "geoms", []))
    parts = []
    for p in polys:
        if p.is_empty:
            continue
        for ring in [p.exterior] + list(p.interiors):
            cs = list(ring.coords)[:-1]
            parts.append("M" + " L".join("%.1f %.1f" % c for c in cs) + "Z")
    return " ".join(parts)
