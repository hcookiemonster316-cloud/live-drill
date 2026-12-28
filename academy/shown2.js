// Shown, not told (satisfaction list, the mechanics share; Mech-AB). Payoffs that were a chip, a toast or a line of text
// become something you see where you are already looking:
//  94  Dispatch's voice follows your record: once a shift, after a call you cleared well, the district's dispatcher has a
//      word for you in their own voice that matches how the district sees you: warm, with a joke, when its trust in you
//      is high; flat and clipped when trust is low or you're on notice (conduct.js), and a sergeant listening.
//  87  A pursuit you terminated is closed later on the radio by another unit, safely.
//  58  The style bonus shows on the city: people who saw a call cleared your way raise a hand, a kid copies your stance.
// Loop: take a call -> the city remembers (the district's trust and your conduct record, read here) -> the radio. Reads
// the weave's call event, district trust (S.trust), conduct (S.cond); feeds the radio log and the stats How to Play counts
// (dispWarm, dispCool). Pacing: one beat a shift through PACE.beat, never on a call. Cheap: nothing per frame.
// (53 and 54, the partner's hand and the fist bump, play on the stage's sprites: moment.js, Mech-AC.)
const pc = () => globalThis.__pc || {};
export function installShown2(H) {
  const S = H.S, X = () => (S.s2 = S.s2 || {}), sh = () => (pc().MEM ? pc().MEM.shiftNo : 0);
  const stat = (k) => { try { (H.stat || pc().stat)(k); } catch (e) {} }, buzz = (k) => { try { pc().PREM.buzz(k); } catch (e) { try { H.buzz && H.buzz(k); } catch (e2) {} } };

  // ---------- 94: dispatch's voice follows your record ----------
  const TONE = {
    velvet: { warm: ['Code 4, baby. That is how my cadet does it.', 'Copy, sugar. Keep that up and I will start saving you the good coffee.', 'Clean as a whistle. Do not let it go to your head, it is already big enough.'], cool: ['Copy.', 'Copy. Noted.', 'Copy. Sergeant is listening {when}.'] },
    disp_drummond: { warm: ['Code 4. That is three for three on my count, and I count everything.', 'Copy. You keep my numbers tidy. I like you.', 'Logged. Your board is the only neat thing on my screen.'], cool: ['Copy. Logged.', 'Logged.', 'Copy. Sergeant asked for your times {when}.'] },
    disp_coleman: { warm: ['Copy, and thank you for the whole sentence. Riverside appreciates you.', 'Code 4. The river\'s quiet and so are you. Nice work out there.', 'Copy. I told the day desk about that one. They said show-off.'], cool: ['Copy.', 'Copy, unit.', 'Copy. Keep it short {when}.'] },
    disp_sloane: { warm: ['Copy. Short and calm. My favorite kind of {shift}.', 'Code 4. You are the only unit that does not make me reach for the aspirin.', 'Copy. Quiet one. I owe you a vending machine coffee.'], cool: ['Copy.', 'Copy. Clear.', 'Copy. Watch commander is on the channel.'] },
    disp_benavides: { warm: ['Copy, and so entered for the record. The record approves.', 'Code 4. If the court reporters heard you, they would weep with joy.', 'Copy. Clean enough to read back in open court. I mean that kindly.'], cool: ['Copy. For the record.', 'Entered.', 'Copy. Your traffic goes in the file {when}.'] } };
  // the clock in the line follows the game's clock: this morning, this afternoon, this evening, tonight
  const when = (t) => { const h = pc().hourNow ? pc().hourNow() : 12, w = h >= 5 && h < 12 ? 'this morning' : h < 17 && h >= 12 ? 'this afternoon' : h >= 17 && h < 21 ? 'this evening' : 'tonight'; return t.replace(/\{when\}/g, w).replace(/\{shift\}/g, w === 'tonight' ? 'night' : 'shift'); };
  function toneOf() { const p = pc(), d = p.W && p.W.did, t = d == null ? 50 : ((S.trust || {})[d] == null ? 50 : S.trust[d]); const C = S.cond || {}, notice = (C.pending || []).length || (C.debuffs || []).length;
    return notice || t < 35 ? 'cool' : t >= 70 ? 'warm' : null; }
  function onCall(c, res) { if (!c || c.ops) return; const Z = X(), n = sh(); if (Z.tone === n) return; const good = c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)); const tier = toneOf(); if (!tier || (tier === 'warm' && !good)) return;
    const p = pc(); if (!p.PACE || !p.dispatcher) return; Z.tone = n; H.saveS && H.saveS();
    p.PACE.beat(() => { try { const D = p.dispatcher(), L = (TONE[D.k] || TONE.velvet)[tier], i = (Z.tn = (Z.tn || 0) + 1) % L.length; p.late.radio(D.label, when(L[i])); stat(tier === 'warm' ? 'dispWarm' : 'dispCool'); if (tier === 'warm') buzz('tap'); } catch (e) {} }, { key: 's2tone', after: 6 }); }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }

  // ---------- 58: the style bonus shows on the city (Mech-AC) ----------
  // A call you cleared in your own style (builds.js: the way your build is known for, taken on the call) is seen: up to
  // three people near you stop and turn to you with a small raised hand, and a kid nearby copies your stance for a few
  // seconds (the talker's open hands, the observer's folded arms, by the book's hand on the belt).
  // Once a shift at most, a pacing beat after the call, on the street where you're already looking. Peds' own cached
  // gesture poses (interact.js's gest), nothing new drawn.
  const WAYOF = { talker: 'talk', observer: 'observe', book: 'enforce' }, STANCE = { talker: 'hold', observer: 'cross', book: 'hip' };
  function styleSeen(st) { const p = pc(), P = p.P, peds = p.peds || []; if (!P || p.inside || P.inCar) return 0; const tn = performance.now(), d = (q) => Math.hypot(q.x - P.x, q.y - P.y);
    const near = peds.filter((q) => q && !q.dog && !q.flag && !q.wave && d(q) < 9 && d(q) > 1.2).sort((a, b) => d(a) - d(b)); const kid = near.find((q) => q.kid || q.age === 'teen'), grown = near.filter((q) => q !== kid).slice(0, 3);
    const face = (q) => { q.face = (P.x - P.y) - (q.x - q.y) >= 0 ? 1 : -1; q.wait = Math.max(q.wait || 0, 2.4); };
    grown.forEach((q, i) => { setTimeout(() => { face(q); q.gest = 'raise'; q.gestT = performance.now() + 1500; }, 250 + i * 260); });
    const SAY = { talker: ['(open hands, just like you) Like this? Nice and calm?', '(copying your open hands) Okay. Okay. Let\'s all talk about it.'], observer: ['(arms folded, squinting like you) I\'m noticing stuff.', '(folds arms, looks around slowly) I see everything.'], book: ['(thumb in a belt loop, like you) By the book. Right?', '(hand at the hip, chin up) Policy says.'] };
    const who = kid || grown[0]; if (who && globalThis.__pcShown && globalThis.__pcShown.bark) { const L = SAY[st] || SAY.talker, Z = X(); Z.sayN = (Z.sayN || 0) + 1; setTimeout(() => { try { face(who); globalThis.__pcShown.bark(who, kid ? L[Z.sayN % L.length] : '(nods at you) Saw that. Good.', 4600); } catch (e) {} }, 700); } /* the moment gets the stage: tags and pins fade, the camera frames them, their line (shown.js) */
    if (kid) setTimeout(() => { face(kid); kid.gest = STANCE[st] || 'hold'; kid.gestT = performance.now() + 4200; kid.wait = Math.max(kid.wait || 0, 4.6); stat('styleCopy'); try { if (H.beep) { H.beep(784, .05, 'triangle', .02); H.beep(988, .06, 'triangle', .02, .07); } } catch (e) {} }, 900);
    const n = grown.length + (kid ? 1 : 0); if (n) { stat('styleSeen'); buzz('tap'); } return n; }
  function onStyle(c, res) { if (!c || c.ops) return; const st0 = String(globalThis.__pcStyle || ''), st = st0.split('+').find((k) => WAYOF[k]); /* the driver's signature is the drive itself, already paid on arrival */ if (!st) return; const Z = X(), n = sh(); if (Z.styleSh === n) return;
    const ch = (res && res.choices) || [], fit = ch.some((o) => o && o.way === WAYOF[st] && !o.bad && !(o.trust < 0)); if (!fit) return; Z.styleSh = n; H.saveS && H.saveS();
    const p = pc(); if (p.PACE) p.PACE.beat(() => { try { styleSeen(st); } catch (e) {} }, { key: 's2style', after: 1.5, pay: true }); }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onStyle(c, res); } catch (e) {} }); }

  // ---------- 87: a pursuit you ended safely closes later (Mech-AC) ----------
  // Terminate a risky pursuit (game.js purEnd 'term', through MEM.pursuit) and about a minute of free patrol later
  // dispatch closes it: another unit found the car parked and took the driver without a chase, off the plate and the
  // direction you called out. Reads the pursuit's call; feeds the radio, RP (it flies) and the policy spine (stopping
  // was right). A pacing payoff beat, never on a call.
  const UNITS = ['2-Bravo-14', '3-Charlie-6', '1-Echo-21', '4-David-9', '2-Frank-3'], CLOSE = [
    '{cs}, follow-up on your pursuit near {where}. {u} found the car parked two streets over, engine still warm. Driver in custody, no chase. Your plate did it.',
    '{cs}, that driver you let go near {where}? {u} picked him up at his girlfriend\'s an hour later, off the plate you called out. Nobody hurt.',
    '{cs}, be advised: the car from your pursuit near {where} turned up in a lot. {u} took the driver walking out of a store. Clean.',
    '{cs}, your pursuit from {where} is closed. {u} made the arrest at the registered address. The direction you called out put them right there.'];
  function onPursuit(c, how) { if (how !== 'term') return; const Z = X(), p = pc(); Z.pk = (Z.pk || 0) + 1; H.saveS && H.saveS(); const k = Z.pk, where = (c && c.where) || 'the boulevard';
    if (p.PACE) p.PACE.beat(() => { try { const t = CLOSE[k % CLOSE.length].replace('{cs}', S.cs || 'Unit').replace('{where}', where).replace('{u}', UNITS[k % UNITS.length]); p.late.radio('Dispatch', t); stat('purClosed'); buzz('ok'); if (p.award) p.award(12, 'a pursuit you ended, closed safely'); } catch (e) {} }, { key: 's2pur', after: 60, pay: true }); }
  { const M = pc().MEM; if (M && M.pursuit && !M._s2p) { const f0 = M.pursuit; M.pursuit = function (c, how) { try { onPursuit(c, how); } catch (e) {} return f0.apply(this, arguments); }; M._s2p = 1; } }

  import('./sours.js').then((M) => M.installSours(H)).catch(() => {}); /* 77: the wrong choice sours on the street (Mech-AD) */
  import('./kept.js').then((M) => M.installKept(H)).catch(() => {}); /* 65: what you gave or got back, kept and worn (Mech-AF) */
  import('./carstop.js').then((M) => M.installCarStop(H)).catch(() => {}); /* 85: the block's opinion walks up to the car (Mech-AD) */
  const api = { toneOf, onCall, TONE, when, styleSeen, onStyle, onPursuit };
  globalThis.__pcShown2 = api; return api;
}
