"""Junta quadros renderizados numa folha de contato: python3 scripts/folha.py saida.png arq1 arq2 ..."""
import sys
from PIL import Image, ImageDraw
saida, arqs = sys.argv[1], sys.argv[2:]
ims = [Image.open(a).convert('RGB') for a in arqs]
w, h = ims[0].size
cols = min(6, len(ims))
linhas = (len(ims) + cols - 1) // cols
m = Image.new('RGB', (w * cols, h * linhas), 'white')
d = ImageDraw.Draw(m)
for i, im in enumerate(ims):
    x, y = (i % cols) * w, (i // cols) * h
    m.paste(im, (x, y))
    d.text((x + 8, y + 8), arqs[i].split('-')[-1].split('.')[0], fill=(255, 0, 120))
m.save(saida)
