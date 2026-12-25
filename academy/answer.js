// Weighted feedback tiers (mechanics item 2): one answer for every action, scaled to how much it matters. A tier names
// the weight and the game answers in picture, sound and a buzz together, so a big moment never sounds like a tap and a
// tap never shouts:
//   tap     a tick and a small ring where you pressed; the touch buzz
//   small   a ring and a two-note chime; the confirm buzz
//   medium  a wider ring, the 'lead' sting when the score is playing (three rising notes when it isn't); the moment buzz
//   big     a gold ring and a soft flash, the 'done' sting; the event buzz
// (o.plain keeps our own notes even with the score on: the action button's presses are too frequent for a sting.)
//   huge    a half-second slow-motion beat, a gold flash, the hook's payoff phrase; the final buzz
// The buzz goes through premium.js's tiers (touch, confirm, moment, event), so the haptics setting, the pocket guard and
// the iPhone switch tap all still apply; the sound goes through the shared sound cap and marks feel.js's press clock, so
// a button that already answered never gets a second, generic click. Reduced motion keeps the ring but drops the scale
// and the slow motion. Loop: every part of it (how the game answers you). Reads the action's weight; feeds the sound bus,
// the score's stings and the buzz. Cheap: one element per answer, removed when its animation ends; no per-frame work.
let H0 = null, css = false;
export const setAnswerHost = (H) => { H0 = H; };
export const TIERS = ['tap', 'small', 'medium', 'big', 'huge'];
const BUZZ = { tap: 'tap', small: 'ok', medium: 'moment', big: 'event', huge: 'final' };
const STING = { medium: 'lead', big: 'done', huge: 'payoff' };
const NOTES = { tap: [[820, 0, .04]], small: [[620, 0, .045], [930, .06, .06]], medium: [[660, 0, .05], [880, .06, .05], [1175, .12, .08]], big: [[523, 0, .1], [784, .1, .12], [1047, .2, .2]], huge: [[440, 0, .14], [587, .16, .14], [523, .3, .12], [587, .42, .16], [440, .6, .4]] };
const RM = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
function style() { if (css) return; css = true; const s = document.createElement('style'); s.textContent =
  '.ansR{position:fixed;z-index:9000;pointer-events:none;border-radius:50%;border:2px solid rgba(238,242,250,.85);transform:translate(-50%,-50%) scale(.4);opacity:.9;animation:ansR .42s cubic-bezier(.2,.8,.3,1) forwards}' +
  '.ansR.t-medium{border-color:#7dd3fc;border-width:3px;animation-duration:.55s}.ansR.t-big,.ansR.t-huge{border-color:#f5b800;border-width:3px;box-shadow:0 0 18px rgba(245,184,0,.45);animation-duration:.7s}' +
  '@keyframes ansR{to{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
  '.ansF{position:fixed;inset:0;z-index:8999;pointer-events:none;background:radial-gradient(ellipse at center,rgba(245,184,0,.16),rgba(245,184,0,0) 70%);opacity:0;animation:ansF .9s ease-out forwards}' +
  '@keyframes ansF{18%{opacity:1}to{opacity:0}}' +
  '@media (prefers-reduced-motion: reduce){.ansR{animation-name:ansRm;transform:translate(-50%,-50%) scale(1)}@keyframes ansRm{to{opacity:0}}}';
  document.head.appendChild(s); }
const SIZE = { tap: 34, small: 54, medium: 84, big: 130, huge: 200 };
// where the answer shows: an element's middle, a {x, y} point on screen, or the middle of the screen
function point(at) { try { if (at && at.getBoundingClientRect) { const r = at.getBoundingClientRect(); if (r.width || r.height) return [r.left + r.width / 2, r.top + r.height / 2]; } if (at && typeof at.x === 'number') return [at.x, at.y]; } catch (e) {} return [innerWidth / 2, innerHeight * .42]; }
export function answer(tier, at, o) {
  o = o || {}; if (TIERS.indexOf(tier) < 0) tier = 'small'; const H = H0 || {}, S = H.S || {}, log = globalThis.__answerLog; if (log) log.push(tier);
  // picture
  if (typeof document !== 'undefined' && !o.quiet) { try { style(); const [x, y] = point(at), d = SIZE[tier], r = document.createElement('div'); r.className = 'ansR t-' + tier; r.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + d + 'px;height:' + d + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 800);
    if (tier === 'big' || tier === 'huge') { const f = document.createElement('div'); f.className = 'ansF'; document.body.appendChild(f); setTimeout(() => f.remove(), 950); }
    if (tier === 'huge' && !RM.matches && S.cfg && S.cfg.motion !== false) { const pc = globalThis.__pc, L = pc && pc.late; try { if (L && L.hitPause) L.hitPause(480); } catch (e) {} } } catch (e) {} }
  // sound: the score's sting when it is playing, our own notes when it isn't
  if (S.sound && !o.silent) { globalThis.__sfxAt = performance.now(); let sung = false; const st = STING[tier], m = globalThis.__pc && globalThis.__pc.music; if (st && !o.plain && m && m.isOn && m.isOn() && m.sting) { try { m.sting(st); sung = true; } catch (e) {} }
    if (!sung && H.beep) NOTES[tier].forEach(([f, t, d]) => H.beep(f, d, 'triangle', tier === 'tap' ? .025 : .035, t)); }
  // the buzz, through premium.js's tiers
  if (H.buzz && !o.still) H.buzz(BUZZ[tier]);
  return tier;
}
