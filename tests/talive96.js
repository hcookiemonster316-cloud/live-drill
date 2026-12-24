// alive 96: "Take care. I'll check on you later." is a promise. Saying it to a regular puts a soft promise in the ledger;
// coming back within two shifts gets a line that notices you kept it, coming back later gets one that notices you didn't,
// each said once, and the ledger marks it kept or not.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.dropCall(); });
  // talk to a regular and leave with the check-in goodbye (every other goodbye marked as just said, so it comes up)
  const talk = (pick) => a.evaluate(async (pick) => { const pc = window.__pc, r = pc.regs.find((x) => x.n && pc.NPCS.some((n) => n.id === x.n.id) && !x.n.cat); if (!r) return { err: 'no regular' };
    const L0 = (pc.S.lineSeen = pc.S.lineSeen || {}); for (let k = 0; k < 7; k++) L0['byeT' + k] = k === 0 ? 0 : Date.now() + 1e6; window.__chatted = 0; pc.late.clearTalked(); pc.late.npcTalk(r); const d = document.getElementById('dlg'); let txt = '';
    for (let i = 0; i < 60 && !d.hidden; i++) { txt += ' ' + d.textContent; const bye = [...d.querySelectorAll('.dlgOpts [data-k]')].find((x) => (pick ? /check on you later/i : /\S/).test(x.textContent) && (!pick || true)); const opts = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')];
      const chat = !pick && !window.__chatted && opts.find((x) => /How's it going/i.test(x.textContent)); if (chat) { window.__chatted = 1; chat.click(); } else if (pick && bye) { bye.click(); } else if (opts.length) opts[opts.length - 1].click(); else d.click(); await new Promise((res) => setTimeout(res, 150)); }
    return { id: r.n.id, txt, ledger: (pc.S.ledger || []).filter((p) => p.who === r.n.id) }; }, pick);
  const t1 = await talk(true); if (t1.err) errs.push(t1.err); const soft = (t1.ledger || []).find((p) => p.soft);
  console.log('said', !!soft, soft && soft.t); if (!soft) errs.push('the check-in goodbye did not go in the ledger');
  // back the same shift: they notice you kept it
  const t2 = await talk(false); const k2 = (t2.ledger || []).find((p) => p.soft);
  console.log('kept', k2 && k2.kept, (t2.txt.match(/You said you'd come by|actually came back|said later|don't mean it|checked on me|Back like you said/) || [])[0]);
  if (!k2 || k2.kept !== 1 || !k2.raised) errs.push('coming back did not keep the promise'); if (!/You said you'd come by|actually came back|said later|don't mean it|checked on me|Back like you said/.test(t2.txt)) errs.push('they never noticed you came back');
  // a new one, and back four shifts later: they noticed that too
  await a.evaluate(() => { const pc = window.__pc; pc.S.ledger = []; }); await talk(true); await a.evaluate(() => { const pc = window.__pc; (pc.S.ledger || []).forEach((p) => { if (p.soft) p.sh = pc.MEM.shiftNo - 4; }); });
  const t3 = await talk(false); const k3 = (t3.ledger || []).find((p) => p.soft);
  console.log('late', k3 && k3.kept, (t3.txt.match(/forgotten me|took a while|few days ago|now you come by|waited on that|long enough/) || [])[0]);
  if (!k3 || k3.kept !== 0 || !k3.raised) errs.push('a late return was not marked'); if (!/forgotten me|took a while|few days ago|now you come by|waited on that|long enough/.test(t3.txt)) errs.push('they never noticed you were late');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
