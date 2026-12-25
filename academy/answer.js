// Weighted feedback tiers (mechanics item 2): every action answers in picture, sound and buzz, scaled to its weight:
// tap, small, medium, big (gold ring outlined dark to read on a busy street, a flash) and huge (slow motion, payoff).
// o.plain skips the score's sting. Buzz via premium.js, sound marks feel.js's press clock; one element per answer.
let H0 = null, css = false;
export const setAnswerHost = (H) => { H0 = H; };
export const TIERS = ['tap', 'small', 'medium', 'big', 'huge'];
const BUZZ = { tap: 'tap', small: 'ok', medium: 'moment', big: 'event', huge: 'final' };
const STING = { medium: 'lead', big: 'done', huge: 'payoff' };
const NOTES = { tap: [[820, 0, .04]], small: [[620, 0, .045], [930, .06, .06]], medium: [[660, 0, .05], [880, .06, .05], [1175, .12, .08]], big: [[523, 0, .1], [784, .1, .12], [1047, .2, .2]], huge: [[440, 0, .14], [587, .16, .14], [523, .3, .12], [587, .42, .16], [440, .6, .4]] };
const RM = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
function style() { if (css) return; css = true; const s = document.createElement('style'); s.textContent =
  '.ansR{position:fixed;z-index:9000;pointer-events:none;border-radius:50%;border:2px solid rgba(238,242,250,.85);transform:translate(-50%,-50%) scale(.4);opacity:.9;animation:ansR .42s cubic-bezier(.2,.8,.3,1) forwards}' +
  '.ansR.t-medium{border-color:#7dd3fc;border-width:3px;box-shadow:0 0 0 1.5px rgba(8,12,22,.5);animation-duration:.6s}.ansR.t-big,.ansR.t-huge{border-color:#ffc21a;border-width:4px;box-shadow:0 0 0 2px rgba(8,12,22,.6),0 0 22px rgba(245,184,0,.6);animation:ansRB .8s ease-out forwards}' +
  '@keyframes ansRB{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}45%{transform:translate(-50%,-50%) scale(.92);opacity:1}to{transform:translate(-50%,-50%) scale(1.06);opacity:0}}' +
  '.ansR.t-big::after,.ansR.t-huge::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(255,226,140,.9);animation:ansR2 .7s .12s cubic-bezier(.2,.8,.3,1) both}' +
  '@keyframes ansR2{from{transform:scale(.7);opacity:.95}to{transform:scale(1.35);opacity:0}}' +
  '@keyframes ansR{to{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
  '.ansF{position:fixed;inset:0;z-index:8999;pointer-events:none;background:radial-gradient(ellipse at center,rgba(245,184,0,.16),rgba(245,184,0,0) 70%);opacity:0;animation:ansF .9s ease-out forwards}' +
  '@keyframes ansF{18%{opacity:1}to{opacity:0}}' +
  '@media (prefers-reduced-motion: reduce){.ansR{animation-name:ansRm;transform:translate(-50%,-50%) scale(1)}.ansR::after{animation:none;opacity:0}@keyframes ansRm{to{opacity:0}}}';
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
