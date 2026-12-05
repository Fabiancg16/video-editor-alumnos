# Edición de video

Este proyecto es el entorno para editar video con Remotion. La persona que lo usa te pide los videos y tú los haces: no escribe código ni abre Remotion Studio.

La persona no sabe usar la terminal. Ejecuta tú todos los comandos; no le pidas que escriba ninguno.

## Instalación (la haces tú)

Si no existen `node_modules/`, `venv/`, `venv-pose/` o `modelos/`, instala antes de editar:

1. Avísale que se van a descargar varios GB y que puede tardar bastante, según su internet. Necesita unos 8 GB libres.
2. Ejecuta el instalador en segundo plano (pasa del límite de tiempo normal) y cuéntale cómo va:
   - Mac o Linux: `./setup.sh`
   - Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File setup.ps1`
3. Si falla, lee el error, corrígelo y vuelve a ejecutarlo: lo que ya quedó instalado no se descarga de nuevo.
4. El instalador no pide contraseña. No instales nada con `sudo`.

Si `node` o `npx` no se encuentran, antepón `export PATH="$PWD/.herramientas/node/bin:$PATH"` a los comandos.

Si la carpeta se movió de sitio y Python falla, borra `venv/` y `venv-pose/` y ejecuta el instalador otra vez.

### En Windows

Los comandos de este archivo están escritos para Mac. En Windows cambia:

- `./venv/bin/python` por `.\venv\Scripts\python.exe`
- `./venv-pose/bin/python` por `.\venv-pose\Scripts\python.exe`
- Si `node` o `npx` no se encuentran: `$env:PATH = "$PWD\.herramientas\node;$env:PATH"` (en Git Bash: `export PATH="$PWD/.herramientas/node:$PATH"`). El instalador de Windows todavía no se ha probado en un equipo real: si falla, corrígelo y explica qué cambiaste.
- Un error de DLL al cargar `torch` suele ser que falta «Microsoft Visual C++ Redistributable». Su instalación pide permisos de administrador: avísale a la persona.

## Herramientas instaladas

No las reinstales si ya están.

- **Remotion** (Node): crea y exporta los videos. La entrada del proyecto es `src/index.jsx` y las composiciones se registran en `src/Root.jsx`.
- **ffmpeg**: no hay uno en el sistema. Usa el que trae Remotion: `npx remotion ffmpeg ...`.
- **faster-whisper** (Python, en `venv/`): transcribe con tiempos por palabra. Modelos: `small`, `medium` y `large-v3-turbo`.
- **DeepFilterNet y noisereduce** (Python, en `venv/`): limpian el ruido de la voz.

- **MediaPipe** (Google, en `venv-pose/`): detecta la postura para marcar líneas y ángulos sobre ejercicios. El modelo está en `modelos/`.

Para ejecutar los scripts de Python usa `./venv/bin/python`, menos `pose.py`, que usa `./venv-pose/bin/python`.

## Kit de motion graphics

En `src/kit/` hay animaciones listas. Úsalas antes de programar una nueva, importando desde `./kit` en una composición de `src/`.

| Componente | Para qué | Datos principales |
|---|---|---|
| `Titulo` | Título de entrada | `texto`, `antetitulo`, `posicion` (`centro` o `arriba`) |
| `Rotulo` | Nombre y cargo abajo | `nombre`, `cargo`, `abajo` |
| `Subtitulos` | Subtítulos palabra por palabra | `datos` (el `transcript.json`), `desde`, `palabrasPorFrase`, `abajo` |
| `Cifra` | Número que cuenta | `valor`, `etiqueta`, `prefijo`, `sufijo`, `decimales` |
| `Cierre` | Pantalla final con llamado a la acción | `titulo`, `boton`, `cuenta` |
| `Transicion` | Cortina que tapa un corte | ninguno |
| `BarraProgreso` | Avance del video | `posicion` (`arriba` o `abajo`) |

- Cada pieza va dentro de una `<Sequence>`, que decide cuándo entra y cuándo sale. `BarraProgreso` va fuera.
- `Transicion` dura 20 cuadros y empieza 10 antes del corte.
- `Subtitulos`: `import datos from '../transcript.json'`; `desde` es el mismo `startFrom` del video. Corrige en el JSON las palabras mal transcritas.
- Colores y tipografía: solo en `src/kit/tema.jsx`. Pregunta a la persona los de su marca.
- `Cifra` y `Cierre` usan solo datos que la persona te haya dado: no inventes cifras ni cuentas.
- Para enseñarle las piezas: `npm run render -- src/index.jsx MuestraKit out/muestra-kit.mp4`. El código de ejemplo está en `src/kit/Muestra.jsx`.

## Mejorar la voz

1. `npx remotion ffmpeg -i public/video.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s16le voz48.wav`
2. `./venv/bin/python limpiar_voz.py voz48.wav voz-limpia.wav`

## Líneas sobre un ejercicio

1. Pasar el video a 30 fps: `npx remotion ffmpeg -i mi-ejercicio.mov -vf scale=1080:-2 -r 30 -c:v libx264 public/ejercicio.mp4`
2. `./venv-pose/bin/python pose.py public/ejercicio.mp4 --salida src/pose-ejercicio.json`
3. En la composición, poner `<LineasPose datos={datos} desde={...} />` encima del video (`objectFit: 'cover'`, a pantalla completa). `desde` es el mismo `startFrom` del video.
4. Revisar fotogramas de muestra: si la línea no sigue el cuerpo, decirlo y no usar esos ángulos.
5. Los ángulos son en 2D desde la cámara. No afirmar errores de técnica que la persona no haya indicado, ni presentarlos como medición clínica.

## Flujo habitual

1. Ponerle al video un nombre sin espacios y dejarlo en `public/`.
2. Sacar el audio: `npx remotion ffmpeg -i public/video.mp4 -ar 16000 -ac 1 audio16k.wav`
3. Transcribir: `./venv/bin/python transcribe.py audio16k.wav` (genera `transcript.json` con las palabras y sus tiempos).
4. Si la voz tiene ruido, limpiarla (ver «Mejorar la voz»).
5. Crear o editar la composición en `src/`, registrarla en `src/Root.jsx` y exportar: `npm run render -- src/index.jsx NombreComposicion out/video.mp4`

## Reglas

- Los videos, audios e imágenes van en `public/` y se referencian con `staticFile()`. No se suben al repositorio.
- Muéstrale a la persona un video de muestra y espera su aprobación antes de exportar la versión final.
- No subas a GitHub videos, audios, imágenes, transcripciones ni claves.
- `src/Root.jsx` empieza con una composición vacía (`Nuevo`, 1080x1920 a 30 fps) y la de ejemplo del kit (`MuestraKit`). Crea cada reel como un componente nuevo en `src/` y regístralo ahí.
