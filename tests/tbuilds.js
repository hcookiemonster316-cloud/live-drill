// officer builds: skills + gear + the way you handle calls add up to a style, and the style changes how calls play
// talker: a read of what the person needs before the ways choice; observer: a case-file note per call; driver: longer
// first-on-scene window; by the book: no arguments. Plus the style card on the skill tree and the banner when it lands.
const { chromium } = require('playwright');
const base = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: { 0: 1 }, cfg: { callCine: false, text: 'instant', checkEvery: 9999 } };
const SAVES = {
  talker: { skills: { com1: 1, com2: 1 }, ways: { talk: 9 } },
  observer: { skills: { inv1: 1, inv2: 1 }, ways: { observe: 9 } },
  driver: { skills: { pat1: 1, pat2: 1 }, drills: { a: { m: 3, t: 20 }, b: { m: 3, t: 20 } } },
  book: { skills: { tac1: 1, tac2: 1 }, ways: { enforce: 9 } },
  none: { skills: { com1: 1, inv1: 1 } }
};
(async () => { const b = await chromium.launch(); const errs = []; const out = {};
  // the five saves run side by side, each in its own page
  const one = async (k) => {
    const a = await b.newPage({ viewport: { width: 420, height: 860 } }); a.on('pageerror', (e) => errs.push(k + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=4');
    await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), { ...base, ...SAVES[k] });
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone'); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.BLD, null, { timeout: 20000 });
    const clear = async () => { for (let i = 0; i < 6; i++) { await a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"]').forEach((x) => x.click()); document.querySelectorAll('.tCard, .promo button, .rv button').forEach((x) => x.click()); const m = document.getElementById('modal'); if (!m.hidden) { const bt = m.querySelector('#mClose,#mDone,button'); if (bt) bt.click(); } }); await a.waitForTimeout(120); } };
    await clear();
    const r = await a.evaluate(() => { const B = window.__pc.BLD; return { style: B.style(), fast: B.fastWin(), argue: B.argue(.3) }; });
    // the banner arrives from the periodic check
    r.banner = await a.waitForFunction(() => window.__pc.S.build !== undefined && (window.__pc.S.build || null) === window.__pc.BLD.style(), null, { timeout: 9000 }).then(() => a.evaluate(() => window.__pc.S.build || null)).catch(() => 'never');
    // play a few calls and keep every line the scene shows
    const cov0 = await a.evaluate(() => ((window.__pc.S.stat || {}).c11Cover || 0)); const said = new Set(); const olog0 = await a.evaluate(() => { if (window.__pc.DLG_LOG) window.__pc.DLG_LOG.length = 0; return (window.__pc.S.olog || []).length; });
    for (let n = 0; n < (k === 'talker' ? 4 : k === 'observer' ? 3 : 2); n++) {
      await a.evaluate(() => { const pc = window.__pc; let c = pc.curCall; if (!c) { pc.dispatchCall(); c = pc.curCall; } if (!c) return; pc.dropCall(); delete c.ops; delete c.deesc; c.pre = null; window.__cc = c; pc.openCallScene(c); });
      for (let i = 0, idle = 0; i < 90 && idle < 8; i++) { await a.waitForTimeout(380); /* the dialogue ignores taps that come faster than a person's */
        const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.querySelector('.dlgOpts button.read .rd')) window.__sawRead = 1; if ([...d.querySelectorAll('.dlgOpts [data-k]')].some((x) => /Talk it through/.test(x.innerText))) window.__waysN = (window.__waysN || 0) + 1; if (d.hidden) return null; const t = d.innerText.replace(/\s+/g, ' '); const qb = [...d.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])')]; if (qb.length) { const q = window.__curQ; (qb.find((x) => +x.dataset.k === q.c) || qb[0]).click(); return t; } const ch = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')].filter((x) => !/^\s*Leave\s*$/.test(x.innerText)); const w = ch.find((x) => /Talk it through|Look it over|by the book/.test(x.innerText)); if (w || ch[0]) { (w || ch[0]).click(); return t; } d.click(); return t; });
        if (st == null) idle++; else { idle = 0; said.add(st.slice(0, 200)); } }
      await clear();
    }
    const sawRead = await a.evaluate(() => !!window.__sawRead); r.lines = said.size; r.waysN = await a.evaluate(() => window.__waysN || 0); r.ways = [...said].some((x) => /Talk it through|Look it over/.test(x)); 
    r.read = sawRead; r.cover = (await a.evaluate(() => ((window.__pc.S.stat || {}).c11Cover || 0))) > cov0; /* covering while backup talks (core11 52) also marks the way that fits, on a scene with no person to read */ const logged = await a.evaluate(() => (window.__pc.DLG_LOG || []).map((x) => x.text || '').join(' | ')); /* every line the dialogue showed, not only the ones a 380 ms sample caught */ r.intent = [...said, logged].some((x) => /hands still|dish towel|looking back at the door|close enough to hear|phone in both hands|already shouting|pacing a line|jaw tight|then at the problem|wants you to know it|won.t look at you|glancing at the car|very friendly, very fast|story ready|laughs at nothing|holding out an ID|keys in hand|checks a watch|tired smile|back of an envelope/.test(x)); // the talker's read shows exactly when there's a person to read
    if (k === 'observer') await a.waitForFunction((n) => (window.__pc.S.olog || []).length > n, olog0, { timeout: 8000 }).catch(() => {}); /* the note lands when the scene closes: wait on it, not on a pause */
    r.notes = await a.evaluate((n) => (window.__pc.S.olog || []).slice(n).filter((e) => /^At /.test(String(e[2] || ''))).length, olog0); /* only the observer's call notes: a cold file or a bulletin can land in the case file mid-run */
    // open the skill tree; anything still queued (a report, a promotion) gets closed first
    for (let i = 0; i < 12 && !(await a.evaluate(() => !!document.querySelector('.bdCard'))); i++) { await clear(); await a.evaluate(() => { const t = document.querySelector('.lkTabs [data-t=skills]'); if (t) t.click(); else { window.__pc.closeModal(); window.__pc.locker('skills'); } }); await a.waitForTimeout(400); }
    await a.waitForSelector('.bdCard', { timeout: 5000 }); r.card = await a.evaluate(() => document.querySelector('.bdCard h4').textContent);
    if (k === 'talker') await a.screenshot({ path: 'tbuilds_card.png' });
    out[k] = r; console.log(k, JSON.stringify(r)); await a.close();
  };
  await Promise.all((process.argv[2] ? [process.argv[2]] : Object.keys(SAVES)).map(one));
  const want = { talker: (r) => r.style === 'talker' && (r.read === r.intent || (r.read && r.cover)) && r.notes === 0 && /Talker/.test(r.card), observer: (r) => r.style === 'observer' && !r.read && r.notes > 0 && /Observer/.test(r.card),
    driver: (r) => r.style === 'driver' && r.fast === 75 && !r.read, book: (r) => r.style === 'book' && r.argue === 0, none: (r) => r.style === null && r.fast === 40 && r.argue === .3 && r.notes === 0 /* talking through a few calls can make this one a talker by the end: that's the design */ };
  Object.keys(want).forEach((k) => { if (!want[k](out[k])) errs.push(k + ' style did not play as designed: ' + JSON.stringify(out[k])); if ((out[k].banner === 'never' ? null : out[k].banner) !== out[k].style) errs.push(k + ' banner/state ' + out[k].banner); });
  // every playstyle is catered to (polish16): the Your Style outfit dresses the style you play, with its perk, in the locker
  const a = await b.newPage({ viewport: { width: 420, height: 860 } }); await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=3'); await a.waitForFunction(() => window.__pc && window.__pc.S, null, { timeout: 30000 });
  const sk = await a.evaluate(async () => { const I = await import('/academy/items.js'), o = I.OUTFITS.style, out = {}; const k0 = globalThis.__pcStyle; globalThis.__pcStyle = null; out.none = [o.name, Object.keys(o.perk).length]; globalThis.__pcStyle = 'talker'; out.talker = [o.name, o.kit.hat, o.perk.rap]; globalThis.__pcStyle = 'book+observer'; out.hy = o.name; const S = window.__pc.S, of0 = S.outfit; S.outfit = 'style'; out.tot = I.gearTotals(S).tac; out.html = /Inspector/.test(I.equipHTML(S, 9999, { res: 3, per: 3, rap: 3, com: 3, tac: 3 }, { res: 3, per: 3, rap: 3, com: 3, tac: 3 })); S.outfit = of0; globalThis.__pcStyle = k0; return out; });
  console.log('style kit', JSON.stringify(sk)); if (sk.none[0] !== 'Your Style' || sk.none[1]) errs.push('Your Style before a style: ' + sk.none); if (sk.talker[0] !== 'Community Polo' || sk.talker[2] !== 1) errs.push('the talker\'s uniform: ' + sk.talker); if (sk.hy !== 'Inspector\'s Tunic') errs.push('a hybrid does not wear its own cut (polish17): ' + sk.hy); if (!(sk.tot >= 1) || !sk.html) errs.push('the style outfit\'s perk or locker row is missing');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
