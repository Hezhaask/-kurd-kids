"""Draws the sound effects of src/lib/sound.ts into small MP3 files (src/sfx) for iPads. Needs numpy and ffmpeg."""
import re, subprocess, wave
import numpy as np
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; RATE = 44100
NOTES = {
    'tap': [(520, 0, .12, 'sine', .1)], 'move': [(210, 0, .12, 'triangle', .25, 140)],
    'capture': [(300, 0, .1, 'square', .06, 120), (150, .05, .14, 'triangle', .25)],
    'good': [(587, 0, .12), (880, .1, .2)], 'bad': [(230, 0, .22, 'sine', .14, 160)], 'star': [(1175, 0, .3, 'sine', .14)],
    'coin': [(988, 0, .08, 'square', .04), (1319, .08, .25, 'square', .04)],
    'mascot': [(720, t, .09, 'square', .035, 430) for t in (0, .13, .3, .4)],
    'win': [(f, i * .12, .28) for i, f in enumerate((587, 698, 784, 880, 1175))],
}
def draw(notes):
    # Quiet time after the sound: very short files can end before an iPad has begun to play them.
    out = np.zeros(int((max(n[1] + n[2] for n in notes) + .25) * RATE))
    for f, at, ln, kind, vol, to in ((*n, *('triangle', .16, None)[len(n) - 3:]) for n in notes):
        t = np.arange(int(ln * RATE)) / RATE; to = to or f
        p = 2 * np.pi * np.cumsum(f * (to / f) ** (t / ln)) / RATE; s = np.sin(p)
        w = np.sign(s) if kind == 'square' else 2 / np.pi * np.arcsin(s) if kind == 'triangle' else s
        env = np.where(t < .008, t / .008, (.001) ** ((t - .008) / (ln - .008)))
        i = int(at * RATE); out[i:i + len(t)] += w * env * vol
    return out / np.abs(out).max() * .6
def save(name, x):
    with wave.open('/tmp/x.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/x.wav', '-c:a', 'libmp3lame', '-b:a', '96k', str(ROOT / f'src/sfx/{name}.mp3')], check=True)
for k, v in NOTES.items(): save(k, draw(v))
save('quiet', np.random.default_rng(1).normal(size=RATE * 3) * 1e-4)  # not heard; keeps the sound of an iPad awake
