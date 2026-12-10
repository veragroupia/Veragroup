"""
Gera as imagens estáticas da "sala" onde a tela é filmada:
  public/sala/persiana.png  luz de persiana na parede (faixas horizontais suaves, transparente)
  public/sala/teclado.png   teclado de notebook visto de cima, já desfocado (profundidade de campo)
  public/sala/grao-N.png    8 quadros de granulação de filme (cinza médio, para blend overlay)
Tudo é desenhado aqui, sem fotos de terceiros. Rodar: python3 scripts/sala.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "sala"
SAIDA.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(2003)


def persiana() -> None:
    W, H = 1500, 2400
    y = np.arange(H)[:, None].astype(np.float32)
    x = np.arange(W)[None, :].astype(np.float32)
    periodo, faixa = 118.0, 58.0
    # as ripas descem um pouco para a direita (luz entrando de lado)
    yy = y - 0.05 * x
    fase = np.mod(yy, periodo)
    borda = 9.0
    perfil = np.clip((fase - 0) / borda, 0, 1) * np.clip((faixa - fase) / borda, 0, 1)
    # cada ripa tem intensidade própria; algumas mais fracas
    idx = np.floor(yy / periodo).astype(int)
    var = 0.72 + 0.28 * np.sin(idx * 1.7 + 0.4) ** 2
    # queda horizontal: forte à esquerda, some à direita
    queda = np.exp(-x / 520.0) * 0.95 + 0.05 * np.exp(-((x - 1150) / 260.0) ** 2)
    # queda vertical: janela entre ~300 e ~2000
    janela = np.clip((y - 180) / 260, 0, 1) * np.clip((2150 - y) / 320, 0, 1)
    a = np.clip(perfil * var * queda * janela, 0, 1)
    img = np.zeros((H, W, 4), np.uint8)
    img[..., 0] = 226
    img[..., 1] = 230
    img[..., 2] = 236
    img[..., 3] = (a * 255).astype(np.uint8)
    im = Image.fromarray(img, "RGBA").filter(ImageFilter.GaussianBlur(7))
    im.save(SAIDA / "persiana.png", optimize=True)


def teclado() -> None:
    W, H = 2400, 900
    im = Image.new("RGBA", (W, H), (8, 9, 11, 255))
    d = ImageDraw.Draw(im)
    # deck de alumínio escuro com leve gradiente
    for j in range(H):
        c = int(10 + 8 * (1 - j / H))
        d.line([(0, j), (W, j)], fill=(c, c + 1, c + 3, 255))
    linhas = 6
    tecla = 128
    vao = 22
    x0, y0 = 120, 90
    for r in range(linhas):
        n = 15 - (1 if r in (2, 3) else 0)
        desloc = [0, 30, 50, 80, 40, 0][r]
        for c in range(n):
            w = tecla if not (r == 5 and c == 6) else tecla * 5 + vao * 4
            if r == 5 and 6 < c < 11:
                continue
            x = x0 + desloc + c * (tecla + vao)
            y = y0 + r * (tecla + vao)
            if x + w > W - 80:
                continue
            d.rounded_rectangle([x, y, x + w, y + tecla], radius=16, fill=(17, 19, 22, 255), outline=(40, 44, 50, 255), width=3)
            # brilho na borda de cima (luz da tela)
            d.line([(x + 14, y + 3), (x + w - 14, y + 3)], fill=(70, 76, 86, 255), width=3)
            # legenda apagada
            if rng.random() < 0.8:
                d.rounded_rectangle([x + 22, y + 26, x + 22 + 26, y + 26 + 20], radius=4, fill=(58, 62, 70, 255))
    im = im.filter(ImageFilter.GaussianBlur(5))
    im.save(SAIDA / "teclado.png", optimize=True)


def grao() -> None:
    for k in range(8):
        n = rng.normal(128, 46, (960, 540)).clip(0, 255).astype(np.uint8)
        Image.fromarray(n, "L").save(SAIDA / f"grao-{k}.png", optimize=True)


if __name__ == "__main__":
    persiana()
    teclado()
    grao()
    print("ok:", sorted(p.name for p in SAIDA.iterdir()))
