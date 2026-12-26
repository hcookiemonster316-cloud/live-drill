// word for word, part 2: exam prep rounds of shaky facts (W24), the report narrative in the book's terms (W21, W22),
// shaky facts leading a call's questions (W23), and the squad drill of the day, the same three for a whole squad (W18)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1000, height: 760 } }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&recall&drill';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  // set up: twelve known facts in the district, five of them missed (shaky)
  const setup = await a.evaluate(() => { const pc = window.__pc; const out = []; for (let i = 0; i < 340 && out.length < 12; i++) { const q = pc.factQ('F' + i); if (q && pc.W.D.lessons.indexOf(q.les) >= 0) out.push('F' + i); } pc.S.facts = {}; pc.S.fmiss = {}; pc.S.rung = {}; out.forEach((id, k) => { pc.S.facts[id] = 1; if (k < 5) { pc.S.fmiss[id] = Date.now(); pc.S.rung[id] = 1; } }); return { out, prep: pc.prepCount() }; });
  console.log('setup', JSON.stringify(setup)); if (setup.prep < 5) errs.push('exam prep did not count the shaky facts');
  // W24: a round of exam prep is three word-for-word items
  await a.evaluate(() => window.__pc.examPrep()); const ep = await a.waitForFunction(() => document.querySelector('#modal .rcBox') && document.querySelectorAll('#modal .qProg i').length, null, { timeout: 6000 }).then((h) => h.jsonValue(), () => 0);
  if (ep !== 3) errs.push('an exam prep round was not three word-for-word items (' + ep + ')'); await a.screenshot({ path: 'trecall2_prep.png' });
  // W23: a call whose shaky fact leads its questions
  const sf = await a.evaluate((id) => { const pc = window.__pc; pc.closeModal(); const q0 = pc.factQ('F1'); const qs = pc.shakyFirst({ shaky: id }, [q0, q0, q0]); return qs[0].fid === id && qs.length === 3; }, setup.out[0]); if (!sf) errs.push('the shaky fact did not lead the call\'s questions');
  // W21/W22: the narrative after a report; a wrong term sends it back
  await a.evaluate((les) => { const pc = window.__pc; window.__nr = null; pc.S.rcFmt = { tiles: 0, spot: 99, off: 99, pair: 99, num: 99, list: 99, order: 99, skip: 99, match: 99, term: 99 }; pc.S.rcLastK = null; /* the narrative rotates formats (trecallmix); this one answers the tiles build */ pc.narrative({ les }, (rows) => { window.__nr = rows; }); }, await a.evaluate((id) => window.__pc.factQ(id).les, setup.out[6]));
  await a.waitForSelector('#modal .rcBox', { timeout: 6000 }).catch(() => errs.push('no narrative check after the report'));
  await a.evaluate(() => { const ts = [...document.querySelectorAll('.rcT')], bs = [...document.querySelectorAll('.rcB')]; for (let k = 0; k < bs.length; k++) ts[k].click(); document.getElementById('qGo').click(); });
  await a.evaluate(() => { const g = document.getElementById('qGo'); if (g) g.click(); }); const nr = await a.waitForFunction(() => window.__nr, null, { timeout: 5000 }).then((h) => h.jsonValue(), () => null);
  console.log('narrative', JSON.stringify(nr)); if (!nr || !nr.length || nr[0][1] !== 'Narrative') errs.push('the narrative did not add a debrief row');
  // W8: the following gap dial; in bad weather the book says six seconds
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.gapDial(true, false); }); await a.waitForSelector('#gapR', { timeout: 5000 });
  await a.evaluate(() => { const r = document.getElementById('gapR'); r.value = 3; r.dispatchEvent(new Event('input')); document.getElementById('gapSet').click(); }); await a.screenshot({ path: 'trecall2_gap.png' });
  const gp = await a.evaluate(() => ({ fb: (document.querySelector('#qFb .fb') || {}).className, v: document.getElementById('gapV').textContent })); if (!/ok/.test(gp.fb || '') || gp.v !== '6') errs.push('six seconds in bad weather was not scored right');
  await a.evaluate(() => document.getElementById('gapSet').click()); if (!(await a.evaluate(() => window.__pc.S.gapSet && window.__pc.S.gapSet.v === 6))) errs.push('the gap was not set after driving off');
  // W18: the squad drill of the day is the same three items for two squadmates
  const sd = async (page) => page.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.S.squad = { code: 'TST234', name: 'T' }; pc.S.sqDrill = {}; pc.squadDrill(); return [...document.querySelectorAll('#modal .rcBox')].map((x) => x.textContent.slice(0, 60)).join('|'); });
  const s1 = await sd(a); const b2 = await ctx.newPage(); await b2.goto(U); await b2.waitForSelector('#start:not([hidden])'); await b2.click('#stGo'); await b2.waitForTimeout(300); await b2.click('#mDone').catch(() => {}); await b2.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const s2 = await sd(b2); console.log('squad drill', s1 === s2, s1.slice(0, 80)); if (!s1 || s1 !== s2) errs.push('two squadmates did not get the same squad drill');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
