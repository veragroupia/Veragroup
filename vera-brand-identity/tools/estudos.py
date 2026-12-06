"""Fase de divergência: 50 estudos geométricos em 10 territórios.

Cada estudo devolve uma lista de (geometria shapely, papel), onde papel é
"k" (cor de texto da superfície) ou "a" (âmbar). Gera SVG por estudo e uma
folha de contato. Rode:  python3 tools/estudos.py
"""
import math, os, json
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
from shapely import affinity
import geo

OUT = os.path.join(geo.HERE, "..", "estudos")
C = 500
# v-base proporcional à Syne: altura 540
T, B = 230, 770
H = B - T
W = 0.6 * H          # meia-largura externa no topo (596/497/2 = 0,6)
S = 0.288 * H        # largura horizontal do braço
F = 0.247 * H        # pé chato
N = 0.095 * H        # entalhe interno chato
PW, PH = 0.304 * H, 0.229 * H   # o ponto da Syne na mesma escala (151x114 / 497)
GAP = 0.06 * H


def vee(cx=C, t=T, b=B, w=W, s=S, f=F, n=N):
    m = (w - f / 2) / (b - t)
    yn = t + (w - s - n / 2) / m
    return Polygon([(cx - w, t), (cx - w + s, t), (cx - n / 2, yn), (cx + n / 2, yn),
                    (cx + w - s, t), (cx + w, t), (cx + f / 2, b), (cx - f / 2, b)])


def arm(side, cx=C, t=T, b=B, w=W, s=S, f=F):
    """Um braço do v como paralelogramo, de t até b (sem se encontrar)."""
    m = (w - f / 2) / (b - t)
    if side < 0:
        return Polygon([(cx - w, t), (cx - w + s, t), (cx - w + s + m * (b - t), b), (cx - w + m * (b - t), b)])
    return Polygon([(cx + w - s, t), (cx + w, t), (cx + w - m * (b - t), b), (cx + w - s - m * (b - t), b)])


def blk(cx, cy, w=PW, h=PH):
    return box(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def hband(y0, y1):
    return box(-5000, y0, 5000, y1)


def rrect(x0, y0, x1, y1, r):
    return box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, resolution=32)


def stroke(pts, width, cap="flat", join="mitre"):
    caps = {"flat": 2, "round": 1, "square": 3}
    joins = {"mitre": 2, "round": 1, "bevel": 3}
    return LineString(pts).buffer(width / 2, cap_style=caps[cap], join_style=joins[join], mitre_limit=8)


def skew(g, deg, origin=(C, C)):
    return affinity.skew(g, xs=deg, origin=origin)


# ---------------------------------------------------------------------------
# Territórios e estudos
# ---------------------------------------------------------------------------
E = []


def est(code, territorio, nome, nota):
    def deco(fn):
        E.append(dict(code=code, territorio=territorio, nome=nome, nota=nota, fn=fn))
        return fn
    return deco

T1 = "1 · Vértice-destino"
T2 = "2 · Encaixe (o lugar exato)"
T3 = "3 · Trajetória contínua"
T4 = "4 · Monolitos"
T5 = "5 · Assimetria e escolha"
T6 = "6 · Derivados do ponto da Syne"
T7 = "7 · Alocação da renda"
T8 = "8 · Estabilidade × movimento"
T9 = "9 · Módulo e padrão"
T10 = "10 · Abstratos proprietários"


@est("E01", T1, "Pé-destino", "O pé chato do v da Syne vira o ponto: as duas trajetórias terminam no mesmo bloco.")
def _():
    v = vee()
    cut = B - PH
    top = v.difference(hband(cut - GAP / 2, 9999))
    return [(top, "k"), (blk(C, B - PH / 2, PW, PH), "a")]


@est("E02", T1, "Vértice pendurado", "Os braços se encontram e o ponto fica logo abaixo do vértice.")
def _():
    v = vee(t=T - 40, b=B - 120, f=0, n=0, w=W * 0.92)
    return [(v, "k"), (blk(C, B - 120 + GAP + PH / 2), "a")]


@est("E03", T1, "Ponte", "Os braços não se tocam; o ponto, mais largo que o vão, os une.")
def _():
    a1 = arm(-1, b=B - PH - GAP, f=PW * 0.9)
    a2 = arm(1, b=B - PH - GAP, f=PW * 0.9)
    return [(a1, "k"), (a2, "k"), (blk(C, B - PH / 2, PW * 1.25, PH), "a")]


@est("E04", T1, "Cume", "v invertido com o ponto no topo: ambição como montanha.")
def _():
    v = affinity.rotate(vee(), 180, origin=(C, C))
    v = v.difference(hband(0, T + PH + GAP / 2))
    return [(v, "k"), (blk(C, T + PH / 2), "a")]


@est("E05", T1, "Janela no pé", "v maciço com o ponto vazado no pé: o destino como abertura.")
def _():
    v = vee(f=PW + 2 * 60)
    hole = blk(C, B - PH / 2 - 50)
    return [(v.difference(hole), "k")]


@est("E06", T2, "Encaixe", "O entalhe do v tem exatamente a forma do ponto: cada real tem um lugar.")
def _():
    v = vee(n=PW + 2 * GAP, f=PW + 2 * GAP + 2 * S * 0.62)
    yb = v.bounds[3]
    # assento: o ponto pousa no fundo do entalhe
    m = (W - (PW + 2 * GAP + 2 * S * 0.62) / 2) / H
    yn = T + (W - S - (PW + 2 * GAP) / 2) / m
    return [(v, "k"), (blk(C, yn - GAP - PH / 2), "a")]


@est("E07", T2, "Entrando", "O ponto paira na boca do v, no alto: dinheiro entrando no cofrinho.")
def _():
    return [(vee(), "k"), (blk(C, T + PH / 2), "a")]


@est("E08", T2, "Fenda", "v maciço com fenda no topo e o ponto acima. Leitura de cofrinho literal demais.")
def _():
    tri = Polygon([(C - W, T + 80), (C + W, T + 80), (C + F / 2, B), (C - F / 2, B)])
    slot = box(C - PW / 2, T + 60, C + PW / 2, T + 80 + 70)
    return [(tri.difference(slot), "k"), (blk(C, T - 10), "a")]


@est("E09", T2, "Canal", "Quadrado com canal em v; o ponto no fim do canal.")
def _():
    sq = box(C - 300, C - 300, C + 300, C + 300)
    ch = vee(t=C - 340, b=C + 160, w=300, s=160, f=160, n=160).difference(box(0, 0, 0, 0))
    inner = Polygon([(C - 220, C - 300), (C + 220, C - 300), (C + 80, C + 160), (C - 80, C + 160)])
    return [(sq.difference(inner), "k"), (blk(C, C + 110, 140, 100), "a")]


@est("E10", T2, "Ligadura v.", "O ponto entra no vazio sob o braço direito: v e ponto viram um só sinal.")
def _():
    v = vee(cx=C - 60)
    return [(v, "k"), (blk(C + W - 60 - PW * 0.15, B - PH / 2), "a")]


@est("E11", T3, "Fio com destino", "Um traço desenha o v e termina num bloco.")
def _():
    s = stroke([(C - 300, T + 20), (C, B - 40), (C + 220, T + 230)], 90, cap="flat")
    return [(s, "k"), (blk(C + 260, T + 140, 150, 114), "a")]


@est("E12", T3, "Descida e chegada", "Linha do presente desce e chega ao ponto.")
def _():
    s = stroke([(C - 330, T + 40), (C - 120, T + 40), (C + 130, B - 60)], 110)
    return [(s, "k"), (blk(C + 250, B - 117), "a")]


@est("E13", T3, "Assinatura", "O v continua em linha horizontal até o ponto, como uma assinatura.")
def _():
    s = stroke([(C - 330, T + 60), (C - 150, B - 60), (C + 30, T + 160)], 95, join="mitre")
    s2 = stroke([(C - 150, B - 60), (C + 220, B - 60)], 95)
    return [(unary_union([s, s2]), "k"), (blk(C + 300, B - 60, 120, 95), "a")]


@est("E14", T3, "Espiral ao ponto", "Trajetória curva que fecha no ponto. Ilegível em 16 px.")
def _():
    pts = []
    for i in range(0, 300):
        a = i / 300 * 3.2 * math.pi
        r = 300 - i * 0.85
        pts.append((C + r * math.cos(a), C + r * math.sin(a)))
    return [(stroke(pts, 60, cap="round"), "k"), (blk(C, C, 110, 84), "a")]


@est("E15", T3, "Ziguezague", "Dois vês em sequência terminando no ponto. Vira gráfico de crescimento.")
def _():
    s = stroke([(C - 360, T + 80), (C - 200, B - 80), (C - 40, T + 180), (C + 120, B - 180), (C + 260, T + 40)], 80)
    return [(s, "k"), (blk(C + 320, T + 20, 120, 90), "a")]


@est("E16", T4, "Placa vazada", "Quadrado com o v vazado e o ponto âmbar.")
def _():
    sq = rrect(C - 330, C - 330, C + 330, C + 330, 70)
    v = vee(cx=C - 40, t=C - 200, b=C + 200, w=230, s=105, f=90, n=30)
    return [(sq.difference(v).difference(blk(C + 230, C + 158, 110, 84)), "k"), (blk(C + 230, C + 158, 110, 84), "a")]


@est("E17", T4, "Bloco entalhado", "O próprio ponto, grande, com um v cortado de cima.")
def _():
    b0 = blk(C, C, 640, 640 / 1.325)
    notch = Polygon([(C - 200, C - 260), (C + 200, C - 260), (C + 40, C + 60), (C - 40, C + 60)])
    return [(b0.difference(notch), "a")]


@est("E18", T4, "Cunha com janela", "v preenchido (cunha) com o ponto vazado dentro.")
def _():
    tri = Polygon([(C - W, T), (C + W, T), (C + F / 2, B), (C - F / 2, B)])
    hole = blk(C, T + 150)
    return [(tri.difference(hole), "k")]


@est("E19", T4, "Círculo mordido", "Círculo com entalhe em v. Lembra personagem de jogo; descartado.")
def _():
    c = Point(C, C).buffer(320, resolution=64)
    n = Polygon([(C - 140, C - 400), (C + 140, C - 400), (C, C - 40)])
    return [(c.difference(n), "k"), (blk(C, C + 120, 120, 90), "a")]


@est("E20", T4, "Quadrado partido", "Quadrado cortado por dois traços em v; a cunha de baixo é âmbar.")
def _():
    sq = box(C - 300, C - 300, C + 300, C + 300)
    l1 = stroke([(C - 300, C - 300), (C, C + 300)], 40)
    l2 = stroke([(C + 300, C - 300), (C, C + 300)], 40)
    cut = sq.difference(l1).difference(l2)
    parts = sorted(cut.geoms, key=lambda g: g.centroid.y) if cut.geom_type == "MultiPolygon" else [cut]
    out = [(p, "k") for p in parts[:-1]] + [(parts[-1], "a")] if len(parts) > 1 else [(cut, "k")]
    return out


@est("E21", T5, "Braço longo", "O braço do futuro é mais alto que o do presente; o ponto no topo dele.")
def _():
    a1 = arm(-1, t=T + 140)
    a1 = vee(t=T, b=B).intersection(box(0, T + 140, C, 2000))
    a2 = vee(t=T, b=B).intersection(box(C, T + PH + GAP, 2000, 2000))
    return [(unary_union([a1, a2]), "k"), (blk(C + W - S / 2 - 20, T + PH / 2, S + 40, PH), "a")]


@est("E22", T5, "Raiz", "Braço curto e braço longo: lê-se como sinal de raiz ou visto. Clichê.")
def _():
    s = stroke([(C - 320, C + 20), (C - 160, B - 60), (C + 260, T + 60)], 110)
    return [(s, "k"), (blk(C + 300, T + 40, 120, 90), "a")]


@est("E23", T5, "Pesos diferentes", "Braço fino (gasto) e braço grosso (destino).")
def _():
    a1 = arm(-1, s=S * 0.45, f=F)
    a2 = arm(1, s=S * 1.25, f=F)
    return [(unary_union([a1, a2, box(C - F / 2, B - 10, C + F / 2, B)]), "k"), (blk(C + W - S * 0.62, T - PH / 2 - GAP), "a")]


@est("E24", T5, "Degraus", "Braço feito de blocos que sobem. Gráfico de crescimento: proibido.")
def _():
    out = []
    for i in range(4):
        out.append((blk(C - 180 + i * 130, B - 60 - i * 130, 110, 110), "a" if i == 3 else "k"))
    return out


@est("E25", T5, "Barra e ponto", "Só a descida: uma diagonal e o ponto.")
def _():
    a = arm(-1, cx=C + 140)
    return [(a, "k"), (blk(C + 140 + 30, B - PH / 2), "a")]


@est("E26", T6, "Ponto em marcha", "O ponto inclinado no ângulo do v (25°): o ponto em movimento.")
def _():
    return [(skew(blk(C, C, 420, 318), -geo.ANG), "a")]


@est("E27", T6, "Dois pontos", "Ponto de partida e ponto de chegada na diagonal do v.")
def _():
    return [(blk(C - 150, C - 140, 300, 226), "k"), (blk(C + 150, C + 140, 300, 226), "a")]


@est("E28", T6, "v de pontos", "O v montado com três pontos inclinados.")
def _():
    a1 = arm(-1, b=B - PH - GAP)
    a2 = arm(1, b=B - PH - GAP)
    return [(a1, "k"), (a2, "k"), (blk(C, B - PH / 2), "a")]


@est("E29", T6, "Ponto-assento", "O ponto com um entalhe em v no topo: ele mesmo vira o lugar.")
def _():
    b0 = blk(C, C + 80, 560, 300)
    n = Polygon([(C - 130, C - 70), (C + 130, C - 70), (C, C + 70)])
    v = vee(t=C - 330, b=C - 20, w=220, s=90, f=0, n=0)
    return [(b0.difference(n), "a")]


@est("E30", T6, "v. tipográfico", "Controle: v e ponto da Syne, colados. Referência, não candidato.")
def _():
    d, w, boxes = geo.text_path("v.", 900, 0, 0)
    return [("PATH:" + d, "mix")]


@est("E31", T7, "Três destinos", "Retângulo dividido por um v: a cunha central é o destino.")
def _():
    r = box(C - 340, C - 220, C + 340, C + 220)
    w = Polygon([(C - 200, C - 230), (C + 200, C - 230), (C, C + 230)])
    g1 = r.difference(w.buffer(22, join_style=2))
    return [(g1, "k"), (w.intersection(r).buffer(-22, join_style=2), "a")]


@est("E32", T7, "Grade de envelopes", "Quatro blocos, um âmbar. Genérico demais.")
def _():
    out = []
    for i, (dx, dy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]):
        out.append((blk(C + dx * 150, C + dy * 115, 270, 200), "a" if i == 3 else "k"))
    return out


@est("E33", T7, "Fluxos", "Várias linhas convergindo no ponto. Some em tamanho pequeno.")
def _():
    out = []
    for i in range(5):
        x = C - 320 + i * 160
        out.append((stroke([(x, T), (C, B - PH - 20)], 34), "k"))
    return [(unary_union([g for g, _ in out]), "k"), (blk(C, B - PH / 2), "a")]


@est("E34", T7, "Forquilha", "Uma linha que se abre em duas: decisão. Lembra Y e seta.")
def _():
    s = unary_union([stroke([(C, B), (C, C + 40)], 120), stroke([(C, C + 60), (C - 260, T)], 120), stroke([(C, C + 60), (C + 260, T)], 120)])
    return [(s, "k"), (blk(C, B + 10, 150, 60), "a")]


@est("E35", T7, "Envelope", "A aba em v do envelope: orçamento por envelopes. Ícone de e-mail.")
def _():
    r = box(C - 340, C - 230, C + 340, C + 230)
    flap = stroke([(C - 340, C - 230), (C, C + 40), (C + 340, C - 230)], 50)
    return [(r.difference(flap), "k"), (blk(C, C + 120, 140, 100), "a")]


@est("E36", T8, "Parado e em marcha", "Bloco reto e bloco inclinado lado a lado.")
def _():
    return [(blk(C - 170, C, 260, 340), "k"), (skew(blk(C + 170, C, 260, 340), -geo.ANG, (C + 170, C)), "a")]


@est("E37", T8, "Braço veloz", "v com o braço direito mais inclinado: aceleração.")
def _():
    a1 = arm(-1)
    a2 = Polygon([(C + W + 60, T), (C + W + 60 + S, T), (C + F / 2, B), (C - F / 2 + 30, B)])
    return [(unary_union([a1, a2]), "k"), (blk(C + W + 60 + S - PW / 2, T - GAP - PH / 2), "a")]


@est("E38", T8, "Pedestal", "v apoiado no ponto. Vira pessoa de braços abertos: proibido.")
def _():
    v = vee(b=B - PH - GAP, f=0, n=0)
    return [(v, "k"), (blk(C, B - PH / 2, PW * 1.6, PH), "a")]


@est("E39", T8, "Passagem", "O ponto atravessa o vão entre dois braços.")
def _():
    a1 = arm(-1, cx=C - 50, f=PW + 60)
    a2 = arm(1, cx=C + 50, f=PW + 60)
    return [(a1, "k"), (a2, "k"), (blk(C, C + 60), "a")]


@est("E40", T8, "Horizonte", "Vale raso em v e o ponto nascendo entre as encostas.")
def _():
    v = vee(t=C - 40, b=C + 220, w=360, s=120, f=110, n=60)
    return [(v, "k"), (blk(C, C - 100), "a")]


@est("E41", T9, "Chevron-padrão", "Módulo de v que se repete em faixa.")
def _():
    out = []
    for i in range(3):
        out.append(vee(cx=C - 260 + i * 260, t=C - 150, b=C + 150, w=150, s=70, f=40, n=10))
    return [(unary_union(out), "k"), (blk(C + 260, C + 230, 90, 68), "a")]


@est("E42", T9, "Telha", "Quarto de quadrado com um v; quatro telhas formam um losango.")
def _():
    out = []
    for r in range(4):
        q = Polygon([(C, C), (C - 300, C), (C - 300, C - 40), (C - 40, C - 300), (C, C - 300)])
        out.append(affinity.rotate(q, 90 * r, origin=(C, C)))
    return [(unary_union(out).difference(blk(C, C, 120, 120)), "k"), (blk(C, C, 90, 90), "a")]


@est("E43", T9, "Vê empilhados", "Vês aninhados: ecoa, mas parece patente militar.")
def _():
    out = []
    for i in range(3):
        out.append(vee(t=T - 40 + i * 140, b=T + 260 + i * 140, w=300, s=80, f=0, n=0))
    return [(unary_union(out), "k"), (blk(C, B + 30, 120, 90), "a")]


@est("E44", T9, "Pixel-v", "v desenhado em grade de pontos da Syne.")
def _():
    out = []
    cells = [(0, 0), (4, 0), (0.5, 1), (3.5, 1), (1, 2), (3, 2), (1.5, 3), (2.5, 3)]
    for (cx, cy) in cells:
        out.append(blk(C - 300 + cx * 150, T + 40 + cy * 130, 120, 90))
    return [(unary_union(out), "k"), (blk(C, T + 40 + 4 * 130, 120, 90), "a")]


@est("E45", T9, "Diagonal infinita", "Faixas no ângulo do v com um bloco âmbar no cruzamento.")
def _():
    out = []
    for i in range(-2, 3):
        out.append(skew(box(C + i * 150 - 40, C - 320, C + i * 150 + 40, C + 320), -geo.ANG))
    g = unary_union(out).intersection(box(C - 320, C - 320, C + 320, C + 320))
    return [(g, "k"), (blk(C + 120, C + 200, 120, 90), "a")]


@est("E46", T10, "Pino", "Marcador de mapa: 'destino' literal. Clichê de aplicativo de mapas.")
def _():
    c = Point(C, C - 80).buffer(240, resolution=64)
    t = Polygon([(C - 200, C + 40), (C + 200, C + 40), (C, B)])
    return [(unary_union([c, t]).difference(blk(C, C - 80, 160, 120)), "k")]


@est("E47", T10, "Ampulheta", "v e v invertido tocando no ponto: tempo. Lembra ampulheta comum.")
def _():
    v1 = vee(t=T - 30, b=C - 40, w=260, s=110, f=0, n=0)
    v2 = affinity.rotate(vee(t=T - 30, b=C - 40, w=260, s=110, f=0, n=0), 180, origin=(C, C))
    return [(unary_union([v1, v2]), "k"), (blk(C, C, 140, 70), "a")]


@est("E48", T10, "Marcador", "Fita de marcador com entalhe em v. Ícone de interface genérico.")
def _():
    r = Polygon([(C - 200, T - 30), (C + 200, T - 30), (C + 200, B + 30), (C, B - 120), (C - 200, B + 30)])
    return [(r, "a")]


@est("E49", T10, "Fita dobrada", "Uma fita desce e dobra para subir; a dobra é o destino.")
def _():
    a1 = arm(-1, b=B - PH - GAP)
    fold = Polygon([(C - F / 2 - 20, B - PH - GAP), (C + 120, B - PH - GAP), (C + 60, B), (C - F / 2 - 80, B)])
    a2 = arm(1, b=B - PH - GAP)
    return [(a1, "k"), (a2, "k"), (blk(C, B - PH / 2, PW * 1.1, PH), "a")]


@est("E50", T10, "Nó", "Dois braços que se cruzam e o ponto no cruzamento. Lembra X.")
def _():
    s = unary_union([stroke([(C - 300, T), (C + 300, B)], 120), stroke([(C + 300, T), (C - 300, B)], 120)])
    return [(s.difference(blk(C, C, 200, 160)), "k"), (blk(C, C, 150, 114), "a")]


# ---------------------------------------------------------------------------

def gpath(g):
    if isinstance(g, str):
        return g[5:]
    polys = [g] if g.geom_type == "Polygon" else list(getattr(g, "geoms", []))
    parts = []
    for p in polys:
        if p.is_empty:
            continue
        for ring in [p.exterior] + list(p.interiors):
            cs = list(ring.coords)[:-1]
            parts.append("M" + " L".join("%.1f %.1f" % c for c in cs) + "Z")
    return " ".join(parts)


def render(study, fg, amber):
    parts = study["fn"]()
    out = []
    for g, role in parts:
        if role == "mix":
            # v. tipográfico: centraliza o texto na caixa
            d = g[5:]
            out.append(('<g transform="translate(250 760)">', None))
            out.append((d, fg))
            out.append(("</g>", None))
            continue
        out.append((gpath(g), fg if role == "k" else amber))
    body = []
    for d, fill in out:
        if fill is None:
            body.append(d)
        else:
            body.append('<path fill-rule="evenodd" d="%s" fill="%s"/>' % (d, fill))
    return body


def write_all():
    os.makedirs(OUT, exist_ok=True)
    meta = []
    for s in E:
        body = render(s, geo.PRETO, geo.AMBAR)
        svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">\n<title>%s %s</title>\n%s\n</svg>\n' % (s["code"], s["nome"], "\n".join(body))
        fn = "%s-%s.svg" % (s["code"].lower(), s["nome"].lower().replace(" ", "-").replace(".", "").replace("ç", "c").replace("ã", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("á", "a").replace("ú", "u").replace("ô", "o").replace("ê", "e").replace("×", "x"))
        with open(os.path.join(OUT, fn), "w") as f:
            f.write(svg)
        meta.append(dict(code=s["code"], territorio=s["territorio"], nome=s["nome"], nota=s["nota"], arquivo=fn))
    with open(os.path.join(OUT, "estudos.json"), "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    return meta


if __name__ == "__main__":
    m = write_all()
    print(len(m), "estudos")
