// dialogue, second batch (dialogue recs D20, D34, D7, D6, D32): a regular quotes what you told them; a passerby gets
// a one-line read; dispatch goes clipped after rough calls; a doubt after a bad call, and the training answering it;
// Castillo's end-of-watch line names what you did
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const tapAll = () => a.evaluate(async () => { const d = document.getElementById('dlg'); for (let i = 0; i < 80 && !d.hidden; i++) { const ch = [...d.querySelectorAll('.dlgOpts [data-k]')].pop(); if (ch) ch.click(); else d.click(); await new Promise((r) => setTimeout(r, 100)); } });
  // D34
  const rd = await a.evaluate(() => [window.__pc.late.pedRead({ acc: 'coffee' }), window.__pc.late.pedRead({ dog: '#fff' })]); if (!/commute/.test(rd[0]) || !/dog/.test(rd[1])) errs.push('the one-line read was off: ' + rd);
  // D20: a named regular quotes you
  const q = await a.evaluate(async () => { const pc = window.__pc, r = pc.regs.find((x) => x.n && pc.NPCS.some((n) => n.id === x.n.id) && !x.n.cat); if (!r) return 'no named regular'; pc.S.saidTo = { [r.n.id]: { t: 'I\'ll walk past the shop every night this week.', sh: pc.MEM.shiftNo - 1 } }; pc.late.clearTalked(); pc.late.npcTalk(r); const d = document.getElementById('dlg'); let txt = ''; for (let i = 0; i < 30 && !d.hidden; i++) { txt += ' ' + d.textContent; const ch = [...d.querySelectorAll('.dlgOpts [data-k]')].find((b) => /How's it going/.test(b.textContent)); if (ch) { ch.click(); await new Promise((r) => setTimeout(r, 400)); txt += ' ' + d.textContent; break; } d.click(); await new Promise((r) => setTimeout(r, 150)); } return [/You told me/.test(txt), !!pc.S.saidTo[r.n.id].q, txt.slice(0, 120)]; });
  console.log('quoted', JSON.stringify(q)); if (!Array.isArray(q) || !q[1]) errs.push('the regular did not quote what you told them');
  await tapAll();
  // D7
  const rt = await a.evaluate(() => { const pc = window.__pc; pc.S.recentG = ['D', 'C']; pc.late.radio('Dispatch', 'Copy, 1-Alpha-12. Nice work out there.'); const m = pc.late.feed[pc.late.feed.length - 1][1]; pc.S.recentG = []; return m; }); if (/^Copy|Nice work/.test(rt)) errs.push('dispatch did not tighten after rough calls: ' + rt);
  // D6
  await a.evaluate(() => { window.__pc.S.doubtSh = -1; window.__pc.late.doubtBeat(); window.__pc.dropCall(); }); await a.waitForFunction(() => { document.querySelectorAll('.lorePop,.tCard').forEach((x) => x.remove()); window.__pc.late.unpause(); if (document.getElementById('dlg').hidden) { window.__pc.closeModal(); window.__pc.dropCall(); } return !document.getElementById('dlg').hidden && /voice in the car|froze|cut out|Castillo|talked over|didn.t say it|Steps|One call|Breathe/.test(document.getElementById('dlg').textContent); }, null, { timeout: 25000, polling: 500 }).catch(async () => errs.push('no doubt after a bad call ' + await a.evaluate(() => JSON.stringify([document.getElementById('dlg').innerText.replace(/\s+/g, ' ').slice(0, 160), window.__pc.free, window.__pc.dbg(), window.__pc.call && window.__pc.call.prio, window.__pc.S.doubtSh, window.__pc.MEM.shiftNo]))));
  await a.evaluate(async () => { const d = document.getElementById('dlg'); for (let i = 0; i < 20 && !d.hidden; i++) { const ch = [...d.querySelectorAll('.dlgOpts [data-k]')].find((b) => /by the steps|training/.test(b.textContent)); if (ch) { ch.click(); } else d.click(); await new Promise((r) => setTimeout(r, 120)); } }); await tapAll();
  if (await a.evaluate(() => window.__pc.S.doubt) !== 'train') errs.push('siding with the training did not stick');
  // D32
  const sg = await a.evaluate(() => { const pc = window.__pc; pc.S.stat = Object.assign(pc.S.stat || {}, { footCatch: (pc.S.stat.footCatch || 0) + 1 }); return pc.late.sgtSays('A'); }); if (!/alleys/.test(sg.t || '')) errs.push('Castillo did not name what you did: ' + JSON.stringify(sg));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
