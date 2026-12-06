"""Gera a prancha de branding da fase 2 (seis candidatos aplicados).

Saída: fase2-prancha/index.html (arquivo único, com a Syne Bold original embutida)
e os SVGs de cada aplicação em fase2-prancha/svg/.
"""
import os, base64, html
import geo, seis
from finalistas import gpath
from shapely import affinity
from shapely.ops import unary_union

ROOT = os.path.join(geo.HERE, "..")
OUT = os.path.join(ROOT, "fase2-prancha")
A, AE, P, O = geo.AMBAR, geo.AMBAR_ESCURO, geo.PRETO, geo.OFF
CARD = "#14171A"


def paths(parts, fg, am, tf=None):
    out = []
    for g, r in parts:
        if tf:
            g = tf(g)
        out.append('<path fill-rule="evenodd" d="%s" fill="%s" class="%s"/>' % (gpath(g), fg if r == "k" else am, "ink" if r == "k" else "dot"))
    return "".join(out)


def place(parts, x, y, size):
    """Leva a marca (caixa 1000) para uma caixa size x size em (x, y)."""
    k = size / 1000.0
    return lambda g: affinity.translate(affinity.scale(g, k, k, origin=(0, 0)), x, y)


def tight(parts):
    u = unary_union([g for g, _ in parts])
    return u.bounds


def mark_svg(parts, fg, am, bg=None, pad=0.0, cls=""):
    x0, y0, x1, y1 = tight(parts)
    w, h = x1 - x0, y1 - y0
    m = max(w, h) * pad
    vb = "%.1f %.1f %.1f %.1f" % (x0 - m, y0 - m, w + 2 * m, h + 2 * m)
    bgr = '<rect x="-5000" y="-5000" width="10000" height="10000" fill="%s"/>' % bg if bg else ""
    return '<svg class="%s" xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (cls, vb, bgr, paths(parts, fg, am))


def app_icon(parts, bg, fg, am, r=0.2237, size=1024, scale=0.56):
    x0, y0, x1, y1 = tight(parts)
    w, h = x1 - x0, y1 - y0
    k = size * scale / max(w, h)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    tf = lambda g: affinity.translate(affinity.scale(affinity.translate(g, -cx, -cy), k, k, origin=(0, 0)), size / 2, size / 2)
    shape = '<rect width="%d" height="%d" rx="%.1f" fill="%s"/>' % (size, size, size * r, bg) if r < 0.5 else '<circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (size / 2, size / 2, size / 2, bg)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">%s%s</svg>' % (size, size, shape, paths(parts, fg, am, tf))


def fit(parts, cx, cy, size):
    x0, y0, x1, y1 = tight(parts)
    k = size / max(x1 - x0, y1 - y0)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    return lambda g: affinity.translate(affinity.scale(affinity.translate(g, -mx, -my), k, k, origin=(0, 0)), cx, cy)


def lockup(parts, fg, am, sub, h=200, stacked=False):
    """Assinatura: isotipo + vera. (+ finances) na Syne Bold original."""
    size = 300  # corpo do texto
    xh = size * 497 / 1000  # altura-x
    if not stacked:
        x0, y0, x1, y1 = tight(parts)
        k = xh * 1.62 / (y1 - y0)
        mw = (x1 - x0) * k
        tf = lambda g: affinity.translate(affinity.scale(affinity.translate(g, -x0, -y1), k, k, origin=(0, 0)), 0, 0)
        gx = mw + xh * 0.62
        words, w = seis.wordmark(size, fg, am, gx, 0, finances=sub)
        H = xh * 1.62
        vb = "%.1f %.1f %.1f %.1f" % (-20, -H - 30, gx + w + 40, H + 30 + size * 0.28)
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (vb, paths(parts, fg, am, tf), words)
    x0, y0, x1, y1 = tight(parts)
    k = xh * 2.4 / max(x1 - x0, y1 - y0)
    words, w = seis.wordmark(size, fg, am, 0, 0, finances=None)
    mw, mh = (x1 - x0) * k, (y1 - y0) * k
    tf = lambda g: affinity.translate(affinity.scale(affinity.translate(g, -x0, -y0), k, k, origin=(0, 0)), (w - mw) / 2, -xh - 120 - mh)
    vb = "%.1f %.1f %.1f %.1f" % (-30, -xh - 150 - mh, w + 60, mh + xh + 230)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (vb, paths(parts, fg, am, tf), words)


TEE = "M140 40 L212 18 Q250 52 288 18 L360 40 L470 118 L422 205 L372 172 L372 470 L128 470 L128 172 L78 205 L30 118 Z"


def tshirt(parts):
    tf = fit(parts, 250, 168, 92)
    tf2 = fit(parts, 250, 250, 190)
    front = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 490"><path d="%s" fill="%s"/><path d="M212 18 Q250 52 288 18" fill="none" stroke="#1d2026" stroke-width="10"/>%s</svg>' % (TEE, P, paths(parts, O, A, fit(parts, 312, 150, 64)))
    back = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 490"><path d="%s" fill="%s"/><path d="M212 18 Q250 40 288 18" fill="none" stroke="#c9c3b6" stroke-width="10"/>%s</svg>' % (TEE, O, paths(parts, P, A, tf2))
    return front, back


def facade(parts):
    W, Hh = 1200, 700
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">' % (W, Hh)]
    s.append('<rect width="%d" height="%d" fill="#DCD6CB"/>' % (W, Hh))
    s.append('<rect y="610" width="%d" height="90" fill="#B9B2A5"/>' % W)
    # volume principal
    s.append('<rect x="120" y="70" width="960" height="540" fill="%s"/>' % P)
    # faixas de vidro
    for i in range(2):
        y = 130 + i * 130
        s.append('<rect x="560" y="%d" width="470" height="70" fill="#1E232A"/>' % y)
        for j in range(1, 6):
            s.append('<rect x="%d" y="%d" width="3" height="70" fill="#0B0D11"/>' % (560 + j * 78, y))
    # entrada
    s.append('<rect x="640" y="480" width="300" height="130" fill="#20252C"/>')
    s.append('<rect x="788" y="480" width="4" height="130" fill="#0B0D11"/>')
    s.append('<rect x="600" y="600" width="380" height="10" fill="#2A2F37"/>')
    # sinal: isotipo monumental na empena
    s.append(paths(parts, O, A, fit(parts, 330, 300, 330)))
    # letreiro sobre a entrada
    words, w = seis.wordmark(72, O, A, 0, 0)
    s.append('<g transform="translate(%.1f 440)">%s</g>' % (790 - w / 2, words))
    # pessoa (escala)
    s.append('<rect x="1010" y="540" width="16" height="70" rx="8" fill="#6B655B"/><circle cx="1018" cy="528" r="11" fill="#6B655B"/>')
    s.append("</svg>")
    return "".join(s)


def phone(parts, name):
    """Tela 'Hoje' da Vera com o isotipo no cabeçalho, no cofrinho e na tab bar."""
    W, Hh = 390, 800
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" font-family="Inter, system-ui, sans-serif">' % (W, Hh)]
    s.append('<rect width="%d" height="%d" rx="54" fill="#000"/>' % (W, Hh))
    s.append('<rect x="12" y="12" width="%d" height="%d" rx="44" fill="#0C0E10"/>' % (W - 24, Hh - 24))
    s.append('<rect x="150" y="26" width="90" height="26" rx="13" fill="#000"/>')
    s.append('<text x="40" y="46" fill="%s" font-size="14" font-weight="600">9:41</text>' % O)
    # cabeçalho com isotipo
    s.append(paths(parts, O, A, fit(parts, 52, 98, 30)))
    s.append('<text x="78" y="105" fill="%s" font-size="17" font-weight="600">Hoje</text>' % O)
    s.append('<circle cx="340" cy="98" r="17" fill="#22262B"/><text x="340" y="104" text-anchor="middle" fill="#B8BCC2" font-size="13" font-weight="600">AL</text>')
    # herói
    s.append('<text x="32" y="168" fill="#8A8F96" font-size="14">Hoje dá para gastar</text>')
    s.append('<text x="32" y="222" fill="%s" font-size="50" font-weight="700" font-family="Syne">R$ 210<tspan fill="%s">,</tspan>40</text>' % (O, A))
    s.append('<text x="32" y="252" fill="#B8BCC2" font-size="14">O dinheiro dura até dia 28 · faltam 9 dias</text>')
    # chip sem destino
    s.append('<rect x="32" y="276" width="326" height="52" rx="16" fill="#1A1410" stroke="%s" stroke-opacity=".35"/>' % A)
    s.append('<text x="52" y="308" fill="%s" font-size="15" font-weight="600">R$ 300 sem destino</text>' % O)
    s.append('<text x="338" y="308" text-anchor="end" fill="%s" font-size="15" font-weight="700">Dar destino</text>' % A)
    # cofrinhos
    s.append('<text x="32" y="372" fill="%s" font-size="17" font-weight="600">Cofrinhos</text>' % O)
    for i, (nm, val, pct) in enumerate([("Viagem", "R$ 1.840", .62), ("Reserva", "R$ 4.200", .84)]):
        x = 32 + i * 168
        s.append('<rect x="%d" y="388" width="158" height="150" rx="20" fill="#14171A"/>' % x)
        cx, cy, r = x + 44, 436, 22
        import math
        a = pct * 2 * math.pi
        ex, ey = cx + r * math.sin(a), cy - r * math.cos(a)
        s.append('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#22262B" stroke-width="6"/>' % (cx, cy, r))
        s.append('<path d="M%d %d A%d %d 0 %d 1 %.1f %.1f" fill="none" stroke="%s" stroke-width="6"/>' % (cx, cy - r, r, r, 1 if pct > .5 else 0, ex, ey, A))
        s.append(paths(parts, O, A, fit(parts, cx, cy, 20)))
        s.append('<text x="%d" y="496" fill="#B8BCC2" font-size="13">%s</text>' % (x + 18, nm))
        s.append('<text x="%d" y="520" fill="%s" font-size="17" font-weight="700">%s</text>' % (x + 18, O, val))
    # lista
    for i, (nm, v, c) in enumerate([("Mercado Exemplo", "− R$ 86,30", "#B8BCC2"), ("Salário · com destino", "+ R$ 4.800", "#4ECB8B")]):
        y = 566 + i * 60
        s.append('<rect x="32" y="%d" width="326" height="50" rx="14" fill="#14171A"/>' % y)
        s.append('<text x="50" y="%d" fill="%s" font-size="14">%s</text>' % (y + 30, O, nm))
        s.append('<text x="340" y="%d" text-anchor="end" fill="%s" font-size="14" font-weight="600">%s</text>' % (y + 30, c, v))
    # tab bar
    s.append('<rect x="28" y="700" width="334" height="64" rx="32" fill="#1F2228" stroke="#ffffff" stroke-opacity=".1"/>')
    for i, t in enumerate(["Hoje", "Extrato", "Mercado", "Planos"]):
        x = 70 + i * 83
        col = A if i == 0 else "#8A8F96"
        if i == 0:
            s.append(paths(parts, A, A, fit(parts, x, 724, 18)))
        else:
            s.append('<rect x="%d" y="716" width="16" height="16" rx="4" fill="none" stroke="#8A8F96" stroke-width="2"/>' % (x - 8))
        s.append('<text x="%d" y="752" text-anchor="middle" fill="%s" font-size="11" font-weight="600">%s</text>' % (x, col, t))
    s.append('<text x="195" y="790" text-anchor="middle" fill="#5A5F66" font-size="9">Imagem ilustrativa</text>')
    s.append("</svg>")
    return "".join(s)


def campaign(parts):
    W, Hh = 900, 1200
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">' % (W, Hh)]
    s.append('<rect width="%d" height="%d" fill="%s"/>' % (W, Hh, P))
    s.append('<g opacity="1">%s</g>' % paths(parts, "#1A1D23", A, fit(parts, 560, 800, 560)))
    lines = ["Cada real", "recebe um", "destino antes", "de virar gasto."]
    for i, t in enumerate(lines):
        gl, w = geo.glyphs(t, 92, 70, 190 + i * 104)
        s.append("".join('<path d="%s" fill="%s"/>' % (d, A if ch == "." else O) for ch, d in gl))
    words, w = seis.wordmark(54, O, A, 0, 0, finances="#B8BCC2")
    s.append(paths(parts, O, A, fit(parts, 100, 1100, 60)))
    s.append('<g transform="translate(150 1118)">%s</g>' % words)
    s.append("</svg>")
    return "".join(s)


def card(parts):
    W, Hh = 856, 540
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">' % (W, Hh)]
    s.append('<rect width="%d" height="%d" rx="36" fill="%s"/>' % (W, Hh, A))
    s.append(paths(parts, P, P, fit(parts, 660, 330, 240)))
    words, w = seis.wordmark(60, P, P, 56, 110)
    s.append(words)
    s.append('<rect x="56" y="200" width="96" height="72" rx="12" fill="%s" opacity=".25"/>' % P)
    s.append('<text x="56" y="470" fill="%s" font-family="Inter, system-ui" font-size="30" letter-spacing="4" opacity=".75">•••• 4821</text>' % P)
    s.append("</svg>")
    return "".join(s)


def b64font():
    return base64.b64encode(open(os.path.join(ROOT, "fonts", "Syne-Bold.woff2"), "rb").read()).decode()


def build():
    os.makedirs(os.path.join(OUT, "svg"), exist_ok=True)
    blocks = []
    nav = []
    ranked = sorted(seis.SEIS, key=lambda s: -seis.nota(s))
    for idx, s in enumerate(ranked, 1):
        parts, guides = seis.build(s)
        sid = s["id"]
        files = {}
        files["isotipo-cor-claro"] = mark_svg(parts, P, A, pad=0.12)
        files["isotipo-cor-escuro"] = mark_svg(parts, O, A, pad=0.12)
        files["isotipo-mono-preto"] = mark_svg(parts, P, P, pad=0.12)
        files["isotipo-mono-branco"] = mark_svg(parts, O, O, pad=0.12)
        files["app-ios"] = app_icon(parts, P, O, A)
        files["app-android"] = app_icon(parts, A, P, P, r=0.5, scale=0.5)
        files["assinatura"] = lockup(parts, O, A, "#B8BCC2")
        files["assinatura-clara"] = lockup(parts, P, A, "#4A4F55")
        files["assinatura-vertical"] = lockup(parts, O, A, None, stacked=True)
        files["camiseta-frente"], files["camiseta-costas"] = tshirt(parts)
        files["fachada"] = facade(parts)
        files["interface"] = phone(parts, s["nome"])
        files["campanha"] = campaign(parts)
        files["cartao"] = card(parts)
        for k, v in files.items():
            open(os.path.join(OUT, "svg", "%s-%s.svg" % (sid, k)), "w").write(v)
        sizes = "".join('<figure><div style="width:%dpx;height:%dpx">%s</div><figcaption>%d</figcaption></figure>' % (z, z, mark_svg(parts, O, A), z) for z in (16, 24, 32, 48, 64, 128))
        blur = '<figure><div style="width:24px;height:24px;filter:blur(1px)">%s</div><figcaption>24 · desfoque</figcaption></figure>' % mark_svg(parts, O, A)
        sc = s["notas"]
        bars = "".join('<div class=bar><span>%s <em>%d%%</em></span><i style="--v:%d%%"></i><b>%d</b></div>' % (seis.NOMES[k], seis.PESOS[k] * 100, v, v) for k, v in sc.items())
        motion = ""
        if s.get("motion"):
            mp, _ = seis.build(dict(fn=seis.passagem))
            motion = '<p class=nota>Estado em movimento (Passagem): </p><div class="mini">%s</div>' % mark_svg(mp, O, A)
        nav.append('<a href="#%s"><span>%s</span>%s<b>%s</b><em>%.1f</em></a>' % (sid, "%02d" % idx, mark_svg(parts, O, A), s["nome"], seis.nota(s)))
        blocks.append('''
<section class="prancha" id="{sid}">
  <header class="ph"><span class="n">{idx:02d}</span><h2>{nome}</h2><span class="base">{base}</span><span class="score">{nota:.1f}<small>/100</small></span></header>
  <div class="grid">
    <div class="t hero"><div class="anim">{hero}</div><p class=cap>Isotipo · tinta #05060A</p></div>
    <div class="t idea"><h3>Ideia</h3><p>{ideia}</p>{motion}<h3>Forças</h3><ul>{pros}</ul><h3>Fraquezas</h3><ul class=neg>{contras}</ul></div>
    <div class="t icons"><div class="ios">{ios}</div><div class="andr">{andr}</div><div class="home">{home}</div><p class=cap>Ícone iOS · Android adaptativo · tela inicial</p></div>
    <div class="t tee"><div>{tee1}</div><div>{tee2}</div><p class=cap>Camiseta · frente e costas</p></div>
    <div class="t fac">{fac}<p class=cap>Fachada da sede · ilustração vetorial</p></div>
    <div class="t ui">{ui}<p class=cap>Interface da Vera · tela Hoje (ilustrativa)</p></div>
    <div class="t camp">{camp}<p class=cap>Campanha · cartaz 3:4</p></div>
    <div class="t mono"><div class="m1">{m1}</div><div class="m2">{m2}</div><div class="m3">{m3}</div><p class=cap>Monocromático · preto, branco, sobre âmbar</p></div>
    <div class="t sig"><div class="s1">{sig}</div><div class="s2">{sigc}</div><div class="s3">{sigv}</div><p class=cap>Assinatura · Syne Bold 700 original (glifos convertidos do arquivo oficial 2.200)</p></div>
    <div class="t card">{card}<p class=cap>Cartão</p></div>
    <div class="t sizes"><div class=row>{sizes}{blur}</div><p class=cap>Redução · 16 a 128 px renderizados do SVG</p></div>
    <div class="t eval"><h3>Avaliação ponderada</h3>{bars}<p class=nota>Avaliação criativa interna, não pesquisa com pessoas.</p></div>
  </div>
</section>'''.format(sid=sid, idx=idx, nome=html.escape(s["nome"]), base=html.escape(s["base"]), nota=seis.nota(s),
                     hero=mark_svg(parts, O, A, pad=0.18, cls="heromark"), ideia=html.escape(s["ideia"]), motion=motion,
                     pros="".join("<li>%s</li>" % html.escape(x) for x in s["pros"]), contras="".join("<li>%s</li>" % html.escape(x) for x in s["contras"]),
                     ios=files["app-ios"], andr=files["app-android"],
                     home="".join('<span style="width:%dpx">%s</span>' % (z, files["app-ios"]) for z in (60, 40, 29)),
                     tee1=files["camiseta-frente"], tee2=files["camiseta-costas"], fac=files["fachada"], ui=files["interface"],
                     camp=files["campanha"], m1=mark_svg(parts, P, P, bg=O, pad=0.25), m2=mark_svg(parts, O, O, bg=P, pad=0.25), m3=mark_svg(parts, P, P, bg=A, pad=0.25),
                     sig=files["assinatura"], sigc=files["assinatura-clara"], sigv=files["assinatura-vertical"], card=files["cartao"], sizes=sizes, blur=blur, bars=bars))

    css = open(os.path.join(geo.HERE, "prancha.css")).read()
    doc = '''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vera Finances · Isotipo · Fase 2</title>
<style>@font-face{{font-family:"Syne";font-weight:700;src:url(data:font/woff2;base64,{font}) format("woff2")}}{css}</style></head><body>
<header class="top"><div class="brand">{lock}</div><div class="meta"><p class="eyebrow">Projeto de identidade icônica · Fase 2 de direção criativa</p><h1>Seis candidatos, aplicados como marca.</h1>
<p class="lede">30 estudos novos a partir de E39, E37 e E25. Os seis abaixo estão em ordem de nota. Nenhum está aprovado: a recomendação está no fim da página.</p></div></header>
<nav class="nav">{nav}</nav>
{blocks}
<section class="fim"><h2>Leitura do diretor criativo</h2>{fim}</section>
</body></html>'''.format(font=b64font(), css=css, lock=lockup(seis.build(ranked[0])[0], O, A, "#8A8F96"), nav="".join(nav), blocks="".join(blocks), fim=open(os.path.join(geo.HERE, "prancha-fim.html")).read())
    open(os.path.join(OUT, "index.html"), "w").write(doc)
    print("ok", len(doc) // 1024, "KB")


if __name__ == "__main__":
    build()
