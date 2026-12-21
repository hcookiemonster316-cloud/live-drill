// Witness statements and small deductions, built from the call itself (owner's screenshot, 2026-12-21: a routine range
// day at Patrol HQ got "I was out front when the streetlights came on, and I saw him run toward Patrol HQ." Their words:
// "This uses the same sentence everything and it has nothing to do with the situation.").
// Only a call where somebody saw somebody do something gets a statement: a theft, a break-in, vandalism, a prowler, a
// fight, a hit and run, someone who ran. A range day, a review, a welfare check or a chat at HQ never does.
// The call gets one incident sheet, rolled once and kept on the call (c.wp): who was seen (man, woman, teenager), what
// they wore (colour and top), on foot or in what vehicle, which way they went (a real street that isn't the address),
// how long ago, and what they did there (it depends on the kind of call and the place). Dispatch reads it out on
// arrival ("Caller describes a man, red hoodie, on foot toward Bay St, about ten minutes ago"), the street staging
// dresses the suspect from it, and the statement is the witness telling it back in their own voice, in pieces.
// One piece is wrong, and the player can check it in this scene: against what dispatch just said, the hour they can
// see, the weather they're standing in, or (on a patrol call scene) the planted truth the scene showed them. When
// caught, the witness fixes it in their own words; when missed, it goes in the notes.
// Deductions read the same sheet and the place: glass on the inside of a door, wet prints after the rain started,
// paint still tacky on a wall. A call with nothing to read gets none.
// Loop: take a call -> choose how to handle it. Reads the call (title, place, voice of the caller), the clock and the
// weather; feeds the call's notes (c.caught, c.deduced), block trust and the stats. Cheap: built once per call.
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const cap = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
export const COLORS = [['gray', '#6b7280'], ['black', '#1f2937'], ['red', '#b91c1c'], ['navy', '#1e3a8a'], ['green', '#15803d'], ['white', '#e5e7eb'], ['tan', '#c2a878'], ['maroon', '#7f1d1d'], ['yellow', '#eab308'], ['brown', '#6b4423'], ['orange', '#ea580c'], ['blue', '#2563eb'], ['purple', '#6d28d9']];
// colours a witness could mix up are never the pair used for the wrong piece (navy for black is a fair mistake, not a catch)
const CLOSE = { gray: 'black white', black: 'navy gray', navy: 'black blue', blue: 'navy purple', maroon: 'red brown', red: 'maroon orange', brown: 'tan maroon', tan: 'brown yellow', orange: 'red yellow', yellow: 'tan orange', white: 'gray', green: '', purple: 'blue' };
const TOPS = { warm: [['T-shirt', 'tee'], ['tank top', 'tank'], ['button-up shirt', 'button'], ['hoodie', 'hoodie'], ['windbreaker', 'jacket'], ['work shirt', 'button']], cold: [['hoodie', 'hoodie'], ['puffer coat', 'jacket'], ['jacket', 'jacket'], ['sweatshirt', 'hoodie'], ['flannel shirt', 'button'], ['long coat', 'jacket']] };
const VEH = ['sedan', 'pickup', 'hatchback', 'minivan', 'SUV', 'bicycle', 'scooter'];
export const STREETS = ['Main St', 'Bay St', 'Oak Ave', 'Pine St', 'Harbor Rd'];
// what kind of incident a call is, from its words; NOT wins (a drill about a burglary is still a drill)
const KINDS = [['break', /burglar|break-?in|broken into|smashed (back )?door|pried|forced entry|shed broken/i], ['theft', /theft|stole|stolen|shoplift|snatch|took off with|drive-off|packages missing|pickpocket|robbery|purse|wallet taken/i],
  ['vandal', /vandal|graffiti|keyed|spray-?paint|tagg(ed|ing)|mirror (kicked|smashed)|windows? (smashed|broken)/i], ['prowl', /prowler|suspicious (person|man|woman|vehicle)|casing|car doors|looking in windows|trying (car )?doors/i],
  ['fight', /\bfight\b|assault|punch|brawl|shoved/i], ['hitrun', /hit and run|hit-and-run|left the scene|drove off after/i], ['fled', /fled on foot|ran off|took off running/i]];
const NOT = /drill|\brange\b|qualif|review|report due|transport|check-?out|armory|inspect|training|roll call|class\b|academy|lecture|records|warrant|welfare|lockout|medical|found (a |property)|lost (child|kid|boy|girl)|missing (child|kid|boy|girl|man|woman|elder|resident|person)|abandoned|noise|party|animal|stray|fraud|scam/i;
const SHOP = /shop|mall|cafe|diner|pizza|barber|laundromat|books|pawn|bank|gas|autoshop|nails|office|clinic|carwash|library|biz|store|warehouse|lumber|truckstop/;
export function kindOf(c) { if (!c || c.ops || c.deesc || c.pursuit || c.sq || /^(hq|records|dispatch)$/.test(c.kind || '')) return null; if (c.wkind) return c.wkind; const t = (c.title || '') + ' ' + (c.text || ''); if (NOT.test(c.title || '')) return null; const k = KINDS.find(([, re]) => re.test(t)); return k ? k[0] : null; }
const placeOf = (c) => { const k = c.kind || ''; return /houses/.test(k) ? 'home' : /apartments/.test(k) ? 'apt' : /parking|lot|garage/.test(k) ? 'lot' : /park/.test(k) ? 'park' : SHOP.test(k) ? 'shop' : 'street'; };

export function installWitness(H) {
  const hour = () => (H.hour ? H.hour() : 12), wx = () => (H.wx && H.wx()) || {}, RECENT = [];
  const night = () => { const h = hour(); return h >= 20.5 || h < 5.5; }, day = () => { const h = hour(); return h >= 8 && h < 17; };
  // ------------------------------------------------------------------ the incident sheet
  function profile(c) {
    if (c.wp) return c.wp; const k = kindOf(c) || c.wkind || 'theft', w = wx(), cold = !!w.cold || night() || !!w.rain, sex = c.wsex || rnd(['m', 'm', 'f', 'f', 't']), tsex = sex === 't' ? rnd(['m', 'f']) : sex;
    const who = sex === 'm' ? rnd(['a man', 'a guy', 'a man, maybe thirty', 'a big guy', 'a skinny guy']) : sex === 'f' ? rnd(['a woman', 'a lady', 'a woman, maybe forty', 'a young woman', 'a tall woman']) : rnd(['a teenager', 'a kid, maybe sixteen', 'a teenage ' + (tsex === 'm' ? 'boy' : 'girl')]);
    const st0 = 0, st = H.staged ? H.staged(c) : null; /* the person already on the street for this call (incident.js): the sheet describes them, not someone else */
    let col = rnd(COLORS), top = rnd(TOPS[cold ? 'cold' : 'warm']); if (st && st.shirt) { col = COLORS.reduce((b, x) => (dist(x[1], st.shirt) < dist(b[1], st.shirt) ? x : b), COLORS[0]); if (st.top) top = (TOPS.cold.concat(TOPS.warm).find((t) => t[1] === st.top) || top); }
    const here = String(c.where || ''), dirs = STREETS.filter((s) => here.indexOf(s) < 0), dir = rnd(dirs), veh = c.wveh ? Object.assign({}, c.wveh) : k === 'hitrun' || Math.random() < .3 ? { color: rnd(COLORS.filter((x) => x[0] !== col[0]))[0], kind: k === 'hitrun' ? rnd(['sedan', 'pickup', 'hatchback', 'SUV', 'minivan']) : rnd(VEH) } : null;
    const he = tsex === 'm' ? { he: 'he', him: 'him', his: 'his' } : { he: 'she', him: 'her', his: 'her' };
    c.wp = { k, sex, who, col: col[0], hex: col[1], top: top[0], look: top[1], dir, dirs, veh, mins: rnd([5, 10, 15, 20, 25]), he, act: c.wact ? c.wact.replace(/\{his\}/g, he.his).replace(/\{him\}/g, he.him).replace(/\{he\}/g, he.he) : actOf(c, k, he), place: placeOf(c) }; return c.wp;
  }
  const dist = (a, b) => { const p = (h) => [1, 3, 5].map((i) => parseInt(String(h).slice(i, i + 2), 16) || 0), A = p(a), B = p(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  // what the call's own words say happened picks the act when they're specific: [the call says, the act says]
  const ACTW = [[/keyed|scratch/i, /key/], [/graffiti|spray|tag/i, /spray/], [/window|glass|shelter/i, /rock|window/], [/mirror/i, /mirror/], [/package|porch/i, /package|box/], [/\bbike\b|bicycle/i, /bike/], [/purse|snatch/i, /purse|snatch/], [/car doors/i, /door/]];
  // what they did there: by the kind of call and the place it happened
  function actOf(c, k, he) { const pl = placeOf(c), f = (t) => t.replace(/\{his\}/g, he.his).replace(/\{him\}/g, he.him);
    const A = { break: { home: ['come out the side door with a backpack', 'climb out the back window with a pillowcase', 'come around from the back with a duffel bag', 'pull the side gate shut behind {him}'], shop: ['come out the back door with a cash drawer', 'climb out through the broken door with a laptop', 'carry two boxes out the back'], any: ['come out the back with a bag over {his} shoulder', 'squeeze out through the gate with a backpack'] },
      theft: { home: ['take the packages right off the porch', 'grab the bike off the porch rail', 'pick up the box on the steps and walk off'], shop: ['walk out with a case of beer under {his} arm', 'grab phones off the display and walk out fast', 'stuff something in {his} jacket and go'], lot: ['reach into a car with the window down and take a bag', 'pull a purse out of a shopping cart'], any: ['grab a purse off the bench', 'snatch a phone right out of a lady\'s hand'] },
      vandal: { any: ['kick the side mirror off a parked car', 'spray something on the wall', 'drag a key down the side of a car', 'throw a rock through the window'] },
      prowl: { home: ['look in the windows with a little flashlight', 'try the side gate, twice'], lot: ['go down the row trying car doors', 'crouch by the cars like {he} was looking for something'], any: ['try every car door on the block', 'walk up and down looking in windows'] },
      fight: { any: ['shove a guy into the table and walk off', 'throw a punch and walk away', 'knock a man down and back off'] }, hitrun: { any: ['back right into the parked car', 'clip the mirror off the parked car'] }, fled: { any: ['run out the side door', 'take off running when the clerk yelled'] } };
    const P = A[k] || A.theft, pool0 = P[pl] && P[pl].length >= 2 ? P[pl] : (P[pl] || []).concat(P.any || []), t = (c.title || '') + ' ' + (c.text || ''), all = [].concat(...Object.values(P)), m = ACTW.find(([re]) => re.test(t)), pool = m && all.some((a) => m[1].test(a)) ? all.filter((a) => m[1].test(a)) : pool0; /* a shop theft is a shop theft, and a keyed car was keyed */ return f(rnd(pool.length ? pool : P[Object.keys(P)[0]])).replace(/\{he\}/g, he.he); }
  // ------------------------------------------------------------------ what dispatch says (the check for the statement)
  const N = { 5: 'five', 10: 'ten', 15: 'fifteen', 20: 'twenty', 25: 'twenty-five' };
  const plainWho = (p) => p.sex === 'm' ? 'a man' : p.sex === 'f' ? 'a woman' : 'a teenager';
  const gone = (p) => (p.veh ? (/bicycle|scooter/.test(p.veh.kind) ? 'on a ' : 'in a ') + p.veh.color + ' ' + p.veh.kind : 'on foot');
  function desc(c) { const p = profile(c), m = N[p.mins] || p.mins;
    return rnd(['Caller describes ' + plainWho(p) + ', ' + p.col + ' ' + p.top + ', ' + gone(p) + ' toward ' + p.dir + ', about ' + m + ' minutes ago.', 'Suspect is ' + plainWho(p) + ' in a ' + p.col + ' ' + p.top + '. Left ' + gone(p) + ', headed toward ' + p.dir + ', ' + m + ' minutes ago.',
      'Description: ' + plainWho(p) + ', ' + p.col + ' ' + p.top + '. Last seen ' + gone(p) + ' toward ' + p.dir + ' about ' + m + ' minutes back.', 'Caller says ' + plainWho(p) + ', ' + p.col + ' ' + p.top + ', went toward ' + p.dir + ' ' + gone(p) + '. That was ' + m + ' minutes ago.',
      'Looking for ' + plainWho(p) + ', ' + p.col + ' ' + p.top + '. Gone ' + m + ' minutes, ' + gone(p) + ', toward ' + p.dir + '.']); }
  // the dispatch line on arrival: the call's own words, plus the description when this call will have a statement
  const dsp = (c) => (c.wplan === 'stmt' && !c.wlie ? (c.text || '') + ' ' + (c.wdesc || (c.wdesc = desc(c))) : c.text || '');
  // ------------------------------------------------------------------ the voices
  // where the witness was: by the place, and true of the hour
  const AT = { home: [['on my porch'], ['at my kitchen window'], ['taking the trash out to the curb'], ['out getting the mail', 'day'], ['letting the dog out'], ['on the front steps with my coffee', 'morning']], apt: [['on my balcony'], ['down by the mailboxes'], ['coming up the stairs'], ['out by the dumpsters'], ['at my window, second floor']],
    shop: [['at the register'], ['stocking by the front window'], ['on my break out back'], ['behind the counter'], ['sweeping out front', 'day'], ['locking up the back', 'evening']], lot: [['in my car with the engine off'], ['loading groceries in my trunk'], ['walking back to my car'], ['on the phone in my car']],
    park: [['walking my dog by the path'], ['on the bench by the path'], ['running the loop', 'day'], ['pushing my kid on the swings', 'day']], street: [['at the bus stop'], ['walking home'], ['waiting at the light'], ['outside on a smoke break'], ['across the street']] };
  const okAt = (tag) => { const h = hour(); return !tag || (tag === 'day' ? h >= 7 && h < 18.5 : tag === 'morning' ? h >= 5 && h < 11 : tag === 'evening' ? h >= 17 || h < 1 : true); };
  // the time piece: true and wrong versions, each checkable against what the player can see or heard
  function timeBits(p) { const h = hour(), w = wx(), B = [], m = N[p.mins] || p.mins;
    B.push({ k: 'mins', t: rnd(['maybe ' + m + ' minutes ago', m + ' minutes ago, tops', 'about ' + m + ' minutes ago']), w: rnd(p.mins <= 15 ? ['a good hour ago', 'almost an hour ago', 'around an hour back'] : ['two minutes ago, maybe', 'just a minute before you got here', 'right before you pulled up']), fix: 'about ' + m + ' minutes ago', why: ['Dispatch said about ' + m + ' minutes ago.', 'The radio had it at ' + m + ' minutes. That was the caller\'s own number.', m + ' minutes, the call said.'] });
    if (night()) B.push({ k: 'light', t: rnd(['after dark', 'once it got dark', 'a little while ago, in the dark']), w: rnd(['in broad daylight', 'right at noon, sun out', 'around lunchtime']), fix: 'after dark', why: ['It\'s been dark for hours.', 'There\'s been no sun since this evening.', 'It\'s the middle of the night.'] });
    else if (day()) { const now = h < 12 ? 'this morning' : 'this afternoon'; B.push({ k: 'light', t: rnd([now, 'in the middle of the day', 'a little bit ago, ' + now]), w: rnd(['after dark', 'right after the streetlights came on', 'around midnight']), fix: now, why: ['It\'s the middle of the day. The streetlights aren\'t on.', 'It\'s been daylight all shift.', 'It hasn\'t been dark since this morning.'] }); }
    if (w.rain || w.storm) B.push({ k: 'wx', t: rnd(['in all this rain', 'with the rain coming down', 'right in the rain']), w: rnd(['under a clear sky', 'in the dry, no rain at all', 'before any rain, dry as a bone']), fix: 'in the rain', why: ['It\'s been raining since before the call came in.', 'Everything out here is soaked. It hasn\'t let up.', 'It\'s been pouring the whole time.'] });
    else if (!w.fog) B.push({ k: 'wx', t: null, w: rnd(['in the pouring rain', 'in the rain, coming down hard', 'in a downpour']), fix: 'it was dry', why: ['There hasn\'t been a drop of rain all shift.', 'The pavement\'s bone dry. It hasn\'t rained.', 'Not a cloud tonight. Or today. No rain.'] });
    return B; }
  // how each kind of caller tells it (variety.js CALLERS kinds): where they were, when, who they saw, a little tag of
  // their own on the last piece, and how they fix a mistake. A "who" frame either runs on into what the person did
  // ('b': "and I see a man in a red hoodie" + "take the packages") or ends a sentence ('s': "There was a man...")
  const V = {
    shaken: { at: ['I was {at}.', 'I was just— I was {at}.', 'I was {at}, okay?'], time: ['{T}, I think.', '{T}. I think.', 'It was {t}.'], who: [['There was {who}.', 's'], ['And there\'s {who}.', 's'], ['I saw {who}', 'b']], tag: ['', ' I think.', ' Sorry.'], fix: ['{F}. Sorry. {F}.', 'No— {f}. I keep mixing it up.', 'Wait. {F}. It was {f}.', 'I\'m sorry. {F}. I\'m shaking.'] },
    chatty: { at: ['So I\'m {at}, like always,', 'Well, I was {at},', 'Now, I\'m {at},'], time: ['{t}, mind you,', 'and this is {t},', '{t}, if you can believe it,'], who: [['and I see {who}', 'b'], ['and here comes {who}.', 's'], ['and there\'s {who}, bold as anything.', 's']], tag: [' Can you imagine?', ' If you please.', ''], fix: ['Did I say that? {F}. Goodness. {F}.', 'Oh, listen to me. {F}. Write {f}.', '{F}. I told the lady on the phone {f}. I know I did.'] },
    annoyed: { at: ['I was {at}.', 'I\'m {at}, minding my business.', 'Look, I was {at}.'], time: ['{T}.', '{T}. Write that down.', '{T}, okay?'], who: [['{Who}.', 's'], ['And {who} shows up.', 's'], ['Watched {who}', 'b']], tag: [' Gone.', ' That\'s it.', ''], fix: ['Fine. {F}. Does it matter?', '{F}. Whatever. {F}.', 'Okay, {f}. I\'ve said it three times now.'] },
    sheepish: { at: ['So I was {at},', 'I was, um, {at},', 'Okay, so, I was {at},'], time: ['{t}, I\'m pretty sure,', 'this was {t}, I think,', '{t}, or close to it,'], who: [['and I saw {who}', 'b'], ['and there was {who}, I think.', 's'], ['and I noticed {who}', 'b']], tag: [' Yeah.', ' I guess.', ''], fix: ['Oh. You\'re right. {F}. Sorry.', 'Oh no. {F}. I told you I\'m bad at this.', '{F}. Sorry. {F}.'] },
    kid: { at: ['I was {at}.', 'Okay so I was {at}.', 'I was {at}, and'], time: ['Like {t}.', 'It was {t}.', '{T}, like.'], who: [['There was {who}.', 's'], ['and there\'s {who},', 's'], ['I saw {who}', 'b']], tag: [' Really fast.', '', ' I wrote it down.'], fix: ['Oh wait. {F}. Yeah. {F}.', '{F}. Sorry. I wrote it down wrong.', 'No, {f}. Is that bad?'] },
    language: { at: ['I am {at}.', 'I was {at}.', 'Me, I was {at}.'], time: ['{T}.', '{T}, I think.', '{T}, yes.'], who: [['I see {who}.', 's'], ['Is {who}.', 's'], ['There is {who}.', 's']], tag: ['', ' I see this.', ' Yes.'], fix: ['Sorry. {F}. Yes. {F}.', '{F}. Sorry, my English.', 'Ah. {F}. Yes.'] },
    regular: { at: ['I\'m {at}, like I am,', 'So I\'m {at}. Again.', 'I was {at}, where I always am,'], time: ['{t}, I\'m telling you,', '{T}. Write it down.', '{t}, same as last time,'], who: [['and there\'s {who}.', 's'], ['and I see {who}', 'b'], ['and here\'s {who}.', 's']], tag: [' I\'m telling you.', ' This time it\'s real.', ''], fix: ['{F}. I knew that. I said {f} on the phone.', 'Okay, {f}. Still real. It still happened.', '{F}. Don\'t make that a thing.'] },
    pro: { at: ['I was {at}.', 'I was {at}; I keep a log.', 'I was {at} at the time.'], time: ['This was {t}.', '{T}.', 'It was {t}, I checked.'], who: [['I saw {who}.', 's'], ['I saw {who}', 'b'], ['There was {who}.', 's']], tag: ['', ' That\'s on our camera.', ' I wrote the time down.'], fix: ['Sorry, {f}. I had it right on the phone.', 'You\'re right. {F}. Put {f}.', 'My mistake. {F}.'] },
    wary: { at: ['I was {at}. That\'s all.', 'I was just {at}.', 'Look, I was {at}.'], time: ['{T}, okay?', '{T}.', 'It was {t}.'], who: [['There was {who}.', 's'], ['I saw {who}. I\'m not saying who.', 's'], ['I saw {who}', 'b']], tag: [' Done.', ' I didn\'t follow.', ''], fix: ['...{F}. Okay? I\'m not trying to trip you up.', '{F}. I\'m not lying to you.', 'Fine. {F}.'] } };
  // what they did and where they went: bare after a running-on "who" ("take the packages", "and run toward Bay St"),
  // or a sentence of its own ("She took the packages", "and ran toward Bay St")
  const AM = { b: [['{act}', 'and {move}.'], ['{act},', 'then {move}.'], ['{act}', 'and {move}, just like that.']], s: [['{He} {acts}', 'and {moved}.'], ['I saw {him} {act}', 'and {move}.'], ['{He} {acts},', 'then {he} {moved}.'], ['Then {he} {acts}', 'and {moved}.']] };
  const PAST = { drop: 'dropped', keep: 'kept', ride: 'rode', come: 'came', climb: 'climbed', pull: 'pulled', carry: 'carried', squeeze: 'squeezed', take: 'took', grab: 'grabbed', pick: 'picked', walk: 'walked', stuff: 'stuffed', reach: 'reached', snatch: 'snatched', kick: 'kicked', spray: 'sprayed', drag: 'dragged', throw: 'threw', look: 'looked', try: 'tried', go: 'went', crouch: 'crouched', shove: 'shoved', knock: 'knocked', back: 'backed', clip: 'clipped', run: 'ran', drive: 'drove', head: 'headed', cut: 'cut', get: 'got' };
  const past = (v) => v.replace(/^(\w+)/, (w) => PAST[w] || w + 'ed').replace(/ and (\w+)/, (m, w) => ' and ' + (PAST[w] || w));
  const fillV = (t, p, s) => t.replace(/\{acts\}/g, past(s.act)).replace(/\{act\}/g, s.act).replace(/\{moved\}/g, past(s.move)).replace(/\{move\}/g, s.move).replace(/\{Who\}/g, cap(s.who)).replace(/\{who\}/g, s.who).replace(/\{at\}/g, s.at)
    .replace(/\{T\}/g, cap(s.time)).replace(/\{t\}/g, s.time).replace(/\{He\}/g, cap(p.he.he)).replace(/\{he\}/g, p.he.he).replace(/\{him\}/g, p.he.him).replace(/\{his\}/g, p.he.his);
  // ------------------------------------------------------------------ the statement
  // who: the speaker's id; voice: a CALLERS kind; o: { lie: { slot, t, fix, why } } for a scene with a planted truth
  function statement(c, who, voice, o) {
    const p = profile(c), v = V[voice] || V[rnd(Object.keys(V))], at = rnd(AT[p.place].filter((a) => okAt(a[1])))[0], TB = timeBits(p), tb = rnd(TB.filter((b) => b.t));
    const moveT = (dir, veh) => (veh && /bicycle|scooter/.test(veh) ? rnd(['ride off toward ' + dir + ' on ' + an(veh), 'take off toward ' + dir + ' on ' + an(veh), 'get on ' + an(veh) + ' and go toward ' + dir]) : veh ? rnd(['drive off toward ' + dir + ' in ' + an(veh), 'take off toward ' + dir + ' in ' + an(veh), 'get in ' + an(veh) + ' and go toward ' + dir]) : rnd(['run toward ' + dir, 'head off toward ' + dir, 'cut through toward ' + dir, 'walk off fast toward ' + dir]));
    const an = (t) => (/^[aeiou]/.test(t) ? 'an ' : 'a ') + t, whoT = (col) => p.who + (/,/.test(p.who) ? ', in ' : ' in ') + an(col + ' ' + p.top);
    // the wrong piece, one the player can check here: the description dispatch gave, the hour, the weather, the scene's own truth
    const kinds = ['who', 'dir'].concat(p.veh ? ['veh'] : [], ['time']); let wk = o && o.lie ? 'lie' : rnd(kinds); if (wk === 'time' && (c.wtime || !TB.some((b) => b.k !== 'mins'))) wk = rnd(['who', 'dir']); /* a call with its own time (keyed overnight) keeps it */
    const wtb = wk === 'time' ? rnd(TB) : null, wrongCol = rnd(COLORS.filter((x) => x[0] !== p.col && (CLOSE[p.col] || '').indexOf(x[0]) < 0))[0], wrongDir = rnd(p.dirs.filter((d) => d !== p.dir)), vk = p.veh ? p.veh.color + ' ' + p.veh.kind : '', wrongVeh = p.veh ? (Math.random() < .5 ? rnd(COLORS.filter((x) => x[0] !== p.veh.color && (CLOSE[p.veh.color] || '').indexOf(x[0]) < 0))[0] + ' ' + p.veh.kind : p.veh.color + ' ' + rnd(VEH.filter((x) => x !== p.veh.kind))) : '';
    const s = { at, time: wk === 'time' ? wtb.w : c.wtime || tb.t, who: whoT(wk === 'who' ? wrongCol : p.col), act: p.act, move: moveT(wk === 'dir' ? wrongDir : p.dir, wk === 'veh' ? wrongVeh : vk) };
    if (wk === 'lie') s[o.lie.slot] = o.lie.t;
    const wrongSlot = wk === 'lie' ? o.lie.slot : wk === 'who' ? 'who' : wk === 'time' ? 'time' : 'move';
    let parts = null, key = '';
    for (let tries = 0; tries < 12; tries++) { // never the same words twice (across calls this session)
      const fr = (t) => fillV(t, p, s), wf = rnd(v.who), am = rnd(AM[wf[1]]), tag = rnd(v.tag); parts = [[fr(rnd(v.at)), 0, 'at'], [fr(rnd(v.time)), 0, 'time'], [fr(wf[0]), 0, 'who'], [fr(am[0]), 0, 'act'], [fr(am[1]) + tag, 0, 'move']];
      if (wf[1] === 's' && Math.random() < .35) parts = [parts[0], parts[2], parts[1], parts[3], parts[4]]; /* some people say who before when */
      parts.forEach((x, i) => { const prev = i ? parts[i - 1][0] : '.'; x[0] = /[.?!]$/.test(prev) ? cap(x[0]) : /^(I|I'm|I'd)\b/.test(x[0]) ? x[0] : x[0].charAt(0).toLowerCase() + x[0].slice(1); }); /* a piece starts a sentence only after one ends */
      key = parts.map((x) => x[0]).join(' '); if (RECENT.indexOf(key) < 0) break; }
    RECENT.push(key); if (RECENT.length > 400) RECENT.shift();
    parts.forEach((x) => { if (x[2] === wrongSlot) x[1] = 1; });
    const fix = wk === 'lie' ? o.lie.fix : wk === 'who' ? p.col + ' ' + p.top : wk === 'dir' ? 'toward ' + p.dir : wk === 'veh' ? an(vk) : wtb.fix;
    const why = wk === 'lie' ? rnd([].concat(o.lie.why)) : wk === 'who' ? rnd([o && o.other ? 'Dispatch said ' + p.col + ' ' + p.top + '.' : 'Dispatch said ' + p.col + ' ' + p.top + '. That came from this caller.', 'The radio had a ' + p.col + ' ' + p.top + '. Not ' + wrongCol + '.', p.col.charAt(0).toUpperCase() + p.col.slice(1) + ', dispatch said. Same caller.', o && o.other ? 'The description on the radio was ' + p.col + '.' : 'That\'s not the color they gave dispatch.']) : wk === 'dir' ? rnd(['Dispatch said toward ' + p.dir + '.', 'The radio said ' + p.dir + '. That\'s the other way.', p.dir + ', the call said. Not ' + wrongDir + '.']) : wk === 'veh' ? rnd(['Dispatch said ' + an(vk) + '.', 'The radio had it as ' + an(vk) + '.', cap(an(vk)) + ', the call said.']) : rnd(wtb.why);
    const F = (t) => t.replace(/\{F\}/g, cap(fix)).replace(/\{f\}/g, fix), okL = wk === 'lie' && o.lie.ok ? [].concat(o.lie.ok) : [[who, F(rnd(v.fix))]];
    const miss = rnd(['You let it go for now. It goes in your notes anyway.', 'You nod and keep writing. It reads wrong when you look at it later.', 'It goes in the notebook the way they said it.', 'You let it stand. The report will have to sort it out.', 'You move on. Something in it nags at you in the car.']);
    return ['statement', { who, parts: parts.map((x) => [x[0], x[1]]), why, okL: [['@think', 'That\'s not right. ' + why]].concat(okL), missL: [['narr', miss]], wk, fx: (ok) => { c.caught = ok ? 1 : 0; if (H.onCaught) H.onCaught(ok, c); } }];
  }
  // ------------------------------------------------------------------ small deductions, from the same sheet and place
  function deduction(c) { const k = kindOf(c); if (!k) return null; const p = profile(c), w = wx(), wet = w.rain || w.storm, here = c.where || 'here', D = [], pv = p.veh || {};
    const add = (cond, d) => { if (cond) D.push(d); };
    add(k === 'break', ['The glass from the ' + (p.place === 'shop' ? 'back door' : 'side window') + ' is all on the floor inside.', 'It was broken from outside, coming in.', 'It was broken from inside, going out.']);
    add(k === 'break' && wet, ['Wet footprints cross the dry floor and stop at the ' + (p.place === 'shop' ? 'register' : 'bedroom door') + '.', 'Whoever it was came in while it was raining.', 'Whoever it was got in before the rain.']);
    add(k === 'break' || k === 'theft', ['There\'s a clean rectangle in the dust on the ' + (p.place === 'shop' ? 'shelf behind the counter' : 'TV stand') + '.', 'Something sat right there until today.', 'That spot has been empty for weeks.']);
    add(k === 'theft' && p.place === 'shop', ['One hook on the display is empty, and its price tag is on the floor under it.', 'The thing on that hook was pulled off in a hurry.', 'That hook was empty when the store opened.']);
    add(k === 'theft' && p.place === 'home', ['There\'s a dry square on the wet porch boards, the size of a box.', 'A package sat there through the rain and was taken after.', 'Nothing was ever left on that porch.'].map((x, i) => (i === 0 && !wet ? 'There\'s a pale square in the dust on the porch boards, the size of a box.' : x)));
    const tt = (c.title || '') + ' ' + (c.text || '');
    add(k === 'vandal' && /graffiti|paint|tag/i.test(tt), ['The paint on the wall is still tacky, and a cap is lying in the gutter.', 'This happened within the hour.', 'This has been here since last week.']);
    add(k === 'vandal' && /key|scratch/i.test(tt), ['The scratch runs waist-high, one unbroken line from the headlight to the taillight.', 'Somebody walked the length of the car on purpose.', 'A shopping cart rolled into it.']);
    add(k === 'vandal' && /window|glass|shelter/i.test(tt), ['The glass is spread out on the sidewalk side, away from the street.', 'It was hit from the street side.', 'It broke from the inside out.']);
    add(k === 'hitrun' || (k === 'vandal' && /mirror/i.test(tt)), ['Bits of broken plastic and glass are spread in a line toward ' + p.dir + '.', 'Whatever hit it kept going toward ' + p.dir + '.', 'The glass was swept into a line by the wind.']);
    add(k === 'prowl' && night(), ['Smudges on the driver\'s windows of three cars in a row, all on the street side.', 'Somebody walked the row looking in.', 'The cars were washed badly this week.']);
    add(k === 'prowl' && !!w.cold, ['Every windshield on the block is frosted except the one by ' + here + ', and it has a clear patch on the inside.', 'Somebody sat in that car a while, engine off.', 'That car was parked in a garage all night.']);
    add(k === 'fight', ['Two drinks are knocked over on the table, and one chair is on its back.', 'It started at the table, sitting down.', 'It started out in the street.']);
    add(k === 'hitrun' && p.veh, ['There\'s ' + pv.color + ' paint in the scrape on the parked car\'s bumper.', 'The car that hit it is ' + pv.color + '.', 'The parked car was scraped last month.']);
    add(k === 'fled', ['A shoe is lying in the alley mouth, laces still tied.', 'Whoever ran lost it going over the fence.', 'Somebody threw that out a window.']);
    if (!D.length) return null; const d = rnd(D);
    const o = [{ t: d[1], good: 1, fx: () => { c.deduced = 1; if (H.onDeduce) H.onDeduce(true, c); }, reply: [['@think', rnd(['Right. Write that down.', 'That\'s it. Into the notes.', 'Good. One less thing to guess.', 'Okay. That narrows it.', 'Yeah. That\'s what it says.'])]] },
      { t: d[2], fx: () => { if (H.onDeduce) H.onDeduce(false, c); }, reply: [['@think', '...No. Look again. ' + d[1]]] }].sort(() => Math.random() - .5);
    return [['@think', d[0]], ['choice', o, 'So...']]; }
  // the old call path (game.js, calls with no scene): decide at the door whether this call gets a statement or a
  // deduction, so dispatch can give the description first; then the lines themselves when the scene reaches them
  function plan(c, allow, stmtOK) { if (c.wplan !== undefined) return c.wplan; const k = kindOf(c); c.wplan = !k ? null : allow && Math.random() < .35 ? 'ded' : stmtOK !== false && Math.random() < .45 ? 'stmt' : null; if (c.wplan === 'stmt') c.wdesc = desc(c); return c.wplan; }
  function extra(c, cid, voice) { const pl = c.wplan; if (pl === 'ded') return deduction(c); if (pl === 'stmt') { const s = statement(c, cid, voice); return s ? [s] : null; } return null; }
  // partner commands (interaction rec 10): send your partner to one job before you start. Only the jobs this call has:
  // a witness where somebody saw something, the back door where there is one, the plate where there's a car. What they
  // bring back is this call's own facts (the sheet dispatch read out), in their own voice.
  const PV = { walsh: { ok: ['Yep.', 'Sure thing.', 'Can do.'], wit: ['Lady next door saw it. Writing it down.', 'Found a guy who saw it. Slow talker. Got it all.'], back: ['(over the radio) Back\'s covered. Quiet back here.', '(over the radio) In position. Nobody\'s going out this way.'], late: '(over the radio) ...Took the long way. Knees. I\'m here now.' },
    park: { ok: ['On it.', 'Okay. Going.', 'Yes. On it.'], wit: ['Got one. She saw it. I wrote down the time. And the colour. Both.', 'Witness. Neighbor. I have notes. Lots of notes.'], back: ['(over the radio) Back door. Covered. I\'m behind the trash cans. Good spot.', '(over the radio) In position. Back\'s covered.'], late: '(over the radio) Sorry. Wrong yard. Right yard now.' },
    castillo: { ok: ['Done.', 'Going.', 'Understood.'], wit: ['One witness, with a time.', 'Neighbor. Credible. Notes are in your inbox.'], back: ['(over the radio) Back is covered.', '(over the radio) In position at the rear.'], late: '(over the radio) Delayed. Fence. In position now.' } };
  function cmd(c, qs, pt) { const k = kindOf(c), p = k ? profile(c) : null, pl = placeOf(c), V0 = PV[pt.k] || PV.castillo, ok = rnd(V0.ok), car = /\b(car|vehicle|truck|van|sedan|driveway|parked|lot)\b/i.test((c.title || '') + ' ' + (c.text || ''));
    const drop = () => { const q = qs && qs[0]; if (q && !q.multi && q.opts && q.opts.length > 2) { const w = q.opts.findIndex((o, i) => i !== q.c); if (w >= 0) { q.opts.splice(w, 1); if (w < q.c) q.c--; } } };
    const done = (what, good) => { c.pcmd = what; if (H.onCmd) H.onCmd(what, good); }, O = [];
    if (p) O.push({ t: '"' + pt.nm + ', grab a witness?"', fx: () => { done('witness', pt.good); if (pt.good) drop(); }, reply: pt.good ? [[pt.id, ok + ' ' + rnd(V0.wit)], ['narr', pt.nm + ' comes back with it: ' + plainWho(p) + ', ' + p.col + ' ' + p.top + ', ' + gone(p) + ' toward ' + p.dir + '.']] : [[pt.id, ok], ['narr', pt.nm + ' gets a shrug and a closed door. Nothing to add.']] });
    if (/home|apt|shop/.test(pl)) O.push({ t: '"Cover the back for me."', fx: () => done('back', pt.good), reply: pt.good ? [[pt.id, rnd(V0.back)], ['narr', 'Nobody leaves out the back. The neighbors on that side see a uniform and relax.']] : [[pt.id, V0.late]] });
    if (car) O.push({ t: '"Run the plate on that car?"', fx: () => { done('plate', pt.good); if (pt.good) drop(); }, reply: pt.good ? [[pt.id, '(over the radio) ' + rnd(['Registered two streets over. No wants. That narrows it.', 'Comes back to an address on ' + rnd(STREETS) + '. Clean, but it\'s a name.', 'Registered owner lives nearby. I\'ll have the name for your report.'])]] : [[pt.id, '(over the radio) Plate\'s clean. Nothing there.']] });
    if (O.length < 2) return null; O.push({ t: '"Stay with me."', reply: [[pt.id, rnd(['Right behind you.', 'With you.', 'Got your back.'])]] }); return ['choice', O, 'Your partner']; }
  // what the street knows (lines.js facts): near a call where somebody saw something, a passer-by saw it too and says
  // what dispatch said (the same colour, the same street), never something else; near a call you cleared this shift,
  // the block talks about how it came out
  function street(c, p, done) { const o = {}; if (c && c.accepted && !c.cleared && c.x != null && Math.hypot(c.x - p.x, c.y - p.y) < 14) { o.inc = (c.cpPre && c.cpPre.scene) || kindOf(c) || null; o.incWhere = c.where || '';
      if (c.wp && c.wplan === 'stmt' && !c.wlie) { o.saw = c.wp.col + ' ' + c.wp.top; o.sawWho = plainWho(c.wp); o.sawDir = c.wp.dir; } }
    const d = (done || []).slice().reverse().find((x) => x.x != null && Date.now() - x.at < 3 * 3600000 && Math.hypot(x.x - p.x, x.y - p.y) < 16); if (d) { o.done = d.sc + (d.good ? '' : ':bad'); o.doneWhere = d.where || ''; } return o; }
  return { kindOf, profile, desc, dsp, statement, deduction, plan, extra, cmd, street, RECENT };
}
