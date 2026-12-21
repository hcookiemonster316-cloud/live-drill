// What you passed by comes back (owner, 2026-12-21, through the interact worker: the city only noted a passed cue in the
// end-of-watch log and block trust). A shift or more later, your partner brings it up in the car, in their own voice,
// fairly and plainly: who it was, where, and how it came out without you. Never a scold and never a pop-up: it waits as
// the car-talk chip (cartalk.js), and plays only if you tap it, like any story. Once per thing passed, one a shift.
// Kinds come from cues.js S.passed: a flagger (lost visitor, found wallet, a hole by the bus stop), a rumor or a tip,
// a regular waving you over, something worth a look.
// Loop: drive the city -> the city remembers. Reads S.passed (cues.js) and the partner riding with you; feeds car talk
// and the stats. Cheap: a filter over at most twenty entries when the chip is shown.
const G = (k) => (k === 'flag' ? 'flag' : k === 'rumor' || k === 'lead' ? 'tip' : k === 'wave' ? 'wave' : 'look');
// what it was, said the partner's way: {who} is the flagger, {name} the regular, {thing} what you could have looked at
const WHAT = { flag: 'the {who} who waved us down', tip: 'the person who wanted to tell you something', wave: '{name}, waving you over', look: '{thing}' };
const HOOK = {
  walsh: ['{When}, near {where}. {What}. You remember?', 'Been meaning to say. {What}, near {where}.', 'You saw {what} {when}, by {where}. I saw you see it.', 'Near {where}, {when}. {What}. We kept rolling.', 'Small thing. {What}, near {where}. {When}.'],
  park: ['Okay, so. {When}. {What}, near {where}?', 'Can I bring something up? {What}. By {where}.', 'I keep thinking about {what}. Near {where}. {When}.', '{When}, by {where}. {What}. Did you see that?', 'Quick thing. {What}. Near {where}. You remember?'],
  castillo: ['{When}. {What}, near {where}.', '{What}. Near {where}. You saw it.', 'Near {where}, {when}. {What}. We drove on.', 'One thing from {when}. {What}, by {where}.', 'You passed {what}. Near {where}.'] };
// your answer: plain, honest, in a few words
const YOU = ['> I saw it. I had the next call on my mind.', '> Yeah. I should have stopped.', '> I wasn\'t sure it was for me.', '> I remember. I let it go.', '> I saw. I didn\'t want to get pulled off.'];
// how it came out without you, by what it was ({out} for a flagger is their own ending)
const OUT = {
  lost: ['they asked a bus driver instead and got there late', 'a clerk walked them to Founders Plaza', 'they found it on their own, forty minutes later', 'a kid on a bike pointed the way', 'they gave up and took a cab'],
  wallet: ['the jogger left it with the bank on the corner', 'it got turned in at the station the next morning', 'the jogger mailed it to the address on the ID', 'the owner got it back two days later, cash gone', 'it sat in a coffee shop lost-and-found a day'],
  hole: ['public works fixed it after somebody else called', 'a kid turned an ankle in it the next morning', 'it\'s still there, with a traffic cone in it now', 'the bus rider called it in themselves, twice', 'somebody put a pallet over it, which is worse']
};
const TAIL = {
  walsh: { flag: ['Well. {Out}. Nobody died.', 'Turns out {out}. They didn\'t need us. They wanted us.', '{Out}. Next one, we stop. Thirty seconds.', 'Heard {out}. That\'s on both of us.', 'Anyway. {Out}. People remember who stops.'],
    tip: ['They told the counter lady instead. It was about the car break-ins.', 'Whatever it was, the block heard it before we did.', 'They\'ll tell somebody. Better if it\'s us.', 'Rumors go stale fast. That one did.', 'The guy looked at me like we owed him a minute. We kind of did.'],
    wave: ['{Name} asked me if you were mad. Took me a second.', '{Name} said you looked busy. That\'s the nice version.', 'Say hi to {name} next time. It costs nothing.', '{Name} had something to show you. Still does, probably.', 'People like {name} are how you hear things. Just saying.'],
    look: ['It was gone the next day. Somebody else got it.', 'Probably nothing. Probably. Now we\'ll never know.', 'I\'d have looked. I\'m nosy. It\'s a good trait out here.', 'Next time, a quick look. Costs a minute.', 'You noticed it. That part you did right.'] },
  park: { flag: ['So, {out}. I looked it up. I couldn\'t not.', 'Turns out {out}. Which is fine. Mostly fine.', '{Out}. I wrote it down. I write everything down.', 'Okay so {out}. Next time I\'ll say something sooner.', 'I found out {out}. I feel like we could have helped.'],
    tip: ['They told me after shift, actually. It was about a car. A real lead, maybe.', 'I asked around. Nobody knows what they wanted. That bugs me.', 'They were waving at us for a full block. I counted. Sorry.', 'I think it was about the corner store. Maybe. I don\'t know.', 'Tips don\'t wait. That\'s my new rule. I made it up.'],
    wave: ['{Name} asked me where you were going so fast. I said a call. It was not a call.', '{Name} brought cookies to the station. For you. I ate one. Two.', 'Okay so {name} likes you. Just so you know.', '{Name} said hi. Well, tried to.', 'Next time we stop for {name}. I\'ll remind you. I have a list.'],
    look: ['I went back on my break. It was gone.', 'I think it was something. My gut says something. My gut is often wrong.', 'You saw it first. I saw you see it. Then we left.', 'Next time, look. I\'ll hold the radio.', 'Probably nothing. I put it in my notes anyway.'] },
  castillo: { flag: ['{Out}. That is what passing costs. Sometimes it costs nothing.', '{Out}. The block saw us go by.', 'You saw them. You chose. {Out}.', 'For the record, {out}.', '{Out}. Next time, stop or say why.'],
    tip: ['The tip went to someone else. It was about the break-ins.', 'People talk to the officers who stop.', 'It may have been nothing. You won\'t know.', 'A tip passed is a tip lost.', 'They won\'t wave twice.'],
    wave: ['{Name} noticed. People like {name} keep a beat honest.', '{Name} asked after you. Stop next time.', 'A wave is a regular choosing you. Answer it.', '{Name} will wave again. Probably.', 'That was {name}. Remember the name.'],
    look: ['It was gone the next day.', 'You saw it. That is half of it.', 'Looking takes a minute. You had a minute.', 'Probably nothing. Probably is not a report.', 'Next time, look.'] } };
const fill = (t, e, sh0) => { const who = String(e.label || '').replace(/^Help: the /, '') || 'person', thing = String(e.label || 'something').replace(/^Look: /, '').replace(/^Look around$/, 'a corner worth a look').toLowerCase(), name = e.name || 'Your regular', out = e.fk && OUT[e.fk] ? OUT[e.fk][e.oi % OUT[e.fk].length] : 'it worked out without us', what = WHAT[G(e.k)].replace('{who}', who).replace('{name}', name).replace('{thing}', thing), cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const when = e.sh === sh0 - 1 ? 'last shift' : 'a few shifts back';
  return t.replace(/\{When\}/g, cap(when)).replace(/\{when\}/g, when).replace(/\{What\}/g, cap(what)).replace(/\{what\}/g, what).replace(/\{where\}/g, e.where || 'the corner').replace(/\{Out\}/g, cap(out)).replace(/\{out\}/g, out).replace(/\{Name\}/g, name).replace(/\{name\}/g, name); };
export const PASSBACK = { HOOK, YOU, OUT, TAIL, WHAT };
export function installPassBack(H) {
  const S = H.S, sh = () => (H.shift ? H.shift() : 0), r = (n) => Math.floor(Math.random() * n);
  // the one waiting: from an earlier shift, not yet brought up, at most one a shift
  function next() { if (S.pbSh === sh()) return null; const L = (S.passed || []).filter((e) => !e.said && e.sh < sh()); return L.length ? L[L.length - 1] : null; }
  // the conversation for this partner (k: walsh, park, castillo); the same one until it's been told
  function story(k) { const e = next(); if (!e || !HOOK[k]) return null; if (e.oi == null) e.oi = r(5); if (e.pi == null) e.pi = [r(5), r(5), r(5)]; const g = G(e.k);
    return { key: 'pass', pass: e, hook: fill(HOOK[k][e.pi[0]], e, sh()), lines: [YOU[e.pi[1]], fill(TAIL[k][g][e.pi[2]], e, sh())], back: 'Anyway. Where was I.' }; }
  function told(e) { if (!e) return; e.said = sh(); S.pbSh = sh(); if (H.stat) H.stat('passBack'); if (H.saveS) H.saveS(); }
  return { next, story, told };
}
