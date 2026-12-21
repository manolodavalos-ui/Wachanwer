# Audios grabados (Wachanwer y Wachanwer Kids)

Las frases se graban con **Kokoro** (voz neuronal libre, licencia Apache 2.0, uso comercial permitido)
y se guardan como MP3 en `app/audio/`. La app usa la voz del equipo solo para lo que no tenga grabación.

## Instalar Kokoro (una sola vez)
```
cd herramientas/kokoro
python -m venv venv
venv\Scripts\python -m pip install kokoro-onnx soundfile lameenc
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

## Generar después de cambiar contenido
- Wachanwer: `npm run audios` (en la carpeta principal)
- Kids: `npm run audios` (en WachanwerKids)

Solo crea los audios nuevos y borra los que ya no se usan. Voces en `kokoro/generar.py`:
af_heart (principal), am_michael (segunda voz de diálogos), ef_dora (instrucciones en español de Kids).
Si cambias de voz, borra los MP3 de esa voz y sube el número de AUDIO en sw.js.
