// Quick patrol (mobile 408): a phone session is often three to seven minutes, between classes or on a bus, and a full
// shift is sixteen plus roll call and the report. A quick patrol is the whole loop in about five: no roll call and no
// opening cards (the city's own interruptions are held), one call from dispatch within half a minute on the lesson you
// are weakest in, the call played as it always is (its choice is remembered by the person and the block like any other),
// then one card: the call, the choice the city will remember, the fact it turned on, and the RP it paid.
// Loop: take a call, choose how to handle it, the city remembers, your career grows, in one sitting.
// Reads the dispatcher (game.js sends the call through its own dispatch, so the variety, the place and the memory
// systems all apply) and the lesson mastery (the weakest lesson picks the call). Feeds the case file (a note under
// the shift), the career (the call's RP plus 25 for the patrol, to the RP meter) and the storyteller (the call counts
// like any other, so the next full shift's pacing reads it).
// Cheap: loaded on the first quick patrol; one half-second check while it runs, nothing per frame.
export function installQuick(H) {
  const S = H.S, esc = H.esc; let tick = 0, t0 = 0, sent = 0, last = null, done = null, rp0 = 0, was = false, shown = false;
  const Q = { on: false, les: null,
    begin() { Q.on = true; shown = false; done = null; sent = 0; last = null; t0 = Date.now(); rp0 = H.rp(); Q.les = H.weakest(); was = H.calm(true);
      H.stat('quickPatrols'); H.soon(14); /* dispatch's own clock sends it, inside 30 s */ H.buzz('tap');
      setTimeout(() => { if (Q.on) H.radio(H.disp(), (S.cs || 'Unit') + ', quick patrol. I\'ll have one for you in a minute. Stay close.'); }, 1200);
      clearInterval(tick); tick = setInterval(step, 500); },
    // dispatch asks before it sends: one call at a time, and another only if the first went to another unit
    due() { if (done) return false; const c = H.call(); if (c) return false; if (last && (last.accepted || last.open)) return false; /* taken: it's yours until it clears */ if (sent && Date.now() - sent < 20000) return false; sent = Date.now(); return true; },
    cleared(c, res) { if (!Q.on || done) return; done = { c, res, at: Date.now() }; },
    end() { Q.on = false; clearInterval(tick); H.calm(was); },
    get state() { return { on: Q.on, les: Q.les, sent: !!sent, done: !!done, shown, t: (Date.now() - t0) / 1000 }; } };
  // the card waits for the debrief to close and a beat of quiet street, then shows where you are already looking
  let free0 = 0; function step() { { const c = H.call(); if (c) last = c; } if (!done || shown) return; if (!H.free()) { free0 = 0; return; } if (!free0) { free0 = Date.now(); return; } if (Date.now() - free0 < 1500) return; shown = true; card(); }
  // Castillo's word on the card: a few lines a result, the one she said longest ago first (owner's rule: repetition is spaced out), kept in the save
  const SAID = { clean: ['Short and clean. That counts the same as a long one.', 'In and out, by the book. I\'ll take five minutes like that any day.', 'Clean. Do that on a full shift and people start asking for you.'],
    miss: ['Good stop. Take the miss with you and look it up tonight.', 'Mostly right. The part you missed is the part court asks about.', 'Solid. One answer off. Find it before your next shift.'],
    rough: ['You got through it. Read that line again before the next one.', 'Rough one. Short shifts count, so do the misses. Look it up.', 'Not your best five minutes. The book has the answer; go find it.'],
    none: ['One call, handled. Come back when you have longer.', 'A short one still counts. Come back when you have a full shift in you.', 'Handled. The city noticed, even if I didn\'t ask you anything.'] };
  function said(k) { const h = (S.qpSaid = S.qpSaid || {}), L = SAID[k], i = L.map((t, j) => [h[k + j] || 0, j]).sort((a, b) => a[0] - b[0])[0][1]; h[k + i] = (S.stat && S.stat.quickPatrols) || Date.now(); return L[i]; }
  const stop = (t) => (/[.!?"”]$/.test(t) ? t : t + '.'); /* a line keeps its own ending */
  function pickChoice(res) { const ch = (res && res.choices || []).filter((o) => o && o.t && !o.bye && !o.accept); /* the one that moved something, else the last */ return ch.filter((o) => o.trust || o.good != null || o.bad).pop() || ch.pop() || null; }
  function card() { const { c, res } = done, o = pickChoice(res), qs = (res && res.qs) || [], q = qs.find((x) => x && (x.fact || x.fid)) || null, f = q && q.fid ? H.fact(q.fid) : null;
    const fact = String((f && (f.text || f.t)) || (q && q.fact) || '').trim(), right = qs.filter((x) => x && x.ok).length, n = qs.length;
    H.award(25, 'quick patrol'); setTimeout(() => { const P = window.__pc, from = document.querySelector('.qpRpt .rptGrid > div:nth-child(3)'), to = document.getElementById('hRank'); if (P && P.flySpark && from && to) P.flySpark(from, to); }, 450); /* the RP on the card flies to the meter (satisfaction 100) */ const rp = Math.max(0, H.rp() - rp0); H.stat('quickDone'); if (n && right === n) H.stat('quickClean');
    H.note('Quick patrol, ' + H.district() + ': ' + c.title + (c.where ? ' at ' + c.where : '') + '.' + (o ? ' You chose: ' + stop(o.t.replace(/\s+/g, ' ').slice(0, 90)) : ''));
    const sgt = said(n && right === n ? 'clean' : n && right ? 'miss' : n ? 'rough' : 'none');
    const les = c.les != null ? String(H.lessonName(c.les) || '').replace(/^[\d.]+:\s*/, '') : '';
    H.openModal('<div class="rpt qpRpt"><div class="rptHead"><span>PORT MERIDIAN PD · QUICK PATROL</span><b>' + esc(H.district()) + (les ? ' · ' + esc(les) : '') + '</b><small>' + esc(S.cs || '') + '</small></div>' +
      '<div class="rptGrid"><div><em>1</em><span>Call cleared</span></div><div><em>' + (n ? right + '/' + n : '-') + '</em><span>Right</span></div><div><em>' + rp + '</em><span>RP earned</span></div></div>' +
      '<p class="fact">📍 <b>The call.</b> ' + esc(c.title) + (c.where ? ', ' + esc(c.where) : '') + '.</p>' +
      (o ? '<p class="fact">⚖️ <b>Your choice.</b> “' + esc(stop(o.t.replace(/\s+/g, ' '))) + '” ' + esc(c.where ? 'People around ' + c.where + ' will remember it.' : 'The block will remember it.') + '</p>' : '') +
      (fact ? '<p class="fact">📖 <b>The fact.</b> ' + esc(fact) + (q ? ' <i>' + (q.ok ? 'You had it.' : 'Worth a second look.') + '</i>' : '') + '</p>' : '') +
      '<p class="rptNote"><b>Sgt. Castillo:</b> ' + esc(sgt) + '</p><p class="stNote">Rank: ' + esc(H.rank()) + '. It\'s in your case file.</p></div>' +
      '<div class="qAct"><button type="button" id="qpAgain">Go again</button><button type="button" class="ghost" id="qpFull">Full shift</button><button type="button" class="ghost" id="qpDone">Done for now</button></div>');
    H.buzz(n && right === n ? 'ok' : 'tap'); Q.end(); H.saveS();
    const $ = H.$; $('qpAgain').onclick = () => { H.closeModal(); Q.begin(); }; $('qpFull').onclick = () => { H.closeModal(); H.full(); }; $('qpDone').onclick = () => { H.closeModal(); H.quit(); }; }
  return Q;
}
