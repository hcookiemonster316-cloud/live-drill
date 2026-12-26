// mech-k's notes, closed by mech-m: the canvass on the full map (each knocked door a real door, in its color, for three
// shifts), the sketch walking the street (one walker dressed as described; Look closely flags them; noticing pays a
// field interview on the cold case), the other districts' detectives answer on a radio card with their face, and the
// property clerk Ms. Ida Bell has her place at Patrol HQ (log the day's tags at her counter)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const sp = (k) => ({ k, base: 790, cul: { sex: 'm', top: 'hoodie', col: 'red', hat: 'cap', bag: 'pack', dir: 'east', mark: 'scar', ph: 1 }, win: [10, 20], seed: .3, doors: [], w1: 'Luis', w2: 'Priya', sketch: 4, skf: { top: 'hoodie', col: 'red', hat: 'cap', bag: 'pack' } });
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'ch5', tutDone: 1, story: { 0: 99 }, stat: { shifts: 6 },
    cold: [{ t: 'Bike stolen', w: 'Suds Laundromat', d: 0, at: 1, sp: sp(3), cards: ['Luis'], myst: null, done: 0 }, { t: 'Burglary just occurred', w: 'Corner Market', d: 2, at: 1, sp: sp(0), cards: [], myst: null, done: 0 }] };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=4&mechk');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.peds && window.__pc.peds.length > 6, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  const clear = async () => { for (let i = 0; i < 30; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) return; await a.waitForTimeout(150); } };
  await a.waitForTimeout(800); await clear();
  // ---------- the canvass on the full map ----------
  const cv = await a.evaluate(async () => { const pc = window.__pc, MK = await import('./mechk.js'), MB = (await import('./mechb.js')).MB, l = pc.W.lots.filter((x) => x.door)[3];
    const sp = { doors: [{ k: 'Saw something', x: l.door[0] + .5, y: l.door[1] + .6 }, { k: 'Nobody home', card: 1, x: l.door[0] + 2.5, y: l.door[1] + .6 }, { k: null, x: 1, y: 1 }] };
    MK.keep(MB.H, sp, { inc: 'T1', where: 'Corner Market' }); const out = []; MB.marks((k, x, y, label, c) => out.push({ k, label, c }));
    const fm = pc.mapMarks2().filter((m) => /^Canvass/.test(m.label)); return { out: out.filter((m) => /^Canvass/.test(m.label)), fm: fm.length, kept: pc.S.canv }; });
  console.log('canvass', JSON.stringify(cv.out));
  if (cv.out.length !== 2) errs.push('the knocked doors are not on the map: ' + JSON.stringify(cv)); else { if (!cv.out.some((m) => /Saw something/.test(m.label) && m.c === '#f5b800')) errs.push('a door that saw something is not gold'); if (!cv.out.some((m) => /Card left/.test(m.label))) errs.push('a card left is not on the map'); }
  if (cv.fm !== 2) errs.push('the full map does not show the canvass: ' + cv.fm);
  // ---------- the sketch on the street ----------
  const sk = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB, heard = [], R0 = pc.late.radio; pc.late.radio = (w, t) => heard.push(w + ': ' + t);
    const P = pc.P; pc.peds.slice(0, 4).forEach((q, i) => { q.x = P.x + 12 + i; q.y = P.y + 1; q.path = []; q.wait = 1e9; }); /* a few walkers at a distance */
    MB.skTick(); const q = pc.peds.find((x) => x.lkx); pc.late.radio = R0; window.__skq = q; return { q: !!q, shirt: q && q.shirt, top: q && q.top, txt: q && q.lkx.txt, heard: heard.length, shSet: pc.S.cold[0].skSh }; });
  console.log('sketch walker', JSON.stringify(sk));
  if (!sk.q) errs.push('no walker wears the sketch'); else { if (sk.shirt !== '#b91c1c' || sk.top !== 'hoodie') errs.push('the walker is not dressed as described: ' + JSON.stringify(sk)); if (!/sketch/.test(sk.txt)) errs.push('the walker\'s detail does not say sketch'); }
  const again = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; MB.skTick(); return window.__pc.peds.filter((x) => x.lkx).length; }); if (again !== 1) errs.push('a second walker was dressed the same shift: ' + again);
  // Look closely, near the walker: the detail is there; noticing it pays
  const lc = await a.evaluate(async () => { const pc = window.__pc, q = window.__skq; pc.P.x = q.x - 2; pc.P.y = q.y; const xp0 = pc.S.xp; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', code: 'KeyV', bubbles: true })); await new Promise((r) => setTimeout(r, 900));
    const m = [...document.querySelectorAll('.lkMark, [class*="lkM"]')]; return { marks: m.length, xp0 }; });
  await a.screenshot({ path: shots + '/tmechm_sketch_look.png' });
  const pay = await a.evaluate(async () => { const pc = window.__pc, q = window.__skq; if (q.lkx && q.lkx.fn) q.lkx.fn(); await new Promise((r) => setTimeout(r, 100)); const k = pc.S.cold[0]; return { seen: k.skSeen, cards: k.cards, xp: pc.S.xp, lkx: !!q.lkx }; });
  console.log('sketch noticed', JSON.stringify(pay), 'look marks', lc.marks);
  if (!pay.seen || !(pay.cards || []).some((c) => /field interview/.test(c))) errs.push('noticing the walker did not reach the cold case: ' + JSON.stringify(pay)); if (!(pay.xp > lc.xp0)) errs.push('noticing the walker paid no RP'); if (pay.lkx) errs.push('the walker kept their mark after being noticed');
  await a.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', code: 'KeyV', bubbles: true })); }); await a.waitForTimeout(300);
  // ---------- the detective's face on the radio card ----------
  await a.evaluate(async () => { const pc = window.__pc; pc.S.cold[1].xd = { det: 1, sh: -1 }; const M = await import('./desk.js'); M.xdReply((await import('./mechb.js')).MB.H); });
  await a.waitForTimeout(400); for (let i = 0; i < 4; i++) { const t = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? '' : d.innerText; }); if (/Fuentes/.test(t)) break; await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(250); }
  let det = null; for (let i = 0; i < 12 && !(det && det.ink > 0); i++) { if (i) await a.waitForTimeout(200); det = await a.evaluate(() => { const d = document.getElementById('dlg'), cvs = d.querySelector('canvas'); let ink = 0; if (cvs) { try { const px = cvs.getContext('2d').getImageData(0, 0, cvs.width, cvs.height).data; for (let i = 0; i < px.length; i += 16) if (px[i + 3] > 0 && (px[i] + px[i + 1] + px[i + 2]) > 120) ink++; } catch (e) { ink = -1; } } return { t: d.hidden ? '' : d.innerText.replace(/\s+/g, ' '), ink }; }); } /* the face is drawn a frame after the card opens */
  await a.screenshot({ path: shots + '/tmechm_detective.png' });
  console.log('detective', JSON.stringify(det).slice(0, 300));
  if (!/Fuentes/.test(det.t) || !/radio/i.test(det.t)) errs.push('the detective\'s answer is not a radio card in their name: ' + det.t.slice(0, 200)); if (det.ink === 0) errs.push('the detective\'s card has no face');
  await clear();
  // ---------- Ms. Ida Bell at Patrol HQ ----------
  await a.evaluate(() => { const pc = window.__pc, hq = pc.W.lots.find((l) => l.kind === 'hq'); pc.S.evid = [{ sh: pc.MEM.shiftNo, k: 'Phone', t: 'a phone' }]; pc.enterBuilding(hq); });
  await a.waitForFunction(() => window.__pc.inside && window.__pc.W && window.__pc.W.inside, null, { timeout: 8000 }).catch(() => errs.push('could not go inside HQ'));
  let ida = null; for (let i = 0; i < 20 && !ida; i++) { await a.waitForTimeout(250); ida = await a.evaluate(() => { const s = (window.__pc.W.staff || []).find((x) => x.ida); return s ? { x: s.x, y: s.y, n: s.npc.name } : null; }); }
  if (!ida) errs.push('Ms. Ida Bell is not at HQ'); else {
    await a.evaluate((i) => { const pc = window.__pc; pc.P.x = i.x; pc.P.y = i.y + 1.2; }, ida); await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechm_ida.png' });
    await a.evaluate(() => { const s = window.__pc.W.staff.find((x) => x.ida); s.act(); }); await a.waitForTimeout(400);
    let txt = ''; for (let i = 0; i < 6; i++) { txt += ' ' + await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? '' : d.innerText; }); const hasLog = await a.evaluate(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]')].find((x) => /Log today/.test(x.textContent)); if (o) { o.click(); return true; } document.getElementById('dlg').click(); return false; }); if (hasLog) { txt += ' LOG'; break; } await a.waitForTimeout(200); }
    console.log('ida', txt.replace(/\s+/g, ' ').slice(0, 300));
    if (!/Property room|tags|handwriting/.test(txt)) errs.push('Ms. Ida Bell did not speak as the clerk: ' + txt.slice(0, 200)); if (!/LOG/.test(txt)) errs.push('her counter offers no way to log the day\'s tags');
    await clear(); await a.waitForSelector('.dkG.in', { timeout: 5000 }).catch(() => errs.push('logging at her counter did not open the property room')); }
  for (let i = 0; i < 20 && !(await a.evaluate(() => { const HT = window.__pc.late.HOWTO; return !!(HT && HT.all && HT.all().length > 50); })); i++) await a.waitForTimeout(250);
  const ht = await a.evaluate(() => { const HT = window.__pc.late.HOWTO, all = HT.all(); return ['sketchwalk'].filter((k) => !all.find((e) => e.k === k) || !HT.gets(k) || !(HT.MECHANICS || {})[k]); }); if (ht.length) errs.push('How to Play is missing ' + ht);
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
