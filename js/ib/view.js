/* ============================================================
   view.js — "From glucose to ATP", the IB view of the Y7 cell game's respiration (5 Nov 2026).
   Daniel, 5 Nov 2026: "once everything is answered correctly related to the mitochondria, you should allow the students
   to go into kind of separate window ... it needs to be big enough, or actually I will use this animation later on";
   "recreate the whole process from, when you get the glucose to when it enters the cell ... what happens inside the
   cytosol and what happens in the mitochondria"; "within one single place, you can explore everything and understand
   every single term ... your choice where you want to go"; "why every single step happens ... not just memorize, but
   understand the story".
   So: one view that fills the window, opened from the game (openIB, over the whole page; it closes back to the place the
   pupil was) or at its own address (glucose-to-atp/, for an IB lesson). Its chapters are tabs along the top; each chapter
   is a 3D picture with steps that wait for Next (memory animations-wait-for-the-reader), names on the picture on level
   lines shown only when the picture is at rest, glucose's carbons numbered on their atoms, every size true (the camera
   zooms; a scale bar), each paragraph marked with its level (SL and HL / HL only / beyond the IB guide), new words a press
   away (the one KS3 glossary, with Korean and Chinese), and Explore paths the pupil chooses (NAD, FAD, coenzyme A …).
   Each chapter's picture is its own module (ch0.js …), fetched when it opens; its words are in text.js.
   A chapter module: build(stage, kit) → { group, knobs (numbers that say everything about the picture), views (camera
   views; the knob `cam` moves between them), steps [{ phases: [{ to: {knob: value}, ms, lin }], labs: {name: 1 | 2} }],
   labels {name: {html, side, pts()}}, draw(K, t, dt), nums(K) (glucose's carbons to number), pick(ray) (a press on the
   picture), dispose() }. Any step can be shown from its start (Back, Replay, a jump): the knobs at the start of step k are
   the first knobs with every earlier phase applied, so nothing ever depends on how the pupil got there.
   19 Nov 2026 (Daniel's rule for the IB views, memory teach-on-the-picture: about 49 words on show, no guide line
   folded): a step may have `cards` (text.js): a guide line that says what ONE named part is stands in that name's card.
   A name with a card is a button with a ring (on the picture, and again under the step's words, so a name with no room
   on a phone's picture can still be pressed); pressed, its card opens under the words, the name is ticked and counted
   ("1 of 2 found": found.js). A step may have a count that is drawn again while the picture moves (`live`, chapter 1's
   oxygen: flow.js). With Reduce motion a step is one still; where something travels, the step says so (`arrow`) and an
   arrow shows its way, on no name. A phone may have its own names and its own framing of a view (`labsN`, `atN`).
   Checks: tools/ib-check.mjs.
   ============================================================ */
import * as THREE from '../vendor/three/build/three.module.min.js?v=0.185.1';
import { makeStage, smooth, V, glow } from './stage.js?v=202611302050';
import { CHAPTERS, EXPLORE, LEVELS } from './text.js?v=202611302050';
import { level, levelSwitch, skip, hlOnly, hlNote, fit } from '../game/iblevel.js?v=202611302050';
import { marks, codesOf } from './mark.js?v=202611302050';      /* (a visit from the IB map marks its sentence) */
import { found, learn } from './found.js?v=202611302050';        /* (which names with a card have been opened) */
/* the IB level (js/game/iblevel.js; Daniel, 16 Nov 2026: "there is no SL HL toggle … my SL students … are struggling"): its
   switch in the header; at SL the HL lines are hidden, a chapter or step of HL lines only is marked HL on its button, and
   Next and Back go past it (the link reaction and the Krebs cycle are HL only); it opens when its button is pressed */
const slSkips = C => level() === 'sl' && hlOnly(C);
/* the picture stands above the words, and is low (css/ib.css: a phone, a narrow window, a tablet held upright): a step's own names
   and a view's own framing for a small picture apply (`labsN`, `atN`), and a board stands under the words */
const stacked = () => matchMedia('(max-width: 860px), (max-aspect-ratio: 4/5)').matches;

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k, d) { try { const v = localStorage.getItem('cellgame.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cellgame.' + k, JSON.stringify(v)); } catch (e) { /* a private window: this visit only */ } }
};
const params = new URLSearchParams(location.search);
/* ?ibstill (the tests): every move jumps and the holds go; Reduce motion: every move jumps, but each hold is still shown for
   its time, its names on a still picture (Daniel, 9 Nov 2026: "Nothing should disappear") */
const TEST = params.has('ibstill');
const FAST = TEST || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let numsNow = null;     /* the carbon numbers the step on show names (show(), below) */

/* a paragraph's level chip: [sl], [hl], [x], with an IB code after it ([hl C1.2.8]) */
const para = p => {
  /* a tag may carry several codes, or a range: [hl C1.2.8, C1.2.12], [hl C1.2.11–16] */
  const m = /^\[(sl|hl|x)(?:\s+([A-Z][0-9.]+(?:[–-][0-9.]+)?(?:,\s*[A-Z][0-9.]+(?:[–-][0-9.]+)?)*))?\]\s*/.exec(p);
  if (!m) return `<p>${p}</p>`;
  const L = LEVELS[m[1]];
  return `<p class="lvp lvp--${m[1]}"><span class="lv lv--${m[1]}" title="">${esc(L.name)}${m[2] ? ` <i>${esc(m[2])}</i>` : ''}</span> ${p.slice(m[0].length)}</p>`;
};
function paras(t) {
  /* [!] a step's plain first line: what happens, where, and why (no chip); [x+] detail beyond the guide that the story does
     not need, folded under "More detail" at the step's end (it may carry a tag of its own: [x+] [hl B1.2.11] …)
     (14 Nov 2026, text.js 'x-insulin') */
  const one = para;
  const main = [], more = [];
  fit(t).split('\n').forEach(p => {
    if (p.startsWith('[!] ')) main.push(`<p class="lvp lvp--lead">${p.slice(4)}</p>`);
    else if (p.startsWith('[x+] ')) { const r = p.slice(5); more.push(one(/^\[(sl|hl|x)[\s\]]/.test(r) ? r : '[x] ' + r)); }
    else main.push(one(p));
  });
  return main.join('') + (more.length ? `<details class="ibv__more"><summary>More detail</summary>${more.join('')}</details>` : '');
}

/* where the chapter happens, on a small map (the same places as chapter 0's) */
function miniMap(where) {
  const on = w => (where === 'all' || where === w || (w === 'mito' && ['inner', 'matrix'].includes(where))) ? ' on' : '';
  return `<svg class="ibv__mm" viewBox="0 0 220 120" role="img" aria-label="Where this chapter happens: ${esc(where)}">
    <rect x="2" y="2" width="216" height="72" rx="12" class="mm-cyt${on('cytosol')}"/>
    <rect x="2" y="88" width="216" height="30" rx="14" class="mm-cap${on('blood')}"/>
    <ellipse cx="40" cy="103" rx="15" ry="8" class="mm-rbc"/><ellipse cx="110" cy="103" rx="15" ry="8" class="mm-rbc"/><ellipse cx="180" cy="103" rx="15" ry="8" class="mm-rbc"/>
    <line x1="2" y1="80" x2="218" y2="80" class="mm-mem${on('membrane')}"/>
    <circle cx="48" cy="42" r="13" class="mm-gly${on('cytosol')}"/>
    <rect x="96" y="20" width="108" height="42" rx="21" class="mm-om${on('mito')}"/>
    <rect x="104" y="27" width="92" height="28" rx="14" class="mm-mx${on('matrix')}"/>
    <path d="M112 30 v12 M124 52 v-12 M136 30 v12 M148 52 v-12 M160 30 v12 M172 52 v-12 M184 30 v12" class="mm-im${on('inner')}"/>
  </svg>`;
}

/* ---------------- key words: the meaning opens where you are ---------------- */
function termsIn(root, tipHost) {
  const G = window.KS3_GLOSSARY;
  root.querySelectorAll('dfn[data-w]').forEach(d => {
    const w = G && G.by[d.dataset.w];
    if (!w) { console.warn('From glucose to ATP: the glossary has no ' + d.dataset.w); d.replaceWith(document.createTextNode(d.textContent)); return; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ibv-term'; b.dataset.w = d.dataset.w; b.innerHTML = d.innerHTML;
    b.setAttribute('aria-label', d.textContent + ': show its meaning'); d.replaceWith(b);
    /* a button is laid out as a block in the line, so a line could end between "(" and the word: the characters that
       touch it ("(", ").", ",") go with it into one piece that never breaks */
    const pre = b.previousSibling, post = b.nextSibling;
    const a = pre && pre.nodeType === 3 ? /\S+$/.exec(pre.data) : null, z = post && post.nodeType === 3 ? /^\S+/.exec(post.data) : null;
    if (a || z) {
      const nw = document.createElement('span'); nw.className = 'ibv-nw'; b.replaceWith(nw);
      if (a) { pre.data = pre.data.slice(0, a.index); nw.append(a[0]); }
      nw.append(b);
      if (z) { post.data = post.data.slice(z[0].length); nw.append(z[0]); }
    }
  });
}

/* how to say a key word (Daniel, 9 Nov 2026: "find the audios from the Cambridge website for all words here ... hydrophobic
   ... when I click on it, it doesn't allow me the option to listen to it"): js/say.js (labs-shared/say/say.js, copied here
   by tools/practicals-sync.mjs; the game's page and glucose-to-atp/ both load it), the same lines as the game's (core.js
   sayHtml): a word it knows whole gives one line, its spelling guide and the Cambridge Dictionary's UK and US recordings
   (or one Wikimedia Commons recording); a phrase gives a named line for each hard word in it (ATP synthase: ATP, synthase).
   A press plays and never closes the meaning (say.js hears it first); in the game the music pauses while a word plays. */
function sayHtml(w) {
  const S = window.Say; if (!S || !w) return '';
  const name = String(w.en).replace(/\s*\([^)]*\)/g, '').trim(), list = S.words(name);
  if (!list.length) return '';
  const whole = list.length === 1 && list[0].toLowerCase() === name.toLowerCase();
  return '<div class="says">' + list.map(x => whole ? S.html(x) : `<div class="says__r"><span class="says__w">${esc(x)}</span>${S.html(x)}</div>`).join('') + '</div>';
}

/* in the game, the view brings its own styles (the game's page does not load them) */
function styles() {
  let l = document.querySelector('link[data-ibcss]');
  if (!l) {
    l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ibcss = '1';
    l.href = new URL('../../css/ib.css?v=202611302050', import.meta.url).href; document.head.appendChild(l);
  }
  return l;
}
/* each chapter's code, fetched once; a failure is not kept: the next try fetches it again, under a new address so that
   the browser cannot answer with its failure (the stamp tool keeps this ?v=) */
const mods = {}, modFails = {};
function chapterModule(def) {
  const k = def.mod;
  return mods[k] || (mods[k] = import('./' + k + '.js?v=202611302050' + (modFails[k] ? '&r=' + modFails[k] : ''))
    .catch(e => { delete mods[k]; modFails[k] = (modFails[k] || 0) + 1; throw e; }));
}
/* the game calls this when a place's IB door first shows, never before: the view's code, its styles and its map arrive
   while the pupil reads, so the door then opens at once (the audit, 5 Nov 2026: 0.6 s with nothing to see) */
export function warm() { styles(); chapterModule(CHAPTERS[0]).catch(() => {}); }

export function openIB({ mount = document.body, inGame = false, start = null, onClose = null, mark = null, backLabel = '← Back to the game' } = {}) {
  /* (the way back: its first words give way on a narrow bar, as they always did) */
  const backTo = /^← Back to the (.+)$/.exec(backLabel || ''), backHtml = backTo ? `← <span>Back to the </span>${esc(backTo[1])}` : esc(backLabel);
  const css = styles();
  const root = document.createElement('div');
  root.className = 'ibv' + (inGame ? ' ibv--game' : '');
  root.setAttribute('role', inGame ? 'dialog' : 'main'); if (inGame) root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'ibv-h');
  const chBtns = CHAPTERS.map((C, i) => `<button type="button" class="ibv__tab${C.soon ? ' is-soon' : ''}" data-ch="${i}"${C.soon ? ' aria-disabled="true"' : ''}${hlOnly(C) ? ' data-hlo=""' : ''}><b>${esc(C.n)}</b><span>${esc(C.short)}</span></button>`).join('');
  root.innerHTML = `
    <header class="ibv__top">
      <div class="ibv__id"><p class="ibv__eyebrow">IB Biology · C1.2 Cell respiration</p><h1 id="ibv-h">From glucose to ATP</h1>
        <p class="ibv__by">Made by Dr Daniel Mompel Riera</p></div>
      <nav class="ibv__tabs" aria-label="Chapters">${chBtns}</nav>
      <div class="ibv__tools">
        <button type="button" class="ibv__tool ibv__wbtn" aria-expanded="false">Words</button>
        <button type="button" class="ibv__tool ibv__full" aria-label="Full screen">⛶<span> Full screen</span></button>
        ${inGame ? `<button type="button" class="ibv__tool ibv__home ibv__close">${backHtml}</button>` : '<a class="ibv__tool ibv__home" href="../">← <span>The cell </span>game</a>'}
      </div>
    </header>
    <div class="ibv__main">
      <div class="ibv__stage">
        <p class="ibv__pic" aria-live="polite" hidden></p>
        <div class="ibv__board" hidden></div>
        <div class="ibv__paper" hidden></div>
        <div class="ibv__veil is-on is-first" aria-hidden="true"></div>
        <p class="ibv__wait" hidden>Loading the measured shapes…</p>
        <svg class="ibv__arrow" aria-hidden="true"></svg>
      </div>
      <aside class="ibv__panel" aria-label="The steps">
        <div class="ibv__where"><div class="ibv__mmwrap"></div><div><p class="ibv__chn"></p><h2 class="ibv__cht"></h2></div></div>
        <button type="button" class="ibv__up" hidden></button>
        <div class="iblv-cline"><p class="ibv__count" aria-live="polite"></p><div class="ibv__lvl">${levelSwitch()}</div></div>
        <nav class="ibv__steps" aria-label="The steps of this part"></nav>
        <div class="ibv__text" aria-live="polite"></div>
        <div class="ibv__find" hidden></div>
        <div class="ibv__xs"></div>
        <div class="ibv__do">
          <button type="button" class="ibv__back" aria-label="The step before">← Back</button>
          <button type="button" class="ibv__replay" aria-label="Show this step again">↺ Again</button>
          <button type="button" class="ibv__next">Next step →</button>
        </div>
        <div class="iblv-foot">${levelSwitch()}</div>
        <details class="ibv__legend"><summary>What the coloured tags mean</summary>
          <p><span class="lv lv--sl">SL and HL</span> ${esc(LEVELS.sl.long)}.</p>
          <p><span class="lv lv--hl">HL only</span> ${esc(LEVELS.hl.long)}.</p>
          <p><span class="lv lv--x">Beyond the IB guide</span> ${esc(LEVELS.x.long)}.</p>
          <p>The codes (C1.2.8 …) are the IB guide's own numbers for each statement.</p></details>
      </aside>
    </div>
    <aside class="ibv__wb" hidden aria-label="Words"><div class="ibv__wbtop"><h2>Words</h2><button type="button" class="ibv__wbx" aria-label="Close the words">×</button></div>
      <div class="ibv__langs" role="group" aria-label="Translations"><button type="button" data-l="all">한국어 + 中文</button><button type="button" data-l="ko" lang="ko">한국어</button><button type="button" data-l="zh" lang="zh-Hans">中文</button><button type="button" data-l="en">English only</button></div>
      <div class="ibv__wblist"></div></aside>`;
  mount.appendChild(root);
  const unmark = marks(root, mark || (start && start.mark));
  /* shown only once its styles are there (the audit: its first opening in the game had shown it unstyled for 10 frames) */
  if (!css.sheet) {
    root.style.visibility = 'hidden';
    const on = () => { root.style.visibility = ''; };
    css.addEventListener('load', on, { once: true }); css.addEventListener('error', on, { once: true }); setTimeout(on, 4000);
  }
  if (inGame) document.documentElement.classList.add('ibv-open');
  const $ = s => root.querySelector(s), $$ = s => Array.from(root.querySelectorAll(s));
  const stageEl = $('.ibv__stage'), textEl = $('.ibv__text'), countEl = $('.ibv__count'), nextB = $('.ibv__next'), backB = $('.ibv__back'), againB = $('.ibv__replay');
  const picEl = $('.ibv__pic'), waitEl = $('.ibv__wait'), boardEl = $('.ibv__board'), paperEl = $('.ibv__paper'), stepsEl = $('.ibv__steps'), upB = $('.ibv__up');
  const keyEl = document.createElement('div'); keyEl.className = 'ibv__key'; keyEl.hidden = true; $('.ibv__stage').appendChild(keyEl);
  const veilEl = $('.ibv__veil');

  /* ---------------- the stage, and the knobs that drive it ---------------- */
  let scene = null, K = {}, tw = null, drag = { yaw: 0, pitch: 0, on: false }, liveFn = null, liveHtml = null;
  const stage = makeStage(stageEl, { onFrame, calm: FAST, onPart: true });
  function onFrame(t, dt) {
    if (!scene || warming) return;
    if (tw) {
      const k = tw.ms ? Math.min(1, (performance.now() - tw.t0) / tw.ms) : 1, e = k * k * (3 - 2 * k);
      for (const n in tw.to) K[n] = tw.from[n] + (tw.to[n] - tw.from[n]) * (tw.lin && tw.lin.includes(n) ? k : e);
      if (k >= 1) { const d = tw.done; tw = null; d(); }
    }
    if (scene.views && K.cam != null) {
      /* a camera move goes straight from the view it starts at to the view it ends at (never through the views between) */
      const VW = scene.views, clampI = x => Math.max(0, Math.min(VW.length - 1, Math.round(x)));
      /* a view that says what it must hold stands as far back as this screen needs (stage.js fitView) */
      /* (a phone's picture is lower and has the key and the scale bar along its foot: a view may look at another point there, `atN`,
         and from another distance, `distN`: 30 Nov 2026, the path "noradrenaline and its receptor", whose names of the two
         sides need room beside the proteins) */
      const vw = i => { const w = VW[i].fit ? Object.assign({}, VW[i], stage.fitView(VW[i])) : VW[i]; return stacked() && (w.atN || w.distN) ? Object.assign({}, w, w.atN && { at: w.atN }, w.distN && { dist: w.distN }) : w; };
      let v;
      if (tw && tw.to.cam != null && tw.from.cam !== tw.to.cam) { const a = clampI(tw.from.cam), b = clampI(tw.to.cam), f = (K.cam - tw.from.cam) / (tw.to.cam - tw.from.cam); v = stage.between(vw(a), vw(b), Math.max(0, Math.min(1, f))); }
      else { const c = clampI(K.cam), w = vw(c); v = { at: w.at.clone(), dist: w.dist, lens: w.lens, dir: w.dir.clone(), up: w.up.clone() }; }
      /* the pupil may turn the picture a little (a drag), round the point looked at */
      if (drag.yaw || drag.pitch) {
        const q = new THREE.Quaternion().setFromAxisAngle(v.up, drag.yaw), side = new THREE.Vector3().crossVectors(v.up, v.dir).normalize();
        q.multiply(new THREE.Quaternion().setFromAxisAngle(side, drag.pitch));
        v.dir = v.dir.clone().applyQuaternion(q);
      }
      /* a chapter may come closer on a phone, so that its carbon numbers show (the expert review); not one with an overview,
         whose close-up below the band is already as short as a laptop's (6 Nov 2026: the zoom put molecules outside it) */
      if (scene.narrowZoom && stage.W < 560 && !scene.overview) v.dist *= scene.narrowZoom;
      stage.setView(v);
    }
    scene.draw(K, t, dt);
    /* a step's count, drawn again as the picture moves (chapter 1's oxygen) */
    if (liveFn) { const h = liveFn(K); if (h !== liveHtml) { liveHtml = h; boardEl.innerHTML = h; } }
    /* the atoms no name may cover (a chapter of molecules) */
    stage.setAvoid(scene.avoid ? scene.avoid() : []);
    /* the carbon numbers the step names (a step's nums: 'all' or a list; none without), and any charges; the others are
       passed marked off, so that stage.js knows where each molecule's middle is (it shows numbers only where they can be read) */
    stage.setNums(scene.nums ? scene.nums(K).map(it => it.cls || numsNow === 'all' || (Array.isArray(numsNow) && numsNow.includes(+it.n)) ? it : Object.assign({ off: true }, it)) : []);
    /* no name stands on the board, the key, the hint, or on what the chapter marks (the Krebs wheel's seat names) */
    const ko = [];
    /* (the board only while it stands ON the picture. Where the picture is above the words, the board is under the words
       and scrolls with them: as the words scrolled, its place passed behind the picture and the names moved away from
       it. Found on 30 Nov 2026 at the insulin path's last step on a phone, when a button under its words made them longer) */
    if (!boardEl.hidden && boardEl.parentNode === stageEl) { const b = boardEl.getBoundingClientRect(), s0 = stageEl.getBoundingClientRect(); if (b.width) ko.push({ l: b.left - s0.left, r: b.right - s0.left, t: b.top - s0.top, b: b.bottom - s0.top }); }
    if (!keyEl.hidden) { const b = keyEl.getBoundingClientRect(), s0 = stageEl.getBoundingClientRect(); if (b.width) ko.push({ l: b.left - s0.left, r: b.right - s0.left, t: b.top - s0.top, b: b.bottom - s0.top }); }
    if (!picEl.hidden) { const b = picEl.getBoundingClientRect(), s0 = stageEl.getBoundingClientRect(); if (b.width) ko.push({ l: b.left - s0.left, r: b.right - s0.left, t: b.top - s0.top, b: b.bottom - s0.top }); }
    if (scene.keepOut) ko.push(...scene.keepOut());
    stage.setKeepOut(ko);
    if (!drag.on && (drag.yaw || drag.pitch) && drag.home) { drag.yaw *= 0.86; drag.pitch *= 0.86; if (Math.abs(drag.yaw) + Math.abs(drag.pitch) < 1e-3) { drag.yaw = drag.pitch = 0; drag.home = false; } }
  }
  const tweenTo = (ph) => new Promise(res => {
    const from = {}; Object.keys(ph.to).forEach(n => { from[n] = K[n] != null ? K[n] : ph.to[n]; });
    tw = { from, to: ph.to, ms: FAST ? 0 : (ph.ms != null ? ph.ms : 1600), lin: ph.lin, t0: performance.now(), done: res };
  });
  const phasesOf = st => st.phases || (st.to ? [st] : []);
  function knobsAfter(k) {
    const S = Object.assign({}, scene.knobs);
    for (let j = 0; j <= k; j++) for (const ph of phasesOf(scene.steps[j])) Object.assign(S, ph.to);
    return S;
  }

  /* ---------------- chapters and steps ---------------- */
  let ci = -1, si = 0, token = 0, xRet = null, steps = [], C = null, loading = false, warming = false;
  const saved = store.get('ib', {});
  const frames = n => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  /* a new picture's colours (shaders) are made before it shows, and those of every part that appears later or turns
     see-through later (three.js keeps both), so no frame that moves waits for them (the audit, 5 Nov 2026: each
     chapter's first frame took 0.1–0.35 s, and its first camera move started with a jump) */
  async function prepare(group) {
    const R = stage.renderer; if (!R.compileAsync) return;
    const shown = [], solid = new Set();
    group.traverse(o => {
      if (!o.visible) { o.visible = true; shown.push(o); }
      [].concat(o.material || []).forEach(m => { if (m.isMeshStandardMaterial && !m.transparent) solid.add(m); });
    });
    try {
      await R.compileAsync(group, stage.cam, stage.scene);
      solid.forEach(m => { m.transparent = true; m.needsUpdate = true; });
      await R.compileAsync(group, stage.cam, stage.scene);
    } finally {
      solid.forEach(m => { m.transparent = false; m.needsUpdate = true; });
      shown.forEach(o => { o.visible = false; });
    }
  }
  /* under the dark veil, every part of a new picture is drawn once as it is and once see-through: the graphics chip receives
     each shape and readies each colour program here, not in a frame that moves (the audit, 5 Nov 2026: frames of 130 ms
     in chapter 3's zoom, where its parts first appear; a program made ahead is still readied on its first use) */
  async function firstDraw(group) {
    const was = [], solid = [];
    group.traverse(o => {
      was.push([o, o.visible, o.frustumCulled, o.isInstancedMesh ? o.count : null]);
      o.visible = true; o.frustumCulled = false; if (o.isInstancedMesh && o.count === 0) o.count = 1;
      [].concat(o.material || []).forEach(m => { if (m.isMeshStandardMaterial && !m.transparent && !solid.includes(m)) solid.push(m); });
    });
    warming = true;
    try {
      await frames(1);
      solid.forEach(m => { m.transparent = true; m.needsUpdate = true; });
      await frames(1);
    } finally {
      solid.forEach(m => { m.transparent = false; m.needsUpdate = true; });
      was.forEach(([o, v, f, c]) => { o.visible = v; o.frustumCulled = f; if (c != null) o.count = c; });
      warming = false;
    }
  }
  async function openChapter(i, s = 0, { fromExplore = null } = {}) {
    const def = typeof i === 'string' ? EXPLORE[i] : CHAPTERS[i];
    if (!def || def.soon) return;
    const my = ++token;
    /* while a chapter is made, only another chapter can be chosen (the audit: a second Next, from a double press or a held
       arrow key, had left the view on its wait for good) */
    loading = true; stage.setBusy(true); root.classList.add('is-loading');
    nextB.disabled = backB.disabled = againB.disabled = true; nextB.classList.remove('pulse');
    tw = null; stage.showLabels({}); stage.setRest(false); liveFn = null; arrowClear();
    if (window.IBV && window.IBV.at) window.IBV.at = Object.assign({}, window.IBV.at, { rest: false });
    $$('.ibv__tab').forEach(b => b.classList.toggle('is-on', b.dataset.ch === String(i)));
    /* the picture dims while the next one is made; then its words, names and picture change together (Daniel, 5 Nov
       2026: "labels appear but no images first ... not with stuttering"); the wait is said only when it lasts */
    veilEl.classList.add('is-on'); waitEl.hidden = true; waitEl.classList.remove('is-failed');
    const slow = setTimeout(() => { if (my === token) { waitEl.textContent = 'Loading the measured shapes…'; waitEl.hidden = false; } }, 400);
    let sc = null;
    try {
      const mod = await chapterModule(def);
      if (my !== token) return;
      sc = await mod.build(stage, { V, glow, smooth, THREE, def, id: typeof i === 'string' ? i : def.id, FAST });
      if (my === token) await prepare(sc.group);
    } catch (e) {
      console.error(e);
      if (sc && sc.dispose) sc.dispose();
      if (my !== token) return;
      /* a file that did not arrive (a weak connection): said, with the same chapter again a press away */
      waitEl.innerHTML = 'This chapter could not be loaded. <button type="button" class="ibv__retry">Try again</button>';
      waitEl.classList.add('is-failed'); waitEl.hidden = false;
      waitEl.querySelector('.ibv__retry').addEventListener('click', () => openChapter(i, s, { fromExplore }));
      return;
    } finally { clearTimeout(slow); }
    if (my !== token) { if (sc.dispose) sc.dispose(); return; }
    waitEl.hidden = true;
    if (scene) { stage.scene.remove(scene.group); if (scene.dispose) scene.dispose(); }
    scene = sc; C = def; ci = i; steps = def.steps;
    if (scene.steps.length !== steps.length) console.error(`From glucose to ATP: ${def.title} has ${steps.length} texts but ${scene.steps.length} steps`);
    $('.ibv__chn').textContent = typeof i === 'string' ? 'Explore' : def.n === '0' ? 'The map' : /^\d+$/.test(def.n) ? 'Chapter ' + def.n : def.id === 'tally' ? 'Summary' : def.id === 'test' ? 'Questions' : 'Article';
    $('.ibv__cht').textContent = def.title;
    $('.ibv__mmwrap').innerHTML = miniMap(def.where || 'all');
    root.classList.toggle('is-explore', typeof i === 'string');
    stage.setNums([]); stage.scene.add(scene.group); stage.defineLabels(scene.labels || {}); stage.setOverview(scene.overview || null);
    /* a key to the spaces' colours, where a chapter shows them (the same colour for each space in every chapter) */
    keyEl.innerHTML = (scene.key || []).map(([t, c]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join(''); keyEl.hidden = !scene.key;
    xRet = fromExplore || (typeof i === 'string' && def.ret ? { ci: Math.max(0, CHAPTERS.findIndex(c => c.id === def.ret.ch)), si: def.ret.s } : null);
    const s0 = Math.max(0, Math.min(steps.length - 1, s));
    /* then the start of its step, still under the veil, now fully dark */
    veilEl.classList.add('is-first');
    await firstDraw(scene.group);
    if (my !== token) return;
    Object.assign(K, knobsAfter(s0 - 1));
    await frames(1);
    if (my !== token) return;
    loading = false; stage.setBusy(false); root.classList.remove('is-loading'); veilEl.classList.remove('is-on', 'is-first');
    if (performance.mark) performance.mark('ibv:shown');
    await show(s0);
  }
  /* the next chapter (its code and its measured shapes) is fetched while the pupil reads this one, so Next opens it at
     once (Daniel, 5 Nov 2026: "buffer as much as possible ... Everything loads when it should be loading, not before") */
  const fetched = new Set(), fetchedX = new Set();
  function ahead() {
    const n = nextOpen(ci); if (n == null || fetched.has(n)) return;
    fetched.add(n);
    const go = () => chapterModule(CHAPTERS[n]).then(m => m.prefetch && m.prefetch()).catch(() => fetched.delete(n));
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300);
  }
  /* the Explore paths that the step on show opens. At SL, none that holds HL lines only (30 Nov 2026: the insulin path's
     last step opens "noradrenaline and its receptor", C2.1.9 and C2.1.10, which SL does not study) */
  const xNow = () => ((steps[si] && steps[si].x) || []).filter(id => EXPLORE[id] && !slSkips(EXPLORE[id]));
  function drawX() { $('.ibv__xs').innerHTML = xNow().map(id => `<button type="button" class="ibv__xb" data-x="${id}">🧭 ${esc(EXPLORE[id].title)}</button>`).join(''); }
  async function show(s, { replay = true } = {}) {
    const my = ++token; si = s;
    const st = steps[s], sst = scene.steps[s] || { phases: [] };
    numsNow = sst.nums || null;
    window.IBV.at = { ci, si: s, rest: false };
    countEl.textContent = `Step ${s + 1} of ${steps.length}`;
    /* a button for every step, to go straight to any of them, and in an Explore path the way straight back to its chapter
       (Daniel, 14 Nov 2026: "I have to go back and next step and there is no way to kind of easily navigate between all of
       the stages … add all of the steps … 1, 2, 3, as a clickable button … right now I am in the insulin, but there's no
       way I can go back to the ATP IB extension, and there's no way for me to go back to the key stage 3 with buttons").
       Before: Back and Next only, one step at a time; an Explore path led back to its chapter only from its last step;
       the way to the game was a small × */
    if (stepsEl.children.length !== steps.length || stepsEl.dataset.of !== String(ci)) stepsEl.dataset.of = String(ci), stepsEl.innerHTML = steps.map((x, k) => `<button type="button" data-s="${k}"${hlOnly(x) ? ' data-hlo=""' : ''} aria-label="Step ${k + 1}${x.h ? ': ' + esc(x.h) : ''}">${k + 1}</button>`).join('');
    Array.from(stepsEl.children).forEach((b, k) => { if (k === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    upB.hidden = !xRet;
    if (xRet) upB.textContent = '← Back to ' + retName();
    textEl.innerHTML = (st.h ? `<h3 class="ibv__sth">${esc(st.h)}</h3>` : '') + hlNote(st) + paras(st.t); termsIn(textEl);
    card = ''; drawFind(); arrowClear();
    picEl.textContent = sst.pic || (scene.pic ? scene.pic(s) : '');
    picEl.hidden = !picEl.textContent;
    /* a step with a board: its hint stands at the left from the start, clear of the board (top right on a wide screen) */
    stageEl.classList.toggle('has-board', !!(sst.board || sst.live));
    /* the board changes at rest, with the names: during the step it still shows what was true before it (the expert
       review: it had counted FADH₂ before FAD was reduced) */
    if (!sst.board || boardEl.dataset.ci !== String(ci)) { boardEl.innerHTML = ''; boardEl.hidden = true; }
    /* a live count is there from the step's start (it begins at nought) */
    liveFn = sst.live || null; liveHtml = null;
    if (liveFn) { placeBoard(); boardEl.innerHTML = liveHtml = liveFn(Object.assign({}, K, knobsAfter(s - 1))); boardEl.hidden = false; boardEl.dataset.ci = String(ci); }
    /* a page to read instead of a picture (the tally, the questions, the article) */
    paperEl.hidden = !scene.paper; root.classList.toggle('is-paper', !!scene.paper); stage.setPaused(!!scene.paper);
    if (scene.paper) {
      paperEl.innerHTML = scene.paper(s); termsIn(paperEl); paperEl.scrollTop = 0;
      if (scene.wire) scene.wire(paperEl, s, { open: id => { const k = CHAPTERS.findIndex(c => c.id === id); if (k >= 0) openChapter(k, 0); }, changed: () => {} });
    }
    drawX();
    xNow().forEach(id => {
      if (fetchedX.has(id)) return; fetchedX.add(id);
      const go = () => chapterModule(EXPLORE[id]).then(m => m.prefetch && m.prefetch()).catch(() => fetchedX.delete(id));
      if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 400);
    });
    backB.disabled = noBack(s); againB.disabled = true; nextB.disabled = true; nextB.classList.remove('pulse');
    const last = skip(steps, s, 1) >= steps.length;
    nextB.textContent = last ? lastLabel() : 'Next step →';
    drag.home = true;
    /* (a picture's standing names: those that stay on show while a step plays, as the two sides of a membrane; they are
       names with `always`, stage.js) */
    const standing = () => (scene.standing ? scene.standing(stacked()) : {});
    Object.assign(K, knobsAfter(s - 1)); stage.showLabels(standing()); stage.setRest(false);
    if (replay) for (const ph of phasesOf(sst)) {
      /* a hold: nothing moves while what takes part is named, then the step goes on (memory name-it-on-the-picture) */
      if (ph.hold) {
        if (TEST) continue;
        stage.showLabels(Object.assign({}, standing(), (stacked() && ph.labsN) || ph.labs || {})); stage.setRest(true);      /* (labsN: a hold's own names on a phone's small picture, as a step's) */
        await new Promise(r => setTimeout(r, ph.hold)); if (my !== token) return;
        stage.showLabels(standing()); stage.setRest(false); continue;
      }
      await tweenTo(ph); if (my !== token) return;
    }
    else Object.assign(K, knobsAfter(s));
    if (sst.board) { placeBoard(); boardEl.innerHTML = sst.board; boardEl.hidden = false; boardEl.dataset.ci = String(ci); }
    /* (a phone's picture is small: a step may say which names it shows there, `labsN`; else the same, main names only) */
    stage.showLabels((stacked() && sst.labsN) || sst.labs || {}); stage.setRest(true);
    if (FAST) { await frames(2); if (my !== token) return; stillArrow(s); }
    nextB.disabled = false; againB.disabled = false; nextB.classList.add('pulse');
    if (typeof ci === 'string' && !inGame) history.replaceState(null, '', '#' + ci + '-' + (s + 1));
    if (typeof ci === 'number') { const done = store.get('ib', {}); done.at = { ci, si: s }; done.max = done.max || {}; done.max[C.id] = Math.max(done.max[C.id] || 0, s + 1); store.set('ib', done); if (!inGame) history.replaceState(null, '', '#' + C.id + '-' + (s + 1)); }
    window.IBV.at = { ci, si: s, rest: true };
    ahead();
  }
  /* on a phone the board stands under the step's words, not on the picture (the expert review: it hid half of it); since 19 Nov
     2026 wherever the picture stands above the words (a tablet held upright too: its picture is as low as a phone's) */
  function placeBoard() {
    const narrow = stacked(), home = narrow ? textEl.parentNode : stageEl;
    if (boardEl.parentNode !== home) { if (narrow) findEl.after(boardEl); else stageEl.appendChild(boardEl); }
    boardEl.classList.toggle('ibv__board--panel', narrow);
  }
  /* an Explore path leads back to the step that opened it: a chapter's, or (30 Nov 2026) another Explore path's (the
     insulin path's last step opens "noradrenaline and its receptor"; before, only a chapter could open one, and the
     way back read its name from CHAPTERS) */
  const noBack = s => skip(steps, s, -1) < 0 && !xRet && (ci === 0 || typeof ci === 'string');
  const retName = () => { if (typeof xRet.ci === 'string') return EXPLORE[xRet.ci].title.replace(/^Explore: /, ''); const P = CHAPTERS[xRet.ci]; return /^\d+$/.test(P.n) ? `chapter ${P.n}: ${P.short}` : P.short; };
  const lastLabel = () => (xRet ? (typeof xRet.ci === 'string' ? `Back to ${retName()} →` : 'Back to the chapter →') : nextChapterLabel());
  function nextChapterLabel() { const n = nextOpen(ci); return n != null ? (/^\d+$/.test(CHAPTERS[n].n) ? `Chapter ${CHAPTERS[n].n}: ${CHAPTERS[n].short} →` : `${CHAPTERS[n].short} →`) : (inGame ? 'Back to the game →' : 'The end'); }
  function nextOpen(i) { if (typeof i !== 'number') return null; for (let j = i + 1; j < CHAPTERS.length; j++) if (!CHAPTERS[j].soon && !slSkips(CHAPTERS[j])) return j; return null; }
  /* a chapter opened by Next or Back starts at its first (or last) step shown at this level */
  const firstAt = n => Math.max(0, skip(CHAPTERS[n].steps, -1, 1)), lastAt = n => { const k = skip(CHAPTERS[n].steps, CHAPTERS[n].steps.length, -1); return k < 0 ? CHAPTERS[n].steps.length - 1 : k; };
  nextB.addEventListener('click', () => {
    if (nextB.disabled) return;
    const j = skip(steps, si, 1); if (j < steps.length) { show(j); return; }
    if (xRet) { const r = xRet; openChapter(r.ci, r.si, {}).then(() => {}); return; }
    const n = nextOpen(ci); if (n != null) openChapter(n, firstAt(n)); else if (inGame) close();
  });
  backB.addEventListener('click', () => {
    const k = skip(steps, si, -1); if (k >= 0) { show(k); return; }
    if (xRet) { const r = xRet; openChapter(r.ci, r.si); return; }
    if (typeof ci === 'number') { for (let j = ci - 1; j >= 0; j--) if (!CHAPTERS[j].soon && !slSkips(CHAPTERS[j])) { openChapter(j, lastAt(j)); return; } }
  });
  againB.addEventListener('click', () => show(si));
  const relevel = () => {
    if (closed) { document.removeEventListener('iblevel', relevel); return; }
    if (steps.length && !loading) { drawFind(); drawX(); }
    if (!steps.length || loading || nextB.disabled) return;
    backB.disabled = noBack(si);
    nextB.textContent = skip(steps, si, 1) >= steps.length ? lastLabel() : 'Next step →';
  };
  document.addEventListener('iblevel', relevel);
  stepsEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || loading) return; show(+b.dataset.s); });
  upB.addEventListener('click', () => { if (loading || !xRet) return; const r = xRet; openChapter(r.ci, r.si); });
  $('.ibv__tabs').addEventListener('click', e => { const b = e.target.closest('.ibv__tab'); if (!b || b.classList.contains('is-soon')) return; openChapter(+b.dataset.ch, 0); });
  $('.ibv__xs').addEventListener('click', e => { const b = e.target.closest('.ibv__xb'); if (!b) return; openChapter(b.dataset.x, 0, { fromExplore: { ci, si } }); });
  /* a press on the picture: the map's numbers open their chapters */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  stageEl.addEventListener('pointerdown', e => { if (loading || e.target.closest('button, [data-card]')) return; down = { x: e.clientX, y: e.clientY, yaw: drag.yaw, pitch: drag.pitch }; drag.on = true; stageEl.setPointerCapture && stageEl.setPointerCapture(e.pointerId); });
  stageEl.addEventListener('pointermove', e => {
    if (!down) { /* light means press: only what a press opens lights */
      if (scene && scene.hover) { const r = stageEl.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, stage.cam); stageEl.style.cursor = scene.hover(ray) ? 'pointer' : ''; }
      return;
    }
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 4 && scene && scene.turn !== false) { drag.yaw = Math.max(-0.7, Math.min(0.7, down.yaw - dx * 0.006)); drag.pitch = Math.max(-0.45, Math.min(0.45, down.pitch - dy * 0.006)); drag.home = false; }
  });
  stageEl.addEventListener('pointerup', e => {
    drag.on = false; if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4; down = null;
    if (moved || !scene || !scene.pick || loading) return;
    const r = stageEl.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.cam);
    const to = scene.pick(ray); if (to != null && CHAPTERS[to] && !CHAPTERS[to].soon) openChapter(to, 0);
  });
  stageEl.addEventListener('pointercancel', () => { drag.on = false; down = null; });

  /* ---------------- the names that open a card (19 Nov 2026) ----------------
     A step's `cards` (text.js): { key: { t: its lines, n: its name where the picture's own is not the one to show } }.
     key is a name of the picture: one of the chapter's `labels`, or any element of the picture marked data-k="key"
     (the overview band's enzymes). At SL a card that holds HL lines only is no card: its name stays a plain name. */
  const VIEW = 'atp', findEl = $('.ibv__find'), arrowEl = $('.ibv__arrow');
  let card = '';
  const cardsNow = () => (steps[si] && steps[si].cards) || {};
  const pressable = id => { const q = cardsNow()[id]; return !!q && !(level() === 'sl' && hlOnly(q.t)); };
  const pressIds = () => Object.keys(cardsNow()).filter(pressable);
  const keyOf = id => (typeof ci === 'string' ? ci : C.id) + '-' + (si + 1) + ':' + id;
  const cardName = id => { const q = cardsNow()[id], L = scene && scene.labels && scene.labels[id]; return q.n || (L ? L.html : esc(id)); };
  const cardLines = t => String(t).split('\n').filter(p => !(level() === 'sl' && /^\[hl[\s\]]/.test(p))).map(para).join('');
  function drawFind() {
    const ids = pressIds(); card = '';
    findEl.hidden = !ids.length;
    findEl.innerHTML = ids.length ? '<p class="ibv__findh"><b>Press each name</b><span class="ibv__fn"></span></p>'
      + `<div class="ibv__chips" role="group" aria-label="The names to press">${ids.map(id => `<button type="button" class="ibv__chip" data-card="${esc(id)}" data-codes="${esc(codesOf(cardsNow()[id].t))}" aria-expanded="false"><i aria-hidden="true"></i><span>${cardName(id)}</span></button>`).join('')}</div>`
      + '<div class="ibv__card" role="note" aria-live="polite" hidden></div>' : '';
    markNames();
  }
  /* the picture's own names: one with a card is a button. Its ring is there from the start and is only filled when the
     card has been read, so a name never changes size (a name that grew would be placed again, and jump) */
  function markNames() {
    const ids = pressIds(), F = found(VIEW); let changed = false;
    stageEl.querySelectorAll('[data-k]').forEach(el => {
      const id = el.dataset.k, on = ids.includes(id), was = el.hasAttribute('data-card');
      if (on) { el.dataset.card = id; el.dataset.codes = codesOf(cardsNow()[id].t); el.setAttribute('role', 'button'); el.tabIndex = 0; }
      else if (was) ['data-card', 'data-codes', 'role', 'tabindex'].forEach(a => el.removeAttribute(a));
      if (on !== was) changed = true;
      el.classList.toggle('is-card', on); el.classList.toggle('is-found', on && F.has(keyOf(id))); el.classList.toggle('is-open', on && id === card);
    });
    if (changed) stage.refitLabels();
    findEl.querySelectorAll('.ibv__chip').forEach(b => { const id = b.dataset.card; b.classList.toggle('is-found', F.has(keyOf(id))); b.classList.toggle('is-open', id === card); b.setAttribute('aria-expanded', String(id === card)); });
    const fn = findEl.querySelector('.ibv__fn'); if (fn) fn.textContent = `${ids.filter(id => F.has(keyOf(id))).length} of ${ids.length} found`;
  }
  function closeCard() { if (!card) return; card = ''; const box = findEl.querySelector('.ibv__card'); if (box) { box.hidden = true; box.innerHTML = ''; } markNames(); }
  function openCard(id) {
    if (!pressable(id)) return;
    if (card === id) { closeCard(); return; }
    const box = findEl.querySelector('.ibv__card'); if (!box) return;
    card = id; learn(VIEW, keyOf(id));
    box.innerHTML = `<div class="ibv__cardh"><b>${cardName(id)}</b><button type="button" class="ibv__cardx" aria-label="Close">×</button></div>` + cardLines(cardsNow()[id].t);
    box.hidden = false; termsIn(box); markNames();
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  }
  root.addEventListener('click', e => {
    if (e.target.closest('.ibv__cardx')) { closeCard(); return; }
    if (e.target.closest('.ibv-term')) return;
    const b = e.target.closest('[data-card]'); if (b && root.contains(b) && !loading) openCard(b.dataset.card);
  });
  root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.ibv__stage [data-card]')) { e.preventDefault(); openCard(e.target.dataset.card); } });

  /* ---------------- Reduce motion: one still a step, with an arrow where something travels ----------------
     A step says so itself (a chapter's steps): `arrow: 'auto'`, the way of the step's main names (where each stood at the
     step's start, at moments between, and at its end: the picture is worked out at each, not drawn; the name that went
     furthest on the screen gives the way), or `arrow: K => [points of the picture]`. No other step has an arrow: where a
     molecule only changes on the spot, or the camera goes to the next enzyme, an arrow would say that something travels.
     The names come first: the arrow is drawn only where it lies on no name (its longest clear stretch), and on a
     phone's small picture only the last stretch of an 'auto' way. A filled shape with a fixed head, as the membrane
     view's (js/membrane/view.js arrowDraw). */
  const arrowClear = () => { arrowEl.innerHTML = ''; };
  /* (k: its weight, 1 or less: a thinner arrow for the smaller of two movements) */
  function arrowDraw(pts, k = 1) {
    if (pts.length < 2) return;
    arrowEl.setAttribute('viewBox', `0 0 ${stage.W} ${stage.H}`);
    const nar = stage.W < 560, W2 = (nar ? 3 : 5) * k, HL = (nar ? 17 : 24) * (0.5 + k / 2), HW = (nar ? 9 : 13) * (0.4 + 0.6 * k), L = [], R = [];
    const n = pts.length, ex = pts[n - 1][0] - pts[n - 2][0], ey = pts[n - 1][1] - pts[n - 2][1], el = Math.hypot(ex, ey) || 1, bx = pts[n - 1][0] - ex / el * HL, by = pts[n - 1][1] - ey / el * HL;
    const body = pts.slice(0, n - 1).filter(p => (pts[n - 1][0] - p[0]) * ex + (pts[n - 1][1] - p[1]) * ey > HL * el || p === pts[0]).concat([[bx, by]]);
    for (let i = 0; i < body.length; i++) {
      const a = body[Math.max(0, i - 1)], b = body[Math.min(body.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      L.push([body[i][0] + nx * W2, body[i][1] + ny * W2]); R.push([body[i][0] - nx * W2, body[i][1] - ny * W2]);
    }
    const nx = -ey / el, ny = ex / el, f = v => v.map(c => c.toFixed(1)).join(',');
    const shape = L.concat([[bx + nx * HW, by + ny * HW], pts[n - 1], [bx - nx * HW, by - ny * HW]]).concat(R.reverse());
    arrowEl.insertAdjacentHTML('beforeend', `<polygon points="${shape.map(f).join(' ')}"/>`);
  }
  function stillArrow(s) {
    arrowClear(); if (!scene || scene.paper) return;
    const sst = scene.steps[s] || {}, auto = typeof sst.arrow === 'string' && sst.arrow.startsWith('auto');
    let way = typeof sst.arrow === 'function' ? sst.arrow(K) : null;
    if (auto) {
      /* ('auto:glucose': the way of that name only) */
      const only = sst.arrow.slice(5), main = only ? [only].filter(k => scene.labels && scene.labels[k]) : Object.keys(sst.labs || {}).filter(k => sst.labs[k] === 1 && scene.labels && scene.labels[k]);
      const states = [knobsAfter(s - 1)], S0 = Object.assign({}, states[0]);
      for (const ph of phasesOf(sst)) {
        if (ph.hold || !ph.to) continue;
        for (const f of [0.2, 0.4, 0.6, 0.8, 1]) { const M = Object.assign({}, S0); for (const n in ph.to) { const a = S0[n] != null ? S0[n] : ph.to[n]; M[n] = a + (ph.to[n] - a) * f; } states.push(M); }
        Object.assign(S0, ph.to);
      }
      const tracks = main.map(() => []);
      for (const M of states) {
        scene.draw(M, 0, 0);
        main.forEach((k, i) => { const P = scene.labels[k].pts() || []; if (!P.length) { tracks[i].push(null); return; } const c = new THREE.Vector3(); P.forEach(p => c.add(p)); tracks[i].push(c.divideScalar(P.length)); });
      }
      scene.draw(K, 0, 0);
      let far = 0;
      for (const T of tracks) {
        if (!T[T.length - 1]) continue;
        const pts = T.filter(Boolean); if (pts.length < 2) continue;
        const a = stage.project(pts[0]), b = stage.project(pts[pts.length - 1]), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (d > far) { far = d; way = pts; }
      }
      if (far < 48) way = null;
    }
    if (!way || way.length < 2) return;
    /* a step may give two arrows of different weights (more went one way than the other): [{ pts, k }, …] */
    const ways = way[0] && way[0].pts ? way : [{ pts: way, k: 1 }];
    for (const w of ways) oneArrow(w.pts, w.k == null ? 1 : w.k, auto);
  }
  function oneArrow(way, k, auto) {
    /* on the screen: the part inside the picture; its head stops short of the thing itself */
    let px = way.map(p => stage.project(p)).filter(q => q[2] && q[0] > 6 && q[0] < stage.W - 6 && q[1] > stage.ovH + 6 && q[1] < stage.H - 6).map(q => [q[0], q[1]]);
    if (px.length < 2) return;
    /* every 4 pixels along it */
    const fine = [px[0]]; for (let i = 1; i < px.length; i++) { const a = px[i - 1], b = px[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 4)); for (let j = 1; j <= k; j++) fine.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }
    const nar = stage.W < 560, cut = auto ? 5 : 0;      /* (5 samples: 20 px short of the thing) */
    let run = fine.slice(0, Math.max(2, fine.length - cut));
    if (auto && nar) run = run.slice(-13);                                            /* (a phone: the last 48 px) */
    /* the longest stretch that lies on no name (a name's box, and room for the arrow's head beside it) */
    const pad = (nar ? 9 : 13) + 3, boxes = stage.labelState().filter(x => x.on && x.box).map(x => ({ l: x.box.l - pad, r: x.box.r + pad, t: x.box.t - pad, b: x.box.b + pad }));
    const clear = p => !boxes.some(o => p[0] > o.l && p[0] < o.r && p[1] > o.t && p[1] < o.b);
    let best = [], cur = [];
    for (const p of run) { if (clear(p)) { cur.push(p); if (cur.length > best.length) best = cur; } else cur = []; }
    if (best.length < 11) return;                                                     /* (shorter than 40 px: no arrow) */
    /* fewer points: one every 16 px, and the last */
    arrowDraw(best.filter((p, i) => i % 4 === 0 || i === best.length - 1), k);
  }

  /* ---------------- words: a tip where the word is, and the list ---------------- */
  let tip = null, tipFor = null;
  const lang = () => store.get('lang', 'all');
  const closeTip = () => { if (tip) { tip.remove(); tip = null; tipFor = null; } };
  function showTip(b) {
    const w = window.KS3_GLOSSARY && window.KS3_GLOSSARY.by[b.dataset.w]; if (!w) return;
    if (tipFor === b) { closeTip(); return; } closeTip();
    const l = lang(), tr = l === 'en' ? '' : `<div class="tr">${l !== 'zh' ? `<span lang="ko"><i>한국어</i>${esc(w.ko)}</span>` : ''}${l !== 'ko' ? `<span lang="zh-Hans"><i>中文</i>${esc(w.zh)}</span>` : ''}</div>`;
    tip = document.createElement('div'); tip.className = 'ibv-tip'; tip.setAttribute('role', 'note'); tip.innerHTML = `<b>${esc(w.en)}</b>: ${esc(w.d)}${tr}${sayHtml(w)}`;
    root.appendChild(tip); tipFor = b;
    const r = b.getBoundingClientRect(), R = root.getBoundingClientRect(), tw_ = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.max(8, Math.min(r.left - R.left, R.width - tw_ - 8)), y = r.bottom - R.top + 6;
    if (y + th > R.height - 8 && r.top - R.top - th - 6 > 0) y = r.top - R.top - th - 6;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  root.addEventListener('click', e => {
    const t = e.target.closest('.ibv-term'); if (t) { showTip(t); e.stopPropagation(); return; }
    if (tip && !e.target.closest('.ibv-tip')) closeTip();
  });
  const wb = $('.ibv__wb'), wbtn = $('.ibv__wbtn');
  function fillWords() {
    const G = window.KS3_GLOSSARY; if (!G) return;
    const keys = []; [...CHAPTERS, ...Object.values(EXPLORE)].forEach(c => (c.steps || []).forEach(s => ((s.t + Object.values(s.cards || {}).map(q => q.t).join(' ')).match(/data-w="([^"]+)"/g) || []).forEach(m => { const k = m.slice(8, -1); if (!keys.includes(k)) keys.push(k); })));
    const l = lang();
    $('.ibv__wblist').innerHTML = keys.map(k => G.by[k]).filter(Boolean).map(w => `<details class="ibv__w"><summary><b>${esc(w.en)}</b>${l !== 'en' && l !== 'zh' ? `<span lang="ko">${esc(w.ko)}</span>` : ''}${l !== 'en' && l !== 'ko' ? `<span lang="zh-Hans">${esc(w.zh)}</span>` : ''}</summary><p>${esc(w.d)}</p>${sayHtml(w)}</details>`).join('');
    $$('.ibv__langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  }
  wbtn.addEventListener('click', () => { const on = wb.hidden; wb.hidden = !on; wbtn.setAttribute('aria-expanded', String(on)); if (on) fillWords(); });
  $('.ibv__wbx').addEventListener('click', () => { wb.hidden = true; wbtn.setAttribute('aria-expanded', 'false'); });
  $('.ibv__langs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('lang', b.dataset.l); fillWords(); });

  /* ---------------- full screen, keys, close ---------------- */
  const fsB = $('.ibv__full'), isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  fsB.addEventListener('click', () => {
    /* full screen is the PAGE's, as in the game (main.js) and the side quest (plant/view.js), not this view's own element:
       then it stays when the pupil goes back to the game, or on to another view (Daniel, 14 Nov 2026: "I went back to the
       game, it took me out of full screen … if I'm in full screen, … going back or going somewhere should not take you
       out of the full screen"). Before: this view asked for full screen for itself, and a browser ends full screen when
       its element leaves the page; and close() ended it besides, also when the game itself was in full screen.
       Proof: tools/fullscreen-check.mjs */
    const d = document.documentElement;
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d);
  });
  /* in full screen the button says how to leave it (Esc does too) */
  const onFull = () => { const on = isFull(); fsB.innerHTML = on ? '⛶<span> Leave full screen</span>' : '⛶<span> Full screen</span>'; fsB.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); fsB.classList.toggle('on', on); };
  document.addEventListener('fullscreenchange', onFull); document.addEventListener('webkitfullscreenchange', onFull);
  onFull();   /* (opened while the page is already in full screen: the button says Leave full screen from the start) */
  const onKey = e => {
    if (e.key === 'Escape') { if (tip) { closeTip(); return; } if (!wb.hidden) { wb.hidden = true; return; } if (inGame && !document.fullscreenElement) close(); return; }
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight' && !nextB.disabled) nextB.click();
    if (e.key === 'ArrowLeft' && !backB.disabled) backB.click();
  };
  document.addEventListener('keydown', onKey);
  let closed = false;
  function close() { unmark();
    if (closed) return; closed = true; token++;
    if (scene && scene.dispose) scene.dispose();
    document.removeEventListener('fullscreenchange', onFull); document.removeEventListener('webkitfullscreenchange', onFull);
    stage.stop(); document.removeEventListener('keydown', onKey); closeTip(); root.remove();
    document.documentElement.classList.remove('ibv-open');
    if (onClose) onClose();
  }
  if (inGame) $('.ibv__close').addEventListener('click', close);

  /* ---------------- where to start: the address (#c2-7), else where the pupil was ---------------- */
  window.IBV = {
    at: null,
    goto: (c, s) => openChapter(c, s),
    stepAtRest: () => !!(window.IBV.at && window.IBV.at.rest && !tw),
    labels: () => stage.labelState(),
    /* for the checks (tools/ib-check.mjs): the words on show, the names to press, a press, the live count, the arrow */
    shown: () => { const c = textEl.cloneNode(true); c.querySelectorAll('.lv, .ibv__sth, details:not([open]) > :not(summary), summary, .iblv-note' + (level() === 'sl' ? ', .lvp--hl' : '')).forEach(e => e.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); },
    cards: () => pressIds().map(id => { const el = stageEl.querySelector(`[data-card="${id}"]`), r = el && el.getBoundingClientRect(); return { id, name: cardName(id).replace(/<[^>]+>/g, ''), codes: codesOf(cardsNow()[id].t), found: found(VIEW).has(keyOf(id)), onPicture: !!(r && r.width && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.5) }; }),
    press: id => openCard(id), card: () => { const b = findEl.querySelector('.ibv__card'); return { id: card, text: b && !b.hidden ? b.textContent.replace(/\s+/g, ' ').trim() : '' }; },
    live: () => (liveFn && !boardEl.hidden ? boardEl.textContent : ''), arrow: () => { const p = arrowEl.querySelector('polygon'); return p ? p.getAttribute('points') : ''; },
    scene: () => scene, knobs: () => Object.assign({}, K), fast: FAST,
    close
  };
  let first = { ci: 0, si: 0 };
  const h = /^#(c\d|x-[a-z0-9]+|[a-z]+)-(\d+)$/.exec(location.hash || '');
  if (!inGame && h) { const i = CHAPTERS.findIndex(c => c.id === h[1]); if (i >= 0) first = { ci: i, si: +h[2] - 1 }; else if (EXPLORE[h[1]]) first = { ci: h[1], si: +h[2] - 1 }; }
  else if (start) first = start;
  else if (saved.at && CHAPTERS[saved.at.ci] && !CHAPTERS[saved.at.ci].soon) first = { ci: saved.at.ci, si: 0 };
  openChapter(first.ci, first.si);
  return { close, root };
}
