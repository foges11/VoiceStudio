"""Word timings for a VO with faster-whisper: python words.py in.wav out.json [model]  -> [[word, start, end], ...]
Run with /opt/cfm/wh/bin/python. QA: run once with small.en and once with base.en and compare the text."""
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "small.en", device="cpu", compute_type="int8")
# decode with ffmpeg (the installed PyAV is incompatible with faster-whisper's decoder)
pcm = subprocess.run(["ffmpeg", "-v", "quiet", "-i", sys.argv[1], "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, _ = m.transcribe(audio, word_timestamps=True, language="en", beam_size=5)
W = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
json.dump(W, open(sys.argv[2], "w"))
print(" ".join(w[0] for w in W))
