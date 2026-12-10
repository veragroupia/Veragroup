"""Extrai timestamps por palavra da narração com faster-whisper.

Uso: python3 scripts/transcrever.py public/narracao.mp3 dados/palavras.json
"""
import json
import subprocess
import sys

import numpy as np

from faster_whisper import WhisperModel

entrada, saida = sys.argv[1], sys.argv[2]
modelo = WhisperModel("large-v3", device="cpu", compute_type="int8")
# Decodifica com o ffmpeg para 16 kHz mono (float32), que é o que o Whisper espera.
bruto = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", entrada, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
    check=True,
    capture_output=True,
).stdout
audio = np.frombuffer(bruto, dtype=np.float32)

segmentos, _ = modelo.transcribe(
    audio,
    language="pt",
    word_timestamps=True,
    vad_filter=False,
    beam_size=5,
    initial_prompt="SW Telecom, Salto e Itu, fibra óptica, Telecine, Universal Plus, 350 mega, R$ 119,99.",
)
palavras = []
for seg in segmentos:
    for p in seg.words:
        palavras.append({"texto": p.word.strip(), "inicio": round(p.start, 3), "fim": round(p.end, 3)})
json.dump(palavras, open(saida, "w"), ensure_ascii=False, indent=1)
for p in palavras:
    print(f'{p["inicio"]:7.2f} {p["fim"]:7.2f}  {p["texto"]}')
