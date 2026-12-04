"""Detecta la postura (MediaPipe, de Google) en un video de un ejercicio y calcula los ángulos.

Uso: ./venv-pose/bin/python pose.py public/ejercicio.mp4 --salida src/pose-ejercicio.json

El video debe estar a 30 fps constantes (ver CLAUDE.md). Los ángulos se miden en 2D desde la cámara:
sirven como referencia visual, no como medición clínica.
"""
import argparse
import json
import math
import os
import sys

import cv2
import mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision

AQUI = os.path.dirname(os.path.abspath(__file__))
# Índices de MediaPipe. I = izquierda y D = derecha de la persona.
PUNTOS = {"hombroI": 11, "hombroD": 12, "caderaI": 23, "caderaD": 24,
          "rodillaI": 25, "rodillaD": 26, "tobilloI": 27, "tobilloD": 28}

p = argparse.ArgumentParser(description="Postura y ángulos de un video de ejercicio")
p.add_argument("video")
p.add_argument("--salida", default="src/pose.json")
p.add_argument("--modelo", default=os.path.join(AQUI, "modelos", "pose_landmarker_heavy.task"))
p.add_argument("--suavizado", type=int, default=2, help="fotogramas vecinos a promediar (0 = ninguno)")
a = p.parse_args()

if not os.path.exists(a.modelo):
    sys.exit(f"Falta el modelo {a.modelo}. Ejecuta el instalador (setup.sh o setup.ps1).")
cap = cv2.VideoCapture(a.video)
if not cap.isOpened():
    sys.exit(f"No se pudo abrir {a.video}")
fps = cap.get(cv2.CAP_PROP_FPS)
if abs(fps - 30) > 0.5:
    sys.exit(f"El video está a {fps:.2f} fps. Conviértelo primero a 30 fps (ver CLAUDE.md).")

with open(a.modelo, "rb") as f:
    datos_modelo = f.read()
opciones = vision.PoseLandmarkerOptions(
    base_options=mpp.BaseOptions(model_asset_buffer=datos_modelo),
    running_mode=vision.RunningMode.VIDEO, num_poses=1,
    min_pose_detection_confidence=0.4, min_pose_presence_confidence=0.4, min_tracking_confidence=0.4)

crudo, ancho, alto = [], 0, 0
with vision.PoseLandmarker.create_from_options(opciones) as detector:
    while True:
        ok, cuadro = cap.read()
        if not ok:
            break
        alto, ancho = cuadro.shape[:2]
        imagen = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(cuadro, cv2.COLOR_BGR2RGB))
        r = detector.detect_for_video(imagen, int(len(crudo) * 1000 / 30))
        if r.pose_landmarks:
            marcas = r.pose_landmarks[0]
            crudo.append({n: (marcas[i].x * ancho, marcas[i].y * alto) for n, i in PUNTOS.items()})
        else:
            crudo.append(None)
cap.release()
if not crudo or all(c is None for c in crudo):
    sys.exit("No se detectó ninguna persona en el video.")


def medio(a_, b_):
    return ((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2)


def angulo_rodilla(cadera, rodilla, tobillo):
    v1 = (cadera[0] - rodilla[0], cadera[1] - rodilla[1])
    v2 = (tobillo[0] - rodilla[0], tobillo[1] - rodilla[1])
    largo = math.hypot(*v1) * math.hypot(*v2)
    if not largo:
        return 0.0
    coseno = (v1[0] * v2[0] + v1[1] * v2[1]) / largo
    return math.degrees(math.acos(max(-1.0, min(1.0, coseno))))


cuadros = []
for i, actual in enumerate(crudo):
    if actual is None:
        cuadros.append(None)
        continue
    vecinos = [c for c in crudo[max(0, i - a.suavizado): i + a.suavizado + 1] if c]
    s = {n: (sum(v[n][0] for v in vecinos) / len(vecinos), sum(v[n][1] for v in vecinos) / len(vecinos))
         for n in PUNTOS}
    hombros, caderas = medio(s["hombroI"], s["hombroD"]), medio(s["caderaI"], s["caderaD"])
    cuadros.append({
        "puntos": {n: [round(x, 1), round(y, 1)] for n, (x, y) in s.items()},
        "angulos": {
            # Inclinación del torso contra la horizontal: 90 = erguido, 0 = horizontal
            "espalda": round(math.degrees(math.atan2(abs(hombros[1] - caderas[1]), abs(hombros[0] - caderas[0]))), 1),
            "rodillaI": round(angulo_rodilla(s["caderaI"], s["rodillaI"], s["tobilloI"]), 1),
            "rodillaD": round(angulo_rodilla(s["caderaD"], s["rodillaD"], s["tobilloD"]), 1),
        },
    })

os.makedirs(os.path.dirname(os.path.abspath(a.salida)), exist_ok=True)
with open(a.salida, "w", encoding="utf-8") as f:
    json.dump({"ancho": ancho, "alto": alto, "fps": 30, "cuadros": cuadros}, f)

validos = [c["angulos"] for c in cuadros if c]
print(f"Listo: {a.salida} · {len(cuadros)} fotogramas · sin detección: {len(cuadros) - len(validos)}")
for nombre in ("espalda", "rodillaI", "rodillaD"):
    valores = [v[nombre] for v in validos]
    print(f"  {nombre}: mínimo {min(valores)}°, máximo {max(valores)}°")
