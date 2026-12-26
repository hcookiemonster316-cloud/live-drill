// Career and progression, part ten (mech-p, 2026-12-26). Lazy: loaded by career21.js. Hooks only; nothing per frame.
//
// Item 156, less-lethal certification. The Conducted Energy Weapon course (spend.js) takes your next evening off
// (offtime.js) and ends in a scenario with range master Batista: three moments, three things you could do, each the
// line a real CEW policy draws (not for someone who is only loud; for active aggression, with a warning when you can;
// one cycle, then medical). Two of three certifies you (certs.js row, the career log, RP); a miss costs nothing and the
// class sits again on the next evening.
// Once certified, a tense talk that runs hot (tension 60 or more) shows "Taser (CEW)" beside the cover unit and the
// way out. Policy decides what it does: deployed after the person showed active aggression (a missed tell: they
// charged, swung or bolted), with tension at 80 or more and a cover unit called, it ends the talk lawfully: a short
// report, 30 RP (a talk-down pays far more), and Castillo's word that talking them down is still the job. Deployed on
// someone who is only loud is excessive force: the talk is lost and conduct.js files it (the discipline ladder).
// Loop: take a call -> choose how to handle it -> the city and your file remember. Reads spend.js, deesc.js's talk
// state and certs.js; feeds certs.js, conduct.js and RP.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
let H = null;
export const CEW_NAME = 'Less-Lethal: Conducted Energy Weapon';
const BAT = { name: 'Range Master Batista', icon: '🎯', role: 'Less-lethal instructor' };
const C = () => (H.S.cew = H.S.cew || { pass: 0, tries: 0, ok: 0, bad: 0 });
export const certified = () => !!(H && H.S.certs && H.S.certs.cew);
// [what Batista does in role, three things you could do (the first is within policy), his word out of role either way]
const ROLE = [
  ['(in role, shouting, fists at his sides, not moving) You want to do something? Do it!', ['Keep it holstered: distance, a calm voice, and cover on the way', 'Deploy the Taser now, before he gets the chance to swing', 'Point the Taser at him so he knows you mean it'],
    'Right. Loud isn\'t a threat. A Taser is for active aggression or active resistance, not for words.', 'He hasn\'t moved toward you. Loud is not a reason. That\'s an excessive force complaint, and he\'d win it.'],
  ['(in role, after your warning, he charges at you with his fists up)', ['Call "Taser!" if there\'s time, and deploy it', 'Wait until he lands a punch, so it\'s clearly justified', 'Fire it, and keep cycling it until he stops moving'],
    'Yes. Active aggression, a warning when you can give one. That\'s exactly the line.', 'Waiting gets you hurt, and cycling it over and over is its own violation. One cycle, then reassess.'],
  ['(in role, on the ground, the cycle has ended, he isn\'t trying to get up)', ['Stop, cuff him, and have rescue check him over', 'Give him one more cycle so he stays down', 'Leave the probes in and walk him straight to the car'],
    'Good. The cycle ends, you reassess, and he gets checked by medical. Every time.', 'He\'s not resisting. Another cycle is force with no reason, and he needs medical before anything else.']];
export function cewClass(next) {
  if (!H) return false; const p = pc(), S = H.S, c = C(); c.tries++; p.sayAs('batista', BAT);
  let right = 0; const L = [['narr', 'Sixteen hours at the academy range house: the policy, the device, then a scenario. Batista plays the subject.'],
    ['batista', c.tries > 1 ? 'Back for another round. Good. Same three moments.' : 'Every Taser you\'ll ever carry comes with this policy. Today I find out if you know where its lines are.']];
  ROLE.forEach((r, i) => { L.push(['batista', r[0]]); const o = r[1].map((t, k) => ({ t, keepT: 1, good: k === 0 ? 1 : 0, bad: k !== 0, reply: [['batista', '(out of role) ' + (k === 0 ? r[2] : r[3])]], fx: () => { if (k === 0) { right++; H.beep(660 + i * 110, .07, 'triangle', .035); buzz('touch'); } else H.beep(247, .08, 'sine', .03); } }));
    L.push(['choice', o.sort(() => Math.random() - .5)]); });
  p.dialogue(L, () => { if (right >= 2) pass(next); else { S.courseEve = CEW_NAME; H.saveS(); p.dialogue([['batista', right ? 'One more evening. You\'re close.' : 'That\'s why we run it. Come back next evening and we go again.'], ['narr', 'The class goes on your next evening off. It costs nothing more.']], next); } }, { kicker: 'OFF DUTY · LESS-LETHAL · SCENARIO' });
  return true; }
function pass(next) { const S = H.S, p = pc(), c = C(); c.pass = shNow() || 1; S.courseEve = null; S.certs = S.certs || {}; S.certs.cew = Date.now(); H.stat('cewCert');
  (S.carLog = S.carLog || []).push(['cert', 'Certified: Less-Lethal (CEW)', shNow(), 'the less-lethal scenario']); H.saveS();
  p.dialogue([['batista', 'That\'s a pass. Remember the order: words first, distance, cover. The Taser is for when they come at you. Then one cycle, then medical.'], ['narr', 'The card goes in your locker. In a talk that turns violent, it\'s an option now.']], () => {
    [523, 659, 784].forEach((f, i) => setTimeout(() => H.beep(f, .12, 'triangle', .04), 120 + i * 110)); buzz('ok');
    H.banner('⚡', 'Certified: Less-Lethal (CEW)', 'In a tense talk that turns to active aggression, with cover there, the Taser is an option.'); setTimeout(() => H.award(40, 'Less-lethal certification'), 900); next && next(); }, { kicker: 'OFF DUTY · LESS-LETHAL' }); }

// ------------------------------------------------------------------ in the talk (deesc.js)
export const justified = (st) => !!(st && st.T >= 80 && (st.tellMiss || 0) >= 1 && st.backup);
export function cewBtn(st) { if (!certified() || !st || !st.p || st.p.crisis || st.T < 60) return ''; return '<button type="button" class="ghost deCew" id="deCew">⚡ Taser (CEW)</button>'; }
export function cewWire(st, end) { const b = document.getElementById('deCew'); if (!b) return; b.onclick = () => { const S = H.S, c = C(), ok = justified(st), who = (st.p.who || 'They').split(' ')[0];
  st.log.push({ t: (performance.now() - st.t0) / 1000, a: null, T: st.T, line: ok ? '(you) "Taser! Taser!" One cycle.' : '(you) Deployed the Taser.' }); H.beep(1800, .05, 'square', .03); H.beep(1600, .05, 'square', .03, .06); buzz(ok ? 'ok' : 'bad');
  if (ok) { c.ok++; H.stat('cewOk'); st.cewT = who + ' came at you after your warning, with your cover unit pulling up. One cycle; they go down, the cycle ends, and you cuff and call rescue to check them over. Within policy, and written up. (Sim round: nobody was hurt.)';
    H.saveS(); setTimeout(() => { try { pc().radio('Sgt. Castillo', 'I read your CEW report. Active aggression, warning, cover, one cycle, medical. That\'s within policy. Talking them down would still have been better. You know that.'); } catch (e) {} }, 5000); end('cew'); return; }
  c.bad++; H.stat('cewBad'); try { pc().COND.wrong('cew'); } catch (e) {} H.saveS(); setTimeout(() => { try { pc().radio('Sgt. Castillo', 'My office after shift. You used a Taser on someone who hadn\'t come at you. That isn\'t what the card is for.'); } catch (e) {} }, 5000); end('lose'); }; }

export function install(h) { H = h; import('./city23.js').then((m) => m.install(h)).catch(() => {}); /* 174, 187 */ Object.assign(MB, { cewClass, CEW_NAME, cewBtn, cewWire }); { const S = H.S; if (S.courses && S.courses.cew && !(S.certs && S.certs.cew) && S.courseEve !== CEW_NAME && !(S.cew && S.cew.tries)) { S.courseEve = CEW_NAME; H.saveS(); } } return { cewClass, justified, cewBtn, cewWire }; }
