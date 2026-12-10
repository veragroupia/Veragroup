"""Alinhamento forçado palavra a palavra (wav2vec2 CTC em português).

Uso: python3 scripts/alinhar.py
Gera dados/alinhamento.json com {arquivo: [{w, ini, fim}]} em segundos do áudio original.
A transcrição abaixo é o que a locutora realmente fala (números por extenso).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, torch, torchaudio
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

RAIZ = Path(__file__).resolve().parent.parent
MODELO = "jonatasgrosman/wav2vec2-large-xlsr-53-portuguese"

FALAS = {
    "public/narracao.mp3": (
        "olha só essa oferta de internet pra quem mora em salto e itu "
        "travou né com a esse dábliu telecom isso não acontece "
        "é fibra óptica que não para no jogo não para na série não para no vídeo "
        "ultra rápida e sem pegadinha no contrato em salto e itu desde dois mil e três "
        "e o combo mais pedido tem trezentos e cinquenta mega com telecine e universal plus "
        "a partir de cento e dezenove reais e noventa e nove centavos por mês "
        "toca no link e assina já esse dábliu telecom a internet que não para"
    ),
    "public/narracao-gancho-b.mp3": "salto e itu sua internet cai",
}

proc = Wav2Vec2Processor.from_pretrained(MODELO)
model = Wav2Vec2ForCTC.from_pretrained(MODELO).eval()
vocab = proc.tokenizer.get_vocab()

saida = {}
for arq, texto in FALAS.items():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(RAIZ / arq), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    iv = proc(x, sampling_rate=16000, return_tensors="pt").input_values
    with torch.no_grad():
        logp = torch.log_softmax(model(iv).logits, dim=-1)
    palavras = texto.split()
    ids, dono = [], []
    for i, w in enumerate(palavras):
        if i > 0:
            ids.append(vocab["|"]); dono.append(-1)
        for ch in w:
            ids.append(vocab[ch]); dono.append(i)
    alvo = torch.tensor([ids], dtype=torch.int32)
    caminho, _ = torchaudio.functional.forced_align(logp, alvo, blank=vocab["<pad>"])
    caminho = caminho[0].tolist()
    passo = len(x) / 16000 / logp.shape[1]
    # percorre o caminho e encontra o primeiro/último frame de cada palavra
    ini = {}; fim = {}
    k = -1; ant = None
    for f, tok in enumerate(caminho):
        if tok == vocab["<pad>"]:
            ant = None if ant is None else ant
            continue
        if ant is None or tok != caminho[f - 1] or caminho[f - 1] == vocab["<pad>"]:
            # novo token do alvo (CTC: repetição separada por blank também avança)
            if f == 0 or caminho[f - 1] != tok:
                k += 1
        ant = tok
        d = dono[k]
        if d >= 0:
            ini.setdefault(d, f)
            fim[d] = f + 1
    saida[arq] = [{"w": w, "ini": round(ini[i] * passo, 3), "fim": round(fim[i] * passo, 3)} for i, w in enumerate(palavras)]
    for o in saida[arq]:
        print(f"{o['ini']:7.2f} {o['fim']:7.2f}  {o['w']}")

(RAIZ / "dados").mkdir(exist_ok=True)
(RAIZ / "dados" / "alinhamento.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1))
