// Talk in the car (dialogue recs D28, D29, D30; interaction rec 30). Your partner never starts talking uninvited: on a
// quiet stretch a small Talk chip appears, and the story starts only if you tap it (Sable, The Last of Us Part II).
// The story plays as lines at the bottom of the screen while you keep driving. A call cuts it off ("Hold that
// thought"), and the next quiet stretch picks it up: "As I was saying..." (Red Dead Redemption 2, God of War). Park
// by a diner, the river, a church or an old scene, and your partner has a line about the place (BioShock Infinite).
// Loop: drive the city. Reads the partner riding with you and the place you stop; feeds your RP and the stories you've heard (a story heard
// to the end) and the stories you've heard. Cheap: a check every half second, one strip element.
const STORIES = {
  walsh: [
    ['First week on the job, 1999, I locked my keys in the cruiser.', 'With the engine running. And the lights on.', 'Sergeant drove out, looked at me, looked at the car, and drove away.', 'Came back an hour later with a coat hanger and a coffee. Only one coffee.', 'Lesson: everybody has a first week. Just don\'t lock it running.'],
    ['There\'s a lady on Palm who used to call us every Tuesday.', 'Every Tuesday, a prowler in the yard.', 'Every Tuesday, it was a possum.', 'Then one Tuesday it wasn\'t. It was her grandson, sleeping in the shed, hiding from somebody.', 'I still check that shed when I drive by. You never know which Tuesday it\'ll be.'],
    ['My wife says I talk to the radio more than I talk to her.', 'She\'s not wrong. The radio doesn\'t ask how my day was.', 'But she knows every dispatcher\'s voice now. She can tell a bad night by who\'s on.', 'Twenty-four years. She\'s heard every shift through the wall.', 'Call your people when you get off. That\'s the job too.']],
  park: [
    ['Okay so, in the academy, I failed the driving course twice.', 'Twice! The cones are still afraid of me.', 'Third time, the instructor said "Park, pretend the cones are your grandmother."', 'I passed with zero cones. My grandmother would be proud. She\'s terrifying.', 'Anyway. Watch the mirrors on this turn.'],
    ['Do you ever think about how many people we see in a shift?', 'Like fifty? A hundred?', 'And for most of them, we\'re the only cop they talk to all year.', 'So that\'s the whole police department to them. Us. In this car.', 'That\'s a lot. I think about it at red lights.'],
    ['My dad drove a cab in this city for thirty years.', 'He knew every shortcut. Every pothole. Every bakery that opened at four a.m.', 'When I told him I was joining, he gave me a map with his notes on it.', 'Half of it\'s wrong now. The bakery\'s a phone store.', 'I still keep it in my locker.']],
  castillo: [
    ['When I made sergeant, my first squad had a cadet just like you.', 'Smart. Fast. Sure of everything.', 'Third week, she stopped a car with the wrong plate. Ran it twice. Wrong both times. Didn\'t check her own typing.', 'Nobody got hurt. She wrote the whole stop up herself and pinned it to the board.', 'She\'s a lieutenant now. Read it back. Every time.'],
    ['People think the job is the calls.', 'The calls are maybe a third of it.', 'The rest is driving, and noticing, and being somewhere when nothing\'s happening.', 'That\'s what you\'re doing right now. Patrol.', 'Most of the good you do, you\'ll never know about.']],
  any: [
    ['You hear about the pelican on the pier?', 'He steals sandwiches. From cops. Specifically cops.', 'Somebody named him Gerald.', 'There\'s a report on file. An actual report.', 'Do not feed Gerald.']]
};
const PLACE = [[/diner|grill|cafe|café|espresso|bakery|lunch|pizza/i, ['Best coffee on the beat, worst parking.', 'They kept the lights on for us during the storm last year. Free coffee all night.', 'Owner knows every cop by their order. Learn yours.']], [/church|chapel/i, ['Pastor here runs the food bank Thursdays. Good to know when somebody needs it.', 'Half the neighborhood comes through here on Sunday. Good place to be seen being friendly.']],
  [/park|plaza|green/i, ['Kids play here after school. Slow down past it, every time.', 'Somebody fixed the fountain. Took the city two years.']], [/marina|river|pier|harbor|bay/i, ['Water calls are the ones that scare me. People don\'t know how cold it gets.', 'Gerald the pelican lives around here. Lock your lunch.']], [/school/i, ['Drop-off is chaos. Be here at 7:45 and you prevent three fender benders.']], [/motel|pawn|bail/i, ['We get called here a lot. That doesn\'t mean everyone here is trouble. Remember that.']]];
export function installCarTalk(H) {
  const S = H.S; let t = 0, chip = null, strip = null, cur = null, li = 0, lineT = 0, quietT = 0, parkT = 0, saidPlace = {}, held = null;
  const el = () => { if (!strip) { strip = document.createElement('div'); strip.className = 'carTalk'; strip.setAttribute('aria-live', 'polite'); strip.hidden = true; document.body.appendChild(strip); } return strip; };
  const say = (who, line) => { const s = el(); s.hidden = false; if (H.beep) H.beep(520, .02, 'sine', .006); /* a soft tick as each line lands */ s.innerHTML = '<b>' + H.esc(who) + '</b> ' + H.esc(line); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); H.log && H.log(who, line); };
  const hide = () => { if (strip) strip.hidden = true; };
  function pick(k) { const done = (S.ctHeard = S.ctHeard || {}), pool = (STORIES[k] || []).concat(STORIES.any); const kl = (STORIES[k] || []).length; for (let i = 0; i < pool.length; i++) { const key = i < kl ? k + i : 'any' + (i - kl); if (!done[key]) return { key, lines: pool[i] }; } return null; }
  function showChip(p) { if (chip) return; chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ctChip'; chip.textContent = held ? 'Ask ' + p.short + ' to finish the story' : 'Talk with ' + p.short; document.body.appendChild(chip); requestAnimationFrame(() => chip && chip.classList.add('in')); chip.onclick = () => start(p); }
  const dropChip = () => { if (chip) { chip.remove(); chip = null; } };
  function start(p) { dropChip(); if (held) { cur = held; held = null; li = cur.at; lineT = 0; say(p.short, freshAgain()); lineT = 2.6; H.stat && H.stat('ctResumed'); return; } const s = pick(p.k); if (!s) { say(p.short, 'I\'m all talked out today. Let\'s just drive.'); setTimeout(hide, 3000); return; } cur = { key: s.key, lines: s.lines, at: 0, who: p.short, k: p.k }; li = 0; lineT = 0; }
  const freshAgain = () => ['As I was saying...', 'Anyway. Where was I. Right.', 'Okay, so. Back to it.'][Math.floor(Math.random() * 3)];
  // a call cuts in: hold the story where it was
  function interrupt() { if (!cur) return; held = Object.assign({}, cur, { at: li }); say(cur.who, 'Hold that thought.'); cur = null; setTimeout(hide, 2200); }
  function tick(dt) { t -= dt; if (t > 0) return; t = .5; const p = H.partner(); if (!p || !H.inCar() || H.inside()) { dropChip(); if (cur) interrupt(); return; }
    if (H.onCall()) { dropChip(); if (cur) interrupt(); quietT = 0; return; }
    if (!H.free()) return;
    // the story, a line every few seconds while you drive
    if (cur) { lineT -= .5; if (lineT <= 0) { if (li < cur.lines.length) { say(cur.who, cur.lines[li]); li++; lineT = 4.2; } else { S.ctHeard = S.ctHeard || {}; S.ctHeard[cur.key] = 1; H.heard && H.heard(cur.k); H.stat && H.stat('ctStories'); cur = null; setTimeout(hide, 1500); } } return; }
    // a quiet stretch earns the chip; never more than one offer at a time
    quietT += .5; if (quietT > 12 && !chip) showChip(p);
    // parked by a place: one line about it, once a shift
    if (H.stopped()) { parkT += .5; if (parkT > 3) { const l = H.nearLot(); if (l && l.name && !saidPlace[l.name]) { const m = PLACE.find(([re]) => re.test(l.name + ' ' + (l.kind || ''))); if (m) { saidPlace[l.name] = 1; say(p.short, m[1][Math.floor(Math.random() * m[1].length)]); H.stat && H.stat('ctPlace'); setTimeout(() => { if (!cur) hide(); }, 4500); } } parkT = -999; } } else parkT = 0;
  }
  return { tick, interrupt, start, get cur() { return cur; }, get held() { return held; }, get chip() { return chip; }, PLACE };
}
