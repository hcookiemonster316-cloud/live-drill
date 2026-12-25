// Know-how perks (mechanics item 301; owner's rules 2026-12-24: facts are the gate, and every mechanic pays something the
// player wants). Master a lesson and it works like gear you earned by knowing it: a small, named edge in the place that
// lesson is used on the street. Loop: the facts you study (reads learn.js mastery) -> how calls play (feeds deesc.js's
// warning-sign window, the officer's eye in game.js and Uniform Inspection in academy.js). A new perk is announced once,
// through the pacing director's beat queue, one at a time and never on a call. Cheap: three mastery reads every ten
// seconds, and none once all three are earned.
import { mastery } from './learn.js';
// chapter, lesson, key, name, what it does (the same words on the banner and in How to Play)
import { answer } from './answer.js';
export const PERKS = [
  { ch: 'fa', les: 0, k: 'safe', icon: '🦺', name: 'Safe hands', does: 'Uniform Inspection pays a quarter more.' },
  { ch: 'fa', les: 1, k: 'force', icon: '🎯', name: 'Read the threat', does: 'A warning sign in a tense talk gives you a fifth longer to act.' },
  { ch: 'fa', les: 8, k: 'light', icon: '🔦', name: 'Light discipline', does: 'One more officer\'s-eye look on every call.' },
];
export function installKnowHow(H) {
  const S = H.S, ch = () => S.ch || 'fa';
  const has = (k) => { const p = PERKS.find((x) => x.k === k); return !!(p && p.ch === ch() && S.perks && S.perks[ch() + ':' + k]); };
  function check() { const mine = PERKS.filter((p) => p.ch === ch()), P0 = (S.perks = S.perks || {}); if (mine.every((p) => P0[ch() + ':' + p.k])) return;
    mine.forEach((p) => { const key = ch() + ':' + p.k; if (P0[key]) return; let done = false; try { done = !!mastery(S, p.les).done; } catch (e) {} if (!done) return;
      P0[key] = (H.shiftNo && H.shiftNo()) || 1; if (H.saveS) H.saveS(); if (H.stat) H.stat('perks');
      const say = () => { H.banner(p.icon, 'Know-how: ' + p.name, 'You mastered ' + (H.lesson ? H.lesson(p.les) : 'a lesson') + '. ' + p.does); try { answer('big'); } catch (e) {} /* a perk earned: the big tier (mechanics item 2) */ };
      if (H.beat) H.beat(say, { key: 'perk:' + p.k, pay: true }); else say(); }); }
  setInterval(() => { try { check(); } catch (e) {} }, 10000);
  return { has, check, PERKS, list: () => PERKS.filter((p) => p.ch === ch()).map((p) => Object.assign({ on: has(p.k) }, p)) };
}
