// Topic chips (dialogue rec D12, Shenmue, Morrowind, Paradise Killer; interaction rec 33, Pentiment). What you've
// picked up becomes something you can raise with anyone: a lead you heard, something odd you saw on a stakeout, a
// regular's name. Ask about it and each person answers their own way: a passerby who heard the same rumor confirms the
// lead; someone who's seen the gray sedan tells you where it parks; a regular has an opinion about another regular.
// Also the ledger (dialogue rec D19, interaction rec 32): promises you make go in a list, and the people you made them to
// bring them up later. Loop: take a call / drive the city -> the city remembers. Reads the leads, the stakeout notes and
// the regulars you know; feeds the leads (confirmed, or a new one) and what people expect of you.
const PERSON_SAY = ['{n}? Good people. Ask them about the old days sometime.', '{n}! Everybody knows {n}. Tell them I said hi.', 'Oh, {n}. We don\'t really talk. Long story.', '{n} looks out for this block more than people know.'];
const ODD_SAY = { sedan: ['A gray sedan? ...Yeah. It parks behind the laundromat after dark. Engine running.', 'Gray sedan, sure. Out-of-county plates. Comes and goes.'], boxes: ['Boxes out the back? That shop\'s been closed a month. Somebody\'s got a key, then.'], handoff: ['By the bench? People meet there all the time. But the same two guys, every night at nine? That I noticed.'], doors: ['A kid checking car doors? My neighbor\'s car got hit last week. Nothing taken, just the glovebox open.'], windows: ['Looking at second-floor windows? Mrs. Ortega\'s place got broken into. Second floor.'] };
export function installTopics(H) {
  const S = H.S;
  function chips() { const out = [], W = H.W(); if (!W) return out;
    (S.leads || []).filter((l) => !l.done && l.did === W.did && l.where).slice(-2).forEach((l) => out.push({ k: 'lead', label: l.where, l }));
    (S.stakeSeen || []).filter((o) => o.did === W.did && !o.asked).slice(-1).forEach((o) => out.push({ k: 'odd', label: o.t, o }));
    const met = (H.NPCS || []).filter((n) => n.d === W.did && (S.npc || {})[n.id] > 0 && !n.cat); if (met.length) { const n = met[(H.shiftNo() + met.length) % met.length]; out.push({ k: 'person', label: n.name, n }); }
    return out.slice(0, 3); }
  // one person's answer; who is a regular's id or null for a passerby
  function answer(tp, who, whoName) { const r = (k) => k[Math.floor(Math.random() * k.length)];
    if (who) { const A = (S.askedTo = S.askedTo || {}), key = who + '|' + tp.k + '|' + tp.label; if (A[key] != null) { if (H.stat) H.stat('askedTwice'); return r(['You asked me that already. Same answer as last time.', 'Again? I told you what I know about that.', 'Didn\'t we do this one? Still nothing new, sorry.', 'Ha. You\'re checking if my story changes. It doesn\'t.']); } A[key] = H.shiftNo(); const ks = Object.keys(A); if (ks.length > 80) delete A[ks[0]]; H.saveS(); } /* a regular remembers what you've asked them (dialogue plan item 17) */
    if (tp.k === 'person') { if (who === tp.n.id) return ['@think', 'Asking ' + whoName + ' about themselves. Smooth.']; return r(PERSON_SAY).replace(/\{n\}/g, tp.n.name.split(' ')[0]); }
    if (tp.k === 'lead') { const knows = who || Math.random() < .55; if (knows) { tp.l.conf = 1; H.saveS(); H.toast('👂 Lead confirmed: ' + tp.l.where + '.'); if (H.beep) { H.beep(784, .06, 'triangle', .03); H.beep(1175, .08, 'triangle', .03, .07); } if (H.buzz) H.buzz('ok'); H.stat('topicConfirm'); return r(['Yeah, I heard about ' + tp.l.where + ' too. It\'s real.', tp.l.where + '? My cousin said the same thing. Go look.']); } return r(['Never heard of it, sorry.', 'Hm. No idea. Ask somebody who lives on that side.']); }
    if (tp.k === 'odd') { const key = /sedan/i.test(tp.label) ? 'sedan' : /boxes/i.test(tp.label) ? 'boxes' : /hand-off|bench/i.test(tp.label) ? 'handoff' : /doors/i.test(tp.label) ? 'doors' : 'windows'; tp.o.asked = 1; if (who || Math.random() < .6) { const line = r(ODD_SAY[key]); H.lead(tp.label, line); H.stat('topicLead'); return line; } return 'Can\'t say I\'ve seen that. Sorry, officer.'; }
    return 'Huh. Couldn\'t tell you.'; }
  // the ask-about option for any conversation: a sub-choice of up to three chips
  function option(id, whoName, speakAs) { const cs = chips(); if (!cs.length) return null;
    return { k: 'topic', t: '"Can I ask you about something I heard?"', reply: [['choice', cs.map((tp) => ({ t: (tp.k === 'lead' ? '👂 ' : tp.k === 'odd' ? '👀 ' : '🤝 ') + tp.label, fx: () => H.stat('topicAsked'), reply: [[speakAs || id, answer(tp, id, whoName)]] })), 'Ask about']] }; }
  // the ledger: promises you made, to whom
  function promise(who, whoName, t) { if (!/\b(I'll|I will|I promise|we'll|we will|I'm going to)\b/i.test(t)) return false; const L = (S.ledger = S.ledger || []); L.push({ who, n: whoName, t: String(t).slice(0, 100), sh: H.shiftNo(), kept: 0 }); if (L.length > 30) L.shift(); H.saveS(); return true; }
  function owed(who) { return (S.ledger || []).find((p) => p.who === who && !p.raised && H.shiftNo() - p.sh >= 2) || null; }
  function html() { const L = (S.ledger || []).slice().reverse(); return L.length ? L.map((p) => '<div class="dlgLogRow"><b>' + H.esc(p.n || 'Someone') + ' <small>shift ' + p.sh + '</small></b><p>' + H.esc(p.t) + '</p></div>').join('') : '<p class="dlgFindN">You haven\'t promised anybody anything yet.</p>'; }
  return { chips, answer, option, promise, owed, html };
}
