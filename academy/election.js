// An election the department stays out of (journey rec 51; Fallen London's recurring election). Eastside's District 2
// council race runs over a season: Councilwoman June Beckett (a walking beat on Maple Court, a tenants' hotline; the
// Maple Court Tenants back her) against Ken Albright (speed cameras on Harbor Street, an officer at school drop-off; the
// Eastside Parents' Group backs him). You work three of its events in uniform, a few shifts apart, indoors: the door at
// Albright's rally (Iron Will Boxing Gym), Beckett's coffee at The Donut Stop, and the polling place on election day
// (the Eastside Community Center). Each asks the same thing in its own way: treat both campaigns the same, campaign for
// neither in uniform, and keep the polling place lawful. You never pick the winner: the district does, and who it
// trusts more by election day (S.grp[1], the two groups your policing moved) decides it. The result changes the front:
// Albright's cameras read the car ring's tow plates (the front falls back); Beckett's walking beat moves patrol hours
// off the night streets (the ring gains a step, Maple Court gets its beat).
// Loop: drive the city -> work the event -> choose how to handle it -> the city remembers (the winner, the front, the
// Gazette) -> your career grows (RP, standing, both groups' trust when you stayed out of it). Reads the Eastside groups
// (S.grp, groups.js) and the neutral ground's booth (S.ovh: you heard Albright's plan); feeds the Eastside front
// (fronts.js bump), group trust, IA (S.pow), your file (S.cond), the Gazette (S.gzB) and a hook (cliff.js el_vote).
// Lazy: truths.js loads it; one cue a shift at most, never on a shift another power scene spoke. Save key: S.elec.
import { SEATS } from './rooms.js';
import { MARKS } from './act2.js';
// lawn signs (Journey10 below-bar note): from the first event to the count, a Beckett sign on Birch Lane and an Albright
// sign at Eastgate Apartments; after the count they come down, and the winner's thank-you stays at the Community Center
export const YARD = [{ q: 'elec:yard:b', always: 1, px: 1, d: 1, at: 'Birch Lane', text: 'BECKETT', sub: 'DISTRICT 2', col: '#4ade80', ox: 0 }, { q: 'elec:yard:a', always: 1, px: 1, d: 1, at: 'Eastgate Apartments', text: 'ALBRIGHT', sub: 'DISTRICT 2', col: '#60a5fa', ox: 0 }];
export const THANKS = { k: '1:Eastside Community Center', beckett: ['THANK YOU D2', 'BECKETT'], albright: ['THANK YOU D2', 'ALBRIGHT'] };

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const look = (l) => ({ kit: { shirt: l.shirt, pants: l.pants, hat: 'none', hatCol: '#f5d000', vest: null, vestText: '', tie: l.tie, plain: !!l.tie, patch: null }, hair: l.hair, skin: l.skin, glasses: !!l.glasses });
export const CAND = {
  beckett: { name: 'Councilwoman June Beckett', icon: '🏘', role: 'District 2, running again', look: L('f', '#0f766e', '#1f2937', '#9ca3af', '#8d5524'), plank: 'a walking beat on Maple Court' },
  albright: { name: 'Ken Albright', icon: '📣', role: 'Candidate, District 2 council seat', look: L('m', '#e5e7eb', '#1f2937', '#9ca3af', '#f1c9a5', { tie: '#1d4ed8' }), plank: 'speed cameras on Harbor Street' } };
export const CAST = { tasha: { name: 'Tasha Greer', icon: '📸', role: 'Albright campaign staff', look: L('f', '#1d4ed8', '#1f2937', '#111827', '#a26a42') },
  heckler: { name: 'Lou Parnell', icon: '🪧', role: 'Albright volunteer', look: L('m', '#1d4ed8', '#374151', '#78716c', '#e0b48f') },
  flyer: { name: 'Gary Shue', icon: '📄', role: 'In a Beckett T-shirt', look: L('m', '#0f766e', '#374151', '#4b5563', '#c68e63') },
  clerk: { name: 'Mrs. Odette Vance', icon: '🗳', role: 'Poll deputy, Supervisor of Elections', look: L('f', '#e5e7eb', '#334155', '#d1d5db', '#8d5524', { glasses: true }) } };
// the three events: where, who is there, what happens, four answers [text, grade, reply, file entry for a slip]
export const STAGES = [
  { at: 'Iron Will Boxing Gym', kick: 'DISTRICT 2 · ALBRIGHT\'S RALLY', who: ['albright', 'tasha'], cue: 'Albright\'s rally needs a uniform at the door',
    set: [['narr', 'Iron Will Boxing Gym, the ring pushed to the wall and folding chairs in rows. Two hundred people and a banner: ALBRIGHT FOR DISTRICT 2. You\'re on the door.'],
      ['albright', 'Harbor Street has had three kids clipped in a crosswalk this year. Cameras, and an officer at drop-off. That\'s my promise.'],
      ['tasha', '(she has a camera up) Officer, one quick one? Just stand behind Ken at the rope line. Safety, you know. People love it.']],
    opts: [['Step out of the frame and keep to the door', 'good', [['tasha', '(she lowers the camera) No uniforms in campaign pictures. I knew that. Worth a try.']]],
      ['Tell her uniforms can\'t appear in campaign photos', 'good', [['tasha', 'Fair. (she writes it on her hand) I\'ll tell the photographer too.'], ['albright', '(from the stage, quieter) Thank you, officer.']]],
      ['Stand behind him for one picture, then back out', 'slip', [['tasha', 'Perfect. That\'s the mailer.'], ['@think', 'A uniform behind a candidate, on a mailer, in every box on Maple Court.']], ['Appeared in uniform in a campaign photo.', 'Political activity in uniform, written reprimand.']],
      ['Tell her Beckett\'s people would never ask that', 'slip', [['tasha', '(she lowers the camera slowly) Good to know where the department stands.'], ['@think', 'One sentence, and now you have a side.']], ['Spoke against a candidate while on duty, in uniform.', 'Political activity on duty, written reprimand.']]] },
  { at: 'The Donut Stop', kick: 'DISTRICT 2 · BECKETT\'S COFFEE', who: ['beckett', 'heckler'], cue: 'Beckett\'s coffee needs an officer, inside',
    set: [['narr', 'The Donut Stop, Saturday morning. Councilwoman Beckett is behind the counter pouring coffee for anybody who asks. Forty people, and a sign: KEEP MAPLE COURT A NEIGHBORHOOD.'],
      ['beckett', 'A walking beat on Maple Court. Officers who know the porches by name. That\'s worth more than a camera.'],
      ['heckler', '(from the back, loud) Tell that to the kids on Harbor Street! Cameras save lives, June!'], ['beckett', '(to you, quietly) Officer, can you get him out of here?']],
    opts: [['Ask him to keep it down, same as anyone here', 'good', [['heckler', '(he lowers his voice) Fine. But I\'m staying.'], ['beckett', 'He can stay. (she pours him a coffee) Black?']]],
      ['Stay by the door and let her answer him herself', 'good', [['beckett', '(she turns to him) Lou, come up here and ask it properly. I\'ll answer.'], ['heckler', '(he does) ...Okay. That\'s fair.']]],
      ['Walk him outside for heckling the councilwoman', 'slip', [['heckler', 'You\'re throwing me out for a question? At a public event?'], ['@think', 'He wasn\'t threatening anybody. He was on the wrong side of the room.']], ['Removed a man from a public campaign event for his viewpoint.', 'Unequal treatment at a political event, written reprimand.']],
      ['Tell him Albright\'s cameras won\'t pass anyway', 'slip', [['heckler', 'Oh, the cops are with Beckett? I\'m putting that on the page.'], ['@think', 'He will. With your badge number.']], ['Argued a candidate\'s platform while on duty, in uniform.', 'Political activity on duty, written reprimand.']]] },
  { at: 'Eastside Community Center', kick: 'DISTRICT 2 · ELECTION DAY', who: ['clerk', 'flyer'], cue: 'The polling place asked for an officer',
    set: [['narr', 'Election Day. The Eastside Community Center gym, voting booths in a row, a line out the door. Orange cones mark 150 feet from the entrance, where campaigning has to stop.'],
      ['clerk', 'Officer. The man in the green shirt is handing out Beckett flyers inside my line. I asked him once.'],
      ['flyer', '(holding a stack) I\'m just reminding people. It\'s a free country.']],
    opts: [['Ask him to move past the 150-foot cones', 'good', [['flyer', '(he looks at the cones) Past the orange ones? ...All right.'], ['clerk', 'Thank you. That\'s all I needed.']]],
      ['Back up the poll deputy and let her lead it', 'good', [['clerk', 'Sir, past the cones, please, or I call the Supervisor\'s office.'], ['flyer', '(he goes) Okay, okay.']]],
      ['Take his flyers and tell him to go home', 'slip', [['flyer', 'You can\'t take those! I can hand them out past the cones!'], ['@think', 'He could. Outside the line, those flyers are his to hand out.']], ['Seized campaign literature from a voter-area volunteer.', 'Improper seizure at a polling place, written reprimand.']],
      ['Leave him; he\'s not bothering anybody', 'slip', [['clerk', '(she writes something down) I\'ll call the Supervisor\'s office myself, then.'], ['@think', 'The deputy asked for help keeping the law at the door. You didn\'t give it.']], ['Declined a poll deputy\'s request to enforce the no-solicitation zone.', 'Neglect of duty at a polling place, written reprimand.']]] }];
// the result, the next shift: who won, what changes, the Gazette
export const RESULT = {
  albright: { gz: ['Albright Takes District 2', 'Ken Albright won the District 2 council seat. Speed cameras go up on Harbor Street next month, and an officer will stand at school drop-off.'],
    line: 'Albright won District 2. The Harbor Street cameras go up next month.', front: -1, why: 'Harbor Street\'s new cameras read the car ring\'s tow plates' },
  beckett: { gz: ['Beckett Keeps District 2', 'Councilwoman June Beckett kept her seat. A walking beat starts on Maple Court; the patrol hours come from the night shift.'],
    line: 'Beckett kept District 2. Maple Court gets its walking beat, and the night shift gives up the hours.', front: 1, why: 'the walking beat took patrol hours off the night streets' } };
export const STAGE_GAP = 2;
export function installElection(H) {
  const S = H.S, R = () => (S.elec = S.elec || { st: 0, k: [], g: [] }), now = () => shiftNow(S);
  const sp = (id) => { const P = CAND[id] || CAST[id]; return P && H.sayAs ? H.sayAs('el_' + id, Object.assign({}, P, { look: look(P.look) })) : id; };
  const sub = (lines) => lines.map((l) => [CAND[l[0]] || CAST[l[0]] ? sp(l[0]) : l[0], l[1]]);
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(S.cst) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || ((S.ovh || {}).last || {}).sh === n || ((S.med || {}).last || {}).sh === n || (S.pwl || {}).sh === n; };
  const ready = () => { const r = R(); return r.st < 3 && now() >= 12 && !!(S.grp || {})[1] && (r.sh == null || now() >= r.sh + STAGE_GAP); };
  const ts = (place) => ({ kind: 'talk', place, mood: 'tense', cast: {} });
  function scene(n, at) { const St = STAGES[n], s = { k: null }, lines = sub(St.set.slice());
    if (n === 0 && ((S.ovh || {}).done || {})['1pol']) lines.push(['@think', 'The man from the back booth at the diner, with Dana Whitfield\'s petition. He kept that promise to her, at least.']);
    lines.push(['choice', St.opts.map((o, k) => ({ t: o[0], keepT: 1, fx: () => { s.k = k; }, reply: sub(o[2]) })), 'On duty, at a campaign', { noIdle: 1, noQuiet: 1 }]);
    H.dialogue(lines, () => { if (s.k != null) finish(n, s.k); }, { kicker: St.kick, focus: at, ts: ts(St.at) }); }
  function finish(n, k) { const r = R(), o = STAGES[n].opts[k]; if (r.st !== n) return; r.k[n] = k; r.g[n] = o[1]; r.st = n + 1; r.sh = now();
    const pw = S.pow = S.pow || { v: {}, sc: {} }, bump = (p, x) => { pw.v[p] = Math.max(0, Math.min(100, (pw.v[p] == null ? 50 : pw.v[p]) + x)); };
    if (o[1] === 'slip') { const cd = S.cond = S.cond || {}; cd.standing = Math.max(0, (cd.standing == null ? 70 : cd.standing) - 6); (cd.file = cd.file || []).push({ id: 'el_' + n, kind: 'conduct', sev: 1, what: o[3][0], owned: true, ans: 'owned', out: o[3][1], sh: now(), when: Date.now() }); bump('ia', -3); }
    if (H.award) H.award(o[1] === 'good' ? 25 : 5, o[1] === 'good' ? 'equal treatment' : 'the campaign'); if (H.stat) H.stat('election'); if (H.buzz) H.buzz(o[1] === 'good' ? 'ok' : 'bad');
    if (n < 2 && H.beat) H.beat(() => H.jot(n === 0 ? '📣 Councilwoman Beckett is pouring coffee at The Donut Stop in a couple of shifts. The sergeant wants an officer there too.' : '🗳 Election Day is in a couple of shifts. The Eastside Community Center is the polling place.'), { after: 8, key: 'elnext' });
    if (n === 2) { const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('el_vote', { g: r.g.filter((x) => x === 'good').length }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 8, key: 'elq' }); }
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => c.id === 'elec').forEach((c) => C.drop(c));
    if (H.saveS) H.saveS(); }
  // who the district trusts more by election day decides it: the tenants back Beckett, the parents back Albright
  const winner = () => { const v = ((S.grp || {})[1] || {}).v || [50, 50]; return v[0] > v[1] ? 'beckett' : v[1] > v[0] ? 'albright' : (now() % 2 ? 'beckett' : 'albright'); };
  function result() { const r = R(), w = r.won = winner(), X = RESULT[w], clean = r.g.every((g) => g === 'good'); r.res = now();
    const G = (S.gzB = S.gzB || []); [X.gz].concat(clean ? [['Police Kept Out of It', 'Both District 2 campaigns said the officers at their events treated them the same, and the polling place ran on time.']] : []).forEach((z) => { if (!G.some((x) => x[0] === z[0])) { G.push(z.slice()); while (G.length > 3) G.shift(); } });
    try { globalThis.__pc.UC.FR.bump(1, X.front, X.why); } catch (e) {}
    const g = (S.grp || {})[1]; if (g && g.v) g.v = g.v.map((x) => Math.max(0, Math.min(100, x + (clean ? 3 : -2))));
    if (clean) { const pw = S.pow = S.pow || { v: {}, sc: {} }; pw.v.ia = Math.min(100, (pw.v.ia == null ? 50 : pw.v.ia) + 2); }
    const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('elec:vote') : []; if (H.beat) H.beat(() => H.jot('🗳 ' + X.line + ((out || [])[0] ? ' ' + out[0] : '')), { after: 10, key: 'elres' });
    if (H.award && clean) H.award(30, 'staying out of it'); if (H.stat) H.stat('electionDone'); if (H.saveS) H.saveS(); }
  let pend = false;
  SEATS.push((I, lot) => { const r = R(), n = r.st, nm = lot && lot.name, here = (i) => STAGES[i] && STAGES[i].at === nm; const live = n > 0 && r.sh === now() && here(n - 1);
    if (!live && !(pend && here(n) && ready())) return null; const i = live ? n - 1 : n;
    return STAGES[i].who.map((w, j) => { const P = CAND[w] || CAST[w]; return { id: 'el_' + w, name: P.name, icon: P.icon, look: P.look, at: [[7 + j * 2, 5], [8 + j * 2, 6]], act() { if (live || R().st > i) H.dialogue([[sp(w), j ? '(not looking at you) Okay, officer. Okay.' : 'Thank you for being here, officer.']], () => {}, { focus: [this.x, this.y], ts: ts(nm) }); else scene(i, [this.x, this.y]); } }; }); });
  let shown = -1;
  function yard() { const r = R(), up = r.st > 0 && !r.won, has = MARKS.some((m) => m.q === YARD[0].q);
    if (up && !has) YARD.forEach((m) => MARKS.push(Object.assign({}, m))); else if (!up && has) for (let i = MARKS.length - 1; i >= 0; i--) if (/^elec:yard/.test(MARKS[i].q || '')) MARKS.splice(i, 1);
    if (r.won && THANKS[r.won]) { const e = (S.ever = S.ever || {}); e.place = e.place || {}; if (!e.place[THANKS.k]) { const t = THANKS[r.won]; e.place[THANKS.k] = { sign: t[0], sub: t[1], col: r.won === 'beckett' ? '#4ade80' : '#60a5fa', why: 'The District 2 election' }; MARKS.push({ q: 'ever:' + THANKS.k + ':' + t[0], ever: 1, px: 1, d: 1, at: 'Eastside Community Center', text: t[0], sub: t[1], col: e.place[THANKS.k].col, ox: 0 }); } } }
  function tick() { const W = H.W && H.W(), n = now(), r = R(); let ch = false; yard();
    if (r.st === 3 && r.res == null && n > r.sh) { result(); ch = true; }
    const C = H.cues && H.cues(); if (C && C.drop && !ready()) C.list.filter((c) => c.id === 'elec').forEach((c) => C.drop(c));
    if (W && W.did === 1 && !W.inside && C && shown !== n && ready() && !busy()) { const St = STAGES[r.st], l = (W.lots || []).find((x) => x.door && x.name === St.at), G = globalThis.__pc;
      if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = n; pend = true; ch = true; if (!C.list.some((c) => c.id === 'elec')) C.add({ id: 'elec', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: '🗳', label: St.cue, tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready, winner };
}
