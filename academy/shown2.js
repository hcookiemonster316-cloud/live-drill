// Shown, not told (satisfaction list, the mechanics share; Mech-AB). Payoffs that were a chip, a toast or a line of text
// become something you see where you are already looking:
//  94  Dispatch's voice follows your record: once a shift, after a call you cleared well, the district's dispatcher has a
//      word for you in their own voice that matches how the district sees you: warm, with a joke, when its trust in you
//      is high; flat and clipped when trust is low or you're on notice (conduct.js), and a sergeant listening.
// Loop: take a call -> the city remembers (the district's trust and your conduct record, read here) -> the radio. Reads
// the weave's call event, district trust (S.trust), conduct (S.cond); feeds the radio log and the stats How to Play counts
// (dispWarm, dispCool). Pacing: one beat a shift through PACE.beat, never on a call. Cheap: nothing per frame.
// (53 and 54, the partner's hand and the fist bump on the sprites, were held back: they need a staged frame on the two
// officers, see BACKLOG.)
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

  const api = { toneOf, onCall, TONE, when };
  globalThis.__pcShown2 = api; return api;
}
