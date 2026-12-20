// Voz: leer en inglés, reconocer lo que dices y grabarte.
import { S } from './core.js';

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
export function stopAll() { run++; synth?.cancel(); stopListening(); stopRecording(true); }
// role: 0 voz principal, 1 segunda voz (diálogos)
export function speak(text, { rate = S.settings.rate, role = 0 } = {}) {
  if (!synth) return Promise.resolve(false);
  const me = ++run;
  synth.cancel();
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'"));
    const main = voices.find((v) => v.voiceURI === S.settings.voice) || voices[0];
    const second = voices.find((v) => v !== main && v.lang === main?.lang) || main;
    const v = role ? second : main;
    if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); } else u.lang = 'en-US';
    u.rate = rate;
    if (role && second === main) u.pitch = 0.75;
    let over = false;
    const end = () => { if (!over) { over = true; clearTimeout(timer); done(me === run); } };
    // Algunos navegadores no avisan al terminar: se pone un límite.
    const timer = setTimeout(end, 3500 + (text.length * 130) / rate);
    u.onend = end; u.onerror = end;
    synth.speak(u);
  });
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
  stopListening(); run++; synth?.cancel();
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
  stopRecording(true); run++; synth?.cancel();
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
