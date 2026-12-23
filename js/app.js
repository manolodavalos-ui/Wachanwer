// Navegación, pantallas principales, situaciones, ajustes e instalación.
import * as C from './core.js';
import { SCENARIOS, PRON, PLACEMENT } from '../data/extra.js';
import * as V from './speech.js';
import { hero, courseMap, NAV, GEAR, PIC } from './art.js';
import { startSession, endSession, active, audioBtn, ICON, el, learnWord, reviewCard, grammarScreen, grammarHtml, dialogueScreen, storyScreen, writeScreen, labScreen, lessonIntro, hasBlocks, blocksHtml, wireBlocks, blocksScreen, blockAsks } from './session.js';

const { UNITS, LEVELS, SKILLS, unit, esc, shuffle, sample } = C;
const view = document.getElementById('view');
const $ = (s, r = view) => r.querySelector(s);
const withTag = (section, group, items) => items.map((i) => (i.mark ? i : { ...i, section, group }));

/* ---------- lecciones y cierres de unidad ---------- */
// Antes de cada lección nueva se repasa lo anterior (sobre todo la lección de justo antes).
function warmUp(l) {
  const prev = C.LESSONS[l.n - 1];
  if (!prev) return [];
  const older = C.learned().filter((x) => x !== prev && x.n < l.n);
  const items = [...C.mixed([prev], 3), ...C.mixed(older.length ? older : [prev], 2)];
  return withTag('Repaso de lo anterior', 'warm', items);
}
function lessonItems(l) {
  const idx = (n) => sample(l.sentences.map((_, i) => i), n);
  const words = [
    ...l.words.flatMap((w, i) => [learnWord(w, i + 1, l.words.length), ...(i % 5 === 4 || i === l.words.length - 1 ? [{ t: 'match', skill: 'vocab', head: 'Une cada palabra con su significado', words: l.words.slice(Math.floor(i / 5) * 5, i + 1) }] : [])]),
    ...shuffle(l.words).map((w, i) => C.wordEx(w, ['es', 'hear', 'en', 'type'][i % 4]))];
  const grammar = [...(hasBlocks(l.id) ? [blocksScreen(l)] : []), grammarScreen(l.grammar), ...blockAsks(l), ...l.gex.map((_, i) => C.gramEx(l, i))];
  const use = [...idx(2).map((i) => C.sentEx(l, i, 'order')), ...idx(2).map((i) => C.sentEx(l, i, 'dict')), ...idx(3).map((i) => C.sentEx(l, i, 'speak'))];
  return [lessonIntro(l), ...warmUp(l), ...withTag('Palabras nuevas', 'step', words), ...withTag('Gramática', 'step', grammar), ...withTag('Úsalo', 'step', use),
    { mark: (st) => { const g = st.groups.step; C.markDone(l.id, g?.n ? Math.round(g.ok / g.n * 100) : 100); st.extra = nextHint(l.id); } }];
}
function unitStepItems(u, kind) {
  const ls = u.lessons, sents = ls.flatMap((l) => l.sentences.map((_, i) => [l, i]));
  const key = `${u.id}.${kind}`;
  if (kind === 'test') {
    return [...withTag('Reto de la unidad', 'step', C.mixed(ls, 15)), { mark: (st) => {
      const g = st.groups.step, pct = Math.round(g.ok / g.n * 100);
      if (pct >= 80) { C.markDone(key, pct); st.extra = `<p class="pass">Aprobaste el reto de “${esc(u.title)}”.</p>${nextHint(key)}`; }
      else st.extra = '<p class="pass no">Necesitas 80 % para aprobar el reto. Repasa las lecciones de la unidad y vuelve a intentarlo.</p>';
    } }];
  }
  const items = kind === 'listen'
    ? [dialogueScreen(u.dialogue), ...u.dialogue.q.map((q) => C.qEx(q, 'listen')), ...sample(sents, 4).map(([l, i]) => C.sentEx(l, i, 'dict'))]
    : [storyScreen(u.story), ...u.story.q.map((q) => C.qEx(q, 'read')), writeScreen(u)];
  return [...withTag(kind === 'listen' ? 'Escucha' : 'Lee y escribe', 'step', items), { mark: (st) => { const g = st.groups.step; C.markDone(key, g?.n ? Math.round(g.ok / g.n * 100) : 100); st.extra = nextHint(key); } }];
}
const itemsFor = (p) => (p.kind === 'lesson' ? lessonItems(p.l) : unitStepItems(p.u, p.kind));
// Mensaje al terminar: qué sigue.
function nextHint(key) {
  const nx = C.nextItem();
  if (!nx) return '<p class="pass">¡Terminaste todo el curso!</p>';
  if (nx.key === key) return '';
  return `<p class="muted">Lo siguiente: <b>${esc(nx.u.label)} · ${esc(nx.title)}</b>.</p>`;
}
let pending = null;
function play(items, opts) { pending = { items, opts }; if (location.hash === '#/sesion') route(); else location.hash = '#/sesion'; }
function playItem(key) {
  const p = C.pathItem(key); if (!p) return;
  if (!C.isOpen(key)) { const nx = C.nextItem(); return toast(`Primero termina “${nx.title}” (${nx.u.label}). Así nunca te preguntamos algo que no viste.`); }
  play(itemsFor(p), { title: p.kind === 'lesson' ? p.l.title : `${p.u.title}: ${p.title}` });
}
const learnedSents = () => C.learned().flatMap((l) => l.sentences.map((_, i) => [l, i]));
function playDaily() {
  const due = C.dueWords().slice(0, 12), nx = C.nextItem(), known = C.learned();
  const pick = (kind, n) => sample(learnedSents(), n).map(([l, i]) => C.sentEx(l, i, kind));
  const items = due.map(reviewCard);
  if (nx) items.push(...itemsFor(nx));
  if (known.length) {
    if (nx?.kind !== 'listen') items.push(...withTag('Escuchar', 'x', pick('dict', 2)));
    if (nx?.kind === 'lesson' || !nx) items.push(...withTag('Hablar', 'x', pick('speak', 2)));
    const errs = errorItems(3);
    items.push(...withTag('Mini reto', 'x', [...errs, ...C.mixed(known, 5 - errs.length)]));
  }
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
    const x = C.xpToday(), goal = C.S.settings.goal, pct = Math.min(100, Math.round(x / goal * 100)), st = C.streak(), nx = C.nextItem(), due = C.dueWords().length, errs = Object.keys(C.S.errors).length;
    const h = new Date().getHours(), [en, es] = h < 12 ? ['Good morning', 'Buenos días'] : h < 19 ? ['Good afternoon', 'Buenas tardes'] : ['Good evening', 'Buenas noches'];
    // La palabra de hoy sale de lo ya estudiado (o de la primera lección si aún no hay nada).
    const all = C.learned().flatMap((l) => l.words), pool = all.length ? all : C.LESSONS[0].words, w = pool[Math.floor(Date.now() / 86400000) % pool.length];
    const u = nx?.u || UNITS[UNITS.length - 1], week = [], d = new Date(); d.setHours(12); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    for (const n of 'LMXJVSD') { const k = C.today(d); week.push(`<div class="${k === C.today() ? 'now' : ''}"><svg viewBox="0 0 34 34" aria-hidden="true">${C.S.days[k] ? '<circle cx="17" cy="17" r="15" fill="var(--sun)"/><path d="m10 17 5 5 9-10" fill="none" stroke="#2b2100" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="17" cy="17" r="14" fill="none" stroke="var(--line)" stroke-width="2.5"/>'}</svg>${n}</div>`); d.setDate(d.getDate() + 1); }
    view.innerHTML = `<section class="hero">${hero(u.id)}<div class="hero-t"><div><h1 lang="en">${en}${C.S.settings.name ? ', ' + esc(C.S.settings.name) : ''}!</h1><p>${es}</p></div><div class="top-r"><button class="ver-s" data-upd aria-label="Versión ${C.APP_VERSION}. Buscar actualización">v${C.APP_VERSION}</button><a class="icon-btn" href="#/ajustes" aria-label="Ajustes">${GEAR}</a></div></div></section>
    <section class="next"><small>${nx ? `${esc(nx.u.label)}${nx.kind === 'lesson' ? `, lección ${nx.l.i + 1} de ${nx.u.lessons.length}` : `: ${esc(nx.u.title)}`}` : 'Terminaste el curso'}</small><h2>${nx ? esc(nx.title) : 'Sigue practicando para no olvidar'}</h2>
    <div class="bar big" role="img" aria-label="${x} de ${goal} puntos de hoy"><i style="width:${pct}%"></i></div><div class="goal"><span>${x} de ${goal} puntos hoy</span><span>Unos 15 min</span></div><button class="btn" id="go">Empezar la sesión de hoy</button></section>
    <h2 class="sec">${st ? `${st} ${st === 1 ? 'día seguido' : 'días seguidos'}` : 'Empieza tu racha hoy'}</h2><div class="week">${week.join('')}</div>
    <div id="install"></div>
    <h2 class="sec">La palabra de hoy</h2>
    <div class="wod"><span class="wod-e" aria-hidden="true">${w.emoji}</span><div><b lang="en">${esc(w.en)}</b><span class="muted">${esc(w.es)}</span><small lang="en">${esc(w.exEn)}</small></div>${audioBtn(`${w.en}. ${w.exEn}`)}</div>
    <h2 class="sec">Si solo tienes 5 minutos</h2><div class="rows">
    ${row('data-a="review"', PIC.review, 'Repasar palabras', due ? `${due} ${due === 1 ? 'lista' : 'listas'} para hoy` : 'Nada pendiente por ahora')}
    ${row('data-a="talk"', PIC.talk, 'Hablar en voz alta', 'Frases que ya conoces')}
    ${row('data-a="errors"', PIC.errors, 'Corregir mis errores', errs ? `${errs} por corregir` : 'Vacío: aquí aparecerá lo que falles')}
    ${row('data-a="scen"', PIC.scen, 'Una situación real', 'Se abren conforme avanzas: restaurante, entrevista…')}</div>`;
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
    const nx = C.nextItem(), done = UNITS.filter(C.unitDone).length;
    const st = (key) => (C.isDone(key) ? 'done' : nx?.key === key ? 'next' : 'lock');
    const units = UNITS.map((u) => {
      const it = C.unitItems(u), close = it.slice(3);
      return { id: u.id, label: u.label, title: u.title, state: C.unitDone(u) ? 'done' : C.isOpen(it[0].key) ? 'next' : 'lock',
        stops: [...it.slice(0, 3).map((p) => ({ name: p.title, state: st(p.key) })), { name: 'Cierre de la unidad', state: close.every((p) => C.isDone(p.key)) ? 'done' : close.includes(nx) ? 'next' : 'lock' }] };
    });
    view.innerHTML = `<div class="chead"><h1>Tu camino</h1><div class="bar big" role="img" aria-label="${done} de ${UNITS.length} unidades terminadas"><i style="width:${done / UNITS.length * 100}%"></i></div><p class="muted">${done} de ${UNITS.length} unidades terminadas</p><a href="#/examen">¿Ya sabes algo? Haz el examen de ubicación</a></div>${courseMap(units)}<div class="sheet" role="status"><div><b></b><small></small><a>Ver la unidad</a></div><button class="btn"></button></div>`;
    const pick = (uid, k) => {
      const u = unit(uid), it = C.unitItems(u), s = units.find((z) => z.id === uid).stops[k];
      const p = k < 3 ? it[k] : it.slice(3).find((z) => !C.isDone(z.key)) || it[5];
      view.querySelectorAll('.stop').forEach((g) => g.classList.toggle('sel', g.dataset.u === uid && Number(g.dataset.k) === k));
      $('.sheet b').textContent = k < 3 ? p.title : `Cierre: ${s.state === 'next' ? p.title : u.title}`;
      $('.sheet small').textContent = s.state === 'lock' ? `${u.label}. Se abre al terminar lo anterior` : `${u.label}${k < 3 ? `, lección ${k + 1} de 3` : ''}${s.state === 'done' ? ', terminada' : ''}`;
      $('.sheet a').href = `#/unidad/${uid}`;
      const b = $('.sheet .btn'); b.hidden = s.state === 'lock'; b.textContent = s.state === 'done' ? 'Repasar' : 'Empezar'; b.classList.toggle('btn-soft', s.state === 'done');
      b.onclick = () => (k === 3 && s.state === 'done' ? go(`unidad/${uid}`) : playItem(p.key));
    };
    view.querySelectorAll('.stop').forEach((g) => {
      const f = () => pick(g.dataset.u, Number(g.dataset.k)); g.addEventListener('click', f);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    });
    if (nx) pick(nx.u.id, Math.min(3, C.unitItems(nx.u).indexOf(nx))); else pick(UNITS[UNITS.length - 1].id, 3);
  },
  unidad(id) {
    const u = unit(id); if (!u) return go('curso');
    const nx = C.nextItem();
    const rowOf = (p) => { const d = C.S.done[p.key], open = C.isOpen(p.key), here = nx?.key === p.key;
      return row(`data-k="${p.key}" ${here ? 'data-next' : ''} ${open ? '' : 'aria-disabled="true"'}`, open ? PIC[p.kind] : PIC.lock, esc(p.kind === 'lesson' ? `${p.l.i + 1}. ${p.title}` : p.title), esc(p.sub || ''), C.isDone(p.key) ? `<span class="pill ok">✓${d > 1 ? ` ${d}%` : ''}</span>` : here ? '<span class="pill">Empezar</span>' : undefined); };
    const items = C.unitItems(u);
    view.innerHTML = `<section class="hero hero-u">${hero(u.id)}<div class="hero-t"><div><a class="back" href="#/curso">‹ Volver</a><h1>${esc(u.title)}</h1><p>${esc(u.label)}</p></div></div></section><h2 class="sec">Al terminar podrás…</h2><ul class="goals">${u.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
    <h2 class="sec">Lecciones</h2><div class="rows">${items.filter((p) => p.kind === 'lesson').map(rowOf).join('')}</div>
    <h2 class="sec">Cierre de la unidad</h2><div class="rows">${items.filter((p) => p.kind !== 'lesson').map(rowOf).join('')}</div>
    ${u.videos.length ? `<h2 class="sec">Videos del tema</h2>${videoCards([u])}` : ''}
    ${u.lessons.filter((l) => C.isDone(l.id)).map((l) => `<details class="ref"><summary>Repasar: ${esc(l.title)}</summary><div class="reading">${hasBlocks(l.id) ? blocksHtml(l.id) : ''}${grammarHtml(l.grammar)}</div><div class="wl">${l.words.map((w) => `<div>${audioBtn(w.en)}<span><b lang="en">${esc(w.en)}</b><small>${esc(w.es)}</small></span></div>`).join('')}</div></details>`).join('')}`;
    view.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => playItem(b.dataset.k); }); wireVideos(); wireBlocks(view);
  },
  practicar() {
    const due = C.dueWords().length, errs = Object.keys(C.S.errors).length;
    view.innerHTML = head('Practicar', 'Elige lo que quieras reforzar.') + `<div class="rows">
    ${row('data-a="review"', PIC.review, 'Repaso de palabras', due ? `${due} por repasar hoy` : 'Al día')}
    ${row('data-a="errors"', PIC.errors, 'Cuaderno de errores', errs ? `${errs} por dominar: acierta 3 veces y se van` : 'Vacío por ahora')}
    ${row('data-a="dict"', PIC.listen, 'Dictado', '8 frases de lo que ya estudiaste')}
    ${row('data-a="talk"', PIC.talk, 'Hablar', '8 frases en voz alta')}
    ${row('data-a="mix"', PIC.mix, 'Mezcla sorpresa', '12 ejercicios de todo')}
    ${row('data-h="pronunciacion"', PIC.lab, 'Laboratorio de pronunciación', 'Los sonidos difíciles para hispanohablantes')}
    ${row('data-h="historias"', PIC.read, 'Historias', 'Toca una palabra y se traduce')}
    ${row('data-h="escritura"', PIC.write, 'Escritura', 'Un tema por unidad, con revisión al momento')}
    ${row('data-h="videos"', PIC.video, 'Videos', 'De los temas que ya viste; necesitan internet')}</div>`;
  },
  pronunciacion() {
    view.innerHTML = head('Pronunciación', 'Cada laboratorio tiene tres partes: cómo se hace el sonido, juego de oído y frases. Se abren conforme avanzas.', '#/practicar') + `<div class="rows">${Object.entries(PRON).map(([k, l]) => { const open = C.lessonsDoneIn(unit(l.unit)); return row(`data-l="${k}" ${open ? '' : 'aria-disabled="true"'}`, open ? PIC.lab : PIC.lock, `<span lang="en">${esc(l.title)}</span>`, open ? `Sonido: ${esc(l.sound)}` : `Se abre al terminar las lecciones de ${esc(unit(l.unit).label)}`, C.S.labs[k] ? '<span class="pill ok">✓</span>' : undefined); }).join('')}</div>`;
    view.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const l = PRON[b.dataset.l]; if (C.lessonsDoneIn(unit(l.unit))) playLab(b.dataset.l); else toast(`Se abre al terminar las lecciones de ${unit(l.unit).label}.`); }; });
  },
  historias() {
    view.innerHTML = head('Historias', 'Cortas y en orden. Cada una usa solo lo que enseña su unidad y las anteriores.', '#/practicar') + `<div class="rows">${UNITS.map((u) => { const open = C.lessonsDoneIn(u); return row(`data-u="${u.id}" ${open ? '' : 'aria-disabled="true"'}`, open ? PIC.read : PIC.lock, `<span lang="en">${esc(u.story.title)}</span>`, `${esc(u.label)}: ${esc(u.title)}`); }).join('')}</div>`;
    view.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { const u = unit(b.dataset.u); if (!C.lessonsDoneIn(u)) return toast(`Primero termina las lecciones de ${u.label}.`); play([storyScreen(u.story), ...u.story.q.map((q) => C.qEx(q, 'read'))], { title: 'Historia' }); }; });
  },
  escritura() {
    view.innerHTML = head('Escritura', 'Tu texto se guarda y puedes mejorarlo cuando quieras.', '#/practicar') + `<div class="rows">${UNITS.map((u) => { const open = C.lessonsDoneIn(u); return row(`data-u="${u.id}" ${open ? '' : 'aria-disabled="true"'}`, open ? PIC.write : PIC.lock, esc(u.title), open ? esc(u.writing.prompt) : `Se abre al terminar las lecciones de ${esc(u.label)}`, C.S.writings[u.id] ? '<span class="pill ok">✓</span>' : undefined); }).join('')}</div>`;
    view.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { const u = unit(b.dataset.u); if (!C.lessonsDoneIn(u)) return toast(`Primero termina las lecciones de ${u.label}.`); play([writeScreen(u)], { title: 'Escritura' }); }; });
  },
  videos() {
    const us = UNITS.filter((u) => u.videos.length && C.isOpen(C.unitItems(u)[0].key));
    view.innerHTML = head('Videos', 'Son de otros canales de YouTube. Míralos primero sin subtítulos y después con subtítulos en inglés.', '#/practicar') + (us.length ? us.map((u) => `<h2 class="sec">${u.emoji} ${esc(u.title)}</h2>${videoCards([u])}`).join('') : '<p class="muted">Aparecerán aquí conforme avances en el curso.</p>');
    wireVideos();
  },
  situaciones() {
    view.innerHTML = head('Situaciones', 'Conversaciones que cambian según lo que respondas. Cada una se abre cuando ya viste todo lo que usa.') + `<div class="scens">${SCENARIOS.map((s) => { const open = C.lessonsDoneIn(unit(s.unit)); return `<a class="scen ${open ? '' : 'is-locked'}" href="#/situacion/${s.id}"><span aria-hidden="true">${open ? s.emoji : PIC.lock}</span><b>${esc(s.title)}</b><small>${esc(s.goal)}</small><em>${!open ? `Se abre al terminar las lecciones de ${esc(unit(s.unit).label)}` : C.S.scen[s.id] !== undefined ? `Mejor resultado: ${C.S.scen[s.id]}%` : 'Lista para ti'}</em></a>`; }).join('')}</div>`;
  },
  situacion(id) {
    const s = SCENARIOS.find((z) => z.id === id); if (!s) return go('situaciones');
    if (!C.lessonsDoneIn(unit(s.unit))) { toast(`Esta situación se abre al terminar las lecciones de ${unit(s.unit).label}.`); return go('situaciones'); }
    view.innerHTML = head(`${s.emoji} ${esc(s.title)}`, esc(s.goal), '#/situaciones') + `${s.words?.length ? `<div class="newwords"><b>Palabras nuevas en esta situación</b><div class="wl">${s.words.map(([en, es]) => `<div>${audioBtn(en)}<span><b lang="en">${esc(en)}</b><small>${esc(es)}</small></span></div>`).join('')}</div></div>` : ''}<label class="sw"><input type="checkbox" id="tr" checked> Mostrar traducción</label><div class="chat" aria-live="polite"></div><div class="reply"></div>`;
    const chat = $('.chat'), reply = $('.reply'); let got = 0, max = 0;
    $('#tr').onchange = (e) => { chat.classList.toggle('no-es', !e.target.checked); reply.classList.toggle('no-es', !e.target.checked); };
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
    // Preguntas en orden del curso. Al fallar algo de una unidad, empiezas en esa unidad.
    let q = 0, ok = 0, place = null; const fails = {};
    const start = () => {
      const run = () => {
        if (q >= PLACEMENT.length || place) return end();
        const [uid, text, opts] = PLACEMENT[q];
        view.innerHTML = `<div class="exam"><div class="bar"><i style="width:${q / PLACEMENT.length * 100}%"></i></div><p class="ask">Pregunta ${q + 1}</p><div class="q"><span>${esc(text).replace('___', '<u class="gap">&nbsp;</u>')}</span></div><div class="opts">${shuffle(opts).map((o) => `<button class="opt" lang="en">${esc(o)}</button>`).join('')}</div><button class="btn btn-ghost" data-n>No lo sé</button></div>`;
        const ans = (good) => {
          if (good) ok++; else fails[uid] = true;
          q++;
          if (PLACEMENT[q]?.[0] !== uid && fails[uid]) place = uid; // terminó la unidad con algún error
          run();
        };
        view.querySelectorAll('.opt').forEach((b) => { b.onclick = () => ans(b.textContent === opts[0]); });
        $('[data-n]').onclick = () => ans(false);
      };
      run();
    };
    const end = () => {
      const all = !place, u = unit(place || UNITS[UNITS.length - 1].id);
      C.S.start = C.unitItems(u)[0].i; C.S.placed = true; C.S.onboarded = true;
      for (const l of C.LESSONS) if (C.isDone(l.id)) C.addWords(l);
      C.save();
      view.innerHTML = `<section class="intro"><div class="done-mark" aria-hidden="true">${u.emoji}</div><h1>Empieza en: ${esc(u.label)}</h1><p>${all ? 'Contestaste bien todo el examen. Empieza en la última unidad para repasar.' : `“${esc(u.title)}” es el primer tema con algo por reforzar. Tuviste ${ok} ${ok === 1 ? 'acierto' : 'aciertos'}.`}${u.n > 0 ? ' Lo anterior queda como estudiado y sus palabras pasan a tu repaso.' : ''}</p><a class="btn btn-sun" href="#/hoy">Ir a mi plan</a></section>`;
    };
    view.innerHTML = `<section class="intro"><div class="done-mark" aria-hidden="true">🧭</div><h1>Examen de ubicación</h1><p>Hasta ${PLACEMENT.length} preguntas, de lo más básico a lo más difícil. Se detiene al encontrar tu punto de inicio. Si no sabes una, no adivines.</p><button class="btn btn-sun" id="s">Comenzar</button><a class="btn btn-ghost" href="#/hoy">Ahora no</a></section>`;
    $('#s').onclick = start;
  },
  avance() {
    const days = [], d = new Date(); d.setHours(12); d.setDate(d.getDate() - 34);
    for (let i = 0; i < 35; i++) { const k = C.today(d); days.push([k, C.S.days[k] || 0]); d.setDate(d.getDate() + 1); }
    const g = C.S.settings.goal, learned = Object.values(C.S.srs).filter((c) => c.i >= 7).length, done = UNITS.filter(C.unitDone).length;
    const errs = Object.entries(C.S.errors).sort((a, b) => b[1].t - a[1].t).slice(0, 8);
    view.innerHTML = head('Mi avance') + `<div class="facts"><div><b>${C.S.xp}</b><span>puntos totales</span></div><div><b>${done}/${UNITS.length}</b><span>unidades</span></div><div><b>${learned}</b><span>palabras firmes</span></div></div>
    <h2 class="sec">Últimas cinco semanas</h2><div class="cal" role="img" aria-label="${days.filter((z) => z[1]).length} días de práctica en las últimas cinco semanas">${days.map(([k, v]) => `<i class="l${!v ? 0 : v >= g ? 3 : v >= g / 2 ? 2 : 1}" title="${k}: ${v} puntos"></i>`).join('')}</div>
    <h2 class="sec">Aciertos por habilidad</h2><div class="skills">${Object.entries(SKILLS).map(([k, t]) => { const s = C.S.skills[k], p = s ? Math.round(s.ok / s.n * 100) : 0; return `<div><span>${t}</span><span class="bar"><i style="width:${p}%"></i></span><b>${s ? p + '%' : 'Sin datos'}</b></div>`; }).join('')}</div>
    <h2 class="sec">Medallas</h2><div class="badges">${C.BADGES.map(([e, t, w, f]) => { const y = f(); return `<div class="badge ${y ? 'y' : ''}"><span aria-hidden="true">${e}</span><b>${t}</b><small>${w}${y ? ' ✓' : ''}</small></div>`; }).join('')}</div>
    <h2 class="sec">Errores recientes</h2>${errs.length ? `<div class="wl">${errs.map(([r]) => { const x = C.fromRef(r), t = x.after || x.q || ''; return `<div>${audioBtn(t)}<span><b lang="en">${esc(t)}</b><small>${esc(r[0] === 'w' ? C.WORDS[r.slice(2)].es : x.why || x.q)}</small></span></div>`; }).join('')}</div><button class="btn" data-a="errors">Practicarlos</button>` : '<p class="muted">Todavía no hay errores guardados.</p>'}`;
  },
  ajustes() {
    const s = C.S.settings, vs = V.englishVoices();
    view.innerHTML = head('Ajustes', '', '#/hoy') + `<div class="ver-box"><div><b>Versión ${C.APP_VERSION}</b><small>Busca e instala la versión más reciente.</small></div>${verBtn('Actualizar ya')}</div><div id="install"></div><div class="form">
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
function review() { const d = C.dueWords().slice(0, 25); if (d.length) return play(d.map(reviewCard), { title: 'Repaso' }); toast(Object.keys(C.S.srs).length ? 'No hay palabras pendientes. Vuelve más tarde.' : 'Primero termina tu primera lección.'); }
const ACT = {
  review, errors: () => { const e = errorItems(12); if (e.length) play(e, { title: 'Cuaderno de errores' }); else toast('Tu cuaderno está vacío.'); },
  scen: () => go('situaciones'), mix: () => (C.learned().length ? play(C.mixed(C.learned(), 12), { title: 'Mezcla sorpresa' }) : toast('Primero termina tu primera lección.')),
  dict: () => (C.learned().length ? play(sents(8, 'dict'), { title: 'Dictado' }) : toast('Primero termina tu primera lección.')),
  talk: () => { if (C.S.settings.mute) toast('Los ejercicios de hablar están desactivados en Ajustes.'); else if (!C.learned().length) toast('Primero termina tu primera lección.'); else play(sents(8, 'speak'), { title: 'Hablar' }); },
};
const sents = (n, k) => sample(learnedSents(), n).map(([l, i]) => C.sentEx(l, i, k));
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
  V.stopAll(); document.body.dataset.page = page; PAGES[page](a); scrollTo(0, 0);
  if (page === 'curso') document.querySelector('.stop.sel')?.scrollIntoView({ block: 'center' });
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
document.querySelectorAll('.nav a').forEach((a) => { a.querySelector('span').innerHTML = NAV[a.getAttribute('href').slice(2)]; });
window.addEventListener('hashchange', route);
route();

// Botón de versión: muestra la versión en uso y, al tocarlo, busca e instala la más reciente.
let swReg = null, updating = false;
function verBtn(label = 'Actualizar') { return `<button class="ver" data-upd aria-label="Versión ${C.APP_VERSION}. ${label}"><b>v${C.APP_VERSION}</b> ↻ ${label}</button>`; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-upd]'); if (b) updateNow(b); });
async function updateNow(btn) {
  if (updating) return;
  if (!swReg) { location.reload(); return; }
  if (swReg.waiting) { swReg.waiting.postMessage('activar'); return; }
  if (!navigator.onLine) { toast('Sin internet. Conéctate para buscar la versión nueva.'); return; }
  updating = true; const old = btn.innerHTML; btn.disabled = true; btn.textContent = 'Buscando…';
  const undo = (msg) => { updating = false; btn.disabled = false; btn.innerHTML = old; if (msg) toast(msg); };
  try { await swReg.update(); } catch { undo('No se pudo revisar. Intenta de nuevo en un momento.'); return; }
  const w = swReg.installing || swReg.waiting;
  if (!w) { undo(`Ya tienes la versión más reciente (v${C.APP_VERSION}).`); return; }
  btn.textContent = 'Descargando…';
  const go = () => { if (w.state === 'installed') w.postMessage('activar'); else if (w.state === 'redundant') undo('No se pudo descargar. Intenta de nuevo.'); };
  w.addEventListener('statechange', go); go();
}

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.register('sw.js').then((r) => {
    swReg = r;
    const ask = (w) => { if (!updating) toast('Hay una versión nueva.', 'Actualizar', () => w.postMessage('activar')); };
    if (r.waiting && had) ask(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); }); });
  }).catch(() => {});
  // Cuando la app ya funciona sin internet, baja las grabaciones de voz que falten.
  navigator.serviceWorker.ready.then(() => setTimeout(() => V.preloadAudio().catch(() => {}), 4000));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
}
