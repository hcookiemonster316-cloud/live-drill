// Factions remember who they saw you with (powers.js FRICTION, journey 59): riding with a partner a power has history
// with makes that power cooler (its face says so in the scene; what you earn with it is halved) until the partner's
// story is resolved; then the face says what changed, once, and the standing comes back. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const PW = await mod('powers.js');
  for (const k of ['walsh', 'park', 'castillo']) if (!PW.FRICTION[k] || !PW.FRICTION[k].line || !PW.FRICTION[k].end) errs.push(k + ': no history');
  const run = (partner, resolved) => { const S = { stat: { shifts: 20 }, mem: { shift: 20 }, pow: { v: { union: 50, brass: 50 }, sc: { ub: { k: 0, g: 'good' } } }, pcase: { walsh: { stage: resolved ? 3 : 1, out: resolved ? 'talk' : null } }, cond: { standing: 70, file: [] } };
    globalThis.__pc = { VAR: { partner: () => (partner ? { k: partner } : null) } }; const out = { lines: [] };
    const H = { S, W: () => null, award: () => {}, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.lines.push(t), beat: (f) => f(), sayAs: (x) => x, dialogue: (l) => out.lines.push(...l.map((x) => x[1])) };
    const I = PW.installPowers(H); I.finish('ub'); return { S, I, out }; };
  { const a = run(null).S.pow.v.union, b = run('walsh').S.pow.v.union, c = run('park').S.pow.v.union; if (a !== 56 || b !== 53 || c !== 56) errs.push('the union\'s gain: alone ' + a + ', with Walsh ' + b + ', with Park ' + c); }
  { const r = run('walsh'); if (r.S.pow.sc.ub.cool !== 'walsh') errs.push('the cool shift was not remembered'); r.I.tick(); if (r.out.lines.some((t) => /2009/.test(t))) errs.push('the grudge settled before Walsh\'s story did');
    r.S.pcase.walsh = { stage: 3, out: 'talk' }; const v0 = r.S.pow.v.union; r.I.tick(); r.I.tick(); if (r.out.lines.filter((t) => /2009/.test(t)).length !== 1 || r.S.pow.v.union !== v0 + 3) errs.push('settling Walsh\'s story did not pay the union back once: ' + r.S.pow.v.union); }
  { const r = run('walsh', true); if (r.S.pow.v.union !== 56) errs.push('a resolved partner still cools the union'); }
  if (errs.length) { console.log('FAIL tfriction\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tfriction: who rides with you, and what the powers remember'); console.log('no errors');
})().catch((e) => { console.log('FAIL tfriction', e); process.exit(1); });
