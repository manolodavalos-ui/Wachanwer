// Voz: leer en inglés, reconocer lo que dices y grabarte.
import { S } from './core.js';
import LISTA from '../audio/lista.js';
import { audioHash } from './audiokey.js';

const synth = window.speechSynthesis;
let voices = [];
const listeners = new Set();
function refresh() {
  if (!synth) return;
  voices = synth.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  const score = (v) => (/^en[-_]us/i.test(v.lang) ? 10 : 0) + (/natural|neural|premium|enhanced/i.test(v.name) ? 6 : 0) + (/google|samantha|aria|jenny|guy|ava/i.test(v.name) ? 3 : 0);
  voices.sort((a, b) => score(b) - score(a));
  listeners.forEach((f) => f());
}
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }
export const englishVoices = () => voices;
export const onVoices = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const hasVoice = () => !!synth && voices.length > 0;

let run = 0;
export function stopAll() { run++; stopClip(); synth?.cancel(); stopListening(); stopRecording(true); }
// Chrome en Android a veces se queda callado: se guarda la frase (para que no se pierda),
// se espera un momento tras cancelar, se reintenta con la voz estándar y se avisa si falla.
let current = null, lastReport = 0;
function report(code) {
  if (Date.now() - lastReport < 15000) return;
  lastReport = Date.now();
  window.dispatchEvent(new CustomEvent('voz-error', { detail: code }));
}
function utter(text, voice, lang, rate, pitch, me, done) {
  if (!synth) { report('unsupported'); return done(false); }
  const busy = synth.speaking || synth.pending;
  if (busy) synth.cancel();
  let over = false, started = false, retried = false, watch = 0;
  const end = (ok = me === run) => { if (!over) { over = true; clearTimeout(timer); clearTimeout(watch); done(ok); } };
  // Algunos navegadores no avisan al terminar: se pone un límite.
  let timer = 0;
  const go = (withVoice) => {
    if (me !== run || over) return end();
    clearTimeout(timer); timer = setTimeout(end, 4000 + (text.length * 140) / rate);
    try { synth.resume(); } catch { /* sin pausa */ }
    const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'"));
    if (withVoice && voice) { u.voice = voice; u.lang = voice.lang.replace('_', '-'); } else u.lang = (voice?.lang || lang).replace('_', '-');
    u.rate = rate; u.pitch = pitch;
    current = u;
    u.onstart = () => { started = true; };
    u.onend = () => end();
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled' || me !== run) return end();
      if (!retried) { retried = true; return setTimeout(() => go(false), 60); }
      report(e.error || 'error'); end(false);
    };
    synth.speak(u);
    clearTimeout(watch);
    watch = setTimeout(() => {
      if (started || over || me !== run || synth.speaking) return;
      if (!retried) { retried = true; synth.cancel(); setTimeout(() => go(false), 60); } else { report('silent'); end(false); }
    }, 2500);
  };
  if (busy) setTimeout(() => go(true), 120); else go(true);
}
// role: 0 voz principal, 1 segunda voz (diálogos)
export function speak(text, { rate = S.settings.rate, role = 0 } = {}) {
  const me = ++run;
  const main = voices.find((v) => v.voiceURI === S.settings.voice) || voices[0];
  const second = voices.find((v) => v !== main && v.lang === main?.lang) || main;
  const v = role ? second : main;
  const clips = findClips(text, role ? ['b', 'a'] : ['a'], rate);
  return (async () => {
    if (clips) { const r = await playClips(clips, me); if (r !== null || me !== run) return !!r; }
    return new Promise((done) => utter(text, v, 'en-US', rate, role && second === main ? 0.75 : 1, me, done));
  })();
}

/* ---------- audios grabados ----------
   Las frases de la app vienen grabadas en audio/ (generadas con Kokoro). Si una frase no tiene
   grabación, o el audio falla, se usa la voz del equipo. */
export const AUDIO_CACHE = 'wachanwer-voz-1';
const player = new Audio();
let blobUrl = '';
const clipName = (text, v, slow) => { const n = `${v}${slow ? 's' : ''}-${audioHash(text)}`; return LISTA.has(n) ? n : ''; };
// Busca la grabación: lenta si se pide despacio, si no la normal. Devuelve [archivo, velocidad de reproducción].
function findClip(text, voices, rate) {
  for (const v of voices) {
    const slow = rate < 0.8 && clipName(text, v, true);
    if (slow) return [slow, rate / 0.75];
    const n = clipName(text, v, false);
    if (n) return [n, rate];
  }
  return null;
}
// Si la frase completa no está grabada pero sí cada oración (por ejemplo “windy. It is very windy.”), se arman en orden.
function findClips(text, voices, rate) {
  const whole = findClip(text, voices, rate);
  if (whole) return [whole];
  const parts = text.split(/(?<=[.!?])\s+/).filter((t) => /[a-z]/i.test(t));
  if (parts.length < 2) return null;
  const clips = parts.map((t) => findClip(t, voices, rate));
  return clips.every(Boolean) ? clips : null;
}
// Reproduce las grabaciones en orden: true si sonaron, false si se interrumpió, null si alguna falló.
async function playClips(clips, me) {
  for (const c of clips) { const r = await playClip(c, me); if (r !== true) return r; }
  return true;
}
function stopClip() { player.onended = player.onerror = null; player.pause(); }
// Reproduce la grabación. Resuelve true si sonó, false si se interrumpió y null si falló (para usar la voz del equipo).
function playClip([name, rate], me) {
  stopClip();
  return new Promise(async (done) => {
    let over = false;
    const end = (r) => { if (!over) { over = true; stopClip(); done(r); } };
    try {
      const res = await fetch(`audio/${name}.mp3`);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      if (me !== run) return end(false);
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      player.src = blobUrl;
      player.preservesPitch = true;
      player.playbackRate = Math.min(2, Math.max(0.5, rate));
      player.onended = () => end(me === run);
      player.onerror = () => end(null);
      await player.play();
    } catch (e) { end(e?.name === 'NotAllowedError' ? false : null); }
  });
}
// Descarga en segundo plano las grabaciones que falten, para usarlas sin internet.
export async function preloadAudio() {
  if (!('caches' in window) || !navigator.onLine || navigator.connection?.saveData) return;
  const c = await caches.open(AUDIO_CACHE);
  const missing = [];
  for (const n of LISTA) if (!(await c.match(`audio/${n}.mp3`))) missing.push(n);
  const worker = async () => { while (missing.length && navigator.onLine) { const n = missing.shift(); try { await fetch(`audio/${n}.mp3`); } catch { /* se intenta otro día */ } } };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

/* ---------- reconocimiento ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isIOS = iOS;
export const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const canRecognize = () => !!SR && !(iOS && standalone());
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
let rec = null;
export function stopListening() { if (rec) { const r = rec; rec = null; try { r.abort(); } catch { /* ya terminó */ } } }
// Devuelve las posibles transcripciones; lanza un Error con código si falla.
export function listen() {
  stopListening(); run++; stopClip(); synth?.cancel();
  return new Promise((ok, fail) => {
    const r = new SR(); rec = r;
    r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
    let got = false;
    const timer = setTimeout(() => { try { r.stop(); } catch { /* ya terminó */ } }, 12000);
    r.onresult = (e) => { got = true; ok([...e.results[0]].map((a) => a.transcript)); };
    r.onerror = (e) => { got = true; fail(new Error(e.error)); };
    r.onend = () => { clearTimeout(timer); if (rec === r) rec = null; if (!got) fail(new Error('no-speech')); };
    try { r.start(); } catch { clearTimeout(timer); fail(new Error('start')); }
  });
}
export const listenError = (code) => ({
  'no-speech': 'No te escuché. Acércate al micrófono e intenta otra vez.',
  'audio-capture': 'No encontré un micrófono en este equipo.',
  'not-allowed': 'El micrófono está bloqueado. Permítelo en la configuración del navegador.',
  'service-not-allowed': 'Este navegador no permite reconocer voz. Usa “Grabarme y comparar”.',
  network: 'El reconocimiento de voz necesita internet. Sin conexión, usa “Grabarme y comparar”.',
}[code] || 'No pude reconocer tu voz. Intenta otra vez o usa “Grabarme y comparar”.');

/* ---------- grabación ---------- */
let media = null;
export async function startRecording() {
  stopRecording(true); run++; stopClip(); synth?.cancel();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mr = new MediaRecorder(stream); const chunks = [];
  const m = { mr, stream, drop: false };
  m.done = new Promise((ok) => {
    mr.ondataavailable = (e) => chunks.push(e.data);
    mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); ok(m.drop ? null : URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }))); };
  });
  media = m; mr.start();
}
export function stopRecording(drop = false) {
  const m = media; media = null;
  if (!m) return Promise.resolve(null);
  m.drop = drop; if (m.mr.state !== 'inactive') m.mr.stop();
  return m.done;
}
