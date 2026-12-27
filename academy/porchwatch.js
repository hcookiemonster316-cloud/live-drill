// The Porch Watch could go too far (journey rec 39), and the allies court the officer they want (owner's call,
// 2026-12-26: every playstyle is catered to; Journey8 below-bar note: only the crews and the groups courted styles).
// Grandma Ruth's watch (story.js flag ruthWatch) grows over the term, and growing pulls it toward doing the police's job:
// a retired mall guard, Glen Haskett, buys vests and flashlights and wants to walk the blocks and ask strangers their
// business. Three beats, a few shifts apart, each a scene with four answers written for it:
//   1. The watch grows (Ruth's living room on Maple Court, forty-one members): settle Glen's patrols. Ruth reads your
//      style first (she courts an observer or a community builder, and a by-the-book officer for Glen).
//   2. The flashlight (the Eastside Community Center, the watch has outgrown the living room): a boy walking home from
//      the bus was followed, or reported for walking, and his mother came to the meeting. If Glen was pushed out in beat
//      one, it was Glen's own patrol, using the watch's name.
//   3. The turning point (on Maple Court, the morning after): where the drift ended decides it. A model watch (their
//      notes, from three porches, close the Birch Lane break-ins), the close call (somebody followed, then stopped and
//      called), or the bad night (members held a man against a car; it was Mr. Albury's grandson, locked out).
// Every answer an officer can stand behind keeps it lawful: observe and report, never detain. The drift is gray: a
// choice that keeps the watch's energy can tip it later, and sending Glen away can make him worse. The ending changes
// the ally for good (factions.js standing and state), the Gazette, a flag the Porch Watch's people read (porchModel,
// porchGone), and leaves a hook (cliff.js pch_*) Ruth answers the next shift.
// Captain Hal courts too (the Co-op, Riverside Marina): a talker for the co-op's meeting, an explorer for the back
// channels on his skiff, anyone for a straight answer about Kittredge's offer. One scene, a hook (pch_hal).
// The Eastside watch meeting (city30.js) is the same watch: how you trained it there counts toward the drift.
// Loop: drive the city -> the city remembers -> your career grows. Reads the flags (ruthWatch), your style
// (playstyle.js), the allies' standing (S.ever.fac); feeds the allies' standing and state, district trust, the
// Kittredge front (fronts.js bump), your file (a slip), RP, the Gazette and the hooks.
// Lazy: truths.js loads it; its check rides the same one-second tick and adds at most one cue a shift, never on a
// shift a power, a group or a crew already spoke to you. Save keys: S.porch, S.hal (not used anywhere else).
import { styles } from './playstyle.js';
import { SEATS } from './rooms.js';
import { MARKS } from './act2.js';

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const GLEN = { name: 'Glen Haskett', icon: '🔦', role: 'Porch Watch, retired mall security', look: { sex: 'm', shirt: '#f59e0b', pants: '#374151', hair: '#d1d5db', skin: '#e0b48f', top: 'vest' } };
const MOM = { name: 'Lorraine Vickery', icon: '👩🏾', role: 'A mother on Birch Lane', look: { sex: 'f', shirt: '#0f766e', pants: '#1f2937', hair: '#111827', skin: '#8d5524' } };
// Ruth reads your style before she asks (the courting): the line, and what a good answer gets that style
export const NOTICE = { observer: 'You notice things, dear. Write the way I do, and teach them to.', community: 'Half of Maple Court knows your name, dear. They\'ll listen to you.',
  book: 'You do things by the rules, dear. Glen could stand to hear some.', talker: 'You talk people down for a living, dear. Talk to Glen.', driver: 'You\'re always first here, dear. Glen wants to be first too. That\'s the trouble.', explorer: 'You walk the blocks nobody walks, dear. So does Glen, now. In a vest.' };
const COURT = ['observer', 'community', 'book']; /* the styles Ruth courts: a good answer from one of them pays Eastside trust on top */
// each beat: where, the setup (by the save), four answers [text, grade, drift, reply, effect], and the close
export const BEATS = [
  { at: 'Maple Court', inside: 1, kick: 'THE PORCH WATCH · IT GROWS',
    set: () => [['narr', 'Grandma Ruth\'s living room. Forty-one members now, folding chairs out onto the porch, and a box of orange vests by the door.'],
      ['glen', 'Glen Haskett. Twenty-two years mall security. Vests, flashlights, two-hour walks after dark. We ask anybody who doesn\'t belong what their business is.'],
      ['ruth', 'Glen has vests. I have lemon bars. Settle it for us, dear. They\'ll listen to a uniform.'], ['@think', 'Forty-one people who want to help. One of them wants to do your job.']],
    opts: [['Walk in pairs, phones out: watch, write, call.', 'good', 0, [['glen', 'Pairs. Phones. No asking. (he does not love it) Fine. We walk and we write.']]],
      ['Keep it to porches. No vests, no walking.', 'mixed', 0, [['glen', 'Porches. Then I\'ll walk on my own time, with men who want to.'], ['narr', 'He takes the box of vests with him. Four men follow him out.']], 'out'],
      ['Offer a night on what to watch and how to call.', 'good', -1, [['ruth', 'A class! With a uniform! I\'ll make two trays.'], ['glen', 'A class. (a long pause) I suppose I could learn the radio codes.']]],
      ['Let them ask strangers what they\'re doing here.', 'mixed', 2, [['glen', 'That\'s all I wanted. A polite question. (he hands out vests before you finish)'], ['@think', 'A polite question, from a man in a vest, at night. It won\'t stay polite.']]]],
    close: { good: 'Write what you see, call, don\'t chase. Rule one and two, dear. I\'ll add you as rule three.', mixed: 'Glen means well. So does a dog that runs into traffic.' } },
  { at: 'Eastside Community Center', inside: 1, kick: 'THE PORCH WATCH · THE FLASHLIGHT',
    set: (P) => [['narr', 'The watch meets in the Community Center gym now. Sixty chairs. In the front row, a woman nobody brought lemon bars for.'],
      ['mom', P.glen === 'out' ? 'Lorraine Vickery. Three men in orange vests followed my son home from the bus Tuesday night, with flashlights. They said they were the watch.' : P.d >= 1 ? 'Lorraine Vickery. Two of your members followed my son home from the bus Tuesday night, with flashlights. He\'s fifteen.' : 'Lorraine Vickery. Somebody here called the police on my son Tuesday night. For walking home from the bus. He\'s fifteen.'],
      ['ruth', P.glen === 'out' ? 'That was Glen\'s bunch, dear. He\'s using our name. We call, we don\'t chase. He knows that.' : 'Marcus Vickery. I\'ve known that boy since he was in a stroller, and nobody here asked me.'],
      ['@think', P.glen === 'out' ? 'Nobody broke a law yet. Following a kid in the dark is how somebody does.' : 'The watch did what it does. The question is what it was watching for.']],
    opts: [['Ask Ms. Vickery to tell the room how it felt.', 'good', -1, [['mom', 'Like he was a stranger on his own street. (the gym is quiet) He wants to quit taking the bus.'], ['narr', 'Afterward, three members ask her to join. She says she\'ll think about it. She takes a lemon bar.']]],
      ['Remind them: report what someone does, not who.', 'good', -1, [['ruth', '"What someone does, not who." (she writes it on the whiteboard) That\'s rule four. Glen would hate it.']]],
      ['Say the watch did what it was trained to do.', 'mixed', 1, [['mom', 'Then train it better. (she leaves before the coffee)'], ['@think', 'You defended the watch. You didn\'t defend what it was watching for.']]],
      ['Leave it to Ruth. It\'s her watch, not mine.', 'mixed', 1, [['ruth', 'It\'s my watch. It\'s your street, dear. (she looks older than she did last month)']]]],
    alt: [2, ['Warn Glen on the record: following ends badly.', 'good', -1, [['narr', 'You find Glen in the lot, loading flashlights into his trunk. You write it down while he watches you write it.'], ['glen', 'On the record. (he reads your notebook upside down) I heard you, officer.']], 'warned']],
    close: { good: 'Sixty chairs, dear, and one of them was empty because of us. Not again.', mixed: 'I thought I knew what we were for. I\'ll have to think about it.' } },
  { at: 'Maple Court', inside: 0, kick: 'THE PORCH WATCH · THE MORNING AFTER',
    end: (P) => (P.d >= 2 || (P.glen === 'out' && P.d >= 1) ? 'bad' : P.d <= -1 ? 'model' : 'close'),
    set: (P, e) => e === 'model' ? [['narr', 'Maple Court, the morning after. Two detective cars at the curb, and Ruth on her porch with three notebooks open.'],
        ['ruth', 'Gray van, plate starts 4K, two a.m., three porches. Same as the Birch Lane break-ins. We called. We didn\'t chase, dear.'], ['narr', 'The detectives have a name by noon. They want to know who taught the watch to write like that.']]
      : e === 'bad' ? [['narr', 'Maple Court, the morning after. A cracked side mirror on the curb, a phone video on every porch, and Mr. Albury on his steps in his robe.'],
        ['narr', (P.glen === 'out' ? 'Glen Haskett\'s men' : 'Two watch members') + ' held a young man against a car at midnight for climbing in a window. It was Theo Albury, locked out of his grandfather\'s house.'],
        ['ruth', 'He used to sell me raffle tickets, dear. They put him on the hood of a car.']]
      : [['narr', 'Maple Court, the morning after. Ruth on her porch, a notebook open, and a member who won\'t look up from his coffee.'],
        ['ruth', 'Dale followed a man two blocks last night. Then he stopped and called, dear. The man had a pry bar.'], ['@think', 'He stopped. He almost didn\'t.']],
    opts: { model: [['Put the watch\'s notes in my report, by name.', 'good', [['ruth', 'By name? Mine? (she sits down) Forty years of notebooks, dear. Somebody finally read one.']]],
        ['Ask the academy to have Ruth teach a class.', 'good', [['ruth', 'Me, at the academy. I\'ll need a new cardigan. And a bigger whiteboard.']]],
        ['Ask the detectives to thank the watch themselves.', 'good', [['narr', 'The detective sergeant comes to the porch himself. Ruth makes him wait while she finds the good plates.']]],
        ['Tell the Ledger it was good police work: mine.', 'slip', [['ruth', 'Yours. (she closes the notebook) That\'s all right, dear. I\'m used to it.'], ['@think', 'Being ignored is the one thing she fears. You just did it in print.']]]],
      bad: [['Take statements and send the holding to detectives.', 'good', [['narr', 'Every porch, every video, Theo\'s wrist. The detectives take it from there. Holding a man against a car isn\'t watching.']]],
        ['Ask Ruth to keep the porches and end the walks.', 'good', [['ruth', 'Porches. Notebooks. No more vests, dear. (she puts the box out with the recycling)']]],
        ['Sit with the Alburys and take their side of it.', 'good', [['narr', 'Mr. Albury talks for an hour. Theo talks for a minute. Both of them are in your report, in their own words.']]],
        ['Let it go. Nobody was really hurt, after all.', 'slip', [['@think', 'A man was held against a car by people who had no right to. That goes in a report, every time. You didn\'t write one.']], { what: 'Left a detention by watch members on Maple Court out of any report.', out: 'Neglect of duty, written reprimand.' }]],
      close: [['Tell Dale he did it right, in front of everyone.', 'good', [['narr', 'Dale looks up from his coffee. By Thursday it\'s the story the whole watch tells.']]],
        ['Remind them two blocks was two blocks too far.', 'good', [['ruth', 'Two blocks too far. (she writes it in the margin) He\'ll hear it from me too, dear.']]],
        ['Ask Ruth to put "we call" on every porch.', 'good', [['ruth', 'Little signs! I\'ll have Marcus paint them. He\'s good with letters.']]],
        ['Say next time Dale should just grab the guy.', 'slip', [['ruth', 'Grab him? (she stares) Dear, that\'s Glen talking.'], ['@think', 'A civilian grabbing a man with a pry bar is how a watch ends at a funeral.']]]] },
    gz: { model: ['Porch Notes Close Break-Ins', 'Three Maple Court notebooks, a plate and a time: detectives credit the Porch Watch.'], bad: ['Watch Members Hold Wrong Man', 'Maple Court\'s watch disbands after members held a resident against a car.'], close: ['A Watch That Called', 'A Maple Court member followed a man, then stopped and called. Police made the arrest.'] },
    close: { model: 'We call. We don\'t chase. Put it on a sign, dear. Put it on my headstone.', bad: 'I closed the notebook, dear. Forty years. Maybe I\'ll open it again for Theo.', close: 'We called. We didn\'t chase. Mostly. Mostly is what I\'m working on.' } }];
// Captain Hal courts (the Co-op): his notice, and the scene
export const HAL = { at: 'Riverside Marina', notice: { talker: 'You can talk to anybody. The co-op meets Thursday and nobody there can talk to anybody.', explorer: 'You go where the road stops. The river\'s the same, past the second bend.', book: 'You do it straight. I need straight about this offer.', observer: 'You see weather coming before the rest of us. This is weather.', community: 'Half my captains know you by name. That\'s a start.', driver: 'You get here fast. The tide doesn\'t care, but I do.' },
  set: [['narr', 'The bait shop behind the marina office. Nets drying on the rail, a hand-painted sign half finished, and a folder with a heron logo on Hal\'s desk.'],
    ['hal', 'Kittredge Bay Partners want slip nine and the four beside it. Cash. Wind\'s turning, and half my captains want to sell before it does.']],
  opts: [['Speak at Thursday\'s meeting: how to report pressure.', 'good', 'talker', [['hal', 'Thursday. Bring your voice, they\'ll bring theirs. (he writes your name on the agenda, first)']]],
    ['Ride the back channels with him on the skiff.', 'good', 'explorer', [['hal', 'Dawn, then. Past the second bend there\'s a dock nobody\'s supposed to know about. Kittredge knows.']]],
    ['Tell him to take the offer to a lawyer first.', 'good', 'book', [['hal', 'A lawyer. For a fisherman. (he laughs, then picks up the phone) All right.']]],
    ['Promise him the department will stop Kittredge.', 'mixed', '', [['hal', 'You can\'t promise that. (he says it kindly) But I\'ll remember you wanted to.']]]],
  close: { good: 'Fish don\'t vote, but my captains do. Come Friday, there\'s a fry.', mixed: 'Weather\'s weather. We\'ll see.' } };

// a model watch puts its motto on Maple Court for good (the street signs and the full map: S.ever.place, act2.js MARKS)
export const SIGN = { k: '1:Maple Court', sign: 'WE CALL', sub: 'WE DON\'T CHASE', col: '#86efac', why: 'The Porch Watch', ox: -3.5 }; /* off the door, where Ruth and the regulars stand (coordinator, j14 shot) */
export function installPorch(H) {
  const weCall = () => { const e = (H.S.ever = H.S.ever || {}); e.place = e.place || {}; if (e.place[SIGN.k]) { if (e.place[SIGN.k].why === SIGN.why && e.place[SIGN.k].ox == null) e.place[SIGN.k].ox = SIGN.ox; return; } /* a sign placed before it moved off the regulars' spot */ e.place[SIGN.k] = { sign: SIGN.sign, sub: SIGN.sub, col: SIGN.col, why: SIGN.why, ox: SIGN.ox }; MARKS.push({ q: 'ever:' + SIGN.k + ':' + SIGN.sign, ever: 1, px: 1, d: 1, at: 'Maple Court', text: SIGN.sign, sub: SIGN.sub, col: SIGN.col, ox: SIGN.ox }); };
  if ((H.S.flags || {}).porchModel) weCall(); /* saves that ended a model watch before the sign existed */
  const S = H.S, P = () => (S.porch = S.porch || { n: 0, d: 0, k: [] }), now = () => shiftNow(S);
  const flag = (k) => !!(S.flags || {})[k], fac = () => ((S.ever = S.ever || {}).fac = S.ever.fac || {});
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(S.cst) || P().sh === n || (S.hal || {}).sh === n; }; /* one scene a shift across powers, groups, crews and allies */
  const ready = () => { const p = P(), n = now(); return flag('ruthWatch') && p.n < 3 && n >= 9 && (p.n === 0 || n >= (p.sh || 0) + 3); };
  const halReady = () => !S.hal && now() >= 9;
  const sp = (id) => { const F = id === 'glen' ? GLEN : id === 'mom' ? MOM : null; return F && H.sayAs ? H.sayAs('pch_' + id, F) : id; };
  const sub = (L) => L.map((l) => [l[0] === 'glen' || l[0] === 'mom' ? sp(l[0]) : l[0], l[1]]);
  // the Eastside watch meeting (city30.js, S.c30.w[1]) is Ruth's watch too: a watch you trained to report pulls it back a step, one you told to follow or hold people pushes it on
  const eff = (p) => { const t = ((((S.c30 || {}).w) || {})[1] || {}).t; return Object.assign({}, p, { d: (p.d || 0) + (t === 'trained' ? -1 : t === 'loose' ? 1 : 0) }); };
  const opts = (b, p) => { const o = BEATS[b].opts; if (Array.isArray(o)) { const L = o.slice(); const al = BEATS[b].alt; if (al && p.glen === 'out') L[al[0]] = al[1]; return L; } return o[BEATS[2].end(p)]; };
  function scene(at) { const p = eff(P()), b = p.n, B = BEATS[b], e = b === 2 ? B.end(p) : null, L = opts(b, p), stl = styles(S)[0], s = { k: null };
    const pre = b === 0 && stl && NOTICE[stl] ? [['ruth', NOTICE[stl]]] : [];
    const lines = sub(pre.concat(B.set(p, e))).concat([['choice', L.map((o, k) => ({ t: o[0], keepT: 1, fx: () => { s.k = k; }, reply: sub(b === 2 ? o[2] : o[3]) }))]]);
    const set = b === 2 && e === 'bad' ? sub(B.set(p, e)) : null, sig = globalThis.__pcScene; // the morning after, staged (scene recs 411, 412): the bad night is told on the cadet's face; the model watch's sign goes up after
    const talk = (shown) => H.dialogue(shown === true && set ? lines.slice(pre.length + set.length) : lines, () => { if (s.k == null) return; finish(b, s.k, L, e, stl); H.dialogue(sub([['ruth', b === 2 ? B.close[e] : B.close[L[s.k][1] === 'good' ? 'good' : 'mixed']]]), () => { if (b === 2 && e === 'model' && sig && H.beat) H.beat(() => sig('sig:porch:model', () => {}), { after: 3, key: 'sigmodel' }); }, { kicker: B.kick, ts: ts(B) }); }, { kicker: B.kick, focus: at, ts: ts(B) });
    if (set && sig) sig('sig:porch:bad', talk, { lines: set }); else talk(); }
  const ts = (B) => ({ kind: 'talk', place: B.at, mood: 'tense', cast: {} });
  function finish(b, k, L, e, stl) { const p = P(), o = L[k], f = fac(), pc = f.porch || { s: 0, st: 'ally' }, g = o[1]; p.k[b] = k; p.sh = now(); p.n = b + 1; p.p = 0;
    if (b < 2) { p.d += o[2]; if (o[4]) p.glen = o[4]; }
    let rp = g === 'good' ? 25 : g === 'mixed' ? 15 : 5, trust = 0;
    if (b === 0 && g === 'good' && COURT.indexOf(stl) >= 0) { trust += 4; rp += 10; } /* Ruth courted your style, and you answered it */
    if (b === 2) { p.end = e; S.flags = S.flags || {}; if (e === 'model') { S.flags.porchModel = 1; pc.s = Math.min(3, pc.s + 2); trust += 6; weCall(); } else if (e === 'bad') { S.flags.porchGone = k === 1 ? 0 : 1; if (k === 1) S.flags.porchSmall = 1; pc.s = Math.max(-3, pc.s - 2); pc.st = k === 1 ? 'ally' : 'split'; trust -= 3; } else { pc.s = Math.min(3, pc.s + 1); trust += 2; }
      if (g === 'slip') { pc.s = Math.max(-3, pc.s - 1); if (o[3]) { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - 6); (c.file = c.file || []).push({ id: 'pch_bad', kind: 'neglect', sev: 1, what: o[3].what, owned: true, ans: 'owned', out: o[3].out, sh: p.sh, when: Date.now() }); } }
      const G = (S.gzB = S.gzB || []), gz = BEATS[2].gz[e]; if (!G.some((x) => x[0] === gz[0])) { G.push(gz.slice()); while (G.length > 3) G.shift(); } rp += 20; }
    else if (g === 'good') pc.s = Math.min(3, pc.s + (b === 1 ? 1 : 0));
    pc.sh = p.sh; f.porch = pc;
    if (trust) { const W = H.W && H.W(), d = W && W.did != null ? W.did : 1; S.trust = S.trust || {}; S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + trust)); }
    if (H.award) H.award(rp, b === 2 ? 'the Porch Watch, the morning after' : 'the Porch Watch'); if (H.stat) H.stat('porchBeat'); if (H.buzz) H.buzz(g === 'slip' ? 'bad' : 'ok');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('pch_' + (b + 1), { k, e, glen: p.glen }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'pchq' });
    if (H.saveS) H.saveS(); }
  function halScene(at) { const stl = styles(S)[0], s = { k: null }, lines = (stl && HAL.notice[stl] ? [['hal', HAL.notice[stl]]] : []).concat(HAL.set).concat([['choice', HAL.opts.map((o, k) => ({ t: o[0], keepT: 1, fx: () => { s.k = k; }, reply: o[3] }))]]);
    H.dialogue(lines, () => { if (s.k == null) return; const o = HAL.opts[s.k], f = fac(), c = f.coop || { s: 0, st: 'ally' }, fit = o[2] && o[2] === stl; S.hal = { k: s.k, sh: now(), fit: fit ? 1 : 0 };
      if (o[1] === 'good') c.s = Math.min(3, c.s + (fit ? 2 : 1)); c.sh = now(); f.coop = c;
      if (o[1] === 'good' && s.k !== 1) { try { globalThis.__pc.UC.FR.bump(2, -1, 'the co-op knows how to answer Kittredge'); } catch (e) {} }
      if (H.award) H.award(o[1] === 'good' ? (fit ? 35 : 25) : 15, 'the Co-op'); if (H.stat) H.stat('halCourt'); if (H.buzz) H.buzz('ok');
      const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('pch_hal', { k: s.k }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'pchh' }); if (H.saveS) H.saveS();
      H.dialogue([['hal', HAL.close[o[1] === 'good' ? 'good' : 'mixed']]], () => {}, { kicker: 'THE CO-OP', ts: { kind: 'talk', place: HAL.at, mood: 'warm', cast: {} } }); },
    { kicker: 'THE CO-OP · SLIP NINE', focus: at, ts: { kind: 'talk', place: HAL.at, mood: 'tense', cast: {} } }); }
  // who is in the room: Ruth (and Glen, or Ms. Vickery) for an inside beat, Hal at the marina, from the cue to the end of the shift
  let pend = null;
  SEATS.push((I, lot) => { const p = P(), nm = lot && lot.name, today = p.sh === now() && p.n > 0;
    if (pend === 'hal' || (S.hal && S.hal.sh === now())) { if (nm === HAL.at) return [{ id: 'pch_hal', name: 'Captain Hal', icon: '⚓', at: [[7, 6], [8, 7]], act() { if (S.hal) H.dialogue([['hal', 'Wind\'s fair. Thursday, then.']], () => {}, { kicker: 'THE CO-OP', focus: [this.x, this.y] }); else halScene([this.x, this.y]); } }]; }
    const b = today ? p.n - 1 : p.n, B = BEATS[b]; if (!B || !B.inside || nm !== B.at || !((pend === 'porch' && ready()) || today)) return null;
    const out = [{ id: 'pch_ruth', name: 'Grandma Ruth', icon: '🧶', at: [[8, 6], [9, 7]], act() { if (today) H.dialogue([['ruth', 'Lemon bar for the road, dear. Take two.']], () => {}, { kicker: 'THE PORCH WATCH', focus: [this.x, this.y] }); else scene([this.x, this.y]); } }];
    const x = b === 0 ? GLEN : MOM; out.push({ id: 'pch_' + (b === 0 ? 'glen' : 'mom'), name: x.name, icon: x.icon, look: x.look, at: [[10, 6], [11, 7]], act() { out[0].act.call(this); } }); return out; });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(), p = P(); let ch = false;
    if (p.n > 0 && !p.p && n > p.sh) { p.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('porch:' + p.n) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'pcha' + p.n }); }); }
    if (S.hal && !S.hal.p && n > S.hal.sh) { S.hal.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('porch:hal') : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'pchah' }); }); }
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => (c.id === 'pch' && !ready()) || (c.id === 'pchh' && !halReady())).forEach((c) => C.drop(c));
    if (W && W.did != null && !W.inside && C && shown !== n && !busy()) { const G = globalThis.__pc;
      const want = W.did === 1 && ready() ? 'porch' : W.did === 2 && halReady() ? 'hal' : null, at = want === 'porch' ? BEATS[p.n].at : want === 'hal' ? HAL.at : null, l = at && (W.lots || []).find((x) => x.name === at && x.door);
      if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = n; pend = want; ch = true; const id = want === 'hal' ? 'pchh' : 'pch', outside = want === 'porch' && !BEATS[p.n].inside;
        if (!C.list.some((c) => c.id === id)) C.add({ id, x: l.door[0] + .5, y: l.door[1] + 1.4, icon: want === 'hal' ? '⚓' : '🧶', label: want === 'hal' ? 'Captain Hal wants a word, inside' : outside ? 'Grandma Ruth is waiting on her porch' : 'Grandma Ruth wants a word, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false,
          act: () => { if (outside) { C.list.filter((c) => c.id === 'pch').forEach((c) => C.drop(c)); scene([l.door[0] + .5, l.door[1] + 1.4]); } else if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, halScene, finish, ready, halReady };
}
