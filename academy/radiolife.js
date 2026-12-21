import { RADIO_SCENES } from './heart.js';
import { CHATTER } from './epicdata.js';
// The radio between calls on the shared state (alive list #381-#405; owner, 2026-12-20: every interaction tracks what's
// happening). Other units' small conversations used to be drawn at random: "I've got that loose dog from earlier" with
// no loose dog, "it's three in the morning" at nine at night, "thanks, Velvet" in a district Velvet doesn't work, a
// moment of silence "at noon" at any hour, and {place} filled with a different place on every line of one scene.
// Here every scene is checked against the moment before it airs: the hour and the weather, what the radio has already
// said this shift (a follow-up needs its setup), whose channel it is (the district's own dispatcher and sergeant), and
// one place for the whole scene. And the radio follows up on your own calls: a while after you clear one, dispatch
// passes on how it came out (the lost boy's family called back; the man from the ditch has a hip that will heal; the
// couple from Saturday are fighting again), in the district dispatcher's own voice. Setups get payoffs, and choices
// come back.
// Loop: drive the city -> take a call -> the city remembers. Reads the clock, the weather, the district cast, the
// calls you've cleared (S.doneCalls, written by callplay.js); feeds the radio (epic.js chatter) and the dialogue test.
// Cheap: a filter over ~70 scenes once a minute or two.
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
// what each old scene needs from the moment, keyed by a phrase in any of its lines
const GATE = [[/three in the morning/, { h: [2, 4.5] }], [/moment of silence at noon/, { h: [11.75, 12.4] }], [/road work on/, { h: [7, 14.5] }], [/moon's out over the river/, { night: 1, clear: 1 }],
  [/out in the garden/, { day: 1 }], [/roses finally bloomed/, { day: 1 }], [/goose is blocking/, { h: [7, 16] }], [/day-old donuts/, { h: [6, 12] }], [/owl sitting/, { night: 1 }], [/Taking my lunch/, { h: [11, 14.5] }],
  [/I've got that loose dog from earlier/, { needs: 'dog' }], [/there's a loose dog/, { sets: 'dog' }], [/Following up on that theft/, { about: /shoplift|theft/ }], [/the man from the bus shelter yesterday/, { about: /intox|medical|vandal/, past: 1 }],
  [/that lady you helped on Tuesday/, { never: 1 }], [/Lost kid at \{place\} is back with his family/, { never: 1 }], [/peer support line/, { about: /domestic|barricade|active|shots|medical|elder/, bad: 1 }],
  [/death notification/, { night: 1 }], [/Marine 1/, { calm: 1 }], [/I'm off shift\. Fourteen calls/, { late: 1 }], [/briefing at shift change/, { early: 1 }], [/catching up on reports/, { night: 1 }],
  [/police car up close/, { h: [9, 19] }], [/want to know if they can sit in my car/, { h: [9, 19] }], [/directing traffic in a bathrobe/, { h: [6, 10] }], [/Bosco found the missing backpack/, { day: 1 }], [/It's really quiet tonight/, { night: 1 }],
  [/Drink some water, stretch your legs/, { h: [2, 4.5] }], [/it's 1-Charlie-7's birthday/, { once: 1 }]];
const gateOf = (l0) => { const g = GATE.find(([re]) => re.test(l0)); return g ? g[1] : {}; };
// how the radio follows up on your own calls: by scene and truth, how it came out; {where} is the call's address
const AFTER = {
  lostkid: { good: ['The family from {where} called back. The little one wants to know if the officer likes dinosaurs.', 'That parent from {where} called to say thank you. They\'re still holding hands.'] },
  elder: { good: ['The family from {where} called. He\'s home, fed, and asking for the officer who walked with him.', 'Memory care program called the family from {where}. They start Monday.'], bad: ['Hospital says the man from {where} is cold and sore, but stable. He\'ll want watching.'] },
  found: { good: ['The owner of the wallet from {where} paid her rent on time. She left a pie at the front desk for the finder.', 'The guard came in with his ID and his receipt for the pistol. Got it back the right way.', 'The school called. The boy with the inhaler made it through gym.'] },
  shoplift: { good: ['Detective on the strip says your linked reports matched a fourth store. They have a name.', 'The clerk from {where} told the manager the truth. Still has the job, for now.'] },
  domestic: { good: ['The advocate called about {where}. She went to the shelter meeting this morning.', 'The couple from {where} called to say he\'s at his brother\'s. Quiet over there tonight.'], bad: ['Another call from {where}. Same couple. Another unit is on the way.'] },
  trespass: { good: ['Family shelter says the mom and the boy from {where} are still there. He asked for a police sticker.', 'The manager at {where} says Saturday went fine. Crib and all.'], bad: ['Rescue picked up a woman and a little boy near {where}. Cold, but okay.'] },
  medical: { good: ['Hospital says the man from {where} has a hip that will heal. His son is visiting.', 'The woman from the bus stop called. Her neurologist wants your timing in writing.'] },
  intox: { good: ['Rescue says the patient from {where} is stable. They asked who carried the naloxone.', 'The man from {where} called to say his sugar\'s fine. He carries juice now.'], bad: ['Another unit is at {where}. Same man, back at the car.'] },
  animal: { good: ['The family from {where} fixed the fence. They sent a picture of the dog.', 'Wildlife rescue moved the raccoons from {where}. Mother and four babies.'] },
  abandoned: { good: ['The print off that mirror from {where} came back. They have a name for the car thief.', 'The owner of the car at {where} is home from the hospital. His daughter moved it Saturday.'] },
  hitrun: { good: ['The mom from {where} called. Her son wrote the other driver an apology. By hand.', 'The delivery company paid the claim from {where}. Fast, for once.'] },
  vandal: { good: ['The warrant on the ex from {where} got signed this afternoon.', 'The wall at {where} is painted over. The nephew did it himself.'] },
  fraud: { good: ['The bank froze the rest of the cards from {where}. Four hundred is coming back.', 'The lady from {where} called her grandson. They talk every Sunday now.'] },
  juvenile: { good: ['The investigator says the boy from {where} is at his grandma\'s for now. Pancakes.', 'The church lot on Fifth has five skateboards in it tonight. No calls.'] },
  party: { good: ['The cousin came for his pistol sober, with ID. Asked where to buy a lockbox.', 'Quiet at {where} since midnight. The neighbor called to say so.'], bad: ['Second call from {where}. Louder this time.'] },
  alarm: { good: ['The serial from {where} is in the system. A pawn shop flagged it this morning.', 'The owner from {where} says the balloons are tied down. And thank you.'] },
  neighbors: { good: ['The neighbors from {where} called mediation. Both of them. Same day.', 'The building at {where} painted an accessible spot by the ramp.'] },
  suspect: { good: ['The detective on the car break-ins says the two from {where} are good for three of them.', 'The church lot on Fourth says the nurse is parking there now.'] }
};
// each dispatcher says it in their own way (STYLE.md: Velvet's pet names, Winnie numbers things, Nadia full sentences,
// Margo flat and dry, Lourdes "for the record")
const VOICE = { velvet: [(t) => t + ' Thought you\'d want to know, sugar.', (t) => 'Hon, ' + t.charAt(0).toLowerCase() + t.slice(1), (t) => t], disp_drummond: [(t) => 'One thing. ' + t, (t) => t + ' That\'s one for the good column.'],
  disp_coleman: [(t) => t + ' I thought you would want to know.', (t) => t], disp_sloane: [(t) => t + ' Try not to smile about it.', (t) => t], disp_benavides: [(t) => 'For the record, ' + t.charAt(0).toLowerCase() + t.slice(1), (t) => t] };
export function installRadioLife(H) {
  const S = H.S, R = () => { const r = (S.radio = S.radio && typeof S.radio === 'object' ? S.radio : { sh: -1, set: {}, used: {} }); const sh = H.shiftNo ? H.shiftNo() : 0; if (r.sh !== sh) { r.sh = sh; r.set = {}; r.used = {}; } return r; };
  // the old scenes and the single lines, as scenes; a single line's answer rides with it, as before
  const SC = RADIO_SCENES.map((s, i) => ({ key: 'r' + i, l: s.l, g: Object.assign(gateOf(s.l.map((x) => x[1]).join(' ')), s.when ? { [s.when]: 1 } : {}) }));
  for (let k = 0; k < CHATTER.length; k++) { const l = [CHATTER[k]]; if (CHATTER[k + 1] && (/^(Copy|Code 4|I'll|Return|Comes back)/.test(CHATTER[k + 1][1]) || CHATTER[k + 1][0] === 'Engine 3')) { l.push(CHATTER[k + 1]); k++; } SC.push({ key: 'c' + k, l, g: gateOf(l.map((x) => x[1]).join(' ')) }); }
  function fits(g) { const h = H.hour(), w = H.wx() || {}, r = R(), m = H.shiftMin ? H.shiftMin() : 300, night = h >= 20 || h < 6;
    if (g.never) return false; if (g.h && !(h >= g.h[0] && h < g.h[1])) return false; if (g.day && night) return false; if (g.night && !night) return false; if (g.clear && (w.rain || w.storm || w.fog)) return false; if (g.calm && w.storm) return false;
    if (g.needs && !r.set[g.needs]) return false; if (g.early && m > 90) return false; if (g.late && m < 600) return false; if (g.once && S.radioOnce && S.radioOnce[g.once]) return false;
    if (g.about) { const c = mine(g.about, g.bad); if (!c) return false; } return true; }
  // your own cleared calls this session: the newest that matches
  const mine = (re, bad) => (S.doneCalls || []).slice().reverse().find((c) => re.test(c.sc) && (!bad || !c.good));
  // a follow-up on one of your calls: at least four minutes after it cleared, once
  function payoff() { const now = Date.now(); const c = (S.doneCalls || []).find((x) => !x.paid && now - x.at > 240000 && now - x.at < 3 * 3600000 && AFTER[x.sc] && AFTER[x.sc][x.good ? 'good' : 'bad']); if (!c) return null; c.paid = 1;
    const pool = AFTER[c.sc][c.good ? 'good' : 'bad'], D = H.disp(), v = VOICE[D.d.id] || [(t) => t]; const t = rnd(pool).replace(/\{where\}/g, c.where || 'that address'); return [[D.label, rnd(v)(t)]]; }
  // the next scene to air, filled in for this district and this moment, or null (the radio stays quiet)
  function scene() { const r = R(); if (Math.random() < .45) { const p = payoff(); if (p) return p; }
    const pool = SC.filter((s) => !r.used[s.key] && fits(s.g)); if (!pool.length) return null; const s = rnd(pool); r.used[s.key] = 1; if (s.g.sets) r.set[s.g.sets] = 1; if (s.g.once) (S.radioOnce = S.radioOnce || {})[s.g.once] = 1;
    const D = H.disp(), sgt = H.sgt ? H.sgt() : 'Castillo', lots = H.places ? H.places() : [], place = lots.length ? rnd(lots) : 'Main St', street = rnd(['Main St', 'Bay St', 'Oak Ave', 'Pine St', 'Harbor Rd']), about = s.g.about ? mine(s.g.about, s.g.bad) : null;
    return s.l.map(([who, msg]) => [who === 'Dispatch' ? D.label : who === 'Sgt. Okonkwo' ? 'Sgt. ' + sgt : who, String(msg).replace(/\{place\}/g, about && about.where ? about.where : place).replace(/\{street\}/g, street).replace(/\bVelvet\b/g, D.d.short)]); }
  return { scene, payoff, fits, SC, AFTER };
}
