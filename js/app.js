// Navegación, pantallas principales, situaciones, ajustes e instalación.
import * as C from './core.js';
import { SCENARIOS, PRON, PLACEMENT } from '../data/extra.js';
import * as V from './speech.js';
import { startSession, endSession, active, audioBtn, ICON, el, learnWord, reviewCard, grammarScreen, grammarHtml, dialogueScreen, storyScreen, writeScreen, labScreen } from './session.js';

const { UNITS, STEPS, SKILLS, unit, esc, shuffle, sample } = C;
const view = document.getElementById('view');
const $ = (s, r = view) => r.querySelector(s);
const withTag = (section, group, items) => items.map((i) => (i.mark ? i : { ...i, section, group }));

/* ---------- lecciones ---------- */
function stepItems(u, s) {
  const idx = (n) => sample(u.sentences.map((_, i) => i), n);
  const mark = { mark: (st) => { const g = st.groups.step; C.markStep(u.id, s, g?.n ? Math.round(g.ok / g.n * 100) : 100); } };
  const S = {
    vocab: () => [
      ...u.words.flatMap((w, i) => [learnWord(w, i + 1, u.words.length), ...(i % 5 === 4 || i === u.words.length - 1 ? [{ t: 'match', skill: 'vocab', head: 'Une cada palabra con su significado', words: u.words.slice(Math.floor(i / 5) * 5, i + 1) }] : [])]),
      ...shuffle(u.words).slice(0, 9).map((w, i) => C.wordEx(w, ['es', 'hear', 'type'][i % 3]))],
    grammar: () => [grammarScreen(u.grammar), ...u.gex.map((_, i) => C.gramEx(u, i)), ...idx(3).map((i) => C.sentEx(u, i, 'order'))],
    listen: () => [dialogueScreen(u.dialogue), ...u.dialogue.q.map((q) => C.qEx(q, 'listen')), ...idx(4).map((i) => C.sentEx(u, i, 'dict'))],
    speak: () => idx(8).map((i) => C.sentEx(u, i, 'speak')),
    read: () => [storyScreen(u.story), ...u.story.q.map((q) => C.qEx(q, 'read')), writeScreen(u)],
    test: () => C.mixed([u], 15),
  };
  const items = withTag(STEPS.find((x) => x[0] === s)[1], 'step', S[s]());
  if (s === 'test') {
    return [...items, { mark: (st) => {
      const g = st.groups.step, pct = Math.round(g.ok / g.n * 100);
      if (pct >= 80) { C.markStep(u.id, 'test', pct); st.extra = `<p class="pass">Aprobaste el reto de “${esc(u.title)}”.</p>`; }
      else st.extra = `<p class="pass no">Necesitas 80 % para aprobar el reto. Repasa y vuelve a intentarlo.</p>`;
    } }];
  }
  return [...items, mark];
}
let pending = null;
function play(items, opts) { pending = { items, opts }; if (location.hash === '#/sesion') route(); else location.hash = '#/sesion'; }
const playStep = (u, s) => play(stepItems(u, s), { title: u.title });
function playDaily() {
  const due = C.dueWords().slice(0, 12), nx = C.nextStep(), seen = C.seenUnits();
  const pick = (kind, n) => sample(seen.flatMap((u) => u.sentences.map((_, i) => [u, i])), n).map(([u, i]) => C.sentEx(u, i, kind));
  const items = due.map(reviewCard);
  if (nx) items.push(...stepItems(nx.u, nx.s));
  if (nx?.s !== 'listen') items.push(...withTag('Escuchar', 'x', pick('dict', 2)));
  if (nx?.s !== 'speak') items.push(...withTag('Hablar', 'x', pick('speak', 3)));
  const errs = errorItems(3);
  items.push(...withTag('Mini reto', 'x', [...errs, ...C.mixed(seen, 6 - errs.length)]));
  play(items, { title: 'Sesión de hoy' });
}
const errorItems = (n) => shuffle(Object.entries(C.S.errors)).sort((a, b) => b[1].n - a[1].n).slice(0, n).map(([ref, e]) => C.fromRef(ref, e.n + e.ok));
function playLab(key) {
  const l = PRON[key];
  const ear = shuffle([...l.pairs, ...l.pairs]).slice(0, 8).map((p) => {
    const flip = Math.random() < 0.5, a = flip ? p[2] : p[0], b = flip ? p[0] : p[2];
    return { t: 'mc', skill: 'listen', head: '¿Cuál palabra escuchas?', say: a, hide: true, slow: true, q: a, options: [a, b], enOptions: true };
  });
  play([labScreen(l), ...withTag('Oído', 'ear', ear), ...withTag('Pronunciación', 'say', l.phrases.map(([q, es]) => ({ t: 'speak', skill: 'speak', head: 'Dilo en voz alta', q, es }))), { mark: () => { C.S.labs[key] = true; C.save(); } }], { title: 'Pronunciación' });
}

/* ---------- pantallas ---------- */
const head = (t, sub = '', back = '') => `<header class="page-head">${back ? `<a class="back" href="${back}">‹ Volver</a>` : ''}<h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
const row = (attrs, icon, title, sub, end = '<span class="chev" aria-hidden="true">›</span>') => `<button class="row" ${attrs}><span class="row-i" aria-hidden="true">${icon}</span><span class="row-t"><b>${title}</b><small>${sub}</small></span>${end}</button>`;

const PAGES = {
  hoy() {
    if (!C.S.onboarded) return PAGES.bienvenida();
    const x = C.xpToday(), goal = C.S.settings.goal, pct = Math.min(100, Math.round(x / goal * 100)), st = C.streak(), nx = C.nextStep(), due = C.dueWords().length, errs = Object.keys(C.S.errors).length;
    const h = new Date().getHours(), [en, es] = h < 12 ? ['Good morning', 'Buenos días'] : h < 19 ? ['Good afternoon', 'Buenas tardes'] : ['Good evening', 'Buenas noches'];
    const all = Object.values(C.WORDS), w = all[Math.floor(Date.now() / 86400000) % all.length];
    const step = nx && STEPS.find((z) => z[0] === nx.s);
    view.innerHTML = `<header class="page-head hello"><div><h1 lang="en">${en}${C.S.settings.name ? ', ' + esc(C.S.settings.name) : ''}!</h1><p>${es}</p></div><a class="icon-btn" href="#/ajustes" aria-label="Ajustes">⚙️</a></header>
    <section class="today"><div class="today-l"><h2>${nx ? `Unidad ${nx.u.id}: ${esc(nx.u.title)}` : 'Terminaste el nivel A1'}</h2><p>${nx ? `Hoy: ${step[1].toLowerCase()}${due ? `, más ${Math.min(due, 12)} ${due === 1 ? 'tarjeta' : 'tarjetas'} de repaso` : ''}.` : 'Sigue practicando para no olvidar.'} Unos 15 minutos.</p><button class="btn btn-sun" id="go">Empezar sesión de hoy</button></div>
    <div class="ring" style="--p:${pct}" role="img" aria-label="${x} de ${goal} puntos de hoy"><div><b>${x}</b><span>de ${goal}</span></div></div></section>
    <div class="facts"><div><b>🔥 ${st}</b><span>${st === 1 ? 'día seguido' : 'días seguidos'}</span></div><div><b>🗂️ ${due}</b><span>por repasar</span></div><div><b>📓 ${errs}</b><span>errores por corregir</span></div></div>
    <div id="install"></div>
    <h2 class="sec">La palabra de hoy</h2>
    <div class="wod"><span class="emo-s" aria-hidden="true">${w.emoji}</span><div><b lang="en">${esc(w.en)}</b> <span class="muted">${esc(w.es)}</span><small lang="en">${esc(w.exEn)}</small></div>${audioBtn(`${w.en}. ${w.exEn}`)}</div>
    <h2 class="sec">Si solo tienes 5 minutos</h2><div class="rows">
    ${row('data-a="review"', '🗂️', 'Repasar palabras', due ? `${due} listas para hoy` : 'Nada pendiente por ahora')}
    ${row('data-a="errors"', '📓', 'Cuaderno de errores', errs ? `${errs} por dominar` : 'Vacío: aquí aparecerá lo que falles')}
    ${row('data-a="scen"', '🎭', 'Una situación real', 'Restaurante, aeropuerto, entrevista…')}</div>`;
    $('#go').onclick = playDaily; renderInstall();
  },
  bienvenida() {
    view.innerHTML = `<section class="intro"><img src="icons/icon.svg" alt="" width="88" height="88"><h1>Aprende inglés desde cero</h1><p>Escucha, habla, lee y escribe un poco cada día. Todo se explica en español.</p>
    <label class="lab" for="nm">¿Cómo te llamas? <small>(opcional)</small></label><input id="nm" class="field" maxlength="24" autocomplete="given-name">
    <fieldset class="seg"><legend>¿Cuánto tiempo al día?</legend>${[[80, '10 min'], [150, '15 min'], [250, '25 min']].map(([v, t]) => `<label><input type="radio" name="g" value="${v}" ${v === 150 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
    <button class="btn btn-sun" data-o="zero">Empezar desde cero</button><button class="btn btn-soft" data-o="test">Ya sé algo: hacer examen de ubicación</button><div id="install"></div></section>`;
    renderInstall();
    view.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => {
      C.S.settings.name = $('#nm').value.trim(); C.S.settings.goal = Number($('[name=g]:checked').value); C.S.onboarded = true; C.save();
      navigator.storage?.persist?.().catch(() => {});
      if (b.dataset.o === 'test') location.hash = '#/examen'; else render();
    }; });
  },
  curso() {
    const nx = C.nextStep();
    view.innerHTML = head('Curso A1', 'Doce unidades, de tu primer “hello” a contar un viaje. Puedes abrir la que quieras.') + `<div class="units">${UNITS.map((u) => { const p = C.unitPct(u.id); return `<a class="unit ${nx?.u.id === u.id ? 'is-next' : ''} ${p === 100 ? 'is-done' : ''}" href="#/unidad/${u.id}"><span class="unit-e" aria-hidden="true">${u.emoji}</span><span class="unit-t"><b>${u.id}. ${esc(u.title)}</b><small lang="en">${esc(u.en)}</small><span class="bar" role="img" aria-label="${p}% completado"><i style="width:${p}%"></i></span></span>${nx?.u.id === u.id ? '<em>Sigue aquí</em>' : p === 100 ? '<em>✓</em>' : ''}</a>`; }).join('')}</div><a class="link-row" href="#/examen">Hacer el examen de ubicación</a>`;
  },
  unidad(id) {
    const u = unit(id); if (!u) return go('curso');
    const nx = STEPS.find(([s]) => !C.stepDone(u.id, s));
    view.innerHTML = head(`${u.emoji} ${esc(u.title)}`, '', '#/curso') + `<ul class="goals">${u.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul><div class="rows">${STEPS.map(([s, t, i, d]) => { const p = C.S.steps[`${u.id}.${s}`]; return row(`data-s="${s}" ${nx?.[0] === s ? 'data-next' : ''}`, i, t, d, p ? `<span class="pill ok">✓ ${p}%</span>` : nx?.[0] === s ? '<span class="pill">Empezar</span>' : undefined); }).join('')}</div>
    <h2 class="sec">Videos del tema</h2>${videoCards([u])}
    <details class="ref"><summary>Guía rápida de gramática</summary><div class="reading">${grammarHtml(u.grammar)}</div></details>
    <details class="ref"><summary>Lista de palabras (${u.words.length})</summary><div class="wl">${u.words.map((w) => `<div>${audioBtn(w.en)}<span><b lang="en">${esc(w.en)}</b><small>${esc(w.es)}</small></span></div>`).join('')}</div></details>`;
    view.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => playStep(u, b.dataset.s); }); wireVideos();
  },
  practicar() {
    const due = C.dueWords().length, errs = Object.keys(C.S.errors).length;
    view.innerHTML = head('Practicar', 'Elige lo que quieras reforzar.') + `<div class="rows">
    ${row('data-a="review"', '🗂️', 'Repaso de palabras', due ? `${due} por repasar hoy` : 'Al día')}
    ${row('data-a="errors"', '📓', 'Cuaderno de errores', errs ? `${errs} por dominar: acierta 3 veces y se van` : 'Vacío por ahora')}
    ${row('data-a="dict"', '🎧', 'Dictado', '8 frases de tus unidades')}
    ${row('data-a="talk"', '🎙️', 'Hablar', '8 frases en voz alta')}
    ${row('data-a="mix"', '🎲', 'Mezcla sorpresa', '12 ejercicios de todo')}
    ${row('data-h="pronunciacion"', '👄', 'Laboratorio de pronunciación', 'Los sonidos difíciles para hispanohablantes')}
    ${row('data-h="historias"', '📖', 'Historias', 'Toca una palabra y se traduce')}
    ${row('data-h="escritura"', '✍️', 'Escritura', 'Doce temas con revisión al momento')}
    ${row('data-h="videos"', '🎬', 'Videos', 'Dos por unidad, necesitan internet')}</div>`;
  },
  pronunciacion() {
    view.innerHTML = head('Pronunciación', 'Cada laboratorio tiene tres partes: cómo se hace el sonido, juego de oído y frases.', '#/practicar') + `<div class="rows">${Object.entries(PRON).map(([k, l]) => row(`data-l="${k}"`, '👄', `<span lang="en">${esc(l.title)}</span>`, `Sonido: ${esc(l.sound)}`, C.S.labs[k] ? '<span class="pill ok">✓</span>' : undefined)).join('')}</div>`;
    view.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => playLab(b.dataset.l); });
  },
  historias() {
    view.innerHTML = head('Historias', 'Cortas, en orden de dificultad.', '#/practicar') + `<div class="rows">${UNITS.map((u) => row(`data-u="${u.id}"`, u.emoji, `<span lang="en">${esc(u.story.title)}</span>`, `Unidad ${u.id}: ${esc(u.title)}`)).join('')}</div>`;
    view.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { const u = unit(b.dataset.u); play([storyScreen(u.story), ...u.story.q.map((q) => C.qEx(q, 'read'))], { title: 'Historia' }); }; });
  },
  escritura() {
    view.innerHTML = head('Escritura', 'Tu texto se guarda y puedes mejorarlo cuando quieras.', '#/practicar') + `<div class="rows">${UNITS.map((u) => row(`data-u="${u.id}"`, u.emoji, esc(u.title), esc(u.writing.prompt), C.S.writings[u.id] ? '<span class="pill ok">✓</span>' : undefined)).join('')}</div>`;
    view.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => play([writeScreen(unit(b.dataset.u))], { title: 'Escritura' }); });
  },
  videos() {
    view.innerHTML = head('Videos', 'Son de otros canales de YouTube. Míralos primero sin subtítulos y después con subtítulos en inglés.', '#/practicar') + UNITS.map((u) => `<h2 class="sec">${u.emoji} ${esc(u.title)}</h2>${videoCards([u])}`).join('');
    wireVideos();
  },
  situaciones() {
    view.innerHTML = head('Situaciones', 'Conversaciones que cambian según lo que respondas. Contesta tocando o hablando.') + `<div class="scens">${SCENARIOS.map((s) => `<a class="scen" href="#/situacion/${s.id}"><span aria-hidden="true">${s.emoji}</span><b>${esc(s.title)}</b><small>${esc(s.goal)}</small><em>${C.S.scen[s.id] !== undefined ? `Mejor resultado: ${C.S.scen[s.id]}%` : `Recomendada desde la unidad ${s.unit}`}</em></a>`).join('')}</div>`;
  },
  situacion(id) {
    const s = SCENARIOS.find((z) => z.id === id); if (!s) return go('situaciones');
    view.innerHTML = head(`${s.emoji} ${esc(s.title)}`, esc(s.goal), '#/situaciones') + '<label class="sw"><input type="checkbox" id="tr"> Mostrar traducción</label><div class="chat no-es" aria-live="polite"></div><div class="reply"></div>';
    const chat = $('.chat'), reply = $('.reply'); let got = 0, max = 0;
    $('#tr').onchange = (e) => { chat.classList.toggle('no-es', !e.target.checked); reply.classList.toggle('no-es', !e.target.checked); };
    reply.classList.add('no-es');
    const down = () => reply.scrollIntoView({ block: 'end', behavior: 'smooth' });
    const show = (key) => {
      const n = s.nodes[key];
      chat.append(el(`<div class="msg"><b>${esc(s.who)}</b><div class="bub">${audioBtn(n.en)}<div><span lang="en">${esc(n.en)}</span><small class="t-es">${esc(n.es)}</small></div></div></div>`));
      V.speak(n.en, { role: 1 });
      if (!n.o) {
        const pct = Math.round(got / max * 100), best = C.S.scen[s.id] ?? -1;
        C.S.scen[s.id] = Math.max(best, pct); C.addXp(40);
        reply.innerHTML = `<div class="end-card"><h2>${pct >= 80 ? '¡Te fue muy bien!' : 'Lo lograste'}</h2><p>Naturalidad de tus respuestas: <b>${pct}%</b>. Ganaste 40 puntos.</p><button class="btn" data-r>Repetir con otras respuestas</button><a class="btn btn-soft" href="#/situaciones">Ver otras situaciones</a></div>`;
        $('[data-r]').onclick = render; return down();
      }
      const opts = shuffle(n.o);
      reply.innerHTML = `<p class="ask">Tu respuesta</p>${opts.map((o, i) => `<button class="opt" data-i="${i}"><div><span lang="en">${esc(o[0])}</span>${o[1] ? `<small class="t-es">${esc(o[1])}</small>` : ''}</div></button>`).join('')}${V.canRecognize() && !C.S.settings.mute ? `<button class="btn btn-soft talk">${ICON.mic} Responder hablando</button><p class="mic-msg" role="status"></p>` : ''}`;
      const choose = (o) => {
        got += o[3]; max += 2; V.stopAll();
        C.skill('speak', o[3] === 2);
        chat.append(el(`<div class="msg me"><div class="bub"><div><span lang="en">${esc(o[0])}</span>${o[1] ? `<small class="t-es">${esc(o[1])}</small>` : ''}</div></div><p class="note q${o[3]}">${['✗', '~', '✓'][o[3]]} ${esc(o[4])}</p></div>`));
        show(o[2]);
      };
      reply.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => choose(opts[b.dataset.i]); });
      const t = $('.talk'); if (t) t.onclick = async () => {
        const m = $('.mic-msg'); m.textContent = 'Te escucho…'; t.classList.add('on');
        try {
          const heard = await V.listen(); if (!t.isConnected) return;
          const best = opts.flatMap((o) => heard.map((h) => ({ o, h, s: C.alignSpeech(o[0], h).score }))).sort((a, b) => b.s - a.s)[0];
          if (best.s >= 0.6) return choose(best.o);
          m.textContent = `Entendí: “${best.h}”. Di una de las respuestas de arriba.`;
        } catch (e) { if (t.isConnected) m.textContent = V.listenError(e.message); }
        t.classList.remove('on');
      };
      down();
    };
    show('start');
  },
  examen() {
    let q = 0, fails = 0, ok = 0, place = 0;
    const start = () => {
      const run = () => {
        if (q >= PLACEMENT.length || place) return end();
        const [u, text, opts] = PLACEMENT[q];
        view.innerHTML = `<div class="exam"><div class="bar"><i style="width:${q / PLACEMENT.length * 100}%"></i></div><p class="ask">Pregunta ${q + 1}</p><div class="q"><span>${esc(text).replace('___', '<u class="gap">&nbsp;</u>')}</span></div><div class="opts">${shuffle(opts).map((o) => `<button class="opt" lang="en">${esc(o)}</button>`).join('')}</div><button class="btn btn-ghost" data-n>No lo sé</button></div>`;
        const ans = (good) => {
          if (good) ok++; else fails++;
          if (q % 2) { if (fails) place = u; fails = 0; } // falló algo de esta unidad: empieza aquí
          q++; run();
        };
        view.querySelectorAll('.opt').forEach((b) => { b.onclick = () => ans(b.textContent === opts[0]); });
        $('[data-n]').onclick = () => ans(false);
      };
      run();
    };
    const end = () => {
      const all = !place; const u = unit(place || 12);
      C.S.start = u.id; C.S.placed = true; C.S.onboarded = true; for (const z of UNITS) if (z.id < u.id) C.addWords(z); C.save();
      view.innerHTML = `<section class="intro"><div class="done-mark" aria-hidden="true">${u.emoji}</div><h1>Empieza en la unidad ${u.id}</h1><p>${all ? 'Contestaste bien todo el examen A1. Repasa la última unidad y usa la práctica libre.' : `“${esc(u.title)}” es el primer tema con algo por reforzar. Tuviste ${ok} ${ok === 1 ? 'acierto' : 'aciertos'}.`}${u.id > 1 ? ' Agregué las palabras anteriores a tu repaso y todas las unidades siguen abiertas.' : ''}</p><a class="btn btn-sun" href="#/hoy">Ir a mi plan</a></section>`;
    };
    view.innerHTML = `<section class="intro"><div class="done-mark" aria-hidden="true">🧭</div><h1>Examen de ubicación</h1><p>Hasta 24 preguntas, de fácil a difícil. Se detiene al encontrar tu nivel. Si no sabes una, no adivines.</p><button class="btn btn-sun" id="s">Comenzar</button><a class="btn btn-ghost" href="#/hoy">Ahora no</a></section>`;
    $('#s').onclick = start;
  },
  avance() {
    const days = [], d = new Date(); d.setHours(12); d.setDate(d.getDate() - 34);
    for (let i = 0; i < 35; i++) { const k = C.today(d); days.push([k, C.S.days[k] || 0]); d.setDate(d.getDate() + 1); }
    const g = C.S.settings.goal, learned = Object.values(C.S.srs).filter((c) => c.i >= 7).length, done = UNITS.filter((u) => C.unitPct(u.id) === 100).length;
    const errs = Object.entries(C.S.errors).sort((a, b) => b[1].t - a[1].t).slice(0, 8);
    view.innerHTML = head('Mi avance') + `<div class="facts"><div><b>${C.S.xp}</b><span>puntos totales</span></div><div><b>${done}/12</b><span>unidades</span></div><div><b>${learned}</b><span>palabras firmes</span></div></div>
    <h2 class="sec">Últimas cinco semanas</h2><div class="cal" role="img" aria-label="${days.filter((z) => z[1]).length} días de práctica en las últimas cinco semanas">${days.map(([k, v]) => `<i class="l${!v ? 0 : v >= g ? 3 : v >= g / 2 ? 2 : 1}" title="${k}: ${v} puntos"></i>`).join('')}</div>
    <h2 class="sec">Aciertos por habilidad</h2><div class="skills">${Object.entries(SKILLS).map(([k, t]) => { const s = C.S.skills[k], p = s ? Math.round(s.ok / s.n * 100) : 0; return `<div><span>${t}</span><span class="bar"><i style="width:${p}%"></i></span><b>${s ? p + '%' : 'Sin datos'}</b></div>`; }).join('')}</div>
    <h2 class="sec">Medallas</h2><div class="badges">${C.BADGES.map(([e, t, w, f]) => { const y = f(); return `<div class="badge ${y ? 'y' : ''}"><span aria-hidden="true">${e}</span><b>${t}</b><small>${w}${y ? ' ✓' : ''}</small></div>`; }).join('')}</div>
    <h2 class="sec">Errores recientes</h2>${errs.length ? `<div class="wl">${errs.map(([r]) => { const x = C.fromRef(r), t = x.after || x.q || ''; return `<div>${audioBtn(t)}<span><b lang="en">${esc(t)}</b><small>${esc(r[0] === 'w' ? C.WORDS[r.slice(2)].es : x.why || x.q)}</small></span></div>`; }).join('')}</div><button class="btn" data-a="errors">Practicarlos</button>` : '<p class="muted">Todavía no hay errores guardados.</p>'}`;
  },
  ajustes() {
    const s = C.S.settings, vs = V.englishVoices();
    view.innerHTML = head('Ajustes', '', '#/hoy') + `<div id="install"></div><div class="form">
    <label class="lab">Tu nombre<input class="field" id="f-name" maxlength="24" value="${esc(s.name)}"></label>
    <label class="lab">Meta diaria<select class="field" id="f-goal">${[[80, '80 puntos, unos 10 min'], [150, '150 puntos, unos 15 min'], [250, '250 puntos, unos 25 min']].map(([v, t]) => `<option value="${v}" ${v === s.goal ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="lab">Voz en inglés<select class="field" id="f-voice"><option value="">Automática${vs[0] ? ` (${esc(vs[0].name)})` : ''}</option>${vs.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.voice ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
    <p class="tip">Las frases del curso vienen grabadas. Esta voz solo se usa para lo que no tiene grabación.</p>
    <label class="lab">Velocidad de la voz: <output id="o">${s.rate}</output><input type="range" id="f-rate" min="0.6" max="1.2" step="0.05" value="${s.rate}"></label>
    <button class="btn btn-soft" id="test">Probar la voz</button>
    <button class="btn btn-ghost" id="diag">Diagnóstico de voz</button><pre class="diag" id="diag-out" hidden></pre>
    <label class="sw"><input type="checkbox" id="f-auto" ${s.auto ? 'checked' : ''}> Leer en voz alta la respuesta correcta</label>
    <label class="sw"><input type="checkbox" id="f-mute" ${s.mute ? 'checked' : ''}> Quitar los ejercicios de hablar</label>
    <label class="lab">Apariencia<select class="field" id="f-theme">${[['auto', 'Como el equipo'], ['light', 'Clara'], ['dark', 'Oscura']].map(([v, t]) => `<option value="${v}" ${v === s.theme ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <h2 class="sec">Pasar tu avance a otro equipo</h2><p class="muted">El avance se guarda solo en este equipo. Para llevarlo a otro, guarda una copia aquí y ábrela allá. Al abrirla reemplaza el avance de ese equipo.</p><div class="ctl"><button class="btn btn-soft" id="exp">Guardar copia</button><label class="btn btn-soft">Abrir copia<input type="file" id="imp" accept=".json,application/json" hidden></label></div><p id="io" role="status"></p>
    <h2 class="sec">Privacidad</h2><p class="muted">Wachanwer no tiene servidor ni recopila datos. Al usar el micrófono, el navegador puede enviar tu voz a su propio servicio (Google, Microsoft o Apple) para transcribirla. Las grabaciones de “comparar” no salen del equipo.</p>
    <button class="btn btn-ghost danger" id="rst">Borrar todo mi avance</button>`;
    const on = (id, ev, f) => { $(id).addEventListener(ev, (e) => { f(e.target); C.save(); }); };
    on('#f-name', 'input', (t) => { s.name = t.value.trim(); }); on('#f-goal', 'change', (t) => { s.goal = Number(t.value); });
    on('#f-voice', 'change', (t) => { s.voice = t.value; sayTest(); }); on('#f-rate', 'input', (t) => { s.rate = Number(t.value); $('#o').textContent = t.value; });
    on('#f-auto', 'change', (t) => { s.auto = t.checked; }); on('#f-mute', 'change', (t) => { s.mute = t.checked; }); on('#f-theme', 'change', (t) => { s.theme = t.value; theme(); });
    const sayTest = () => V.speak('Hello! Nice to meet you. Are you ready to learn?'); $('#test').onclick = sayTest;
    $('#diag').onclick = () => voiceDiag($('#diag-out'));
    $('#exp').onclick = async () => {
      const name = `wachanwer-${C.today()}.json`, file = new File([C.exportData()], name, { type: 'application/json' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); $('#io').textContent = `Copia guardada en tus descargas: ${name}`;
    };
    $('#imp').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (!confirm('Esto reemplaza el avance de este equipo con el de la copia. ¿Continuar?')) { e.target.value = ''; return; }
      try { C.importData(await f.text()); theme(); render(); $('#io').textContent = 'Listo: tu avance se restauró.'; } catch { $('#io').textContent = 'Ese archivo no es una copia de Wachanwer. Tu avance no cambió.'; }
    };
    $('#rst').onclick = () => { if (confirm('Se borrará todo tu avance en este equipo y no se puede deshacer. ¿Borrar?')) { C.reset(); theme(); go('hoy'); } };
    renderInstall();
  },
};

/* ---------- videos ---------- */
const videoCards = (us) => `<div class="vids">${us.flatMap((u) => u.videos.map(([id, t, ch]) => `<div class="vid" data-v="${id}"><button class="vid-b" aria-label="Reproducir ${esc(t)}"><span aria-hidden="true">▶</span></button><div><b lang="en">${esc(t)}</b><small>${esc(ch)}, YouTube</small><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Abrir en YouTube</a></div></div>`)).join('')}</div>`;
function wireVideos() {
  view.querySelectorAll('.vid-b').forEach((b) => { b.onclick = () => {
    const c = b.closest('.vid');
    if (!navigator.onLine) { b.outerHTML = '<p class="muted">Los videos necesitan internet.</p>'; return; }
    b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${c.dataset.v}?autoplay=1&cc_load_policy=1&cc_lang_pref=en&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }; });
}

/* ---------- instalación ---------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; renderInstall(); });
window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); });
function renderInstall() {
  const box = document.getElementById('install'); if (!box) return; box.innerHTML = '';
  if (V.standalone()) return;
  if (installEvt) { box.innerHTML = '<div class="inst"><div><b>Instala Wachanwer</b><small>Ábrela como cualquier app, también sin internet.</small></div><button class="btn">Instalar</button></div>'; box.querySelector('button').onclick = async () => { const e = installEvt; installEvt = null; await e.prompt(); renderInstall(); }; }
  else if (/Android/i.test(navigator.userAgent)) {
    // Chrome no siempre ofrece la instalación directa: se muestra el botón y, si hace falta, los pasos.
    const inner = /; wv\)|FBAN|FBAV|Instagram|WhatsApp/i.test(navigator.userAgent);
    const url = location.origin + location.pathname;
    box.innerHTML = `<div class="inst"><div><b>Instala Wachanwer en tu Android</b><small>${inner ? 'Este navegador no permite instalar. Ábrela en Chrome.' : 'Ábrela como cualquier app, también sin internet.'}</small></div>${inner ? `<a class="btn" href="intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end">Abrir en Chrome</a>` : '<button class="btn">Instalar</button>'}<ol hidden><li>Toca el menú <b>⋮</b> de Chrome, arriba a la derecha.</li><li>Elige <b>Agregar a pantalla principal</b> o <b>Instalar app</b>.</li><li>Confirma con <b>Instalar</b>.</li><li>Si ya la instalaste, ábrela desde el ícono azul con una W.</li></ol></div>`;
    const b = box.querySelector('button'); if (b) b.onclick = () => { box.querySelector('ol').hidden = false; b.hidden = true; };
  }
  else if (V.isIOS) box.innerHTML = '<div class="inst"><div><b>Instala Wachanwer en tu iPhone</b><small>En Safari toca Compartir y luego “Agregar a inicio”.</small></div></div>';
}

/* ---------- navegación ---------- */
const go = (p) => { location.hash = `#/${p}`; };
function review() { const d = C.dueWords().slice(0, 25); if (d.length) return play(d.map(reviewCard), { title: 'Repaso' }); toast(Object.keys(C.S.srs).length ? 'No hay palabras pendientes. Vuelve más tarde.' : 'Primero termina una lección de vocabulario.'); }
const ACT = {
  review, errors: () => { const e = errorItems(12); if (e.length) play(e, { title: 'Cuaderno de errores' }); else toast('Tu cuaderno está vacío.'); },
  scen: () => go('situaciones'), mix: () => play(C.mixed(C.seenUnits(), 12), { title: 'Mezcla sorpresa' }),
  dict: () => play(sents(8, 'dict'), { title: 'Dictado' }),
  talk: () => { if (C.S.settings.mute) toast('Los ejercicios de hablar están desactivados en Ajustes.'); else play(sents(8, 'speak'), { title: 'Hablar' }); },
};
const sents = (n, k) => sample(C.seenUnits().flatMap((u) => u.sentences.map((_, i) => [u, i])), n).map(([u, i]) => C.sentEx(u, i, k));
view.addEventListener('click', (e) => { const b = e.target.closest('[data-a],[data-h]'); if (!b) return; if (b.dataset.h) go(b.dataset.h); else ACT[b.dataset.a]?.(); });

// Si el celular no logra leer en voz alta, se explica qué revisar.
const VOZ_AYUDA = 'No se escuchó la voz. Sube el volumen multimedia (no el del timbre). Si sigue sin sonar, en Android ve a Ajustes › Texto a voz, elige el motor de Google y descarga la voz en inglés.';
window.addEventListener('voz-error', () => toast(VOZ_AYUDA, 'Entendido', () => document.querySelector('.toast')?.remove()));
// Prueba la voz paso a paso y muestra lo que responde el celular, para encontrar la falla.
async function voiceDiag(out) {
  out.hidden = false; out.textContent = '';
  const log = (t) => { out.textContent += t + '\n'; };
  const ua = navigator.userAgent, sy = window.speechSynthesis;
  log(`App: ${(await caches.keys().catch(() => [])).filter((k) => k.startsWith('wachanwer-') && !k.startsWith('wachanwer-kids-')).join(', ') || 'sin caché'}`);
  log(`Navegador: ${/SamsungBrowser/.test(ua) ? 'Samsung Internet' : /; wv\)/.test(ua) ? 'WebView (navegador dentro de otra app)' : /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : 'otro'} · instalada: ${V.standalone() ? 'sí' : 'no'}`);
  if (!sy) { log('Este navegador no tiene lectura en voz alta.'); return; }
  let all = sy.getVoices();
  if (!all.length) { await new Promise((r) => setTimeout(r, 1500)); all = sy.getVoices(); }
  const en = all.filter((v) => /^en/i.test(v.lang));
  log(`Voces: ${all.length} en total, ${en.length} en inglés`);
  en.slice(0, 6).forEach((v) => log(`  · ${v.name} (${v.lang})${v.default ? ' predeterminada' : ''}`));
  const test = (name, text, set) => new Promise((done) => {
    V.stopAll(); sy.cancel();
    setTimeout(() => {
      const u = new SpeechSynthesisUtterance(text); set(u); window.__diagU = u;
      const t0 = Date.now(); let st = false;
      const fin = (r) => { clearTimeout(k); log(`${name}: ${r}`); setTimeout(done, 400); };
      u.onstart = () => { st = true; };
      u.onend = () => fin(st ? `sonó (${((Date.now() - t0) / 1000).toFixed(1)} s)` : 'terminó sin empezar');
      u.onerror = (e) => fin(`error “${e.error}”`);
      const k = setTimeout(() => fin(st ? 'empezó pero no terminó' : `sin respuesta · hablando=${sy.speaking} pendiente=${sy.pending} pausa=${sy.paused}`), 6000);
      try { sy.resume(); sy.speak(u); } catch (e) { fin('falló: ' + e.message); }
    }, 150);
  });
  log('Probando… escucha con atención.');
  await test('1. Voz del sistema, sin idioma', 'Uno, dos, tres.', () => {});
  await test('2. Inglés (en-US)', 'One, two, three.', (u) => { u.lang = 'en-US'; });
  if (en[0]) await test(`3. Voz ${en[0].name}`, 'Hello, I am Ana.', (u) => { u.voice = en[0]; u.lang = en[0].lang; });
  log('Listo. Toma una captura de esta pantalla.');
}

function toast(t, action, fn) {
  document.querySelector('.toast')?.remove();
  const n = el(`<div class="toast" role="status"><span>${esc(t)}</span>${action ? `<button>${esc(action)}</button>` : ''}</div>`);
  document.body.append(n); if (fn) n.querySelector('button').onclick = fn; else setTimeout(() => n.remove(), 4000);
}
const TAB = { unidad: 'curso', examen: 'curso', pronunciacion: 'practicar', historias: 'practicar', escritura: 'practicar', videos: 'practicar', situacion: 'situaciones', ajustes: 'avance' };
function render() {
  const [p, a] = location.hash.replace(/^#\//, '').split('/'); const page = PAGES[p] && p !== 'bienvenida' ? p : 'hoy';
  V.stopAll(); PAGES[page](a); scrollTo(0, 0);
  document.body.classList.toggle('plain', !C.S.onboarded || page === 'examen');
  document.querySelectorAll('.nav a').forEach((n) => { if (n.getAttribute('href') === `#/${TAB[page] || page}`) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
  if (C.saveFailed) toast('No se pudo guardar tu avance: el almacenamiento está lleno o bloqueado.');
}
function route() {
  if (location.hash === '#/sesion') {
    if (pending) { const { items, opts } = pending; pending = null; startSession(items, opts); } else if (!active()) location.replace('#/hoy');
    return;
  }
  endSession(); render();
}
function theme() { const t = C.S.settings.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; }

C.load(); theme();
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.register('sw.js').then((r) => {
    const ask = (w) => toast('Hay una versión nueva.', 'Actualizar', () => w.postMessage('activar'));
    if (r.waiting && had) ask(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); }); });
  }).catch(() => {});
  // Cuando la app ya funciona sin internet, baja las grabaciones de voz que falten.
  navigator.serviceWorker.ready.then(() => setTimeout(() => V.preloadAudio().catch(() => {}), 4000));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
}
