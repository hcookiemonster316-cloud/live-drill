// A sheet for everyone you can talk to (alive list #131, #135; owner, 2026-12-20: every conversation runs on one
// shared state). The story cast has its want, fear and secret in castbook.js and districts.js; the regulars and the
// generated people had only a voice and a temper, so one person's lines came from three pools and could give them a
// cat and a dog in two sentences. Here each person gets a sheet, seeded by their id (the same every visit, nothing to
// save): what they want, what they're afraid of, what they hide and the lie they tell about it, and the small facts
// lines must agree with (a pet or none, who's at home, how long they've been here).
// Their lines read it: the first time you talk, a stranger tells you the lie; once they trust you (three visits), the
// secret comes out, once; in between, what they want shows on a day it fits. And the conversation state (talkstate.js)
// gets the sheet as the person's cast entry, so any generated line that names the wrong pet or family is unfit.
// Loop: drive the city -> talk to the people who live there -> they remember. Reads the person (role kind from
// talkfit.js, friendship), feeds the conversation state and npcTalk. Cheap: one seeded roll per person per session.
import { kindOf } from './talkfit.js';
const seed = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; };
// one bundle per row: the want, the fear, the secret and the lie belong together, so they never contradict
const B = {
  shop: [
    { want: 'to keep the shop open through the winter', fear: 'the rent going up again', wantL: ['Slow day. Slow week. I\'m hoping the holidays pick up or I don\'t know.', 'Rent\'s due the first. I count every sale this time of year.'], lie: ['Business is great. Never better.', 'Oh, we\'re doing fine. Busy, busy.'], hides: ['Can I tell you something? I\'m two months behind. Nobody knows. Not even my family.', 'Between us, I almost closed in October. I put my savings in to keep the lights on.'] },
    { want: 'a quiet night with no break-ins', fear: 'the kid who\'s been casing the back door', wantL: ['I just want one week without somebody rattling the back door.', 'I sleep better when you guys drive by. Honest.'], lie: ['Nothing ever happens around here. Quiet block.', 'No trouble here. Never any trouble.'], hides: ['I didn\'t report it, but somebody tried the back door twice last month. I didn\'t want to look like an easy target.', 'There\'s a kid who\'s been watching the register. I never called it in. I kept telling myself I was imagining it.'] },
    { want: 'to hand the place to their daughter someday', fear: 'that she doesn\'t want it', wantL: ['My daughter\'s learning the register. Someday this is hers.', 'Twelve more years and I hand her the keys. That\'s the plan.'], lie: ['She loves this place. Can\'t wait to take it over.', 'She\'s all in. She\'s a natural.'], hides: ['My daughter got into a school out of state. She doesn\'t want the shop. I haven\'t told her I know.', 'Truth is she hates it here. I keep the plan going anyway. What else do I do?'] },
    { want: 'the new place down the street to fail', fear: 'losing the regulars', wantL: ['You see the new place down the street? Shiny. Give it a year.', 'My regulars still come here. Most of them.'], lie: ['That new place? Doesn\'t bother me at all.', 'Competition\'s good. I don\'t mind it.'], hides: ['I went to the new place. Twice. It\'s good. That\'s what scares me.', 'Okay, the new place is killing me. Thirty percent down since they opened.'] }],
  home: [
    { want: 'their son to call more', fear: 'being alone in the house', wantL: ['My son calls on Sundays. Some Sundays.', 'Quiet house. You get used to it. Mostly.'], lie: ['Oh, my son calls all the time. Every day.', 'I\'m never lonely. Busy, busy.'], hides: ['My son hasn\'t called since August. I tell the neighbors he does.', 'Truth is you\'re the first person I\'ve talked to today. Don\'t tell anybody that.'] },
    { want: 'the speeders off their street', fear: 'a kid getting hit', wantL: ['They come down this street like it\'s a highway. Every morning.', 'Somebody\'s going to get hurt on this street. Mark my words.'], lie: ['I\'ve never called in a complaint in my life.', 'I don\'t like to make trouble. Never called you people once.'], hides: ['I\'ve called about the speeders nine times. I\'m the reason the sign went up. I don\'t want them knowing it was me.', 'Okay. I call. A lot. Somebody has to.'] },
    { want: 'to stay in the house they\'ve owned for thirty years', fear: 'the property taxes', wantL: ['Thirty years in this house. I\'m not going anywhere.', 'Every brick in this porch, I know.'], lie: ['Taxes? No problem. Paid off. All of it.', 'We\'re fine. House is paid off.'], hides: ['There\'s a letter from the county on my kitchen table. I haven\'t opened it. I know what it says.', 'I might have to sell. I haven\'t said that out loud to anybody.'] },
    { want: 'the neighbor\'s dog to stop barking', fear: 'a fight with the neighbor', wantL: ['That dog next door starts at five. Five in the morning.', 'You ever try to sleep through a dog that barks at leaves?'], lie: ['Me and the neighbor? We get along great.', 'No trouble with the neighbors. None.'], hides: ['I left a note on their door. Not a nice note. They know it was me.', 'We haven\'t spoken in a year. Over a fence. A fence.'] }],
  work: [
    { want: 'a promotion that keeps getting promised', fear: 'getting laid off first', wantL: ['They keep saying next quarter. It\'s been six quarters.', 'I\'m up for a promotion. Supposedly.'], lie: ['Job\'s great. Love it. Secure as anything.', 'Work\'s good. Really good.'], hides: ['There\'s a layoff list. I saw it on a printer. I don\'t know if I\'m on it.', 'I\'ve been applying other places. Don\'t tell anybody I said that.'] },
    { want: 'to get through the shift without a bad customer', fear: 'the manager', wantL: ['Four more hours. Just four more hours.', 'Long shift. They\'re all long shifts.'], lie: ['My manager? Great guy. No complaints.', 'Best boss I ever had.'], hides: ['My manager takes from the tip jar. Everybody knows. Nobody says.', 'I\'d quit tomorrow if I could. I can\'t.'] },
    { want: 'to finish night classes', fear: 'failing a class and losing the money', wantL: ['Night classes after this. I\'ll sleep in May.', 'I\'ve got an exam Thursday. On top of this.'], lie: ['School\'s easy. I\'ve got it handled.', 'Classes? Breeze.'], hides: ['I failed the last exam. I didn\'t tell my mom. She\'s paying for it.', 'I\'m one more bad grade from losing the scholarship.'] }],
  officer: [
    { want: 'their pension in four years', fear: 'one bad call ruining it', wantL: ['Four years to the pension. I count them.', 'I just want to go home every night. That\'s the whole plan.'], lie: ['Retirement? Never. They\'ll carry me out.', 'I\'ll work till I drop.'], hides: ['I\'ve got my papers filled out in a drawer. Haven\'t turned them in.', 'Some nights I sit in the car out back before I go in. Ten minutes. Just sitting.'] },
    { want: 'a spot in a specialty unit', fear: 'getting passed over again', wantL: ['Tryouts are next month. Third time\'s the charm.', 'I put in for the unit again.'], lie: ['I don\'t care about the unit. Patrol\'s where it\'s at.', 'Unit? Nah. Not for me.'], hides: ['I\'ve been passed over twice. I took it personal. Still do.', 'I train every morning for that tryout. Don\'t tell the squad.'] }]
};
const PETS = ['a dog', 'a cat', 'no pets', 'no pets', 'a parrot', 'two cats', 'an old dog'], FAM = ['a husband', 'a wife', 'two kids', 'a grown son', 'nobody at home', 'a sister upstairs', 'three grandkids'];
// words a line uses that have to agree with the sheet: [regex, the sheet's value must match]
const PETW = [[/\b(my|a|the) (cat|kitty)\b|\bcats?\b(?= at home)/i, (p) => /cat/.test(p)], [/\b(my|a|the) (dog|pup)\b|\bdog at home\b/i, (p) => /dog/.test(p)], [/\bparrot\b/i, (p) => /parrot/.test(p)]];
const FAMW = [[/\bmy (husband)\b/i, (f) => /husband/.test(f)], [/\bmy (wife)\b/i, (f) => /wife/.test(f)], [/\bmy (kids|grandkids|grandson|granddaughter)\b/i, (f) => /kids|grand/.test(f)]];
const CACHE = new Map();
export function sheetOf(n) {
  if (!n || !n.id) return null; if (CACHE.has(n.id)) return CACHE.get(n.id);
  const r = seed('sheet|' + n.id), kind = kindOf(n), rows = B[kind] || B.work, b = rows[Math.floor(r() * rows.length)];
  const sh = { id: n.id, kind, want: b.want, fear: b.fear, hides: b.hides[0], lie: b.lie[0], b, pet: n.pet || PETS[Math.floor(r() * PETS.length)], family: n.family || FAM[Math.floor(r() * FAM.length)], years: 2 + Math.floor(r() * 30) };
  CACHE.set(n.id, sh); return sh;
}
// does a line agree with the sheet? (a cat person never mentions "my dog")
export function agrees(t, sh) { if (!t || !sh) return true; for (const [re, ok] of PETW) if (re.test(t) && !ok(sh.pet)) return false; for (const [re, ok] of FAMW) if (re.test(t) && !ok(sh.family)) return false; return true; }
// today's feeling (alive #131): rolled once per person per shift from their sheet, so the same person is tired all
// conversation and hopeful the next day; the fear makes worry likelier, the want makes a good day likelier. Lines say
// it the way people do, sideways, in their own kind of life (shop, home, work, officer), and never name the hour.
const TODAY = {
  shop: { tired: ['I opened and I\'m closing. Don\'t ask me anything hard.', 'Two hours of sleep. The coffee\'s doing all the work.', 'My feet hurt. That\'s my whole update.'], worried: ['Slow. Slow is the worst word in retail.', 'I keep counting the drawer like it\'ll change.', 'Supplier called. Prices again. Always prices.'], good: ['Good day so far. Sold the thing that\'s been sitting there since spring.', 'Somebody paid for the next guy\'s coffee. Made my day, honestly.', 'Regulars came in. All of them. Felt like old times.'], rushed: ['Can\'t stop long. Delivery\'s due any second.', 'Talk fast. I\'ve got a line in a minute.', 'Two minutes. Then I\'ve got to restock.'] },
  home: { tired: ['Up half the night. The house makes noises.', 'Didn\'t sleep. You ever have one of those?', 'I\'m moving slow today. Be patient with me.'], worried: ['Got a letter today. Haven\'t opened it.', 'Phone\'s been quiet. Too quiet.', 'Something\'s on my mind. Don\'t mind me.'], good: ['Good day. The sun came in the kitchen just right.', 'My neighbor brought soup. Out of nowhere. Soup.', 'Feeling pretty good, actually. Don\'t jinx it.'], rushed: ['Can\'t stay out long. I\'ve got something on the stove.', 'Quick, I\'m expecting a call.', 'Walking and talking. I\'ve got an appointment.'] },
  work: { tired: ['Double shift. I\'m running on fumes.', 'I could sleep standing up. I might be.', 'Long week. It\'s only the middle of it.'], worried: ['Rumors at work. Nobody says anything straight.', 'My boss wants to see me later. No idea why.', 'Money\'s tight. That\'s all. It\'s fine.'], good: ['Got a compliment from the boss. First one this year.', 'Payday. I\'m allowed to smile.', 'Easy shift so far. I\'m not saying that too loud.'], rushed: ['Break\'s almost over. Quick.', 'I\'m late. I\'m always late. Bye.', 'Can\'t talk long, they\'re short-staffed.'] },
  officer: { tired: ['Long tour. My radio\'s heavier than it was this morning.', 'I\'m on my third coffee and it\'s not helping.', 'Paperwork ate my afternoon.'], worried: ['Had a call earlier I keep replaying.', 'Something about today sits wrong. Can\'t say what.', 'Waiting on a decision from upstairs.'], good: ['Good tour so far. Everybody went home.', 'Somebody waved at me with all five fingers today.', 'Quiet radio. I\'ll take it.'], rushed: ['Can\'t stop, I\'m covering two sectors.', 'Back in service in a minute. Make it quick.', 'They\'re holding a call for me.'] } };
export function todayOf(n, sh) { const s0 = sheetOf(n); if (!s0) return null; const r = seed('today|' + n.id + '|' + (sh || 0)), x = r(); const k = x < .22 ? 'tired' : x < (/rent|laid off|taxes|money|fail|lonely|alone|pension|passed over/.test(s0.fear) ? .55 : .4) ? 'worried' : x < .72 ? 'good' : 'rushed'; return { k, lines: (TODAY[s0.kind] || TODAY.work)[k] }; }
export function installSheets(H) {
  const S = H.S, TS = H.TS;
  // the line their sheet gives them today, or null: the lie to a stranger, the secret once they trust you, the want on a day it fits
  function line(n, f, first) {
    const sh = sheetOf(n); if (!sh || !first) return null; const said = (S.shSaid = S.shSaid || {}), k = n.id;
    if (f >= 3 && !said[k + ':hides']) { said[k + ':hides'] = 1; return { t: TS.pick('sh:h:' + k, sh.b.hides), kind: 'hides', ks: { learn: 'hides:' + k } }; }
    if (f === 0 && !said[k + ':lie'] && Math.random() < .5) { said[k + ':lie'] = 1; return { t: TS.pick('sh:l:' + k, sh.b.lie), kind: 'lie', ks: { learn: 'lie:' + k } }; }
    if (f >= 1 && Math.random() < .35) { const td = todayOf(n, H.shiftNo ? H.shiftNo() : 0); if (td && !said[k + ':t:' + td.k + (H.shiftNo ? H.shiftNo() : 0)]) { said[k + ':t:' + td.k + (H.shiftNo ? H.shiftNo() : 0)] = 1; return { t: TS.pick('sh:t:' + td.k, td.lines), kind: 'today', feel: td.k }; } } /* how today is going for them, once a shift (alive #131) */
    if (Math.random() < .3) return { t: TS.pick('sh:w:' + k, sh.b.wantL), kind: 'want' };
    return null;
  }
  // the conversation state's cast entry for this person (talkstate.js reads it to keep lines in agreement)
  const cast = (n, id) => { const sh = sheetOf(n), td = sh && todayOf(n, H.shiftNo ? H.shiftNo() : 0); return sh ? { [id || n.id]: Object.assign({ name: n.name, today: td ? td.k : null }, sh) } : {}; };
  return { line, cast, sheetOf, agrees, today: (n) => todayOf(n, H.shiftNo ? H.shiftNo() : 0) };
}
