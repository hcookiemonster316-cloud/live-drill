// Doing it right is the cool thing (the pitch, STYLE.md). This module makes the safe calls land as wins, in picture,
// sound and a buzz, on meters the player already watches. Loop: drive the city -> take a call -> choose how to handle
// it (here) -> your career grows (conduct standing, the debrief). Event-driven: nothing here runs per frame.
//   Mechanics item 6, ending a pursuit lands as a win: terminating a risky pursuit (or handing it to Air One) plays a
//   calm resolve from "End of Watch", the sergeant says "Good call" on the air, the debrief shows the risk you took off
//   the street as a number, and the first few are a commendation and a point of standing in your career file.
export function installSafeWins(H) {
  const S = H.S;
  // the sim's crash odds if the chase had gone on, out of 100: a base, plus each hazard the chase ran into (the school
  // zone, rain, a crowded hour, a dark road), plus the time it had already run. It is a teaching number, said as one
  function risk(R) { const seen = (R.mk || []).map((m) => m.label).join(' '), FX = H.FX || {}, h = H.hourNow();
    let r = 14 + Math.min(18, Math.round((R.t || 0) / 2));
    if (/Pinecrest|school/i.test(seen) || (R.dec || 0) >= 1) r += 14; if (FX.rain || FX.storm) r += 12; if (h >= 16 && h < 19) r += 10; if (h >= 22 || h < 5) r += 9;
    return Math.max(10, Math.min(72, r)); }
  const GOOD = [['Good call. We have the plate and a direction. That\'s enough.', 'Good call, {cs}. Nobody got hurt. We\'ll find him.', 'Good call. That\'s the hard one, and you made it.'], ['Good call. Let Air One do the work.', 'Good. Air One has him. Bring it down.']];
  // purEnd hands every ending here, with the debrief's rows (the row goes on the same array)
  function pur(R, how, ordered, rows) { if (!R || !(how === 'term' || how === 'air')) return; const r = risk(R);
    if (ordered) { rows.push(['🛡️', 'Risk', r, 100, 'The sim put the crash risk at ' + r + ' in 100 if it went on. The sergeant had to end it; next time, you end it first.', true]); return; }
    rows.push(['🛡️', 'Risk you avoided', r, 100, 'The sim put the crash risk at ' + r + ' in 100 if it went on. You ended it at zero.', true]);
    S.purWins = (S.purWins || 0) + 1; if (H.stat) H.stat('purWin');
    H.sting('stand'); H.buzz('ok');
    const L = GOOD[how === 'air' ? 1 : 0], line = L[(S.purWins - 1) % L.length].replace('{cs}', S.cs || 'Cadet');
    setTimeout(() => { H.radio('Sgt. Castillo', '(over the radio) ' + line); H.chirp('castillo'); }, 1000);
    // a commendation in the career file, and a point of standing for the first three (standing opens the units)
    const C = H.cond && H.cond(); if (C && C.state) { const pt = (S.purStand || 0) < 3 ? 1 : 0; if (pt) { S.purStand = (S.purStand || 0) + 1; C.bump(1); }
      C.state.file.push({ id: 'purwin', kind: 'record', sev: 0, what: 'Commended for ending a pursuit when the risk outweighed the offense' + (how === 'air' ? ' (handed to Air One)' : '') + '.', owned: true, ans: 'owned', out: 'Commendation', when: Date.now() });
      rows.push(['📁', 'Career file', 0, 0, 'Commendation for a safe call' + (pt ? ', +1 standing' : ''), true]); }
    H.saveS(); }
  return { pur, risk };
}
