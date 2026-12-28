// Satisfaction 77 (Mech-AD): what the wrong choice bought goes sour where you can see it. For three shifts after you
// take a temptation (conduct.js commit: the bill, the cash, the line left out, the shove), two things are on the street:
//   the sergeant watches you   Sgt. Castillo stands outside the station door in her campaign hat, arms folded, and
//                              turns to keep you in view as you pass; come near and she has one quiet line, once a shift
//                              (before the hearing she's asking; after it, she's telling you she reads every call now)
//   a cold reception           at the place it happened, the people nearby turn their backs as you come up, and one says
//                              so, once a shift
// Nothing pays here: the lure already did, and this is what it costs. Loop: choose how -> the city remembers. Reads
// conduct.js's record (S.cond.pending, .file) and S.sour (where and when, written by conduct.js commit); feeds the
// street (a spawned Castillo, peds' own cached poses and facing), shown.js's stage for the line, and the stats How to
// Play counts (sourWatch, sourCold). Cheap: nothing per frame; one look a second, people looked up only near the place.
const pc = () => globalThis.__pc || {};
const SPAN = 3, CAST = { skin: '#a26a42', hair: '#2b1d14', shirt: '#1b2a4a', pants: '#141f38', kit: { skin: '#a26a42', hair: '#2b1d14', shirt: '#1b2a4a', pants: '#141f38', hat: 'campaign', hatCol: '#6b4a2a', patch: '#d4a537', boots: '#050505' } };
const ASK = ['(arms folded, watching you a beat too long) Long shift, cadet? Anything you want to tell me before roll call?', '(doesn\'t move) Your camera was on today. I watched the footage.', '(quietly) I know that look. I\'ve seen it on better cadets than you.'],
  TELL = ['(arms folded) I read every one of your calls now. Every one.', '(watches you pass) Clean shift tonight. I\'ll know if it isn\'t.', '(doesn\'t smile) You\'re on my list until you aren\'t. Earn your way off it.'],
  COLD = ['(turns away) Ask the last officer who came through here.', '(back to you) We remember you. Keep walking.', '(won\'t look at you) Nobody here needs anything from you.'];
export function installSours(H) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), Z = () => (S.sourS = S.sourS || {});
  let CA = null, CW = 0; /* { e, did } Castillo, while she stands there */
  // how long ago the last wrong was, and whether IA has heard it yet
  function state() { const c = S.cond || {}, s = sh(), pend = (c.pending || []).filter((p) => s - p.sh <= SPAN), file = (c.file || []).filter((f) => s - f.sh <= SPAN && f.sev >= 1);
    if (!pend.length && !file.length) return null; return { heard: !pend.length, at: (S.sour || []).filter((x) => s - x.sh <= SPAN) }; }
  const near = (e, r) => { const P = pc().P; return P && Math.hypot(e.x - P.x, e.y - P.y) < r; };
  const faceTo = (e, away) => { const P = pc().P; if (!P) return; const f = (P.x - P.y) - (e.x - e.y) >= 0 ? 1 : -1; e.face = away ? -f : f; };
  function say(e, t) { const sw = globalThis.__pcShown; if (sw && sw.bark && !(sw.stage && sw.stage()) && !(sw.quiet && !sw.quiet())) { try { sw.bark(e, t, 4400); return true; } catch (x) {} } return false; }
  function station(W) { const L = (W.lots || []).filter((l) => l.door); return L.find((l) => /Patrol HQ|Substation|Police Station|Precinct/i.test(l.name || '')) || L.find((l) => /^(County )?Courthouse$/i.test(l.name || '')); } /* a district whose station is the courthouse: she waits on its steps (Mech-AE) */
  function clearCa() { if (CA) { clearInterval(CA.iv); try { H.unspawn && H.unspawn(CA.e); } catch (e) {} CA = null; } }
  function tick() { const p = pc(), W = p.W; if (!W || p.inside || !H.spawn) { clearCa(); return; } const st = state(); if (!st) { clearCa(); return; }
    const l = station(W), P = p.P; if (l && P) { const x = l.door[0] - 1.2, y = l.door[1] + 1; if (Math.hypot(x - P.x, y - P.y) > 24 || (CA && CA.did !== W.did)) clearCa();
      else if (!CA) { const e = H.spawn(x, y, Object.assign({}, CAST, { kit: Object.assign({}, CAST.kit), face: -1 })); if (e) { CA = { e, did: W.did }; CA.iv = setInterval(() => { try { watch(); } catch (er) {} }, 250); } } }
    // the cold reception: near the place it happened, in its district
    for (const a of st.at) { if (a.did !== W.did || !a.at || p.curCall) continue; const lot = (W.lots || []).find((q) => q.name === a.at && q.door); if (!lot || !P || Math.hypot(lot.door[0] - P.x, lot.door[1] - P.y) > 9) continue;
      const Zs = Z(), key = 'c:' + a.at, peds = (p.peds || []).filter((q) => q && !q.dog && !q.flag && !q.kid && q !== (CA && CA.e) && Math.hypot(q.x - P.x, q.y - P.y) < 7).slice(0, 3); if (!peds.length) continue;
      peds.forEach((q, i) => setTimeout(() => { faceTo(q, true); q.wait = Math.max(q.wait || 0, 3); q.gest = 'cross'; q.gestT = performance.now() + 2600; }, i * 220)); /* they turn their backs, one after another */
      if (Zs[key] !== sh() && !CW) { CW = 1; setTimeout(() => { CW = 0; if (Zs[key] !== sh() && say(peds[0], COLD[((Zs.n || 0) + 1) % COLD.length])) { Zs.n = (Zs.n || 0) + 1; Zs[key] = sh(); H.saveS && H.saveS(); try { H.stat('sourCold'); } catch (e) {} try { (p.PREM || H.PREM).buzz('bad'); } catch (e) {} } }, 700); } } } /* the line waits for the stage to be free; once said, once a shift */
  function watch() { if (!CA) return; const e = CA.e, p = pc(); if (p.curCall || p.inside) return; e.gest = 'cross'; e.gestT = performance.now() + 900; if (near(e, 14)) faceTo(e); /* she keeps you in view */
    const Zs = Z(), st = state(); if (st && near(e, 5.5) && Zs.w !== sh()) { const L = st.heard ? TELL : ASK; if (say(e, L[(Zs.m = (Zs.m || 0) + 1) % L.length])) { Zs.w = sh(); H.saveS && H.saveS(); try { H.stat('sourWatch'); } catch (x) {} } } }
  setInterval(() => { try { tick(); } catch (e) {} }, 1000);
  const api = { state, tick, get castillo() { return CA && { x: CA.e.x, y: CA.e.y, gest: CA.e.gest, face: CA.e.face }; } };
  globalThis.__pcSours = api; return api;
}
