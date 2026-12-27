// Hooks inside the Gazette (journey rec 77): an "Around town" column, three items a week. Two are the city's small news
// (and what you changed in it: a deal's sign, a watch's motto, a new councilmember's office hours); one is a real
// hook hiding in plain print (a lost-cat ad with the same reward wording as two others, a free tax helper nobody hired,
// an outboard for cash at slip 22, drivers wanted with no license needed, a personal ad to a juror). Only reading the
// paper finds it: open the Gazette while it runs and you circle it; then, when you are in its district, the place in
// the ad waits for you inside, with someone who noticed the same thing, and four answers written for it. The answer
// comes the next shift (cliff.js atn_*). An ad nobody circled is replaced the next week by another.
// Loop: the city remembers (the paper) -> a lead you find yourself -> choose how to handle it -> the city remembers ->
// career (RP, district trust). Reads the Gazette (lives.js asks this module for the column), the save's finished
// arcs (S.elec, S.med, S.flags.porchModel); feeds district trust, RP, the hooks and the next paper. Lazy: truths.js loads
// it. One door at a time, quiet otherwise. Save key: S.atn = { cur: { i, wk, read, k, g, sh }, done: [] }.
import { SEATS } from './rooms.js';

const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const look = (l) => ({ kit: { shirt: l.shirt, pants: l.pants, hat: 'none', hatCol: '#f5d000', vest: null, vestText: '', tie: l.tie, plain: !!l.tie, patch: null }, hair: l.hair, skin: l.skin, glasses: !!l.glasses });
export const WEEK = 5;
// the hooks in print: d and at (where it leads), the ad as printed, who is there, the scene, four answers, the answer
export const ITEMS = [
  { d: 0, at: 'Spokes & Spares', head: 'LOST', ad: 'Gray tabby, Marmalade. $200 reward, no questions asked. Call or ask at Spokes & Spares.',
    who: { id: 'pickett', name: 'Mrs. Dolores Pickett', icon: '🐈', role: 'Put the ad in for Marmalade', look: L('f', '#9d174d', '#1f2937', '#d1d5db', '#f1c9a5', { glasses: true }) },
    set: [['pickett', 'You saw my ad? (she unfolds two more clippings) So did I. Same block, same month.'], ['pickett', '"No questions asked," all three. I didn\'t write that part. The man at the paper said everybody does.'], ['pickett', 'A boy called this morning. He has Marmalade. He wants the two hundred first.']],
    opts: [['Lay the three ads side by side, and compare.', 'good', [['pickett', '(she lines them up) Same phone number on the other two "found" calls. Oh. Oh, those little...']]],
      ['Ask who called about Marmalade, and from where.', 'good', [['pickett', 'A boy. He said the dog park. (she frowns) Marmalade has never been to a dog park in her life.']]],
      ['Tell her to raise the reward to get her back.', 'mixed', [['pickett', 'Raise it? (she puts the clippings away) Then the next cat costs three hundred.']]],
      ['Tell her lost cats mostly find their way home.', 'mixed', [['pickett', 'Mostly. (she looks at the clippings) Two of these didn\'t.']]]],
    q: 'Three lost cats, one block, one phone number. Who has been finding them?', a: ['Two brothers from Harbor View were "finding" cats they had let out of yards, for the reward. Marmalade came home in a laundry basket. The paper stopped printing "no questions asked."', 'The boy\'s call came from the pay phone at the Transit Center, twice. The sergeant had a talk with two brothers and their mother. Marmalade came home that night.', 'Mrs. Pickett paid three hundred. Marmalade came home. The next ad on the block offered four.', 'Marmalade came home on her own, thin and mad. The other two never did.'] },
  { d: 1, at: 'Eastside Community Center', head: 'FREE TAX HELP', ad: 'Saturdays at the Eastside Community Center. Bring your W-2 and your bank card. Ask for Mr. Pell.',
    who: { id: 'haines', name: 'Mrs. Gloria Haines', icon: '📅', role: 'Books the rooms at the Community Center', look: L('f', '#0f766e', '#1f2937', '#111827', '#6b4226') },
    set: [['haines', 'I book every room in this building. Mr. Pell paid cash for Saturdays.'], ['haines', 'He said he was with a free tax program. He isn\'t with any program I can find.'], ['haines', 'Three of my seniors went to him. Bank cards. Who asks for a bank card to do your taxes?']],
    opts: [['Ask her for the dates he used the room, in writing.', 'good', [['haines', '(she prints the booking sheet) Four Saturdays. Cash each time. Signed "R. Pell."']]],
      ['Ask which seniors he helped, and call one of them.', 'good', [['haines', 'Mr. Odell. (she dials, hands you the phone) He says his refund went to a card he never ordered.']]],
      ['Tell her to take the ad down, and let it go.', 'mixed', [['haines', 'And Mr. Odell\'s refund? (she doesn\'t move) It doesn\'t come back because I took a flyer down.']]],
      ['Tell her to wait until one of them complains.', 'mixed', [['haines', 'They won\'t. They\'re embarrassed. (she crosses her arms) That\'s what he\'s counting on.']]]],
    q: 'Mr. Pell has four Saturdays of bank cards and one more booked. Who is he?', a: ['The booking sheet and the dates went to the detectives. "R. Pell" was arrested at his fifth Saturday with eleven refund cards. Mrs. Haines asks for ID with cash now.', 'Mr. Odell\'s refund was traced to a prepaid card bought in Riverside. Mr. Pell didn\'t come back for his fifth Saturday. Two refunds were recovered.', 'The ad came down. Mr. Pell moved to the library\'s meeting room. Somebody else found him there a month later.', 'Nobody complained. Mr. Pell finished the season and left. Mrs. Haines still has the booking sheet.'] },
  { d: 2, at: 'Riverside Marina', head: 'FOR SALE', ad: 'Outboard motor, like new, 90 hp. Cash only. See it at slip 22, Riverside Marina, evenings.',
    who: { id: 'varnell', name: 'Lou Varnell', icon: '⚓', role: 'Dockhand, Riverside Marina', look: L('m', '#1e40af', '#3f3f46', '#78716c', '#c68e63') },
    set: [['varnell', 'Slip 22\'s been empty since March. Last week a man paid a month cash for it.'], ['varnell', 'Now there\'s a motor on the dock with a towel over it and an ad in the paper.'], ['varnell', 'Two boats up the river lost their outboards this month. I\'m not saying. I\'m just saying.']],
    opts: [['Ask Lou for the motor\'s serial plate, and run it.', 'good', [['varnell', '(he lifts the towel) Plate\'s there. Somebody tried to file it, and quit halfway. Lazy.']]],
      ['Ask who rents slip 22, and how long since.', 'good', [['varnell', 'A week. Name on the card is "J. Smith." (he snorts) The marina has six J. Smiths this year.']]],
      ['Offer to buy the motor, and see who shows up.', 'mixed', [['varnell', 'You? Buying? (he squints at the uniform) He\'ll see you coming from the bridge, officer.']]],
      ['Tell Lou the river is not really your beat.', 'mixed', [['varnell', 'It\'s somebody\'s. (he puts the towel back) The motor\'s still here tonight. Maybe not tomorrow.']]]],
    q: 'A motor under a towel at slip 22, and two boats up the river without one. Whose is it?', a: ['The serial came back to a bass boat stolen at Heron Point. The man came for his cash that evening and met two officers instead. Lou got a thank-you from both owners.', 'Slip 22\'s "J. Smith" paid with a card the second time. Marine patrol found three outboards in his garage. Lou put a camera on the gas dock.', 'The man saw you from the bridge, like Lou said. The motor was gone by morning. So was slip 22\'s renter.', 'The motor was gone by morning. A month later it turned up on a boat in the county, with its plate filed off.'] },
  { d: 3, at: 'Big Rig Truck Stop', head: 'DRIVERS WANTED', ad: 'Cash daily. No CDL needed. Short hauls, nights. Ask at the counter, Big Rig Truck Stop.',
    who: { id: 'voight', name: 'Darlene Voight', icon: '☕', role: 'Night counter, Big Rig Truck Stop', look: L('f', '#b45309', '#1f2937', '#a16207', '#f1c9a5') },
    set: [['voight', 'That ad sends kids to my counter at midnight asking for "the hauling job." A man in a box truck picks them up out back.'], ['voight', 'They come back at four smelling like a scrapyard.'], ['voight', 'One of them is my nephew. He\'s nineteen. No license for a truck like that. What do I do?']],
    opts: [['Ask her what the box truck looks like, and when.', 'good', [['voight', 'White. No markings. A dent on the back door like somebody backed into a pole. Midnight, every night but Sunday.']]],
      ['Take the number, and give it to your sergeant.', 'good', [['voight', '(she slides the clipping over) Take it. Just keep my nephew\'s name out of it, if you can.']]],
      ['Call the number yourself, and play a driver.', 'mixed', [['voight', 'With that haircut? (she almost laughs) They\'ll hang up before you say hello.']]],
      ['Tell her a hiring ad isn\'t a crime, not by itself.', 'mixed', [['voight', 'The ad isn\'t. (she wipes the counter, hard) What they\'re hauling at three in the morning might be.']]]],
    q: 'A white box truck with a dented door, every night but Sunday. What is it hauling?', a: ['Rail police stopped the white box truck at the North Spur crossing at two a.m. with a ton of stripped copper. Darlene\'s nephew was driving and talked. The man who hired him didn\'t.', 'The number went to the sergeant, and the sergeant to rail police. The truck was stopped a week later. Darlene\'s nephew wasn\'t in it that night.', 'The number was disconnected the next day. The ad ran in another paper.', 'The ad ran for a month. Darlene\'s nephew was in the truck when it was stopped. He\'s on probation now.'] },
  { d: 4, at: 'Courthouse Newsstand', head: 'PERSONAL', ad: 'To the juror in the green coat, third row: we should talk before Thursday. Same bench. -R.',
    who: { id: 'berrigan', name: 'Sal Berrigan', icon: '📰', role: 'Runs the Courthouse Newsstand', look: L('m', '#57534e', '#3f3f46', '#e5e7eb', '#e0b48f', { glasses: true }) },
    set: [['berrigan', 'I take the personals for the paper. Twenty years of "missed connections." That one\'s not a love note. Third row is the jury box.'], ['berrigan', 'Fellow paid cash, said he\'d be on the bench by the fountain Thursday morning.']],
    opts: [['Ask Sal who placed it, and how they paid.', 'good', [['berrigan', 'Cash. Tall, gray suit, a court ID on a lanyard he put in his pocket when he saw me look.']]],
      ['Bring the ad to the Clerk of Court today.', 'good', [['berrigan', '(he cuts the ad out for you) The clerk. Good. They\'ll know which trial has a green coat in it.']]],
      ['Ask Sal to call you if R. comes back.', 'mixed', [['berrigan', 'Thursday\'s two days off. (he shrugs) I\'ll call. Hope that\'s soon enough.']]],
      ['Tell Sal it\'s probably a love note.', 'mixed', [['berrigan', 'I\'ve read these since before you were born. (he folds the paper) This one\'s not.']]]],
    q: '"Before Thursday. Same bench." Which juror wears a green coat, and who is R.?', a: ['Sal described the lanyard. A bailiff named Roy Ashcroft was walked out of the courthouse on Wednesday. The juror in the green coat was thanked and kept her seat.', 'The Clerk of Court found the green coat in the Hammond trial. The judge spoke to the jury Thursday morning. Nobody sat on the bench by the fountain.', 'Sal called Thursday at nine. The bench was empty by the time you got there. The Hammond jury was sequestered that afternoon.', 'Thursday came and went. The Hammond verdict was appealed on a juror\'s note a month later.'] }];
// the city's small news (two a week), and what you changed in it
const NEWS = [['LIBRARY', 'The Central Library\'s book sale is Saturday. Hardcovers a dollar, and the cookbooks go first.'], ['LAUNDROMAT', 'Spin City Laundromat: the change machine is fixed. The owner asks that you stop kicking it anyway.'],
  ['CHURCH', 'Old Stone Church\'s bell is being cleaned. It will ring off-key until Friday, the sexton says.'], ['MARINA', 'The Riverside Marina\'s fish fry moves to the gas dock this week. Bring your own hot sauce.'],
  ['SCHOOLS', 'Eastside Middle School\'s band plays the Plaza Friday at six. They have been practicing all month.'], ['MILL ROW', 'The noon whistle on Millworker Row will sound at 12:05 Tuesday for the repair crew.'],
  ['COURTS', 'Gavel Green\'s fountain is back on. The ducks have been notified.'], ['TRANSIT', 'The 11:40 night bus adds a Sunday run starting next month.']];
const shiftNow = (S) => ((S.stat || {}).shifts || 0);
export function column(S) { const wk = Math.floor(shiftNow(S) / WEEK), out = [], e = (S.ever || {}).place || {};
  if (S.flags && S.flags.porchModel) out.push(['MAPLE COURT', 'The Porch Watch meets Tuesdays at Ruth\'s. New sign on the corner: "We call. We don\'t chase."']);
  if (S.elec && S.elec.won) out.push(['COUNCIL', (S.elec.won === 'beckett' ? 'Councilwoman Beckett' : 'Councilman Albright') + ' holds District 2 office hours at the Community Center, Mondays at five.']);
  if (Object.keys(e).some((k) => e[k] && e[k].why === 'An agreement over coffee')) out.push(['AGREEMENTS', 'A deal made over coffee is still holding, and somebody put it on a sign. The Gazette checked.']);
  for (let i = 0; out.length < 2; i++) out.push(NEWS[(wk * 2 + i) % NEWS.length]); return out.slice(0, 2); }
export function installAround(H) {
  const S = H.S, now = () => shiftNow(S), wk = () => Math.floor(now() / WEEK), R = () => (S.atn = S.atn || { done: [] });
  const sp = (w) => (H.sayAs ? H.sayAs(w.id, Object.assign({}, w, { look: look(w.look) })) : w.id), sub = (I, L0) => L0.map((l) => [l[0] === I.who.id ? sp(I.who) : l[0], l[1]]);
  // this week's ad: the one you circled until it is done, else the next one nobody has followed
  const cur = () => { const r = R(); if (r.cur && (r.cur.read != null ? r.cur.k == null : r.cur.wk === wk())) return r.cur; const left = ITEMS.map((x, i) => i).filter((i) => r.done.indexOf(i) < 0); if (!left.length) { r.cur = null; return null; } r.cur = { i: left[wk() % left.length], wk: wk() }; return r.cur; };
  const pending = () => { const c = R().cur; return c && c.read != null && c.k == null ? c : null; };
  const esc0 = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  // lives.js asks for the column when the paper opens; reading it circles the ad
  globalThis.__pcAround = (esc) => { const e = esc || esc0, c = cur(), items = column(S).map((x) => [x[0], x[1], 0]); if (c && c.k == null) items.splice(1, 0, [ITEMS[c.i].head, ITEMS[c.i].ad, 1]);
    if (c && c.k == null && c.read == null) { c.read = now(); if (H.stat) H.stat('aroundRead'); if (H.beat) H.beat(() => H.jot('📰 You circled an ad in the Gazette: ' + ITEMS[c.i].head.toLowerCase() + ', ' + ITEMS[c.i].at + '.'), { after: 2, key: 'atnr' }); if (H.saveS) H.saveS(); }
    return '<div class="gzBlot gzAround"><b>AROUND TOWN</b>' + items.map((x) => '<span' + (x[2] ? ' class="gzCirc"' : '') + '><em>' + e(x[0]) + '</em> ' + e(x[1]) + '</span>').join('') + '</div>'; };
  if (typeof document !== 'undefined' && !document.getElementById('atnCss')) { const st = document.createElement('style'); st.id = 'atnCss'; st.textContent = '.gzAround span{display:block;width:100%}.gzAround .gzCirc{outline:2px solid #b91c1c;outline-offset:2px;border-radius:40%/60%}'; document.head.appendChild(st); }
  function scene(at, place) { const c = pending(); if (!c) return; const I = ITEMS[c.i]; let k = null;
    const lines = [['narr', 'The ad from the Gazette is folded in your pocket. ' + I.who.name + ' has the same page on the counter.']].concat(sub(I, I.set)).concat([['choice', I.opts.map((o, j) => ({ t: o[0], keepT: 1, fx: () => { k = j; }, reply: sub(I, o[2]) })), 'Around town', { noIdle: 1, noQuiet: 1 }]]);
    H.dialogue(lines, () => { if (k != null && pending() === c) finish(k); }, { kicker: 'AROUND TOWN · ' + I.head, focus: at, ts: { kind: 'talk', place, mood: 'tense', cast: {} } }); }
  function finish(k) { const c = pending(), I = ITEMS[c.i], g = I.opts[k][1], r = R(); Object.assign(c, { k, g, sh: now() }); r.done.push(c.i); r.sh = now();
    if (g === 'good') { S.trust = S.trust || {}; S.trust[I.d] = Math.min(100, (S.trust[I.d] == null ? 50 : S.trust[I.d]) + 2); }
    if (H.award) H.award(g === 'good' ? 25 : 10, g === 'good' ? 'a lead from the paper' : 'the paper'); if (H.stat) H.stat('aroundDone'); if (H.buzz) H.buzz(g === 'good' ? 'ok' : 'touch');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('atn_' + c.i, { k, g }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'atnq' });
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((x) => x.id === 'atn').forEach((x) => C.drop(x)); if (H.saveS) H.saveS(); }
  SEATS.push((I0, lot) => { const c = pending(), W = H.W && H.W(); if (!c || !W || !lot || W.did !== ITEMS[c.i].d || lot.name !== ITEMS[c.i].at) return null; const w = ITEMS[c.i].who;
    return [{ id: 'atn_' + w.id, name: w.name, icon: w.icon, look: w.look, at: [[6, 5], [7, 5], [6, 6]], act() { scene([this.x, this.y], lot.name); } }]; });
  function tick() { const W = H.W && H.W(), n = now(), r = R(); let ch = false;
    { const c = r.cur; if (c && c.k != null && !c.p && n > c.sh) { c.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('atn:' + c.i) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 10, key: 'atna' }); }); } }
    const c = pending(), C = H.cues && H.cues(); if (c && n - c.read > WEEK * 2) { c.k = -1; c.g = 'gone'; c.p = 1; ch = true; if (C && C.drop) C.list.filter((x) => x.id === 'atn').forEach((x) => C.drop(x)); } /* an ad stays circled two weeks */
    if (c && c.k == null && W && W.did === ITEMS[c.i].d && !W.inside && C && !C.list.some((x) => x.id === 'atn') && !C.list.some((x) => /^(pw_|pwn$|cst_|ovh$|cc_|ev_|elec$|med$|crt_|pch|pl_|sher$|j12$)/.test(String(x.id)))) { const l = (W.lots || []).find((x) => x.door && x.name === ITEMS[c.i].at), G = globalThis.__pc;
      if (l) { ch = true; C.add({ id: 'atn', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: '📰', label: 'The ad from the Gazette: ' + ITEMS[c.i].head.toLowerCase() + ', inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, cur, pending, state: R };
}
