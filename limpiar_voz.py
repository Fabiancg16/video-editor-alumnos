"""Limpia y mejora una voz: DeepFilterNet (atenuación limitada para que no suene robótico),
pasa-altos 80 Hz, presencia, de-esser, compresión suave y nivel.

Uso: ./venv/bin/python limpiar_voz.py voz48.wav voz-limpia.wav
La entrada debe ser WAV mono, 48 kHz, 16 bits.
"""
import argparse
import sys
import warnings

import numpy as np
import torch
from df.enhance import enhance, init_df
from scipy import signal
from scipy.io import wavfile

warnings.filterwarnings("ignore")

p = argparse.ArgumentParser(description="Limpieza y mejora de voz")
p.add_argument("entrada")
p.add_argument("salida")
p.add_argument("--reduccion", type=float, default=22, help="tope de reducción de ruido en dB (más = más limpio, menos natural)")
a = p.parse_args()

sr, y = wavfile.read(a.entrada)
if sr != 48000 or y.ndim != 1 or y.dtype != np.int16:
    sys.exit("La entrada debe ser WAV mono, 48 kHz, 16 bits (ver CLAUDE.md).")
y = y.astype(np.float32) / 32768


def pico_eq(f0, gain_db, q):
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / sr
    al = np.sin(w0) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w0), 1 - al * A]
    a_ = [1 + al / A, -2 * np.cos(w0), 1 - al / A]
    return np.array(b) / a_[0], np.array(a_) / a_[0]


def envolvente(x, ataque_ms, relajo_ms):
    sube = np.exp(-1 / (sr * ataque_ms / 1000))
    baja = np.exp(-1 / (sr * relajo_ms / 1000))
    out = np.zeros_like(x)
    e = 0.0
    for i, v in enumerate(np.abs(x)):
        c = sube if v > e else baja
        e = c * e + (1 - c) * v
        out[i] = e
    return out


# 1. DeepFilterNet por tandas de 60 s, con 1 s de solape
modelo, estado, _ = init_df(log_level="none")  # sin registro: así no llama a git
tanda, solape = 60 * sr, sr
partes = []
for i in range(0, len(y), tanda):
    ini, fin = max(0, i - solape), min(len(y), i + tanda + solape)
    e = enhance(modelo, estado, torch.from_numpy(y[ini:fin]).unsqueeze(0), atten_lim_db=a.reduccion).squeeze(0).numpy()
    partes.append(e[i - ini: i - ini + min(tanda, len(y) - i)])
x = np.concatenate(partes).astype(np.float32)

# 2. Pasa-altos 80 Hz (quita retumbe)
x = signal.sosfilt(signal.butter(4, 80, "highpass", fs=sr, output="sos"), x)
# 3. Presencia en 3 kHz y menos turbiedad en 280 Hz
for f0, g, q in [(3000, 3.0, 0.7), (280, -2.0, 0.9)]:
    b, den = pico_eq(f0, g, q)
    x = signal.lfilter(b, den, x)
# 4. De-esser: la banda 5-9 kHz se atenúa solo cuando se dispara
banda = signal.sosfilt(signal.butter(2, [5000, 9000], "bandpass", fs=sr, output="sos"), x)
env = envolvente(banda, 1, 40)
activa = env[env > 1e-4]
if activa.size:
    umbral = np.percentile(activa, 85)
    red = np.where(env > umbral, (umbral / np.maximum(env, 1e-9)) ** 0.6, 1.0)
    x = x - banda * (1 - red)
# 5. Compresión suave 2,5:1 desde -24 dBFS
db = 20 * np.log10(np.maximum(envolvente(x, 8, 140), 1e-6))
x = x * 10 ** (-np.where(db > -24, (db + 24) * (1 - 1 / 2.5), 0.0) / 20)
# 6. Nivel: voz a -18 dBFS RMS, con tope de picos en -1 dBFS
ventana = sr // 100
m = len(x) // ventana
if m:
    r = np.sqrt(np.mean(x[: m * ventana].reshape(m, ventana) ** 2, axis=1))
    habla = r > max(np.percentile(r, 20) * 3, 0.01)
    if habla.any():
        x = x * 10 ** ((-18 - 20 * np.log10(np.sqrt(np.mean(r[habla] ** 2)))) / 20)
pico = float(np.abs(x).max())
if pico > 0.89:
    x = x * (0.89 / pico)
wavfile.write(a.salida, sr, (x * 32767).astype(np.int16))
print(f"Listo: {a.salida} · {len(x) / sr:.1f} s")
