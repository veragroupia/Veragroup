"""
Gera a granulação de filme usada por cima do anúncio (textura leve):
  public/sala/grao-N.png    8 quadros de granulação (cinza médio, para blend overlay)
Desenhada aqui, sem imagens de terceiros. Rodar: python3 scripts/sala.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "sala"
SAIDA.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(2003)


def grao() -> None:
    for k in range(8):
        n = rng.normal(128, 46, (960, 540)).clip(0, 255).astype(np.uint8)
        Image.fromarray(n, "L").save(SAIDA / f"grao-{k}.png", optimize=True)



if __name__ == "__main__":
    grao()
