// Who courts you (courts.js, journey recs 35, 41, 42, 62): every one of the ten groups courts styles its want fits, every
// style is courted in at least two districts; a group comes only once it thinks well of you, five shifts in, and you
// work its way; a member who disagrees is in the scene; the three answers move the group and the other group their own
// way; the choice comes back next shift; one courting a shift; renown and the case file rows. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const CT = await mod('courts.js'), { GROUPS } = await mod('groups.js');
  const by = {}; for (const gid in CT.COURT) { const c = CT.COURT[gid]; if (!GROUPS[+gid[0]]) errs.push(gid + ': no such group'); if (!c.dis || !c.dis[1] || !c.ask) errs.push(gid + ': no member who disagrees, or no ask'); c.st.forEach((k) => { (by[k] = by[k] || new Set()).add(gid[0]); }); }
  ['talker', 'observer', 'book', 'driver', 'community', 'explorer'].forEach((k) => { if (!by[k] || by[k].size < 2) errs.push(k + ' is courted in fewer than two districts'); });
  for (const gid in CT.COURT) { const o = CT.OPTS[gid]; if (!o || o.length !== 4) { errs.push(gid + ': four options of its own'); continue; } const lens = o.map((t) => t.length); if (Math.max(...lens) > Math.min(...lens) * 1.5) errs.push(gid + ': options differ in length: ' + lens); }
  { const all = Object.values(CT.OPTS).flat(); if (new Set(all).size !== all.length) errs.push('an option is reused across groups'); } /* choices fit the scene (owner's call, 2026-12-26) */
  for (const pick of Object.keys(CT.CHOICE)) {
    const S = { stat: { shifts: 3 }, grp: { 4: { v: [70, 50], met: 0, last: [0, 0] } }, insight: 0 }, out = { award: 0, jot: [] }, C = { list: [], add: (c) => C.list.push(c) }; let seen = null;
    const H = { S, W: () => ({ did: 4, lots: [{ name: 'Justice Plaza', door: [3, 3] }, { name: 'Magnolia Terrace', door: [9, 3] }] }), cues: () => C, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (id) => id,
      dialogue: (lines, done) => { seen = lines; const ch = lines.find((l) => l[0] === 'choice'); const o = ch[1][CT.KEYS4.indexOf(pick)]; if (o && o.fx) o.fx(); done(); } };
    const I = CT.installCourts(H); S.build = 'book'; I.tick(); if (C.list.length) errs.push('courted before five shifts');
    S.stat.shifts = 6; S.build = 'driver'; I.tick(); if (C.list.length) errs.push('the bar courted a driver');
    S.build = 'book'; I.tick(); const c = C.list.pop(); if (!c || c.id !== 'crt_4a') { errs.push('the bar did not court a by-the-book officer'); continue; }
    I.tick(); c.act(); if (!seen.some((l) => l[0] === 'crt4a' && /not one bar/.test(l[1]))) errs.push('no member who disagrees in the scene');
    const v = S.grp[4].v, o = CT.CHOICE[pick]; if (v[0] !== 70 + o.mine || v[1] !== 50 + o.other) errs.push(pick + ': standing ' + v);
    I.tick(); if (C.list.length) errs.push('a second courting the same shift');
    if (CT.renown(S, '4a') < (pick === 'contact' ? 4 : 2)) errs.push(pick + ': renown ' + CT.renown(S, '4a')); if (!I.rows().some((r) => r.gid === '4a' && r.how)) errs.push('no case file row');
    S.stat.shifts = 7; I.tick(); if (!out.jot.some((t) => /🏛/.test(t))) errs.push(pick + ': the choice did not come back'); const n = out.jot.length; I.tick(); if (out.jot.length !== n) errs.push('it came back twice');
    if (C.list.some((x) => x.id === 'crt_4a')) errs.push('courted again'); }
  // inside as well as outside: the group meets in its own room, the two of them at a table, and each has a word after
  { const RM = await mod('rooms.js'), n0 = RM.SEATS.length; let seen = [], P0 = globalThis.__pc; globalThis.__pc = { enterBuilding: () => {} };
    const S = { stat: { shifts: 6 }, grp: { 4: { v: [70, 50], met: 0, last: [0, 0] } }, build: 'book' }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, room = { name: 'Objection! Espresso', door: [5, 5] };
    const H = { S, W: () => ({ did: 4, lots: [{ name: 'Justice Plaza', door: [3, 3] }, room] }), cues: () => C, award: () => {}, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f(), sayAs: (id) => id,
      dialogue: (lines, done) => { seen = seen.concat(lines); const ch = lines.find((l) => l[0] === 'choice'); if (ch) ch[1][2].fx(); done(); } };
    const I = CT.installCourts(H), seats = () => RM.SEATS.slice(n0).map((f) => f({ key: 'cafe' }, room)).filter(Boolean).flat();
    if (seats().length) errs.push('the bar is in its room before it courts you'); I.tick(); const c = C.list.find((x) => x.id === 'crt_4a');
    if (!c || !/inside/.test(c.label) || c.x !== 5.5) errs.push('the cue is not at the bar\'s own room: ' + (c && c.label));
    const P = seats(); if (P.length !== 2 || P.some((p) => !p.look || !p.at)) errs.push('the representative and the member who disagrees are not at the table');
    else { P[1].act.call({ x: 1, y: 1 }); if (!seen.some((l) => /has a table at Objection! Espresso/.test(l[1]))) errs.push('the scene does not know it is in the room'); if (((S.crt || {})['4a'] || {}).k !== 'both') errs.push('talking to the member who disagrees did not start the scene');
      seen = []; P[0].act.call({ x: 1, y: 1 }); if (!seen.some((l) => /Rafael and I are planning/.test(l[1]))) errs.push('the representative has no word after: ' + JSON.stringify(seen)); }
    I.tick(); if (C.list.some((x) => x.id === 'crt_4a')) errs.push('the door cue stays after the scene'); if (seats().length !== 2) errs.push('they leave the room the same shift');
    S.stat.shifts = 7; if (seats().length) errs.push('they are still at the table a shift later'); globalThis.__pc = P0; }
  if (errs.length) { console.log('FAIL tcourts\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tcourts: ten groups court six styles, each of two minds'); console.log('no errors');
})().catch((e) => { console.log('FAIL tcourts', e); process.exit(1); });
