// Coalitions across districts (journey rec 60): groups from different districts who lose to the same front stand
// together once it starts winning. The Millworkers Union Hall and the River Market Old-Timers against the waterfront
// squeeze; the Downtown Business Association and the Riverwalk Merchants against the strip crew; the Maple Court Tenants
// and the Magnolia Terrace Residents against the witness pressure on Justice Row. A coalition forms when its front
// reaches 2 and you know both groups: the Gazette reports it, the Community Trust map shows it under each group, and from
// then on half of what either group thinks of your work reaches the other. If both trust you (60 or better) the
// coalition pushes its front back once, with the members' own calls and eyes.
// Loop: the city remembers -> your career grows. Reads the fronts (S.fronts) and the groups (S.grp); feeds group trust
// (the ripple), the front (fronts.js bump), the Gazette and the Community Trust map (groups.js asks self.__pcCoal).
// Lazy: truths.js loads it; its check rides the one-second tick and does nothing until a front moves. Save key: S.coal.
import { GROUPS } from './groups.js';
import { DISTRICTS } from './data.js';

export const COAL = [
  { id: 'river', a: [3, 1], b: [2, 1], front: 2, vs: 'the waterfront squeeze', gz: ['Mill and River Stand Together', 'The Millworkers Union Hall and the River Market Old-Timers held a joint meeting about Kittredge Bay Partners. Sal Romano and Mae Collins sat at the same table.'],
    push: 'Sal Romano\'s members and Mae Collins\'s old-timers wrote down every Kittredge truck at the marina for a week, with plates and times, and handed it to the detectives.' },
  { id: 'shops', a: [0, 0], b: [2, 0], front: 0, vs: 'the strip crew', gz: ['Shops Share a List', 'The Downtown Business Association and the Riverwalk Merchants now share one loss-prevention list. Linda Park says the crew works both districts.'],
    push: 'The shared list put the same four faces at nine stores in two districts. Loss prevention called it in with dates, and the strip crew lost its van.' },
  { id: 'porches', a: [1, 0], b: [4, 1], front: 4, vs: 'the witness pressure', gz: ['Neighbors Walk Witnesses to Court', 'The Maple Court Tenants and the Magnolia Terrace Residents are walking witnesses from the bus stop to the courthouse. Gloria Reyes and Otis Grant organized it.'],
    push: 'Two witnesses who were going to stay home walked into the courthouse between Gloria Reyes and Mr. Otis Grant. Both testified.' } ];
const G = (p) => GROUPS[p[0]][p[1]], esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
export function installCoalition(H) {
  const S = H.S, R = () => (S.coal = S.coal || {}), grp = (d) => (S.grp || {})[d], val = (p) => { const g = grp(p[0]); return g && g.v ? g.v[p[1]] : null; };
  const set = (p, x) => { const g = grp(p[0]); if (g && g.v) g.v[p[1]] = Math.max(0, Math.min(100, x)); };
  // the Community Trust map: the line under each group in a coalition
  if (typeof self !== 'undefined') self.__pcCoal = (did) => { try { return coalLines(did); } catch (e) { return ''; } }; /* never breaks the trust map */
  const coalLines = (did) => COAL.filter((c) => R()[c.id] && (c.a[0] === did || c.b[0] === did)).map((c) => { const o = c.a[0] === did ? c.b : c.a; return '<p class="calClass">🤝 The ' + esc(G(c.a[0] === did ? c.a : c.b).name) + ' stands with the ' + esc(G(o).name) + ' (' + esc((DISTRICTS[o[0]] || {}).name || '') + ') against ' + c.vs + '. What one thinks of your work, the other hears.</p>'; }).join('');
  function tick() { const r = R(); let ch = false;
    for (const c of COAL) { const st = r[c.id], fr = ((S.fronts || {})[c.front] || {}).n || 0;
      if (!st) { if (fr < 2 || !(grp(c.a[0]) || {}).met || !(grp(c.b[0]) || {}).met) continue; r[c.id] = { sh: (S.stat || {}).shifts || 0, last: [val(c.a), val(c.b)] }; ch = true;
        const Z = (S.gzB = S.gzB || []); if (!Z.some((x) => x[0] === c.gz[0])) { Z.push(c.gz.slice()); while (Z.length > 3) Z.shift(); }
        if (H.beat) H.beat(() => H.jot('🤝 The ' + G(c.a).name + ' and the ' + G(c.b).name + ' stand together against ' + c.vs + '. What one thinks of your work, the other hears now.'), { after: 20, key: 'coal' + c.id }); if (H.stat) H.stat('coalition'); continue; }
      // the ripple: half of what one group's trust moved since the last look reaches its ally
      const va = val(c.a), vb = val(c.b); if (va == null || vb == null) continue; const da = va - st.last[0], db = vb - st.last[1];
      if (da || db) { const ha = Math.trunc(db / 2), hb = Math.trunc(da / 2); if (ha) set(c.a, va + ha); if (hb) set(c.b, vb + hb); st.last = [val(c.a), val(c.b)]; ch = true; }
      if (!st.push && val(c.a) >= 60 && val(c.b) >= 60 && fr > 0) { st.push = (S.stat || {}).shifts || 0; ch = true; try { globalThis.__pc.UC.FR.bump(c.front, -1, 'the coalition'); } catch (e) {} if (H.beat) H.beat(() => H.jot('🧩 ' + c.push), { after: 12, key: 'coalp' + c.id }); if (H.award) H.award(30, 'a coalition that trusts you'); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick };
}
