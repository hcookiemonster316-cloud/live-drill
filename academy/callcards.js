// Call cards (mechanics 500, items 48 and 69, Core loop, merged): every call you clear stamps its kind on one card in
// the Field Journal (Your watch): sixteen squares, one per CAD call type (gametext.js cadType, the same tag the CAD card
// shows). A square keeps how many you've cleared, your best grade (an S or an A gets the gold corner) and the last call
// of that kind as a small index card: the call, where, what you chose, the grade and the day. The first stamp of a kind
// pays 10 RP, said on the debrief's RP line where you're already looking; the full card pays 150 RP once.
// Reads the debrief (polish.js debrief0) and the CAD types; feeds the RP meter (award), the journal and the debrief.
// Loaded by polish.js in idle time; draws only when the journal opens.
import { cadType } from './gametext.js';
import { MB } from './mechb.js';
export const TYPES = [['WEAPONS CALL', '⚠️'], ['ARREST / FORCE REVIEW', '⚖️'], ['RANGE / FIREARMS', '🎯'], ['ANIMAL CALL', '🐾'], ['WELFARE CHECK', '🏠'], ['TRAFFIC', '🚦'], ['FIRE / SMOKE', '🔥'], ['MEDICAL ASSIST', '🩹'], ['HAZARD', '🚧'], ['ALARM', '🔔'], ['THEFT / BURGLARY', '🧳'], ['MISSING PERSON', '🔍'], ['DISTURBANCE', '📣'], ['SUSPICIOUS', '👀'], ['FOUND PROPERTY', '📦'], ['CALL FOR SERVICE', '📞']];
const RANK = 'DCBAS';
// after the grade lands: returns { k, isNew, n, full } so the debrief can say it, or null for a call with no kind
export function record(S, d, g, day, q) {
  if (!d || !d.title) return null; const k = cadType(d.title); if (!TYPES.some((t) => t[0] === k)) return null;
  const C = (S.ccard = S.ccard || {}), e = C[k], isNew = !e, ch = d.loop && d.loop.chose ? String(d.loop.chose).replace(/\s+/g, ' ').slice(0, 90) : '';
  const best = !e || RANK.indexOf(g) > RANK.indexOf(e.g) ? g : e.g;
  C[k] = { n: (e ? e.n : 0) + 1, a: (e ? e.a || 0 : 0) + (g === 'S' || g === 'A' ? 1 : 0), h: e ? e.h || 0 : 0, g: best, /* a: clears at A or better (three bring the harder variant, core11.js); h: harder ones handled */ last: { t: String(d.title).slice(0, 70), w: String(d.where || '').slice(0, 40), ch, g, day: day || 0, q: q ? { t: String(q.t).slice(0, 150), who: String(q.who).slice(0, 40), felt: q.felt } : null } }; /* item 57: the person's words ride on the card */
  const n = Object.keys(C).length, full = n === TYPES.length && !S.ccardFull; if (full) S.ccardFull = 1;
  return { k, isNew, n, full, better: !isNew && best !== e.g ? best : null };
}
// the debrief's RP line gets the stamp (and pays it) only on a first
export function payLine(r, esc) {
  if (r && r.better) return ' <b class="ccNew">🗂 New best on ' + esc(r.k.toLowerCase()) + ': ' + r.better + ' · +5 RP</b>';
  if (!r || !r.isNew) return ''; return ' <b class="ccNew">🗂 New call card: ' + esc(r.k.toLowerCase()) + ' (' + r.n + ' of ' + TYPES.length + ')' + (r.full ? ' · card full, +150 RP' : ' · +10 RP') + '</b>';
}
// how hard this kind of call is for you, read from your card (item 56), on the CAD card's type tag: three pips for a
// kind you've never cleared (its first stamp pays), two for one you haven't graded A on yet (a new best pays), one for a
// kind you've mastered. Shown once the first calls have taught the card
export function pips(S, title, esc) {
  if ((S.calls || 0) < 6) return ''; const k = cadType(title), e = (S.ccard || {})[k], n = !e ? 3 : e.g === 'S' || e.g === 'A' ? 1 : 2;
  const tip = !e ? 'New to you: its first call card stamp pays 10 RP' : n === 2 ? 'Your best here: ' + e.g + '. Beat it for 5 RP' : 'Your best here: ' + e.g;
  return ' <i class="ccPip p' + n + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + '●'.repeat(n) + '○'.repeat(3 - n) + '</i>';
}
// Your watch: the card. A tap on a stamped square flips it to its last call (details/summary, no script needed)
export function html(S, esc) {
  const C = S.ccard || {}, n = Object.keys(C).length;
  return '<div class="jLedger ccCard"><b>Call cards · ' + n + ' of ' + TYPES.length + '</b><small class="ccHint">' + (n < TYPES.length ? 'Every kind of call you clear stamps its square. A first stamp pays 10 RP.' : 'Every kind stamped. Chase the gold corners.') + '</small><div class="ccGrid">' +
    TYPES.map(([k, ic]) => { const e = C[k]; if (!e) return '<div class="ccSq off" title="Not cleared yet"><i>' + ic + '</i><span>' + esc(k.toLowerCase()) + '</span><em>?</em></div>';
      const L = e.last || {}, gold = e.g === 'S' || e.g === 'A';
      return '<details class="ccSq' + (gold ? ' gold' : '') + '"><summary><i>' + ic + '</i>' + (MB.ccMedal ? MB.ccMedal(k) : '') /* bronze, silver, gold for the type (item 148, career17.js) */ + '<span>' + esc(k.toLowerCase()) + '</span><em>' + e.n + ' · ' + esc(e.g) + (e.h ? ' ' + '★'.repeat(Math.min(3, e.h)) : '') + '</em></summary><div class="ccBack"><b>' + esc(L.t || '') + '</b><small>' + esc(L.w || '') + (L.day ? ' · day ' + L.day : '') + '</small>' + (L.ch ? '<p>' + esc(L.ch) + '</p>' : '') + (L.q ? '<q>' + esc(L.q.t) + '</q><small>' + esc(L.q.who + ' · ' + L.q.felt) + '</small>' : '') + '<u>Grade ' + esc(L.g || e.g) + ' · best ' + esc(e.g) + '</u></div></details>'; }).join('') + '</div></div>';
}
