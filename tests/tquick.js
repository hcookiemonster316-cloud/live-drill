// covers academy/quick.js, academy/game.js (quickBegin, the dispatch gate, the start screen's and the shift report's
// Quick patrol buttons), academy/howto.js (quickp): mobile 408, a five-minute patrol on the phone profile. A cadet with a
// full shift behind them taps Quick patrol on the start screen: no roll call, one call from dispatch on the lesson the
// game says is weakest (and no second call while it's out), played to its end with at most three questions, then a
// one-card report with the call, the choice, the fact and the RP; the case file has a note, RP grew, the stats count it;
// "Another quick patrol" starts a new one. A first-shift cadet has no Quick patrol button.
const { chromium, devices } = require('playwright'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
(async () => { const errs = []; const b = await chromium.launch(); const ctx = await b.newContext(devices['Pixel 7']); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  const save = (st) => ({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: st, cfg: { sound: false, callCine: false } });
  await a.goto(C.BASE('&seed=11&calm')); await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save({}));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); if (await a.$('#stQuick')) errs.push('a cadet with no full shift sees Quick patrol');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save({ shifts: 2 })); await a.reload(); await a.waitForSelector('#start:not([hidden]) #stQuick');
  if (SHOTS) await a.screenshot({ path: SHOTS + 'tquick_title.png' });
  const t0 = Date.now(); await a.click('#stQuick');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late, null, { timeout: 30000 });
  // no roll call: no briefing room, no roll-call modal
  const rc = await a.evaluate(() => ({ modal: !document.getElementById('modal').hidden && /ROLL CALL/.test(document.getElementById('modal').innerText), brief: !!document.querySelector('.brief:not([hidden])') }));
  if (rc.modal || rc.brief) errs.push('roll call showed on a quick patrol: ' + JSON.stringify(rc));
  await a.waitForFunction(() => window.__pc.curCall, null, { timeout: 60000 }).catch(() => errs.push('no call came'));
  const sent = await a.evaluate(() => { const c = window.__pc.curCall; return c && { title: c.title, les: c.les, ops: c.ops, deesc: c.deesc, pursuit: !!c.pursuit }; });
  console.log('call', JSON.stringify(sent), 'after', ((Date.now() - t0) / 1000).toFixed(1), 's (wall clock, on a loaded machine)');
  if (sent && (sent.ops || sent.deesc || sent.pursuit)) errs.push('the quick call is not a plain call');
  // a second dispatch while it's out sends nothing
  const two = await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; pc.dispatchCall(); return pc.curCall === c; }); if (!two) errs.push('a second call went out during the quick patrol');
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const c = pc.curCall; c.accepted = true; pc.dropCall(); c.pre = null; pc.openCallScene(c); }); /* as tapping the call does: the card goes, the scene opens */
  const rp0 = await a.evaluate(() => window.__pc.S.xp);
  const r = await C.play(a, { right: (i) => i !== 1 });
  console.log('after play', JSON.stringify(await a.evaluate(() => ({ st: window.__pc.late.QP.state, calls: window.__pc.SS.calls, modal: !document.getElementById('modal').hidden && document.getElementById('modal').innerText.slice(0, 200), dlg: !document.getElementById('dlg').hidden, free: window.__pc.free, dbg: window.__pc.dbg(), call: window.__pc.curCall && window.__pc.curCall.title, pur: !!window.__pc.PUR, ops: window.__pc.OPSM.busy, off: window.__pc.S.offDuty, hold: !!self.__pcHold, rid: window.__pc.RIDING }))), JSON.stringify(r.log.slice(-3)).slice(0, 600));
  // the debrief closes like a player closes it, then the card comes on a quiet street
  for (let i = 0; i < 200; i++) { const open = await a.evaluate(() => { if (document.querySelector('.qpRpt')) return 'card'; { const pr = document.querySelector('.promo.in'); if (pr) { (pr.querySelector('button') || pr).click(); return 'promo'; } const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return 'dlg'; } } /* a rank-up on the way (its overlay and its lines) is tapped through like a player */ { const rv = document.querySelector('.rv.open, .rv.shown'); if (rv) { const bt = [...rv.querySelectorAll('button')].find((x) => x.offsetParent); (bt || rv).click(); return 'loot'; } } /* a loot reveal over the debrief: take it, like a player */ { const rl = document.getElementById('rcLeave'); if (rl) { rl.click(); return 'scene-left-open'; } } /* the burglary's Piece it together sheet: leave it on the board, like a player in a hurry (CI 52260709943 stalled on it) */ const b = [...document.querySelectorAll('#modal button, #dlg button')].find((x) => x.offsetParent && /^(Back to patrol|Done|Continue|Close|Got it|Keep patrolling|Clear)/i.test(x.innerText.trim())); if (b) { b.click(); return 'closed'; } const any = [...document.querySelectorAll('#modal button:not([disabled]):not([data-tq])')].find((x) => x.offsetParent); if (any) { any.dataset.tq = 1; any.click(); return 'step'; } /* each step's buttons once (a scene to process, the report's lines) */ /* the report's lines: tap one, like a player */ document.querySelectorAll('.tCard').forEach((x) => x.click()); return ''; }); if (process.env.QDBG) console.log('loop', i, open); if (open === 'card') break; await a.waitForTimeout(500); }
  console.log('after loop', JSON.stringify(await a.evaluate(() => ({ st: window.__pc.late.QP.state, dbg: window.__pc.dbg(), call: window.__pc.curCall && [window.__pc.curCall.title, window.__pc.curCall.accepted, window.__pc.curCall.prio], modal: document.getElementById('modal').innerHTML.replace(/<svg.*?<\/svg>/g, '').slice(0, 2500) }))));
  const card = await a.evaluate(() => { const e = document.querySelector('.qpRpt'); if (!e) return null; return { text: e.innerText, facts: [...e.querySelectorAll('.fact')].map((x) => x.innerText.slice(0, 120)), btns: [...document.querySelectorAll('#qpAgain,#qpFull,#qpDone')].length }; });
  console.log('card', JSON.stringify(card));
  if (!card) errs.push('no quick patrol card: ' + JSON.stringify(await a.evaluate(() => ({ st: window.__pc.late.QP && window.__pc.late.QP.state, free: window.__pc.free, dbg: window.__pc.dbg(), call: !!window.__pc.curCall, dlg: !document.getElementById('dlg').hidden, modal: document.getElementById('modal').innerText.slice(0, 120) })))); else { if (!/The call\./.test(card.text)) errs.push('the card has no call'); if (!/Your choice\./.test(card.text)) errs.push('the card has no choice'); if (!/The fact\./.test(card.text)) errs.push('the card has no fact'); if (card.btns !== 3) errs.push('the card has ' + card.btns + ' buttons'); }
  const after = await a.evaluate(() => { const S = window.__pc.S; return { xp: S.xp, quick: (S.stat || {}).quickDone || 0, olog: (S.olog || []).slice(-2).map((x) => x[2]), qs: window.__pc.late.HOWTO.all().some((e) => e.k === 'quickp') }; });
  console.log('after', JSON.stringify(after), 'questions', r.log.filter((x) => !x.opts).length);
  if (!(after.xp > rp0)) errs.push('no RP from the quick patrol'); if (after.quick !== 1) errs.push('quickDone not counted');
  if (!after.olog.some((t) => /^Quick patrol, /.test(t || ''))) errs.push('no case-file note: ' + JSON.stringify(after.olog)); if (!after.qs) errs.push('no How to Play page');
  const asked = await a.evaluate(() => (window.__pc.SS || {}).answered); if (asked > 3) errs.push(asked + ' questions in one quick patrol');
  if (SHOTS) await a.screenshot({ path: SHOTS + 'tquick_card.png' });
  console.log('title to card', ((Date.now() - t0) / 1000).toFixed(0), 's of wall clock');
  if (!card) { console.log('ERRORS ' + errs.join(' / ')); await b.close(); process.exit(1); } /* no card: say so instead of timing out on its button */
  await a.click('#qpAgain'); await a.waitForTimeout(400); const again = await a.evaluate(() => { const q = window.__pc.late.QP; return q ? q.state : null; }); if (!again || !again.on || again.done) errs.push('Another quick patrol did not start one: ' + JSON.stringify(again));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
