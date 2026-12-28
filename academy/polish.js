// Patrol City polish layer: call debriefs, daily routines, street greetings, voiced scenes, chapter title cards and
// recaps, accessibility and controls (text size, colour modes, readable font, key remapping, gamepad), collectible
// case files and the Academy Season track. Everything here is cosmetic or presentational; no live fire anywhere.
import { ROUTINE4 } from './act2.js';
import { VOICES } from './voices.js';
import { MB } from './mechb.js';
import { APPROACH_BONUS } from './callplay.js';
import { installKeyMap } from './keymap.js';
import { RANKS } from './data.js';
const slotOf = (h) => h < 6 ? 3 : h < 12 ? 0 : h < 18 ? 1 : 2;
export function installPolish(H) {
  let CC = null; setTimeout(() => import('./callcards.js').then((m) => { CC = m; }).catch(() => {}), 7000); setTimeout(() => Promise.all([import('./soundwatch.js'), import('./squadlink.js')]).then(([m, q]) => { H.SW8 = m.installSoundWatch(H); H.SQL = q.installSquadLink(H); }).catch(() => {}), 3000); /* mobile 299-300: a sound chip after an iOS interruption, one audio session; 428: squad invite links */ import('./shift13.js').then((m) => m.install(H)).catch(() => {}); /* shift structure and pacing (items 396-419): right away, so the start screen carries the shift length */ let R11 = null; setTimeout(() => import('./radio11.js').then((m) => { R11 = m; MB.owe = m.owe; m.install(H); }).catch(() => {}), 9000); /* the radio glossary and emergency traffic (items 246, 235) */ /* call cards (items 48, 69): loaded in idle time, read at the debrief and in the journal */
  const S = H.S, esc = H.esc;
  // item 446: the ranks count down inside a title (Squad Leader 3, then 2, then 1), so the debrief names the next rank
  // and draws a short ladder that reads upward: where you are, the next rung filling, the one after
  const rungs = (cur, next, pct) => { const i = RANKS.findIndex((r) => r[1] === next), after = i >= 0 && RANKS[i + 1] ? RANKS[i + 1][1] : ''; return '<span class="rkL"><i>' + esc(String(cur).replace(/ · .*/, '')) + '</i><b style="--p:' + pct + '%">' + esc(next) + ' <small>next rank · ' + pct + '%</small></b>' + (after ? '<i>' + esc(after) + '</i>' : '') + '</span>'; };
  S.cfg = S.cfg || {}; if (S.cfg.voice == null) S.cfg.voice = 'story'; if (!S.cfg.tsize) S.cfg.tsize = 'normal'; if (!S.cfg.cmode) S.cfg.cmode = 'none'; if (!S.cfg.font) S.cfg.font = 'default';
  S.cards = S.cards || {}; S.caseSets = S.caseSets || {}; S.grades = S.grades || {}; S.titles = S.titles || {};
  const hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  // ================= 1. CALL DEBRIEF =================
  function grade(score) { return score >= 92 ? 'S' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 45 ? 'C' : 'D'; }
  const GCOL = { S: '#f5b800', A: '#22c55e', B: '#38bdf8', C: '#a78bfa', D: '#94a3b8' };
  // a debrief row: icon, label, score out of max, note. A row with no max is words, not a score (the co-op quote,
  // PLANDLG 88: "it quotes, it never scores"), so it shows no number and no bar.
  function rowHTML(r, st, cls) { const q = !r[3], perf = !q && !r[5] && r[3] >= 5 && r[2] >= r[3]; /* perfect-row flourish (mechanics item 9): a scored row at full marks flashes gold with a brass tag */ return '<div class="dbfRow' + cls + (q ? ' dbfQuote' : '') + (perf ? ' perf' : '') + '"' + st + '><i>' + r[0] + '</i><div><b>' + r[1] + (perf ? '<em class="dbfTag">FULL MARKS</em>' : '') + (q ? '' : '<span>' + r[2] + '/' + r[3] + '</span>') + '</b>' + (q ? '' : '<u><s style="--w:' + Math.round(r[2] / r[3] * 100) + '%"></s></u>') + '<small>' + esc(r[4]) + '</small></div></div>'; }
  // results never slam in (transitions, 2026-12-19): a short beat card names how the call closed, then the debrief.
  // Tap skips it; Scene view Off and reduced motion go straight to the debrief.
  function debrief(d, onDone) { if ((S.cfg && (S.cfg.stage === 'off' || S.cfg.motion === false)) || !d || (/[?&]mock\b/.test(location.search) && !/[?&]beats\b/.test(location.search))) return debrief0(d, onDone); /* test runs keep the old timing unless they ask (&beats) */
    const el = document.createElement('div'); el.className = 'beatCard'; el.innerHTML = '<small>' + esc(d.prio === 1 ? 'PRIORITY 1' : d.prio === 2 ? 'PRIORITY 2' : 'ROUTINE') + '</small><b>' + esc(d.title || 'Call') + '</b><i>' + (!d.n || d.right / d.n >= .6 ? 'CLEARED' : 'ON RECORD') + '</i>'; /* the card agrees with how it went */ document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on')); if (H.gEvent) H.gEvent('beat-card', 'results'); let gone = false; const go = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => el.remove(), 260); debrief0(d, onDone); }; el.onclick = go; setTimeout(go, 750); }
  // the Approach row explains itself (mechanics item 38): it names the moment (the way in, by its question), what you
  // chose, and when that wasn't the best fit, the way that would have fit and why. A miss is remembered, so the next
  // time the same question comes up the debrief can say you learned it
  const qt = (t0) => { const t = String(t0 || '').replace(/^📓\s*/, ''); return (/^["“]/.test(t) ? t : '“' + t + '”').replace(/([.?!])(["”])$/, '$2'); };
  function apxNote(d) { const a = d.apx, B = (o) => APPROACH_BONUS[o.eff] || 1; if (!a || !a.opts) return d.approach === 'good' ? 'Right for this call.' : d.approach === 'ok' ? 'Workable here.' : 'A different way in fits this call better.';
    const norm = (t) => String(t || '').replace(/^📓\s*/, '').replace(/^["“]|["”]$/g, '').trim(), ch = a.opts.find((o) => d.eff && o.eff === d.eff) || a.opts.find((o) => norm(o.t) === norm(d.pick0)), best = a.opts.slice().sort((x, y) => B(y) - B(x))[0], key = a.q.slice(0, 40), seen = (S.apxMiss = S.apxMiss || {});
    if (ch && B(ch) >= B(best)) { const was = seen[key]; delete seen[key]; return 'On the way in, you chose ' + qt(ch.t) + '. Right for this call.' + (was ? ' Last time you went another way; this one stuck.' : ''); }
    seen[key] = (seen[key] || 0) + 1; const keys = Object.keys(seen); if (keys.length > 12) delete seen[keys[0]];
    return (ch ? 'On the way in, you chose ' + qt(ch.t) + '. Workable. ' : a.q + ' No way in was chosen. ') + 'What fits here: ' + qt(best.t) + '. ' + (a.why || ''); }
  // item 63: the debrief ends on what's next: Your Path's next step (court, a promise, a call holding, the facts a district still needs)
  function nextLine() { let n = null; try { const p = globalThis.__pc && globalThis.__pc.PATH; n = p && p.nextStep ? p.nextStep() : null; } catch (e) {} return n && n.t ? '<div class="dbfNext" data-nonext><i>' + (n.icon || '➡️') + '</i><span><b>Next</b>' + esc(n.t) + '</span></div>' : ''; }
  function debrief0(d, onDone) {
    const cs = S.cleanStop && Date.now() - S.cleanStop < 6e5; if (cs) S.cleanStop = 0; /* stopconsole.js */
    const acc = d.n ? d.right / d.n : 1, rows = [
      ['🧠', 'By the book', Math.round(acc * 55), 55, d.right + ' of ' + d.n + ' right'],
      d.prio === 1 || d.prio === 2 ? ['⏱️', 'Response', d.fast ? 15 : d.resp < 90 ? 8 : 3, 15, d.fast ? 'Fast response' : 'Arrived in ' + Math.max(1, Math.round(d.resp / 60 * 45 / 60)) + ' min (game time)'] : ['⏱️', 'Response', 0, 0, 'Routine: no clock on this one. Doing it right is what counts.', 1], /* item 44: speed scores only when someone is waiting on an emergency; a careful routine call never grades worse for it */
      d.approach === undefined ? null : ['🎯', 'Approach', d.approach === 'good' ? 10 : d.approach === 'ok' ? 5 : 0, 10, apxNote(d)],
      ['🤝', 'Community', Math.min(15, (d.wrap === 'case' || d.wrap === 'resources' ? 10 : 3) + (d.calm ? 5 : 0) + (cs ? 5 : 0)), 15, (d.wrap === 'case' ? 'Left a case number' : d.wrap === 'resources' ? 'Connected them with resources' : 'Cleared quickly' + (d.calm ? ' · kept it calm' : '')) + (cs ? ' · a clean stop, ended friendly' : '')]
    ].filter(Boolean);
    (d.extra || []).forEach((r) => rows.push(r));
    { const pr = MB.prepNote && MB.prepNote(S); if (pr) rows.splice(rows.length - (d.extra || []).length, 0, pr); } { const cr = MB.c11Rows ? MB.c11Rows() : []; cr.forEach((r) => rows.splice(rows.length - (d.extra || []).length, 0, r)); } /* the call's extra beat (core11.js: a harder variant, a supervisor's call, a connection): informs, never scores */ /* the prep move on the way (item 37, prep.js): a core row that informs, never scores */
    if (d.coop) rows.push(['🛡️', 'Teamwork', 5, 5, 'Ran backup with ' + d.coop]);
    const base = rows.filter((r) => r[1] !== 'Teamwork' && !r[5]), /* r[5]: a row that informs, not scores (your partner's trust) */ score = Math.min(100, Math.round(base.reduce((a, r) => a + r[2], 0) / base.reduce((a, r) => a + r[3], 0) * 100) + (d.coop ? 5 : 0)), g = grade(score), key = d.title, best = S.grades[key];
    const better = !best || 'DCBAS'.indexOf(g) > 'DCBAS'.indexOf(best); if (better) S.grades[key] = g; const qQ = MB.words ? MB.words(d, g, esc) : null; const supL = MB.c11Settle ? MB.c11Settle(g) : ''; /* item 57: the person's last word on this call (core11.js) */ const ccR = CC ? CC.record(S, d, g, (S.cal && S.cal.day) || 0, qQ && qQ.q) : null; const stay = (S.calls || 0) >= 10 && !!H.gossip && !!S.lastScene && S.lastScene.where === d.where; /* items 67+68, Stay a minute: on a call written as a scene, once you have ten behind you */ H.stat('callGrade' + g); if (g === 'S') H.stat('callS'); H.saveS();
    H.setMood('debrief');
    // balancing pass 5: a call with many parts doesn't bury the debrief. The core rows stay; of the rest, the three most
    // worth reading (the weakest first) show, and everything else folds under "more"
    const core = rows.slice(0, rows.length - (d.extra || []).length - (d.coop ? 1 : 0)), extra = rows.slice(core.length), keep = extra.length > 3 ? extra.slice().sort((a, b) => (a[3] ? a[2] / a[3] : -1) - (b[3] ? b[2] / b[3] : -1)).slice(0, 3) : extra, rowsShown = core.concat(extra.filter((r) => keep.indexOf(r) >= 0)), folded = extra.filter((r) => keep.indexOf(r) < 0);
    // build-up, then payoff: the rows fill one by one while the score counts up, and the grade lands last with the sting
    const reduce = S.cfg.motion === false || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches), slam = reduce ? 0 : 300 + rows.length * 120 + 850;
    if (!slam) H.sting(g === 'S' || g === 'A' ? 'gradeS' : 'grade');
    H.openModal('<div class="dbf"><div class="dbfHead"><small>' + esc(d.prio === 1 ? 'PRIORITY 1' : d.prio === 2 ? 'PRIORITY 2' : 'ROUTINE') + ' · CALL CLEARED</small><h2>' + esc(d.title) + '</h2><p>' + esc(d.where) + (d.role ? ' · ' + esc(d.role) : '') + '</p>' + (qQ ? qQ.html : '') + (supL ? '<p class="dbfSup">' + esc(supL) + '</p>' : '') + '</div>' +
      '<div class="dbfGrade dg' + g + (slam ? ' wait' : '') + '" style="--g:' + GCOL[g] + ';--slam:' + slam + 'ms"><b>' + g + '</b><span><n>' + (slam ? 0 : score) + '</n><i>/100</i></span>' + (better && best ? '<em>New best (was ' + best + ')</em>' : best && !better ? '<em>Best: ' + best + '</em>' : '<em>First time on this call</em>') + '</div>' +
      (d.loop ? '<div class="dbfLoop"><div><i>🎯</i><span><b>You chose</b>' + esc(d.loop.chose.replace(/([.?!])(["”])\.$/, '$1$2')) + '</span></div><div><i>🏙</i><span><b>The city remembers</b>' + esc(d.loop.keep) + '</span></div><div><i>⭐</i><span><b>Your career</b>' + (d.loop.next ? '' : esc(d.loop.rank)) + (d.loop.next ? rungs(d.loop.rank, d.loop.next, d.loop.pct) + (d.loop.pct >= 90 && d.loop.left > 0 && d.xp > 0 ? '<small class="dbfNear">' + esc(d.loop.left + ' RP to go: ' + (d.xp >= d.loop.left ? 'one more call like this one gets you there.' : 'about ' + Math.ceil(d.loop.left / d.xp) + ' more calls like this one, or one priority call done clean.')) + '</small>' : '') : '') + '<u><s style="--w:' + d.loop.pct + '%"></s></u></span></div>' + nextLine() + '</div>' : '') +
      '<div class="dbfRows">' + rowsShown.map((r, k) => rowHTML(r, ' style="--d:' + (k * 120 + 300) + 'ms"', '')).join('') + (folded.length ? '<details class="dbfMore"><summary>' + folded.length + ' more</summary>' + folded.map((r) => rowHTML(r, '', ' in')).join('') + '</details>' : '') + '</div>' +
      ((d.qs || []).length ? '<div class="dbfQs"><b>What came up</b>' + d.qs.map((q) => '<div class="' + (q.ok ? 'ok' : 'no') + '"><i>' + (q.ok ? '✓' : '✗') + '</i><p>' + esc(q.stem) + (!q.ok && q.fact ? '<small>' + esc(q.fact) + '</small>' : '') + '</p></div>').join('') + '</div>' : '') +
      '<div class="dbfXp">+' + d.xp + ' RP' + (g === 'S' ? ' <b>+25 S-rank bonus</b>' : '') + (CC ? CC.payLine(ccR, esc) : '') + '</div>' + (stay ? '<div class="dbfStay" id="dbfStay"></div>' : '') + '<div class="qAct">' + (stay ? '<button type="button" class="ghost" id="mStay">Stay a minute</button>' : '') + '<button type="button" id="mDone">Back in service</button></div></div>');
    if (stay && H.$('mStay')) H.$('mStay').onclick = () => { const b = H.$('mStay'), box = H.$('dbfStay'); b.remove(); let t = null; try { t = H.gossip(); } catch (e) {} H.stat('stayMin');
      box.innerHTML = t ? '<i>🗣</i><span><b>You stay a minute</b>Someone who saw it all lingers by the curb: "' + esc(String(t).replace(/^"|"$/g, '')) + '"</span>' : '<i>🗣</i><span><b>You stay a minute</b>It settles. Nobody has anything more to say, and that is a good sign.</span>';
      box.classList.add('on'); if (t) { H.award(3, 'stayed a minute'); if (H.tick) H.tick(4); } };
    H.$('mDone').onclick = () => { H.setMood(null); { const P = window.__pc, from = document.querySelector('.dbfGrade'), to = document.getElementById('hRank'); if ((g === 'S' || (ccR && (ccR.isNew || ccR.better))) && P && P.flySpark && from && to) P.flySpark(from, to); } /* the grade itself flies to the meter it fills (satisfaction 100) */ if (g === 'S') H.award(25, 'S-rank call'); if (ccR && (ccR.isNew || ccR.better)) H.award(ccR.full ? 150 : ccR.isNew ? 10 : 5, 'call card'); onDone && onDone(g); };
    if (!reduce && S.sound !== false && H.beep) rowsShown.forEach((r, k) => { if (r[3] >= 5 && !r[5] && r[2] >= r[3]) setTimeout(() => { if (document.querySelector('.dbf')) { H.beep(784, .06, 'triangle', .025); H.beep(1175, .09, 'triangle', .02, .06); } }, k * 120 + 300 + 380); }); /* each full-marks row answers as it lands */
    if (slam) { const box = document.querySelector('.dbfGrade'), num = box && box.querySelector('n'), t0 = performance.now(), run = slam - 250; let last = -1, k = 0;
      const step = (now) => { if (!box || !box.isConnected) return; const e = Math.min(1, (now - t0) / run), v = Math.round(score * (1 - Math.pow(1 - e, 2))); if (v !== last) { last = v; num.textContent = v; if (++k % 3 === 0 && H.tick) H.tick(Math.min(20, k / 3)); } if (e < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      setTimeout(() => { if (!box || !box.isConnected) return; box.classList.remove('wait'); box.classList.add('slam'); num.textContent = score; H.sting(g === 'S' || g === 'A' ? 'gradeS' : 'grade'); if (H.shake) H.shake(g === 'S' ? 7 : g === 'A' ? 4 : 2, .35); if (H.buzz) H.buzz(g === 'S' || g === 'A' ? 'ok' : 'tap'); }, slam); }
  }

  // ================= 2. DAILY ROUTINES =================
  // [day spot, evening spot]; null means their usual place. Day is 06:00 to 18:00.
  const ROUTINE = {
    dot: ['Palmetto Row', null], delgado: [null, 'Night Owl Diner'], pruitt: [null, 'Palmetto Row'], marcus: [null, 'Spokes & Spares'], okafor: [null, 'Harbor View Apartments'], kevin: [null, 'Slice of Justice'], walt: [null, 'Night Owl Diner'], hollis: [null, 'Founders Park'], priya: [null, 'Founders Plaza'],
    rosa: [null, 'Maple Court'], reyes: [null, "Tony's Pizza"], dez: ['Eastside Middle School', null], jamal: ['Fade Factory', null], bea: [null, 'Birch Lane'], andy: [null, 'Eastside Dog Park'], mo: [null, null],
    johnson: [null, 'Willow Street'], hal: [null, 'Pelican Diner'], cora: [null, 'The Rowboat Café'], eli: [null, 'Riverwalk'], toby: [null, 'River Market'], gus: [null, 'Riverwalk'],
    lupe: [null, 'Railside Apartments'], carl: ['Millworker Row', null], pat: ['Railside Apartments', null], hector: [null, 'The Lunch Pail'], gerald: [null, 'The Lunch Pail'],
    moore: [null, 'The Gavel Grill'], hattie: [null, 'Magnolia Terrace'], nico: [null, 'Gavel Green'], barnes: [null, 'Objection! Espresso'], greer: [null, 'Gavel Green']
  };
  let rT = 1;
  function routines(dt) {
    rT -= dt; if (rT > 0 || H.inside || H.cine()) return; rT = 2.5; const W = H.W, P = H.P; if (!W || !W.lots) return; const day = H.hour() >= 6 && H.hour() < 18, slot = slotOf(H.hour());
    H.regs.slice().forEach((r) => {
      const R4 = ROUTINE4[r.n.id], R = ROUTINE[r.n.id]; if ((!R && !R4) || (H.storyNpc && H.storyNpc() === r.n.id)) return; const want = (R4 ? R4[slot] : (day ? R[0] : R[1])) || H.homeOf(r.n); if (!want) return;
      const lot = W.lots.find((l) => (l.name || '').indexOf(want) >= 0) || W.lots.find((l) => l.kind === want); if (!lot || lot === r.lot) return;
      if (Math.hypot(r.x - P.x, r.y - P.y) < 16) return; const [dx, dy] = lot.door; if (Math.hypot(dx - P.x, dy - P.y) < 12) return; // never pop in or out in front of you
      H.moveReg(r, lot);
    });
  }
  const whereNow = (n) => { const R4 = ROUTINE4[n.id]; if (R4) return R4[slotOf(H.hour())] || null; const R = ROUTINE[n.id]; if (!R) return null; const day = H.hour() >= 6 && H.hour() < 18; return (day ? R[0] : R[1]) || null; };

  // ================= 3. STREET GREETINGS =================
  const BARKS = []; let bT = 3, pairT = 0; const barkCool = new Map();
  function barkLine(n) {
    const f = (S.npc || {})[n.id] || 0, tr = (S.trust || {})[H.W.did] == null ? 50 : S.trust[H.W.did], h = H.hour(), first = (n.name || '').replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.|Sgt\.|Judge|Father|Coach|Captain|Tía|Doña|Miss)\s+/, '').split(' ')[0];
    if (n.cat) return rnd(['Mrrp.', '(slow blink)', '(tail flick)']);
    { const tn = S.tierNew; if (tn && tn.n && f >= 1 && Date.now() - tn.t < 3 * 864e5 && !(tn.seen || {})[n.id]) { tn.seen = tn.seen || {}; tn.seen[n.id] = 1; return rnd(['Heard you made ' + tn.n + '! Look at you.', tn.n + ', huh? About time.', 'Somebody got promoted. ' + tn.n + '!']); } }
    if (f < 5 && Math.random() < .3 && H.wxBark) { const w = H.wxBark(); if (w) return w; }
    const tod = h < 11 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
    if (f >= 3 && S.title && Math.random() < .25) return rnd([tod + ', ' + S.title + '!', 'Well, if it isn\'t ' + S.title + '.', S.title + '! Heard about that.']);
    { const V = VOICES[n.id]; if (f >= 1 && V && V.hi && Math.random() < .6) return rnd(V.hi); } /* their own hello (natural-speech rec 3) */
    if (f >= 5) return rnd(['Hey, you! Come over here and say hi.', tod + ', partner.', 'Oh, I\'m so glad to see you.', 'Look who it is.']);
    if (f >= 3) return rnd([tod + ', cadet.', 'Hey. How\'s your shift going?', 'Good to see you around.', 'Hey, come find me later, okay?']);
    if (f >= 1) return rnd([tod + ', officer.', 'Oh, hey. Hi.', 'Back on patrol?', 'Hi there.']);
    if (tr < 35) return rnd(['…', 'Didn\'t call you.', 'Hmph.', '(looks away)']);
    if (tr > 70) return rnd(['Thanks for looking out for us.', tod + ', officer!', 'Glad you\'re around.', 'Appreciate you.']);
    return rnd([tod + '.', 'Officer.', 'Hey.', '(nods)']);
  }
  const PED = { lo: ['…', '(crosses the street)', 'Not today, man.', '(avoids eye contact)', 'I didn\'t do anything.', '(looks down at their phone)'], mid: ['(nods)', 'Hey.', 'Officer.', 'Busy day?', 'Hot one, huh?', 'Morning. Or whatever it is.', '(half a wave)'], hi: ['Thanks for being out here!', 'Hey! Stay safe, okay?', '(waves big)', 'My kid wants to be a cop. Say hi!', 'You all doing okay? Need water?', 'Saw you last week. You were nice to my mom.'] };
  // the nuisance score (dialogue plan item 100): how often street chatter repeats a line this session or talks over another
  // bubble. Read by the playtest report; one counter each
  const NZ = { said: 0, rep: 0, over: 0 }, NZT = new Map();
  function nzTick() { for (const b of BARKS) { if (b._nz) continue; b._nz = 1; const t = String(b.text); NZ.said++; const c = (NZT.get(t) || 0) + 1; NZT.set(t, c); if (c > 1) NZ.rep++; if (BARKS.length > 1) NZ.over++; } if (NZT.size > 2000) NZT.clear(); }
  const CATCOOL = { info: 20000, small: 25000, pair: 60000 }, CATT = {}, CATN = {};
  // an urgent line cuts through: no cooldown, and it clears small talk off the screen (one bubble per event)
  function urgentBark(e, text) { for (let i = BARKS.length - 1; i >= 0; i--) if (!BARKS[i].urgent) BARKS.splice(i, 1); BARKS.push({ e, text, t: 3.8, t0: 3.8, urgent: 1 }); CATN.urgent = (CATN.urgent || 0) + 1; }
  function barks(dt) {
    for (let i = BARKS.length - 1; i >= 0; i--) { BARKS[i].t -= dt; if (BARKS[i].t <= 0) BARKS.splice(i, 1); } nzTick();
    bT -= dt; if (bT > 0 || H.cine() || H.paused()) return; bT = .5; const P = H.P, now = performance.now(); if (P.inCar && P.moving) return;
    if (BARKS.length >= 2) return;
    /* cooldowns by category (dialogue plan item 101): info (a regular you know, gossip), small talk (a passer-by), and
       overheard pairs each wait their own time after one plays; small talk backs off further while the nuisance score
       is high. Urgent lines (urgentBark) skip all of it */
    const cool = (k) => now < (CATT[k] || 0), hold = (k) => { CATT[k] = now + CATCOOL[k] * (k === 'small' && NZ.said > 8 && (NZ.rep + NZ.over) / NZ.said > .3 ? 1.6 : 1); CATN[k] = (CATN[k] || 0) + 1; };
    for (const r of H.regs) { const d = Math.hypot(r.x - P.x, r.y - P.y); if (d > 3.2 || d < .6) continue; const id = r.n.id; if ((barkCool.get(id) || 0) > now || cool('info')) continue; barkCool.set(id, now + 90000); hold('info'); BARKS.push({ e: r, text: barkLine(r.n), t: 3.4, t0: 3.4 }); H.faceTo(r); if (((S.npc || {})[id] || 0) >= 1 || Math.random() < .3) { r.waveT = now + 1600; r._greet = now; } return; }
    /* two passers-by talking to each other as you go by (dialogue plan item 46): a pair within a step of each other,
       both close to you, one line each, the second answering the first; once a minute at most */
    if (BARKS.length) return; /* small talk and pairs never talk over a bubble already up (nuisance fix, item 100) */
    if (H.line && now > (pairT || 0) && !cool('pair') && Math.random() < .12) { for (const p of H.peds) { if (Math.hypot(p.x - P.x, p.y - P.y) > 3.2 || (p.barkT || 0) > now) continue; const q = H.peds.find((o) => o !== p && Math.hypot(o.x - p.x, o.y - p.y) < 1.3 && (o.barkT || 0) <= now); if (!q) continue;
        const l = H.line(null, 'pair'); if (!l || l.indexOf('|') < 0) break; const [l1, l2] = l.split('|'); p.barkT = q.barkT = now + 120000; pairT = now + 60000; hold('pair'); BARKS.push({ e: p, text: l1, t: 3.2, t0: 3.2 }); setTimeout(() => BARKS.push({ e: q, text: l2, t: 3.4, t0: 3.4 }), 1700); if (H.stat) H.stat('overheard'); return; } }
    if (!cool('small') && Math.random() < .25) { const tr = (S.trust || {})[H.W.did] == null ? 50 : S.trust[H.W.did]; for (const p of H.peds) { const d = Math.hypot(p.x - P.x, p.y - P.y); if (d > 2.4) continue; if ((p.barkT || 0) > now) continue; p.barkT = now + 120000; const gs = tr >= 35 && Math.random() < .45 && H.gossip ? H.gossip() : null; hold(gs ? 'info' : 'small'); BARKS.push({ e: p, text: gs || (H.line && H.line(p)) || rnd(tr < 35 ? PED.lo : tr > 70 ? PED.hi : PED.mid), t: gs ? 4.6 : 2.8, t0: gs ? 4.6 : 2.8 }); return; } }
  }
  // a stage direction is acted, never said (coordinator, Mech-AF): "(arms folded) I read every call" puts the speaker's
  // arms across their chest and shows only the words; "(turns away)" turns their back to you as they say it
  function direct(b) { if (typeof b.text !== 'string') return; const m = /^\s*\(([^)]{1,90})\)\s*/.exec(b.text); if (!m) return; b.text = b.text.slice(m[0].length); const s = m[1].toLowerCase(), e = b.e, P = H.P; if (!e || e === P) return; const until = performance.now() + (b.t0 || 3.4) * 1000;
    if (/fold|cross|doesn.t (move|smile)|won.t look|back to|turns? away|stiff|arms/.test(s)) { e.gest = 'cross'; e.gestT = until; } else if (/hip|hands on/.test(s)) { e.gest = 'hip'; e.gestT = until; } else if (/wav|raises? a hand|points?/.test(s)) { e.gest = 'raise'; e.gestT = until; }
    if (P && /won.t look|back to|turns? away/.test(s)) { const f = (P.x - P.y) - (e.x - e.y) >= 0 ? 1 : -1; e.face = -f; } else if (P && /watch|look/.test(s)) e.face = (P.x - P.y) - (e.x - e.y) >= 0 ? 1 : -1; }
  // per frame this only stamps each bubble's cached sprite: no font parsing, no save/restore, one transform read for all
  function drawBarks(g) {
    if (!BARKS.length) return;
    const k = Math.min(6, Math.max(1, g.getTransform().a)), a0 = g.globalAlpha;
    for (const b of BARKS) {
      const q = H.posOf(b.e), sx = q[0], sy = q[1], a = Math.min(1, b.t / .3, (b.t0 - b.t) / .2 + .2), y = sy - (b.urgent ? 88 : b.stg && self.__pcStg ? (b.e && (b.e.sit || b.e.inCar || b.e.car) ? 30 : 40) : 62) + ((b.e && b.e.barkDy) || 0) - Math.min(1, (b.t0 - b.t) * 4) * 4; /* a staged line (shown.js) sits just over its speaker's head, seated or at a car window lower still: the name tags the 62 clears have faded for the moment (Mech-AF) */ /* a flagger's shout sits above their 'Officer!' bubble (game.js, sy - 81 to sy - 54), not on it */
      g.globalAlpha = Math.max(0, a);
      if (!b.lines) { direct(b); const f0 = g.font; g.font = '600 10px Meridian Text, system-ui, sans-serif'; const words = (Array.isArray(b.text) ? b.text.join(' ') : String(b.text == null ? '' : b.text)).split(' '), out = []; /* a bark's text can arrive as a list of lines (treps, CI) */ let cur = ''; for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > 168 && cur) { out.push(cur); cur = wd; } else cur = t; } out.push(cur); b.lines = out; b.w = Math.min(182, Math.max(...out.map((l) => g.measureText(l).width))) + 14; g.font = f0; } // wrapped once per bark
      const w = b.w, hh = 6 + b.lines.length * 12;
      // the bubble and its text are drawn once into a sprite at the current zoom, then stamped each frame as it fades and
      // rises; zooming in past it redraws it sharp
      if (!b.spr || k > b.k * 1.15) { const c = document.createElement('canvas'), cw = w + 4, ch = hh + 9; c.width = Math.ceil(cw * k); c.height = Math.ceil(ch * k); const q = c.getContext('2d'); q.scale(k, k); q.translate(cw / 2, hh + 2);
        q.font = '600 10px Meridian Text, system-ui, sans-serif'; q.fillStyle = 'rgba(255,255,255,.95)'; q.strokeStyle = 'rgba(15,23,42,.35)'; q.lineWidth = 1; q.beginPath(); q.roundRect(-w / 2, -hh, w, hh, 9); q.fill(); q.stroke();
        q.fillStyle = '#0f172a'; q.textAlign = 'center'; q.textBaseline = 'middle'; b.lines.forEach((l, i) => q.fillText(l, 0, -hh + 9 + i * 12, 172)); b.spr = c; b.k = k; b.cw = cw; b.ch = ch; }
      const y0 = y - hh - 2; let x0 = sx - b.cw / 2; { const T = g.getTransform(), m = 6 * (self.devicePixelRatio || 1), lo = (m - T.e) / T.a, hi = (g.canvas.width - m - T.e) / T.a - b.cw; if (hi > lo) x0 = Math.max(lo, Math.min(hi, x0)); } /* never off the side of the screen (a pushed-in camera on a phone put a long line half off the left edge); the HUD dodge below works from here */ if (H.liftY && !(b.stg && self.__pcStg)) b.dy = Math.min(b.dy || 0, H.liftY(x0, y0, b.cw, b.ch) - y0); /* a staged line (shown.js) keeps to its speaker: the tags it would dodge have faded for the moment (on a phone, a person at the car window spoke from far above their head) */ /* a bark never sits on a name tag: it rises above it and stays risen (320 px phone: 'Cold enough for you?' on Marisol's tag) */
      if (H.hudDodge) { const d = H.hudDodge(x0, y0 + (b.dy || 0), b.cw, b.ch), tn = performance.now(), gk = b.lt ? 1 - Math.exp(-(tn - b.lt) / 70) : 1; b.lt = tn; if (!d) { b.r = null; continue; } /* boxed in by the HUD on every side: it waits, as a name tag does */ if (b.hx == null) { b.hx = d[0]; b.hy = d[1]; } else { const cur = H.hudDodge(x0 + b.hx, y0 + (b.dy || 0) + b.hy, b.cw, b.ch); if (!cur || cur[0] || cur[1]) { b.hx = d[0]; b.hy = d[1]; } else { b.hx += (d[0] - b.hx) * gk; b.hy += (d[1] - b.hy) * gk; } } } /* the glide runs on time, not frames, and only through clear screen: under a box that just came up it steps out at once (polish27) */ /* nor under the HUD: at 568x320 a bark sat under the toast; it glides out the shortest way and back as the HUD comes and goes */
      const bx = x0 + (b.hx || 0), by = y0 + (b.dy || 0) + (b.hy || 0); g.drawImage(b.spr, bx, by, b.cw, b.ch); { const tx = Math.max(bx + 12, Math.min(bx + b.cw - 12, sx)), ty = by + hh + 2; g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(tx - 4, ty - .5); g.lineTo(tx, ty + 5); g.lineTo(tx + 4, ty - .5); g.closePath(); g.fill(); } /* the tail points at the speaker even when the bubble is held on screen (it was drawn at the bubble's middle, so a bubble pushed in from the edge pointed at whoever stood beside them, Mech-AF) */ const r = (b.r = b.r || []); r[0] = bx; r[1] = by; r[2] = bx + b.cw; r[3] = by + b.ch; /* where it was drawn (tests) */
    }
    g.globalAlpha = a0;
  }

  // ================= 4. VOICED SCENES =================
  const FEM = /castillo|velvet|dot|okafor|rosa|ruth|johnson|lupe|dee|shonda|hattie|tasha|carmen|priya|bea|sunny|ines|pearl|cora|tess|ivy|wanda|greer|ada|navarro/;
  const MALE = /okonkwo|pike|lassiter|delgado|pruitt|marcus|kevin|earl|reyes|kim|dez|hal|bobby|miguel|sam|gus|gerald|rusty|carl|moore|barnes|ray|ramos|walt|leon|hollis|mo$|lewis|andy|jamal|nash|eli|toby|hector|pat|lou|alvarez|nico|felix|booker/;
  let voices = [], speaking = false;
  const loadVoices = () => { try { voices = (speechSynthesis.getVoices() || []).filter((v) => /^en/i.test(v.lang)); } catch (e) { voices = []; } };
  try { if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } } catch (e) {}
  function voiceFor(id, name) {
    const h = hash(id), g = FEM.test(id) || /^(Ms|Mrs|Miss|Doña|Tía|Grandma|Aunt|Sister)\b/.test(name || '') ? 'f' : MALE.test(id) || /^(Mr|Father|Uncle|Brother|Big)\b/.test(name || '') ? 'm' : h % 2 ? 'f' : 'm';
    const fem = voices.filter((v) => /female|samantha|victoria|karen|moira|tessa|fiona|zira|aria|jenny|susan|allison|ava|serena|kate|libby|sonia|natasha|hazel/i.test(v.name));
    const mal = voices.filter((v) => /male|daniel|alex|fred|david|mark|guy|ryan|tom|aaron|arthur|oliver|george|james|thomas|christopher|eric/i.test(v.name) && !/female/i.test(v.name));
    const pool = (g === 'f' ? fem : mal).length ? (g === 'f' ? fem : mal) : voices;
    return { v: pool.length ? pool[h % pool.length] : null, pitch: (g === 'f' ? 1.08 : .9) + ((h >> 3) % 7 - 3) * .03, rate: .98 + ((h >> 6) % 5 - 2) * .03 };
  }
  function speak(id, name, text, radio) {
    hush(); if (!window.speechSynthesis || !S.sound || id === 'exhibita') return false;
    const clean = String(text).replace(/\([^)]*\)/g, ' ').replace(/[*~]/g, '').replace(/\s+/g, ' ').trim(); if (!clean) return false;
    try { const u = new SpeechSynthesisUtterance(clean), vf = voiceFor(id, name); if (vf.v) u.voice = vf.v; u.pitch = vf.pitch; u.rate = vf.rate * (radio ? 1.06 : 1); u.volume = S.cfg.vVoice == null ? 1 : S.cfg.vVoice;
      u.onend = u.onerror = () => { speaking = false; H.duck(false); }; speaking = true; H.duck(true); speechSynthesis.speak(u); return true; } catch (e) { speaking = false; return false; }
  }
  function hush() { if (speaking || (window.speechSynthesis && speechSynthesis.speaking)) { try { speechSynthesis.cancel(); } catch (e) {} } speaking = false; H.duck(false); }
  const voiceOn = (opts) => S.cfg.voice === 'all' || (S.cfg.voice === 'story' && opts && opts.voiced);

  // ================= 7. CHAPTER TITLE CARDS AND RECAP =================
  let cardBusy = false, recapDone = false, seenT = 0;
  function titleCard(kick, title, sub, done) {
    cardBusy = true; H.pause(true); H.sting('card');
    const el = document.createElement('div'); el.className = 'tCard'; el.innerHTML = '<div class="tcBar t"></div><div class="tcBar b"></div><div class="tcIn"><small>' + esc(kick) + '</small><h1>' + esc(title) + '</h1><i></i><p>' + esc(sub || '') + '</p><em>Tap to continue</em></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    // opening a menu over the card means you've moved on: the card bows out so only one layer holds the light
    let gone = false; const mo = document.getElementById('modal'), watch = setInterval(() => { if (mo && !mo.hidden) close(); }, 250);
    const close = () => { if (gone) return; gone = true; clearInterval(watch); el.classList.add('out'); setTimeout(() => { el.remove(); cardBusy = false; H.pause(false); done && done(); }, 600); };
    setTimeout(() => { el.onclick = close; addEventListener('keydown', function k() { removeEventListener('keydown', k); close(); }, { once: true }); }, 900); setTimeout(close, 6500);
  }
  // a card's subtitle is a place and a time or a line of the story: never a unit or lesson number, never the kicker's
  // district again (item 10, 2026-12-17)
  function cardSub(sub, dn) { return String(sub || '').split(' · ').filter((p) => p && p !== dn && !/\b(Unit|Lesson)\s*\d/i.test(p)).join(' · '); }
  function chapterCards() {
    const onCall = () => typeof document !== 'undefined' && document.body.classList.contains('onCall'); /* a chapter title never plays over a call you're on (time and place): it waits for the call to clear */
    if (cardBusy || !H.ready() || H.cine() || H.paused() || H.inside || onCall()) return; const W = H.W; if (!W) return;
    const d = W.did, ch = H.CHAPTERS.find((c) => c.d === d); if (!ch || !S.unlocked || S.unlocked.indexOf(d) < 0) return;
    const at = (S.story || {})[d] || 0; if (at >= ch.steps.length) return; const key = 'ch' + d; if (S.cards[key]) return;
    S.cards[key] = Date.now(); H.saveS(); const tc = () => titleCard('CHAPTER ' + (d + 1) + ' · ' + H.dname(d).toUpperCase(), ch.title, cardSub(ch.sub, H.dname(d))); if (H.want) { cardBusy = true; H.want('story', () => { cardBusy = false; if (onCall()) { delete S.cards[key]; return; } tc(); }, { key: 'chapter' + d, drop: () => { cardBusy = false; delete S.cards[key]; } }); } else tc(); // waits its turn (item 53)
  }
  function recap() {
    recapDone = true; const last = S.lastSeen || 0; if (!last || Date.now() - last < 30 * 60000) return; const A = H.activeQ(), lines = [];
    const W = H.W, d = W ? W.did : 0, ch = H.CHAPTERS.find((c) => c.d === d), at = (S.story || {})[d] || 0;
    if (ch && at > 0) lines.push('In ' + H.dname(d) + ', you ' + ch.steps[at - 1].goal.charAt(0).toLowerCase() + ch.steps[at - 1].goal.slice(1) + '.');
    if (A) lines.push('Next: ' + A.step.goal + (A.side ? ' (side case: ' + A.title + ')' : '') + '.');
    const fr = Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length; if (fr) lines.push('You have ' + fr + ' friend' + (fr > 1 ? 's' : '') + ' in the city' + (fr > 3 ? '. People are starting to know your name.' : '.'));
    const lo = Object.keys(S.lore || {}).length; lines.push(lo + ' pages in your field journal.');
    if (H.sessLines) H.sessLines().forEach((l) => lines.push(l));
    const el = document.createElement('div'); el.className = 'tCard recap'; el.innerHTML = '<div class="tcBar t"></div><div class="tcBar b"></div><div class="tcIn"><small>PREVIOUSLY IN PATROL CITY</small><h1>Last time…</h1><i></i>' + lines.map((l, k) => '<p style="--d:' + (k * 350 + 500) + 'ms">' + esc(l) + '</p>').join('') + '<em>Tap to continue</em></div>';
    cardBusy = true; H.pause(true); document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); H.sting('card');
    const close = () => { el.classList.add('out'); setTimeout(() => { el.remove(); cardBusy = false; H.pause(false); }, 600); }; setTimeout(() => { el.onclick = close; }, 800);
  }

  // ================= 8. ACCESSIBILITY AND CONTROLS =================
  const KM = installKeyMap(H), ACTIONS = KM.ACTIONS, keyOf = KM.keyOf; /* every key rebinds (desktop rec 78, keymap.js) */
  function applyA11y() {
    const b = document.body; b.classList.remove('ts-l', 'ts-xl', 'ts-xxl', 'cm-deut', 'cm-prot', 'cm-trit', 'cm-hc', 'fontA');
    if (S.cfg.tsize === 'large') b.classList.add('ts-l'); if (S.cfg.tsize === 'xl') b.classList.add('ts-xl'); if (S.cfg.tsize === 'xxl') b.classList.add('ts-xl', 'ts-xxl'); b.classList.toggle('solidBox', !!S.cfg.solidBox); /* dialogue plan item 54 */ b.classList.toggle('lineAir', !!S.cfg.lineAir); b.classList.toggle('wideFont', !!S.cfg.wideFont); b.classList.toggle('dimBack', !!S.cfg.dimBack); b.classList.toggle('nameBig', !!S.cfg.nameBig); b.classList.toggle('shapeTone', S.cfg.shapeTone !== false); b.classList.toggle('thumbOpts', !!S.cfg.thumb); /* reading comfort, size by part, shapes not only colors, thumb reach (dialogue plan items 189, 204, 205, 207) */
    if (S.cfg.cmode && S.cfg.cmode !== 'none') b.classList.add('cm-' + S.cfg.cmode);
    if (S.cfg.font === 'readable') { b.classList.add('fontA');  }
    // Reduced motion also stills the interface: pulses, slides and bouncing markers stop, and transitions are instant
    b.classList.toggle('calm', S.cfg.motion === false);
    if (!document.getElementById('cbSvg')) { const d = document.createElement('div'); d.id = 'cbSvg'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg><filter id="cb-deut"><feColorMatrix type="matrix" values="1 0 0 0 0  -0.438 1.438 0 0 0  0.262 -0.562 1.3 0 0  0 0 0 1 0"/></filter><filter id="cb-prot"><feColorMatrix type="matrix" values="1 0 0 0 0  -0.255 1.255 0 0 0  0.303 -0.545 1.242 0 0  0 0 0 1 0"/></filter><filter id="cb-trit"><feColorMatrix type="matrix" values="1.05 -0.382 0.332 0 0  0 1.234 -0.234 0 0  0 0 1 0 0  0 0 0 1 0"/></filter></svg>'; document.body.appendChild(d); }
  }
  // the colour modes daltonize the world view: colours a player can't tell apart are shifted into ones they can
  function controlsPanel(back) {
    const el = H.fe(); el.hidden = false; el.className = 'fe menuBg'; let listen = null, swapped = '';
    const draw = () => {
      const grp = []; ACTIONS.forEach((x) => { let g = grp.find((y) => y[0] === x[3]); if (!g) grp.push(g = [x[3], []]); g[1].push(x); });
      el.innerHTML = '<div class="feCard kbCard"><div class="feHead"><span>Options</span><h2>Controls</h2></div>' + (swapped ? '<p class="kbSwap" role="status">' + esc(swapped) + '</p>' : '') + '<div class="kbCols">' + grp.map(([g, xs]) => '<section><h3 class="ksH">' + esc(g) + '</h3><div class="kbList">' + xs.map(([a, t]) => '<button type="button" data-a="' + a + '" class="' + (listen === a ? 'on' : '') + '" aria-label="' + esc(t) + ': ' + (listen === a ? 'press a key' : esc(keyOf(a).toUpperCase())) + '"><span>' + esc(t) + '</span><kbd>' + (listen === a ? 'Press a key…' : esc(keyOf(a).toUpperCase() || '—')) + '</kbd></button>').join('') + '</div></section>').join('') + '</div>' +
        '<p class="lkSum">Arrow keys always move. Esc pauses. In conversations: Space or Enter continues, 1 to 6 picks a choice, arrows move between choices.<br>🎮 Gamepad: left stick or d-pad to move, A to talk or continue, B to back out, X for the journal, Y for photo mode, Start to pause.</p>' +
        '<div class="feBtns"><button type="button" class="feBtn ghost" id="kbReset">Reset to default</button><button type="button" class="feBtn" id="kbBack">Back</button></div></div>';
      el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { listen = b.dataset.a; swapped = ''; draw(); el.querySelector('[data-a="' + listen + '"]').focus({ preventScroll: true }); });
      H.$('kbReset').onclick = () => { S.cfg.keys = {}; swapped = 'Every key is back to its default.'; H.saveS(); draw(); }; H.$('kbBack').onclick = () => { removeEventListener('keydown', grab, true); back ? back() : (el.hidden = true); };
    };
    const grab = (e) => { if (!listen) return; e.preventDefault(); e.stopPropagation(); const k = (e.key || '').toLowerCase(), a = listen; listen = null; if (e.key !== 'Escape') { const r = KM.bind(a, k); if (r === false) swapped = (e.key.length === 1 ? '"' + e.key + '"' : e.key) + ' stays where it is. Pick a letter or a symbol key.'; else if (r !== true) swapped = KM.label(r) + ' moved to ' + keyOf(r).toUpperCase() + ', since ' + k.toUpperCase() + ' went to ' + KM.label(a) + '.'; else swapped = KM.label(a) + ' is on ' + k.toUpperCase() + ' now.'; if (S.sound !== false && H.sting) try { H.sting(r === false ? 'fail' : 'accept'); } catch (x) {} } draw(); const b = el.querySelector('[data-a="' + a + '"]'); if (b) b.focus({ preventScroll: true }); };
    addEventListener('keydown', grab, true); draw();
  }
  // every key in one sheet (desktop rec 34): F1 or ? over the paused street, grouped by the moment you're in, with your
  // own bindings; Esc or the button closes it
  function keySheet() {
    const el = H.fe(); el.hidden = false; el.className = 'fe menuBg'; const K = (a) => '<kbd>' + H.esc(keyOf(a).toUpperCase()) + '</kbd>', k = (...x) => x.map((y) => '<kbd>' + y + '</kbd>').join(' ');
    const G = [['On the street', [[K('up') + K('left') + K('down') + K('right') + ' or arrows', 'Walk'], [K('up') + ' ' + K('down') + ' ' + K('left') + K('right'), 'In the car: gas, brake (hold to back up), turn at the next corner'], [k('Shift'), 'In the car: brake'], [K('use'), 'Talk to or use what you\'re standing at'], [K('eye'), 'Officer\'s eye: see the details (three a shift)'], [K('look'), 'Look closely: slow down and notice people, plates, exits'], [K('car'), 'Get in or out of the car'], [K('radio'), 'Radio log'], [K('status'), 'Status: available or busy'], [K('map'), 'City map'], [K('me'), 'Back to your officer'], [K('locker'), 'Locker'], [K('journal'), 'Field journal'], [K('photo'), 'Photo mode'], [k('Esc'), 'Pause menu']]],
      ['A call comes in', [[k('Enter'), 'Respond'], [K('again'), 'Ask dispatch to say again'], [K('backup'), 'Request backup']]],
      ['Talking', [[k('Space') + ' ' + k('Enter'), 'Next line'], [k('1') + '–' + k('6'), 'Pick a choice (A to F in a question)'], [k('↑') + k('↓'), 'Move between choices'], [K('log'), 'Conversation log'], [k('Esc'), 'Walk away']]],
      ['De-escalation', [[k('1') + '–' + k('4'), 'Say it'], [k('Q') + k('W') + k('E'), 'Your voice: calm, firm, loud']]],
      ['Cards and menus', [[k('Enter'), 'The card\'s main button'], [k('Tab'), 'Next button'], [k('Esc'), 'Close or step back']]]];
    el.innerHTML = '<div class="feCard keySheet"><div class="feHead"><span>Help</span><h2>Keys</h2></div><div class="ksCols">' + G.map(([t, rows]) => '<section><h3 class="ksH">' + t + '</h3><div class="kbList ks">' + rows.map(([a, b]) => '<div class="ksRow"><span>' + b + '</span><span class="ksK">' + a + '</span></div>').join('') + '</div></section>').join('') + '</div><div class="feBtns"><button type="button" class="feBtn ghost" id="ksKeys">Change keys</button><button type="button" class="feBtn" id="ksBack">Back to the street</button></div></div>';
    const close = () => { removeEventListener('keydown', esc1, true); el.hidden = true; el.innerHTML = ''; }; const esc1 = (e) => { if (e.key === 'Escape' || e.key === 'F1' || e.key === '?') { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener('keydown', esc1, true); H.$('ksBack').onclick = close; H.$('ksBack').focus({ preventScroll: true }); H.$('ksKeys').onclick = () => { removeEventListener('keydown', esc1, true); controlsPanel(() => { el.hidden = true; }); };
  }
  // held keys walk as one (desktop rec 31): W and D together are one heading (the street running up and right), not two
  // hops by turns; the walk keeps going while keys are held (a step every 140 ms, no wait for the keyboard's repeat)
  // and stops the moment the last key comes up
  const HELD = new Map(); let walkT = 0, walkG = 0;
  const walkStop = () => { HELD.clear(); clearInterval(walkT); walkT = 0; clearTimeout(walkG); };
  const drv = () => { let g = 0, b = 0, s = 0; HELD.forEach((v, k) => { if (k === 'shift') { b = 1; return; } const t = v[0] + v[1]; if (t < 0) g = 1; else if (t > 0) b = 1; else s += v[0] < 0 ? -1 : 1; }); return [g, b, Math.sign(s)]; }; /* in the car the same keys are the pedals and the wheel: up the gas, down the brake, left and right steer */
  function walkStep() { if (!HELD.size || !H.$('dlg').hidden || !H.$('modal').hidden || !H.fe().hidden || cardBusy) { const had = HELD.size; walkStop(); if (had && H.stopWalk) H.stopWalk(); return; } if (H.keyDrive && H.inCar && H.inCar()) { const [g, b, s] = drv(); if (H.keyDrive(g, b, s)) return; } let x = 0, y = 0; HELD.forEach((v) => { x += v[0]; y += v[1]; }); const m = Math.max(Math.abs(x), Math.abs(y)); if (!m) { if (H.keyWalk) H.keyWalk(0, 0); return; } if (H.keyWalk && H.keyWalk(x / m, y / m)) return; H.move(x / m, y / m); } /* on foot the held heading walks frame by frame (game.js keyWalk); in the car, a hop at a time */
  try { addEventListener('keyup', (e) => { const k = (e.key || '').toLowerCase(); if (!HELD.has(k)) return; HELD.delete(k); if (!HELD.size) { walkStop(); if (H.keyDrive && H.inCar && H.inCar() && H.keyDrive(0, 0, 0)) return; if (H.keyWalk && H.keyWalk(0, 0)) return; if (H.stopWalk) H.stopWalk(); } else if (H.inCar && H.inCar()) walkStep(); else { clearTimeout(walkG); walkG = setTimeout(walkStep, 70); } }); /* released: the walk eases to a stop (90 ms); one key of two up: the heading turns after 70 ms, so letting go of both a few ms apart is no twitch */ addEventListener('blur', () => { if (HELD.size) { walkStop(); if (H.stopWalk) H.stopWalk(); } }); } catch (e) {}
  function onKey(e) {
    if (e.key === 'F1' || e.key === '?') { if (!H.$('dlg').hidden || !H.$('modal').hidden || !H.fe().hidden) return false; e.preventDefault(); keySheet(); return true; }
    if (e.target.closest && e.target.closest('input,textarea')) return false; const k = (e.key || '').toLowerCase();
    if (!H.$('dlg').hidden || !H.$('modal').hidden || !H.fe().hidden || cardBusy) return false;
    const mv = { w: [-1, -1], s: [1, 1], a: [-1, 1], d: [1, -1], /* the defaults: keymap.js turns a rebound key into these */ arrowup: [-1, -1], arrowdown: [1, 1], arrowleft: [-1, 1], arrowright: [1, -1] }[k];
    if (k === 'shift' && H.inCar && H.inCar()) { HELD.set(k, [0, 0]); walkStep(); if (!walkT) walkT = setInterval(walkStep, 140); return true; } /* Shift: the brake */
    if (mv) { e.preventDefault(); HELD.set(k, mv); walkStep(); if (!walkT) walkT = setInterval(walkStep, 140); return true; }
    if (k === 'e') { H.use(); return true; } if (k === 'j') { H.journal(); return true; }
    return false;
  }
  // gamepad: polled each frame
  const padPrev = {}; let padMove = 0, padDrv = '', padWalk = '';
  // no gamepad polling until one is plugged in (getGamepads ran every frame for everyone)
  let padOn = false; try { addEventListener('gamepadconnected', () => { padOn = true; if (!H.PADG) { H.PADG = 1; import('./padglyph.js').then((m) => { H.PADG = m.installPadGlyph(H); }).catch(() => {}); } }); /* desktop 145: pad glyphs in place of key caps */ addEventListener('gamepaddisconnected', () => { try { padOn = [...navigator.getGamepads()].some((g) => g && g.connected); } catch (e) {} }); } catch (e) {}
  function pad(dt) {
    if (!padOn) return; let gp = null; try { gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find((g) => g && g.connected); } catch (e) {} if (!gp) return;
    if (!S.padHello) { S.padHello = 1; H.toast(/054c/i.test(gp.id) ? '🎮 Controller connected. Options pauses, Cross talks, Circle backs out.' : '🎮 Gamepad connected. Start pauses, A talks, B backs out.'); }
    const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), edge = (i) => { const p = btn(i), was = padPrev[i]; padPrev[i] = p; return p && !was; };
    const key = (k) => { const t = document.activeElement && document.activeElement !== document.documentElement ? document.activeElement : document.body; t.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); };
    const dlg = !H.$('dlg').hidden, menu = !H.$('modal').hidden || !H.fe().hidden;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, up = btn(12) || ay < -.5, dn = btn(13) || ay > .5, lf = btn(14) || ax < -.5, rt = btn(15) || ax > .5;
    if (dlg || menu) { if (edge(12) || (ay < -.5 && !padPrev.ay)) key('ArrowUp'); if (edge(13) || (ay > .5 && !padPrev.ay)) key('ArrowDown'); padPrev.ay = Math.abs(ay) > .5;
      if (edge(0)) { const f = document.activeElement; if (f && f.tagName === 'BUTTON' && (dlg ? f.closest('#dlg') : true)) f.click(); else if (dlg) H.$('dlg').click(); else { const b = (H.$('modal').hidden ? H.fe() : H.$('modal')).querySelector('button'); if (b) b.focus(); } }
      if (edge(1)) { const c = document.querySelector('#modal:not([hidden]) #mClose, #modal:not([hidden]) #mDone'); if (c) c.click(); else key('Escape'); }
      if (cardBusy && edge(0)) { const c = document.querySelector('.tCard'); if (c) c.click(); }
      return; }
    edge(12); edge(13);
    if (cardBusy) { if (edge(0)) { const c = document.querySelector('.tCard'); if (c) c.click(); } return; }
    // analog (desktop rec 143): the left stick past a 0.15 radial dead zone, on a x^1.6 curve. On foot it walks where it
    // points at the speed it's tilted (keyWalk, frame by frame, no hops); in the car RT is the gas and LT the brake by
    // how far they're pulled (the stick's up and down too), the stick's sideways the wheel. The game is told only when
    // the input changes by a step (a twentieth of travel), so a pad at rest costs nothing.
    { const r = Math.hypot(ax, ay), m = r < .15 ? 0 : Math.pow(Math.min(1, (r - .15) / .85), 1.6), tv = (i) => (gp.buttons[i] ? +gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0), q = (v) => Math.round(v * 20) / 20;
      if (H.keyDrive && H.inCar && H.inCar()) { const gas = q(Math.max(tv(7), btn(12) ? 1 : 0, ay < -.15 ? m : 0)), brk = tv(6) > .2 || btn(13) || ay > .5 ? 1 : 0, st = lf ? -1 : rt ? 1 : 0, kk = gas + ',' + brk + ',' + st; if (kk !== padDrv) { padDrv = kk; H.keyDrive(gas, brk, st); } }
      else { padDrv = 0; const dx = (btn(15) ? 1 : 0) - (btn(14) ? 1 : 0), dy = (btn(13) ? 1 : 0) - (btn(12) ? 1 : 0), sx = m ? ax / r * m : dx, sy = m ? ay / r * m : dy, wx = sx + sy, wy = sy - sx, mm = Math.min(1, Math.hypot(sx, sy)), kk = q(wx) + ',' + q(wy);
        if (kk !== padWalk) { const was = padWalk; padWalk = mm ? kk : ''; if (mm && H.keyWalk && H.keyWalk(wx, wy, mm)) {} else if (!mm && was) { if (!(H.keyWalk && H.keyWalk(0, 0)) && H.stopWalk) H.stopWalk(); } else if (mm) { padMove -= dt; if (padMove <= 0) { padMove = .16; H.move(wx / (Math.hypot(wx, wy) || 1) * 1.4, wy / (Math.hypot(wx, wy) || 1) * 1.4); padWalk = ''; } } } } }
    if (edge(0)) H.use(); if (edge(2)) H.journal(); if (edge(3)) key('p'); if (edge(9)) key('Escape'); edge(1);
  }

  // ================= 9. CASE FILES =================
  const RAR = { place: ['Common', '#94a3b8'], person: ['Rare', '#38bdf8'], side: ['Epic', '#a78bfa'], story: ['Legendary', '#f5b800'] };
  function cardsFor(d) {
    const dn = H.dname(d); return H.LORE.filter((e) => { const w = e.when; if (w.slice(0, 6) === 'visit:') return H.loreDist(w.slice(6)) === dn; if (w.slice(0, 7) === 'friend:') { const n = H.NPCS.find((x) => x.id === w.slice(7)); return n && n.d === d; } if (w.slice(0, 5) === 'side:') { const q = H.sideQ(w.slice(5)); return q && q.d === d; } return w === 'd' + d; })
      .map((e) => { const w = e.when, kind = w.slice(0, 6) === 'visit:' ? 'place' : w.slice(0, 7) === 'friend:' ? 'person' : w.slice(0, 5) === 'side:' ? 'side' : 'story', n = kind === 'person' ? H.NPCS.find((x) => x.id === w.slice(7)) : null;
        const icon = n ? n.icon : kind === 'place' ? H.placeIcon(w.slice(6)) : kind === 'side' ? '📁' : '🏛️'; return { e, kind, icon }; });
  }
  const SETS = [['Historian of the Central District', { stripe: '#f5b800', text: 'CENTRAL FILES' }], ['Keeper of the Eastside', { stripe: '#ef4444', text: 'EASTSIDE FILES' }], ['Riverside Archivist', { stripe: '#14b8a6', text: 'RIVER FILES' }], ['Industrial Park Chronicler', { stripe: '#f97316', text: 'IRON FILES' }], ['Clerk of Justice Row', { stripe: '#8b5cf6', text: 'JUSTICE FILES' }]];
  let csT = 4;
  function caseSetCheck(dt) {
    csT -= dt; if (csT > 0) return; csT = 5;
    for (let d = 0; d < 5; d++) { if (S.caseSets[d]) continue; const cs = cardsFor(d); if (!cs.length || !cs.every((c) => S.lore[c.e.id])) continue;
      S.caseSets[d] = Date.now(); S.titles[SETS[d][0]] = 1; S.carSkins = S.carSkins || {}; S.carSkins['set' + d] = SETS[d][1]; H.saveS(); H.sting('set'); H.award(500, 'case file set');
      H.banner('🗂️', 'Case file set complete: ' + H.dname(d), 'Title unlocked: ' + SETS[d][0] + '. Car skin: ' + SETS[d][1].text + '.'); H.stat('caseSet'); }
  }
  function caseFiles(d) {
    d = d == null ? (H.W ? H.W.did : 0) : d; const cs = cardsFor(d), have = cs.filter((c) => S.lore[c.e.id]).length;
    H.openModal('<div class="sceneHead"><b>CASE FILES</b><h2>' + esc(H.dname(d)) + '</h2><p>Every page of lore is a card. Find them by exploring places, befriending people and closing cases. Complete a district for a title and a car skin.</p></div>' +
      '<div class="lkTabs">' + [0, 1, 2, 3, 4].map((k) => { const c2 = cardsFor(k), h2 = c2.filter((c) => S.lore[c.e.id]).length; return '<button type="button" data-cd="' + k + '" class="' + (k === d ? 'on' : '') + '">' + (S.caseSets[k] ? '★ ' : '') + esc(H.dname(k).replace(' District', '')) + ' <small>' + h2 + '/' + c2.length + '</small></button>'; }).join('') + '</div>' +
      '<div class="cfBar"><i style="width:' + Math.round(have / Math.max(1, cs.length) * 100) + '%"></i><span>' + have + ' / ' + cs.length + ' cards' + (S.caseSets[d] ? ' · SET COMPLETE' : ' · reward: ' + esc(SETS[d][0])) + '</span></div>' +
      '<div class="cfGrid">' + cs.map((c, k) => { const own = S.lore[c.e.id], r = RAR[c.kind]; return '<button type="button" class="cfCard ' + c.kind + (own ? '' : ' lock') + '" data-cf="' + k + '" style="--r:' + r[1] + ';--h:' + (hash(c.e.id) % 360) + 'deg"><span class="cfArt">' + (own ? c.icon : '?') + '</span><b>' + (own ? esc(c.e.title) : '???') + '</b><small>' + r[0] + '</small></button>'; }).join('') + '</div>' +
      '<div class="qAct"><button type="button" id="mClose">Close</button></div>');
    H.$('mClose').onclick = H.closeModal; document.querySelectorAll('[data-cd]').forEach((b) => b.onclick = () => caseFiles(+b.dataset.cd));
    document.querySelectorAll('[data-cf]').forEach((b) => b.onclick = () => { const c = cs[+b.dataset.cf]; if (!S.lore[c.e.id]) { H.toast('🔒 ' + H.loreHint(c.e.when)); return; } const r = RAR[c.kind];
      H.openModal('<div class="cfBig ' + c.kind + '" style="--r:' + r[1] + ';--h:' + (hash(c.e.id) % 360) + 'deg"><span class="cfArt">' + c.icon + '</span><small>' + r[0] + ' · ' + esc(H.dname(d)) + '</small><h2>' + esc(c.e.title) + '</h2><p>' + esc(c.e.text) + '</p></div><div class="qAct"><button type="button" id="mClose">Back</button></div>'); H.$('mClose').onclick = () => caseFiles(d); });
  }

  // ================= 10. ACADEMY SEASON =================
  const now0 = new Date(), Q = Math.floor(now0.getMonth() / 3), SEASON_ID = now0.getFullYear() + 'Q' + (Q + 1);
  const SEASON_NAME = ['Season of the Badge', 'Spring Shift', 'Summer Watch', 'Storms & Lights'][Q], SEASON_ICON = ['🛡️', '🌼', '☀️', '🌀'][Q];
  const PER = 400, TIERS = [
    ['title', 'Season Rookie'], ['cash', 150], ['skin', { stripe: '#38bdf8', text: 'S' + (Q + 1) + ' ROOKIE' }], ['look', { cord: '#38bdf8' }, 'Sky-blue shoulder cord'], ['cash', 200],
    ['title', 'Steady Hands'], ['look', { hat: 'boonie', hatCol: '#334155' }, 'Slate boonie hat'], ['cash', 250], ['skin', { stripe: '#22c55e', text: 'COMMUNITY FIRST' }], ['title', 'Neighborhood Favorite'],
    ['look', { cord: '#f5b800', brass: true }, 'Gold cord and brass'], ['cash', 300], ['skin', { stripe: '#a78bfa', text: SEASON_NAME.toUpperCase().slice(0, 16) }], ['title', 'Field Training Standout'], ['look', { glow: true }, 'Lantern glow'],
    ['cash', 400], ['skin', { stripe: '#f43f5e', text: 'TOP OF THE CLASS' }], ['title', 'Honor Cadet'], ['look', { cord: '#f5b800', brass: true, shine: 1, hat: 'campaign', hatCol: '#1e3a8a' }, 'Honor guard dress'], ['title', SEASON_NAME + ' Legend']
  ];
  if (!S.season || S.season.id !== SEASON_ID) S.season = { id: SEASON_ID, xp: 0, got: {} };
  const tierNow = () => Math.min(TIERS.length, Math.floor(S.season.xp / PER));
  function seasonXP(n) { if (!(n > 0)) return; const before = tierNow(); S.season.xp += n; const after = tierNow(); if (after > before) { H.sting('set'); H.toast(SEASON_ICON + ' Academy Season tier ' + after + ' reached. Claim it from the pause menu.'); } }
  function rewardText(t) { return t[0] === 'title' ? 'Title: ' + t[1] : t[0] === 'cash' ? '$' + t[1] : t[0] === 'skin' ? 'Car skin: ' + t[1].text : t[2]; }
  const rewardIcon = (t) => ({ title: '🏷️', cash: '💵', skin: '🚓', look: '👕' })[t[0]];
  function claim(i) { const t = TIERS[i]; if (S.season.got[i] || i >= tierNow()) return; S.season.got[i] = 1;
    if (t[0] === 'title') S.titles[t[1]] = 1; else if (t[0] === 'cash') S.cash = (S.cash || 0) + t[1]; else if (t[0] === 'skin') { S.carSkins = S.carSkins || {}; S.carSkins['s' + SEASON_ID + i] = t[1]; } else if (t[0] === 'look') { S.seasonLooks = S.seasonLooks || {}; S.seasonLooks['s' + SEASON_ID + i] = { look: t[1], name: t[2] }; }
    H.saveS(); H.stat('seasonClaim'); H.beep(990, .1, 'triangle', .04); }
  function seasonPanel() {
    const tn = tierNow(), into = S.season.xp % PER, end = new Date(now0.getFullYear(), Q * 3 + 3, 1), days = Math.max(0, Math.ceil((end - new Date()) / 864e5));
    H.openModal('<div class="sceneHead"><b>ACADEMY SEASON · ' + days + ' DAYS LEFT</b><h2>' + SEASON_ICON + ' ' + esc(SEASON_NAME) + '</h2><p>Every RP you earn fills the track. All rewards are free cosmetics, earned only by playing.</p></div>' +
      '<div class="cfBar"><i style="width:' + (tn >= TIERS.length ? 100 : Math.round(into / PER * 100)) + '%"></i><span>Tier ' + tn + ' / ' + TIERS.length + (tn < TIERS.length ? ' · ' + into + ' / ' + PER + ' RP to next' : ' · track complete') + '</span></div>' +
      '<div class="seTrack">' + TIERS.map((t, i) => { const open = i < tn, got = S.season.got[i]; return '<div class="seTier' + (open ? ' open' : '') + (got ? ' got' : '') + '"><em>' + (i + 1) + '</em><span>' + rewardIcon(t) + '</span><p>' + esc(rewardText(t)) + '</p>' + (open && !got ? '<button type="button" data-cl="' + i + '">Claim</button>' : got ? '<i>✓</i>' : '<i>🔒</i>') + '</div>'; }).join('') + '</div>' +
      '<div class="qAct"><button type="button" class="ghost" id="seWear">Wardrobe & titles</button><button type="button" id="mClose">Close</button></div>');
    H.$('mClose').onclick = H.closeModal; H.$('seWear').onclick = wardrobe; document.querySelectorAll('[data-cl]').forEach((b) => b.onclick = () => { claim(+b.dataset.cl); seasonPanel(); });
    const first = document.querySelector('.seTier.open:not(.got)') || document.querySelectorAll('.seTier')[Math.max(0, tn - 1)]; if (first) first.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function wardrobe() {
    const ts = Object.keys(S.titles), sk = Object.entries(S.carSkins || {}), lk = Object.entries(S.seasonLooks || {});
    H.openModal('<div class="sceneHead"><b>WARDROBE</b><h2>Titles, skins and looks</h2><p>Your title shows under your call sign. Car skins and looks are cosmetic.</p></div>' +
      '<div class="jSec"><b>Title</b></div><div class="wrList">' + (ts.length ? ts.map((t) => '<button type="button" data-ti="' + esc(t) + '" class="' + (S.title === t ? 'on' : '') + '">🏷️ ' + esc(t) + '</button>').join('') : '<p class="lkSum">Earn titles from the Academy Season and complete case file sets.</p>') + '</div>' +
      '<div class="jSec"><b>Car skins</b></div><div class="wrList">' + (sk.length ? sk.map(([k, s]) => '<button type="button" data-sk="' + esc(k) + '" class="' + (S.car && S.car.skinId === k ? 'on' : '') + '"><i style="background:' + s.stripe + '"></i>' + esc(s.text) + '</button>').join('') : '<p class="lkSum">None yet.</p>') + '</div>' +
      '<div class="jSec"><b>Looks</b></div><div class="wrList">' + (lk.length ? lk.map(([k, s]) => '<button type="button" data-lk="' + esc(k) + '" class="' + (S.seasonWear === k ? 'on' : '') + '">👕 ' + esc(s.name) + '</button>').join('') : '<p class="lkSum">None yet.</p>') + '</div>' +
      '<div class="qAct"><button type="button" class="ghost" id="wrBack">Season track</button><button type="button" id="mClose">Close</button></div>');
    H.$('mClose').onclick = H.closeModal; H.$('wrBack').onclick = seasonPanel;
    document.querySelectorAll('[data-ti]').forEach((b) => b.onclick = () => { S.title = S.title === b.dataset.ti ? null : b.dataset.ti; H.saveS(); H.hud(); wardrobe(); });
    document.querySelectorAll('[data-sk]').forEach((b) => b.onclick = () => { const k = b.dataset.sk; S.car = S.car || {}; if (S.car.skinId === k) { S.car.skinId = null; S.car.skinSpec = null; } else { S.car.skinId = k; S.car.skinSpec = S.carSkins[k]; } H.saveS(); wardrobe(); });
    document.querySelectorAll('[data-lk]').forEach((b) => b.onclick = () => { S.seasonWear = S.seasonWear === b.dataset.lk ? null : b.dataset.lk; H.saveS(); H.refreshLook(); wardrobe(); });
  }
  const seasonLook0 = () => (S.seasonWear && S.seasonLooks && S.seasonLooks[S.seasonWear] ? S.seasonLooks[S.seasonWear].look : null);
  const seasonLook = () => { const b = seasonLook0(), rm = MB.ribMark ? MB.ribMark() : null; return rm ? Object.assign({}, b, { marks: ((b && b.marks) || []).concat(rm) }) : b; }; /* 140: ribbons on the chest (career14.js) */

  // ================= per-frame =================
  function tick(dt) {
    routines(dt); barks(dt); caseSetCheck(dt); pad(dt);
    seenT -= dt; if (seenT <= 0) { seenT = 20; if (recapDone) { S.lastSeen = Date.now(); } }
    if (!recapDone && H.ready() && !H.paused() && !H.cine() && H.W) { recap(); if (!cardBusy) S.lastSeen = Date.now(); }
    else if (recapDone) chapterCards();
  }
  applyA11y();
  return { cards: () => (CC ? CC.html(S, esc) : '') + (R11 ? R11.html(esc) : ''), ccPip: (c) => (CC && c ? CC.pips(S, c.title, esc) : ''), keyOf, keySheet, voiceFor, urgentBark, catCool: CATCOOL, catCount: CATN, nuisance: () => Object.assign({ cats: Object.assign({}, CATN), score: NZ.said ? Math.round((NZ.rep + NZ.over) / NZ.said * 100) : 0 }, NZ), repeats: (n) => { const o = []; NZT.forEach((v, k) => { if (v > n) o.push([k, v]); }); return o; }, get barks() { return BARKS; }, debrief, tick, drawBarks, speak, hush, voiceOn, get speaking() { return speaking; }, onKey, controlsPanel, applyA11y, caseFiles, seasonPanel, wardrobe, seasonXP, seasonLook, whereNow, titleCard, get cardBusy() { return cardBusy; } };
}
