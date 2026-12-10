#!/usr/bin/env python3
"""Monta todo o áudio do anúncio e o timing.json que dirige a animação.

Entrada : public/narracao.mp3, public/narracao-gancho-b.mp3, dados/alinhamento.json
Saída   : public/audio/master-a.wav, public/audio/master-b.wav, src/timing.json

O que faz:
  1. corta a narração em frases, acelera cada uma (WSOLA/atempo) e reposiciona,
     encaixando a sílaba tônica de cada frase na grade de colcheias da trilha;
  2. gancho A: corta a fala dentro de "internet", engasga (loop de 90 ms, 6x) a MIXAGEM
     inteira, degrada e faz o corte seco; gancho B: pergunta "Salto e Itu: sua internet cai?";
  3. sintetiza a trilha (128,57 BPM = 14 frames por tempo) e os efeitos sonoros;
  4. mixa com ducking sob a voz e masteriza em -14 LUFS / -1 dBTP.

Uso: python3 scripts/montar_audio.py
"""
import json
import math
import subprocess
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal

RAIZ = Path(__file__).resolve().parent.parent
SR = 48000
FPS = 30
SEMICOLCHEIA = 3.5  # frames
COLCHEIA = 7
GRADE = SEMICOLCHEIA  # as tônicas caem em semicolcheias da trilha
TEMPO_F = 14  # frames por tempo -> 128,571 BPM
COMPASSO = 56
BPM = 60 * FPS / TEMPO_F

# --- quadros fixos dos ganchos ------------------------------------------------
A_CONGELA = 42  # 1,4 s: tudo trava
A_CORTE = 72  # 2,4 s: corte seco para o preto
A_T0 = 100  # o feixe acende; começa o miolo
B_T0 = 90  # 3,0 s
GAGUEIRA_MS = 90
GAGUEIRA_VEZES = 6
SEGURA_FINAL = 30  # 1 s com o quadro final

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
    """Acelera sem mudar o tom (WSOLA do ffmpeg, o mais limpo para fala)."""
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
# folga mínima antes (frames), multiplicador de andamento, índices das palavras
CORPO = [
    ("swTelecom",   5.49,  6.94, None, 0, 1.00, range(15, 20)),
    ("naoAcontece", 7.05,  8.39, 21,   1, 1.00, range(20, 23)),
    ("jogo",        8.66, 11.13, 30,   2, 1.00, range(23, 31)),
    ("serie",      11.38, 12.62, 34,   2, 1.00, range(31, 35)),
    ("video",      12.86, 14.23, 38,   2, 1.00, range(35, 39)),
    ("ultra",      14.49, 15.50, 39,   2, 1.00, range(39, 41)),
    ("pegadinha",  15.60, 17.32, 43,   1, 1.00, range(41, 46)),
    ("saltoItu",   17.54, 18.61, 47,   2, 1.00, range(46, 50)),
    ("desde",      18.84, 20.45, 51,   1, 1.00, range(50, 55)),
    ("combo",      20.75, 22.17, 57,   2, 1.00, range(55, 60)),
    ("mega",       22.17, 23.93, 64,   0, 0.98, range(60, 65)),
    ("canais",     23.95, 26.09, 66,   1, 1.00, range(65, 70)),
    ("preco",      26.17, 30.35, 73,   2, 0.95, range(70, 84)),
    ("toca",       30.60, 32.47, 84,   3, 1.00, range(84, 90)),
    ("marca",      32.74, 34.04, 90,   2, 0.98, range(90, 93)),
    ("assinatura", 34.22, 36.15, 97,   2, 0.96, range(93, 98)),
]
INICIO_CORPO = 2.0  # a voz entra 2 frames depois do T0


def planejar(r: float):
    """Posiciona os segmentos (frames relativos ao T0) para o andamento global r."""
    plano = []
    fim_ant = None
    for sid, ini, fim, anc, folga, mult, idx in CORPO:
        tempo = r * mult
        dur = (fim - ini) / tempo * FPS
        comeco = INICIO_CORPO if fim_ant is None else fim_ant + folga
        anc_f = None
        if anc is not None:
            desl = (PAL[anc]["ini"] - ATAQUE - ini) / tempo * FPS
            alvo = math.ceil((comeco + desl - 1e-6) / GRADE) * GRADE
            comeco = alvo - desl
            anc_f = alvo
        palavras = [{"w": PAL[i]["w"], "f": round(comeco + (PAL[i]["ini"] - ATAQUE - ini) / tempo * FPS, 2),
                     "ff": round(comeco + (PAL[i]["fim"] + 0.04 - ini) / tempo * FPS, 2)} for i in idx]
        plano.append({"id": sid, "ini": comeco, "fim": comeco + dur, "ancora": anc_f, "tempo": tempo,
                      "fonte": (ini, fim), "palavras": palavras})
        fim_ant = comeco + dur
    return plano


def escolher_andamento(limite_ancora_final: float):
    melhor = None
    r = 1.15
    while r <= 1.45:
        p = planejar(r)
        if p[-1]["ancora"] <= limite_ancora_final:
            melhor = (r, p)
            break
        r += 0.0025
    if melhor is None:
        raise SystemExit("não coube em 28 s")
    return melhor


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


def main():
    voz_src = ler(RAIZ / "public" / "narracao.mp3")
    voz_b_src = ler(RAIZ / "public" / "narracao-gancho-b.mp3")

    # ---- andamento global: âncora final em múltiplo de colcheia, total <= 28 s
    limite = 28 * FPS - SEGURA_FINAL - A_T0
    r, plano = escolher_andamento(limite)
    fim_corpo = plano[-1]["ancora"]  # quadro do acorde final (rel. T0)
    dur_corpo = int(math.ceil(fim_corpo)) + SEGURA_FINAL
    print(f"andamento da voz: {r:.4f}x  |  miolo: {dur_corpo} frames  |  A: {A_T0 + dur_corpo} f = {(A_T0 + dur_corpo) / FPS:.2f} s"
          f"  |  B: {B_T0 + dur_corpo} f = {(B_T0 + dur_corpo) / FPS:.2f} s")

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

    def pal(sid, k):
        return seg_por_id[sid]["palavras"][k]["f"]

    # ---- trilha do miolo
    secoes = [
        (0, cue["saltoItu"], "base"),
        (cue["saltoItu"], cue["combo"], "respiro"),
        (cue["combo"], fim_corpo, "cheia"),
    ]
    mudos = [(cue["preco"] - TEMPO_F, cue["preco"])]
    st = trilha(dur_corpo, fim_corpo, secoes, mudos, sem_chimbal_ate=math.floor(seg_por_id["jogo"]["ini"] / COLCHEIA) * COLCHEIA)
    musica_corpo = mixar_trilha(st)[: n_corpo]

    # ---- efeitos do miolo
    fx = np.zeros((n_corpo, 2))

    def em(f, som, ganho=1.0):
        soma(fx, am(f), som, ganho)

    def antes(f, som, ganho=1.0):
        """Termina exatamente no quadro f (subidas e whooshes de antecipação)."""
        soma(fx, am(f) - len(som), som, ganho)

    em(0, impacto(1.0, 0.32), 0.9)
    em(-3, whoosh(0.5, 1, 7000), 0.5)
    em(cue["naoAcontece"], impacto(0.6, 0.18), 0.5)
    # jogo / série / vídeo: três batidas subindo
    antes(seg_por_id["jogo"]["ini"] + 3, whoosh(0.36, -1), 0.42)
    for k, sid in enumerate(("jogo", "serie", "video")):
        em(cue[sid], est(pop(520 * 2 ** (k * 4 / 12))), 0.5)
        em(cue[sid], impacto(0.5, 0.14), 0.5)
        if k:
            antes(seg_por_id[sid]["ini"] + 2, whoosh(0.3, 1 if k % 2 else -1), 0.36)
    # ultra rápida / sem pegadinha
    antes(cue["ultra"] + 2, whoosh(0.34, 1, 8000), 0.5)
    em(cue["ultra"], impacto(0.55, 0.16), 0.5)
    em(cue["pegadinha"], impacto(0.8, 0.2), 0.62)
    em(pal("pegadinha", 4), est(tique(1800, 0.7)), 0.35)
    # Salto e Itu / desde 2003
    antes(cue["saltoItu"] + 2, whoosh(0.4, -1, 4200), 0.45)
    em(cue["saltoItu"], est(pop(392), -0.3), 0.42)
    em(pal("saltoItu", 3), est(pop(494), 0.3), 0.42)
    em(cue["desde"], impacto(0.7, 0.2), 0.55)
    antes(cue["combo"], subida((cue["combo"] - cue["desde"]) / FPS - 0.1), 0.3)
    # oferta
    em(cue["combo"], impacto(0.95, 0.3), 0.75)
    ini_cont = pal("mega", 1)  # "trezentos"
    fim_cont = cue["mega"]
    passos = int((fim_cont - ini_cont) / 1.5)
    for k in range(passos):
        u = k / max(1, passos - 1)
        em(ini_cont + (fim_cont - ini_cont) * u ** 0.85, est(tique(1500 + 2200 * u, 0.5 + 0.4 * u), (k % 2) * 0.6 - 0.3), 0.32)
    em(cue["mega"], impacto(1.0, 0.3), 0.85)
    em(cue["mega"], est(pop(880)), 0.3)
    em(cue["canais"], est(pop(660), -0.4), 0.42)
    em(pal("canais", 3), est(pop(784), 0.4), 0.42)
    antes(cue["preco"], subida(min(1.3, (cue["preco"] - cue["canais"]) / FPS - 0.05), 200, 11000), 0.42)
    antes(480, whoosh(0.32, -1, 5000), 0.36)  # chicote da câmera até o preço (470–479)
    em(cue["preco"], impacto(1.15, 0.36), 1.0)
    em(cue["preco"], whoosh(0.5, 1, 9000), 0.3)
    em(pal("preco", 12), est(tique(2000, 0.6)), 0.3)  # "por"
    # CTA
    antes(cue["toca"] + 2, whoosh(0.4, 1, 6000), 0.45)
    em(cue["toca"], est(toque()), 0.7)
    em(pal("toca", 5), est(toque()), 0.85)  # "já"
    em(pal("toca", 5), est(pop(988)), 0.28)
    em(cue["marca"], impacto(0.6, 0.2), 0.5)
    antes(fim_corpo, subida(0.55, 400, 9000), 0.22)
    em(fim_corpo, impacto(0.9, 0.4), 0.7)

    def duck(musica, voz, prof=0.56):
        e = envelope(voz)
        g = 1 - prof * np.clip(e / (0.05 * max(1e-9, np.percentile(e, 98)) * 6), 0, 1)
        return musica * g[: len(musica), None]

    alvo_musica = -21.0
    musica_corpo *= db(alvo_musica - lufs(musica_corpo[: am(fim_corpo)]))
    corpo = est(voz_corpo, 0.0) * math.sqrt(2) + duck(musica_corpo, voz_corpo) + fx * 0.6

    # =========================================================================
    # gancho A — travamento falso
    # =========================================================================
    r_a = r * 0.955
    ini_a = 0.0
    tonica = PAL[5]["ini"] + 0.30  # dentro do "NÉ" de "interNEt" (vogal aberta, 1,62-1,79 s)
    seg = fade(voz_src[int(ini_a * SR): int((tonica + 0.25) * SR)], 1, 5)
    esticada = esticar(seg, r_a)
    # o trecho usado termina no quadro do congelamento; deslocamos para a tônica cair lá
    n_cong = am(A_CONGELA)
    corte_fonte = int((tonica - ini_a) / r_a * SR)
    desloc = n_cong - corte_fonte  # normalmente pequeno e positivo
    pre_voz = np.zeros(n_cong)
    if desloc >= 0:
        pre_voz[desloc:] = esticada[: n_cong - desloc]
    else:
        pre_voz[:] = esticada[-desloc: -desloc + n_cong]
    pre_voz *= ganho_voz
    palavras_a = [{"w": PAL[i]["w"], "f": round(max(0.0, desloc / SR * FPS + (PAL[i]["ini"] - ATAQUE - ini_a) / r_a * FPS), 2)}
                  for i in range(0, 6)]

    # trilha do gancho: o mesmo groove "cheio", como um comercial comum que vai travar
    st_a = trilha(A_CONGELA + 30, A_CONGELA + 30, [(0, 999, "cheia")], [])
    pre_mus = mixar_trilha({k: v for k, v in st_a.items() if k != "final"})[: n_cong]
    pre_mus *= db(alvo_musica + 2.5 - lufs(np.tile(pre_mus, (4, 1))))
    pre = est(pre_voz) * math.sqrt(2) + duck(pre_mus, pre_voz, 0.4)
    soma(pre, 0, whoosh(0.3, 1, 6000), 0.3)

    n_a0 = am(A_T0)
    gancho_a = np.zeros((n_a0, 2))
    gancho_a[:n_cong] = pre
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
    # estalos digitais e bipes de "carregando"
    soma(gancho_a, n_cong, falha((A_CORTE - 2 - A_CONGELA) / FPS, 30), 0.1)
    for k, f in enumerate(np.arange(A_CONGELA + 17, A_CORTE - 4, 4.5)):
        soma(gancho_a, am(f), est(bip(1320 if k % 2 else 1100, 0.035), 0.0), 0.1)
    gancho_a[am(A_CORTE - 2): am(A_CORTE)] *= 0.0
    # corte seco: pancada + fundo grave + subida até o T0
    soma(gancho_a, am(A_CORTE), impacto(1.2, 0.42), 1.0 * 0.6)
    n_pos = n_a0 - am(A_CORTE)
    t = np.arange(n_pos) / SR
    fundo = (np.sin(2 * math.pi * 55 * t) * 0.5 + np.sin(2 * math.pi * 82.4 * t + 1) * 0.25) * (0.75 + 0.25 * np.sin(2 * math.pi * 3.2 * t))
    fundo = est(fade(fundo, 30, 30)) + filtro(np.stack([ruido(n_pos), ruido(n_pos)], axis=1), "lowpass", 500) * 0.05
    soma(gancho_a, am(A_CORTE), fundo, 0.16)
    # "Travou, né?"
    r_t = r * 0.93
    travou = cortar(voz_src, 4.03, 4.95, r_t) * ganho_voz
    ini_travou = A_CORTE + 3
    soma(gancho_a, am(ini_travou), est(travou) * math.sqrt(2))
    f_ne = ini_travou + (PAL[14]["ini"] - ATAQUE - 4.03) / r_t * FPS
    fim_travou = ini_travou + len(travou) / SR * FPS
    sub = subida((A_T0 - (A_CORTE + 12)) / FPS, 160, 8000)
    soma(gancho_a, n_a0 - len(sub), sub, 0.34 * 0.6)

    # =========================================================================
    # gancho B — pergunta
    # =========================================================================
    n_b0 = am(B_T0)
    gancho_b = np.zeros((n_b0, 2))
    r_b = 1.12
    b1 = cortar(voz_b_src, PAL_B[0]["ini"] - 0.06, PAL_B[2]["fim"] + 0.16, r_b)
    b2 = cortar(voz_b_src, PAL_B[3]["ini"] - 0.06, len(voz_b_src) / SR, r_b)
    g_b = db(-16.0 - lufs(np.tile(np.stack([b2, b2], axis=1), (3, 1))))
    ini_b1 = 2.0
    desl_cai = (PAL_B[5]["ini"] - ATAQUE - (PAL_B[3]["ini"] - 0.06)) / r_b * FPS
    f_cai = math.ceil(ini_b1 + len(b1) / SR * FPS + 3 + desl_cai)
    ini_b2 = f_cai - desl_cai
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
    gancho_b += est(voz_b) * math.sqrt(2) + duck(tens, voz_b, 0.4)
    soma(gancho_b, 0, whoosh(0.3, 1, 6000), 0.3)
    soma(gancho_b, am(palavras_b[0]["f"]), impacto(0.6, 0.16), 0.3)
    soma(gancho_b, am(palavras_b[3]["f"]) - int(0.3 * SR), whoosh(0.3, -1), 0.24)
    soma(gancho_b, am(f_cai), desliga(0.6), 0.3)
    soma(gancho_b, am(f_cai), impacto(1.0, 0.3), 0.5)
    soma(gancho_b, am(f_cai + 4), falha((B_T0 - f_cai - 8) / FPS, 14), 0.05)
    n_pos = n_b0 - am(f_cai)
    t = np.arange(n_pos) / SR
    fundo = (np.sin(2 * math.pi * 55 * t) * 0.5 + np.sin(2 * math.pi * 82.4 * t + 1) * 0.25) * (0.75 + 0.25 * np.sin(2 * math.pi * 3.2 * t))
    soma(gancho_b, am(f_cai), est(fade(fundo, 30, 30)), 0.16)
    sub = subida((B_T0 - (f_cai + 12)) / FPS, 160, 8000)
    soma(gancho_b, n_b0 - len(sub), sub, 0.34 * 0.6)

    # =========================================================================
    # emenda, master e exportação
    # =========================================================================
    saidas = {}
    for nome, gancho, t0 in (("a", gancho_a, A_T0), ("b", gancho_b, B_T0)):
        total_f = t0 + dur_corpo
        mix = np.zeros((am(total_f), 2))
        mix[: len(gancho)] += gancho
        # o whoosh do T0 começa 3 frames antes: o miolo entra com esse recuo
        recuo = am(3)
        soma(mix, len(gancho) - recuo, corpo_com_recuo(corpo, fx, recuo), 1.0)
        mix = fade(mix, 0, 90)
        mix = masterizar(mix)
        destino = RAIZ / "public" / "audio" / f"master-{nome}.wav"
        destino.parent.mkdir(parents=True, exist_ok=True)
        sf.write(destino, mix, SR, subtype="PCM_16")
        saidas[nome] = (destino, total_f)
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
        "andamentoVoz": round(r, 4),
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
            "duracao": dur_corpo,
            "acordeFinal": fim_corpo,
            "segmentos": [
                {"id": s["id"], "ini": r2(s["ini"]), "fim": r2(s["fim"]),
                 "ancora": s["ancora"] if s["ancora"] is not None else r2(s["ini"]),
                 "palavras": s["palavras"]}
                for s in plano
            ],
        },
        "totalA": A_T0 + dur_corpo,
        "totalB": B_T0 + dur_corpo,
    }
    (RAIZ / "src" / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1) + "\n")
    for s in timing["corpo"]["segmentos"]:
        print(f"  {s['id']:12s} ini {s['ini']:7.2f}  âncora {s['ancora']:7.2f}  fim {s['fim']:7.2f}   (A: {s['ini'] + A_T0:7.2f} → {s['fim'] + A_T0:7.2f})")
    print("gancho A:", json.dumps(timing["ganchoA"], ensure_ascii=False))
    print("gancho B:", json.dumps(timing["ganchoB"], ensure_ascii=False))


def corpo_com_recuo(corpo: np.ndarray, fx: np.ndarray, recuo: int) -> np.ndarray:
    """O miolo começa no T0, mas o whoosh de entrada foi escrito em -3 frames (cortado por soma()).
    Aqui só devolvemos o miolo precedido de silêncio do tamanho do recuo."""
    return np.concatenate([np.zeros((recuo, 2)), corpo])


if __name__ == "__main__":
    main()
