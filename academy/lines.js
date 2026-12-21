// One rule database for what people say (dialogue plan items 26, 27, 41, 47; Valve's dynamic dialog in Left 4 Dead,
// Elan Ruskin GDC 2012; Hades' priority tiers). Each line carries the facts it needs to be true; when someone is about to
// speak, the chooser takes a snapshot of the world (where, when, weather, how the block trusts you, your last call
// here, your rank, who's talking) and plays the line whose facts match the most, so a passer-by in the rain on the
// block you just helped says the line about that, and a plain "Officer." only when nothing more specific is true.
// Tiers: story lines beat reactive lines, which beat filler; a story line plays once, a reactive line rests (cool,
// minutes of play) before it can come back, and filler never repeats back to back. Writers add lines here, no code.
//
// A line: { who, when, say, tier, once, cool, key }
//   who:  'ped' | 'kid' | 'reg' | 'partner' | 'dispatch' | an id, or a list of them
//   when: { fact: value | [values] | true }  every fact must match; true means "the fact is set at all"
//   say:  a string or a list (a list is a set of variants: the least recently said one plays)
//   tier: 2 story, 1 reactive (default when `when` is non-empty), 0 filler
//   {where} {rank} {first} {partner} in a line are filled from the facts
export const LINES = [
  // passers-by: the weather
  { who: 'ped', when: { wx: 'storm' }, say: ['Get inside, officer. This one\'s going to be bad.', 'You\'re out in this? They don\'t pay you enough.', 'Lights went out on the next block. Just so you know.', 'Hold onto your hat.'] },
  { who: 'ped', when: { wx: 'rain' }, say: ['You\'re soaked through, officer.', 'Rain all day. Figures.', 'Watch the corner by the drain, it floods.', 'Forgot my umbrella. You too, huh?'] },
  { who: 'ped', when: { wx: 'fog' }, say: ['Can\'t see a thing in this. Keep your lights on, officer.', 'Drive slow out there, all right?', 'Fog like this, I stay off the road.'] },
  { who: 'ped', when: { wx: 'cold' }, say: ['Cold enough for you?', 'You want a coffee? You look frozen.', 'My fingers stopped working an hour ago.'] },
  { who: 'ped', when: { season: 'summer' }, say: ['Hot one, huh?', 'Drink some water, officer.', 'This heat. Find some shade when you can, officer.'] },
  // the hour
  { who: 'ped', when: { hour: 'late' }, say: ['Long night?', 'Quiet tonight. Let\'s keep it that way.', 'You\'re up late too.', 'Good to see a car out here this late.'] },
  { who: 'ped', when: { hour: 'early' }, say: ['Early start, huh?', 'Morning. First coffee yet?', 'Nobody\'s up yet but us.'] },
  // what you just did on this block (the city remembers)
  { who: 'ped', when: { last: 'good' }, say: ['Heard you sorted things out on {where}.', 'That thing on {where}? Thanks for that.', 'You were the one on {where}, right? Good work.', 'People on {where} are saying nice things.'] },
  { who: 'ped', when: { last: 'bad' }, say: ['Rough one on {where}, huh?', 'Heard it got loud on {where}.', 'That call on {where} went sideways.', 'Everybody okay after {where}?'] },
  { who: 'ped', when: { last: 'good', trust: 'hi' }, say: ['You keep helping like you did on {where}, this block\'s going to adopt you.', 'My neighbor on {where} said you actually listened. Thank you.'] },
  { who: 'ped', when: { last: 'bad', trust: 'lo' }, say: ['After {where}? Keep walking.', 'Yeah, we heard about {where}.'] },
  // the call you're on: a passer-by near it saw what the caller saw, and says it the same way dispatch did (witness.js)
  { who: 'ped', when: { saw: true }, say: ['You looking for the one in the {saw}? Went toward {sawDir}. Fast.', 'If it\'s about {incWhere}, the one in the {saw} went toward {sawDir}.', 'Somebody in a {saw} cut past me. {sawDir}, that way.', 'I saw the {saw}. Toward {sawDir}. Didn\'t look back once.'] },
  { who: 'ped', when: { inc: 'lostkid' }, say: ['Is that about the little one at the park? Everybody\'s looking.', 'A kid\'s missing? I\'ll check under the slides.', 'I\'ve got grandkids. I\'ll keep my eyes open.'] },
  { who: 'ped', when: { inc: 'elder' }, say: ['Looking for an older man? I\'ll walk my street.', 'Somebody\'s dad wandered off? I\'ll check the bus stop.', 'Poor thing. I\'ll keep an eye out.'] },
  { who: 'ped', when: { inc: 'domestic' }, say: ['That house has been loud all night.', 'Go easy in there. There are kids.', 'I heard something break. Just so you know.'] },
  { who: 'ped', when: { inc: 'party' }, say: ['The party? About time.', 'You can hear that music three blocks over.', 'They\'re just kids, mostly. Loud kids.'] },
  { who: 'ped', when: { inc: 'medical' }, say: ['Somebody went down up there. Hurry.', 'Is the person by {incWhere} okay?', 'Rescue\'s on the way? Good.'] },
  { who: 'ped', when: { inc: 'alarm' }, say: ['That alarm\'s been going forever.', 'Alarm\'s still going on {incWhere}. Nobody\'s home.', 'Probably nothing. It\'s always nothing. Except when it isn\'t.'] },
  // a call you cleared near here, earlier in the shift: the block knows how it came out
  { who: 'ped', when: { done: 'lostkid' }, say: ['You found that little one, right? The family hasn\'t stopped smiling.', 'The kid from the park? Everybody\'s talking about it.', 'Heard about the lost kid. Good ending, for once.'] },
  { who: 'ped', when: { done: 'found' }, say: ['You took in what got turned in on {doneWhere}? Good.', 'Heard about {doneWhere}. Honest people still exist.', 'Somebody turned something in and you handled it right. Word gets around.'] },
  { who: 'ped', when: { done: 'elder' }, say: ['You brought the old man home, didn\'t you? I saw.', 'The family on {doneWhere} says thank you. They told everybody.', 'He\'s home safe? Good. He used to bring my mail.'] },
  { who: 'ped', when: { done: 'domestic' }, say: ['It\'s quiet at that house now. Thanks.', 'First quiet night on {doneWhere} in a while.', 'Whatever you said in there, it worked.'] },
  { who: 'ped', when: { done: 'domestic:bad' }, say: ['They\'re at it again on {doneWhere}.', 'You left, and it started right back up.', 'That house on {doneWhere}? Still loud.'] },
  { who: 'ped', when: { done: 'party' }, say: ['Thanks for the party thing. I actually slept.', 'Quiet on {doneWhere} now. Bless you.', 'They turned it down. First time ever.'] },
  { who: 'ped', when: { done: 'party:bad' }, say: ['The party\'s back up on {doneWhere}.', 'Louder than before you came. Just saying.'] },
  { who: 'ped', when: { done: 'juvenile' }, say: ['Saw you with the kids earlier. They actually listened.', 'Those kids said you were all right. High praise.', 'Nobody yelled at anybody. Nice change.'] },
  { who: 'ped', when: { done: 'hitrun' }, say: ['Heard you sorted out the car thing on {doneWhere}.', 'They found who did it? Good.', 'Somebody owned up on {doneWhere}? Huh. Good.'] },
  { who: 'ped', when: { done: 'medical' }, say: ['The one who went down earlier, is everybody okay?', 'You stayed with them till rescue came. I saw.', 'Glad you got there fast on {doneWhere}.'] },
  // your radio sign-off (dialogue plan item 209): your partner and other units pick it up
  { who: 'partner', when: { signoff: true }, tier: 1, cool: 120, say: ['"{signoff}" Every time. I\'m starting to say it in my sleep.', 'You know half the district says "{signoff}" now? That\'s on you.'] },
  { who: 'unit', when: { signoff: true }, tier: 1, cool: 150, say: ['Navarro|Copy, {signoff} Huh, I said it too.', 'Pike|Ten-four, and, uh, {signoff} Sorry. It\'s catchy.'] },
  // squadmates leave marks (PLANSYS 62): people mention someone from your squad who worked this block
  { who: 'ped', when: { mate: true }, tier: 1, cool: 120, say: ['Your squadmate {mate} came by yesterday. Helped my uncle with his tire.', '{mate} from your squad? Tell them thanks.', 'Another one of yours was here, {mate}. Polite.', '{mate} said you\'d be by. You took your time.'] },
  // special shifts touch everyone (PLANSYS 81): the street and your partner talk about tonight
  { who: 'ped', when: { special: 'hurricane' }, tier: 2, cool: 30, say: ['Is the shelter still open? My neighbor won\'t leave.', 'They boarded up the bakery. First time in twenty years.'] },
  { who: 'ped', when: { special: 'festival' }, tier: 2, cool: 30, say: ['Have you tried the conch fritters? Go, I\'ll watch your car.', 'My kid lost a shoe somewhere on the parade route. Just one.'] },
  { who: 'ped', when: { special: 'blackout' }, tier: 2, cool: 30, say: ['Whole block\'s dark. Kind of nice, honestly, you can see stars.', 'Do you know when the power\'s coming back? My freezer has opinions.'] },
  { who: 'ped', when: { special: 'parade' }, tier: 2, cool: 30, say: ['Best spot is by the bank steps. Don\'t tell anyone.', 'My cousin\'s on the float with the giant pelican. Wave if you see him.'] },
  { who: 'partner', when: { special: ['hurricane', 'blackout'] }, tier: 2, cool: 60, say: ['Nights like this, people remember who showed up.', 'Check on the old folks first. They won\'t call.'] },
  { who: 'partner', when: { special: ['festival', 'parade'] }, tier: 2, cool: 60, say: ['Big crowd. Eyes on the kids and the exits.', 'Smile. Half the job tonight is being seen.'] },
  // your build is talked about (PLANSYS 7): your partner notices the kind of officer you're becoming
  { who: 'partner', when: { build: 'talker' }, tier: 1, cool: 90, say: ['You could talk a cat out of a tree. Literally, I watched you do it.', 'Every call, you find what they need first. That\'s rare.'] },
  { who: 'partner', when: { build: 'observer' }, tier: 1, cool: 90, say: ['You saw that before I did. Again.', 'Nothing gets past you. It\'s a little scary.'] },
  { who: 'partner', when: { build: 'driver' }, tier: 1, cool: 90, say: ['You drive this thing like it owes you money. Safely, mostly.', 'First on scene again. Smooth.'] },
  { who: 'partner', when: { build: 'book' }, tier: 1, cool: 90, say: ['By the book, every time. Nobody argues with you twice.', 'Clean, every step. The sergeant noticed.'] },
  // a street nickname, earned (dialogue plan item 138)
  { who: 'ped', when: { nick: true }, tier: 1, cool: 50, say: ['Hey, it\'s {nick}!', 'You\'re {nick}, right? My aunt told me about you.', 'Look, it\'s {nick}. Morning.', '{nick}! Keep it up.'] },
  // your style, as the street sees it (dialogue plan item 103): kind words only, and not often
  { who: 'ped', when: { style: 'warm' }, tier: 1, cool: 40, say: ['You\'re the nice one, right? My cousin said.', 'People say you actually listen.', 'You always say hi. I noticed.'] },
  { who: 'ped', when: { style: 'curious' }, tier: 1, cool: 40, say: ['You\'re the one who asks a lot of questions. In a good way.', 'My neighbor said you asked about her garden. She loved that.'] },
  { who: 'ped', when: { style: 'funny' }, tier: 1, cool: 40, say: ['You\'re the funny one! My kid still tells your joke.', 'Officer comedian. I heard about you.'] },
  { who: 'ped', when: { style: 'straight' }, tier: 1, cool: 40, say: ['You\'re the one who doesn\'t waste words. I respect that.', 'Straight shooter, they say. Good.'] },
  { who: 'partner', when: { style: 'warm' }, tier: 1, cool: 60, say: ['You talk to people like they\'re people. Keep that.', 'You were kind back there. It shows.'] },
  { who: 'partner', when: { style: 'curious' }, tier: 1, cool: 60, say: ['You always ask one more question. Good habit.', 'You notice things. I\'ve been noticing that.'] },
  { who: 'partner', when: { style: 'funny' }, tier: 1, cool: 60, say: ['You make people laugh on the worst day of their week. That\'s a gift.', 'Keep the jokes. Just read the room first, like you usually do.'] },
  { who: 'partner', when: { style: 'straight' }, tier: 1, cool: 60, say: ['Short and clear. People know where they stand with you.', 'You don\'t waste a word. Dispatch loves you.'] },
  // your rank, the day it changes
  { who: 'ped', when: { rankUp: true }, once: true, tier: 1, say: ['New stripe? Congratulations, {rank}.', 'Look at that. {rank} now, huh?'] },
  // you've been away a while (item 29): said once each, the first time they see you back
  { who: 'ped', when: { away: true }, once: true, say: ['Haven\'t seen your car in a while. Welcome back.', 'Thought they moved you to another district.'] },
  { who: 'partner', when: { away: true }, once: true, say: ['Look who remembered where the station is.', 'You were gone a while, and the coffee got worse. I\'m blaming you.'] },
  { who: 'unit', when: { away: true }, once: true, say: ['Navarro|Navarro, is that ' + 'who I think it is back on the air? Welcome back.'] },
  // how the block feels about you (filler)
  { who: 'ped', when: { trust: 'lo' }, tier: 0, say: ['…', '(crosses the street)', 'Not today, man.', '(avoids eye contact)', 'I didn\'t do anything.', '(looks down at their phone)'] },
  { who: 'ped', when: { trust: 'mid' }, tier: 0, say: ['(nods)', 'Hey.', 'Officer.', 'Busy day?', 'Morning. Or whatever it is.', '(half a wave)'] },
  { who: 'ped', when: { trust: 'hi' }, tier: 0, say: ['Thanks for being out here!', 'Hey! Stay safe, okay?', '(waves big)', 'My kid wants to be a cop. Say hi!', 'You all doing okay? Need water?', 'Saw you last week. You were nice to my mom.'] },
  // two passers-by talking to each other as you go by (item 46): 'first line|second line'
  { who: 'pair', when: { last: 'good' }, say: ['Was that the officer from {where}?|Yeah. My cousin said they were good about it.', 'That\'s the one who went to {where}.|Huh. Seemed nice.'] },
  { who: 'pair', when: { last: 'bad' }, say: ['That\'s the cop from {where}.|Keep walking. Don\'t stare.', 'Heard {where} got loud.|Not my business. Not today.'] },
  { who: 'pair', when: { wx: 'rain' }, say: ['Did you bring an umbrella?|Did YOU bring an umbrella?', 'It was sunny an hour ago.|It\'s Florida. That\'s the whole forecast.'] },
  { who: 'pair', when: { hour: 'late' }, say: ['Why are the cops out so late?|Why are WE out so late?', 'You ever see this street this quiet?|Don\'t jinx it.'] },
  { who: 'pair', when: {}, tier: 0, say: ['Is that a new car?|Same car. They washed it.', 'They\'re always around here now.|Good. I like it.', 'You think they\'re busy?|They\'re always busy.', 'Should I wave?|You just did.'] },
  // kids talk like kids (item 47: register by age)
  { who: 'kid', when: { wx: 'rain' }, say: ['Are you gonna get wet? You\'re already wet.', 'I like puddles. Do you like puddles?'] },
  { who: 'kid', when: { last: 'good' }, say: ['My mom says you helped on {where}!', 'Did you catch the bad guy on {where}?'] },
  { who: 'kid', when: { rankUp: true }, once: true, say: ['You got a new badge thing!'] },
  // your partner on a quiet stretch in the car (cartalk.js); stories and after-call lines live there, these are the small reactive ones
  { who: 'partner', when: { wx: 'rain' }, say: ['Wipers on high and I still can\'t see. Easy on the brakes.', 'Rain like this, everybody forgets how to drive.', 'Puddles hide potholes. Ask me how I know.'] },
  { who: 'partner', when: { wx: 'storm' }, say: ['If the lights go out downtown, we\'re on traffic all night. Just saying.', 'Storm like this, the calls come in bunches.'] },
  { who: 'partner', when: { wx: 'fog' }, say: ['Low beams. High beams just light up the fog.', 'I can\'t see the end of the hood. Slow it down.'] },
  { who: 'partner', when: { hour: 'late' }, say: ['This hour, it\'s either dead quiet or the worst call of the week.', 'Coffee soon. I\'m not kidding.', 'You ever notice the city sounds different after midnight?'] },
  { who: 'partner', when: { hour: 'early' }, say: ['Sun\'s not even up. Who decided shifts start now?', 'Early shift. The city\'s still yawning.'] },
  { who: 'partner', when: { rankUp: true }, once: true, say: ['{rank}. I\'m going to have to call you that now, aren\'t I?', 'New stripe. Let it go to your head a little, not a lot.'] },
  { who: 'partner', when: { trust: 'lo' }, say: ['This block doesn\'t like us much right now. We earn it back one call at a time.', 'Feel the looks? We\'ve got work to do here.'] },
  { who: 'partner', when: { trust: 'hi' }, say: ['People wave at us here now. That didn\'t used to happen.', 'This block\'s on our side. Let\'s keep it that way.'] },
  // classmates on the radio (shared.js): they notice the weather and the places you've worked (item 84)
  { who: 'unit', when: { wx: 'rain' }, say: ['Pike|Pike, heads up, it\'s slick by the bridge. Two fender-benders already.', 'Navarro|Navarro, the underpass on Fourth is flooding. Go around.', 'Mbeki|Mbeki, careful out there, the rain\'s picking up.'] },
  // a hard call touches the district (PLANSYS 72): for a while after, the street is gentler with you
  { who: 'ped', when: { hush: true }, tier: 2, cool: 60, say: ['Heard what happened earlier. You doing okay?', 'Rough one today, huh. Take care of yourself.'] },
  { who: 'partner', when: { hush: true }, tier: 2, cool: 120, say: ['We can just drive for a bit. No talking required.', 'Get some water. That one stays with you.'] },
  // radio downtime humor (dialogue plan item 169): the quiet stretches between calls
  { who: 'unit', when: { hour: 'late' }, tier: 1, cool: 240, say: ['Pike|All units, the coffee machine at the station is fixed. Repeat, fixed, not a drill.', 'Navarro|Navarro to whoever parked in front of the donut place: it\'s a fire lane. You know who you are.', 'Mbeki|Mbeki, quiet night. Somebody say something so I know the radio works.', 'Tremblay|Tremblay, a raccoon just looked me dead in the eye. I lost.'] },
  { who: 'unit', when: { wx: 'fog' }, say: ['Tremblay|Tremblay, fog\'s thick by the water. Can\'t see the lights till you\'re on them.'] },
  { who: 'unit', when: { last: 'good' }, say: ['Navarro|Navarro, drove past {where} and it\'s all quiet. Whoever had that one, nice work.', 'Mbeki|Mbeki, the folks on {where} flagged me down to say thanks. Not for me, I think.', 'Pike|Pike, I heard {where} went smooth. Show-off.'] },
  { who: 'unit', when: { last: 'bad' }, say: ['Tremblay|Tremblay, I\'ll swing by {where} later. Folks there are still rattled.', 'Navarro|Navarro, going by {where}. People are still talking about it.'] },
  { who: 'unit', when: { hour: 'late' }, say: ['Pike|Pike, if anybody\'s near the diner, I will trade you a report for a coffee.', 'Mbeki|Mbeki, quiet night. Don\'t say it out loud.'] },
  // the first words of a shift (dialogue plan item 108): one short line at roll call, remembering yesterday
  { who: 'opener', when: { last: 'good' }, cool: 0, say: ['Castillo|Morning. {where} called the desk to say thanks.', 'Dispatch|Good morning. Folks on {where} asked if you\'re working today.', 'Partner|Still thinking about {where}. That was good.'] },
  { who: 'opener', when: { last: 'bad' }, cool: 0, say: ['Castillo|We\'ll talk about {where} later. Today, clean start.', 'Partner|About {where}: new day. Let\'s get this one right.', 'Dispatch|{where} is quiet this morning. Let\'s keep it that way.'] },
  { who: 'opener', when: { away: true }, cool: 0, say: ['Castillo|Look who\'s back. The city didn\'t wait for you.', 'Partner|You\'re back. I saved you the good seat.', 'Dispatch|Welcome back. Plenty waiting.'] },
  { who: 'opener', when: { rankUp: true }, once: true, say: ['Castillo|{rank}. Earn it again today.', 'Partner|Morning, {rank}. Yes, I\'m going to say it every time.'] },
  { who: 'opener', when: { wx: 'storm' }, cool: 0, say: ['Dispatch|Storm warning all day. Crashes first, everything else after.', 'Castillo|Storm today. Lights on, speed down.'] },
  { who: 'opener', when: {}, tier: 0, say: ['Castillo|Roll call\'s done. Go be useful.', 'Dispatch|Good morning, all units. Let\'s have a quiet one.', 'Partner|Coffee\'s in the cup holder. Let\'s go.', 'Castillo|Eyes up, read everything back. Go.', 'Partner|New shift. I have a good feeling.'] },
  { who: 'kid', when: {}, tier: 0, say: ['Hi police!', 'Can I see your car?', 'Do you have a dog?', '(waves with both hands)', 'Are you a real cop?', 'Whoa.'] },
];

const DAY = 864e5, MIN = 6e4;
const listOf = (v) => (Array.isArray(v) ? v : [v]);
const fill = (s, f) => s.replace(/\{(\w+)\}/g, (m, k) => (f[k] != null && f[k] !== '' ? f[k] : k === 'where' ? 'the next block' : ''));
function matches(when, f) {
  for (const k in when) { const v = when[k], x = f[k]; if (v === true ? !x : listOf(v).indexOf(x) < 0) return false; }
  return true;
}
// S: the save (said ledger lives in S.lsaid); now: Date.now() in play, a counter in tests
export function makeLines(S, lines = LINES) {
  lines.forEach((l, i) => { l.key = l.key || ('L' + i); l.tier = l.tier != null ? l.tier : Object.keys(l.when || {}).length ? 1 : 0; l.n = Object.keys(l.when || {}).length; });
  const byWho = new Map(); lines.forEach((l) => listOf(l.who).forEach((w) => { if (!byWho.has(w)) byWho.set(w, []); byWho.get(w).push(l); }));
  let last = null;
  const said = () => (S.lsaid = S.lsaid || {});
  // can this line (variant v) play now?
  function ready(l, now) {
    const t = said()[l.key]; if (t == null) return true; if (l.once) return false;
    const cool = l.cool != null ? l.cool * MIN : l.tier === 2 ? Infinity : l.tier === 1 ? 20 * MIN : 0; return now - t > cool;
  }
  // the variant of a line said least recently
  function variant(l) {
    const say = listOf(l.say); if (say.length === 1) return 0; const vs = (S.lvar = S.lvar || {})[l.key] || []; let best = 0, bt = Infinity;
    for (let i = 0; i < say.length; i++) { const t = vs[i] || 0; if (t < bt) { bt = t; best = i; } }
    const ties = []; for (let i = 0; i < say.length; i++) if ((vs[i] || 0) === bt) ties.push(i); return ties.length > 1 ? ties[(Math.random() * ties.length) | 0] : best; /* among the ones said least lately, any (so a once-only line isn't always its first variant) */
  }
  function pick(who, f, now = Date.now()) {
    const pool = []; listOf(who).forEach((w) => { const L = byWho.get(w); if (L) pool.push(...L); });
    let best = null; for (const l of pool) { if (!matches(l.when || {}, f) || !ready(l, now)) continue; if (!best || l.tier > best.tier || (l.tier === best.tier && (l.n > best.n || (l.n === best.n && (said()[l.key] || 0) < (said()[best.key] || 0))))) best = l; }
    if (!best) { last = null; return null; }
    const v = variant(best), text = fill(listOf(best.say)[v], f);
    if (best.tier > 0) said()[best.key] = now; else { /* filler: only remember the variant, so it never repeats back to back */ }
    const vs = (S.lvar = S.lvar || {}); vs[best.key] = vs[best.key] || []; vs[best.key][v] = now;
    const ks = Object.keys(said()); if (ks.length > 400) delete S.lsaid[ks[0]];
    last = { key: best.key, tier: best.tier, when: best.when, text }; return text;
  }
  // how many lines each speaker kind has, by tier (writers' report)
  const report = () => { const o = {}; byWho.forEach((L, w) => { o[w] = [0, 0, 0]; L.forEach((l) => { o[w][l.tier] += listOf(l.say).length; }); }); return o; };
  return { pick, report, get last() { return last; }, add: (l) => { lines.push(l); l.key = l.key || ('L' + (lines.length - 1)); l.tier = l.tier != null ? l.tier : Object.keys(l.when || {}).length ? 1 : 0; l.n = Object.keys(l.when || {}).length; listOf(l.who).forEach((w) => { if (!byWho.has(w)) byWho.set(w, []); byWho.get(w).push(l); }); } };
}
