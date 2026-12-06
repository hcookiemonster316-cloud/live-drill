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
  // 139: texts between shifts. Someone whose number you have and who trusts you texts at the start of a shift; you
  // answer with one of two replies, and the next time you talk they bring it up
  const TX = [['Saw your car go by this morning. Made me feel safer. That\'s all.', 'Thank you for the other day. It still means a lot.', 'Are you working tonight? The streetlight on my corner is out again.', 'My grandson asked if you\'re a real police officer. I said the best kind.'],
    ['Okay, honest question. Do you ever sleep?', 'Coffee\'s on me next time. Don\'t argue.', 'Is it normal to still be thinking about what happened? Asking for me.']];
  function text() { const ids = Object.keys(S.npc || {}).filter((id) => S.npc[id] >= 3 && H.hasCell(id) && !((S.texts || {})[id] && sh() - S.texts[id].sh < 3)); if (!ids.length || (!H.force && Math.random() > .5)) return null;
    const id = rnd(ids), n = H.npc(id); if (!n) return null; const t = rnd(TX[S.npc[id] >= 5 ? 1 : 0]); (S.texts = S.texts || {})[id] = { sh: sh(), t, reply: null };
    H.beep(988, .05, 'sine', .03); H.beep(1319, .07, 'sine', .03, .08); H.buzz('tap'); H.toast('📱 ' + n.name + ': "' + t + '"'); H.stat('textIn');
    H.ackChip('Text back: "Glad you reached out."', () => { S.texts[id].reply = 'warm'; S.npc[id] = Math.min(6, (S.npc[id] || 0) + 1); H.toast('📱 You: "Glad you reached out. Anytime."'); H.stat('textWarm'); H.saveS(); });
    (S.camLog = S.camLog || []).push([sh(), n.name + ' (text)', t, '']); H.saveS(); return id; }
  WV.on('shift', () => { text(); });
  WV.on('talk', (r) => { const id = r && r.n && r.n.id, x = id && (S.texts || {})[id]; if (!x || x.said) return; x.said = 1; H.later(() => H.toast(x.reply ? '💬 ' + r.n.name + ': "Thanks for texting back. I mean it."' : '💬 ' + r.n.name + ': "You never answered my text. It\'s fine. You\'re busy."'), 1600); });
  // 137: rumors that drift. A call you closed gets retold on the street, wrong in one detail. A passer-by says it, and
  // you can set it straight: the block trusts you more for it
  const DRIFT = { good: ['I heard the new one carried a lady out of a fire on {where}.', 'Somebody said you talked a guy down with a joke on {where}. A whole joke.'], bad: ['Heard you tackled somebody on {where} for no reason.', 'People say you yelled at a kid on {where}. True?'] };
  WV.on('call', (c, res) => { if (!c || !c.where || Math.random() > (H.force ? 1 : .35)) return; const good = !(res && res.choices || []).some((o) => o.bad || o.trust < 0); S.drift = { sh: sh(), where: c.where, good, t: rnd(DRIFT[good ? 'good' : 'bad']).replace('{where}', c.where), fixed: 0 }; H.saveS(); });
  function driftHeard() { const d = S.drift; if (!d || d.fixed || d.heard) return null; d.heard = 1; H.saveS(); H.toast('🗣 On the street: "' + d.t + '"'); H.ackChip('Set it straight', () => { d.fixed = 1; H.blockTrust(1); H.stat('rumorFixed'); H.beep(660, .06, 'triangle', .03); H.toast('🗣 You: "That\'s not what happened. Here\'s what did." They listen.'); if (H.rumorNote) H.rumorNote(d); H.saveS(); }); return d; }
  WV.on('shift', () => { if (S.drift && S.drift.sh < sh()) H.later(driftHeard, 30000); });
  // 138: a street nickname, earned from what you keep doing (never chosen, never mean)
  const NICK = [['kneelKid', 3, 'the one who kneels'], ['textWarm', 3, 'the one who texts back'], ['rumorFixed', 2, 'the straight-talk cop'], ['contradiction', 3, 'the one who listens twice'], ['coffee', 4, 'the coffee cop']];
  function nick() { const st = S.stats || {}; for (const [k, n, name] of NICK) if ((st[k] || 0) >= n) return name; return null; }
  // 187: the line of the shift. The weightiest thing you said this shift, kept on the shift report and as a quote card
  // 188: after a heavy choice, at most once a shift: "They'll remember that."
  let heavySh = -1; WV.on('choice', (o, heavy) => { if (!heavy || !o || typeof o.t !== 'string') return; const w = o.t.replace(/^[^"]*"/, '').replace(/"[^"]*$/, ''); if (w.length > 6) S.lineSh = { sh: sh(), t: w.slice(0, 120) };
    if (heavySh !== sh()) { heavySh = sh(); H.later(() => H.caption('They\'ll remember that.'), 1400); H.later(() => H.toast('They\'ll remember that.'), 1400); } });
  WV.on('end', () => { const l = S.lineSh; if (!l || l.sh !== sh()) return ''; (S.lineLog = S.lineLog || []).push(l); if (S.lineLog.length > 30) S.lineLog.shift(); return '<div class="t2Line"><small>LINE OF THE SHIFT</small><p>“' + esc(l.t) + '”</p></div>'; });
  // 177: the daily observation report. Your training officer rates how you talked this shift, 1 to 7, in her own words
  WV.on('end', () => { const st = S.stats || {}, s0 = S.dor0 || {}, d = (k) => (st[k] || 0) - (s0[k] || 0), ak = (S.acks || 0) - (S.dorAck || 0); S.dor0 = Object.assign({}, st); S.dorAck = S.acks || 0;
    const rows = [['Radio', ak > 0 ? 6 : 4, ak ? 'Acknowledged traffic promptly.' : 'Quiet on the radio. Acknowledge when dispatch talks to you.'], ['Interviews', d('contradiction') + d('ctxRecall') > 0 ? 6 : 4, d('contradiction') ? 'Caught a contradiction and settled it.' : 'Ask the next question.'], ['Community', d('kneelKid') + d('textWarm') + d('rumorFixed') > 0 ? 6 : 4, d('rumorFixed') ? 'Set a rumor straight, politely.' : 'Polite. Make time to talk.'], ['Tone', d('choiceHeavy') > 2 ? 3 : 5, d('choiceHeavy') > 2 ? 'Several hard calls. Debrief them with me.' : 'Calm and steady.']];
    (S.dor = S.dor || []).push({ sh: sh(), r: rows.map((r) => r[1]) }); if (S.dor.length > 40) S.dor.shift();
    return '<div class="t2Dor"><small>DAILY OBSERVATION REPORT · Sgt. Castillo</small>' + rows.map(([k, v, w]) => '<p><b>' + k + '</b><i>' + v + '/7</i><span>' + esc(w) + '</span></p>').join('') + '</div>'; });
  // 179: the shift handoff. At the end, brief the next unit in one choice; the one that names what's still open is right
  WV.on('end', () => { const open = (H.promises() || []).length + (H.holding() || []).length; return '<div class="t2Hand"><small>HANDOFF TO THE NEXT UNIT</small><p>' + (open ? 'You tell 2-Bravo-7 what\'s still open: ' + open + ' item' + (open === 1 ? '' : 's') + '. They write it down.' : 'Nothing open. "Quiet one. Coffee\'s fresh."') + '</p></div>'; });
  // 180: dispatch thanks clean traffic (every fifth ack, with a short chime)
  WV.on('ack', () => { const n = S.acks || 0; if (n % 5 === 0) H.later(() => { H.radio('Dispatch', 'Thanks, clear copy.'); H.beep(880, .05, 'sine', .02); }, 900); });
  // 170: the sergeant heard your radio: one note at roll call on yesterday's traffic
  WV.on('shift', () => { const a = (S.acks || 0) - (S.ackSh || 0); S.ackSh = S.acks || 0; if (sh() < 2) return; H.later(() => H.toast('📻 Sgt. Castillo: ' + (a >= 3 ? '"Good radio yesterday. Short and clear."' : a > 0 ? '"Your radio was fine. Acknowledge every time."' : '"I didn\'t hear you on the radio yesterday. Acknowledge dispatch."')), 12000); });
  // 128: the promise ledger, for the case file: every promise and whether you kept it
  function promisesHTML() { const open = H.promises() || [], kept = (H.deeds() || []).filter((d) => d.k === 'kept').slice(-5), broke = (H.deeds() || []).filter((d) => d.k === 'broke').slice(-5);
    return '<div class="t2Prom"><b>Promises</b>' + open.map((p) => '<p>🏠 ' + esc((p.who || 'Someone') + ' at ' + (p.where || 'your beat')) + ' <small>due this shift</small></p>').join('') + kept.map((d) => '<p>✅ ' + esc((d.who || 'Someone') + ', ' + (d.where || '')) + '</p>').join('') + broke.map((d) => '<p>✖ ' + esc((d.who || 'Someone') + ', ' + (d.where || '')) + ' <small>they remember</small></p>').join('') + (open.length + kept.length + broke.length ? '' : '<p><small>No promises yet. Telling someone you\'ll check back is one.</small></p>') + '</div>'; }
  return { text, driftHeard, nick, promisesHTML };
}
