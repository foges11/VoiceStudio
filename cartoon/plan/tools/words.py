"""Word timings for a VO with faster-whisper: python words.py in.wav out.json [model]  -> [[word, start, end], ...]
Run with /opt/cfm/wh/bin/python. QA: run once with small.en and once with base.en and compare the text."""
import sys, json
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(sys.argv[1], word_timestamps=True, language="en", beam_size=5)
W = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
json.dump(W, open(sys.argv[2], "w"))
print(" ".join(w[0] for w in W))
