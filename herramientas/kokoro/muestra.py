import time, numpy as np, lameenc
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
print([v for v in k.get_voices() if v[:2] in ('af','am','bf','bm')])
def mp3(path, samples, sr):
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16).tobytes()
    open(path, 'wb').write(e.encode(pcm) + e.flush())
text = "Hello! Nice to meet you. Are you ready to learn? My name is Ana, and I am a teacher."
for v in ['af_heart', 'af_bella', 'af_nicole', 'am_michael', 'am_fenrir', 'am_puck']:
    t = time.time(); s, sr = k.create(text, voice=v, speed=1.0, lang="en-us")
    mp3(f"muestras/{v}.mp3", s, sr); print(v, round(time.time()-t, 2), 's', sr)
