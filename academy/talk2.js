// Talk, second set (PLANDLG2.md, owner's call 2026-12-06). Dialogue that lives between systems, all on the weave's bus
// (weave.js): it listens for a shift starting or ending, a call closing, a talk opening, a radio ack and a heavy choice,
// and answers with a text, a rumor, a nickname, a line kept from the shift, a quiet note, the training officer's report,
// a handoff, dispatch's thanks. Every piece writes to the save so the next shift can read it back.
//   137 rumors that drift      138 a street nickname        139 texts between shifts      177 daily observation report
//   179 shift handoff          180 dispatch thanks clean traffic   187 line of the shift  188 "they'll remember that"
//   128 promise ledger         170 the sergeant hears your radio
// Nothing here runs per frame: every piece waits for an event on the bus.
const rnd = (a) => a[(Math.random() * a.length) | 0];
export function installTalk2(H) {
  const S = H.S, esc = H.esc, WV = H.WV;
  const sh = () => H.shiftNo();
  const Q = () => !H.force && H.quiet(); /* tests hold these unless they ask (?talk2) */
  // 139: texts between shifts. Someone whose number you have and who trusts you texts at the start of a shift; you
  // answer with one of two replies, and the next time you talk they bring it up
  const TX = [['Saw your car go by this morning. Made me feel safer. That\'s all.', 'Thank you for the other day. It still means a lot.', 'Are you working tonight? The streetlight on my corner is out again.', 'My grandson asked if you\'re a real police officer. I said the best kind.'],
    ['Okay, honest question. Do you ever sleep?', 'Coffee\'s on me next time. Don\'t argue.', 'Is it normal to still be thinking about what happened? Asking for me.']];
  function text() { const ids = Object.keys(S.npc || {}).filter((id) => S.npc[id] >= 3 && H.hasCell(id) && !((S.texts || {})[id] && sh() - S.texts[id].sh < 3)); if (!ids.length || (!H.force && Math.random() > .5)) return null;
    const id = rnd(ids), n = H.npc(id); if (!n) return null; const t = rnd(TX[S.npc[id] >= 5 ? 1 : 0]); (S.texts = S.texts || {})[id] = { sh: sh(), t, reply: null };
    H.beep(988, .05, 'sine', .03); H.beep(1319, .07, 'sine', .03, .08); H.buzz('tap'); H.toast('📱 ' + n.name + ': "' + t + '"'); H.stat('textIn');
    H.ackChip('Text back: "Glad you reached out."', () => { S.texts[id].reply = 'warm'; S.npc[id] = Math.min(6, (S.npc[id] || 0) + 1); H.toast('📱 You: "Glad you reached out. Anytime."'); H.stat('textWarm'); H.saveS(); });
    (S.camLog = S.camLog || []).push([sh(), n.name + ' (text)', t, '']); H.saveS(); return id; }
  WV.on('shift', () => { if (!Q()) text(); });
  // 210: one-tap scene feedback after a call, when asked for in Settings; kept in the playtest log
  WV.on('call', (c) => { if (!S.cfg || !S.cfg.sceneFb || typeof document === 'undefined') return; H.later(() => { const el = document.createElement('div'); el.className = 'sfb'; el.innerHTML = '<small>That scene:</small><button type="button" data-f="good">Felt good</button><button type="button" data-f="off">Felt off</button>'; document.body.appendChild(el);
    el.querySelectorAll('button').forEach((b) => b.onclick = () => { (S.sceneFb = S.sceneFb || []).push([sh(), (c && c.title) || '', b.dataset.f]); if (S.sceneFb.length > 60) S.sceneFb.shift(); try { if (globalThis.__ptLog) globalThis.__ptLog('scene ' + b.dataset.f, (c && c.title) || ''); } catch (e) {} H.saveS(); el.remove(); }); setTimeout(() => el.remove(), 12000); }, 3500); });
  // 119: only promise what policy allows. A promise you had no power to keep comes back the next shift
  WV.on('shift', () => { const b = S.badPromise; if (!b || b.sh >= sh()) return; S.badPromise = null; H.saveS(); if (Q()) return; H.later(() => { H.toast('📞 The caller from ' + b.where + ' phoned the desk: "The officer promised he\'d sit in jail. He was home by lunch." Charges are the court\'s call, not yours.'); H.blockTrust(-1); H.stat('promiseBroken'); }, 18000); });
  // 150: update the victim: after you close a case, the next shift offers a call to the person it happened to
  WV.on('closed', (q, d) => { if (d && d.who) { S.victimCall = { who: d.who, title: q.title, sh: sh() }; H.saveS(); } });
  WV.on('shift', () => { const v = S.victimCall; if (Q() || !v || v.sh >= sh()) return; S.victimCall = null; H.saveS(); H.later(() => H.ackChip('Call ' + v.who + ' with an update', () => { H.toast('📞 ' + v.who + ': "You called. Nobody ever calls back. Thank you for telling me how it ended."'); H.stat('victimUpdate'); H.award(10, 'kept the victim informed'); }), 25000); });
  // 171: units ask for you by name, once your record is strong
  WV.on('shift', () => { if (Q() || (H.trust ? H.trust() : 50) < 70 || Math.random() > .35) return; H.later(() => { H.radio('1-Charlie-3', 'Dispatch, if ' + (S.cs || 'the cadet') + ' is free, I\'d like them on this one. They\'re good with people.'); H.ackChip('Answer: "En route."', () => { H.stat('askedFor'); H.award(15, 'a unit asked for you'); }); }, 60000); });
  // 175: shout-outs at roll call for a squadmate
  WV.on('shift', () => { const m = H.mate ? H.mate() : null; if (Q() || !m || Math.random() > .3) return; H.later(() => H.toast('📋 Roll call: "Good work last shift from ' + m + '. That\'s how it\'s done."'), 14000); });
  // PLANSYS 34: a strong practice exam changes roll call: the sergeant gives you the harder beat (more priority calls)
  WV.on('shift', () => { const h = (S.pex && S.pex.hist) || [], l = h[h.length - 1]; S.hardBeat = !!(l && l.n && l.got / l.n >= .85); if (S.hardBeat && !Q()) H.later(() => H.toast('📋 Sgt. Castillo: "Your practice exam was strong. You get the harder beat tonight."'), 10000); });
  // PLANSYS 98: the inner voice reads the whole state at the start of a shift: court tomorrow, a promise due, a hard
  // PT test today, a partner who's been distant. One thought, the one that matters most
  WV.on('shift', () => { if (Q()) return; const u = WV.urgent ? WV.urgent() : null, tired = S.pt && S.pt.day === new Date().toISOString().slice(0, 10); const t = u && u.w >= 8 ? '(' + u.t + '. Don\'t forget.)' : tired ? '(Legs still heavy from PT this morning. Pace yourself.)' : null; if (t) H.later(() => H.toast('💭 ' + t), 16000); });
  // PLANSYS 89: the squad's goals for the week, read out at roll call (the closest one to done)
  WV.on('shift', () => { if (Q() || !H.goals) return; const g = (H.goals() || []).filter((x) => !x.done && !x.solo && x.need).sort((a, b) => b.have / b.need - a.have / a.need)[0]; if (g) H.later(() => H.toast('📋 Roll call: squad goal "' + g.name + '", ' + g.have + ' of ' + g.need + '. Let\'s close it this week.'), 20000); });
  // PLANSYS 45: the walk-around before you roll. Skip it and a pursuit may come with a tire light
  WV.on('shift', () => { if (Q()) return; H.ackChip('Walk around the car before you roll', () => { S.walkSh = sh(); H.stat('walkaround'); H.award(5, 'walk-around'); H.toast('🚓 Tires, lights, fluids. Good to go.'); H.saveS(); }); });
  // beats on a talk (one at most per talk, never with a stranger): each returns dialogue lines or null
  const hash = (t) => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const B = (k) => ((S.beats = S.beats || {})[k] = S.beats[k] || {});
  const BEATS = [
    // 139: the text comes back up
    (r, id, n) => { const x = (S.texts || {})[n.id]; if (!x || x.said) return null; x.said = 1; return [[id, x.reply ? 'Thanks for texting back the other night. I mean it.' : 'You never answered my text. It\'s fine. You\'re busy.']]; },
    // 160: one relationship that goes wrong: a broken promise, said once, and they stay cool
    (r, id, n) => { const b = (H.deeds() || []).find((d) => d.k === 'broke' && d.who === n.name); if (!b || B('cool')[n.id]) return null; B('cool')[n.id] = sh(); S.npc[n.id] = Math.min(S.npc[n.id] || 0, 1); return [[id, 'You said you\'d come back. I waited.'], ['narr', 'They don\'t say it angrily. That\'s worse.']]; },
    // 143: advice they act on: asked once, answered on a later shift
    (r, id, n, f) => { const A = B('adv'), a = A[n.id]; if (a && a.pick && !a.done && sh() > a.sh) { a.done = 1; return [[id, a.pick === 'go' ? 'I took the night job. Like you said. We\'re eating better. I\'m tired, but we\'re okay.' : 'I stayed. You were right. Things are better on this block than they were.'], ['narr', 'They took your advice. It\'s their life; you just got to be part of it.']]; }
      if (a || f < 3) return null; A[n.id] = { sh: sh() }; return [[id, 'Can I ask you something? I got offered a night job across town. More money. Less time at home.'], ['choice', [{ t: '"Take it. You can always come back."', fx: () => { A[n.id].pick = 'go'; H.saveS(); } }, { t: '"Stay. This block is getting better."', fx: () => { A[n.id].pick = 'stay'; H.saveS(); } }], 'They want your advice.']]; },
    // 144: dates that matter: a birthday, on its day in the term
    (r, id, n) => { if (hash(n.id) % H.term() !== H.day() % H.term() || B('bday')[n.id] === H.day()) return null; B('bday')[n.id] = H.day(); return [[id, 'Today\'s my birthday. Nobody at work remembered.'], ['choice', [{ t: '"Happy birthday. Anything good planned?"', trust: 1, fx: () => { S.npc[n.id] = Math.min(6, (S.npc[n.id] || 0) + 1); H.stat('bday'); } }, { t: '"Well, happy birthday from the police."', fx: () => H.stat('bday') }], 'It\'s their birthday.'], [id, 'Ha. Thank you. That made it.']]; },
    // 145: inside jokes: the third talk makes one, later talks bring it back
    (r, id, n) => { const J = B('joke'), j = J[n.id]; const T = ['the parking meter thing', 'the pigeon', 'the umbrella incident', 'the wrong coffee order']; if (!j) { if ((S.npc[n.id] || 0) < 3) return null; J[n.id] = { t: T[hash(n.id) % T.length], n: 0 }; return [[id, 'Still thinking about ' + J[n.id].t + '. You had to be there.'], ['@you', '(You were there. It was funny.)']]; }
      if (j.n >= 3 || Math.random() < .5) return null; j.n++; return [[id, rnd(['Any more trouble like ' + j.t + '?', 'I told my sister about ' + j.t + '. She didn\'t get it.', 'Not a word about ' + j.t + ' today. Not one.'])]]; },
    // 147: lives off screen
    (r, id, n) => { if ((S.npc[n.id] || 0) < 2 || sh() - (B('news')[n.id] || -9) < 3) return null; B('news')[n.id] = sh(); return [[id, rnd(['Big news: I\'m moving in with my sister in the spring. I\'ll still be around.', 'Started a new job at the hardware store. Ask me about hinges. Actually don\'t.', 'My daughter had the baby! Eight pounds. Everyone\'s fine.', 'I finally fixed that porch step. Only took me two years.'])]]; },
    // 152: where's your partner (when you're riding alone and they know your partner)
    (r, id, n) => { if (H.partnerNow() || !S.pmem || (S.npc[n.id] || 0) < 2 || B('wp')[n.id] === sh()) return null; const k = Object.keys(S.pmem).sort((a, b) => S.pmem[b].t - S.pmem[a].t)[0]; if (!k) return null; B('wp')[n.id] = sh(); const nm = { walsh: 'Walsh', park: 'Park', castillo: 'the sergeant' }[k] || 'your partner'; return [[id, 'Where\'s ' + nm + ' today? Tell them I said hi.']]; },
    // 155: they ask about you
    (r, id, n) => { if ((S.npc[n.id] || 0) < 4 || B('you')[n.id] === sh()) return null; B('you')[n.id] = sh(); return [[id, 'How\'s the academy going? You\'re on day ' + H.day() + ', right?'], ['choice', [{ t: '"Hard. But I\'m learning a lot."', fx: () => H.stat('shareYou') }, { t: '"Fine. How are you doing?"' }], 'They asked about you.'], [id, 'You\'ll do fine. You already listen better than most.']]; },
    // PLANSYS 52: offenders turn up in friends' stories: a regular is related to one of the district's repeat offenders
    (r, id, n) => { const o = H.offender ? H.offender(n) : null; if (!o || B('kin')[n.id] || (S.npc[n.id] || 0) < 2) return null; B('kin')[n.id] = o; return [[id, 'You\'ve met ' + o + ', haven\'t you. That\'s my ' + rnd(['nephew', 'cousin', 'neighbor\'s boy']) + '. He\'s not a bad person. He just keeps ending up in your notebook.'], ['choice', [{ t: '"I\'ll keep that in mind next time."', fx: () => H.stat('kin') }, { t: '"I treat everybody the same."' }], 'Someone you know is family.']]; },
    // PLANSYS 57: your partner's life meets your regulars: they've met your partner off duty
    (r, id, n) => { const k = H.partnerKey ? H.partnerKey() : null; if (!k || (S.npc[n.id] || 0) < 2 || B('ptmet')[n.id]) return null; const T = { walsh: ['Officer Walsh', 'fishing off the pier. Caught nothing. Very happy about it.'], park: ['Officer Park', 'the dog at the shelter they want to adopt. Showed me eleven photos.'], castillo: ['Sgt. Castillo', 'her tomato plants. She is very serious about tomatoes.'] }[k]; if (!T) return null; B('ptmet')[n.id] = 1; return [[id, T[0] + ' came by on their day off. Talked my ear off about ' + T[1]]]; },
    // 146: introductions: a close friend vouches for you to a neighbor, who starts out trusting you a little
    (r, id, n) => { if ((S.npc[n.id] || 0) < 5 || B('intro')[n.id]) return null; const o = H.neighbor ? H.neighbor(n) : null; if (!o) return null; B('intro')[n.id] = o.id; S.npc[o.id] = Math.max(S.npc[o.id] || 0, 1); H.stat('intro'); return [[id, 'You should meet ' + o.name + '. I told them you\'re all right. They don\'t trust anybody in a uniform, so that\'s a big deal.'], ['narr', o.name + ' already knows your name next time you pass.']]; },
    // 156: they notice your gear
    (r, id, n) => { const g = JSON.stringify(S.gear || {}), seen = B('gear'); if ((S.npc[n.id] || 0) < 2 || !seen[n.id] || seen[n.id] === g) { seen[n.id] = g; return null; } seen[n.id] = g; return [[id, rnd(['New gear? Look at you.', 'Something\'s different. New boots? Don\'t tell me. New boots.', 'They finally gave you the good stuff, huh.'])]]; },
    // 149: wary from the past: some people start guarded, and say why once
    (r, id, n) => { if (hash(n.id) % 7 !== 0 || B('wary')[n.id]) return null; B('wary')[n.id] = 1; return [[id, 'The last officer who came by here didn\'t listen to a word I said.'], ['choice', [{ t: '"That\'s on us. I\'m listening now."', trust: 1, fx: () => { S.npc[n.id] = Math.min(6, (S.npc[n.id] || 0) + 1); H.stat('waryHeard'); } }, { t: '"I\'m not them."' }], 'They\'ve been let down before.'], [id, 'We\'ll see. ...Okay. We\'ll see.']]; }
  ];
  WV.on('talk', (r, id) => { const n = r && r.n; if (!n || !n.id || Q()) return null; const f = S.npc[n.id] || 0; const first = BEATS[0](r, id, n, f) || BEATS[1](r, id, n, f); if (first) { H.saveS(); return first; } if (!H.force && Math.random() > .4) return null;
    const order = BEATS.slice(2).sort(() => Math.random() - .5); for (const b of order) { const l = b(r, id, n, f); if (l) { H.saveS(); H.stat('beat'); return l; } } return null; });
  // 137: rumors that drift. A call you closed gets retold on the street, wrong in one detail. A passer-by says it, and
  // you can set it straight: the block trusts you more for it
  const DRIFT = { good: ['I heard the new one carried a lady out of a fire on {where}.', 'Somebody said you talked a guy down with a joke on {where}. A whole joke.'], bad: ['Heard you tackled somebody on {where} for no reason.', 'People say you yelled at a kid on {where}. True?'] };
  WV.on('call', (c, res) => { if (Q() || !c || !c.where || Math.random() > (H.force ? 1 : .35)) return; const good = !(res && res.choices || []).some((o) => o.bad || o.trust < 0); S.drift = { sh: sh(), where: c.where, good, t: rnd(DRIFT[good ? 'good' : 'bad']).replace('{where}', c.where), fixed: 0 }; H.saveS(); });
  function driftHeard() { const d = S.drift; if (!d || d.fixed || d.heard) return null; d.heard = 1; H.saveS(); H.toast('🗣 On the street: "' + d.t + '"'); H.ackChip('Set it straight', () => { d.fixed = 1; H.blockTrust(1); H.stat('rumorFixed'); H.beep(660, .06, 'triangle', .03); H.toast('🗣 You: "That\'s not what happened. Here\'s what did." They listen.'); if (H.rumorNote) H.rumorNote(d); H.saveS(); }); return d; }
  WV.on('shift', () => { if (!Q() && S.drift && S.drift.sh < sh()) H.later(driftHeard, 30000); });
  // 157 and PLANSYS 13: lost and found. Now and then a call turns up something someone lost (keys, a wallet, a photo),
  // and it has an owner: one of your regulars. Return it and they remember
  const LOST = [['a ring of keys with a little lighthouse on it', 'My keys! I\'ve been locked out of my own shed for two days.'], ['a wallet with a library card and a photo of a dog', 'That\'s Biscuit! I mean, that\'s my wallet. Thank you.'], ['a folded photo of a wedding, worn soft', 'That\'s my parents. I thought it was gone for good.']];
  WV.on('call', () => { if (Q() || (S.lost && sh() - S.lost.sh < 2) || (!H.force && Math.random() > .1)) return; const ids = Object.keys(S.npc || {}).filter((id) => S.npc[id] >= 1 && H.npc(id)); if (!ids.length) return; const id = rnd(ids), n = H.npc(id), L = rnd(LOST);
    S.lost = { id, what: L[0], say: L[1], sh: sh() }; H.saveS(); H.later(() => { H.toast('🔑 On the ground by the curb: ' + L[0] + '. Someone will miss it.'); H.ackChip('Return it to ' + n.name, () => { S.npc[id] = Math.min(6, (S.npc[id] || 0) + 1); H.stat('lostFound'); H.toast('🔑 ' + n.name + ': "' + L[1] + '"'); H.beep(784, .06, 'triangle', .03); S.lost = null; H.saveS(); }); }, 2500); });
  // 138: a street nickname, earned from what you keep doing (never chosen, never mean)
  const NICK = [['kneelKid', 3, 'the one who kneels'], ['textWarm', 3, 'the one who texts back'], ['rumorFixed', 2, 'the straight-talk cop'], ['contradiction', 3, 'the one who listens twice'], ['coffee', 4, 'the coffee cop']];
  function nick() { const st = S.stat || {}; for (const [k, n, name] of NICK) if ((st[k] || 0) >= n) return name; return null; }
  // 187: the line of the shift. The weightiest thing you said this shift, kept on the shift report and as a quote card
  // 188: after a heavy choice, at most once a shift: "They'll remember that."
  let heavySh = -1; WV.on('choice', (o, heavy) => { if (Q() || !heavy || !o || typeof o.t !== 'string') return; const w = o.t.replace(/^[^"]*"/, '').replace(/"[^"]*$/, ''); if (w.length > 6) S.lineSh = { sh: sh(), t: w.slice(0, 120) };
    if (heavySh !== sh()) { heavySh = sh(); H.later(() => H.caption('They\'ll remember that.'), 1400); H.later(() => H.toast('They\'ll remember that.'), 1400); } });
  WV.on('end', () => { const l = S.lineSh; if (!l || l.sh !== sh()) return ''; (S.lineLog = S.lineLog || []).push(l); if (S.lineLog.length > 30) S.lineLog.shift(); return '<div class="t2Line"><small>LINE OF THE SHIFT</small><p>“' + esc(l.t) + '”</p></div>'; });
  // 177: the daily observation report. Your training officer rates how you talked this shift, 1 to 7, in her own words
  WV.on('end', () => { const st = S.stat || {}, s0 = S.dor0 || {}, d = (k) => (st[k] || 0) - (s0[k] || 0), ak = (S.acks || 0) - (S.dorAck || 0), nf = Object.keys(S.facts || {}).length - (S.dorFacts == null ? Object.keys(S.facts || {}).length : S.dorFacts); S.dor0 = Object.assign({}, st); S.dorAck = S.acks || 0; S.dorFacts = Object.keys(S.facts || {}).length;
    const rows = [['Radio', ak > 0 ? 6 : 4, ak ? 'Acknowledged traffic promptly.' : 'Quiet on the radio. Acknowledge when dispatch talks to you.'], ['Interviews', d('contradiction') + d('ctxRecall') > 0 ? 6 : 4, d('contradiction') ? 'Caught a contradiction and settled it.' : 'Ask the next question.'], ['Community', d('kneelKid') + d('textWarm') + d('rumorFixed') > 0 ? 6 : 4, d('rumorFixed') ? 'Set a rumor straight, politely.' : 'Polite. Make time to talk.'], ['Knowledge', nf >= 3 ? 6 : nf ? 5 : 4, nf ? 'Applied ' + nf + ' new fact' + (nf === 1 ? '' : 's') + ' on the street.' : 'Use what you studied out here.'], /* facts in use (PLANSYS 43) */ ['Tone', d('choiceHeavy') > 2 ? 3 : 5, d('choiceHeavy') > 2 ? 'Several hard calls. Debrief them with me.' : 'Calm and steady.']];
    (S.dor = S.dor || []).push({ sh: sh(), r: rows.map((r) => r[1]) }); if (S.dor.length > 40) S.dor.shift();
    return '<div class="t2Dor"><small>DAILY OBSERVATION REPORT · Sgt. Castillo</small>' + rows.map(([k, v, w]) => '<p><b>' + k + '</b><i>' + v + '/7</i><span>' + esc(w) + '</span></p>').join('') + '</div>'; });
  // 179: the shift handoff. At the end, brief the next unit in one choice; the one that names what's still open is right
  WV.on('end', () => { const open = (H.promises() || []).length + (H.holding() || []).length; return '<div class="t2Hand"><small>HANDOFF TO THE NEXT UNIT</small><p>' + (open ? 'You tell 2-Bravo-7 what\'s still open: ' + open + ' item' + (open === 1 ? '' : 's') + '. They write it down.' : 'Nothing open. "Quiet one. Coffee\'s fresh."') + '</p></div>'; });
  // 180: dispatch thanks clean traffic (every fifth ack, with a short chime)
  WV.on('ack', () => { if (Q()) return; const st = S.stat || {}, sharp = (st.dispatchGood || 0) + (st.mgwin || 0) + (st.squadwin || 0) > 0, n = S.acks || 0; if (n % (sharp ? 3 : 5) === 0) /* the dispatch seat and the rec room sharpen your radio: dispatch notices sooner (PLANSYS 47, 86) */ H.later(() => { H.radio('Dispatch', 'Thanks, clear copy.'); H.beep(880, .05, 'sine', .02); }, 900); });
  // 170: the sergeant heard your radio: one note at roll call on yesterday's traffic
  WV.on('shift', () => { const a = (S.acks || 0) - (S.ackSh || 0); S.ackSh = S.acks || 0; if (sh() < 2 || Q()) return; H.later(() => H.toast('📻 Sgt. Castillo: ' + (a >= 3 ? '"Good radio yesterday. Short and clear."' : a > 0 ? '"Your radio was fine. Acknowledge every time."' : '"I didn\'t hear you on the radio yesterday. Acknowledge dispatch."')), 12000); });
  // 128: the promise ledger, for the case file: every promise and whether you kept it
  function promisesHTML() { const open = H.promises() || [], kept = (H.deeds() || []).filter((d) => d.k === 'kept').slice(-5), broke = (H.deeds() || []).filter((d) => d.k === 'broke').slice(-5);
    return '<div class="t2Prom"><b>Promises</b>' + open.map((p) => '<p>🏠 ' + esc((p.who || 'Someone') + ' at ' + (p.where || 'your beat')) + ' <small>due this shift</small></p>').join('') + kept.map((d) => '<p>✅ ' + esc((d.who || 'Someone') + ', ' + (d.where || '')) + '</p>').join('') + broke.map((d) => '<p>✖ ' + esc((d.who || 'Someone') + ', ' + (d.where || '')) + ' <small>they remember</small></p>').join('') + (open.length + kept.length + broke.length ? '' : '<p><small>No promises yet. Telling someone you\'ll check back is one.</small></p>') + '</div>'; }
  return { BEATS, text, driftHeard, nick, promisesHTML };
}
