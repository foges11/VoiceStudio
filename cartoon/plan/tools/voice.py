"""Channel voice (chosen by the creator Dec 1 2026): Kokoro am_michael, smooth narrator, speed 1.12.
Kokoro-82M is Apache-2.0 (commercial use OK). Usage: python voice.py script.txt out.wav
Needs kokoro-onnx plus kokoro-v1.0.onnx / voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases) in $KOKORO_DIR.
Then clean like every voice: highpass 70, compressor, loudnorm -16 LUFS. Always transcribe the result and fix misreads."""
import os, re, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

VOICE, SPEED = "am_michael", 1.12  # the creator found faster/other voices "rushed"
# spellings the model mispronounces -> phonetic spellings that transcribe back correctly
FIX = {r"\bElon\b": "Eelon"}

def say(text: str, out: str, d: str = os.environ.get("KOKORO_DIR", ".")):
    for a, b in FIX.items():
        text = re.sub(a, b, text)
    k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    audio, sr = k.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    w = wave.open(out, "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()

if __name__ == "__main__":
    say(open(sys.argv[1]).read(), sys.argv[2])
