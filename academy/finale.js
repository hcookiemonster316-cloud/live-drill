// The exam as a finale: the chapter's final exam plays as your last shift. Every stage is a call on that night, the
// shift clock runs from 1900 to 0700, people you helped turn up along the way, and the ending depends on two things:
// what you learned (the exam score, unchanged) and who you helped (who comes to your graduation).
const rnd = (a) => a[(Math.random() * a.length) | 0];

// what comes over the radio for a stage, by the lesson of its first question (fadata.js)
import { CALLFOR, CHAPTER } from './fadata.js';
import { FAMILY } from './friends.js';

export function installFinale(H) {
  const S = H.S;
  const clock = (i, n) => { const m = Math.round(19 * 60 + 12 * 60 * i / Math.max(1, n)) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
  const kick = (i, n) => 'LAST SHIFT · ' + clock(i, n) + ' HRS · CALL ' + (i + 1) + ' OF ' + n;
  // the people who remember you well: good deeds from memory.js, and regulars who count you as a friend
  function helpers() {
    const out = [], seen = new Set(), add = (name, icon, why) => { if (!name || seen.has(name)) return; seen.add(name); out.push({ name, icon, why }); };
    // every arc you finished brings someone (Step D, "a final shift you earned"): partner stories first, so their reason is the one shown
    const PC = S.pcase || {}, PWHY = { walsh: { talk: 'told the class about his pursuit, because you stood with him', quiet: 'kept his pursuit to himself, but he rode with you all the same' }, park: { report: 'reported his accident and kept his badge' }, castillo: { both: 'took the court date and the night off, like you told her', sleep: 'finally slept before a court date, because you covered for her' } }, PNAME = { walsh: 'Ofc. Bernie Walsh', park: 'Ofc. Theo Park', castillo: 'Sgt. Dana Castillo' };
    Object.keys(PWHY).forEach((k) => { const o = PC[k] && PC[k].out, w = o && PWHY[k][o]; if (w) add(PNAME[k], '👮', w); });
    (H.sagasDone ? H.sagasDone() : []).forEach((s) => add(s.name, '📜', 'you saw "' + s.title + '" through to the end'));
    Object.keys(S.arcs || {}).filter((id) => S.arcs[id] >= 5).forEach((id) => { const n = (H.NPCS || []).find((x) => x.id === id); if (n) add(n.name, n.icon || '⭐', 'you were there for the whole story'); });
    Object.keys(S.fam || {}).forEach((id) => { const F = FAMILY[id], n = (H.NPCS || []).find((x) => x.id === id); if (F && n) add(F[0] + ', ' + F[1].replace(/^(his|her|their) /, n.name + '\'s '), F[2], 'came with ' + n.name + ', because you met the family'); }); // mechanics item 122
    if (S.offN && S.offN.study >= 3) add('Cadets Navarro and Pike', '📚', 'your study group, ' + S.offN.study + ' evenings of flash rounds');
    const deeds = (H.MEM && H.MEM.deeds) || [];
    deeds.slice().reverse().forEach((d) => { if (!d.who) return; if (d.k === 'kept') add(d.who, '🏠', 'you kept your word'); else if (d.k === 'help') add(d.who, '🤝', 'you helped at ' + (d.where || 'her door')); else if (d.k === 'deeswin') add(d.who, '☕', 'you talked someone down'); });
    (H.NPCS || []).filter((n) => (S.npc[n.id] || 0) >= 3).sort((a, b) => (S.npc[b.id] || 0) - (S.npc[a.id] || 0)).forEach((n) => add(n.name, n.icon || '⭐', (S.npc[n.id] >= 6 ? 'a close friend' : 'a friend') + ' from ' + (n.role || 'the beat')));
    (H.backers ? H.backers() : []).forEach((b) => add(b.name, b.icon, b.why)); // community groups that trust you (groups.js)
    // the record you built on the street: regulars who turned it around, blocks that threw you a party, partners who trust you
    (H.turned ? H.turned() : []).forEach((n) => add(n, '🔄', 'turned it around after you kept talking it through'));
    Object.values(S.bparty || {}).forEach((p) => add('The neighbors' + (p.name ? ' from ' + p.name : ''), '🎉', 'their block used to be trouble, then threw you a party'));
    (H.partners ? H.partners() : []).filter((p) => p.t >= 70).forEach((p) => add(p.name, '👮', 'your partner, who has your back'));
    return out;
  }
  // a stage's opening: the time, what dispatch sends you to, and now and then someone you helped
  function beat(i, n, qs) {
    const les = qs && qs[0] && qs[0].les != null ? qs[0].les : i % CALLFOR.length, lines = [['narr', clock(i, n) + ' hours. Dispatch: ' + CALLFOR[les % CALLFOR.length]]];
    if (i % 4 === 2) { const h = helpers(), at = (i - 2) / 4; if (at < h.length) { const p = h[at]; /* each person you earned turns up once, in order, through the night */
      lines.push(['narr', rnd([p.name + ' waves from the sidewalk as you roll past. "Good luck tonight, officer!"', p.name + ' left a coffee for you at the front desk. The note says, "For your last night. Thank you."', 'Over the radio, dispatch adds: "' + p.name + ' called just to say good luck. That doesn\'t happen often."', p.name + ' flashes the porch light twice as you drive by. Everybody on the block knows it\'s your last shift.'])]); } }
    return lines;
  }
  const intro = (n, N) => [['narr', '1900 hours. Patrol HQ. Your last shift as a cadet, and the ' + CHAPTER.exam + ' rides along with it.'],
    ['castillo', 'Here\'s tonight. ' + n + ' calls, three questions each, and between them every one of the ' + N + ' things this chapter taught you. Eighty-five percent and you graduate.'], ['castillo', 'Need air between calls? Take it. Nothing you\'ve done tonight goes anywhere.'],
    ['castillo', 'And cadet? The people out there know it\'s your last night. You\'ll see.'],
    ...(H.looseEnds ? (() => { const L = H.looseEnds(); /* PLANWORLD 88: the regulars' stories you started, before the finale */ return L.open.length ? [['narr', 'On the drive in you think about who you didn\'t get back to. ' + L.open.slice(0, 3).join(', ') + '. Maybe tonight.']] : L.done ? [['narr', 'On the drive in you count them: everyone whose story you started, you saw through.']] : []; })() : []),
    ['choice', [{ t: 'Let\'s roll.', reply: [] }, { t: 'Give me a second.', reply: [['castillo', 'Take two. Then we roll.']] }], 'Last shift']];
  // how you worked: clean pursuit endings, talk-downs, by-the-book arrests and reports, good co-op calls against the
  // pursuits you kept going, the talk-downs that went wrong and the co-op calls you ran badly
  function conduct() {
    const t = S.stat || {}, ct = (S.court && S.court.hist) || [], good = (t.pursuitSafe || 0) + (t.deescWin || 0) + (t.arrestClean || 0) + (t.reportPerfect || 0) + (t.coopGood || 0) + ct.filter((h) => h.v === 'held' || h.honest).length; /* court: cases that held, and mistakes owned on the stand */
    const bad = Math.max(0, (t.pursuits || 0) - (t.pursuitSafe || 0)) + Math.max(0, (t.deesc || 0) - (t.deescWin || 0)) + Math.max(0, (t.coop || 0) - (t.coopGood || 0)) + ct.filter((h) => h.honest === false).length; /* standing behind a wrong report on the stand */
    return { good, bad, clean: bad * 2 <= good };
  }
  // the ending: the score decides whether you graduate; the people you helped (trust) and how you worked (conduct)
  // decide which of four graduations you get
  const ENDS = {
    asked: ['THE OFFICER THEY ASKED FOR', 'Graduation day, and the bleachers are full.', 'You passed with {pct}%. When they call your name, the people you helped are on their feet, and two community groups have already asked the chief for you on their beat. Castillo shakes your hand: "Clean work and a city that trusts you. Most people take ten years."'],
    liked: ['LIKED, AND STILL LEARNING', 'Graduation day. Your people are in the crowd.', 'You passed with {pct}%. The people you helped cheer loudest of anyone. Castillo hands you your certificate and a folder: "They love you out there. Now let\'s make sure the paperwork, the pursuits and the talk-downs match the person they think you are." You start with an extra month riding with an FTO.'],
    book: ['BY THE BOOK', 'Graduation day. A quiet ceremony.', 'You passed with {pct}%. Your record is spotless: clean endings, clean arrests, reports that match the video. The city doesn\'t know you yet. Castillo: "You do everything right. Now go let them see it. Get out of the car and learn some names."'],
    second: ['A SECOND LOOK', 'Graduation day. You walk the stage.', 'You passed with {pct}%. You know the chapter, but your calls tell a different story: pursuits that ran too long, talk-downs that went wrong. Castillo signs you off to an extended field training program. "Knowing it isn\'t doing it. You\'ll get there. I\'ll be in the passenger seat."']
  };
  const FAIL = {
    city: ['NOT YET · BUT THEY CAME ANYWAY', '{pct}%. Not this time.', 'You need 85%. The people you helped still showed up at HQ to tell you to try again. They know who you are already.'],
    block: ['NOT YET', '{pct}%. Not this time.', 'You need 85%. A few people you helped sent messages anyway. Review your weakest facts and come back.'],
    quiet: ['NOT YET', '{pct}%. Not this time.', 'You need 85%. Run the fact drills in any district, help the people on your beat, and come back.']
  };
  // where it all went: your city thread and the friends whose stories you finished, in their own words
  // in your own words (dialogue plan item 110): three things you said on patrol, the first, one from the middle and the
  // most recent, read back at graduation
  const words = () => { const Y = H.S.yourLines || []; if (Y.length < 2) return ''; const pick = Y.length < 3 ? Y : [Y[0], Y[Math.floor(Y.length / 2)], Y[Y.length - 1]]; return '<p class="finLbl">In your own words</p><ul class="memList words">' + pick.map((y) => '<li class="memRow"><i>💬</i><span>\u201c' + H.esc(y.t) + '\u201d' + (y.who ? ' <small>to ' + H.esc(y.who) + '</small>' : '') + '</span></li>').join('') + '</ul>'; };
  // the powers inside the system get an ending too (journey 57): lines powerturn.js writes each week (S.pow.epi)
  const pows = () => { const L = ((S.pow || {}).epi || []).slice(0, 5); return L.length ? '<p class="finLbl">The powers</p><ul class="memList epi">' + L.map((x) => '<li class="memRow"><i>' + x[0] + '</i><span><b>' + H.esc(x[1]) + '</b> · ' + H.esc(x[2]) + '</span></li>').join('') + '</ul>' : ''; };
  // the stakes questions, answered by how you played (journey 44): stakes.js writes them each shift (S.stk)
  const stakes = () => { const L = (S.stk || []).slice(0, 10); return L.length ? '<p class="finLbl">The stakes</p><ul class="memList epi">' + L.map((x) => '<li class="memRow"><i>' + x[0] + '</i><span><b>' + H.esc(x[1]) + '</b> · ' + H.esc(x[2]) + '</span></li>').join('') + '</ul>' : ''; };
  const epi = (H) => { const L = H.epilogue ? H.epilogue() : []; return L.length ? '<p class="finLbl">Where they are now</p><ul class="memList epi">' + L.map((x) => '<li class="memRow"><i>' + x[0] + '</i><span><b>' + H.esc(x[1]) + '</b> · ' + H.esc(x[2]) + '</span></li>').join('') + '</ul>' : ''; };
  // PLANWORLD 81: every thread converges on one place. On the courthouse steps in Justice Row: the five chapters and how
  // they ended, the community groups that back you (or don't), and where the case's people stand. PLANWORLD 95: then the
  // drive in for graduation goes past the corner where your first shift started, and everything on it you changed.
  function steps() { if (!H.chapters) return ''; const ch = H.chapters(), bk = H.backers ? H.backers() : [], fl = S.flags || {};
    const end = fl.kadeArrest ? 'Ashford Kade\'s arraignment is on Monday\'s docket. Somebody taped the notice to the door.' : fl.kadeWalked ? 'Ashford Kade walked out of this building a free man, and everybody on the steps remembers it.' : 'The case files from all five districts sit in one box under the clerk\'s desk.';
    return '<div class="finSteps"><p class="finLbl">On the courthouse steps, Justice Row</p><ul class="memList">' + ch.map((c) => '<li class="memRow' + (c.done ? ' good' : '') + '"><i>' + (c.done ? '📁' : '📂') + '</i><span><b>' + H.esc(c.title) + '</b> · ' + H.esc(c.district) + (c.done ? ', closed' : ', still open') + '</span></li>').join('') + '</ul>' +
      '<p class="finNote">' + H.esc(end) + (bk.length ? ' ' + H.esc(bk.map((b) => b.name).slice(0, 3).join(', ')) + (bk.length > 3 ? ' and others' : '') + ' came down to stand with you.' : ' None of the community groups came. That can change.') + '</p></div>'; }
  function firstCorner() { if (!H.firstCorner) return ''; const f = H.firstCorner(); if (!f) return ''; return '<div class="finCorner"><p class="finLbl">The corner where you started</p><p class="finNote">' + H.esc('Graduation morning. On the way in you pass ' + f.where + ', where your first shift started.' + (f.changes.length ? ' ' + f.changes.join(' ') : ' It looks the same as it did. You don\'t, though.')) + '</p></div>'; }
  function ending(r) {
    const pct = Math.round(r.right / Math.max(1, r.n) * 100), pass = r.right / Math.max(1, r.n) >= .85, h = helpers(), tier = h.length >= 8 ? 'city' : h.length >= 3 ? 'block' : 'quiet', cd = conduct();
    const key = !pass ? null : tier !== 'quiet' ? (cd.clean ? 'asked' : 'liked') : (cd.clean ? 'book' : 'second');
    S.ending = { pass, tier, pct, helped: h.length, conduct: cd, k: key, at: Date.now() }; if (key) { S.endingsSeen = S.endingsSeen || {}; S.endingsSeen[key] = 1; }
    const T = (key ? ENDS[key] : FAIL[tier]).map((x) => x.replace('{pct}', pct)), seen = Object.keys(S.endingsSeen || {}).length;
    const who = h.slice(0, 8).map((p) => '<li class="memRow good"><i>' + p.icon + '</i><span><b>' + H.esc(p.name) + '</b> · ' + H.esc(p.why) + '</span></li>').join('');
    return { pass, pct, tier, key, html: '<div class="sceneHead ' + (pass ? 'done' : 'p1') + '"><b>' + T[0] + '</b><h2>' + H.esc(T[1]) + '</h2><p>' + H.esc(T[2]) + '</p></div>' +
      '<div class="finRow"><div><b>' + r.right + ' of ' + r.n + '</b><small>What you learned</small></div><div><b>' + h.length + '</b><small>People you helped</small></div><div><b>' + cd.good + ' / ' + cd.bad + '</b><small>Calls by the book / to talk about</small></div></div>' +
      (who ? '<p class="finLbl">' + (pass ? 'Who came to your graduation' : 'Who came by anyway') + '</p><ul class="memList">' + who + '</ul>' : '<p class="finLbl">Nobody you helped on patrol is there yet. Calls, promises and friendships on your beat change that.</p>') +
      steps() + firstCorner() + (H.world ? H.world() : '') + epi(H) + stakes() + pows() + words() +
      (pass ? '<p class="finLbl">Graduation endings found: ' + seen + ' of 4. Trust and how you work decide which one you get.</p>' : '') };
  }
  return { kick, beat, intro, ending, helpers, clock, conduct };
}
