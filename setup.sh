#!/usr/bin/env bash
# Instala todo lo necesario para editar video. Lo puede ejecutar Claude por ti.
# No pide contraseña ni permisos de administrador: si falta Node.js o Python,
# se descargan dentro de esta carpeta, en .herramientas/
set -euo pipefail
cd "$(dirname "$0")"
H="$PWD/.herramientas"
mkdir -p "$H"

SISTEMA="$(uname -s)-$(uname -m)"
# En un Mac con chip Apple abierto en modo Rosetta, uname dice x86_64
[ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = "1" ] && SISTEMA=Darwin-arm64
case "$SISTEMA" in
  Darwin-arm64)  NODE_PLAT=darwin-arm64; UV_PLAT=aarch64-apple-darwin ;;
  Darwin-x86_64) echo "Este editor necesita un Mac con chip Apple (M1 o posterior). Los Mac con Intel no son compatibles."; exit 1 ;;
  Linux-x86_64)  NODE_PLAT=linux-x64;    UV_PLAT=x86_64-unknown-linux-gnu ;;
  Linux-aarch64) NODE_PLAT=linux-arm64;  UV_PLAT=aarch64-unknown-linux-gnu ;;
  *) echo "Este instalador es para Mac o Linux. En Windows todavía no funciona."; exit 1 ;;
esac

node_sirve() {
  command -v node >/dev/null && command -v npm >/dev/null &&
    [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ]
}

echo "1/5 Node.js..."
[ -x "$H/node/bin/node" ] && export PATH="$H/node/bin:$PATH"
if ! node_sirve; then
  BASE=https://nodejs.org/dist/latest-v24.x
  SUMA=$(curl -fsSL "$BASE/SHASUMS256.txt" | grep -E "node-v[0-9.]+-$NODE_PLAT\.tar\.gz$")
  ARCHIVO=${SUMA##* }
  curl -fL --retry 3 -o "$H/$ARCHIVO" "$BASE/$ARCHIVO"
  (cd "$H" && echo "$SUMA" | shasum -a 256 -c -)
  rm -rf "$H/node" && mkdir -p "$H/node"
  tar -xzf "$H/$ARCHIVO" -C "$H/node" --strip-components=1
  rm "$H/$ARCHIVO"
  export PATH="$H/node/bin:$PATH"
fi

echo "2/5 Instalando Remotion..."
npm install
npx remotion browser ensure

echo "3/5 Python y herramientas de audio y transcripción..."
if [ ! -x "$H/uv/uv" ]; then
  BASE=https://github.com/astral-sh/uv/releases/latest/download
  ARCHIVO="uv-$UV_PLAT.tar.gz"
  curl -fL --retry 3 -o "$H/$ARCHIVO" "$BASE/$ARCHIVO"
  curl -fsSL -o "$H/$ARCHIVO.sha256" "$BASE/$ARCHIVO.sha256"
  (cd "$H" && shasum -a 256 -c "$ARCHIVO.sha256")
  mkdir -p "$H/uv"
  tar -xzf "$H/$ARCHIVO" -C "$H/uv" --strip-components=1
  rm "$H/$ARCHIVO" "$H/$ARCHIVO.sha256"
fi
UV="$H/uv/uv"
export UV_PYTHON_INSTALL_DIR="$H/python" UV_CACHE_DIR="$H/cache"

[ -x venv/bin/python ] || "$UV" venv --python 3.9 --python-preference only-managed venv
"$UV" pip install --python venv/bin/python -r requirements.txt

echo "4/5 MediaPipe (líneas sobre ejercicios) y su modelo..."
[ -x venv-pose/bin/python ] || "$UV" venv --python 3.9 --python-preference only-managed venv-pose
"$UV" pip install --python venv-pose/bin/python -r requirements-pose.txt
mkdir -p modelos
[ -f modelos/pose_landmarker_heavy.task ] || {
  curl -fL --retry 3 -o modelos/pose.tmp https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task
  mv modelos/pose.tmp modelos/pose_landmarker_heavy.task
}
rm -rf "$H/cache"

echo "5/5 Modelo de transcripción (medium, ~1,5 GB) y comprobación..."
./venv/bin/python -c "from faster_whisper import WhisperModel; WhisperModel('medium', device='cpu', compute_type='int8')"
./venv/bin/python -c "from df.enhance import init_df; init_df(log_level='none')"
./venv-pose/bin/python -c "import mediapipe, cv2"
npx remotion ffmpeg -version >/dev/null

echo "Listo. Todo quedó instalado."
