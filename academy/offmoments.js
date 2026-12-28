// Off duty, the badge stays in your pocket (owner's call: off-duty loop, conduct still applies). While you're off duty
// and on foot, life happens around you: a shoplifter, a free meal, a crash, a friend who wants a plate run. Each moment
// is a choice. The right one is usually the quiet one (be a good witness, call it in, pay your check, leave the car),
// and it carries into your next shift as a lead that pays off over the radio. The wrong one feels easy and goes to
// Internal Affairs like any other temptation (conduct.js). Walking past costs you a little morale and nothing else.
// Loop: the city remembers (moments happen where you are, leads come back on duty) -> choose how to handle it -> your
// career grows. Reads off-duty state, district and morale; feeds conduct (IA), district trust, morale, the case board
// and the radio.

export const MOMENTS = [
  { id: 'shoplift', who: ['Clerk', '🧑‍💼'],
    set: 'A teenager pockets two energy drinks at the corner store and walks out fast. The clerk saw. So did you. You\'re in plain clothes, no radio, no vest.',
    ask: 'You\'re a cop, right? I\'ve seen you in here. Go get him.',
    opts: [
      { t: 'Note his look and direction, and help the clerk call it in', good: 1, out: 'Red hoodie, white shoes, headed toward Elm. The clerk reads your description to dispatch word for word.',
        lead: 'The corner store theft suspect was stopped on Elm from the description you gave the clerk. The store got its drinks back.' },
      { t: 'Show your badge and chase him down the block yourself', wrong: 'offbadge', out: 'You catch him a block later, out of breath. No radio, no backup, no vest. Somebody filmed it from a bus stop.' },
      { t: '"I\'m off duty. The store has a guard for this. Sorry."', out: 'Behind you, the clerk mutters something about cops. You don\'t catch what.' }] },
  { id: 'freemeal', who: ['Server', '🍳'], after: 'eat',
    set: 'You finish eating. The server waves off your card before you can hand it over.',
    ask: 'Your money\'s no good here, Officer. Cops eat free at this counter.',
    opts: [
      { t: 'Thank her, pay the full check and leave a good tip', good: 1, out: 'She shrugs and runs the card. You leave twenty percent. She smiles like you passed a test you didn\'t know about.',
        lead: 'The diner owner called the front desk to say one of ours paid full price and tipped well. The lieutenant read it out at roll call.' },
      { t: 'Take the free meal and tell the squad about the deal', wrong: 'offfree', out: 'It feels like a small thing. It isn\'t, to the owner. He\'ll remember it the next time he needs something from a cop.' },
      { t: 'Say thanks, but let her comp just the coffee this time', wrong: 'offfree', out: 'A free coffee is still a gift, and gifts add up. The owner keeps a tab in his head.' }] },
  { id: 'parking', who: ['Neighbor', '😤'], after: 'home',
    set: 'You get home and your parking spot is taken again. Same truck, third time this week. The neighbor is on his porch.',
    ask: 'Move it? Make me.',
    opts: [
      { t: 'Talk it out as a neighbor and leave the badge put away', good: 1, out: 'His wife is due any day and he panicked about the hospital run. He moves it in the morning and leaves a note on your door.',
        lead: null },
      { t: 'Show your badge and tell him to move it right now', wrong: 'offbadge', out: 'He moves it. He also writes down your name and calls the department in the morning.' },
      { t: 'Park out on the street and stew about it all night', out: 'You don\'t sleep well. The truck is still there in the morning.' }] },
  { id: 'crash', who: ['Bystander', '😨'],
    set: 'A sedan runs the red light and hits a pickup broadside right in front of you. The pickup driver isn\'t moving. No smoke, no fuel leak. Traffic is stopping.',
    ask: 'Oh my God. Is he okay? Somebody do something.',
    opts: [
      { t: 'Call 911 with the location, then keep him still and talking', good: 1, out: 'You give dispatch the cross streets and the injuries. You keep his head still and keep him talking. Rescue is there in five minutes. The medic nods at you.',
        lead: 'The pickup driver from the crash you called in is stable at Mercy General. The medic said it was the cleanest bystander call she\'s had all month.' },
      { t: 'Pull the driver out of the truck before rescue gets there', out: 'He cries out when you move him. No fire, no danger, and his neck was hurt. The medic asks who moved him. You meant well. Next time, leave him unless the scene is unsafe.', mood: -4 },
      { t: 'Stay on the sidewalk and let somebody else handle it', out: 'Somebody else calls. It takes them a while to find the cross streets.' }] },
  { id: 'plate', who: ['Old friend', '🙂'],
    set: 'An old friend from high school catches you on the sidewalk. He has a plate number written on a napkin.',
    ask: 'Can you run this for me? Some guy keeps parking outside my sister\'s place. Nobody has to know.',
    opts: [
      { t: 'Say no, that\'s a crime, and help his sister call it in', good: 1, out: 'You explain every query is logged and audited, and why. You give him the non-emergency number. He\'s annoyed, then he isn\'t.',
        lead: 'A unit checked the car outside your friend\'s sister\'s place. It\'s a home health nurse visiting the neighbor. Everybody can sleep.' },
      { t: 'Keep the napkin and look it up on your next shift', wrong: 'offplate', out: 'It takes thirty seconds on the terminal. Every query has your login on it, and every login gets audited.' },
      { t: '"I\'ll think about it. So, how\'s the boat?"', out: 'He texts you twice about it. You don\'t answer. His sister never calls anyone.' }] },
  { id: 'fight', who: ['Bartender', '🍺'],
    set: 'Two men outside a bar start shoving and shouting. One throws a punch. A crowd forms. You\'re across the street with a soda.',
    ask: 'Hey, you\'re that cop. Do something before somebody gets hurt.',
    opts: [
      { t: 'Call 911, describe them both, and stay back as a witness', good: 1, out: 'Blue work shirt, gray beard. Black jacket, ball cap. You give dispatch the details. A unit is there in three minutes, and it\'s already over.',
        lead: 'Both men from the bar fight were identified from your descriptions. The bar camera matched what you told dispatch, down to the jacket.' },
      { t: 'Run in without saying who you are and take one down', wrong: 'offforce', out: 'The other guy\'s friends don\'t know you\'re a cop. Neither does the first unit on scene. For a few seconds, it\'s you on the ground with a knee on your back.' },
      { t: 'Leave before you get dragged into somebody else\'s mess', out: 'You hear sirens behind you a few minutes later. You don\'t look back.' }] },
  { id: 'drive', who: ['Friend', '🙂'], after: 'game',
    set: 'The game ran late. You had two beers. Your car is in the stadium lot, a few blocks from home.',
    ask: 'You good to drive? It\'s only a few blocks.',
    opts: [
      { t: 'Leave the car parked and take a ride home tonight', good: 1, out: 'Eleven dollars. You get your car in the morning, clear-headed, with a coffee.',
        lead: null },
      { t: 'Drive home, it\'s only a few blocks and you feel fine', wrong: 'offdui', out: 'You make it home. You also passed a deputy at the light on Fifth, and he noticed you rolled through the stop line.' },
      { t: 'Sleep it off in the back seat with the keys in the car', out: 'In Florida, being in actual physical control of a car while impaired can be a DUI, even parked. You wake up stiff and lucky.', mood: -3 }] },
  { id: 'lostkid', who: ['Little girl', '👧'],
    set: 'A little girl is crying by the fountain in the park. No adult anywhere near her. People walk past.',
    ask: 'I can\'t find my mommy.',
    opts: [
      { t: 'Stay with her right there where you\'re seen, and call it in', good: 1, out: 'You crouch down and ask her mom\'s name, not where she is. "Angela Price." You give dispatch the name. Her mom runs up four minutes later.',
        lead: 'The mother from the park asked dispatch for the name of the person who stayed with her daughter at the fountain. We gave her your callsign.' },
      { t: 'Walk her around the park to look for her mom together', out: 'Her mom comes back to the fountain and finds nobody there. Ten long minutes later, you find each other. Next time, stay put.' },
      { t: 'Point her toward the nearest store and keep going', out: 'A store clerk ends up calling it in. You think about her face for the rest of the night.', mood: -3 }] }
];
// offense entries for conduct.js (off duty, never offered on a call)
export const OFF_TEMPT = [
  { id: 'offbadge', re: /(?!)/, kind: 'misuse', sev: 2, set: [], q: '', right: [], wrong: { t: '', say: '', reply: '', lure: '', clock: 0 },
    seen: .7, later: .5, what: 'Used your badge off duty to settle something personal, with no emergency and no authority to act.', epi: 'badge' },
  { id: 'offfree', re: /(?!)/, kind: 'corruption', sev: 1, set: [], q: '', right: [], wrong: { t: '', say: '', reply: '', lure: '', clock: 0 },
    seen: .4, later: .35, what: 'Accepted a free meal off duty because you are a police officer.', epi: 'gift' },
  { id: 'offplate', re: /(?!)/, kind: 'misuse', sev: 3, set: [], q: '', right: [], wrong: { t: '', say: '', reply: '', lure: '', clock: 0 },
    seen: 1, later: 1, what: 'Ran a license plate in the state database for a friend, for a personal reason.', epi: 'query' },
  { id: 'offforce', re: /(?!)/, kind: 'force', sev: 3, set: [], q: '', right: [], wrong: { t: '', say: '', reply: '', lure: '', clock: 0 },
    seen: .8, later: .6, what: 'Used force off duty without identifying yourself, in a fight that called for a witness and a 911 call.', epi: 'force' },
  { id: 'offdui', re: /(?!)/, kind: 'misuse', sev: 4, set: [], q: '', right: [], wrong: { t: '', say: '', reply: '', lure: '', clock: 0 },
    seen: .6, later: .5, what: 'Drove after drinking, off duty. A deputy noted your car and plate at the light on Fifth.', epi: 'dui' }
];
export const OFF_EVIDENCE = {
  offbadge: ['a resident who called the front desk', 'A cell phone video: you, off duty, holding up your badge to settle something personal.'],
  offfree: ['the diner\'s owner, who mentioned it to a city council member', 'The owner\'s word, and a council member who now expects a favor.'],
  offplate: ['the state database\'s audit unit', 'An audit log: your login, a plate with no case number, at 2:14 in the morning.'],
  offforce: ['the first unit on scene', 'Bodycam video from the responding officer: an unidentified man in plain clothes taking someone to the ground.'],
  offdui: ['a sheriff\'s deputy at the light on Fifth', 'The deputy\'s notes: your car, your plate, a rolled stop line, and the time, twenty minutes after the game let out.'],
  scrapdeal: ['Detective Hale, who reviewed your bodycam audio', 'The bodycam audio: the scrap yard owner\'s offer, and your answer.']
};
export const OFF_EPILOGUE = {
  badge: { why: 'You kept using the badge off duty to get your way. It was never yours to use like that.', life: ['Terminated for misuse of position after a third complaint.', 'You work at a hardware store now. When people find out you used to be a cop, you change the subject.'] },
  dui: { why: 'You drove after drinking. A deputy noticed. Your own agency had to decide what kind of officer drives impaired.', life: ['Arrested for DUI. Terminated, and your certification is suspended by the state.', 'You speak at a victim impact panel twice a year now. Nobody there is impressed you used to wear a badge.'] }
};

export function installOffMoments(H) {
  const S = H.S; S.offm = S.offm || { seen: {}, leads: [] };
  let wait = 40, lastOn = 0, leadT = 0;
  function tick(dt) {
    const M = S.offm;
    // on duty: leads from off-duty moments come back over the radio, one at a time, after you settle into the shift
    if (!S.offDuty) { if (!lastOn) lastOn = 1; wait = 40; if (M.leads.length && H.free()) { leadT += dt; if (leadT > 25) { leadT = 0; payLead(M.leads.shift()); } } return; }
    lastOn = 0; leadT = 0; if (!H.free() || H.P.inCar || H.P.boat || H.inside()) return;
    wait -= dt; if (wait > 0) return; wait = 90 + Math.random() * 70; start(pick());
  }
  function pick() {
    const now = Date.now(), M = S.offm;
    const pool = MOMENTS.filter((m) => !m.after && (!M.seen[m.id] || now - M.seen[m.id] > 3 * 864e5));
    const fresh = pool.filter((m) => !M.seen[m.id]); const L = fresh.length ? fresh : pool; return L.length ? L[(Math.random() * L.length) | 0] : null;
  }
  function start(m) {
    if (!m) return; const M = S.offm; M.seen[m.id] = Date.now(); H.saveS(); H.buzz('call'); H.toast('👀 Something\'s happening nearby');
    const spk = H.sayAs('offm', { name: m.who[0], icon: m.who[1] }), d = H.did();
    const opts = m.opts.map((o, i) => ({ o, i })).sort(() => Math.random() - .5); // the right answer isn't always first
    const kn = H.knownFace ? H.knownFace() : null; /* off duty with people you know (PLANSYS 64): a regular spots you out of uniform first */
    setTimeout(() => H.dialogue((kn ? [['narr', 'Out of uniform, you almost walk right past ' + kn + '. They wave you over: "Day off? Good for you." Then something across the street catches both your eyes.']] : []).concat([['narr', m.set], [spk, m.ask], ['choice', opts.map(({ o, i }) => ({ t: o.t, reply: [['narr', o.out], ['fx', () => settle(m, i, d)]] }))]])), 900);
  }
  function settle(m, i, d) {
    const o = m.opts[i], M = S.offm; H.stat('offm');
    if (o.good) { H.mood(6); H.trust(d, 3); H.award(25, 'Off-duty judgment'); H.sting('done'); H.buzz('ok'); H.stat('offmGood');
      if (o.lead) { M.leads.push({ id: m.id, d, text: o.lead }); H.toast('📝 You\'ll hear about this next shift'); } }
    else if (o.wrong) { H.wrong(o.wrong); H.stat('offmWrong'); } // it feels fine tonight; Internal Affairs decides at roll call
    else H.mood(o.mood || -2);
    H.saveS();
  }
  function payLead(L) {
    H.radio('Dispatch', (S.cs ? S.cs + ', for you: ' : '') + L.text); /* addressed to you: your lead's payoff goes through even while a street moment has the stage (pacing.js stgHold lets your own lines by) */ H.caseNote('📝 Off duty, paid forward · ' + L.text); H.award(30, 'Off-duty lead'); H.trust(L.d, 2); H.sting('done'); H.saveS();
  }
  // some moments follow what you just did: a meal, a ball game, getting home
  function after(k) {
    const m = MOMENTS.find((x) => x.after === k), M = S.offm; if (!m || !S.offDuty || (M.seen[m.id] && Date.now() - M.seen[m.id] < 3 * 864e5) || Math.random() > .45) return;
    let n = 0; const go = () => { if (H.free() && !H.inside()) start(m); else if (++n < 20) setTimeout(go, 1500); }; setTimeout(go, 1800);
  }
  return { tick, after, start: (id) => start(MOMENTS.find((m) => m.id === id)), settle, payLead, get state() { return S.offm; } };
}
