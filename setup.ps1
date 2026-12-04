# Instalador para Windows 10 u 11 de 64 bits. Lo puede ejecutar Claude por ti.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File setup.ps1
# No pide permisos de administrador: si falta Node.js o Python, se descargan en .herramientas\
# (Este archivo va sin tildes a proposito: Windows PowerShell 5.1 las lee mal.)
$ErrorActionPreference = 'Continue'
$PSDefaultParameterValues['*:ErrorAction'] = 'Stop'
Set-Location $PSScriptRoot
$H = Join-Path $PSScriptRoot '.herramientas'
New-Item -ItemType Directory -Force $H | Out-Null
$curl = "$env:SystemRoot\System32\curl.exe"
$tar = "$env:SystemRoot\System32\tar.exe"
$env:PYTHONUTF8 = '1'

function Verificar($paso) { if ($LASTEXITCODE -ne 0) { throw "Fallo en: $paso" } }

function Bajar($url, $destino) {
  & $curl -fL --retry 3 -o $destino $url
  Verificar "descarga de $url"
}

function Comprobar($archivo, $suma) {
  if ((Get-FileHash $archivo -Algorithm SHA256).Hash -ne $suma) { throw "La descarga llego incompleta o alterada: $archivo" }
}

function NodeSirve {
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { return $false }
  if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { return $false }
  return [int](node -p "process.versions.node.split('.')[0]") -ge 20
}

Write-Output '1/5 Node.js...'
if (Test-Path "$H\node\node.exe") { $env:PATH = "$H\node;$env:PATH" }
if (-not (NodeSirve)) {
  $base = 'https://nodejs.org/dist/latest-v24.x'
  $linea = (& $curl -fsSL "$base/SHASUMS256.txt") | Where-Object { $_ -match 'node-v[\d.]+-win-x64\.zip$' } | Select-Object -First 1
  Verificar 'lista de versiones de Node.js'
  $suma, $archivo = $linea -split '\s+'
  Bajar "$base/$archivo" "$H\$archivo"
  Comprobar "$H\$archivo" $suma
  New-Item -ItemType Directory -Force "$H\node" | Out-Null
  & $tar -xf "$H\$archivo" -C "$H\node" --strip-components=1
  Verificar 'descomprimir Node.js'
  Remove-Item "$H\$archivo"
  $env:PATH = "$H\node;$env:PATH"
}

Write-Output '2/5 Instalando Remotion...'
& npm.cmd install
Verificar 'npm install'
& npx.cmd remotion browser ensure
Verificar 'navegador de Remotion'

Write-Output '3/5 Python y herramientas de audio y transcripcion...'
if (-not (Test-Path "$H\uv\uv.exe")) {
  $base = 'https://github.com/astral-sh/uv/releases/latest/download'
  $archivo = 'uv-x86_64-pc-windows-msvc.zip'
  Bajar "$base/$archivo" "$H\$archivo"
  Bajar "$base/$archivo.sha256" "$H\$archivo.sha256"
  Comprobar "$H\$archivo" ((Get-Content "$H\$archivo.sha256" -Raw) -split '\s+')[0]
  New-Item -ItemType Directory -Force "$H\uv" | Out-Null
  & $tar -xf "$H\$archivo" -C "$H\uv"
  Verificar 'descomprimir uv'
  Remove-Item "$H\$archivo", "$H\$archivo.sha256"
}
$uv = "$H\uv\uv.exe"
$env:UV_PYTHON_INSTALL_DIR = "$H\python"
$env:UV_CACHE_DIR = "$H\cache"
$py = "$PSScriptRoot\venv\Scripts\python.exe"
$pyPose = "$PSScriptRoot\venv-pose\Scripts\python.exe"

if (-not (Test-Path $py)) {
  & $uv venv --python 3.9 --python-preference only-managed venv
  Verificar 'crear venv'
}
& $uv pip install --python $py -r requirements.txt
Verificar 'librerias de audio y transcripcion'

Write-Output '4/5 MediaPipe (lineas sobre ejercicios) y su modelo...'
if (-not (Test-Path $pyPose)) {
  & $uv venv --python 3.9 --python-preference only-managed venv-pose
  Verificar 'crear venv-pose'
}
& $uv pip install --python $pyPose -r requirements-pose.txt
Verificar 'librerias de postura'
New-Item -ItemType Directory -Force modelos | Out-Null
if (-not (Test-Path 'modelos\pose_landmarker_heavy.task')) {
  Bajar 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task' 'modelos\pose.tmp'
  Move-Item 'modelos\pose.tmp' 'modelos\pose_landmarker_heavy.task'
}
if (Test-Path "$H\cache") { Remove-Item -Recurse -Force "$H\cache" }

Write-Output '5/5 Modelo de transcripcion (medium, ~1,5 GB) y comprobacion...'
& $py -c "from faster_whisper import WhisperModel; WhisperModel('medium', device='cpu', compute_type='int8')"
Verificar 'modelo de transcripcion'
& $py -c "from df.enhance import init_df; init_df(log_level='none')"
Verificar 'limpieza de voz (si es un error de DLL, falta Microsoft Visual C++ Redistributable)'
& $pyPose -c "import mediapipe, cv2"
Verificar 'MediaPipe'
& npx.cmd remotion ffmpeg -version | Out-Null
Verificar 'ffmpeg'

Write-Output 'Listo. Todo quedo instalado.'
