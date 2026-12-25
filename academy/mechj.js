// Mechanics from the 500-item list, mech-j (2026-12-25): the words for the small ones. mechb.js holds the hooks (when
// something is offered, what it reads); this file loads only when one of them is taken.
//
// Item 73, the resident camera registry. A resident on a block that trusts you offers their doorbell camera after a call
// that ended well. Registered, it sends its clip to any theft you work on that block or the next one over
// (investigate.js), so the camera tab is open from the start and a knock is saved. Reads block trust; feeds the
// investigation, the case file and the People track's count (S.camReg).
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
export const camCount = (S) => Object.values(S.camReg || {}).reduce((n, D) => n + (D && typeof D === 'object' ? Object.keys(D).length : 0), 0);
export function camReg(H, d, k, who) { const p = pc(), S = H.S, sid = p.sayAs ? p.sayAs('camres', { name: 'Resident', icon: '🏠', role: who }) : 'narr';
  const L = [[sid, 'Officer? Thanks for earlier. I put a doorbell camera up last spring. It sees the whole sidewalk. If it ever helps you, put me on your list.'],
    ['choice', [{ t: '"I\'ll register it. I\'ll only ask when something happens near here."', fx: () => { const D = ((S.camReg = S.camReg || {})[d] = S.camReg[d] || {}); D[k] = { who, sh: shNow() }; H.saveS(); if (H.stat) H.stat('camReg'); if (H.award) H.award(5, 'a camera on your registry'); },
      reply: [[sid, 'Good. Then it\'s doing something besides catching the mail carrier.'], ['fx', () => [['narr', '📹 On your registry: ' + camCount(S) + (camCount(S) > 1 ? ' cameras' : ' camera') + '. A theft near one opens with its clip already sent.']]]] },
      { t: '"Thanks. Keep it in mind, and call if you see something."', reply: [[sid, 'Will do. The offer stands.']], fx: () => { const R = (S.camReg = S.camReg || {}); R.no = (R.no || 0) + 1; } }]]];
  if (p.dialogue) p.dialogue(L, () => {}, { kicker: 'CAMERA REGISTRY · ' + String(who).toUpperCase(), ts: { kind: 'street', place: who, mood: 'warm', cast: { camres: { name: 'Resident', want: 'to help without a fuss', fear: 'being watched back', hides: 'that the camera went up after a break-in' } } } }); }
