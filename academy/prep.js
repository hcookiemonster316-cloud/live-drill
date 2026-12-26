// Prep on the way (mechanics 500, item 37, Core loop): driving time becomes planning time. On a call you've taken, the
// CAD card offers one prep move: Run the address (game.js, premise history and hazard flags), have dispatch call the
// caller back (you learn how they sound: the way that fits them wears your read mark on arrival), or plan it with your
// partner (they take a job, one wrong answer comes off the first question, and they trust you a little more). One move a
// call, so it's a real pick. Reads the call's rules (talkstate intent), partners.js and the premise row; feeds the
// ways choice (game.js waysChoice), the first question, partner trust and the debrief's Prep row (polish.js).
// Loaded by mechb.js the first time a taken call's CAD card draws; nothing runs on a timer.
import { INTENT } from './gametext.js';
const EFF = { quiet: 'talk', observe: 'observe', direct: 'enforce' }; // the three ways' badges (game.js waysChoice opt.eff) -> the way
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
// what the callback tells you, by the person's state (the same four intents the scene rolls: gametext.js INTENT)
const HEARD = {
  calm: 'Dispatch\'s callback: the caller sounded patient. They just want it handled.',
  nervous: 'Dispatch\'s callback: the caller\'s voice was shaking. They kept apologizing for calling.',
  angry: 'Dispatch\'s callback: the caller was shouting before the line dropped.',
  lying: 'Dispatch\'s callback: the caller\'s story changed between the first call and the callback.'
};
// the plan you made in the car, in each partner's voice (STYLE.md: Walsh plain and dry, Park warm and curious,
// Castillo short and exact); the job they take is the reason a wrong answer comes off the table
const PLAN = {
  walsh: ['Like we said in the car. I watch the side, you do the talking. I\'ll stop you if you wander.', 'Plan holds. You talk, I watch hands. Don\'t make me earn my coffee.'],
  park: ['Okay, like we planned. I\'ve got the details, you\'ve got the person. I wrote the rule down for you.', 'Same plan as the car: you talk, I keep the notes straight. I\'ve got your back on the rules.'],
  castillo: ['As planned. I cover, you lead. I\'ll correct you once if you need it.', 'You lead. I cover. One wrong move and I say so.']
};
const ASKED = 'You had dispatch call the caller back on the way, so you knew how they\'d be before you walked up.';
function partner() { try { const p = pc(); return p && p.VAR && p.VAR.partner ? p.VAR.partner() : null; } catch (e) { return null; } }
function pname(p) { return (p && p.p && p.p.name) || (p && p.k === 'castillo' ? 'Sgt. Castillo' : 'your partner'); }
function radio(w, m) { try { pc().late.radio(w, m); } catch (e) {} }
function fits(c) { return !!(c && c.accepted && !c.ops && !c.deesc && !c.pursuit && !/^Pursuit/.test(c.title || '')); }
// the CAD row: two buttons beside the existing Run the address; once a move is made it says which, and the premise
// button steps aside (CSS: .ccPrep.done ~ .ccPremR)
export function row(H, c, esc) {
  if (!fits(c) || (H.S.calls || 0) < 6) return ''; /* it comes in once the first calls have taught the card (time and place) */ if (c.prep) return done(c, esc); if (c.premH) return ''; /* the address was this call's prep */
  const p = partner();
  return '<div class="ccRow ccPrep"><i>PREP</i><div class="ccPrB"><button type="button" class="ghost" data-prep="ask" title="Dispatch rings the caller: you learn how they sound">Call the caller back</button>' + (p ? '<button type="button" class="ghost" data-prep="plan" title="Plan it with ' + esc(pname(p)) + ': they take a job on scene">Plan with ' + esc(pname(p).split(' ').pop()) + '</button>' : '') + ((H.S.prepN || 0) < 2 ? '<small>One prep move a call. Running the address is the third.</small>' : '') + '</div></div>';
}
function done(c, esc) { return '<div class="ccRow ccPrep done"><i>PREP</i><div class="ccPrem">' + esc(c.prep === 'ask' ? 'Callback requested. You\'ll know how they sound.' : 'Planned with ' + (c.prepWho || 'your partner') + '. They have a job on scene.') + '</div></div>'; }
export function pick(H, c, k) {
  if (!fits(c) || c.prep || c.premH) return false; const p = partner(); if (k === 'plan' && !p) return false;
  c.prep = k; H.stat('prep_' + k); H.beep(880, .05, 'triangle', .03); H.PREM.buzz('tap');
  const S = H.S; S.prepN = (S.prepN || 0) + 1; H.saveS();
  if (k === 'ask') { radio(S.cs, 'Dispatch, can you get the caller back on the line? I want to know how they sound.'); setTimeout(() => radio('Dispatch', 'Copy, calling them back now.'), 900); }
  else { c.prepWho = pname(p).split(' ').pop(); radio(pname(p), (PLAN[p.k] || PLAN.walsh)[S.prepN % 2]); }
  const el = document.querySelector('.ccPrep'); if (el) el.outerHTML = done(c, H.esc);
  return true;
}
// on arrival, once the scene has rolled the person (game.js, right after the partner's read): the line the prep move
// earned, said where the player is already looking (the scene's own dialogue)
export function line(H, c) {
  if (!c || !c.prep || c.prepAt || !c.rules) return null; c.prepAt = 1; const it = c.rules.intent, S = H.S;
  S.prepNote = { k: c.prep, who: c.prepWho || '', at: Date.now() };
  if (c.prep === 'ask') { if (!it || !HEARD[it]) return ['narr', 'Dispatch\'s callback rang out. You go in with what the card says.']; c.prepRead = 1; return ['narr', HEARD[it]]; }
  const p = partner(); if (!p) return null;
  try { pc().PART.remember(null, null, { tone: 'planned the call with me on the way' }); } catch (e) {}
  const pl = PLAN[p.k] || PLAN.walsh; return [p.id, pl[(S.prepN + 1) % 2]];
}
// a call written as one scene (callplay.js build, after the scene has run): the same line, said after the scene's
// first narration, and the same payoff on the scene's own choices: the callback marks the scene's first choice that
// fits the person with your read; the plan takes one wrong answer off the first question
export function scene(H, c, lines) {
  const l = line(H, c); if (!l) return; const i0 = lines.findIndex((x) => x[0] === 'narr'); lines.splice(i0 + 1, 0, l);
  if (c.prep === 'ask' && c.prepRead) { const ch = lines.find((x) => x[0] === 'choice' && Array.isArray(x[1]) && x[1].some((o) => o && o.good) && x[1].some((o) => o && !o.good)); if (ch) ch[1] = ch[1].map((o) => (o && o.good ? Object.assign({}, o, { read: true }) : o)); }
  if (c.prep === 'plan') { const q = lines.find((x) => x[0] === 'q' && x[1] && !x[1].multi && Array.isArray(x[1].opts) && x[1].opts.length > 2); if (q) { const o = Object.assign({}, q[1]), w = o.opts.findIndex((v, i) => i !== o.c); o.opts = o.opts.slice(); o.opts.splice(w, 1); if (w < o.c) o.c--; o.planned = 1; q[1] = o; if (H.S.prepNote) H.S.prepNote.cut = 1; } }
}
// a suggestion from your partner (item 60): on a Priority 1 or 2 call (written as a scene, or the three ways), once a shift, your partner
// names one way through the scene's first real choice. A partner who trusts you (60+) names the one that fits; one who
// doesn't yet is guessing. Take it when it's right and they trust you more for listening; pass on a wrong one and get it
// right yourself and they trust you more for seeing it. Taking a wrong one costs nothing past the choice itself.
// Their face nods on the shift card (juice2.js) when it pays. Reads partners.js and the scene; feeds partner trust.
const SUG = {
  walsh: (t) => '(low) If it were me: ' + t + ' Your call, though.',
  park: (t) => '(whispering) Um. Maybe ' + t.replace(/^([A-Z])(?=[a-z])/, (m) => m.toLowerCase()) + ' I think? You decide.',
  castillo: (t) => '(over the radio) Suggestion: ' + t + ' It\'s yours to make.'
};
export function suggest(H, c, lines) {
  const S = H.S, p = partner(), P = pc(); if (!c || !(c.prio <= 2) || !p || !P || !P.MEM || (S.calls || 0) < 6 || S.ptSugSh === P.MEM.shiftNo) return;
  let i = lines.findIndex((x) => x[0] === 'choice' && Array.isArray(x[1]) && x[1].length >= 2 && x[1].some((o) => o && o.good) && x[1].some((o) => o && !o.good && !o.bye)), wk = null;
  if (i < 0) { /* a call that isn't written as a scene: the three ways (game.js waysChoice), where the way that fits is the person's read */ const it = c.rules && c.rules.intent, best = it && INTENT[it] && INTENT[it].best; i = best ? lines.findIndex((x) => x[0] === 'choice' && Array.isArray(x[1]) && x[1].filter((o) => o && o.eff).length >= 3) : -1; if (i < 0) return; wk = (o) => !!o && EFF[o.eff] === best; }
  const isG = wk || ((o) => !!o && !!o.good), opts = lines[i][1].filter((o) => o && (!wk || o.eff)), tr = P.PART ? P.PART.trust(p.k) : 60, good = opts.filter(isG), pk = tr >= 60 ? (good.find((o) => o.read) || good[0]) /* a call's own moves (approach.js): the right move whose way fits the person */ : opts[Math.floor(Math.random() * opts.length)]; if (!pk) return;
  const yl = (a) => (Array.isArray(a) && Array.isArray(a[0]) && a[0][0] === '@you' && typeof a[0][1] === 'string' ? a[0][1].replace(/^\([^)]*\)\s*/, '') : null), sp = !pk.keepT && typeof pk.t === 'string' && !/^\S*\s*"/.test(pk.t) ? yl(pk.say) || yl(pk.reply) : null; /* polish17 (CI 51953907329): the same rule as game.js spokenT, say or reply, so the partner names the button's own line on the three ways too */ /* the three ways too: their buttons show the line you'd say (polish16, CI 51938821059) */ /* the button will show the line you say (game.js spokenT), so the partner names that line */
  const said = String(sp ? '"' + sp + '"' : pk.t || '').replace(/^[^\w"“]+/, '').replace(/\s+/g, ' ').trim(); if (!said) return; S.ptSugSh = P.MEM.shiftNo; const said1 = /[.!?"”…]$/.test(said) ? said : said + '.';
  lines.splice(i, 0, [p.id, (SUG[p.k] || SUG.walsh)(said.length > 70 ? said.slice(0, 67).replace(/\s\S*$/, '') + '…' : said1)]);
  const where = c.where || 'that call', pay = (w) => { try { P.PART.remember(null, null, { tone: w }); P.VAR.ptFace(true); } catch (e) {} };
  lines[i + 1][1] = lines[i + 1][1].map((o) => (!o ? o : Object.assign({}, o, { fx: (...a) => { const r = o.fx ? o.fx(...a) : undefined; H.stat(o === pk ? 'ptSugTook' : 'ptSugPassed');
    if (o === pk && isG(pk)) pay('took my read at ' + where); else if (o !== pk && isG(o) && !isG(pk)) pay('saw it better than I did at ' + where); return r; } })));
}
// the debrief's Prep row (informs, never scores): what the move bought you
export function note(S) {
  const n = S.prepNote; if (!n || Date.now() - n.at > 6e5) return null; S.prepNote = null;
  return ['🗂', 'Prep', 0, 0, n.k === 'ask' ? ASKED + ' The way that fit them wore your read.' : 'You planned it with ' + (n.who || 'your partner') + ' on the way: they took a job on scene' + (n.cut ? ', one wrong answer came off the question' : '') + ', and they trust you a little more.', 1];
}
