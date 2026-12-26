// shared call-scene player for the cinematic tests (2026-12-17): boots a seeded save, opens call scenes straight from
// dispatch and plays them to the end, logging every line (speaker, text), every notebook note under the box, and the
// quiz plates. Answers right or wrong by a pattern, picks choices by a picker, so tests can walk chosen branches.
const BASE = (q) => 'http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle' + (q || '');
async function boot(a, save, q) {
  await a.goto(BASE(q));
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(Object.assign({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } }, s || {}))), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 }); await a.waitForTimeout(1500); await clear(a);
}
async function clear(a) { for (let i = 0; i < 6; i++) { await a.evaluate(() => { document.querySelectorAll('.tCard, .brief .bfSkip').forEach((x) => x.click()); const b = [...document.querySelectorAll('button')].find((x) => /back to patrol|keep patrolling|just patrol|got it|close/i.test(x.innerText) && x.offsetParent && !x.closest('#dlg')); if (b) b.click(); }); await a.waitForTimeout(200); } }
// open one call scene: filter(c) picks which dispatched call (default: any plain scene call)
async function open(a, filt) {
  for (let w = 0; w < 25; w++) {
    const t = await a.evaluate((fs) => { const pc = window.__pc, f = fs ? new Function('x', 'return (' + fs + ')(x)') : null; let c = null; for (let k = 0; k < 40 && !c; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && !(pc.INV && pc.INV.fits(x)) && (!f || f(x))) c = x; else if (x) pc.dropCall(); } if (!c) return null; pc.dropCall(); c.pre = null; window.__lastCall = c; pc.openCallScene(c); return c.title; }, filt ? String(filt) : null);
    if (t) return t; await a.waitForTimeout(300);
  }
  return null;
}
// play the open scene to its end. o.right(i) -> answer right on the i-th question; o.choose(texts) -> index
async function play(a, o) {
  o = o || {}; const log = []; let last = '', still = 0, qi = 0;
  await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => {});
  await a.evaluate(() => { window.__notes = []; if (window.__noteObs) window.__noteObs.disconnect(); window.__noteObs = new MutationObserver(() => { const n = document.getElementById('dlgNote'); if (n && n.classList.contains('on') && window.__notes[window.__notes.length - 1] !== n.textContent) window.__notes.push(n.textContent); }); window.__noteObs.observe(document.getElementById('dlg'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  for (let s = 0; s < 260; s++) {
    await a.evaluate(() => { const sv = document.querySelector('.stopC.in .scVer'); if (sv && !document.querySelector('.stopC .scMark:not([hidden])')) sv.click(); }); /* a traffic stop's document desk: the verdict */
    await a.evaluate(() => { const w = document.querySelectorAll('#dlg .dlgStmt [data-w]:not([disabled])'); if (w.length) w[Math.floor(w.length / 2)].click(); }); /* a witness statement (witness.js): tap a piece, like a player */
    await a.evaluate(() => { const g = document.querySelector('.cuffG'); if (g) g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }); /* the handcuffing sim (a 'wait' line) takes taps, not the dialogue's clicks */
    /* a known fact may come back in any recall format (recall.js): answer it the way a player taps, whatever the format */
    await a.evaluate(() => { const box = document.querySelector('#dlg .dlgRc'); if (!box) return; const $$ = (q) => [...box.querySelectorAll(q)].filter((b) => !b.disabled), go = () => { const g = box.querySelector('#qGo'); if (g && !g.disabled) g.click(); };
      if ($$('.rcB').length) { $$('.rcT').filter((t) => !t.classList.contains('used')).slice(0, $$('.rcB').length).forEach((t) => t.click()); go(); return; } /* tiles: fill every blank */
      if (box.querySelector('.rcSlot')) { $$('[data-s]').forEach((t) => { if (!t.classList.contains('used')) t.click(); }); go(); return; } /* order */
      if (box.querySelector('.rcMatch')) { $$('[data-r]').forEach((r) => { if (!r.classList.contains('used')) r.click(); }); go(); return; } /* match: each right fills the next free left */
      const g = $$('.rcG')[0]; if (g) { g.click(); const f = box.querySelector('[data-f]'); if (f) f.click(); return; } /* skip: a gap, then a step */
      const w = $$('.rcW')[0]; if (w) { w.click(); const f = box.querySelector('#rcFix [data-f]'); if (f) f.click(); return; } /* spot */
      const o = $$('[data-d],[data-p],[data-o]')[0]; if (o) o.click(); }); /* term, which is real, word for word or off */
    const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return { gone: 1 }; const plate = d.querySelector('.dlgPlate b'), sm = d.querySelector('.dlgPlate small'), p = d.querySelector('#dlgP'), qq = d.querySelector('.dlgQ'), rt = d.querySelector('.dlgRetry'); const ch = d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])'), q = d.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])');
      return { who: plate ? plate.innerText : '', sub: sm ? sm.innerText : '', text: p ? p.innerText : qq ? qq.innerText : '', retry: rt ? rt.innerText : '', ch: [...ch].map((b) => b.innerText), q: q.length, wait: !!d.querySelector('.dlgPanel.dlgChoice') && !ch.length && !q.length }; });
    if (st.gone) break;
    const sig = st.who + '|' + st.text + '|' + st.ch.length + '|' + st.q + '|' + st.retry; if (sig === last) { if (still === 6) await a.evaluate(() => { const l = document.querySelector('#dlg .dlgLook [data-l]'); if (l) l.click(); }); /* a routine call's Look first waits for you (item 58: no clock): answer it as a player would */ if (++still > 30) { log.push({ stuck: sig.slice(0, 80) + ' ' + (await a.evaluate(() => document.getElementById('dlg').innerHTML.replace(/<canvas[^>]*>/g, '').slice(-900))) }); break; } } else { still = 0; last = sig; if (st.text || st.retry) log.push({ who: st.who || 'narr', sub: st.sub, text: st.text, retry: st.retry || undefined, q: st.q && !st.retry ? 1 : undefined, /* a second try at the same question is the same plate (mechanics audit, hot car: 3 questions + 1 retry read as 4) */ ch: st.ch.length ? st.ch : undefined }); }
    if (st.ch.length) { const k = o.choose ? o.choose(st.ch) : Math.floor(Math.random() * st.ch.length); { const lc = log[log.length - 1]; if (lc && lc.ch) lc.picked = st.ch[k] || st.ch[0]; else log.push({ who: st.who || 'narr', opts: st.ch, picked: st.ch[k] || st.ch[0] }); } /* what you chose, for transcripts and checks */ await a.evaluate((k) => { const bs = [...document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])')]; (bs[k] || bs[0]) && (bs[k] || bs[0]).click(); }, k); await a.waitForTimeout(300); continue; }
    if (st.q) { const ok = o.right ? o.right(qi) : true; qi++; await a.evaluate((ok) => { const q = window.__curQ; const c = q ? (Array.isArray(q.c) ? q.c[0] : q.c) : 0; const bs = [...document.querySelectorAll('#dlg .dlgOpts.q [data-k]:not([disabled])')]; const b = ok ? bs.find((x) => +x.dataset.k === c) || bs[0] : bs.find((x) => +x.dataset.k !== c) || bs[0]; if (b) b.click(); const okb = document.getElementById('dlgOk'); if (okb) { okb.disabled = false; okb.click(); } }, ok); await a.waitForTimeout(900); continue; }
    if (st.wait) { await a.evaluate(() => { const b = [...document.querySelectorAll('.hiChk, .hiItem, [data-hi]')].find((x) => x.offsetParent); if (b) b.click(); else { const l = document.querySelector('#dlg [data-c="skip"]'); if (l) l.click(); } }); await a.waitForTimeout(250); continue; }
    await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(120);
  }
  const notes = await a.evaluate(() => window.__notes || []); return { log, notes };
}
module.exports = { boot, clear, open, play, BASE };
