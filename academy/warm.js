// a district you turned around looks it (satisfaction item 88, show don't tell): the more blocks that trust you (block
// trust 4 or more, game.js blockTrust), the warmer its daylight and the softer its night (game.js darkness() reads
// __pc.warmK, 0 to 1: 16 warm blocks is all the way). The first time it reaches halfway and all the way in a district,
// your partner notices it out loud, through the pacing director, so the change is seen before it is ever named.
// Loop: the city remembers -> the street shows it. Reads block trust (S.btrust) and the partner; feeds the light and
// the partner's voice. Loaded by shift13.js. Cost: one pass over at most 169 blocks every four seconds.
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const SAID = [
  ['Notice that? Porch lights left on all over {d}. People don\'t do that on a block they\'re scared of.', 'Somebody waved at us from a window back there. Took me a second to realize it was on purpose.'],
  ['{d} looks different than the day we started. Brighter. That\'s not the weather, that\'s people.', 'Remember when nobody in {d} would open a door for us? Look at it now.']];
export function install(H) { const P = pc(); if (!P || install.done) return; install.done = true; const S = H.S;
  const ptn = () => { try { const p = P.VAR.partner(); return p && p.p && p.p.name ? p.p.name.replace(/^Ofc\. /, '') : 'Sgt. Castillo'; } catch (e) { return 'Sgt. Castillo'; } };
  const tick = () => { try { const W = P.W; if (!W) { P.warmK = 0; return; } if (P.inside) return;
      const T = (S.btrust || {})[W.did] || {}; let n = 0; for (const k in T) if (T[k] >= 4) n++; const k = Math.min(1, n / 16); P.warmK = k;
      const lv = k >= 1 ? 2 : k >= .5 ? 1 : 0, ws = (S.warmSaid = S.warmSaid || {}); if (lv > (ws[W.did] || 0)) { ws[W.did] = lv; H.saveS();
        const d = (W.D && W.D.name) || 'the district', line = SAID[lv - 1][(W.did + lv) % 2].replace('{d}', d), who = ptn();
        P.PACE && P.PACE.beat ? P.PACE.beat(() => { try { P.late.radio(who, line); } catch (e) {} try { H.stat('warmSeen'); } catch (e) {} }, { after: 8, key: 'warm' + W.did }) : 0; } } catch (e) {} };
  tick(); setInterval(tick, 4000); }
