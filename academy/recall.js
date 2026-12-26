// word-for-word recall (owner's call 2026-12-05, "Learning the Book Word for Word"): every fact the cadet has already
// answered once comes back in formats that make them produce or check its exact wording, all by tapping, never typing.
//   spot   a character's version has one word changed: tap the changed word, then pick the right one
//   off    word for word, or one word off?
//   tiles  build the fact from tiles: one, two, then three key words are missing, chosen from near-miss tiles
//   num    the fact's number is missing; the tray holds the chapter's other numbers
//   list   two items of a list are missing; the tray mixes in items from the chapter's other lists
// A fact climbs a rung when it's right and drops one when it's missed; building it from tiles on two different days
// marks it "word for word" (S.wfw). Wrong options are always real words from the chapter or one detail off.
// Loop: take a call, choose how to handle it. Reads the fact bank (learn.js) and feeds spaced review (L.record),
// the combo meter and Final Call mastery through the same question runner every interaction already uses.
const STOP = new Set('the a an of to and or in on for with by at is are be as that this it from your you their his her they them was were which what who when where how not no if so its into than then can may will would should must also any each other more most such only just about after before while there these those been being has have had do does did but all up out over under off our we us he she him an'.split(' '));
// near-miss pairs: the word a careless reader swaps (both directions)
export const NEAR = [['may', 'must'], ['should', 'must'], ['front', 'rear'], ['left', 'right'], ['before', 'after'], ['increase', 'decrease'], ['increases', 'decreases'], ['inside', 'outside'], ['above', 'below'], ['first', 'last'], ['always', 'never'], ['more', 'less'], ['higher', 'lower'], ['faster', 'slower'], ['accelerate', 'brake'], ['accelerating', 'braking'], ['acceleration', 'braking'], ['forward', 'backward'], ['toward', 'away'], ['entry', 'exit'], ['entering', 'leaving'], ['open', 'closed'], ['top', 'bottom'], ['upper', 'lower'], ['rear', 'front'], ['clockwise', 'counterclockwise'], ['minimum', 'maximum'], ['shortest', 'longest'], ['early', 'late'], ['inner', 'outer'], ['inside', 'outside'], ['wet', 'dry'], ['day', 'night'], ['daylight', 'darkness'], ['pull', 'push'], ['pulling', 'pushing'], ['lock', 'unlock'], ['visible', 'hidden'], ['primary', 'secondary'], ['federal', 'state'], ['civil', 'criminal'], ['negligence', 'recklessness'], ['reasonable', 'probable'], ['steer', 'brake'], ['steering', 'braking'], ['ball', 'heel'], ['toes', 'heel'], ['six', 'three'], ['three', 'four'], ['two', 'three'], ['four', 'six']];
const NEAR_MAP = new Map(); for (const [a, b] of NEAR) { (NEAR_MAP.get(a) || NEAR_MAP.set(a, []).get(a)).push(b); (NEAR_MAP.get(b) || NEAR_MAP.set(b, []).get(b)).push(a); }
const NUMW = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'twelve', 'fifteen', 'twenty'];
const isNum = (w) => /^\d[\d,.]*(-[a-z]+)?$/i.test(w) || NUMW.indexOf(w.toLowerCase()) >= 0;
const core = (tok) => { const m = tok.match(/^([("'“]*)(.*?)([)"'”.,;:!?]*)$/); return m ? { pre: m[1], w: m[2], post: m[3] } : { pre: '', w: tok, post: '' }; };
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const caseLike = (src, w) => (/^[A-Z]/.test(src) ? w.charAt(0).toUpperCase() + w.slice(1) : w);
import { factQ as LQ, stepSeqs as LSEQ } from './learn.js';
// who is asking shapes the card (owner's note, 2026-12-26: the title said "Explain it in the book's words" for every
// format): the kicker and the line under the title fit the format and the person. vance = the teach-back, sarge =
// the report narrative, lead = a partner's question on or after a call. A missing entry falls back to KICK.
const SAY = {
  vance: { words: ['Fill in what Vance left blank', 'Vance\'s notes have gaps. Fill them in the book\'s words.'], num: ['Vance left the number out', 'Vance wrote it all down but the number. Set it.'], list: ['Finish Vance\'s list', 'Vance only got part of the list. Give him the two he missed.'],
    spot: ['Spot what Vance wrote wrong', 'Vance copied this off the board. One word is wrong.'], off: ['Did Vance copy it word for word?', 'Vance reads it back to you. The book, or one word off?'], pair: ['Which line did the instructor say?', 'Two versions in Vance\'s notes. Only one is the book.'],
    order: ['Put the steps in order for him', 'Vance has every step, just not in order. Sort them out.'], skip: ['Which step did Vance skip?', 'Vance runs it from memory and leaves one step out.'], match: ['Match Vance\'s cards', 'Vance mixed up his cards. One on the pile is a fake.'], term: ['Tell Vance what it means', 'Vance keeps hearing this term in class. Give him the book\'s meaning.'] },
  sarge: { words: [null, 'Your sergeant reads one line. Put the key words in the book\'s terms.'], num: [null, 'Your sergeant stops at a number in your narrative. Set it right.'], list: [null, 'Your narrative\'s list is short two items. Your sergeant wants them.'],
    spot: ['Find the word she circled', 'Your sergeant circled one line. One word in it is wrong.'], off: [null, 'Your sergeant reads one line back. The book, or one word off?'], pair: ['Which draft gets filed?', 'Two drafts of one line. Only one is in the book\'s words.'],
    order: [null, 'Your narrative lists the steps you took. Put them in the book\'s order.'], skip: [null, 'Your sergeant says the narrative skips a step. Find where.'], match: [null, 'Your narrative cites the law. Match each one to what it says.'], term: [null, 'Your sergeant underlines a term. What does it mean, word for word?'] },
  lead: { words: 'One in the book\'s words, while it\'s fresh.', num: 'Quick one. What number does the book give?', list: 'The book has a list for this. Finish it.', spot: 'I wrote this down in class. Something\'s off. Find it.', off: 'Here\'s how I remember it. Word for word, or not?', pair: 'I\'ve heard it two ways. Which one is the book?', order: 'The steps, in order, from the book.', skip: 'Run it back. Somebody left a step out.', match: 'Match these up the way the book has them.' } };
// the sergeant sends a narrative back for what was actually wrong in it (a radio line, then the debrief row)
const BACK = { word: [['Your narrative came back. One term was off. Fix it before court sees it.', 'Narrative\'s back on your desk. Wrong word in the second line. Words matter.', 'I sent your report back. Close isn\'t the book.', 'Fix the narrative. A defense attorney will find that word before I do.', 'Report\'s returned. One term. Look it up.'], 'Sent back: one term was off'],
  num: [['Your narrative came back. The number\'s wrong. Numbers get read out in court.', 'Report\'s back. Check the number against the book.'], 'Sent back: the number was off'],
  list: [['Narrative\'s back. Your list is short. The book has all of them.', 'I sent it back. You left items off the list.'], 'Sent back: the list was short'],
  order: [['Your narrative came back. The steps are out of order. Court reads them in order.', 'Report\'s back. You did it right; write it in the order you did it.'], 'Sent back: steps out of order'],
  skip: [['Your narrative skips a step. A defense attorney will ask about the one that\'s missing.', 'Narrative\'s back. One step never made it onto the page.'], 'Sent back: a step left out'],
  match: [['Your narrative cites the wrong law on one line. Fix it before court sees it.', 'Report\'s back. Check which case says what.'], 'Sent back: the wrong law cited'] };
const kindOf = (it) => (it.kind === 'tiles' ? it.sub : it.kind);

export function installRecall(H) {
  let IDF = null, NUMS = null, LISTS = null, BYLES = null, CTX = null, PROPER = null;
  const facts = () => H.allFacts();
  function prep() { if (IDF) return; IDF = new Map(); NUMS = new Set(); LISTS = []; BYLES = new Map(); const df = new Map(), all = facts();
    for (const f of all) { const seen = new Set(); f.text.split(/\s+/).forEach((t) => { const w = core(t).w.toLowerCase(); if (!w) return; if (isNum(w)) NUMS.add(w); if (!seen.has(w)) { seen.add(w); df.set(w, (df.get(w) || 0) + 1); } });
      const L = listOf(f.text); if (L) LISTS.push(...L.items.map((x) => ({ x, fid: f.id }))); }
    for (const [w, n] of df) IDF.set(w, Math.log(all.length / n));
    // names (Tennessee, Scott, Harris) are never someone else's near miss
    PROPER = new Set(); for (const f of all) f.text.split(/\s+/).forEach((t, i, a) => { const w = core(t).w; if (i > 0 && /^[A-Z][a-z]/.test(w) && !/[.:;!?]$/.test(a[i - 1])) PROPER.add(w.toLowerCase()); });
    // the words that stand in the same spot elsewhere in the chapter (same word before or after): the best near misses
    CTX = new Map(); for (const f of all) { const t = f.text.split(/\s+/).map((x) => core(x).w.toLowerCase()); t.forEach((w, i) => { if (w.length < 4 || STOP.has(w) || isNum(w) || PROPER.has(w)) return; [['p', t[i - 1]], ['n', t[i + 1]]].forEach(([k, c]) => { if (!c) return; const key = k + ':' + c; (CTX.get(key) || CTX.set(key, new Set()).get(key)).add(w); }); }); }
    for (const f of all) { const s = BYLES.get(f.les) || BYLES.set(f.les, new Set()).get(f.les); f.text.split(/\s+/).forEach((t) => { const w = core(t).w; if (w.length >= 5 && !STOP.has(w.toLowerCase()) && !isNum(w) && !PROPER.has(w.toLowerCase())) s.add(w.toLowerCase()); }); } }
  // a list "A, B, C and D" inside a fact: the longest comma run of short items
  function listOf(text) { const m = text.match(/((?:[^,;:.]{2,32}, ){2,}[^,;:.]{2,32}?,? (?:and|or) [^,;:.]{2,32})/); if (!m) return null; let items = m[1].split(/, (?:and |or )?| (?:and|or) /).map((s) => s.trim()).filter(Boolean); if (items.length && items[0].split(' ').length > 3) items = items.slice(1); /* the run's first piece often carries the start of the sentence */
    items = items.filter((x) => x.length >= 3 && x.split(' ').length <= 3 && !/^[A-Z][a-z]+ [a-z]+ [a-z]+/.test(x) && !/\b(since|so|because|which|that|when|while|if|then|is|are|was)\b/i.test(x)); if (items.length < 3) return null; return { run: m[1], items }; }
  // the near misses for one word: its pair, a nearby number, or a word from the same lesson that looks alike
  function misses(w, f, n) { prep(); const lw = w.toLowerCase(), clock = new RegExp('\\b' + lw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + " o'clock").test(f.text), out = [], add = (x) => { if (clock && !(+x >= 1 && +x <= 12)) return; if (x && x.toLowerCase() !== lw && !out.some((o) => o.toLowerCase() === x.toLowerCase()) && f.text.toLowerCase().indexOf(' ' + x.toLowerCase() + ' ') < 0) out.push(caseLike(w, x)); };
    (NEAR_MAP.get(lw) || []).forEach(add);
    if (isNum(lw)) { const nv = parseFloat(lw); const pool = [...NUMS].filter((x) => x !== lw); const sameKind = pool.filter((x) => /\d/.test(x) === /\d/.test(lw) && /-[a-z]+$/.test(x) === /-[a-z]+$/.test(lw) && /\d\.\d/.test(x) === /\d\.\d/.test(lw) && (x.replace(/\D/g, '').length >= 4) === (lw.replace(/\D/g, '').length >= 4)); /* a statute stays a statute, a year a year, a distance a distance */
      (isNaN(nv) ? shuf(sameKind) : sameKind.sort((a, b) => Math.abs(parseFloat(a) - nv) - Math.abs(parseFloat(b) - nv))).slice(0, 6).forEach(add);
      if (!isNaN(nv) && out.length < n) [nv * 2, Math.round(nv / 2), nv + 1, nv - 1].forEach((v) => { if (v > 0 && out.length < n) add(String(v) + (lw.match(/-[a-z]+$/) || [''])[0]); }); }
    else { const t = f.text.split(/\s+/).map((x) => core(x).w.toLowerCase()), at = t.indexOf(lw), ctx = new Set(); if (at >= 0) { const pv = t[at - 1], nx = t[at + 1]; [pv && !STOP.has(pv) ? 'p:' + pv : null, nx && !STOP.has(nx) ? 'n:' + nx : null].forEach((k) => { if (k && CTX.has(k)) CTX.get(k).forEach((x) => ctx.add(x)); }); }
      { const cx = [...ctx].filter((x) => x !== lw), s2 = cx.filter((x) => x.slice(-2) === lw.slice(-2)), s1 = cx.filter((x) => x.slice(-1) === lw.slice(-1) && Math.abs(x.length - lw.length) <= 3); shuf(s2.length ? s2 : s1).slice(0, n).forEach(add); } /* same spot in a sentence and the same ending: a word that reads as if it belongs */
      const les = [...(BYLES.get(f.les) || [])].filter((x) => x !== lw && Math.abs(x.length - lw.length) <= 3);
      const suf = les.filter((x) => x.slice(-2) === lw.slice(-2)); shuf(suf.length >= n ? suf : suf.concat(les)).slice(0, n * 2).forEach(add);
      if (out.length < n) shuf([...BYLES.values()].flatMap((s) => [...s]).filter((x) => x.slice(-3) === lw.slice(-3) && x !== lw)).slice(0, n).forEach(add); }
    return out.slice(0, n); }
  // the key words of a fact, best first: numbers, near-miss words, then the rarest words in the chapter
  // optimization pass (mech-m, measured: RC.make 0.33 ms a draw before, most of it here): which words can be blanked
  // never changes for a text, so the candidates and their near-miss check are kept per text; only the small random
  // tie-break is drawn fresh each time, so the blanks still vary
  const KC = new Map();
  function keys(f) { prep(); let base = KC.get(f.text); if (!base) { base = keyBase(f); KC.set(f.text, base); }
    const sc = base.map((k) => ({ i: k.i, w: k.w, s: k.s + Math.random() * .3 })).sort((a, b) => b.s - a.s), out = []; for (const k of sc) if (!out.some((o) => Math.abs(o.i - k.i) < 2)) out.push(k); return out; }
  function keyBase(f) { const toks = f.text.split(/\s+/); return toks.map((t, i) => { const { w } = core(t), lw = w.toLowerCase(); if (!w || STOP.has(lw) || (lw.length < 4 && !isNum(lw)) || /[^a-z0-9.,-]/i.test(w) || /^[A-Z]{2,}$/.test(w) && w.length < 3) return null;
      if (isNum(lw) && /^(steps?|lesson|unit|and)$/i.test(core(toks[i - 1] || '').w)) return null;
      return { i, w, s: (isNum(lw) ? 6 : 0) + (NEAR_MAP.has(lw) ? 5 : 0) + (IDF.get(lw) || 0) }; }).filter((k) => k && misses(k.w, f, 2).length >= 2); }
  const rung = (fid) => ((H.S.rung || {})[fid] || 1);
  // a recall item for a fact the cadet has answered before (null keeps the ordinary question)
  function make(f, want) { if (!f) return null; prep(); const r = rung(f.id), ks = keys(f), L = listOf(f.text), hasNum = ks.some((k) => isNum(k.w.toLowerCase()));
    /* the formats rotate (owner's note, 2026-12-26: "This is the only question I get. There should be more variety."): each
       draw weighs every format this fact supports toward the ones you've seen least, and never repeats the last one when
       another fits. 'any' from a caller rotates; a format asked for by name is kept (a scene's premise) */
    /* 'any' also mixes in the formats the fact's lesson supports beyond the fact itself (owner, 2026-12-26): its
       steps in order or the one skipped, its cases matched, a term's meaning */
    let order; if (want && want !== 'any') order = [want]; else order = fmtOrder(hasNum, L, want === 'any' ? extras(f) : null);
    for (const kind of order) { const it = build(kind, f, ks, L, r) || (XK.indexOf(kind) >= 0 ? extra(kind, f) : null); if (it) { asked(f, kind); return it; } }
    return null; }
  const FMT = ['tiles', 'spot', 'off', 'pair', 'num', 'list'], XK = ['order', 'skip', 'match', 'term'];
  // which of the lesson-wide formats this fact's lesson can carry (cached per lesson: the scan is the chapter)
  const XC = new Map(); function extras(f) { if (XC.has(f.les)) return XC.get(f.les); const sq = LSEQ().filter((x) => x.les === f.les), cs = cases(), out = [];
    if (sq.length) out.push('order'); if (sq.some((x) => x.steps.length >= 4) && LSEQ().length > 1) out.push('skip'); if (cs.length >= 3 && cs.some((c) => c.f.les === f.les)) out.push('match'); if (terms().filter((t) => t.f.les === f.les).length) out.push('term'); XC.set(f.les, out); return out; }
  // build a lesson-wide item; it.q is the question it stands for (its id, fact and page), so the answer is recorded
  // against the procedure, the cases or the term, not the fact that happened to be drawn
  function extra(kind, f) { if (kind === 'order' || kind === 'skip') { const all = LSEQ(), sq = all.filter((x) => x.les === f.les && (kind === 'order' || x.steps.length >= 4)); if (!sq.length) return null; const one = sq[Math.floor(Math.random() * sq.length)], it = kind === 'order' ? order(one) : skip(one, all); if (it) it.q = { id: 'SEQ:' + one.title, fid: null, les: one.les, opts: ['', ''], c: 0, fact: one.title + ': ' + one.steps.join(' \u2192 '), pg: '' }; return it; }
    if (kind === 'match') { const it = match(3, f); if (it) it.q = { id: 'CASE:' + it.fids.join(','), fid: null, les: it.les, opts: ['', ''], c: 0, fact: it.law === 'statute' ? 'Every statute here, the way the law is written, is in the chapter.' : 'Every holding here, the way the court wrote it, is in the chapter.', pg: '' }; return it; }
    if (kind === 'term') { const ts = terms().filter((t) => t.f.les === f.les), pf = ts.length ? (ts.find((t) => t.f.id === f.id) || {}).f || pick(ts.map((x) => x.f)) : null, tf = pf && ts.find((t) => t.f === pf), it = tf ? term(tf) : null, q = it && LQ(it.fid); if (!it || !q) return null; if (it.fid !== f.id) { const A = (H.S.rcAsk = H.S.rcAsk || {}); A[it.fid] = (H.S.rcN | 0) + 1; } it.q = q; return it; }
    return null; }
  function fmtOrder(hasNum, L, xs) { const S = H.S, C = S.rcFmt || {}, last = S.rcLastK; return FMT.concat(xs || []).filter((k) => (k !== 'num' || hasNum) && (k !== 'list' || L)).map((k) => [k, (k === last ? .02 : 1) * (.35 + Math.random()) / (1 + (C[k] | 0) / 3)]).sort((x, y) => y[1] - x[1]).map((x) => x[0]); }
  // what was asked: the format's count, the last format, and when each fact last came up (pick() spreads facts out)
  function asked(f, kind) { const S = H.S, C = (S.rcFmt = S.rcFmt || {}), A = (S.rcAsk = S.rcAsk || {}); C[kind] = (C[kind] | 0) + 1; if (C[kind] > 400) Object.keys(C).forEach((k) => { C[k] = Math.ceil(C[k] / 2); }); S.rcLastK = kind; S.rcN = (S.rcN | 0) + 1; A[f.id] = S.rcN; S.rcLastL = f.les;
    const ks = Object.keys(A); if (ks.length > 600) ks.sort((x, y) => A[x] - A[y]).slice(0, 200).forEach((k) => delete A[k]); }
  // which fact: never one asked in the last dozen draws when another fits, the least recently asked first, and not the
  // lesson you just had when another lesson has one
  function pick(list) { if (!list || !list.length) return null; const S = H.S, A = S.rcAsk || {}, n = S.rcN | 0, lastL = S.rcLastL, recent = (f) => A[f.id] && n - A[f.id] < 12;
    let pool = list.filter((f) => !recent(f)); if (!pool.length) pool = list; const other = pool.some((f) => f.les !== lastL);
    return pool.map((f) => [f, (A[f.id] ? n - A[f.id] : 50 + Math.random() * 50) * (other && f.les === lastL ? .3 : 1) * (.6 + Math.random() * .8)]).sort((x, y) => y[1] - x[1])[0][0]; }
  function build(kind, f, ks, L, r) { const toks = f.text.split(/\s+/); if (!ks.length && kind !== 'list') return null;
    if (kind === 'num') { const k = ks.find((x) => isNum(x.w.toLowerCase())); if (!k) return null; const m = misses(k.w, f, 3); if (m.length < 3) return null; return { kind: 'tiles', sub: 'num', toks, blanks: [k.i], tray: shuf([k.w].concat(m)), want: [k.w] }; }
    if (kind === 'list') { if (!L) return null; const two = shuf(L.items).slice(0, 2), wc = (x) => x.split(' ').length, others = shuf(LISTS.filter((x) => x.fid !== f.id && L.items.indexOf(x.x) < 0 && Math.abs(wc(x.x) - wc(two[0])) <= 1)).sort((a, b) => ((H.factById(b.fid) || {}).les === f.les) - ((H.factById(a.fid) || {}).les === f.les)).slice(0, 2).map((x) => x.x); if (others.length < 2) return null;
      let t = f.text; const marks = []; two.forEach((it, j) => { t = t.replace(it, '\u0000' + j + '\u0000'); marks.push(it); }); const parts = t.split(/\u0000(\d)\u0000/);
      return { kind: 'tiles', sub: 'list', parts, want: marks, tray: shuf(marks.concat(others)) }; }
    if (kind === 'tiles') { const n = Math.min(ks.length, r >= 3 ? 3 : r), pick = ks.slice(0, Math.max(1, n)).sort((a, b) => a.i - b.i); const tray = []; pick.forEach((k) => { tray.push(k.w); misses(k.w, f, n >= 3 ? 1 : 2).forEach((m) => tray.push(m)); });
      return { kind: 'tiles', sub: 'words', toks, blanks: pick.map((k) => k.i), want: pick.map((k) => k.w), tray: shuf([...new Set(tray)]) }; }
    if (kind === 'pair') { const k = ks[0]; const m = misses(k.w, f, 1); if (!m.length) return null; const bad = toks.slice(), c = core(bad[k.i]); bad[k.i] = c.pre + m[0] + c.post; const first = Math.random() < .5;
      return { kind: 'pair', a: first ? toks : bad, b: first ? bad : toks, realA: first, at: k.i, right: k.w, wrong: m[0] }; }
    if (kind === 'spot' || kind === 'off') { const k = ks[0]; const m = misses(k.w, f, 3); if (m.length < 2) return null; const swap = m[0], bad = toks.slice(); const c = core(bad[k.i]); bad[k.i] = c.pre + swap + c.post;
      if (kind === 'off') { const real = Math.random() < .45; return { kind: 'off', toks: real ? toks : bad, real, at: k.i, right: k.w, wrong: swap }; }
      return { kind: 'spot', toks: bad, at: k.i, right: k.w, wrong: swap, fix: shuf([k.w].concat(m.slice(1, 3))) }; }
    return null; }
  // turn an ordinary fact question into a recall item when the fact has been answered before (about half the time
  // so the hub's question styles stay in the mix, more often for a fact on its way to word for word)
  // put a procedure's steps in order (steps come from the hub's own step questions)
  const window5 = (st) => { if (st.length <= 6) return st.slice(); const a = Math.floor(Math.random() * (st.length - 4)); return st.slice(a, a + 5); };
  function order(seq) { if (!seq || seq.steps.length < 3) return null; const steps = window5(seq.steps); return { kind: 'order', title: seq.title + (steps.length < seq.steps.length ? ' (part of it)' : ''), steps, tray: shuf(steps.map((_, i) => i)) }; }
  // what did they skip: someone runs a procedure and leaves one step out; tap the gap, then pick the missing step
  function skip(seq, others) { if (!seq || seq.steps.length < 4) return null; const steps = window5(seq.steps), gap = 1 + Math.floor(Math.random() * (steps.length - 1)), miss = steps[gap], shown = steps.filter((_, i) => i !== gap);
    // a decoy that says nearly the same thing as the missing step (two procedures that both rack the slide) would be a second right answer: left out
    const cw = (t) => new Set((String(t).toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !/^(with|your|that|this|from|into|them|then)$/.test(w))), mw = cw(miss), close = (x) => [...cw(x)].filter((w) => mw.has(w)).length >= 2;
    const decoys = shuf((others || []).filter((o) => o !== seq).flatMap((o) => o.steps)).filter((x) => steps.indexOf(x) < 0 && !close(x)).slice(0, 2); if (decoys.length < 2) return null;
    return { kind: 'skip', title: seq.title, shown, gap, miss, fix: shuf([miss].concat(decoys)) }; }
  // match each case to its holding (W10, W11): the case names on one side, the holdings in the book's words on the
  // other, plus one holding with a word changed as the trap. Tap a case, then its holding.
  const CASE_RX = /^(?:In )?((?:City of |County of )?[A-Z][A-Za-z.']+(?: [A-Z][A-Za-z.']+)*? v\. (?:[A-Z][A-Za-z.']+(?: (?:of )?[A-Z][A-Za-z.']+)*))(?: \((?:Fla\. )?\d{4}\))?,? /;
  // a chapter whose law is statutes, not cases (Criminal Justice Firearms: s. 776.05, 776.06, 776.07(2), 790.174): each
  // statute is matched to what it says, the same way
  const STAT_RX = /^(?:Under |Section )(?:s\. )?(\d{3}\.\d{2,3}(?:\(\d\))?)(?:, F\.S\.)?,? /;
  function statutes() { prep(); return facts().map((f) => { const m = STAT_RX.exec(f.text); if (!m) return null; const h = f.text.slice(m[0].length); return { f, name: 's. ' + m[1], held: h.charAt(0).toUpperCase() + h.slice(1), law: 'statute' }; }).filter((c) => c && c.held.length > 20 && c.held.length < 200); }
  function cases() { const st = statutes(); if (st.length) return st; prep(); return facts().map((f) => { const m = CASE_RX.exec(f.text); if (!m) return null; let h = f.text.slice(m[0].length).replace(/^(the U\.S\. Supreme Court )?(held|holds) that /, ''); h = h.charAt(0).toUpperCase() + h.slice(1); return { f, name: m[1].replace(/ Department of Social Services$/, ''), held: h }; }).filter((c) => c && c.held.length > 20 && c.held.length < 200); }
  function match(n, pf) { const cs = [], all = shuf(cases()); if (pf) all.sort((a, b) => (b.f.id === pf.id) * 2 + (b.f.les === pf.les) - (a.f.id === pf.id) * 2 - (a.f.les === pf.les)); for (const c of all) if (cs.length < (n || 3) && !cs.some((x) => x.name === c.name)) cs.push(c); /* one card per name: two facts of the same statute would make two right answers */ if (cs.length < 3) return null; const t = cs[Math.floor(Math.random() * cs.length)], ks = keys({ id: t.f.id, les: t.f.les, text: t.held }); if (!ks.length) return null; const m = misses(ks[0].w, { les: t.f.les, text: t.held }, 1); if (!m.length) return null;
    const toks = t.held.split(/\s+/), c0 = core(toks[ks[0].i]); toks[ks[0].i] = c0.pre + m[0] + c0.post; const right = cs.map((c, i) => ({ t: c.held, i })).concat([{ t: toks.join(' '), i: -1 }]);
    return { kind: 'match', left: cs.map((c) => c.name), right: shuf(right), fids: cs.map((c) => c.f.id), les: t.f.les, law: cs[0].law || 'case', kick: cs[0].law === 'statute' ? 'Match each statute to what it says' : null }; }
  // a book term and what it means (W14, W15): the term on one line, its meaning in the book's words among two other
  // terms' meanings from the chapter and one copy of the real one with a word changed
  const TERM_RX = /^([A-Z][A-Za-z()-]*(?: [a-z(][A-Za-z()-]*){0,2}) (is|means) ((?!not |also |clearly |driven |the most )[a-z].{14,170})$/;
  let TERMS = null;
  function terms() { if (TERMS) return TERMS; prep(); const seen = new Set(); return (TERMS = facts().map((f) => { const m = TERM_RX.exec(f.text); if (!m || /^(If|How|When|Something|Hitting|Most|Some|Many|This|That|It|A|An|The|Because|Sticking|Correct|Night|Emergency) /.test(m[1] + ' ')) return null; const k = m[1].toLowerCase(); if (seen.has(k)) return null; seen.add(k); return { f, term: m[1], def: m[3] }; }).filter(Boolean)); }
  function term(t) { const all = terms(); if (!t && all.length) { const f = pick(all.map((x) => x.f)); t = all.find((x) => x.f === f); if (t) asked(t.f, 'term'); } /* terms spread out like facts */ if (!t) return null; const others = shuf(all.filter((x) => x !== t && x.term !== t.term)).sort((a, b) => (b.f.les === t.f.les) - (a.f.les === t.f.les)).slice(0, 2).map((x) => x.def); if (others.length < 2) return null;
    const ks = keys({ id: t.f.id, les: t.f.les, text: t.def }); let near = null; if (ks.length) { const m = misses(ks[0].w, { les: t.f.les, text: t.def }, 1); if (m.length) { const tk = t.def.split(/\s+/), c = core(tk[ks[0].i]); tk[ks[0].i] = c.pre + m[0] + c.post; near = tk.join(' '); } }
    const opts = [...new Set([t.def].concat(others, near ? [near] : []))]; return { kind: 'term', term: t.term, fid: t.f.id, les: t.f.les, opts: shuf(opts), right: t.def }; }
  function morph(q) { if (!q || !q.fid || q.multi || q.rc || q.own || H.off()) return q; /* q.own: a question written for its scene (the trial's) keeps its words */ const S = H.S; if (!(S.facts || {})[q.fid]) return q; const f = H.factById(q.fid); if (!f) return q;
    const r = rung(q.fid), p = r >= 2 ? .75 : .5; if (Math.random() > p) return q; const it = make(f); if (!it) return q; return Object.assign({}, q, { rc: it, kind: 'rc' }); }
  // ---- rendering: everything is a tap -------------------------------------------------------------------------------
  const KICK = { term: 'What does it mean, word for word?', match: 'Match each case to its holding', skip: 'What did they skip?', pair: 'Which one is word for word?', order: 'Put the steps in order', spot: 'Spot the changed word', off: 'Word for word, or one word off?', words: 'Build it word for word', num: 'Set the number', list: 'Complete the list' };
  function html(q, esc) { const it = q.rc, sw = it.who && SAY[it.who] && SAY[it.who][kindOf(it)], k = (Array.isArray(sw) && sw[0]) || (it.kind === 'tiles' ? KICK[it.sub] : it.kick || KICK[it.kind]);
    let body = '';
    if (it.kind === 'tiles' && it.sub === 'list') body = '<p class="rcS">' + it.parts.map((p, i) => (i % 2 ? '<button type="button" class="rcB" data-b="' + p + '"></button>' : esc(p))).join('') + '</p>';
    else if (it.kind === 'tiles') body = '<p class="rcS">' + it.toks.map((t, i) => { const j = it.blanks.indexOf(i); if (j < 0) return esc(t); const c = core(t); return esc(c.pre) + '<button type="button" class="rcB" data-b="' + j + '"></button>' + esc(c.post); }).join(' ') + '</p>';
    else if (it.kind === 'spot') body = '<p class="rcS rcTap">' + it.toks.map((t, i) => { const c = core(t); return /[a-z0-9]/i.test(c.w) && !STOP.has(c.w.toLowerCase()) ? esc(c.pre) + '<button type="button" class="rcW" data-w="' + i + '">' + esc(c.w) + '</button>' + esc(c.post) : esc(t); }).join(' ') + '</p>';
    else if (it.kind === 'pair') body = '';
    else if (it.kind === 'term') body = '<p class="rcS rcTerm"><b>' + esc(it.term) + '</b></p>';
    else if (it.kind === 'match') body = '<div class="rcMatch"><div class="rcMl">' + it.left.map((n, i) => '<button type="button" class="rcT rcLong" data-l="' + i + '"><b class="rcN">' + 'ABC'[i] + '</b> ' + esc(n) + '</button>').join('') + '</div><div class="rcMr">' + it.right.map((r, j) => '<button type="button" class="rcT rcLong" data-r="' + j + '"><b class="rcN"></b> ' + esc(r.t) + '</button>').join('') + '</div></div>';
    else if (it.kind === 'skip') body = '<p class="rcS">' + esc(it.title) + '</p><ol class="rcOrd rcSkip">' + it.shown.map((st, i) => '<li>' + esc(st) + '</li>' + (true ? '<li class="rcGap"><button type="button" class="rcG" data-g="' + (i + 1) + '">A step is missing here</button></li>' : '')).join('') + '</ol>';
    else if (it.kind === 'order') body = '<p class="rcS">' + esc(it.title) + '</p><ol class="rcOrd">' + it.steps.map(() => '<li class="rcSlot"></li>').join('') + '</ol>';
    else body = '<p class="rcS rcQuote">“' + esc(it.toks.join(' ')) + '”</p>';
    const tray = it.kind === 'term' ? '<div class="rcTray rcCol">' + it.opts.map((o, k) => '<button type="button" class="rcT rcLong" data-d="' + k + '">' + esc(o) + '</button>').join('') + '</div>' : it.kind === 'match' ? '' : it.kind === 'skip' ? '<div class="rcTray rcCol" id="rcFix"></div>' : it.kind === 'pair' ? '<div class="rcTray rcPair"><button type="button" class="rcT rcLong" data-p="1">' + esc(it.a.join(' ')) + '</button><button type="button" class="rcT rcLong" data-p="0">' + esc(it.b.join(' ')) + '</button></div>' : it.kind === 'order' ? '<div class="rcTray rcCol">' + it.tray.map((k) => '<button type="button" class="rcT rcLong" data-s="' + k + '">' + esc(it.steps[k]) + '</button>').join('') + '</div>' : it.kind === 'tiles' ? '<div class="rcTray">' + it.tray.map((w, i) => '<button type="button" class="rcT" data-t="' + i + '">' + esc(w) + '</button>').join('') + '</div>' : it.kind === 'off' ? '<div class="rcTray rcTwo"><button type="button" class="rcT" data-o="1">Word for word</button><button type="button" class="rcT" data-o="0">One word off</button></div>' : '<div class="rcTray" id="rcFix"></div>';
    return '<div class="qKind rcK">' + k + '</div><div class="rcBox">' + body + tray + '</div>'; }
  // wire one item; answer(ok) fires once, when the cadet has finished it
  function wire(q, root, answer) { const it = q.rc, $$ = (s) => [...root.querySelectorAll(s)], fx = H.fx; let done = false; const end = (ok) => { if (done) return; done = true; $$('button.rcT,button.rcW,button.rcB').forEach((b) => { b.disabled = true; }); answer(ok); };
    if (it.kind === 'tiles') { const fill = it.want.map(() => null), bs = $$('.rcB'), ts = $$('.rcT'), go = root.querySelector('#qGo'); if (go) { go.textContent = 'Check'; go.disabled = true; }
      const draw = () => { bs.forEach((b) => { const j = +b.dataset.b, t = fill[j]; b.textContent = t == null ? '  ' : it.tray[t]; b.classList.toggle('on', t != null); }); ts.forEach((t) => { t.classList.toggle('used', fill.indexOf(+t.dataset.t) >= 0); }); if (go) go.disabled = fill.some((x) => x == null); };
      ts.forEach((t) => t.onclick = () => { const ti = +t.dataset.t; if (fill.indexOf(ti) >= 0) return; const j = fill.indexOf(null); if (j < 0) return; fill[j] = ti; fx('tile'); draw(); });
      bs.forEach((b) => b.onclick = () => { const j = +b.dataset.b; if (fill[j] == null) return; fill[j] = null; fx('untile'); draw(); });
      if (go) go.onclick = () => { if (fill.some((x) => x == null)) return; const ok = fill.every((t, j) => it.tray[t] === it.want[j]); bs.forEach((b) => { const j = +b.dataset.b; b.classList.add(it.tray[fill[j]] === it.want[j] ? 'ok' : 'no'); if (it.tray[fill[j]] !== it.want[j]) b.title = it.want[j]; }); end(ok); };
      draw(); return; }
    if (it.kind === 'term') { $$('[data-d]').forEach((b) => b.onclick = () => { const ok = it.opts[+b.dataset.d] === it.right; b.classList.add(ok ? 'ok' : 'no'); const r = $$('[data-d]').find((x) => it.opts[+x.dataset.d] === it.right); if (r) r.classList.add('ok'); end(ok); }); return; }
    if (it.kind === 'match') { const pairOf = it.left.map(() => null); let sel = null; const go = root.querySelector('#qGo'); if (go) { go.textContent = 'Check'; go.disabled = true; }
      const draw = () => { $$('[data-l]').forEach((b) => b.classList.toggle('on', +b.dataset.l === sel)); $$('[data-r]').forEach((b) => { const l = pairOf.indexOf(+b.dataset.r); b.querySelector('.rcN').textContent = l >= 0 ? 'ABC'[l] : ''; b.classList.toggle('used', l >= 0); }); if (go) go.disabled = pairOf.some((x) => x == null); };
      $$('[data-l]').forEach((b) => b.onclick = () => { sel = +b.dataset.l; fx('tile'); draw(); });
      $$('[data-r]').forEach((b) => b.onclick = () => { const j = +b.dataset.r, had = pairOf.indexOf(j); if (had >= 0) { pairOf[had] = null; fx('untile'); draw(); return; } if (sel == null) { const free = pairOf.indexOf(null); if (free < 0) return; sel = free; } pairOf[sel] = j; fx('tile'); sel = pairOf.indexOf(null) >= 0 ? pairOf.indexOf(null) : null; draw(); });
      if (go) go.onclick = () => { if (pairOf.some((x) => x == null)) return; const ok = pairOf.every((j, l) => it.right[j].i === l); $$('[data-r]').forEach((b) => { const r = it.right[+b.dataset.r], l = pairOf.indexOf(+b.dataset.r); if (r.i === -1) b.classList.add(l >= 0 ? 'no' : 'trap'); else b.classList.add(l === r.i ? 'ok' : 'no'); }); end(ok); }; sel = 0; draw(); return; }
    if (it.kind === 'skip') { $$('.rcG').forEach((b) => b.onclick = () => { const hit = +b.dataset.g === it.gap; $$('.rcG').forEach((x) => { x.disabled = true; }); const real = root.querySelector('.rcG[data-g="' + it.gap + '"]'); if (real) real.classList.add(hit ? 'found' : 'missed'); if (!hit) { b.classList.add('no'); if (real) real.textContent = it.miss; fx('miss'); end(false); return; } fx('tile');
        const fixEl = root.querySelector('#rcFix'); fixEl.innerHTML = '<small>The missing step:</small>' + it.fix.map((w, k) => '<button type="button" class="rcT rcLong" data-f="' + k + '">' + H.esc(w) + '</button>').join(''); fixEl.querySelectorAll('[data-f]').forEach((x) => x.onclick = () => { const ok = it.fix[+x.dataset.f] === it.miss; x.classList.add(ok ? 'ok' : 'no'); if (real) real.textContent = it.miss; end(ok); }); }); return; }
    if (it.kind === 'pair') { $$('[data-p]').forEach((b) => b.onclick = () => { const pickA = b.dataset.p === '1', ok = pickA === it.realA; b.classList.add(ok ? 'ok' : 'no'); const real = root.querySelector('[data-p="' + (it.realA ? 1 : 0) + '"]'); if (real) real.classList.add('ok'); const fake = root.querySelector('[data-p="' + (it.realA ? 0 : 1) + '"]'); if (fake) fake.innerHTML = fake.innerHTML.replace(H.esc(it.wrong), '<s>' + H.esc(it.wrong) + '</s> <b>' + H.esc(it.right) + '</b>'); end(ok); }); return; }
    if (it.kind === 'order') { const got = [], slots = $$('.rcSlot'), go = root.querySelector('#qGo'); if (go) { go.textContent = 'Check'; go.disabled = true; }
      const draw = () => { slots.forEach((s, i) => { s.textContent = got[i] == null ? '' : it.steps[got[i]]; s.classList.toggle('on', got[i] != null); }); $$('[data-s]').forEach((b) => b.classList.toggle('used', got.indexOf(+b.dataset.s) >= 0)); if (go) go.disabled = got.length < it.steps.length; };
      $$('[data-s]').forEach((b) => b.onclick = () => { const k = +b.dataset.s; const at = got.indexOf(k); if (at >= 0) got.splice(at, 1); else got.push(k); fx(at >= 0 ? 'untile' : 'tile'); draw(); });
      slots.forEach((s, i) => s.onclick = () => { if (got[i] == null) return; got.splice(i, 1); fx('untile'); draw(); });
      if (go) go.onclick = () => { if (got.length < it.steps.length) return; const ok = got.every((k, i) => k === i); slots.forEach((s, i) => { s.classList.add(got[i] === i ? 'ok' : 'no'); if (got[i] !== i) s.title = it.steps[i]; }); end(ok); }; draw(); return; }
    if (it.kind === 'off') { $$('[data-o]').forEach((b) => b.onclick = () => { const said = b.dataset.o === '1', ok = said === it.real; b.classList.add(ok ? 'ok' : 'no'); if (!it.real) { const w = root.querySelector('.rcQuote'); if (w) w.innerHTML = w.innerHTML.replace(H.esc(it.wrong), '<s>' + H.esc(it.wrong) + '</s> <b>' + H.esc(it.right) + '</b>'); } end(ok); }); return; }
    if (it.kind === 'spot') { $$('.rcW').forEach((b) => b.onclick = () => { const hit = +b.dataset.w === it.at; $$('.rcW').forEach((x) => { x.disabled = true; }); const real = root.querySelector('.rcW[data-w="' + it.at + '"]'); if (real) real.classList.add(hit ? 'found' : 'missed'); if (!hit) { b.classList.add('no'); fx('miss'); end(false); return; } fx('tile');
        const fixEl = root.querySelector('#rcFix'); fixEl.innerHTML = '<small>It should say:</small>' + it.fix.map((w) => '<button type="button" class="rcT" data-f="' + H.esc(w) + '">' + H.esc(w) + '</button>').join(''); fixEl.querySelectorAll('[data-f]').forEach((x) => x.onclick = () => { const ok = x.dataset.f === it.right; x.classList.add(ok ? 'ok' : 'no'); if (real) real.textContent = it.right; end(ok); }); }); }
  }
  // after an answer: the rung moves, and a tiles build on its own day counts toward "word for word"
  function after(q, ok) { const S = H.S, id = q.fid; if (!id) return null; S.rung = S.rung || {}; const r0 = rung(id); S.rung[id] = Math.max(1, Math.min(3, r0 + (ok ? 1 : -1)));
    let wfwNew = false; if (ok && q.rc && q.rc.kind === 'tiles' && (q.rc.want.length >= 2 || r0 >= 2)) { S.built = S.built || {}; const day = Math.floor(Date.now() / 864e5), d = S.built[id] || (S.built[id] = []); if (d.indexOf(day) < 0) d.push(day); while (d.length > 4) d.shift();
      S.wfw = S.wfw || {}; if (d.length >= 2 && !S.wfw[id]) { S.wfw[id] = day; wfwNew = true; } }
    return { rung: S.rung[id], wfwNew }; }
  const wfwCount = (ids) => { const w = H.S.wfw || {}; return ids ? ids.filter((x) => w[x]).length : Object.keys(w).length; };
  // the question a recall item stands for, said by who (the card's kicker follows), its subtitle and a partner's lead
  function ask(q, it, who) { if (!it) return q; it.who = who || it.who; const base = it.q || q; delete it.q; /* no loop: dialogue walks the question */ return Object.assign(base, { rc: it, kind: 'rc' }); }
  function sub(it, who) { const sw = SAY[who] && SAY[who][kindOf(it)]; return Array.isArray(sw) ? sw[1] : null; }
  function back(it, row) { const b = BACK[kindOf(it)] || BACK.word; return row ? b[1] : b[0][Math.floor(Math.random() * b[0].length)]; }
  function lead(it) { if (it.kind === 'term') return 'A term from the book: "' + it.term + '". What does it mean, word for word?'; return SAY.lead[kindOf(it)] || SAY.lead.words; }
  return { extras, ask, sub, lead, back, SAY, kindOf, pick, morph, make, order, skip, match, cases, terms, term, html, wire, after, keys, misses, listOf, wfwCount, rung, core };
}
