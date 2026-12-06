// talk, second set (PLANDLG2.md 128, 137, 138, 139, 170, 177, 179, 180, 187, 188): a text from someone who trusts you
// with a reply chip; a drifted rumor you can set straight; a nickname the street uses; the line of the shift, the
// training officer's daily report and the handoff on the shift report; the promise list on Your Path
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1500); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, T2 = pc.T2(), WV = pc.WV(), o = {}; pc.t2force(true);
    const n = pc.NPCS.find((x) => x.name && !x.cat); if (n) { S.npc[n.id] = 4; S.cell = S.cell || {}; S.cell[n.id] = 1; } o.text = T2.text(); o.who = n && n.id;
    WV.emit('call', { where: 'Palm Street', title: 'Noise' }, { choices: [{ t: 'x' }] }); o.drift = S.drift && S.drift.t; T2.driftHeard();
    S.stat = S.stat || {}; S.stat.kneelKid = 3; o.nick = T2.nick(); o.fact = pc.lineFacts().nick;
    WV.emit('choice', { t: '🤝 "I believe you. Let\'s get you home."' }, true); o.end = WV.emit('end').join('');
    if (n) { S.npc[n.id] = 4; o.beats = T2.BEATS.map((bt) => { try { const l = bt({ n }, n.id, n, 4); return l ? (Array.isArray(l) ? 1 : 'bad') : 0; } catch (e) { return 'E ' + e.message; } }); }
    { const D = pc.DE; D.start({ deesc: 'lockout' }, () => {}); o.acts = (D.state.acts || []).filter((x) => x === 'echo' || x === 'face'); D.end('win'); pc.closeModal(); }
    pc.PATH.panel(); o.prom = !!document.querySelector('#modal .t2Prom'); pc.closeModal(); return o; });
  await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.sceneFb = true; pc.WV().emit('call', { title: 'Noise complaint' }, { choices: [] }); });
  await a.waitForTimeout(4200); const sfb = await a.evaluate(() => { const b = document.querySelector('.sfb [data-f=good]'); if (b) b.click(); return !!b && (window.__pc.S.sceneFb || []).length; });
  const chips = await a.evaluate(() => [...document.querySelectorAll('.ackChip')].map((x) => x.textContent));
  console.log(JSON.stringify(Object.assign({}, r, { end: r.end.replace(/<[^>]+>/g, ' ').slice(0, 300) }), null, 0), JSON.stringify(chips));
  if (!r.text || r.text !== r.who) errs.push('no text from someone who trusts you');
  if (!/Palm Street/.test(r.drift || '')) errs.push('no drifted rumor');
  if (r.nick !== 'the one who kneels' || r.fact !== r.nick) errs.push('no nickname: ' + r.nick);
  if (!/LINE OF THE SHIFT/.test(r.end) || !/believe you/.test(r.end)) errs.push('no line of the shift');
  if (!/DAILY OBSERVATION REPORT/.test(r.end) || !/HANDOFF/.test(r.end)) errs.push('no observation report or handoff');
  if (!r.beats || r.beats.some((x) => typeof x === 'string') || r.beats.filter((x) => x === 1).length < 4) errs.push('talk beats failed: ' + JSON.stringify(r.beats));
  if ((r.acts || []).length !== 2) errs.push('say it back / save face missing from talks: ' + r.acts);
  if (!chips.some((c) => /Return it to/.test(c)) && !(await a.evaluate(() => !!window.__pc.S.lost))) errs.push('no lost-and-found item after a call');
  if (!sfb) errs.push('no scene feedback strip');
  if (!r.prom) errs.push('no promise list on Your Path');
  if (!chips.some((c) => /Text back/.test(c)) && !chips.some((c) => /Set it straight/.test(c))) errs.push('no reply chips');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
