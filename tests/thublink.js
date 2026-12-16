// the study hub link (hublink.js, LINK_CONTRACT.md): with the hub never opened nothing breaks and answers still reach the
// inbox with their hub question index and hub fact id; malformed hub keys are ignored; the hub's memorize record puts
// the facts you missed there first; a lesson check passed there opens its district; ?lesson= sets the shift's focus and
// roll call says so; the hub's exam date drives the countdown; a rough call offers the lesson page once a shift
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle&calm&seed=7';
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, text: 'instant' } };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const start = async (url, keys) => { await a.goto(url); await a.evaluate(([sv, ks]) => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify(sv)); for (const k in ks) localStorage.setItem(k, ks[k]); }, [SAVE, keys || {}]);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.L.factCount() > 0, null, { timeout: 30000 }); };
  // 1. the hub never opened: answers go to the inbox, the summary is written, nothing else changes
  await start(U);
  const one = await a.evaluate(async () => { const pc = window.__pc, L = pc.L, q = L.factQ('F0'); L.record(pc.S, q, true); const q2 = L.pick(pc.S, [1], 'q', 1)[0]; L.record(pc.S, q2, false); pc.hub.HUB.flush();
    const box = JSON.parse(localStorage.getItem('famastery:pc:inbox') || 'null'), sum = JSON.parse(localStorage.getItem('famastery:pc:summary') || 'null'); return { box, sum, focus: L.focus(), roll: pc.hub.roll() }; });
  console.log('inbox', JSON.stringify(one.box && one.box.a), 'summary', JSON.stringify(one.sum));
  const A = (one.box && one.box.a) || []; if (one.box && one.box.v !== 1) errs.push('inbox has no version');
  if (A.length !== 2) errs.push('expected two inbox entries, got ' + A.length); else {
    if (!(A[0].hi >= 0) || A[0].fid !== 's1' || A[0].ok !== true || A[0].src !== 'call') errs.push('fact answer entry wrong: ' + JSON.stringify(A[0]));
    if (!(A[1].hi >= 0) || A[1].ok !== false) errs.push('bank answer entry wrong: ' + JSON.stringify(A[1])); if (!(A[1].t > A[0].t)) errs.push('inbox times do not grow'); }
  if (!one.sum || one.sum.v !== 1 || typeof one.sum.rank !== 'string' || !(one.sum.calls >= 9) || !/^\d{4}-\d\d-\d\d$/.test(one.sum.day)) errs.push('summary wrong: ' + JSON.stringify(one.sum));
  if (one.focus !== null || one.roll) errs.push('a focus with no hub: ' + one.focus);
  // the same question again within a minute is a retry: no second entry
  const again = await a.evaluate(() => { const pc = window.__pc, q = pc.L.factQ('F0'); pc.L.record(pc.S, q, true); pc.hub.HUB.flush(); return JSON.parse(localStorage.getItem('famastery:pc:inbox')).a.length; }); if (again !== 2) errs.push('a retry was logged twice');
  // 2. malformed hub keys are ignored
  await start(U, { 'famastery:l12:f': 'garbage{', 'famastery:l13:check': '[1,2', 'famastery:examDate': '42', 'famastery:pc:inbox': '{"a":"x"}' });
  const bad = await a.evaluate(() => { const pc = window.__pc; pc.L.record(pc.S, pc.L.factQ('F3'), true); pc.hub.HUB.flush(); return { n: JSON.parse(localStorage.getItem('famastery:pc:inbox')).a.length, f: pc.L.focus(), ex: pc.hub.HUB.examDate(), un: pc.S.unlocked.slice() }; });
  console.log('malformed', JSON.stringify(bad)); if (bad.n !== 1 || bad.f !== null || bad.ex !== '' || bad.un.length !== 1) errs.push('malformed keys changed something: ' + JSON.stringify(bad));
  // 3. the hub's records: missed facts first, a passed lesson check opens its district, the module you're on, the exam date
  const ex = new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 10), missed = {}; ['s30', 's31', 's32', 's33', 's34', 's35', 's36', 's37'].forEach((k) => { missed[k] = { c: 0, w: 2, t: Date.now() }; });
  await start(U, { 'famastery:l12:f': JSON.stringify(missed), 'famastery:l13:check': JSON.stringify({ 12: { pass: true } }), 'famastery:l13:done': JSON.stringify({ 1: { preview: Date.now() } }), 'famastery:examDate': JSON.stringify(ex) });
  await a.waitForFunction(() => window.__pc.S.unlocked.length > 1, null, { timeout: 8000 }).catch(() => {});
  await a.evaluate(() => { const m = document.getElementById('mDone'); if (m) m.click(); window.__pc.closeModal(); });
  const hub = await a.evaluate(() => { const pc = window.__pc, L = pc.L, qs = L.pickFacts(pc.S, [0], 3); return { first: qs.map((q) => L.hubFid(q.fid)), un: pc.S.unlocked.slice(), focus: L.focus(), roll: pc.hub.roll(), ex: pc.hub.HUB.examDate() }; });
  console.log('hub records', JSON.stringify(hub));
  if (!hub.first.length || !missed[hub.first[0]]) errs.push('a fact missed in the hub did not come first: ' + hub.first.join(','));
  if (hub.un.indexOf(4) < 0) errs.push('the passed lesson check did not open its district'); if (hub.focus !== 1) errs.push('the module in the hub is not the focus: ' + hub.focus);
  if (!/in the books on/.test(hub.roll)) errs.push('roll call does not mention the module'); if (hub.ex !== ex) errs.push('exam date not read');
  await a.waitForFunction(() => /Opened by your studying/.test((document.getElementById('banner') || {}).textContent || '') || window.__pc.bannerQ.some((q) => q[1] === 'Opened by your studying'), null, { timeout: 15000 }) /* queued: banners wait out the shift's quiet first seconds */.catch(() => errs.push('no banner for the opened district'));
  await a.screenshot({ path: 'thublink_open.png' });
  // 4. ?lesson= sets the focus and the calls lean to it
  await start(U + '&lesson=1');
  const lk = await a.evaluate(() => { const pc = window.__pc, L = pc.L; let n = 0; for (let i = 0; i < 200; i++) if (L.weakest(pc.S, 0) === 1) n++; return { f: L.focus(), n, roll: pc.hub.roll() }; });
  console.log('lesson link', JSON.stringify(lk)); if (lk.f !== 1 || lk.n < 110) errs.push('?lesson= did not lean the calls: ' + JSON.stringify(lk)); if (!/in the books on/.test(lk.roll)) errs.push('roll call is silent about ?lesson=');
  // 5. a rough call offers the lesson page once a shift; a good one does not
  const chips = await a.evaluate(async () => { const pc = window.__pc, seen = []; const grab = () => [...document.querySelectorAll('.ackChip')].map((e) => e.textContent).join('|');
    pc.hub.after({ title: 'Range day', les: 0 }, 'A', { qs: [] }); await new Promise((r) => setTimeout(r, 7000)); seen.push(grab());
    pc.hub.after({ title: 'Range day', les: 0 }, 'D', { qs: [{ ok: false }, { ok: true }] }); await new Promise((r) => setTimeout(r, 7000)); seen.push(grab());
    document.querySelectorAll('.ackChip').forEach((e) => e.remove()); pc.hub.after({ title: 'Range day', les: 0 }, 'D', { qs: [{ ok: false }] }); await new Promise((r) => setTimeout(r, 7000)); seen.push(grab()); return seen; });
  console.log('chips', JSON.stringify(chips)); if (/Study this/.test(chips[0])) errs.push('a good call offered the hub'); if (!/Study this in the hub \(1 missed\)/.test(chips[1])) errs.push('a rough call did not offer the hub'); if (/Study this/.test(chips[2])) errs.push('the hub was offered twice in a shift');
  await a.screenshot({ path: 'thublink_chip.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
