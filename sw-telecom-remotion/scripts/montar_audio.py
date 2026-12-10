#!/usr/bin/env python3
"""Monta todo o áudio do anúncio e o timing.json que dirige a animação.

Entrada : public/narracao.mp3, public/narracao-gancho-b.mp3, dados/alinhamento.json
Saída   : public/audio/master-a.wav, public/audio/master-b.wav, src/timing.json

O que faz:
  1. corta a narração em frases e as reposiciona na velocidade natural (sem acelerar),
     com respiros entre as frases, encaixando a sílaba tônica de cada frase na grade da trilha;
  2. a animação foi escrita no relógio da V3 (voz a 1,2725x, dados/roteiro-visual.json).
     Aqui se calcula o relógio que leva cada quadro do áudio novo ao quadro da animação
     (timing.json -> corpo.relogio): dentro da frase a animação anda a 1/1,2725 da velocidade,
     nos respiros ela quase para, e a curva é suavizada para não dar tranco;
  3. gancho A: corta a fala dentro de "internet", engasga (loop de 90 ms, 6x) a MIXAGEM
     inteira, degrada e faz o corte seco; gancho B: pergunta "Salto e Itu: sua internet cai?";
  4. sintetiza a trilha (112,5 BPM = 16 frames por tempo) e espalha os efeitos sonoros
     gerados no ElevenLabs (dados/sfx/) nos eventos da animação;
  5. mixa com ducking sob a voz e masteriza em -14 LUFS / -1 dBTP.

Uso: python3 scripts/montar_audio.py
"""
import json
import math
import os
import subprocess
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal

RAIZ = Path(__file__).resolve().parent.parent
SR = 48000
FPS = 30
TEMPO_F = 16  # frames por tempo -> 112,5 BPM (a V3 era 14 = 128,6 BPM: mais calmo agora)
SEMICOLCHEIA = TEMPO_F / 4  # frames
COLCHEIA = TEMPO_F / 2
GRADE = SEMICOLCHEIA  # as tônicas caem em semicolcheias da trilha
COMPASSO = 4 * TEMPO_F
BPM = 60 * FPS / TEMPO_F

# --- quadros fixos dos ganchos ------------------------------------------------
A_CONGELA = 42  # 1,4 s: tudo trava
A_CORTE = 72  # 2,4 s: corte seco para o preto
# o T0 (o portal abre; começa o miolo) sai do comprimento de "Travou, né?" e de "cai?"
GAGUEIRA_MS = 90
GAGUEIRA_VEZES = 6
SEGURA_FINAL = 45  # 1,5 s com o quadro final (relógio do áudio)

# --- relógio da animação --------------------------------------------------------
ROTEIRO_VISUAL = json.loads((RAIZ / "dados" / "roteiro-visual.json").read_text())
ANDAMENTO_VISUAL = ROTEIRO_VISUAL["andamento"]  # 1,2725: só o pedaço antes do congelamento usa
SUAVE_RELOGIO = 5.0  # desvio-padrão (frames) da suavização do relógio

rng = np.random.default_rng(2003)


def am(frames: float) -> int:
    """frames -> amostras"""
    return int(round(frames * SR / FPS))


# =============================================================================
# utilitários de áudio
# =============================================================================
def ler(caminho: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(caminho), "-ac", "1", "-ar", str(SR), "-f", "f64le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<f8").copy()


def esticar(x: np.ndarray, tempo: float) -> np.ndarray:
    """Acelera sem mudar o tom (WSOLA do ffmpeg, o mais limpo para fala). tempo 1 = intacto."""
    if abs(tempo - 1.0) < 1e-6:
        return x.copy()
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-",
         "-af", f"atempo={tempo:.5f}", "-f", "f64le", "-"],
        input=x.astype("<f8").tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype="<f8").copy()


def fade(x: np.ndarray, ms_in=4.0, ms_out=6.0) -> np.ndarray:
    x = x.copy()
    a = min(len(x) // 2, int(ms_in * SR / 1000))
    b = min(len(x) // 2, int(ms_out * SR / 1000))
    if a > 0:
        x[:a] *= np.linspace(0, 1, a)[(...,) + (None,) * (x.ndim - 1)]
    if b > 0:
        x[-b:] *= np.linspace(1, 0, b)[(...,) + (None,) * (x.ndim - 1)]
    return x


def est(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """mono -> estéreo com pan de potência constante (-1 esq, +1 dir)."""
    ang = (pan + 1) * math.pi / 4
    return np.stack([x * math.cos(ang), x * math.sin(ang)], axis=1) * math.sqrt(2) / 1.0 * 0.7071


def soma(buf: np.ndarray, pos: int, x: np.ndarray, ganho: float = 1.0) -> None:
    if x.ndim == 1:
        x = est(x)
    if pos < 0:
        x = x[-pos:]
        pos = 0
    n = min(len(x), len(buf) - pos)
    if n > 0:
        buf[pos:pos + n] += x[:n] * ganho


def db(v: float) -> float:
    return 10 ** (v / 20)


def filtro(x, tipo, freq, ordem=2):
    sos = signal.butter(ordem, freq, tipo, fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def ruido(n: int) -> np.ndarray:
    return rng.standard_normal(n)


def ruido_varrido(dur: float, fc, largura_oct: float = 0.7) -> np.ndarray:
    """Ruído com passa-banda móvel: fc(u) em Hz, u de 0 a 1."""
    n = int(dur * SR)
    x = ruido(n + 2048)
    f, t, z = signal.stft(x, fs=SR, nperseg=1024, noverlap=768)
    u = np.clip(t / dur, 0, 1)
    centro = np.array([fc(v) for v in u])
    masc = np.exp(-0.5 * ((np.log2(np.maximum(f, 20.0))[:, None] - np.log2(centro)[None, :]) / largura_oct) ** 2)
    _, y = signal.istft(z * masc, fs=SR, nperseg=1024, noverlap=768)
    return y[:n]


_IR = None


def reverb(x: np.ndarray, molhado: float = 1.0, cauda: float = 0.55) -> np.ndarray:
    """Reverb por convolução com ruído decaindo. Devolve só o sinal molhado, com cauda."""
    global _IR
    if _IR is None or _IR[0] != cauda:
        n = int(SR * cauda * 4.2)
        t = np.arange(n) / SR
        ir = np.stack([ruido(n), ruido(n)], axis=1) * np.exp(-t / cauda)[:, None]
        ir = filtro(filtro(ir, "lowpass", 6500), "highpass", 350)
        ir[: int(0.012 * SR)] = 0  # pré-delay
        ir /= np.sqrt((ir ** 2).sum(axis=0)).mean()
        _IR = (cauda, ir)
    ir = _IR[1]
    if x.ndim == 1:
        x = est(x)
    saida = np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in range(2)], axis=1)
    return saida * molhado


# =============================================================================
# sintetizadores
# =============================================================================
def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


_cache_pluck = {}


def pluck(nota: int, dur: float = 0.55, brilho: float = 1.0) -> np.ndarray:
    chave = (nota, dur, brilho)
    if chave in _cache_pluck:
        return _cache_pluck[chave]
    f0 = midi(nota)
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    k = 1
    while k * f0 < 9000 and k <= 24:
        amp = 1.0 / k ** (1.25 / brilho)
        dec = 0.16 / (1 + 0.45 * (k - 1))
        y += amp * np.sin(2 * math.pi * k * f0 * t + 0.3 * k) * np.exp(-t / dec)
        k += 1
    y *= np.minimum(1, t / 0.002)
    y = fade(y, 0, 12)
    _cache_pluck[chave] = y
    return y


def pad_acorde(notas, dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    esq = np.zeros(n)
    dir_ = np.zeros(n)
    for nota in notas:
        for i, cents in enumerate((-7, 0, 7)):
            f0 = midi(nota) * 2 ** (cents / 1200)
            voz = np.zeros(n)
            k = 1
            while k * f0 < 2400:
                voz += np.sin(2 * math.pi * k * f0 * t + rng.uniform(0, 6.28)) / k ** 1.5
                k += 1
            p = (-0.8, 0.0, 0.8)[i]
            esq += voz * (1 - p) * 0.5
            dir_ += voz * (1 + p) * 0.5
    y = np.stack([esq, dir_], axis=1)
    env = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.25)
    return y * np.clip(env, 0, 1)[:, None] / len(notas)


def bumbo(forca: float = 1.0) -> np.ndarray:
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f = 46 + 120 * np.exp(-t / 0.028)
    y = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.15)
    y += filtro(ruido(n), "highpass", 2500) * np.exp(-t / 0.003) * 0.25
    return fade(y * forca, 0.3, 20)


def baixo(nota: int, dur: float = 0.2) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = midi(nota)
    y = np.sin(2 * math.pi * f0 * t) + 0.35 * np.sin(4 * math.pi * f0 * t) + 0.12 * np.sin(6 * math.pi * f0 * t)
    y *= np.minimum(1, t / 0.006) * np.exp(-t / (dur * 0.9))
    return fade(y, 0, 15)


def chimbal(aberto: bool = False, forca: float = 1.0) -> np.ndarray:
    n = int((0.16 if aberto else 0.06) * SR)
    t = np.arange(n) / SR
    y = filtro(ruido(n), "highpass", 7500, 4) * np.exp(-t / (0.05 if aberto else 0.014))
    return y * forca


def palma() -> np.ndarray:
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    base = filtro(ruido(n), "bandpass", [1100, 4200])
    env = np.zeros(n)
    for atraso in (0.0, 0.009, 0.019):
        i = int(atraso * SR)
        env[i:] += np.exp(-t[: n - i] / 0.006) * 0.6
    env[int(0.026 * SR):] += np.exp(-t[: n - int(0.026 * SR)] / 0.07)
    return base * env


def impacto(forca: float = 1.0, cauda: float = 0.3) -> np.ndarray:
    n = int((cauda * 4 + 0.2) * SR)
    t = np.arange(n) / SR
    f = 36 + 95 * np.exp(-t / 0.05)
    sub = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / cauda)
    corpo = filtro(ruido(n), "lowpass", 700) * np.exp(-t / 0.07) * 0.55
    estalo = filtro(ruido(n), "highpass", 2500) * np.exp(-t / 0.005) * 0.4
    y = est(sub + corpo + estalo)
    ar = np.stack([ruido(n), ruido(n)], axis=1)
    y += filtro(ar, "bandpass", [300, 5000]) * (np.exp(-t / 0.12) * 0.12)[:, None]
    return fade(y * forca, 0.2, 40)


def whoosh(dur: float = 0.42, direcao: int = 1, agudo: float = 5200.0) -> np.ndarray:
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = ruido_varrido(dur, lambda v: 260 * (agudo / 260) ** math.sin(math.pi * min(1, v * 1.08)) , 0.75)
    env = np.sin(math.pi * u ** 0.8) ** 2.2
    pan = (u * 2 - 1) * 0.8 * direcao
    ang = (pan + 1) * math.pi / 4
    return np.stack([y * env * np.cos(ang), y * env * np.sin(ang)], axis=1)


def subida(dur: float, f0: float = 180.0, f1: float = 9000.0) -> np.ndarray:
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = ruido_varrido(dur, lambda v: f0 * (f1 / f0) ** v, 0.6)
    tom = np.sin(2 * math.pi * np.cumsum(220 * 4 ** u) / SR) * 0.18
    env = u ** 2.6
    esq = (y + tom) * env
    dir_ = (np.roll(y, 211) + tom) * env
    return fade(np.stack([esq, dir_], axis=1), 0, 3)


def tique(freq: float = 2400.0, forca: float = 1.0) -> np.ndarray:
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * math.pi * freq * t) * np.exp(-t / 0.007) + filtro(ruido(n), "highpass", 5000) * np.exp(-t / 0.0015) * 0.5) * forca


def pop(freq: float = 700.0) -> np.ndarray:
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = freq * (1 + 1.2 * np.exp(-t / 0.012))
    y = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05)
    y += 0.4 * np.sin(4 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.025)
    return fade(y, 0.5, 10)


def toque() -> np.ndarray:
    """Toque de dedo na tela: estalinho macio + corpo grave curto."""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * math.pi * 1500 * t) * np.exp(-t / 0.006) * 0.7
    y += np.sin(2 * math.pi * 190 * t) * np.exp(-t / 0.03)
    y += filtro(ruido(n), "highpass", 4000) * np.exp(-t / 0.002) * 0.3
    return fade(y, 0.3, 10)


def bip(freq: float = 880.0, dur: float = 0.05) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    return fade(np.sin(2 * math.pi * freq * t) * 0.8, 3, 12)


def falha(dur: float, densidade: float = 26.0) -> np.ndarray:
    """Estalos e blocos digitais (glitch)."""
    n = int(dur * SR)
    y = np.zeros((n, 2))
    qtd = max(1, int(dur * densidade))
    for _ in range(qtd):
        tam = int(rng.uniform(0.006, 0.035) * SR)
        ini = int(rng.uniform(0, max(1, n - tam)))
        t = np.arange(tam) / SR
        if rng.random() < 0.5:
            bloco = np.sign(np.sin(2 * math.pi * rng.uniform(180, 3200) * t))
        else:
            passo = int(rng.integers(4, 40))
            bloco = np.repeat(ruido(tam // passo + 1), passo)[:tam]
        bloco = fade(bloco * rng.uniform(0.3, 1.0), 0.3, 0.3)
        soma(y, ini, est(bloco, rng.uniform(-0.9, 0.9)))
    return y


def desliga(dur: float = 0.55) -> np.ndarray:
    """Queda de energia: tom despencando + ruído fechando."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = 620 * (38 / 620) ** (u ** 0.7)
    fase = 2 * math.pi * np.cumsum(f) / SR
    tom = (np.sin(fase) + 0.4 * np.sign(np.sin(fase)) * (1 - u)) * (1 - u) ** 0.6
    ar = ruido_varrido(dur, lambda v: 5000 * (120 / 5000) ** v, 0.6) * (1 - u) ** 1.5 * 0.7
    return fade(est(tom * 0.8 + ar), 0.5, 30)


def brilho_final(notas, dur: float = 2.2) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros((n, 2))
    for i, nota in enumerate(notas):
        for oit in (12, 24):
            f = midi(nota + oit)
            v = np.sin(2 * math.pi * f * t + i) * np.exp(-t / (0.9 if oit == 12 else 0.5)) / (1.5 if oit == 12 else 3.0)
            y += est(v, (-0.6, 0.6, -0.2, 0.3)[i % 4])
    prato = filtro(ruido(n), "highpass", 6000, 4) * np.exp(-t / 0.45) * 0.35
    y += np.stack([prato, np.roll(prato, 97)], axis=1)
    return fade(y * np.minimum(1, t / 0.003)[:, None], 0, 80)


# =============================================================================
# trilha
# =============================================================================
#            baixo  acorde (tríade)        nome
PROGRESSAO = [
    (38, (62, 66, 69)),  # D
    (33, (61, 64, 69)),  # A
    (35, (59, 62, 66)),  # Bm
    (31, (59, 62, 67)),  # G
]
VEL_ARP = [1.0, 0.45, 0.7, 0.5, 0.85, 0.45, 0.7, 0.55, 1.0, 0.45, 0.7, 0.5, 0.85, 0.5, 0.75, 0.6]
ORD_ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 4, 3, 2, 1, 2]


def trilha(dur_f: float, fim_f: float, secoes, mudos_bumbo, sem_chimbal_ate: float = 0.0,
           compasso_inicial: int = 0) -> dict:
    """Gera a trilha em grade de semicolcheias a partir do quadro 0.

    secoes: lista (ini_f, fim_f, nome) com nome em {'base', 'respiro', 'cheia'}
    mudos_bumbo: lista (ini_f, fim_f) em que bumbo e baixo calam
    fim_f: quadro em que a banda para e soa o acorde final
    Devolve stems separados para mixagem.
    """
    n = am(dur_f) + SR * 3
    st = {k: np.zeros((n, 2)) for k in ("bumbo", "baixo", "arp", "pad", "perc")}
    momentos_bumbo = []

    def secao(f):
        for a, b, nome in secoes:
            if a <= f < b:
                return nome
        return "base"

    def mudo(f):
        return any(a <= f < b for a, b in mudos_bumbo)

    passos = int(math.ceil(fim_f / SEMICOLCHEIA))
    for s in range(passos):
        f = s * SEMICOLCHEIA
        if f >= fim_f:
            break
        pos = am(f)
        comp = s // 16 + compasso_inicial
        i16 = s % 16
        bx, ac = PROGRESSAO[comp % 4]
        sec = secao(f)
        cheio = sec == "cheia"
        # bumbo: quatro no chão
        if i16 % 4 == 0 and sec != "respiro" and not mudo(f):
            soma(st["bumbo"], pos, bumbo(1.0))
            momentos_bumbo.append(pos)
        # baixo: contratempo (e uma antecipação na seção cheia)
        if sec != "respiro" and not mudo(f):
            if i16 % 4 == 2:
                soma(st["baixo"], pos, baixo(bx, 0.22))
            elif cheio and i16 in (7, 15):
                soma(st["baixo"], pos, baixo(bx + 12, 0.1), 0.5)
        # chimbal
        if f >= sem_chimbal_ate and sec != "respiro":
            if i16 % 4 == 2:
                soma(st["perc"], pos, est(chimbal(True, 0.55), 0.25))
            elif cheio or i16 % 2 == 1:
                soma(st["perc"], pos, est(chimbal(False, 0.28 if cheio else 0.2), -0.25))
        # palma nos tempos 2 e 4 da seção cheia
        if cheio and i16 in (4, 12):
            p = est(palma(), 0.0)
            soma(st["perc"], pos, p, 0.5)
            soma(st["perc"], pos, reverb(p, 0.12, 0.3))
        # arpejo
        notas = [ac[0], ac[1], ac[2], ac[0] + 12, ac[1] + 12]
        toca = True
        if sec == "base" and i16 % 2 == 1 and f < sem_chimbal_ate:
            toca = False  # entrada mais esparsa
        if sec == "respiro" and i16 % 2 == 1:
            toca = False
        if toca:
            nota = notas[ORD_ARP[i16]]
            v = VEL_ARP[i16] * (1.0 if cheio else 0.8)
            pan = (-0.45, 0.45)[s % 2]
            soma(st["arp"], pos, est(pluck(nota, 0.55, 1.15 if cheio else 0.95), pan), v)
            if cheio and i16 % 4 == 0:
                soma(st["arp"], pos, est(pluck(nota + 12, 0.4, 1.0), -pan), v * 0.35)
        # pad: um acorde por compasso
        if i16 == 0:
            dur = min(COMPASSO, fim_f - f) / FPS + 0.2
            soma(st["pad"], pos, pad_acorde((bx + 12,) + ac, dur), 0.5)

    # eco pingue-pongue + reverb no arpejo
    seco = st["arp"].copy()
    for k, g in enumerate((0.38, 0.17, 0.07)):
        atraso = am(SEMICOLCHEIA * 3 * (k + 1))
        eco = seco[:, ::-1] if k % 2 == 0 else seco
        st["arp"][atraso:] += eco[: n - atraso] * g
    st["arp"] += reverb(st["arp"], 0.16, 0.5)[:n]
    st["pad"] += reverb(st["pad"], 0.2, 0.7)[:n]

    # "bombeio": pad e arpejo respiram a cada bumbo
    bomba = np.ones(n)
    forma = 1 - 0.55 * np.exp(-np.arange(am(12)) / (0.11 * SR))
    for p in momentos_bumbo:
        m = min(len(forma), n - p)
        bomba[p:p + m] = np.minimum(bomba[p:p + m], forma[:m])
    st["pad"] *= bomba[:, None]
    st["arp"] *= (0.5 + 0.5 * bomba)[:, None]

    # acorde final: a banda para e soa Ré maior com cauda
    pf = am(fim_f)
    for k in st:
        st[k][pf:] *= np.exp(-np.arange(n - pf) / (0.05 * SR))[:, None] if k in ("bumbo", "baixo", "perc") else 1.0
    final = np.zeros((n, 2))
    for i, nota in enumerate((50, 57, 62, 66, 69, 74)):
        soma(final, pf, est(pluck(nota, 1.6, 1.2), (-0.5, 0.5, -0.2, 0.2, -0.4, 0.4)[i]), 0.5)
    soma(final, pf, brilho_final((62, 66, 69, 74)), 0.5)
    soma(final, pf, est(baixo(38, 1.1)), 0.9)
    soma(final, pf, bumbo(1.0))
    final += reverb(final, 0.3, 0.7)[:n]
    # o pad e o arpejo anteriores somem em 0,5 s depois do acorde final
    for k in ("pad", "arp"):
        st[k][pf:] *= np.exp(-np.arange(n - pf) / (0.18 * SR))[:, None]
    st["final"] = final
    return st


def mixar_trilha(st: dict, ganhos=None) -> np.ndarray:
    g = {"bumbo": 0.85, "baixo": 0.6, "arp": 0.42, "pad": 0.5, "perc": 0.42, "final": 0.9}
    if ganhos:
        g.update(ganhos)
    return sum(st[k] * g[k] for k in st)


# =============================================================================
# narração: segmentos e encaixe na grade
# =============================================================================
ALINH = json.loads((RAIZ / "dados" / "alinhamento.json").read_text())
PAL = ALINH["public/narracao.mp3"]
PAL_B = ALINH["public/narracao-gancho-b.mp3"]
ATAQUE = 0.03  # o alinhador marca o pico da 1ª letra; o ataque real vem ~30 ms antes

# id, início e fim na fonte (s), palavra-âncora (índice no alinhamento) ou None,
# respiro mínimo antes (frames, além da pausa que já existe na fonte), índices das palavras.
# Respiros maiores nas viradas de assunto: oferta, preço, chamada, assinatura.
CORPO = [
    ("swTelecom",   5.49,  6.94, None, 0,  range(15, 20)),  # Com a SW Telecom,
    ("naoAcontece", 7.05,  8.39, 21,   3,  range(20, 23)),  # isso não acontece.
    ("jogo",        8.66, 11.13, 30,   8,  range(23, 31)),  # É fibra óptica que não para no jogo,
    ("serie",      11.38, 12.62, 34,   5,  range(31, 35)),  # não para na série,
    ("video",      12.86, 14.23, 38,   5,  range(35, 39)),  # não para no vídeo.
    ("ultra",      14.49, 15.50, 39,   8,  range(39, 41)),  # Ultra rápida
    ("pegadinha",  15.60, 17.32, 43,   3,  range(41, 46)),  # e sem pegadinha no contrato.
    ("saltoItu",   17.54, 18.61, 47,   8,  range(46, 50)),  # Em Salto e Itu,
    ("desde",      18.84, 20.45, 51,   4,  range(50, 55)),  # desde 2003.
    ("combo",      20.75, 22.17, 57,   12, range(55, 60)),  # E o combo mais pedido
    ("mega",       22.17, 23.93, 64,   2,  range(60, 65)),  # tem 350 mega
    ("canais",     23.95, 26.09, 66,   3,  range(65, 70)),  # com Telecine e Universal+.
    ("preco",      26.17, 30.35, 73,   10, range(70, 84)),  # A partir de R$ 119,99 por mês.
    ("toca",       30.60, 32.47, 84,   12, range(84, 90)),  # Toca no link e assina já!
    ("marca",      32.74, 34.04, 90,   12, range(90, 93)),  # SW Telecom.
    ("assinatura", 34.22, 36.15, 97,   6,  range(93, 98)),  # A internet que não para.
]
INICIO_CORPO = 2.0  # a voz entra 2 frames depois do T0


def planejar():
    """Posiciona os segmentos (frames relativos ao T0) na velocidade natural da voz."""
    plano = []
    fim_ant = None
    for sid, ini, fim, anc, respiro, idx in CORPO:
        dur = (fim - ini) * FPS
        comeco = INICIO_CORPO if fim_ant is None else fim_ant + respiro
        anc_f = None
        if anc is not None:
            desl = (PAL[anc]["ini"] - ATAQUE - ini) * FPS
            alvo = math.ceil((comeco + desl - 1e-6) / GRADE) * GRADE
            comeco = alvo - desl
            anc_f = alvo
        palavras = [{"w": PAL[i]["w"], "f": round(comeco + (PAL[i]["ini"] - ATAQUE - ini) * FPS, 2),
                     "ff": round(comeco + (PAL[i]["fim"] + 0.04 - ini) * FPS, 2)} for i in idx]
        plano.append({"id": sid, "ini": comeco, "fim": comeco + dur, "ancora": anc_f, "tempo": 1.0,
                      "fonte": (ini, fim), "palavras": palavras})
        fim_ant = comeco + dur
    return plano


def relogio(plano_a, dur_a: int):
    """Quadro da animação (relógio da V3) para cada quadro inteiro do miolo no áudio novo.

    Pares (áudio, animação) no início de cada palavra e no fim da última palavra de cada frase:
    dentro da frase a animação anda a 1/1,2725 (a voz deixou de ser acelerada); nos respiros
    ela anda devagar, e no fim (seguraFinal) estica o último segundo da V3. A curva é suavizada
    com uma gaussiana para a câmera não dar tranco quando a velocidade muda.
    """
    vis = {s["id"]: s for s in ROTEIRO_VISUAL["segmentos"]}
    pares = [(0.0, 0.0)]
    for i, s in enumerate(plano_a):
        sv = vis[s["id"]]
        for wa, wv in zip(s["palavras"], sv["palavras"]):
            pares.append((wa["f"], wv["f"]))
        ult_a, ult_v = s["palavras"][-1]["ff"], sv["palavras"][-1]["ff"]
        if i + 1 < len(plano_a):
            prox_a = plano_a[i + 1]["palavras"][0]["f"]
            prox_v = vis[plano_a[i + 1]["id"]]["palavras"][0]["f"]
            if ult_a < prox_a and ult_v < prox_v:
                pares.append((ult_a, ult_v))
        else:
            pares.append((ult_a, ult_v))
    pares.append((float(dur_a), float(ROTEIRO_VISUAL["duracao"])))
    xa, xv = np.array(pares).T
    assert np.all(np.diff(xa) > 0) and np.all(np.diff(xv) >= 0), "relógio não monotônico"
    pad = int(4 * SUAVE_RELOGIO)
    a = np.arange(-pad, dur_a + pad + 1, dtype=float)
    v = np.interp(a, xa, xv, left=np.nan, right=np.nan)
    # fora do miolo o relógio anda a 1:1 antes do T0 e mantém a última velocidade depois
    v[a < 0] = a[a < 0]
    taxa_fim = (xv[-1] - xv[-2]) / (xa[-1] - xa[-2])
    v[a > dur_a] = xv[-1] + (a[a > dur_a] - dur_a) * taxa_fim
    k = np.arange(-pad, pad + 1)
    g = np.exp(-0.5 * (k / SUAVE_RELOGIO) ** 2)
    g /= g.sum()
    vs = np.convolve(v, g, mode="same")[pad: pad + dur_a + 1]
    # o T0 fica exato (o gancho entrega o portal no quadro 0) e o resto segue suave
    vs -= vs[0] * np.exp(-np.arange(len(vs)) / 6.0)
    erro = max(abs(np.interp(pa, np.arange(len(vs)), vs) - pv) for pa, pv in pares[1:-1])
    return vs, pares, erro


# =============================================================================
# montagem
# =============================================================================
def envelope(x: np.ndarray, ataque=0.012, solta=0.22) -> np.ndarray:
    a = np.abs(x).max(axis=1) if x.ndim == 2 else np.abs(x)
    bloco = 96  # 2 ms
    m = len(a) // bloco
    b = a[: m * bloco].reshape(m, bloco).max(axis=1)
    y = np.zeros(m)
    ca = math.exp(-bloco / (ataque * SR))
    cs = math.exp(-bloco / (solta * SR))
    v = 0.0
    for i in range(m):
        c = ca if b[i] > v else cs
        v = c * v + (1 - c) * b[i]
        y[i] = v
    return np.interp(np.arange(len(a)), np.arange(m) * bloco + bloco / 2, y)


def lufs(x: np.ndarray) -> float:
    return pyln.Meter(SR).integrated_loudness(x)


def limitar(x: np.ndarray, teto_db: float = -1.2) -> np.ndarray:
    """Limitador com antecipação de 5 ms (medido com sobreamostragem 4x)."""
    teto = db(teto_db)
    sobre = signal.resample_poly(x, 4, 1, axis=0)
    pico = np.abs(sobre).max(axis=1).reshape(-1, 4).max(axis=1)[: len(x)]
    ganho = np.minimum(1.0, teto / np.maximum(pico, 1e-9))
    jan = int(0.005 * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    ganho = minimum_filter1d(ganho, size=2 * jan + 1, mode="nearest")
    ganho = uniform_filter1d(ganho, size=jan, mode="nearest")
    return x * ganho[:, None]


def masterizar(x: np.ndarray, alvo: float = -14.0) -> np.ndarray:
    for _ in range(4):
        x = x * db(alvo - lufs(x))
        x = limitar(x)
        if abs(lufs(x) - alvo) < 0.15:
            break
    return x


# =============================================================================
# efeitos sonoros (gerados no ElevenLabs, dados/sfx/)
# =============================================================================
SFX_DIR = RAIZ / "dados" / "sfx"
PRE = am(30)  # o miolo tem 1 s de pré-rolagem para os efeitos que começam antes do T0
RABO = am(30)  # e os ganchos, 1 s de cauda para os que atravessam o T0
FX_BUS = 1.1
_SFX = {}


def ler_est(caminho: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(caminho), "-ac", "2", "-ar", str(SR), "-f", "f64le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<f8").copy().reshape(-1, 2)


def efeito(nome: str):
    """Carrega dados/sfx/<nome>.mp3 em estéreo, nivelado pelo trecho mais forte
    (janela de 50 ms a -12 dBFS RMS), para os ganhos abaixo serem comparáveis.
    Devolve (x, inicio, pico) em amostras: inicio = 1ª amostra acima de -30 dB do pico;
    pico = centro da janela mais forte."""
    if nome not in _SFX:
        from scipy.ndimage import uniform_filter1d
        x = ler_est(SFX_DIR / f"{nome}.mp3")
        e = np.sqrt(uniform_filter1d((x ** 2).mean(axis=1), int(0.05 * SR)))
        pico = int(np.argmax(e))
        x = x * (0.25 / e[pico])
        x /= max(1.0, np.abs(x).max())
        a = np.abs(x).max(axis=1)
        inicio = int(np.argmax(a > 0.03 * a.max()))
        _SFX[nome] = (x, inicio, pico)
    return _SFX[nome]


def tocar(buf, base: int, f: float, nome: str, ganho: float, por: str = "inicio",
          ate_s=None, desde_s: float = 0.0, solta_ms: float = 60, tom: float = 0.0):
    """Põe o efeito no quadro f (base = amostra do quadro 0 em buf).
    por='inicio': o ataque cai em f; por='pico': o ponto mais forte cai em f.
    desde_s/ate_s aparam o começo/comprimento; tom transpõe em semitons (reamostragem)."""
    x, ini, pk = efeito(nome)
    a = int(desde_s * SR)
    y = x[a:]
    if ate_s is not None:
        y = y[: int(ate_s * SR)]
    y = fade(y, 25 if a else 0, solta_ms)
    ref = max(0, ini - a) if por == "inicio" else pk - a
    if tom:
        fator = 2 ** (tom / 12)
        y = signal.resample_poly(y, 1000, int(round(1000 * fator)), axis=0)
        ref = int(ref / fator)
    soma(buf, base + am(f) - ref, y, ganho)


def main():
    voz_src = ler(RAIZ / "public" / "narracao.mp3")
    voz_b_src = ler(RAIZ / "public" / "narracao-gancho-b.mp3")

    # ---- voz em velocidade natural e o relógio que leva o áudio ao quadro da animação
    plano = planejar()
    fim_corpo = plano[-1]["ancora"]  # quadro do acorde final no áudio (rel. T0)
    dur_corpo = int(math.ceil(fim_corpo)) + SEGURA_FINAL
    rel_vis, pares_rel, erro_rel = relogio(plano, dur_corpo)
    print(f"voz em velocidade natural  |  miolo: {dur_corpo} frames = {dur_corpo / FPS:.2f} s"
          f"  |  relógio: {len(pares_rel)} pares, erro máx. {erro_rel:.2f} quadro")

    def para_audio(v: float) -> float:
        """Quadro da animação (relógio V3) -> quadro do áudio novo (rel. T0)."""
        if v <= 0:
            return v
        return float(np.interp(v, rel_vis, np.arange(len(rel_vis))))

    def cortar(src, ini, fim, tempo):
        seg = fade(src[int(ini * SR): int(fim * SR)], 5, 8)
        return fade(esticar(seg, tempo), 2, 4)

    # ---- voz do miolo
    n_corpo = am(dur_corpo) + SR
    voz_corpo = np.zeros(n_corpo)
    for seg in plano:
        y = cortar(voz_src, seg["fonte"][0], seg["fonte"][1], seg["tempo"])
        p = am(seg["ini"])
        voz_corpo[p:p + len(y)] += y[: n_corpo - p]
        seg["fim"] = seg["ini"] + len(y) / SR * FPS
    ganho_voz = db(-16.0 - lufs(np.stack([voz_corpo, voz_corpo], axis=1)))
    voz_corpo *= ganho_voz

    cue = {s["id"]: s["ancora"] if s["ancora"] is not None else s["ini"] for s in plano}
    seg_por_id = {s["id"]: s for s in plano}

    # ---- trilha do miolo (relógio do áudio)
    secoes = [
        (0, cue["saltoItu"], "base"),
        (cue["saltoItu"], cue["combo"], "respiro"),
        (cue["combo"], fim_corpo, "cheia"),
    ]
    mudos = [(cue["preco"] - TEMPO_F, cue["preco"])]
    st = trilha(dur_corpo, fim_corpo, secoes, mudos, sem_chimbal_ate=math.floor(seg_por_id["jogo"]["ini"] / COLCHEIA) * COLCHEIA)
    musica_corpo = mixar_trilha(st)[: n_corpo]

    # ---- efeitos do miolo: cada um num acontecimento da animação (quadros do relógio visual)
    VIS = {s["id"]: s for s in ROTEIRO_VISUAL["segmentos"]}

    def dita(sid, k):
        return VIS[sid]["palavras"][k]["f"]

    def anc(sid):
        return VIS[sid]["ancora"]

    fx = np.zeros((PRE + n_corpo, 2))

    def fv(v, nome, ganho, **kw):
        tocar(fx, PRE, para_audio(v), nome, ganho, **kw)

    # T0: o portal do gancho abre no mundo claro
    fv(4, "whoosh_portal_1", 0.5, por="pico")
    fv(0, "impacto_3", 0.3)
    # "isso não acontece": a gota cai, bate, estoura; o risco; o mergulho no cabo
    fv(42, "tique_2", 0.59)
    fv(47, "pop_3", 0.65)
    fv(dita("naoAcontece", 1) + 2, "marcador_4", 0.4)
    fv(73, "whoosh_portal_2", 0.5, por="pico")
    # a fibra acende e se enrola
    fv(72, "fibra_1", 0.3, ate_s=1.2, solta_ms=300)
    fv(101, "whoosh_suave_4", 0.3, por="pico")
    # jogo / série / vídeo: um pop por ícone, subindo
    for k, (sid, i) in enumerate((("jogo", 6), ("serie", 2), ("video", 2))):
        fv(dita(sid, i) - 1, "pop_2", 0.59, tom=(0, 3, 7)[k])
    # ultra rápida: a câmera dispara
    fv(anc("ultra"), "whoosh_suave_2", 0.42, por="pico")
    # o contrato chega e ganha os dois checks
    fv(238, "whoosh_suave_3", 0.28, por="pico")
    fv(dita("pegadinha", 4) + 1, "tique_1", 0.65)
    fv(dita("pegadinha", 4) + 6, "tique_1", 0.65, tom=3)
    # Salto e Itu: dois pinos
    fv(dita("saltoItu", 1), "pop_4", 0.55)
    fv(dita("saltoItu", 3), "pop_4", 0.55, tom=4)
    # desde 2003: a régua dos anos corre e trava
    fv(dita("desde", 4), "contador_1", 0.35, por="pico", desde_s=0.3)
    fv(343, "whoosh_portal_4", 0.5, por="pico")
    # combo: etiqueta, selo, seta
    fv(dita("combo", 2), "impacto_4", 0.38)
    fv(dita("combo", 3), "pop_4", 0.55, tom=2)
    fv(dita("combo", 4), "marcador_1", 0.36)
    # 350 mega: os dígitos rolam e travam um a um
    fv(dita("mega", 1) + 2, "tique_2", 0.39)
    fv(dita("mega", 3) + 1, "tique_2", 0.39, tom=2)
    fv(anc("mega") - 2, "contador_3", 0.32, por="pico")
    fv(anc("mega"), "impacto_3", 0.5)
    # a órbita vira TV; os canais chegam
    fv(421, "whoosh_suave_3", 0.3, por="pico")
    fv(dita("canais", 0) + 2, "tv_4", 0.42)
    for k, f in enumerate((dita("canais", 1), dita("canais", 3), dita("canais", 3) + 8)):
        fv(f, "pop_3", 0.47, tom=(0, 2, 5)[k])
    fv(478, "whoosh_portal_3", 0.5, por="pico")
    # preço: sobe, bate no 119, R$, ",99" brilha, risco embaixo
    fv(anc("preco"), "subida_4", 0.32, por="pico", solta_ms=40)
    fv(anc("preco"), "impacto_1", 0.7)
    fv(dita("preco", 6), "pop_2", 0.39, tom=-2)
    fv(dita("preco", 8), "ting_1", 0.3, solta_ms=600)
    fv(dita("preco", 11), "marcador_3", 0.3)
    # o preço vira botão; o dedo clica; portal
    fv(590, "whoosh_suave_4", 0.32, por="pico")
    fv(598, "pop_2", 0.49, tom=2)
    fv(dita("toca", 5), "clique_4", 0.72)
    fv(633, "whoosh_portal_2", 0.5, por="pico")
    # marca e assinatura
    fv(dita("marca", 0), "brilho_4", 0.3, solta_ms=500)
    fv(dita("marca", 2), "impacto_3", 0.32)
    fv(ROTEIRO_VISUAL["acordeFinal"], "brilho_1", 0.26, solta_ms=600)
    fv(716, "pop_4", 0.49, tom=2)
    fv(726, "clique_2", 0.65)

    def duck(musica, voz, prof=0.56):
        e = envelope(voz)
        g = 1 - prof * np.clip(e / (0.05 * max(1e-9, np.percentile(e, 98)) * 6), 0, 1)
        return musica * g[: len(musica), None]

    alvo_musica = -21.0
    musica_corpo *= db(alvo_musica - lufs(musica_corpo[: am(fim_corpo)]))
    corpo = np.zeros((PRE + n_corpo, 2))
    corpo[PRE:] += est(voz_corpo, 0.0) * math.sqrt(2) + duck(musica_corpo, voz_corpo)
    # os efeitos abaixam um pouco quando a voz fala (a palavra sempre ganha)
    corpo += duck(fx, np.concatenate([np.zeros(PRE), voz_corpo]), 0.3) * FX_BUS
    print(f"efeitos do miolo: {lufs(fx[PRE: PRE + am(dur_corpo)] * FX_BUS):.1f} LUFS (voz -16)")
    if os.environ.get("SW_STEMS"):  # depuração: grava as trilhas separadas do miolo
        d = Path(os.environ["SW_STEMS"])
        d.mkdir(parents=True, exist_ok=True)
        sf.write(d / "voz.wav", est(voz_corpo) * math.sqrt(2), SR)
        sf.write(d / "musica.wav", duck(musica_corpo, voz_corpo), SR)
        sf.write(d / "fx.wav", duck(fx, np.concatenate([np.zeros(PRE), voz_corpo]), 0.3)[PRE:] * FX_BUS, SR)

    # =========================================================================
    # gancho A — travamento falso
    # =========================================================================
    r_a = ANDAMENTO_VISUAL * 0.955  # só o trecho antes do congelamento é acelerado (cabe em 1,4 s)
    ini_a = 0.0
    tonica = PAL[5]["ini"] + 0.30  # dentro do "NÉ" de "interNEt" (vogal aberta, 1,62-1,79 s)
    seg = fade(voz_src[int(ini_a * SR): int((tonica + 0.25) * SR)], 1, 5)
    esticada = esticar(seg, r_a)
    n_cong = am(A_CONGELA)
    corte_fonte = int((tonica - ini_a) / r_a * SR)
    desloc = n_cong - corte_fonte
    pre_voz = np.zeros(n_cong)
    if desloc >= 0:
        pre_voz[desloc:] = esticada[: n_cong - desloc]
    else:
        pre_voz[:] = esticada[-desloc: -desloc + n_cong]
    pre_voz *= ganho_voz
    palavras_a = [{"w": PAL[i]["w"], "f": round(max(0.0, desloc / SR * FPS + (PAL[i]["ini"] - ATAQUE - ini_a) / r_a * FPS), 2)}
                  for i in range(0, 6)]

    # "Travou, né?" na velocidade natural, e um respiro antes do portal
    travou = cortar(voz_src, 4.03, 4.95, 1.0) * ganho_voz
    ini_travou = A_CORTE + 3
    f_ne = ini_travou + (PAL[14]["ini"] - ATAQUE - 4.03) * FPS
    fim_travou = ini_travou + len(travou) / SR * FPS
    A_T0 = int(math.ceil(fim_travou + 8))

    # trilha do gancho: o mesmo groove "cheio", como um comercial comum que vai travar
    st_a = trilha(A_CONGELA + 30, A_CONGELA + 30, [(0, 999, "cheia")], [])
    pre_mus = mixar_trilha({k: v for k, v in st_a.items() if k != "final"})[: n_cong]
    pre_mus *= db(alvo_musica + 2.5 - lufs(np.tile(pre_mus, (4, 1))))
    pre = est(pre_voz) * math.sqrt(2) + duck(pre_mus, pre_voz, 0.4)

    n_a0 = am(A_T0)
    gancho_a = np.zeros((n_a0 + RABO, 2))
    gancho_a[:n_cong] = pre
    tocar(gancho_a, 0, 0, "whoosh_suave_1", 0.28)
    # engasgo: os últimos 90 ms da mixagem, 6 vezes
    laco_n = int(GAGUEIRA_MS / 1000 * SR)
    laco = fade(pre[-laco_n:], 1.5, 1.5)
    p = n_cong
    for _ in range(GAGUEIRA_VEZES):
        gancho_a[p:p + laco_n] += laco
        p += laco_n
    fim_gagueira_f = p / SR * FPS
    # agonia: o laço continua, cada vez mais lento, abafado e baixo, até 2 frames antes do corte
    n_ag = am(A_CORTE - 2) - p
    fita = np.tile(laco, (12, 1))
    u = np.linspace(0, 1, n_ag)
    leitura = np.cumsum(1.0 - 0.72 * u ** 0.8)
    leitura = np.clip(leitura, 0, len(fita) - 2)
    i0 = leitura.astype(int)
    fr_ = (leitura - i0)[:, None]
    agonia = fita[i0] * (1 - fr_) + fita[i0 + 1] * fr_
    agonia = filtro(agonia, "lowpass", 1400) * ((1 - u) ** 1.3)[:, None] * 0.9
    gancho_a[p:p + n_ag] += agonia
    # o sinal digital se desfaz por baixo do engasgo
    tocar(gancho_a, 0, A_CONGELA, "glitch_4", 0.2, ate_s=(A_CORTE - 2 - A_CONGELA) / FPS, solta_ms=90)
    gancho_a[am(A_CORTE - 2): am(A_CORTE)] *= 0.0
    # corte seco: pancada + fundo grave + subida até o T0
    tocar(gancho_a, 0, A_CORTE, "impacto_1", 0.62)
    n_pos = n_a0 - am(A_CORTE)
    t = np.arange(n_pos) / SR
    fundo = (np.sin(2 * math.pi * 55 * t) * 0.5 + np.sin(2 * math.pi * 82.4 * t + 1) * 0.25) * (0.75 + 0.25 * np.sin(2 * math.pi * 3.2 * t))
    fundo = est(fade(fundo, 30, 30)) + filtro(np.stack([ruido(n_pos), ruido(n_pos)], axis=1), "lowpass", 500) * 0.05
    soma(gancho_a, am(A_CORTE), fundo, 0.16)
    soma(gancho_a, am(ini_travou), est(travou) * math.sqrt(2))
    tocar(gancho_a, 0, A_T0, "subida_3", 0.34, por="pico", desde_s=0.35, solta_ms=30)

    # =========================================================================
    # gancho B — pergunta (velocidade natural)
    # =========================================================================
    r_b = 1.0
    b1 = cortar(voz_b_src, PAL_B[0]["ini"] - 0.06, PAL_B[2]["fim"] + 0.16, r_b)
    b2 = cortar(voz_b_src, PAL_B[3]["ini"] - 0.06, len(voz_b_src) / SR, r_b)
    g_b = db(-16.0 - lufs(np.tile(np.stack([b2, b2], axis=1), (3, 1))))
    ini_b1 = 2.0
    desl_cai = (PAL_B[5]["ini"] - ATAQUE - (PAL_B[3]["ini"] - 0.06)) / r_b * FPS
    f_cai = math.ceil(ini_b1 + len(b1) / SR * FPS + 5 + desl_cai)
    ini_b2 = f_cai - desl_cai
    B_T0 = f_cai + 42
    n_b0 = am(B_T0)
    gancho_b = np.zeros((n_b0 + RABO, 2))
    voz_b = np.zeros(n_b0)
    voz_b[am(ini_b1): am(ini_b1) + len(b1)] += b1 * g_b
    fim_b2 = min(n_b0, am(ini_b2) + len(b2))
    voz_b[am(ini_b2): fim_b2] += (b2 * g_b)[: fim_b2 - am(ini_b2)]
    palavras_b = [{"w": PAL_B[i]["w"], "f": round(ini_b1 + (PAL_B[i]["ini"] - ATAQUE - (PAL_B[0]["ini"] - 0.06)) / r_b * FPS, 2)} for i in range(3)]
    palavras_b += [{"w": PAL_B[i]["w"], "f": round(ini_b2 + (PAL_B[i]["ini"] - ATAQUE - (PAL_B[3]["ini"] - 0.06)) / r_b * FPS, 2)} for i in range(3, 6)]
    # tensão: baixo pulsando em Si menor + chimbal + pad; morre no "cai"
    tens = np.zeros((n_b0, 2))
    for k, f in enumerate(np.arange(0, f_cai, COLCHEIA)):
        soma(tens, am(f), est(baixo(35, 0.2)), 0.5 if k % 2 == 0 else 0.34)
        soma(tens, am(f + SEMICOLCHEIA), est(chimbal(False, 0.3), 0.3), 0.3)
        soma(tens, am(f), est(pluck(71 if k % 4 < 2 else 74, 0.4, 0.9), 0.4 if k % 2 else -0.4), 0.22)
    soma(tens, 0, pad_acorde((47, 59, 62, 66), f_cai / FPS), 0.3)
    tens[am(f_cai):] *= 0
    tens *= db(alvo_musica + 2 - lufs(np.tile(tens[: am(f_cai)], (4, 1))))
    gancho_b[:n_b0] += est(voz_b) * math.sqrt(2) + duck(tens, voz_b, 0.4)
    tocar(gancho_b, 0, 0, "whoosh_suave_2", 0.28)
    tocar(gancho_b, 0, palavras_b[0]["f"], "impacto_2", 0.26)
    tocar(gancho_b, 0, palavras_b[3]["f"] - 2, "whoosh_suave_3", 0.22, por="pico")
    tocar(gancho_b, 0, f_cai, "desliga_3", 0.42)
    tocar(gancho_b, 0, f_cai, "impacto_1", 0.5)
    tocar(gancho_b, 0, f_cai + 4, "glitch_1", 0.07, ate_s=(B_T0 - f_cai - 14) / FPS, solta_ms=200)
    n_pos = n_b0 - am(f_cai)
    t = np.arange(n_pos) / SR
    fundo = (np.sin(2 * math.pi * 55 * t) * 0.5 + np.sin(2 * math.pi * 82.4 * t + 1) * 0.25) * (0.75 + 0.25 * np.sin(2 * math.pi * 3.2 * t))
    soma(gancho_b, am(f_cai), est(fade(fundo, 30, 30)), 0.16)
    tocar(gancho_b, 0, B_T0, "subida_3", 0.34, por="pico", desde_s=0.35, solta_ms=30)

    # =========================================================================
    # emenda, master e exportação
    # =========================================================================
    for nome, gancho, t0 in (("a", gancho_a, A_T0), ("b", gancho_b, B_T0)):
        total_f = t0 + dur_corpo
        mix = np.zeros((am(total_f), 2))
        n = min(len(gancho), len(mix))
        mix[:n] += gancho[:n]
        soma(mix, am(t0) - PRE, corpo, 1.0)
        mix = fade(mix, 0, 90)
        mix = masterizar(mix)
        destino = RAIZ / "public" / "audio" / f"master-{nome}.wav"
        destino.parent.mkdir(parents=True, exist_ok=True)
        sf.write(destino, mix, SR, subtype="PCM_16")
        print(f"{destino.name}: {len(mix) / SR:.3f} s, {lufs(mix):.2f} LUFS, pico {20 * math.log10(np.abs(mix).max()):.2f} dBFS")

    # ---- timing.json
    def r2(v):
        return round(float(v), 2)

    timing = {
        "fps": FPS,
        "largura": 1080,
        "altura": 1920,
        "bpm": round(BPM, 3),
        "framesPorTempo": TEMPO_F,
        "andamentoVoz": 1.0,
        "seguraFinal": SEGURA_FINAL,
        "ganchoA": {
            "duracao": A_T0,
            "congela": A_CONGELA,
            "fimGagueira": r2(fim_gagueira_f),
            "corte": A_CORTE,
            "travou": ini_travou,
            "ne": r2(f_ne),
            "fimTravou": r2(fim_travou),
            "palavras": palavras_a,
        },
        "ganchoB": {
            "duracao": B_T0,
            "cai": f_cai,
            "palavras": palavras_b,
        },
        "corpo": {
            "nota": ("duracao e relogio estão no relógio do áudio; segmentos, acordeFinal e duracaoVisual, "
                     "no relógio da animação (paraVisual em src/lib/tempo.ts faz a conversão)"),
            "duracao": dur_corpo,
            "duracaoVisual": ROTEIRO_VISUAL["duracao"],
            "acordeFinal": ROTEIRO_VISUAL["acordeFinal"],
            "acordeFinalAudio": r2(fim_corpo),
            "segmentos": ROTEIRO_VISUAL["segmentos"],
            "ancorasAudio": {s["id"]: r2(cue[s["id"]]) for s in plano},
            "relogio": [round(float(v), 3) for v in rel_vis],
        },
        "totalA": A_T0 + dur_corpo,
        "totalB": B_T0 + dur_corpo,
    }
    (RAIZ / "src" / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1) + "\n")
    for s in plano:
        sv = VIS[s["id"]]
        print(f"  {s['id']:12s} áudio {s['ini']:7.2f} → {s['fim']:7.2f}  âncora {cue[s['id']]:7.2f}"
              f"   | animação {sv['ini']:7.2f} → {sv['fim']:7.2f}   (A: {(s['ini'] + A_T0) / FPS:5.2f} s)")
    print("gancho A:", json.dumps({k: v for k, v in timing["ganchoA"].items() if k != "palavras"}, ensure_ascii=False))
    print("gancho B:", json.dumps({k: v for k, v in timing["ganchoB"].items() if k != "palavras"}, ensure_ascii=False))
    print(f"total A {timing['totalA']} frames = {timing['totalA'] / FPS:.2f} s  |  total B {timing['totalB']} = {timing['totalB'] / FPS:.2f} s")


if __name__ == "__main__":
    main()
