import argparse
import json
import sys
from faster_whisper import WhisperModel

p = argparse.ArgumentParser(description="Transcribe un audio con marcas de tiempo por palabra")
p.add_argument("audio", help="audio .wav a 16 kHz mono")
p.add_argument("--modelo", default="medium", help="small, medium o large-v3-turbo")
p.add_argument("--idioma", default="es")
p.add_argument("--salida", default="transcript.json")
a = p.parse_args()
sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # consola de Windows

m = WhisperModel(a.modelo, device="cpu", compute_type="int8")
segs, _ = m.transcribe(a.audio, language=a.idioma, word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
out = []
for s in segs:
    out.append({"start": s.start, "end": s.end, "text": s.text,
                "words": [{"w": w.word, "s": round(w.start, 2), "e": round(w.end, 2)} for w in s.words]})
    print(f"[{s.start:7.1f}-{s.end:7.1f}] {s.text}", flush=True)
json.dump(out, open(a.salida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("Listo:", a.salida)
