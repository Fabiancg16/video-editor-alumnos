# Video Editor — herramientas de instalación

Paquete con las herramientas para editar video:

- **Remotion**: crea y exporta videos con código (React).
- **Kit de motion graphics**: subtítulos animados, títulos, rótulos, cifras, cierre, transición y barra de progreso.
- **faster-whisper**: transcribe el audio con tiempos por palabra.
- **DeepFilterNet y noisereduce**: limpian el ruido de la voz.
- **MediaPipe** (Google): detecta la postura para marcar líneas y ángulos sobre ejercicios.
- **ffmpeg**: viene incluido en Remotion, se usa con `npx remotion ffmpeg`.

## Instalar sin usar la terminal

Necesitas un computador Mac (con chip Apple, M1 o posterior) o Windows 10/11 de 64 bits, la aplicación de escritorio de Claude con un plan de pago y unos 8 GB libres.

1. Abre la aplicación de escritorio de Claude y entra en la pestaña **Code** (pide un plan Pro, Max o Team).
2. Debajo de la caja de texto elige **Local** y abre tu carpeta **Documentos**. Luego copia y pega este mensaje:

```text
Instala el editor de video de https://github.com/Fabiancg16/video-editor-alumnos en mi computador. Sigue las instrucciones de la sección "Para Claude" del README.
```

3. Acepta los permisos que Claude te pida y espera a que diga que terminó. La primera vez descarga varios GB.
4. Para editar: en la pestaña Code elige **Local** y abre la carpeta `video-editor` (Mac: dentro de Documentos; Windows: dentro de tu carpeta de usuario), pon tu video en la carpeta `public` y pide lo que quieres. Por ejemplo: «Edita mi video con subtítulos».

## Para Claude: cómo instalar

La persona no usa la terminal: ejecuta tú todos los pasos.

1. La carpeta de destino es `~/Documents/video-editor` en Mac y `$HOME\video-editor` en Windows (fuera de OneDrive). Si ya existe, no la sobrescribas: pregúntale.
2. Descarga el paquete (no hace falta `git` ni una cuenta de GitHub).

Mac o Linux:

```bash
mkdir -p ~/Documents/video-editor && curl -fsSL https://github.com/Fabiancg16/video-editor-alumnos/archive/refs/heads/main.tar.gz | tar -xz -C ~/Documents/video-editor --strip-components=1
```

Windows (PowerShell):

```powershell
$d = "$HOME\video-editor"; New-Item -ItemType Directory -Force $d | Out-Null; curl.exe -fsSL -o "$d\paquete.tar.gz" https://github.com/Fabiancg16/video-editor-alumnos/archive/refs/heads/main.tar.gz; tar.exe -xzf "$d\paquete.tar.gz" -C $d --strip-components=1; Remove-Item "$d\paquete.tar.gz"
```

3. Lee `CLAUDE.md` en esa carpeta y sigue su sección de instalación. El instalador es `setup.sh` (Mac y Linux) o `setup.ps1` (Windows): descarga Node.js, Python, las librerías y los modelos desde sus fuentes oficiales, sin permisos de administrador.

## Licencia de Remotion

Remotion es gratis para personas y equipos de hasta 3 personas. Las empresas más grandes necesitan licencia: https://remotion.dev/license

## Uso (comandos que ejecuta Claude)

Abrir Remotion Studio:

```bash
npm start
```

Exportar un video:

```bash
npm run render -- src/index.jsx Nuevo out/video.mp4
```

Transcribir un video:

```bash
npx remotion ffmpeg -i mi-video.mp4 -ar 16000 -ac 1 audio16k.wav
./venv/bin/python transcribe.py audio16k.wav
```

Limpiar el ruido de un audio:

```bash
./venv/bin/deepFilter audio.wav -o limpio/
```

Mejorar una voz (limpieza, claridad y nivel):

```bash
npx remotion ffmpeg -i mi-video.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s16le voz48.wav
```

```bash
./venv/bin/python limpiar_voz.py voz48.wav voz-limpia.wav
```

Marcar las líneas de un ejercicio (primero pasa el video a 30 fps):

```bash
npx remotion ffmpeg -i mi-ejercicio.mov -vf scale=1080:-2 -r 30 -c:v libx264 public/ejercicio.mp4
```

```bash
./venv-pose/bin/python pose.py public/ejercicio.mp4 --salida src/pose-ejercicio.json
```

Las líneas se dibujan con el componente `src/LineasPose.jsx`. Los ángulos se miden en 2D: son una referencia visual, no una medición clínica.

Los videos, audios e imágenes van en `public/`. Ese contenido no se sube al repositorio.
