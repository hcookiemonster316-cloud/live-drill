// End of watch tells the story. Through the shift, the things that happened are logged with the time, in plain cop
// talk: the calls you cleared and how, the pursuit you ended or didn't, court, regulars, calls that came back, scenes
// you pieced together. At end of watch the log is read back with one line on why the shift mattered, and it goes
// into your career journal, which is also searchable in the case file.
const HHMM = (h) => { const m = Math.round((h % 1) * 60), hh = Math.floor(h) % 24; return String(hh).padStart(2, '0') + String(m === 60 ? 59 : m).padStart(2, '0'); };
// how much each kind of entry matters when picking the line that sums up the shift
const WEIGHT = { court: 9, echo: 8.5, dilemma: 8, rank: 1, regular: 8, back: 7, pursuit: 6, scene: 5, partner: 4, call: 1, passed: 2, assist: 5 }; // assist: another unit's call you helped with, or heard end (unitcalls.js) // passed: a cue you saw and left (cues.js): it counts, a little, as the shift's moment
const WAYS = { talk: 'talked it through', observe: 'watched first', enforce: 'went by the book on enforcement' };

export function installWatch(H) {
  const S = H.S;
  let log = [];
  const J = () => (S.journal = S.journal || []);
  function start() { log = []; try { const pc = globalThis.__pc || {}, k = (S.spcId = S.spcId || Date.now().toString(36)) + ':' + (pc.MEM ? pc.MEM.shiftNo : '') + ':' + (S.shift || ''), m = JSON.parse(localStorage.getItem('pcSpace') || '{}'); if (m.k !== k) { m.k = k; m.T = (m.T || 0) + 1; localStorage.setItem('pcSpace', JSON.stringify(m)); } } catch (e) {} } /* shifts across every career, for spacing that outlives a new game (deescvar.js) */
  // the photo of the moment (the album, albm.js): where it was (the lot at the spot: its kind, name and sign, and the
  // street), the hour and the weather, and the people who were in it (the last conversation's speakers, if it was
  // this moment's, else whoever stands nearest), as plain looks so the save keeps them. Cheap: once per logged entry.
  function photo(x, y, where, c) { try { const pc = globalThis.__pc || {}, W = pc.W, P = pc.P || {}, px = x != null ? x : P.x, py = y != null ? y : P.y, FX = (typeof pc.FX === 'function' ? pc.FX() : pc.FX) || {};
    const lot = W && W.lots && px != null ? W.lots.reduce((b, l) => { const cx = l.ox + (l.bx || 0) / 2, cy = l.oy + (l.by || 0) / 2, d = Math.hypot(cx - px, cy - py); return !b || d < b.d ? { l, d } : b; }, null) : null;
      const T = globalThis.__pcTalk, cv = T && T.cur, ids = cv && cv.who && Date.now() - (cv.t0 || 0) < 360000 ? cv.who.slice() : [], part = new Set(['walsh', 'park', 'castillo', 'sarge', 'sgt']);
      ids.sort((a, b) => part.has(a) - part.has(b)); let ppl = ids.map((id) => { try { const L = pc.portraitLook && pc.portraitLook(id); return L && !L.cat ? JSON.parse(JSON.stringify(L)) : null; } catch (e) { return null; } }).filter(Boolean).slice(0, 2);
      if (!ppl.length && c && c.incPpl) ppl = c.incPpl.map((L) => { try { return JSON.parse(JSON.stringify(L)); } catch (e) { return null; } }).filter(Boolean).slice(0, 2); /* a call with no talk: the people who were standing at it (incident.js), not a passer-by */
      return { hr: Math.round(H.hour() * 10) / 10, lk: lot && lot.d < 18 ? lot.l.kind : '', ln: lot && lot.d < 18 ? String(lot.l.sign || lot.l.name || '').slice(0, 22) : '', st: String(where || '').slice(0, 28), rain: FX.rain || FX.storm ? 1 : 0, ppl }; } catch (e) { return { hr: H.hour() }; } }
  function add(kind, text, why, who, at) { log.push({ t: HHMM(H.hour()), k: kind, text, why: why || '', who: who || null, ph: photo(at && at.x, at && at.y, at && at.where, at) }); if (log.length > 40) log.shift(); }
  // the people this shift actually put in front of you, best-handled first: the cadet's night thoughts name only these
  // (item 12, 2026-12-17: no memory of things that didn't happen)
  const people = () => log.filter((x) => x.who && x.who.name).sort((a, b) => (b.who.good || 0) - (a.who.good || 0));
  // a cleared call, from the call and its grade
  function call(c, r) { if (!c || !c.title) return; const all = r && r.n && r.right === r.n, way = WAYS[c.way] || '';
    add(c.twWhy ? 'scene' : 'call', c.title.replace(/\.$/, '') + (c.where ? ' on ' + c.where : '') + '. ' + (way ? way.charAt(0).toUpperCase() + way.slice(1) + '. ' : '') + (r && r.n ? (all ? 'Got every question right.' : 'Got ' + r.right + ' of ' + r.n + ' right.') : 'Cleared.'),
      all && c.readRight ? 'You read the person right and did it by the book.' : c.twWhy || '', personOf(c, all), c); } /* a twist handled right (twist.js) is a moment worth keeping */
  function personOf(c, good) { const n = String(c.vcn || '').replace(/\s*\(.*\)\s*/g, '').replace(/,.*$/, '').trim(); if (!n || /^(caller|dispatch|the )/i.test(n)) return null; return { name: n, where: c.where || '', good: good ? 1 : 0 }; }
  function pursuit(how, ordered, where) { const t = { term: 'Called off the pursuit' + (ordered ? ' when the sergeant ordered it' : ' myself when it got too dangerous'), air: 'Handed the pursuit to Air One and backed off', lost: 'Lost the vehicle and put out the description' }[how] || 'Pursuit ended on stop sticks';
    add('pursuit', t + (where ? ' near ' + where : '') + '.', how === 'term' && !ordered ? 'You ended a chase before anyone got hurt. That\'s the hardest call there is.' : '', null, { where }); }
  function regular(text) { add('regular', text, text); }
  function back(where, fixed) { add('back', 'Went back to ' + where + ' for what got missed last time. ' + (fixed ? 'Fixed it.' : 'Still not all the way fixed.'), fixed ? 'You went back and finished something from an earlier shift.' : ''); }
  function court(words) { add('court', 'Testified in court. ' + words, words); }
  function scene(title, where) { add('scene', 'Pieced together the ' + title.toLowerCase() + (where ? ' on ' + where : '') + '.', 'You figured out what happened from what you saw.', null, { where }); }
  function partner(name, text) { add('partner', name + ' ' + text); }
  // read it back at end of watch and keep it
  function close(o) {
    const top = log.slice().sort((a, b) => (WEIGHT[b.k] || 0) - (WEIGHT[a.k] || 0)).find((x) => x.why);
    const why = top ? top.why : log.length ? 'A quiet shift. Quiet shifts are how the city stays that way.' : 'Nothing logged. Some shifts are just driving.';
    const e = { sh: o.sh, at: Date.now(), shift: o.shift, district: o.district, grade: o.grade, lines: log.map((x) => x.t + ' · ' + x.text), why };
    J().push(e); if (J().length > 60) J().splice(0, J().length - 60);
    // the call journal (PLAN100 item 20): each shift's best moment, kept for good: the thirty that mattered most stay
    // even after the shift-by-shift log rolls over, with what happened, where and when
    if (top && top.why) { const M = (S.moments = S.moments || []); M.push({ sh: o.sh, at: e.at, district: o.district, k: top.k, w: WEIGHT[top.k] || 0, text: top.text, why: top.why, t: top.t, ph: top.ph }); if (M.length > 30) { M.sort((a, b) => b.w - a.w || b.at - a.at); M.length = 30; } }
    H.saveS(); log = []; return e; }
  const html = (e, esc) => '<div class="ewLog"><b>END OF WATCH</b>' + (e.lines.length ? '<ol>' + e.lines.slice(-8).map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol>' : '<p>No calls logged.</p>') + '<p class="ewWhy">' + esc(e.why) + '</p></div>';
  // your watch, in the field journal: the career told shift by shift, newest first, with what it all added up to
  function screen(esc, T) {
    const J0 = J(), c = (S.court && S.court.hist) || [], n = (v) => c.filter((h) => h.v === v).length, reps = Object.values(S.reps || {}), parties = new Set(Object.keys(S.bparty || {}).concat(Object.keys(S.bturn || {}))).size; /* a block counts once whether it took the plywood down, threw you a party, or both */
    const tile = (big, small) => '<div class="wkT"><b>' + big + '</b><small>' + small + '</small></div>';
    const tiles = '<div class="wkTiles">' + tile(J0.length, J0.length === 1 ? 'shift logged' : 'shifts logged') + tile(n('held') + '<i>·</i>' + n('plea') + '<i>·</i>' + n('lost'), 'held · plea · lost in court') + tile(parties, parties === 1 ? 'block turned around' : 'blocks turned around') + (T.manner ? tile(esc(T.manner.name), 'how people know you (' + T.manner.pct + '% of the time)') : '') + (reps.some((r) => r.done) ? tile(reps.filter((r) => r.done === 'good').length + ' of ' + reps.filter((r) => r.done).length, 'regulars who turned it around') : reps.length ? tile(reps.length, reps.length === 1 ? 'regular you know' : 'regulars you know') : tile('—', 'no regulars yet')) + '</div>';
    const pts = (T.partners || []).map((p) => '<div class="wkP ' + p.st + '"><b>' + esc(p.name) + '</b><u><s style="--w:' + p.t + '%"></s></u><small>' + esc(p.word) + (p.arc ? ' \u00b7 ' + esc(p.arc) : '') + '</small></div>').join('');
    const best = J0.length ? J0.reduce((a, e) => ('DCBAS'.indexOf(e.grade) > 'DCBAS'.indexOf(a.grade) ? e : a), J0[0]) : null;
    const rows = J0.slice().reverse().map((e, i) => '<details class="wkS"' + (i === 0 ? ' open' : '') + '><summary><span class="wkG g' + esc(e.grade) + '">' + esc(e.grade) + '</span><b>Shift ' + (e.sh + 1) + ' · ' + esc(e.shift) + '</b><small>' + esc(e.district) + (e === best && J0.length > 2 ? ' · your best shift' : '') + '</small><em>' + esc(e.why) + '</em></summary>' + (e.lines.length ? '<ol>' + e.lines.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol>' : '<p>No calls logged.</p>') + '</details>').join('');
    // the moments worth remembering: each shift's line that summed it up, leaving out the quiet ones
    const QUIET = /^(A quiet shift|Nothing logged)/, ICON = { court: '⚖', echo: '📬', dilemma: '🤔', regular: '🤝', pursuit: '🚓', back: '🔁', scene: '🔎', call: '📻', partner: '👮', passed: '✋' }, day = (t) => { try { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); } catch (e) { return ''; } };
    const kept = (S.moments || []).slice().sort((a, b) => b.w - a.w || b.at - a.at).slice(0, 10); /* the ten that mattered most, kept for good (PLAN100 item 20) */
    const mom = kept.length ? kept.map((m) => '<li><small>' + (ICON[m.k] || '★') + ' Shift ' + (m.sh + 1) + ' · ' + esc(m.district) + (m.at ? ' · ' + day(m.at) : '') + '</small>' + esc(m.why) + (m.text && m.text !== m.why ? '<i class="wkMt">' + esc(m.text) + '</i>' : '') + '</li>').join('') : J0.filter((e) => e.why && !QUIET.test(e.why)).slice(-5).reverse().map((e) => '<li><small>Shift ' + (e.sh + 1) + ' · ' + esc(e.district) + '</small>' + esc(e.why) + '</li>').join('');
    const cm = (T.commends || []).slice(-12).reverse().map((c) => '<li><small>🎖 ' + (c.at ? day(c.at) + ' · ' : '') + esc(c.district || '') + '</small><b>' + esc(c.title) + (c.where ? ' on ' + esc(c.where) : '') + '</b><i class="wkMt">' + esc(c.cit) + '</i></li>').join(''); /* the commendation case (PLAN100 item 26) */
    const pp = (T.papers || []).slice().reverse().map((p) => '<li><small>The Ledger · shift ' + p.n + ' edition' + (p.at ? ' · ' + day(p.at) : '') + '</small><b>' + esc(p.head) + '</b><i class="wkMt">' + esc(p.lede) + (p.letter ? ' Letter from ' + esc(p.letter) + '.' : '') + '</i></li>').join(''); /* the Ledger's archive (PLAN100 item 45) */
    return tiles + (mom ? '<div class="jSec"><b>Moments to remember</b></div><ol class="wkM">' + mom + '</ol>' : '') + (cm ? '<div class="jSec"><b>Commendations</b> <small>' + (T.commends || []).length + '</small></div><ol class="wkM wkC">' + cm + '</ol>' : '') + (pts ? '<div class="jSec"><b>Partners</b></div><div class="wkPs">' + pts + '</div>' : '') + (pp ? '<div class="jSec"><b>From the Ledger</b></div><ol class="wkM">' + pp + '</ol>' : '') + '<div class="jSec"><b>Shift by shift</b></div>' + (rows || '<p class="lkSum">Finish a shift and its End of Watch log lands here.</p>'); }
  return { start, add, people, call, pursuit, regular, back, court, scene, partner, close, html, screen, get log() { return log; } };
}
