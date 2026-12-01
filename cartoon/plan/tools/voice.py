"""Channel voice (creator pick, Dec 1 2026): Kokoro am_michael, Apache-2.0.
v2 (creator: "sounds like it's all one phrase"): every sentence is generated on its own, so each one gets its own
natural intonation and ending, then the pieces are joined with real pauses. Pauses follow punctuation and paragraph
breaks, and the script can force one with [pause 0.8]. Small speed changes per line keep it from sounding flat.
Usage: python voice.py script.txt out.wav   (needs kokoro-onnx + model files in $KOKORO_DIR)
Then clean like every voice (highpass 70, compressor, loudnorm -16) and transcribe it before use."""
import os, re, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

VOICE = "am_michael"
BASE_SPEED = 1.1  # natural pace; the real pauses between sentences carry the rhythm
FIX = {r"\bElon\b": "Eelon"}  # spellings the model mispronounces
PAUSE_AFTER = {".": 0.3, "?": 0.38, "!": 0.36, ",": 0.0}  # commas stay inside a sentence (the model handles them)
PARAGRAPH = 0.52

def pieces(text: str):
    """Yield (sentence, pause_after_seconds)."""
    for para in re.split(r"\n\s*\n", text.strip()):
        para = " ".join(para.split())
        # split into sentences, keeping forced pauses as their own tokens
        toks = re.split(r"(\[pause [0-9.]+\])|(?<=[.?!])\s+", para)
        toks = [x for x in toks if x and x.strip()]
        for i, tk in enumerate(toks):
            m = re.fullmatch(r"\[pause ([0-9.]+)\]", tk.strip())
            if m:
                yield None, float(m.group(1))
                continue
            last = i == len(toks) - 1
            yield tk.strip(), PARAGRAPH if last else PAUSE_AFTER.get(tk.strip()[-1], 0.35)

def speed_for(s: str) -> float:
    # short punchy lines ("Gone.") land a touch slower; long lines a touch faster, like a person reading
    w = len(s.split())
    return BASE_SPEED * (0.94 if w <= 2 else 1.04 if w >= 12 else 1.0)

def say(text: str, out: str, d: str = os.environ.get("KOKORO_DIR", ".")):
    k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    chunks, sr = [], 24000
    for s, pause in pieces(text):
        if s:
            for a, b in FIX.items():
                s = re.sub(a, b, s)
            a, sr = k.create(s, voice=VOICE, speed=speed_for(s), lang="en-us")
            # trim the model's own leading/trailing silence so our pause is the real one
            idx = np.where(np.abs(a) > 0.01)[0]
            if len(idx):
                a = a[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]
            chunks.append(a)
        chunks.append(np.zeros(int(pause * sr), np.float32))
    audio = np.concatenate(chunks) if chunks else np.zeros(1, np.float32)
    w = wave.open(out, "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()

if __name__ == "__main__":
    assert list(pieces("A. B?\n\nC [pause 0.9] D."))[:2] == [("A.", 0.3), ("B?", 0.52)]  # self-check of the splitter
    say(open(sys.argv[1]).read(), sys.argv[2])
