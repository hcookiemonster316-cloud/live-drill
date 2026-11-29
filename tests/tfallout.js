// every choice comes back (fallout.js, owner's call 2026-11-28): each of the 197 choices that used to set a flag nothing
// read now has a payoff. The person who was there remembers (their memory lines hold it), and the next roll call says
// how things turned out. Without a browser: every payoff names a real person and is a full sentence; in the browser: a
// regular's memory carries it, and the briefing tells it once.
const { chromium } = require('playwright');
(async () => {
  const B = require('url').pathToFileURL(require('path').resolve(__dirname, '../academy')).href + '/', errs = [];
  const fo = await import(B + 'fallout.js'), dt = await import(B + 'data.js');
  const ids = new Set(dt.NPCS.map((n) => n.id)); let n = 0;
  for (const k in fo.FALLOUT) { const [who, say, brief] = fo.FALLOUT[k]; n++; if (!say && !brief) errs.push(k + ': no payoff'); if (who && !ids.has(who)) errs.push(k + ': nobody called ' + who); if (say && !who) errs.push(k + ': a line with nobody to say it');
    [say, brief].forEach((t) => { if (t && !/[.?!"”]$/.test(t)) errs.push(k + ': not a full sentence'); if (t && t.length > 260) errs.push(k + ': too long'); }); }
  console.log(n + ' choices with payoffs');
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(async () => { const T = await import('./tales.js'), pc = window.__pc; const dot = (T.TALE_MEMORY.dot || []).some((m) => m[0] === 'flag:owlLetter');
    pc.S.flags.vanceTalk = Date.now(); pc.S.flags.u_k92 = Date.now() - 5000; pc.closeModal && pc.closeModal(); document.getElementById('modal').hidden = true;
    const shown = pc.MEM.briefing(); const txt = document.getElementById('modal').innerText; document.getElementById('modal').hidden = true; const again = pc.MEM.briefing();
    return { dot, shown, has: /Mr\. Vance called/.test(txt) && /nineteen minutes/.test(txt), again }; });
  if (!r.dot) errs.push('Dot does not remember the letter'); if (!r.shown || !r.has) errs.push('the briefing did not tell how it turned out'); if (r.again) errs.push('the same payoff was told twice');
  await b.close(); console.log(JSON.stringify(r)); console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
