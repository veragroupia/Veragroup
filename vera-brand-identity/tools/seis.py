"""Fase 2 · os seis melhores, refinados, e a prancha de branding.

Cada símbolo é construído só com três medidas da Syne Bold:
  altura-x H = 497, braço S = 143 (largura horizontal), inclinação 234/497 (25,2°),
e um módulo de folga G = 30 (≈ S/5, igual em todos). O ponto quadrado tem lado
S: é o "ponto" com a espessura exata do traço da Vera.
"""
import os, json, base64, math
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely import affinity
import geo
from finalistas import center, gpath, SL

H, S, G = 497.0, 143.0, 30.0
Q = S
PHI = (1 + 5 ** 0.5) / 2
ROOT = os.path.join(geo.HERE, "..")


def arm(x_top_outer, y_top, y_bot, side, s=S):
    dy = y_bot - y_top
    if side < 0:
        x0 = x_top_outer
        return Polygon([(x0, y_top), (x0 + s, y_top), (x0 + s + SL * dy, y_bot), (x0 + SL * dy, y_bot)])
    x1 = x_top_outer
    return Polygon([(x1 - s, y_top), (x1, y_top), (x1 - SL * dy, y_bot), (x1 - s - SL * dy, y_bot)])


def sq(x, y, a=Q):
    return box(x, y, x + a, y + a)


def knock(shape, cutter, g=G):
    return shape.difference(cutter.buffer(g, join_style=2))


SYNE_V = [(15, 497), (158, 497), (287, 85), (334, 85), (469, 497), (611, 497), (372, 0), (249, 0)]
MID = (15 + 611) / 2


def syne_v(k=1.0):
    """O v da Syne Bold, eixo em x=0, base em y=0, escala k na altura."""
    return Polygon([((x - MID), -y * k) for x, y in SYNE_V]) if k == 1.0 else _tall(k)


def _tall(k):
    # v mais alto mantendo braço (143) e inclinação da Syne: estende os braços para cima
    h = H * k
    foot = 123.0
    l = Polygon([(-foot / 2 - SL * h, -h), (-foot / 2 - SL * h + S, -h), (S - foot / 2, 0), (-foot / 2, 0)])
    r = affinity.scale(l, -1, 1, origin=(0, 0))
    return unary_union([l, r])


def left_arm(k=1.0):
    return syne_v(k).intersection(box(-2000, -2000, 0, 10)).union(
        syne_v(k).intersection(box(0, -2000, 2000, 10)).intersection(box(-2000, -2000, 2000, 10)).intersection(
            Polygon([(0, 0), (61.5, 0), (61.5 - 2000 * SL, -2000), (-2000, -2000)]))) if False else None


# 1 · HORIZONTE (R07 refinado) -------------------------------------------------
def horizonte():
    # braço esquerdo inteiro da Syne; o direito não existe: o quadrado ocupa o topo dele
    l = Polygon([(15 - MID, -497), (158 - MID, -497), (372 - MID, 0), (249 - MID, 0)])
    dot = sq(611 - MID - Q, -497)
    guide = Polygon([(469 - MID, -497), (611 - MID, -497), (372 - MID, 0), (249 - MID, 0)])
    return [(l, "k"), (dot, "a")], [guide]


# 2 · VÉRTICE (P10 refinado) ---------------------------------------------------
def vertice():
    k = 1.32
    h = H * k
    q = Q * 1.2                          # compensação óptica: o quadrado parece menor que os braços
    ch = q + 2 * G
    left = arm(-ch / 2 - S - SL * h, -h, 0, -1)
    right = arm(ch / 2 + S + SL * h, -h, 0, +1)
    return [(left, "k"), (right, "k"), (sq(-q / 2, -q, q), "a")], []


# 3 · PASSAGEM (P02 refinado) --------------------------------------------------
def passagem():
    k = 1.32
    h = H * k
    q = Q * 1.2
    ch = q + 2 * G
    left = arm(-ch / 2 - S - SL * h, -h, 0, -1)
    right = arm(ch / 2 + S + SL * h, -h, 0, +1)
    y = -q + q / PHI                     # 1/φ do ponto já saiu pelo pé
    return [(left, "k"), (right, "k"), (sq(-q / 2, y, q), "a")], []


# CUNHA (H01 ← E20) ------------------------------------------------------------
def cunha():
    from shapely.geometry import LineString
    a = 600.0
    sqr = box(-a / 2, -a, a / 2, 0)
    # o canal em v segue a inclinação da Syne a partir do vértice no pé
    xt = SL * a
    ch = unary_union([LineString([(-xt, -a - 5), (0, 0)]).buffer(G * 0.9, cap_style=2, join_style=2),
                      LineString([(xt, -a - 5), (0, 0)]).buffer(G * 0.9, cap_style=2, join_style=2)])
    rest = sqr.difference(ch)
    parts = sorted(rest.geoms, key=lambda g: abs(g.centroid.x))
    return [(parts[0], "a")] + [(p, "k") for p in parts[1:]], []


# PORTAL (P05 ← E39 × E37) -----------------------------------------------------
def portal():
    h = H * 1.1
    q = Q * 1.05
    a1 = arm(-S - SL * h - q / 2 - G - 40, -h, 0, -1)
    a2 = affinity.translate(a1, S + q + 2 * G + 2 * 40 + 20, 0)
    x1 = a1.bounds[2]
    xin = -q / 2 - G - 40 + SL * 0  # borda interna do braço 1 no pé
    # o ponto atravessa o portal pelo chão, entre os pés dos dois braços
    foot1_right = list(a1.exterior.coords)[2][0]
    foot2_left = list(a2.exterior.coords)[3][0]
    xm = (foot1_right + foot2_left) / 2
    return [(a1, "k"), (a2, "k"), (sq(xm - q / 2, -q, q), "a")], []


# 4 · CORTE (P08/H05 refinado) -------------------------------------------------
def corte():
    v = _tall(1.15)
    w = Q * PHI
    blk = box(-w / 2, -Q * 1.05, w / 2, -Q * 1.05 + Q * 1.05)
    return [(knock(v, blk), "k"), (blk, "a")], []


# 5 · IMPULSO (I05 refinado) ---------------------------------------------------
def impulso():
    v = syne_v()
    hl = H / PHI                         # presente : futuro = 1 : φ
    v = v.difference(box(-2000, -2000, -10, -hl))       # o braço do presente é mais curto
    tip_h = 114.0                        # altura do ponto da Syne
    tip = v.intersection(box(0, -2000, 2000, -H + tip_h))
    body = v.difference(box(0, -2000, 2000, -H + tip_h + G))
    return [(body, "k"), (tip, "a")], []


# 6 · PONTO FINAL (R01 refinado) -----------------------------------------------
def ponto_final():
    l = Polygon([(15 - MID, -497), (158 - MID, -497), (372 - MID, 0), (229 - MID, 0)])
    l = arm(15 - MID, -497, 0, -1)
    x = 15 - MID + S + SL * 497 + G * 1.2
    return [(l, "k"), (sq(x, -Q), "a")], []


SEIS = [
    dict(id="horizonte", nome="Horizonte", base="R07 ← E25", fn=horizonte,
         ideia="Um braço do v da Syne e o ponto quadrado no lugar exato onde o outro braço terminaria. O presente está desenhado; o futuro está marcado, mas ainda não foi construído. O olho completa a trajetória.",
         pros=["Representa o v sem escrevê-lo: a letra existe por fechamento (Gestalt), não por desenho.", "O ponto tem função compositiva: marca o fim de um caminho que ainda não existe.", "Silhueta sem paralelo nos 15 concorrentes estudados.", "Duas peças, desenhável de memória em três segundos."],
         contras=["Sem contexto, pode ser lido como barra invertida e um ponto ('\\ ·').", "O fechamento do v em 16 px precisa ser testado com pessoas, não só no olho do designer.", "Massa desequilibrada (pesa à esquerda): exige compensação no ícone."],
         notas=dict(orig=85, memo=78, ident=82, simpl=90, atemp=85, energia=70, escal=80, exp=85)),
    dict(id="vertice", nome="Vértice", base="P10 + P02 ← E39, E01", fn=vertice, motion="passagem",
         ideia="Os braços descem e não se encontram: quem fecha o v é o ponto. Sem destino, o caminho fica aberto. Em movimento, o mesmo sinal vira a Passagem: o ponto atravessa o canal e sai pelo pé.",
         pros=["O v mais legível do grupo: funciona como letra sem explicação.", "O ponto é estrutural: tirá-lo desmonta o símbolo.", "Tem uma animação natural (o ponto desce pelo canal: dinheiro entrando no cofrinho)."],
         contras=["É a ideia mais próxima de 'v com um quadrado': pouca surpresa.", "Proporção larga (1,6 : 1).", "Em 16 px o ponto vira uma mancha pequena no pé."],
         notas=dict(orig=62, memo=72, ident=88, simpl=85, atemp=82, energia=60, escal=70, exp=88)),
    dict(id="impulso", nome="Impulso", base="I05 ← E37", fn=impulso,
         ideia="O v da Syne com o braço do presente e o braço do futuro na razão 1 : φ. A ponta do futuro, com a altura exata do ponto da Syne (114), é âmbar: o ponto é a ponta.",
         pros=["O mais enérgico e jovem: tem direção e aceleração.", "Usa o v real da Syne sem nenhuma distorção.", "A assimetria tem razão matemática (1 : 1,618)."],
         contras=["A ponta âmbar pode ser lida como acento ou como um 'i' ('vi').", "Abandona o ponto quadrado (vira paralelogramo).", "Próximo demais do sinal de 'visto', clichê de tarefas e aprovações."],
         notas=dict(orig=66, memo=70, ident=75, simpl=72, atemp=65, energia=90, escal=72, exp=70)),
    dict(id="ponto-final", nome="Ponto final", base="R01 ← E25", fn=ponto_final,
         ideia="Um único traço da Syne e o ponto quadrado com a largura exata do traço. Uma decisão e o seu destino, sem mais nada.",
         pros=["Redução máxima: o melhor desempenho em 16 px do grupo.", "Atemporal: barra e quadrado não envelhecem.", "Liga direto à assinatura 'vera.'."],
         contras=["Genérico: barra e ponto é um gesto que qualquer marca pode ter.", "Difícil de proteger como marca figurativa isolada.", "Não fica claro que é um v."],
         notas=dict(orig=50, memo=66, ident=76, simpl=96, atemp=88, energia=60, escal=95, exp=75)),
    dict(id="cunha", nome="Cunha", base="H01 ← E20", fn=cunha,
         ideia="O ponto quadrado ampliado, partido por um canal em v na inclinação da Syne. A cunha central, âmbar, é a parte da renda que já ganhou destino.",
         pros=["O mais forte como peça gráfica: ícone, selo e padrão já prontos.", "Excelente em qualquer tamanho.", "O quadrado inteiro é o ponto da Vera."],
         contras=["Sem a cor, a cunha central perde o sentido de 'destino'.", "Triângulo dentro de quadrado lembra placas e sinais de trânsito.", "Rígido: pouca energia."],
         notas=dict(orig=58, memo=70, ident=65, simpl=80, atemp=80, energia=50, escal=88, exp=82)),
    dict(id="portal", nome="Portal", base="P05 ← E39 × E37", fn=portal,
         ideia="Dois braços paralelos na inclinação da Syne formam um portal em movimento; o ponto passa pelo chão, entre eles.",
         pros=["Muito movimento sem perder a geometria da Syne.", "Boa base para transições e padrão em faixas diagonais."],
         contras=["Lê-se como 'N', '//' ou listras, não como v.", "O ponto parece apoiado, não integrado.", "Pouco memorável isolado."],
         notas=dict(orig=58, memo=55, ident=60, simpl=75, atemp=72, energia=80, escal=65, exp=70)),
]
PESOS = dict(orig=.20, memo=.20, ident=.15, simpl=.15, atemp=.10, energia=.10, escal=.05, exp=.05)
NOMES = dict(orig="Originalidade", memo="Memorabilidade", ident="Identidade com a Vera", simpl="Simplicidade", atemp="Atemporalidade", energia="Energia", escal="Escalabilidade", exp="Expansão")


def nota(s):
    return round(sum(s["notas"][k] * w for k, w in PESOS.items()), 1)


def build(s, target=600):
    parts, guides = s["fn"]()
    allg = parts + [(g, "guide") for g in guides]
    out, gl, k = center(allg, target=target)
    p = [(g, r) for g, r in out if r != "guide"]
    gg = [g for g, r in out if r == "guide"]
    # recentra só pelas partes visíveis
    u = unary_union([g for g, _ in p])
    x0, y0, x1, y1 = u.bounds
    dx, dy = 500 - (x0 + x1) / 2, 500 - (y0 + y1) / 2 - 8
    p = [(affinity.translate(g, dx, dy), r) for g, r in p]
    gg = [affinity.translate(g, dx, dy) for g in gg]
    return p, gg


def svg_mark(parts, fg, am, vb="0 0 1000 1000", extra="", cls=""):
    body = "".join('<path class="%s" fill-rule="evenodd" d="%s" fill="%s"/>' % ("ink" if r == "k" else "dot", gpath(g), fg if r == "k" else am) for g, r in parts)
    return '<svg class="%s" xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (cls, vb, extra, body)


def inner(parts, fg, am):
    return "".join('<path class="%s" fill-rule="evenodd" d="%s" fill="%s"/>' % ("ink" if r == "k" else "dot", gpath(g), fg if r == "k" else am) for g, r in parts)


def wordmark(size, fg, am, x=0, y=0, finances=None):
    gl, w = geo.glyphs("vera.", size, x, y)
    out = "".join('<path d="%s" fill="%s"/>' % (d, am if ch == "." else fg) for ch, d in gl)
    if finances:
        g2, w2 = geo.glyphs("finances", size, x + w, y)
        out += "".join('<path d="%s" fill="%s"/>' % (d, finances) for ch, d in g2)
        w += w2
    return out, w


if __name__ == "__main__":
    D = os.path.join(ROOT, "fase2-seis")
    os.makedirs(D, exist_ok=True)
    for s in SEIS:
        p, g = build(s)
        open(os.path.join(D, s["id"] + ".svg"), "w").write(svg_mark(p, geo.PRETO, geo.AMBAR))
    print("ok")
