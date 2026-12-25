// People and custody mechanics from the 500-item list (mech-d, 2026-12-24). Loaded the first time one is needed, never
// at boot; mechb.js holds the small hooks that decide when (MB.mir, the talk check) and this file holds the words.
//
// Item 76, the Miranda chip on the main arrest flow. Warrant arrests already asked; now every arrest on a call does.
// Once he is cuffed and in the back seat he starts talking, and the chip asks what you do: read the warning before any
// question, let him talk without asking anything, or ask what happened. Your body camera marks it with the time.
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the arrest steps in game.js (arrestLines);
// feeds the court case (court.js Miranda timing and the case-strength gauge, through MB.mirSet) and the debrief row.
//
// Item 107, remember what they told you. A regular who has told you something about their life (their HEART line in
// heart.js) checks, a shift or more later, whether you were listening: three answers, all close. Right is a heart of
// trust, RP and a warm line; wrong costs nothing but the bonus, and they tell you again so you can get it next time.
// Loop: drive the city -> the people you know remember you. Reads heart.js (what they told you, S.heart) and the
// conversation state; feeds their trust (S.npc, the hearts that gate tips, witnesses and their stories) and RP.
// Cheap: built when a talk opens, nothing per frame.
import { MB } from './mechb.js';
const sh = (a) => a.slice().sort(() => Math.random() - .5);
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const clock = () => { const p = pc(); try { const h = p.hourNow ? p.hourNow() : new Date().getHours() + new Date().getMinutes() / 60; return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0'); } catch (e) { return ''; } };

// ------------------------------------------------------------------ item 76: rights before questions
export function miranda(H, c) {
  const p = pc(), S = H.S, sus = p.sayAs ? p.sayAs('arr_custody', { name: 'The man in custody', icon: '🧑', role: 'In custody · back seat' }) : 'narr';
  const pick = (v) => () => { c.mir = v; MB.mirSet(v); const t = clock(), rows = (c.mbRows = c.mbRows || []);
    rows.push(['🗣', 'Miranda', v === 2 ? 10 : v === 1 ? 8 : 0, 10, v === 2 ? 'Rights read before any questions' + (t ? ' (' + t + ' on camera)' : '') + '. Nothing to suppress.' : v === 1 ? 'He talked on his own and you asked nothing. It comes in.' : 'Questioned in custody without the warning. The statement will be thrown out.']);
    const cl = (S.camLog = S.camLog || []); cl.push([p.MEM ? p.MEM.shiftNo : 0, 'Body camera', v === 2 ? 'Miranda warning read' + (t ? ' at ' + t : '') + ', before any questions.' : v === 1 ? 'Suspect spoke on his own; no questions asked.' : 'Questions asked in custody before the Miranda warning.', 'IN CUSTODY']);
    H.stat(v === 2 ? 'mirRead' : v === 1 ? 'mirVol' : 'mirMiss'); if (H.PREM) H.PREM.buzz(v ? 'ok' : 'confirm'); if (v === 2 && H.beep) { H.beep(659, .08, 'triangle', .035); setTimeout(() => H.beep(880, .12, 'triangle', .03), 90); } H.saveS(); };
  return [['narr', 'He\'s cuffed in the back seat now. Before you\'ve asked him anything, he starts in on his side of it.'],
    ['choice', sh([
      { t: 'Read him his rights before any questions', ks: 'mir', fx: pick(2), reply: [[sus, 'Yeah. I understand them. ...I think I want a lawyer.'], ['narr', 'You stop there and write down that he asked for one. Your body camera marks the time: the warning first, then nothing.']] },
      { t: 'Let him talk, and don\'t ask him anything', ks: 'quiet', fx: pick(1), reply: [[sus, 'I didn\'t even want to be out here tonight, I swear.'], ['narr', 'You ask nothing. You write it down word for word.'], ['castillo', '(over the radio) Volunteered is fine. The second you ask a question, read him his rights first.']] },
      { t: 'Question him about it while it\'s fresh', ks: 'ask', fx: pick(0), reply: [[sus, 'Okay. Okay, so I was there, but it wasn\'t like that.'], ['castillo', '(over the radio) He\'s in custody. Questions before Miranda, and that whole statement gets thrown out.']] }]), 'In custody, and he wants to talk']];
}

// ------------------------------------------------------------------ item 107: they check whether you listened
// [regular, the HEART tier that told it, their question, the answer, two close misses, what they say when you get it]
export const MQ = [
  ['delgado', 2, 'My middle daughter, the doctor. What is she training in again?', 'Pediatrics', 'Cardiology', 'Radiology', 'Pediatrics! See? You listen. She\'ll like that a cop remembered.'],
  ['pruitt', 2, 'What did my wife make me do on the porch before I came inside?', 'Empty my pockets', 'Take off my boots', 'Hang up my belt', 'Every night. You remembered that. Huh.'],
  ['marcus', 2, 'How long have I been riding messenger downtown? You know this.', 'Eleven years', 'Seven years', 'Fifteen years', 'Eleven, and nobody hit. You were actually listening.'],
  ['okafor', 2, 'My mother taught forty children back home. With how many books?', 'Nine books', 'Twelve books', 'Five books', 'Nine. She would have liked you. She liked people who remember.'],
  ['rosa', 2, 'The notebook behind my register. What year are all those names from?', '2008', '2011', '1999', 'Two thousand eight. You remembered the year. Not even my nephew does.'],
  ['earl', 2, 'That handprint in the concrete by my bay. Whose is it?', 'My dad\'s', 'My grandpa\'s', 'My brother\'s', 'My dad\'s. Same size boots. You got it.'],
  ['kim', 2, 'The big dryer at the end. Do you remember what I named her?', 'Min-ji', 'Soo-ah', 'Hana', 'Min-ji. After my wife. Thank you for remembering her name.'],
  ['ruth', 2, 'How long did I work the sheriff\'s switchboard at night, cadet?', 'Twenty-eight years', 'Thirty-one years', 'Twenty-two years', 'Twenty-eight. Most deputies never knew that much about me.'],
  ['dez', 2, 'The cop who caught me tagging. What did he give me instead of a ticket?', 'A skateboard', 'A sketchbook', 'A bus pass', 'The skateboard! Okay. You\'re the skateboard cop. I knew it.'],
  ['hal', 2, 'How long did I run charters on this river? Think about it.', 'Forty years', 'Thirty years', 'Twenty-five years', 'Forty. You\'ve got a memory like the tide tables.'],
  ['bobby', 2, 'Rose painted the old gas pump out front. To look like what?', 'A fish', 'A lighthouse', 'A rocket', 'A fish! She\'d have laughed that you remembered. She was the funny one.'],
  ['johnson', 2, 'My son, the one who started kindergarten across this street. What does he do now?', 'He\'s a firefighter', 'He\'s a paramedic', 'He\'s a teacher', 'A firefighter. You remembered my boy. That means a lot.'],
  ['miguel', 2, 'What did I do before I became a priest? I told you once.', 'Public defender', 'Prosecutor', 'Social worker', 'Public defender. You listen like a good confessor.'],
  ['sam', 2, 'The firefighter who carried me out when I was eight. What\'s his name?', 'Frank', 'Walt', 'Ray', 'Frank! Terrible stuffing. Best man I know. You remembered.'],
  ['gus', 2, 'How many years did my wife sit right there and read while I fished?', 'Fifty-one years', 'Forty-four years', 'Sixty years', 'Fifty-one. You remembered her. I\'ll tell her about you this afternoon.'],
  ['gerald', 2, 'When the theft ring happened, who had to sign out my clipboard?', 'The FBI', 'The port authority', 'The harbor police', 'The FBI. Signed, dated, returned. You remembered the important part.'],
  ['shonda', 2, 'What did my mama start this whole business with?', 'A pickup truck', 'A borrowed van', 'A shopping cart', 'Her pickup truck. I still drive it on Sundays. You remembered.'],
  ['carmen', 2, 'I came here with three things. Which one was the important one?', 'My mother\'s pot', 'The one picture', 'The suitcase', 'The pot! You remembered. Sit, I\'ll feed you.'],
  ['priya', 2, 'What did I do for eleven years before this window?', 'Bridge engineer', 'Civil surveyor', 'Architect', 'Bridges. You remembered. Most people think I was born in this truck.'],
  ['hollis', 2, 'How long was I locked up, cadet? You know this one.', 'Nine years', 'Six years', 'Twelve years', 'Nine. You remembered. Now remember to think before you move.'],
  ['tasha', 2, 'The night of the depot fire. How many people did I treat?', 'Nineteen', 'Twelve', 'Twenty-six', 'Nineteen. And Okonkwo apologized for every drop. You remembered.'],
  ['leon', 2, 'About how many drawings have the kids given me over the years?', 'About two thousand', 'About five hundred', 'About nine hundred', 'Two thousand, and my wife can\'t throw out one. You were listening.'],
  ['walt', 2, 'The flood. What did Mrs. Ochoa call me the whole ride?', 'Mijo', 'Papi', 'Niño', 'Mijo! Twenties, and I was mijo. You remembered that.'],
  ['ray', 2, 'Who did I bail out in \'98 when everybody told me not to?', 'My own brother', 'My best friend', 'My cousin', 'My brother. A pastor now. You take chances on people, right?'],
  ['hattie', 2, 'The first thing I ever stamped, in 1984. What was it?', 'A parking ticket appeal', 'A marriage license', 'A jury summons', 'A parking appeal, and the man won. You remembered, honey. Good.'],
  ['ramos', 2, 'Back in 2001 a guy slipped his cuffs. With what? You were listening, right?', 'A pen cap', 'A paper clip', 'A bobby pin', 'A pen cap, from my back seat. That\'s why you search it. Every time.'],
  ['mo', 2, 'The thank-you letters from the department. Where do I keep them?', 'In the back room', 'Behind the register', 'In my truck', 'In the back, where nobody sees. You remembered. Thank you.']];
const byId = Object.fromEntries(MQ.map((q) => [q[0], q]));
export const has = (id) => !!byId[id];
// the check itself: their question, three close answers, and what they say back
export function memq(H, n, sid) {
  const q = byId[n.id]; if (!q) return null; const p = pc(), S = H.S, M = (S.mq = S.mq || {}), m = (M[n.id] = M[n.id] || { sh: 0, miss: 0 }), sh0 = p.MEM ? p.MEM.shiftNo : 0;
  S.mqSh = sh0; H.saveS();
  const right = () => { m.done = 1; const f = (S.npc || {})[n.id] || 0; if (p.trustSet) p.trustSet(n.id, f + 1); H.stat('memqRight'); if (H.PREM) H.PREM.buzz('moment');
      try { const mu = p.music; if (S.sound && mu && mu.isOn && mu.isOn()) setTimeout(() => mu.sting('remember'), 300); } catch (e) {}
      H.PACE.beat(() => H.award(m.miss ? 10 : 15, 'remembered what ' + n.name.split(' ')[0] + ' told you'), { after: .9, pay: true, any: true }); H.saveS(); },
    wrong = () => { m.miss++; m.sh = sh0 + 1; if (m.miss >= 3) m.done = 1; H.stat('memqMiss'); H.saveS(); };
  const opts = sh([{ t: q[3], ok: 1, fx: right, reply: [[sid, q[6], { expr: 'laugh' }]] }].concat([q[4], q[5]].map((t) => ({ t, fx: wrong, reply: [[sid, 'Not quite. ' + q[3] + '. That\'s okay. You hear a lot of stories out here.', { expr: 'calm' }]] }))));
  return [[sid, q[2]], ['choice', opts, n.name.split(' ')[0] + ' wants to know if you were listening']];
}

// ------------------------------------------------------------------ item 110: free for the uniform
// A regular who sells food offers it on the house, once, when you know each other. Paying or declining earns standing and
// their respect; taking it is a small conduct note (conduct.js 'freebie'), so the habit is learned without a lecture.
// Loop: drive the city -> the people you know -> your career grows. Reads conduct.js; feeds standing, their trust and the
// conduct ladder.
export const FREE = {
  delgado: 'Hot dog, mustard on the left. For you? On the house. Put the wallet away.', dot: 'Cream and two sugars. Today it\'s on me, hon. Don\'t argue with me.',
  lupe: 'Number four, extra rice, no onions. No charge for the badge, okay?', rosa: 'Take a sandwich with that water. No money. Not from you.',
  carmen: 'Sit, eat. A plate for you, free. You look out for us, I feed you.', priya: 'One five, on the house. Cops eat free at my window.',
  mo: 'Coffee and the last egg salad. On the house, officer. I insist.', bobby: 'Cold soda? Free for the uniform. Rose always did that.' };
const FREE_OK = ['By the book, huh? Good. I\'ll remember that.', 'Rules. Okay. I respect that more than you know.', 'Most of them take it. You didn\'t. Good.'];
export function freebie(H, n, sid, now, allow) {
  const S = H.S, p = pc(), F = (S.fb = S.fb || {}), f = (S.npc || {})[n.id] || 0; if (!allow || !FREE[n.id] || f < 1 || F[n.id] || S.fbSh === now || S.mqSh === now || (allow !== 'force' && Math.random() > .3 && !/[?&]freebie\b/.test(location.search))) return null;
  S.fbSh = now; H.saveS(); const first = n.name.split(' ')[0];
  const good = (k) => () => { F[n.id] = k; if (p.COND && p.COND.bump) p.COND.bump(1); if (p.trustSet) p.trustSet(n.id, f + 1); H.stat('freeDecl'); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(8, 'integrity: no gifts for the badge'), { after: .9, pay: true, any: true }); H.saveS(); };
  return [[sid, FREE[n.id]], ['choice', sh([
    { t: 'Thank them, and pay full price anyway', fx: good('paid'), reply: [[sid, FREE_OK[(f + n.id.length) % 3], { expr: 'proud' }]] },
    { t: 'Decline it politely, and say why', fx: good('no'), reply: [[sid, FREE_OK[(f + n.id.length + 1) % 3], { expr: 'proud' }]] },
    { t: 'Take it. It\'s only a little thing', fx: () => { F[n.id] = 'took'; if (p.COND && p.COND.wrong) p.COND.wrong('freebie'); H.stat('freeTook'); H.saveS(); },
      reply: [[sid, 'Anytime. And if I ever need you fast, you\'ll come, right?'], ['narr', 'It\'s good. It\'s also a gift for the badge, and gifts get remembered.']] }]), first + ' won\'t take your money']];
}

// ------------------------------------------------------------------ item 111: resource cards
// On a call where someone needs more than tonight (the domestic, the man sleeping in the doorway, the scam victim), you
// hand them a card from your pocket before you leave. The right card is kept; next shift you hear how it went, and the
// person you helped sends something back (a tip for your case file).
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the call's family (patrolcalls.js) and who is
// on scene; feeds block trust, the case file and the follow-up on the radio (memory of the call).
export const CARDS = { shelter: ['🏠', 'The shelter card: beds on Pine Street', 'A bed, a shower, and nobody asking why.'], crisis: ['📞', 'The crisis line card: answered all night', 'Somebody picks up at three in the morning. Every time.'],
  legal: ['⚖️', 'The legal aid card: free help with papers', 'A lawyer who works for free and calls you back.'], food: ['🥫', 'The food bank card: groceries, no forms', 'Groceries on Tuesdays and Saturdays. Nobody checks why.'] };
export const NEED = { domestic: ['crisis', 'C', 'someone from the domestic', 'called the hotline last night. They\'re somewhere safe now, and they asked dispatch to tell you.', 'The hotline counselor passed along a note: the car that keeps sitting outside the old place belongs to someone with a warrant.'],
  intox: ['shelter', 'O', 'the person from the bench', 'checked into the Pine Street shelter and slept the whole night. The desk says they asked for you by description.', 'They told the shelter desk who has been selling to the kids by the bus stop. They sent it to you.'],
  trespass: ['shelter', 'O', 'the person from the trespass call', 'took a bed at the shelter instead of the doorway. The owner says the step has been clear since.', 'They told a shelter worker which empty building people have been breaking into. It\'s in your case file.'],
  fraud: ['legal', 'C', 'the scam victim', 'went to legal aid. The account was frozen in time and most of the money came back.', 'Legal aid matched the scammer\'s number to two other reports. The number is in your case file now.'],
  neighbors: ['legal', 'C', 'one of the neighbors', 'took the mediation appointment through legal aid. The fence question is settled on paper.', 'The neighbor called back with the plate of the car that was dumping trash on the corner.'],
  shoplift: ['food', 'O', 'the person from the shoplifting call', 'went to the food bank Saturday. The store manager says they came back in to pay what they owed.', 'They told the food bank volunteer who is fencing stolen formula behind the laundromat. It\'s in your case file.'] };
export function card(H, c, fam, sid) {
  const N = NEED[fam]; if (!N) return []; const S = H.S, p = pc(), right = N[0];
  const pickC = (k) => () => { (S.stat = S.stat || {}); if (k !== right) { H.stat('cardMiss'); return; } H.stat('cardRight'); const L = (S.rcards = S.rcards || []); L.push({ fam, at: c.where || 'the address', sh: p.MEM ? p.MEM.shiftNo : 0, d: p.W ? p.W.did : 0 }); while (L.length > 6) L.shift();
    if (p.blockTrust) p.blockTrust(1); if (H.PREM) H.PREM.buzz('ok'); H.saveS(); };
  return [['narr', 'Before you go, you reach for the cards in your vest pocket. One of them fits tonight.'], ['choice', sh(Object.keys(CARDS).map((k) => ({ t: CARDS[k][1], fx: pickC(k),
    reply: k === right ? [[sid, 'Okay. ...Okay. I\'ll keep this one.', { expr: 'calm' }], ['narr', CARDS[k][2] + ' It goes in a pocket, not the trash.']] : [[sid, 'Thanks. I don\'t think this one\'s for me, though.', { expr: 'calm' }]] }))), 'A card for what comes next']];
}
// next shift: how it went, and what they sent back
export function cardFollow(H) { const S = H.S, p = pc(), now = p.MEM ? p.MEM.shiftNo : 0, k = (S.rcards || []).find((x) => !x.told && now > x.sh && (!p.W || p.W.did === x.d)); if (!k) return false; const N = NEED[k.fam]; if (!N) { k.told = 1; return false; }
  k.told = 1; H.saveS(); H.PACE.beat(() => { p.late.radio('Dispatch', 'About ' + N[2] + ' on ' + k.at + ': they ' + N[3]); H.CASE.note('From ' + N[2] + ' you gave a card to: ' + N[4]); H.stat('cardBack'); setTimeout(() => H.award(12, 'a card you handed out came back as a tip'), 1200); }, { key: 'card' }); return true; }

// ------------------------------------------------------------------ item 119: go back and apologize
// A regular you let down (a promise to come back you didn't keep: talk2.js cools them to one heart) sees you on a later
// shift. Owning it brings part of the trust back, and they tell you why it mattered; an excuse or changing the subject
// leaves it where it is. Loop: drive the city -> the people you know remember. Reads talk2.js (S.beats.cool) and your
// ledger; feeds their trust and RP.
export function apology(H, n, sid, now) {
  const S = H.S, p = pc(), cool = ((S.beats || {}).cool || {})[n.id], SR = (S.sorry = S.sorry || {}); if (cool == null || SR[n.id] || now <= cool) return null;
  SR[n.id] = 'seen'; H.saveS(); const f = (S.npc || {})[n.id] || 0;
  return [[sid, 'Oh. It\'s you.', { expr: 'hurt' }], ['choice', sh([
    { t: 'Say you\'re sorry, and mean it', fx: () => { SR[n.id] = 'owned'; if (p.trustSet) p.trustSet(n.id, f + 1); H.stat('sorryOwned'); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(10, 'owned a broken promise'), { after: .9, pay: true, any: true }); H.saveS(); },
      reply: [[sid, '...Thank you for saying it. Most people pretend it never happened.', { expr: 'calm' }], [sid, 'I waited by the window that day. Small thing. It wasn\'t small to me.']] },
    { t: 'Explain that the job got busy', fx: () => { SR[n.id] = 'excuse'; H.stat('sorryExcuse'); H.saveS(); }, reply: [[sid, 'Sure. Everybody\'s busy.', { expr: 'calm' }]] },
    { t: 'Let it go, and talk about today', fx: () => { SR[n.id] = 'skip'; H.saveS(); }, reply: [[sid, 'Today. Okay. Today\'s fine, I guess.', { expr: 'calm' }]] }]), 'You said you\'d come back, and you didn\'t']];
}
