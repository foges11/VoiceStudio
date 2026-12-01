"""CHANNEL VOICE (creator pick, Dec 1 2026): Chatterbox (Resemble AI, MIT license = free for monetized videos),
default voice, exaggeration 0.7, cfg_weight 0.4, each sentence generated separately with 0.28 s gaps and 0.25 s more
between paragraphs. No pitch or speed changes: the creator found deeper/slower "sounds more AI".
Setup (CPU, ~5 min per Short, ~1 h per long-form):
  uv venv --python 3.11 venv && uv pip install --python venv/bin/python chatterbox-tts "setuptools<81"
  (download.pytorch.org is blocked here; the PyPI torch wheel works on CPU)
Usage: HF_HUB_DISABLE_XET=1 /opt/cfm/cb/bin/python voice_chatterbox.py script.txt out.wav 0.7 0.4
The voicestudio environment setup script installs it at /opt/cfm/cb and Whisper at /opt/cfm/wh in every new session.
After: clean (highpass 70, compressor, loudnorm -16), transcribe with two Whisper models, and cut stray sounds
(it sometimes adds an "mmm"/breath after short lines; find it in the transcript and cut at the silences around it)."""
import sys, re, time, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(8)
m = ChatterboxTTS.from_pretrained(device="cpu")
text = open(sys.argv[1]).read().strip()
ex, cfg = float(sys.argv[3]), float(sys.argv[4])
parts = []
t0 = time.time()
for para in re.split(r"\n\s*\n", text):
    for s in re.split(r"(?<=[.?!])\s+", " ".join(para.split())):
        if not s: continue
        w = m.generate(s, exaggeration=ex, cfg_weight=cfg)
        parts.append(w); parts.append(torch.zeros(1, int(0.28 * m.sr)))
    parts.append(torch.zeros(1, int(0.25 * m.sr)))
ta.save(sys.argv[2], torch.cat(parts, dim=1), m.sr)
print("secs to make", round(time.time() - t0), "sr", m.sr)
