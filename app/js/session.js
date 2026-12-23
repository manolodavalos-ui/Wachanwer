// Sesión a pantalla completa: recorre pantallas y ejercicios, corrige y guarda el avance.
import { S, WORDS, orderEx, esc, shuffle, norm, alignSpeech, checkTyped, addXp, skill, logError, logFix, save, grade, nextInterval, translate, reviewWriting } from './core.js';
import * as V from './speech.js';
import BLOCKS, { FORM_NAMES, pieces, phrase } from '../data/blocks.js';
import { hero } from './art.js';

export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
const BARS = '<i></i><i></i><i></i>';
export const audioBtn = (text, { slow = false, big = false } = {}) => `<button type="button" class="say${big ? ' say-big' : ''}${slow ? ' say-slow' : ''}" data-say="${esc(text)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Escuchar lento' : 'Escuchar'}">${slow ? '🐢' : BARS}</button>`;
// Cualquier botón data-say funciona en toda la app.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  sayOn(b, b.dataset.say, b.dataset.slow ? { rate: 0.6 } : {});
});

// Habla y anima el botón mientras suena.
function sayOn(b, text, opt) {
  document.querySelectorAll('.say.on').forEach((z) => z.classList.remove('on'));
  b?.classList.add('on'); const off = () => b?.classList.remove('on');
  V.speak(text, opt).then(off, off);
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Papelitos al acertar una frase armada o al terminar bien una sesión.
function party(root, from) {
  if (calm() || !from) return;
  const a = root.getBoundingClientRect(), b = from.getBoundingClientRect();
  for (let i = 0; i < 34; i++) {
    const n = el('<i class="bit" aria-hidden="true"></i>'), x = (Math.random() - 0.5) * 340, y = -90 - Math.random() * 190;
    n.style.cssText = `left:${b.left - a.left + b.width / 2}px;top:${b.top - a.top}px;background:${['#ffc531', '#3046dc', '#d2412b', '#2f9d7c'][i % 4]}`;
    root.append(n);
    n.animate([{ transform: 'none' }, { transform: `translate(${x * 0.7}px,${y}px) rotate(200deg)`, easing: 'ease-in' }, { transform: `translate(${x}px,220px) rotate(620deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => n.remove();
  }
}

let current = null;
export const active = () => !!current;
export function endSession() { if (current) { const c = current; current = null; V.stopAll(); c.root.remove(); document.body.classList.remove('in-session'); document.removeEventListener('keydown', c.keys); } }

/* items: ejercicios {t:…}, pantallas {screen(el, next)} o marcas {mark(stats)}.
   Cada uno puede traer section (título) y group (para medir resultados). */
export function startSession(items, { title = 'Práctica', onDone } = {}) {
  endSession();
  const root = el(`<div class="session" role="dialog" aria-label="${esc(title)}"><header class="s-top"><button class="icon-btn" data-x aria-label="Salir de la sesión">${ICON.close}</button><div class="s-mid"><span class="s-sec"></span><div class="bar"><i></i></div></div></header><main class="s-body"></main><footer class="s-foot"></footer></div>`);
  document.body.append(root); document.body.classList.add('in-session');
  const body = root.querySelector('.s-body'), foot = root.querySelector('.s-foot');
  const me = current = { root, keys: null };
  const queue = [...items], stats = { ok: 0, n: 0, xp: 0, wrong: [], groups: {}, muted: S.settings.mute };
  let i = -1;
  me.keys = (e) => {
    if (e.key === 'Escape') return root.querySelector('[data-x]').click();
    if (e.target.matches('textarea')) return;
    if (/^[1-4]$/.test(e.key) && !e.target.matches('input')) body.querySelectorAll('.opt')[e.key - 1]?.click();
    if (e.key === 'Enter' && !e.target.closest('button')) { const b = foot.querySelector('.btn:not([disabled])'); if (b) { e.preventDefault(); b.click(); } }
  };
  document.addEventListener('keydown', me.keys);
  root.querySelector('[data-x]').onclick = () => history.back();

  const xp = (n) => { stats.xp += n; addXp(n); };
  function next() {
    if (current !== me) return;
    V.stopAll(); i++;
    while (i < queue.length) {
      const it = queue[i];
      if (it.mark) { it.mark(stats); i++; } else if (it.t === 'speak' && stats.muted) i++; else break;
    }
    root.querySelector('.bar i').style.width = `${Math.round(Math.min(i, queue.length) / queue.length * 100)}%`;
    body.innerHTML = ''; foot.innerHTML = ''; foot.className = 's-foot'; body.scrollTop = 0;
    if (i >= queue.length) return finish();
    const it = queue[i];
    root.querySelector('.s-sec').textContent = it.again ? 'Una vez más' : it.section || title;
    const wrap = el('<div class="s-item"></div>'); body.append(wrap);
    if (it.screen) it.screen(wrap, { next, foot, xp, stats });
    else RENDER[it.t](it, wrap, { foot, result: (ok, o) => result(it, ok, o), skip: next, mute: () => { stats.muted = true; next(); } });
  }
  function result(it, ok, { note = '', quiet = false } = {}) {
    if (!it.again) {
      stats.n++; if (ok) stats.ok++;
      const g = stats.groups[it.group || ''] || (stats.groups[it.group || ''] = { ok: 0, n: 0 }); g.n++; if (ok) g.ok++;
      skill(it.skill, ok);
    }
    if (ok && it.t === 'order') party(root, body.querySelector('.line'));
    if (ok) { xp(it.again ? 5 : 10); if (!it.again) logFix(it.ref); }
    else { logError(it.ref); save(); if (!it.again) { if (it.ref) stats.wrong.push(it); queue.push({ ...it, again: true }); } }
    const ans = it.after || it.options?.[0] || '';
    foot.className = `s-foot show ${ok ? 'good' : 'bad'}`;
    foot.innerHTML = `<div class="fb" role="status"><strong>${ok ? ['¡Correcto!', '¡Muy bien!', '¡Así es!'][stats.n % 3] : 'Casi. La respuesta es:'}</strong>${ans && (!ok || it.after) && it.t !== 'speak' ? `<p class="fb-ans">${it.after ? audioBtn(it.after) : ''}<span ${it.after ? 'lang="en"' : ''}>${esc(ans)}</span></p>` : ''}${note ? `<p>${note}</p>` : ''}${it.why ? `<p>${esc(it.why)}</p>` : ''}</div><button class="btn">Continuar</button>`;
    const b = foot.querySelector('.btn'); b.onclick = next; b.focus({ preventScroll: true });
    if (it.after && S.settings.auto && !quiet) V.speak(it.after);
  }
  function finish() {
    const pct = stats.n ? Math.round(stats.ok / stats.n * 100) : 100;
    if (!stats.xp) xp(10);
    onDone?.(stats, pct);
    root.querySelector('.s-sec').textContent = 'Terminaste';
    body.append(el(`<div class="s-item done"><div class="done-mark" aria-hidden="true">${pct >= 80 ? '🎉' : '💪'}</div><h2>${pct >= 80 ? '¡Excelente trabajo' : '¡Buen esfuerzo'}${S.settings.name ? ', ' + esc(S.settings.name) : ''}!</h2><div class="done-nums"><div><b>+${stats.xp}</b><span>puntos</span></div>${stats.n ? `<div><b>${pct}%</b><span>aciertos</span></div><div><b>${stats.ok}/${stats.n}</b><span>a la primera</span></div>` : ''}</div>${stats.extra || ''}${stats.wrong.length ? `<p class="muted">Guardé ${stats.wrong.length === 1 ? '1 error' : stats.wrong.length + ' errores'} en tu cuaderno. Volverán en ejercicios distintos hasta que los domines.</p>` : ''}</div>`));
    if (pct >= 80) party(root, body.querySelector('.done-mark'));
    foot.className = 's-foot show';
    foot.innerHTML = '<button class="btn">Terminar</button>';
    foot.querySelector('.btn').onclick = () => history.back();
  }
  next();
}

/* ---------- ejercicios ---------- */
const headOf = (x) => `<p class="ask">${esc(x.head)}</p>`;
const prompt = (x) => `${x.emoji ? `<div class="emo" aria-hidden="true">${x.emoji}</div>` : ''}${x.hide ? `<div class="hear">${audioBtn(x.say, { big: true })}${x.slow ? audioBtn(x.say, { slow: true }) : ''}</div>` : `<div class="q${x.big ? ' q-big' : ''}${x.wrong ? ' q-wrong' : ''}">${x.say ? audioBtn(x.say) : ''}<span>${esc(x.q).replace('___', '<u class="gap">&nbsp;</u>')}</span></div>`}`;

const RENDER = {
  mc(x, w, { result }) {
    w.innerHTML = headOf(x) + prompt(x) + '<div class="opts"></div>';
    const box = w.querySelector('.opts');
    shuffle(x.options).forEach((o, n) => {
      const b = el(`<button class="opt" ${x.enOptions ? 'lang="en"' : ''}><kbd>${n + 1}</kbd><span>${esc(o)}</span></button>`);
      b.onclick = () => {
        const ok = o === x.options[0];
        box.querySelectorAll('.opt').forEach((z) => { z.disabled = true; if (z.querySelector('span').textContent === x.options[0]) z.classList.add('is-ok'); });
        if (!ok) b.classList.add('is-bad');
        result(ok, { note: x.hide ? `<b lang="en">${esc(x.q)}</b>` : '' });
      };
      box.append(b);
    });
    if (x.say) V.speak(x.say);
  },
  type(x, w, { foot, result }) {
    w.innerHTML = `${headOf(x)}${prompt(x)}<input class="field" lang="en" autocomplete="off" autocapitalize="${x.strict ? 'on' : 'off'}" autocorrect="off" spellcheck="false" aria-label="Tu respuesta en inglés" placeholder="Escribe en inglés">`;
    const inp = w.querySelector('input');
    if (x.wrong) inp.value = x.q;
    foot.className = 's-foot show'; foot.innerHTML = '<button class="btn" disabled>Comprobar</button>';
    const b = foot.querySelector('.btn');
    inp.oninput = () => { b.disabled = !inp.value.trim(); };
    if (x.wrong) b.disabled = false;
    b.onclick = () => { const r = checkTyped(x, inp.value); inp.disabled = true; inp.classList.add(r.ok ? 'is-ok' : 'is-bad'); result(r.ok, { note: r.typo ? 'Cuida la ortografía: compara tu respuesta letra por letra.' : '' }); };
    if (matchMedia('(pointer:fine)').matches || x.hide) inp.focus({ preventScroll: true });
    if (x.say) V.speak(x.say);
  },
  order(x, w, { foot, result }) {
    w.innerHTML = `${headOf(x)}${prompt(x)}<div class="line" aria-label="Tu frase" lang="en"></div><div class="bank" lang="en"></div>`;
    const line = w.querySelector('.line'), bank = w.querySelector('.bank');
    foot.className = 's-foot show'; foot.innerHTML = '<button class="btn" disabled>Comprobar</button>';
    const b = foot.querySelector('.btn');
    let mix = shuffle(x.tokens); if (mix.length > 2 && mix.join() === x.tokens.join()) mix = [...mix.slice(1), mix[0]];
    mix.forEach((t) => {
      const tile = el(`<button class="tile">${esc(t)}</button>`);
      tile.onclick = () => { (tile.parentNode === bank ? line : bank).append(tile); b.disabled = !!bank.children.length; };
      bank.append(tile);
    });
    b.onclick = () => {
      const ok = norm([...line.children].map((c) => c.textContent).join(' ')) === norm(x.accept[0]);
      line.querySelectorAll('button').forEach((z) => { z.disabled = true; }); line.classList.add(ok ? 'is-ok' : 'is-bad'); result(ok);
    };
  },
  match(x, w, { result }) {
    w.innerHTML = `${headOf(x)}<div class="match"><div></div><div></div></div>`;
    const [L, R] = w.querySelectorAll('.match > div'); let a = null, b = null, left = x.words.length, miss = 0;
    const pick = (btn, side) => {
      (side ? R : L).querySelectorAll('.sel').forEach((z) => z.classList.remove('sel')); btn.classList.add('sel');
      if (side) b = btn; else { a = btn; V.speak(WORDS[btn.dataset.id].en); }
      if (!a || !b) return;
      const ok = a.dataset.id === b.dataset.id, pair = [a, b]; a = b = null;
      pair.forEach((z) => { z.classList.remove('sel'); z.classList.add(ok ? 'gone' : 'shake'); if (ok) z.disabled = true; else setTimeout(() => z.classList.remove('shake'), 400); });
      if (!ok) { miss++; logError(`w:${pair[0].dataset.id}`); } else if (!--left) result(miss < 2, { note: miss >= 2 ? `Tuviste ${miss} confusiones. Vamos a repetirlo al final.` : '', quiet: true });
    };
    shuffle(x.words).forEach((o) => { const z = el(`<button class="opt" lang="en" data-id="${o.id}">${esc(o.en)}</button>`); z.onclick = () => pick(z, 0); L.append(z); });
    shuffle(x.words).forEach((o) => { const z = el(`<button class="opt" data-id="${o.id}"><span aria-hidden="true">${o.emoji}</span> ${esc(o.es)}</button>`); z.onclick = () => pick(z, 1); R.append(z); });
  },
  speak(x, w, { foot, result, mute }) {
    const rec = V.canRecognize(), tape = V.canRecord();
    w.innerHTML = `${headOf(x)}<div class="q q-say">${audioBtn(x.q)}${audioBtn(x.q, { slow: true })}<span lang="en">${esc(x.q)}</span></div><p class="muted center">${esc(x.es)}</p><div class="mic-zone"></div><p class="mic-msg" role="status"></p>`;
    const zone = w.querySelector('.mic-zone'), msg = w.querySelector('.mic-msg'); let tries = 0;
    const later = () => { foot.className = 's-foot show'; foot.innerHTML = '<button class="btn btn-ghost">Ahora no puedo hablar</button>'; foot.querySelector('button').onclick = mute; };
    later();
    const byEar = () => {
      zone.innerHTML = `<button class="mic" aria-label="Grabar">${ICON.mic}</button>`; msg.textContent = 'Toca para grabarte y compara con el modelo.';
      const m = zone.querySelector('.mic'); let on = false;
      m.onclick = async () => {
        if (!on) {
          try { await V.startRecording(); } catch { msg.textContent = V.listenError('not-allowed'); return; }
          on = true; m.classList.add('on'); msg.textContent = 'Grabando… toca otra vez para terminar.'; return;
        }
        on = false; m.classList.remove('on'); const url = await V.stopRecording(); if (!url) return;
        msg.innerHTML = ''; const a = new Audio(url);
        const c = el('<div class="cmp"><button class="btn btn-soft" data-a>▶ Yo</button><button class="btn btn-soft" data-b>▶ Modelo</button></div>');
        c.querySelector('[data-a]').onclick = () => a.play(); c.querySelector('[data-b]').onclick = () => V.speak(x.q); msg.append(c); a.play();
        foot.innerHTML = '<button class="btn btn-soft" data-n>Aún no se parece</button><button class="btn" data-y>Se parece</button>'; foot.className = 's-foot show two';
        foot.querySelector('[data-n]').onclick = () => { V.speak(x.q, { rate: 0.7 }); msg.textContent = 'Escucha y graba otra vez.'; later(); };
        foot.querySelector('[data-y]').onclick = () => result(true, { quiet: true });
      };
    };
    const byRec = () => {
      zone.innerHTML = `<button class="mic" aria-label="Hablar">${ICON.mic}</button>${tape ? '<button class="link">Grabarme y comparar</button>' : ''}`;
      msg.textContent = 'Toca el micrófono y di la frase.';
      const m = zone.querySelector('.mic'); const alt = zone.querySelector('.link'); if (alt) alt.onclick = byEar;
      m.onclick = async () => {
        if (m.classList.contains('on')) return V.stopListening();
        m.classList.add('on'); msg.textContent = 'Te escucho…';
        try {
          const best = (await V.listen()).map((t) => ({ t, ...alignSpeech(x.q, t) })).sort((p, q) => q.score - p.score)[0];
          if (!w.isConnected) return; tries++;
          const marks = `<span class="marks" lang="en">${best.words.map(([t, ok]) => `<span class="${ok ? 'w-ok' : 'w-bad'}">${esc(t)}</span>`).join(' ')}</span>`;
          if (best.score >= 0.8) { msg.innerHTML = marks; result(true, { quiet: true, note: best.score < 1 ? 'Practica las palabras marcadas en rojo.' : 'Se entendió todo.' }); }
          else {
            msg.innerHTML = `${marks}<br><span class="muted">Entendí: “${esc(best.t)}”. Escucha el modelo e intenta otra vez.</span>`;
            if (tries >= 3) { foot.innerHTML = '<button class="btn">Seguir y practicarla después</button>'; foot.querySelector('button').onclick = () => result(false, { quiet: true, note: 'Esta frase volverá más adelante.' }); }
          }
        } catch (e) { if (w.isConnected) msg.textContent = V.listenError(e.message); }
        m.classList.remove('on');
      };
    };
    if (rec) byRec(); else if (tape) byEar(); else { msg.textContent = 'Este equipo no permite usar el micrófono. Repite la frase en voz alta.'; foot.innerHTML = '<button class="btn">Ya la dije</button>'; foot.querySelector('button').onclick = () => result(true, { quiet: true }); }
    V.speak(x.q);
  },
};

/* ---------- pantallas ---------- */
const go = (foot, label, fn) => { foot.className = 's-foot show'; foot.innerHTML = `<button class="btn">${label}</button>`; foot.querySelector('.btn').onclick = fn; };
export const learnWord = (w, n, total) => ({ screen(root, { next, foot }) {
  root.innerHTML = `<p class="ask">Palabra nueva ${n} de ${total}</p><div class="card-word"><div class="emo">${w.emoji}</div><div class="cw-en" lang="en">${esc(w.en)}</div><div class="cw-es">${esc(w.es)}</div><div class="hear">${audioBtn(w.en, { big: true })}${audioBtn(w.en, { slow: true })}</div></div><div class="ex-line">${audioBtn(w.exEn)}<div><span lang="en">${esc(w.exEn)}</span><small>${esc(w.exEs)}</small></div></div>`;
  go(foot, 'Siguiente', next); V.speak(w.en);
} });
export const reviewCard = (w) => ({ section: 'Repaso', screen(root, { next, foot, xp }) {
  const back = Math.random() < 0.5; // a veces se pregunta del español al inglés
  root.innerHTML = `<p class="ask">${back ? '¿Cómo se dice en inglés?' : '¿Qué significa?'}</p><div class="card-word"><div class="emo">${back ? w.emoji : '🤔'}</div><div class="cw-en" ${back ? '' : 'lang="en"'}>${esc(back ? w.es : w.en)}</div>${back ? '' : `<div class="hear">${audioBtn(w.en, { big: true })}</div>`}<div class="cw-back" hidden></div></div>`;
  if (!back) V.speak(w.en);
  go(foot, 'Ver respuesta', () => {
    const b = root.querySelector('.cw-back'); b.hidden = false;
    b.innerHTML = `<div class="cw-es" ${back ? 'lang="en"' : ''}>${esc(back ? w.en : w.es)}</div><div class="ex-line">${audioBtn(w.exEn)}<div><span lang="en">${esc(w.exEn)}</span><small>${esc(w.exEs)}</small></div></div>`;
    root.querySelector('.emo').textContent = w.emoji; if (back) V.speak(w.en);
    const c = S.srs[w.id] || { i: 0, e: 2.3 };
    const lab = (g) => { const d = nextInterval(c, g); return g === 0 ? '10 min' : d === 1 ? '1 día' : `${d} días`; };
    foot.className = 's-foot show grades'; foot.innerHTML = ['Otra vez', 'Difícil', 'Bien', 'Fácil'].map((t, g) => `<button class="grade g${g}"><b>${t}</b><small>${lab(g)}</small></button>`).join('');
    foot.querySelectorAll('button').forEach((z, g) => { z.onclick = () => { grade(w.id, g); skill('vocab', g > 0); if (g === 0) logError(`w:${w.id}`); xp(3); next(); }; });
  });
} });
// Bloques de color que se mueven al cambiar la forma de la frase.
const KIND = { s: 'persona', v: 'verbo', a: 'auxiliar', c: 'dato', y: 'sí', w: 'pregunta', n: 'cantidad', t: 'hay' };
export const hasBlocks = (id) => !!BLOCKS[id];
export const blocksHtml = (id) => `<div class="blocks" data-blocks="${id}"><div class="pick" data-who role="group" aria-label="Ejemplo"></div><div class="stage"><div class="sent" lang="en" aria-live="polite"></div><div class="stage-f"><button type="button" class="say" data-hear aria-label="Escuchar la frase">${BARS}</button><p><b data-es></b><small data-rule></small></p></div></div><div class="pick" data-form role="group" aria-label="Tipo de frase"></div></div>`;
export function wireBlocks(root) {
  root.querySelectorAll('[data-blocks]').forEach((box) => {
    const d = BLOCKS[box.dataset.blocks], q = (s) => box.querySelector(s), sent = q('.sent');
    let who = 0, form = d.forms[0];
    const text = () => phrase(d.who[who][1][form][0]);
    const draw = () => {
      const old = {}; [...sent.children].forEach((b) => { old[b.dataset.k] = b.getBoundingClientRect(); });
      const [row, es] = d.who[who][1][form];
      sent.innerHTML = pieces(row).map(([k, t, end]) => { const cut = end.match(/^(.*?)([.?,]?)$/); return `<span class="blk k-${k}" data-k="${k}">${esc(t)}${end ? `<u>${esc(cut[1])}</u>${cut[2]}` : ''}<small lang="es">${KIND[k]}</small></span>`; }).join('');
      if (!calm() && Object.keys(old).length) [...sent.children].forEach((b) => {
        const o = old[b.dataset.k], n = b.getBoundingClientRect();
        if (!o) { b.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }); return; }
        const x = o.left - n.left, y = o.top - n.top;
        if (x || y) b.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x / 2}px,${y / 2 - ('va'.includes(b.dataset.k) ? 46 : 0)}px)` }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out' });
      });
      q('[data-es]').textContent = es; q('[data-rule]').textContent = d.rules[form];
      box.querySelectorAll('[data-who] button').forEach((b, i) => b.setAttribute('aria-pressed', i === who));
      box.querySelectorAll('[data-form] button').forEach((b, i) => b.setAttribute('aria-pressed', d.forms[i] === form));
    };
    q('[data-who]').innerHTML = d.who.map(([n]) => `<button type="button" ${/^(Uno|Varios)$/.test(n) ? '' : 'lang="en"'}>${esc(n)}</button>`).join('');
    q('[data-form]').innerHTML = d.forms.map((f) => `<button type="button">${esc(d.names?.[f] || FORM_NAMES[f])}</button>`).join('');
    q('[data-form]').hidden = d.forms.length < 2;
    box.querySelectorAll('[data-who] button').forEach((b, i) => { b.onclick = () => { who = i; draw(); }; });
    box.querySelectorAll('[data-form] button').forEach((b, i) => { b.onclick = () => { form = d.forms[i]; draw(); sayOn(q('[data-hear]'), text()); }; });
    q('[data-hear]').onclick = () => sayOn(q('[data-hear]'), text());
    draw();
  });
}
export const blocksScreen = (l) => ({ screen(root, { next, foot }) { root.classList.add('reading'); root.innerHTML = `<h2>${esc(BLOCKS[l.id].title)}</h2>${blocksHtml(l.id)}<p class="muted">Cambia las opciones y escucha cada frase.</p>`; wireBlocks(root); go(foot, 'Continuar', next); } });
export const blockAsks = (l) => (BLOCKS[l.id]?.ask || []).map(([en, es]) => ({ ...orderEx(en, es), head: /\?$/.test(en) ? 'Arma la pregunta' : 'Arma la frase' }));
export const grammarHtml = (g) => `<h2>${esc(g.title)}</h2><p class="lead">${esc(g.intro)}</p>${g.table ? `<div class="tbl-wrap"><table class="tbl"><thead><tr>${g.table[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${g.table.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}${g.points.map(([h, p, ex]) => `<section class="pt"><h3>${esc(h)}</h3>${p ? `<p>${esc(p)}</p>` : ''}${ex.map(([en, es]) => `<div class="ex-line">${audioBtn(en)}<div><span lang="en">${esc(en)}</span><small>${esc(es)}</small></div></div>`).join('')}</section>`).join('')}<aside class="tip"><b>Ojo:</b> ${esc(g.tip)}</aside>`;
// Portada de la lección: qué vas a poder hacer al terminar.
export const lessonIntro = (l) => ({ section: l.unit.label, screen(root, { next, foot }) {
  root.innerHTML = `<div class="intro-l">${hero(l.unit.id)}<p class="ask">Lección ${l.i + 1} de ${l.unit.lessons.length} · ${esc(l.unit.title)}</p><h2>${esc(l.title)}</h2><p class="lead">${esc(l.goal)}</p><p class="muted">${l.words.length} palabras nuevas, una explicación corta y práctica.${l.n ? ' Primero, un repaso rápido de lo anterior.' : ''}</p></div>`;
  go(foot, 'Empezar', next);
} });
export const grammarScreen = (g) => ({ screen(root, { next, foot }) { root.classList.add('reading'); root.innerHTML = grammarHtml(g); go(foot, 'Entendido, a practicar', next); } });

export const dialogueScreen = (d) => ({ screen(root, { next, foot }) {
  const names = [...new Set(d.lines.map((l) => l[0]))];
  root.classList.add('reading');
  root.innerHTML = `<h2>${esc(d.title)}</h2><p class="lead">${esc(d.setting)}</p><div class="ctl"><button class="btn btn-sun" data-p>${ICON.play} Escuchar todo</button><button class="btn btn-soft" data-l>🐢 Lento</button></div><div class="ctl"><label class="sw"><input type="checkbox" data-t> Mostrar texto</label><label class="sw"><input type="checkbox" data-e> Mostrar traducción</label></div><div class="dlg no-text no-es">${d.lines.map(([who, en, es], i) => `<div class="turn ${names.indexOf(who) ? 'r' : ''}" data-i="${i}"><b>${esc(who)}</b><div class="bub">${audioBtn(en)}<div><span class="t-en" lang="en">${esc(en)}</span><small class="t-es">${esc(es)}</small></div></div></div>`).join('')}</div><p class="muted">Primero escucha sin leer. Luego muestra el texto y vuelve a escuchar.</p>`;
  const box = root.querySelector('.dlg');
  root.querySelector('[data-t]').onchange = (e) => box.classList.toggle('no-text', !e.target.checked);
  root.querySelector('[data-e]').onchange = (e) => box.classList.toggle('no-es', !e.target.checked);
  const play = async (rate) => {
    for (const [i, [who, en]] of d.lines.entries()) {
      box.querySelectorAll('.on').forEach((z) => z.classList.remove('on'));
      const t = box.querySelector(`[data-i="${i}"]`); t.classList.add('on'); t.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const ok = await V.speak(en, { rate, role: names.indexOf(who) ? 1 : 0 });
      if (!ok || !root.isConnected) break;
    }
    box.querySelectorAll('.on').forEach((z) => z.classList.remove('on'));
  };
  root.querySelector('[data-p]').onclick = () => play(S.settings.rate);
  root.querySelector('[data-l]').onclick = () => play(0.65);
  go(foot, 'Contestar preguntas', next);
} });

export const storyScreen = (s) => ({ screen(root, { next, foot }) {
  root.classList.add('reading');
  const tokens = (t) => t.split(/(\s+)/).map((x) => (/[a-z]/i.test(x) ? `<button class="tok" data-w="${esc(x)}">${esc(x)}</button>` : x)).join('');
  root.innerHTML = `<h2 lang="en">${esc(s.title)}</h2><p class="lead">Toca una palabra para ver qué significa y oírla.</p><div class="story" lang="en">${s.text.map(([en, es]) => `<p>${audioBtn(en)}<span>${tokens(en)}<small lang="es" class="t-es">${esc(es)}</small></span></p>`).join('')}</div><label class="sw"><input type="checkbox" data-e> Mostrar traducción</label><div class="gloss" role="status" hidden></div>`;
  const st = root.querySelector('.story'), gl = root.querySelector('.gloss'); st.classList.add('no-es');
  root.querySelector('[data-e]').onchange = (e) => st.classList.toggle('no-es', !e.target.checked);
  st.onclick = (e) => {
    const b = e.target.closest('.tok'); if (!b) return;
    st.querySelectorAll('.tok.on').forEach((z) => z.classList.remove('on')); b.classList.add('on');
    const w = b.dataset.w.replace(/^[^\w]+|[^\w]+$/g, ''); V.speak(w);
    gl.hidden = false; gl.innerHTML = `<b lang="en">${esc(w)}</b> ${esc(translate(w) || 'nombre propio')}`;
  };
  go(foot, 'Contestar preguntas', next);
} });

export const writeScreen = (u) => ({ screen(root, { next, foot, xp }) {
  const w = u.writing; root.classList.add('reading');
  root.innerHTML = `<p class="ask">Escribe en inglés</p><h2>${esc(w.prompt)}</h2><div class="chips" lang="en">${w.starters.map((s) => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div><textarea class="field" rows="6" lang="en" spellcheck="false" aria-label="Tu texto en inglés" placeholder="Toca una frase de arriba para empezar">${esc(S.writings[u.id] || '')}</textarea><div class="rev" role="status"></div>`;
  const ta = root.querySelector('textarea'), rev = root.querySelector('.rev'); let paid = false;
  root.querySelector('.chips').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + b.dataset.s.replace(/…\??/, ' '); ta.focus(); };
  const review = () => {
    const r = reviewWriting(ta.value, w);
    if (ta.value.trim()) { S.writings[u.id] = ta.value.slice(0, 4000); save(); }
    rev.innerHTML = `<ul class="checks">${r.checks.map(([t, ok]) => `<li class="${ok ? 'y' : 'n'}">${esc(t)}</li>`).join('')}</ul>${r.tips.length ? `<h3>Para mejorar</h3><ul>${r.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<details><summary>Ver un ejemplo</summary><div class="ex-line">${audioBtn(w.model)}<span lang="en">${esc(w.model)}</span></div></details><p class="muted">Esta revisión detecta errores frecuentes, no todos.</p>`;
    if (r.ok && !paid) { paid = true; xp(30); skill('write', !r.tips.length); save(); }
    foot.className = 's-foot show two'; foot.innerHTML = '<button class="btn btn-soft" data-r>Revisar otra vez</button><button class="btn" data-n>Continuar</button>';
    foot.querySelector('[data-r]').onclick = review; foot.querySelector('[data-n]').onclick = next; rev.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  go(foot, 'Revisar mi texto', review);
} });
export const labScreen = (l) => ({ screen(root, { next, foot }) {
  root.classList.add('reading');
  root.innerHTML = `<h2 lang="en">${esc(l.title)}</h2><p class="lead">${esc(l.tip)}</p><div class="pairs">${l.pairs.map(([a, ae, b, be]) => `<div class="pair"><div>${audioBtn(a)}<span><b lang="en">${esc(a)}</b><small>${esc(ae)}</small></span></div><div>${audioBtn(b)}<span><b lang="en">${esc(b)}</b><small>${esc(be)}</small></span></div></div>`).join('')}</div><p class="muted">Escucha cada par varias veces y repite en voz alta.</p>`;
  go(foot, 'Probar mi oído', next);
} });
