"""Isolated local synthesis worker for one short UTF-8 segment."""
import ctypes as c
import io
import os
from pathlib import Path
import sys
import wave

sys.path.insert(0, str(Path(__file__).parent / 'vendor'))
import espeakng_loader as loader

engine = c.CDLL(loader.get_library_path())
rate = engine.espeak_Initialize(2, 0, os.fsencode(loader.get_data_path()), 0x8000)
if rate <= 0 or engine.espeak_SetVoiceByName(sys.argv[1].encode()) != 0:
    sys.exit(1)
pcm = bytearray()

@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def collect(samples, count, events):
    if samples and count > 0:
        pcm.extend(c.string_at(samples, count * 2))
    return 0

engine.espeak_SetSynthCallback(collect)
text = sys.stdin.buffer.read()
if engine.espeak_Synth(text, c.c_size_t(len(text)+1), 0, 1, 0, 1, None, None) or not pcm:
    sys.exit(1)
output = io.BytesIO()
with wave.open(output, 'wb') as stream:
    stream.setparams((1, 2, rate, 0, 'NONE', 'NONE'))
    stream.writeframes(pcm)
sys.stdout.buffer.write(output.getvalue())
