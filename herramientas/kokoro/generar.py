# Genera los MP3 con Kokoro. Uso: python generar.py textos.json carpeta_audio
# Solo crea los que faltan, borra los que ya no se usan y escribe lista.js.
import json, os, re, sys, time, numpy as np, lameenc
from kokoro_onnx import Kokoro
AQUI = os.path.dirname(os.path.abspath(__file__))
VOZ = {'a': ('af_heart', 'en-us'), 'b': ('am_michael', 'en-us'), 'e': ('ef_dora', 'es')}
LENTO = 0.75
items = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
k = Kokoro(os.path.join(AQUI, 'kokoro-v1.0.onnx'), os.path.join(AQUI, 'voices-v1.0.bin'))
def mp3(path, s, sr):
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    s = np.concatenate([np.zeros(int(sr * 0.05)), s, np.zeros(int(sr * 0.08))])
    open(path, 'wb').write(e.encode((np.clip(s, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush())
want = []
for x in items:
    want.append((x['h'], x['t'], x['v'], 1.0))
    if x.get('slow'): want.append((x['h'].replace('-', 's-', 1), x['t'], x['v'], LENTO))
t0 = time.time(); hechos = 0
for i, (name, text, v, speed) in enumerate(want):
    f = os.path.join(out, name + '.mp3')
    if os.path.exists(f): continue
    voice, lang = VOZ[v]
    try:
        s, sr = k.create(re.sub(r'[^\w\s\'".,!?;:¿¡()-]', '', text).strip(), voice=voice, speed=speed, lang=lang); mp3(f, s, sr); hechos += 1
    except Exception as e: print('ERROR', name, text, e, flush=True)
    if hechos and hechos % 50 == 0: print(f'{i + 1}/{len(want)} · {time.time() - t0:.0f}s', flush=True)
names = {n for n, *_ in want}
for f in os.listdir(out):
    if f.endswith('.mp3') and f[:-4] not in names: os.remove(os.path.join(out, f))
have = sorted(n for n in names if os.path.exists(os.path.join(out, n + '.mp3')))
open(os.path.join(out, 'lista.js'), 'w', encoding='utf-8').write('// Generado por herramientas: audios disponibles.\nexport default new Set(' + json.dumps(have) + ');\n')
print('listo', hechos, 'nuevos,', len(have), 'en total')
