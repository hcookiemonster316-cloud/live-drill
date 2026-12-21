// scene backdrops that match where and when (backdrop.js, owner 2026-12-20): the stage is painted from the real place
// (its building, its sign, the lamp and trees there, the district), at the hour band (day and night look different:
// windows and porch lights come on, the sky goes dark) and in the weather (rain is in the key and on the set). Inside
// the Night Owl the stage shows the diner with a window onto the same hour, and the fire quest's smoke out back; a
// phone held upright gets the ceiling above the frame instead of an empty band. A call's stage shows who else is
// really there (the incident's people), and the speaker acts the line.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const fail = [];
  const page = async (w, h, dpr, save) => { const a = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr || 1 })).newPage(); a.on('pageerror', (e) => fail.push(e.message)); await C.boot(a, Object.assign({ cfg: { sound: false, rideWith: 'walsh' } }, save || {}), '&seed=7&calm'); await a.evaluate(() => window.__pc.holdCalls(9999)); return a; };
  const hour = (a, h, wx) => a.evaluate(([h, wx]) => { const pc = window.__pc; pc.setClock(0); const st = pc.hourNow(); pc.setClock(((h - st + 24) % 24) * 60); pc.FX.rain = wx === 'rain'; pc.FX.storm = false; pc.FX.fog = wx === 'fog'; }, [h, wx]);
  // a conversation at a house, at the hour asked: what the stage painted, and how bright the set is
  const talkAt = (a, kind) => a.evaluate(async (kind) => { const pc = window.__pc, l = pc.W.lots.find((x) => x.kind === kind && x.door); pc.P.x = l.door[0] + .5; pc.P.y = l.door[1] + .5; pc.P.path = [];
    pc.dialogue([['castillo', 'Quiet street. Take a look before we knock.'], ['narr', 'A dog barks two houses down.']], () => {}, { focus: [pc.P.x, pc.P.y] });
    for (let i = 0; i < 60 && !pc.SC.stageOn; i++) await new Promise((r) => setTimeout(r, 50)); const s = pc.SC.stageOn; if (!s || !s.set) return null; const g = s.set.c.getContext('2d'), d = g.getImageData(0, 0, 480, 270).data; let sum = 0; for (let i = 0; i < d.length; i += 16) sum += d[i] + d[i + 1] + d[i + 2];
    const out = { key: s.set.key, ms: s.set.ms, lum: Math.round(sum / (d.length / 16) / 3), name: l.name }; const dl = document.getElementById('dlg'); for (let i = 0; i < 20 && !dl.hidden; i++) { dl.click(); await new Promise((r) => setTimeout(r, 120)); } for (let i = 0; i < 40 && pc.SC.stageOn; i++) await new Promise((r) => setTimeout(r, 50)); return out; }, kind);
  const a = await page(1280, 720, 1, { shift: 'day' });
  await hour(a, 13); const day = await talkAt(a, 'houses'); await hour(a, 16, 'rain'); const rain = await talkAt(a, 'houses');
  console.log('day', JSON.stringify(day)); console.log('rain', JSON.stringify(rain));
  if (!day || !/\|day\|/.test(day.key) || day.key.indexOf(day.name) < 0) fail.push('the day stage is not the real place at the right hour: ' + (day && day.key));
  if (!rain || !/\|w\|/.test(rain.key)) fail.push('the rain is not on the stage: ' + (rain && rain.key));
  if (day && day.ms > 80) fail.push('the backdrop took ' + day.ms.toFixed(0) + ' ms to paint');
  await a.close();
  const n = await page(1280, 720, 1, { shift: 'night' }); await hour(n, 23); const night = await talkAt(n, 'houses'); console.log('night', JSON.stringify(night));
  if (!night || !/\|night\|/.test(night.key)) fail.push('the night stage is not night: ' + (night && night.key)); else if (day && !(night.lum < day.lum - 20)) fail.push('night is not darker than day (' + night.lum + ' vs ' + day.lum + ')');
  await n.close();
  // the Night Owl, inside, the fire quest's step: the diner, its window, the smoke out back; on a phone, the ceiling above
  const p = await page(412, 915, 2.625, { shift: 'day' }); await hour(p, 8);
  const din = await p.evaluate(async () => { const pc = window.__pc, l = pc.W.lots.find((x) => /Night Owl/.test(x.name || '')) || pc.W.lots.find((x) => x.kind === 'diner'); if (!l) return null; pc.P.x = l.door[0] + .5; pc.P.y = l.door[1] + .5; pc.enterBuilding(l); for (let i = 0; i < 60 && !pc.inside; i++) await new Promise((r) => setTimeout(r, 50));
    pc.dialogue([['dot', 'The dumpster? Two in the morning. I was counting the drawer.'], ['dot', '(nods) Didn\'t smell like garbage burning, either.']], () => {}, { focus: [pc.P.x, pc.P.y], kicker: 'SMOKE DOWNTOWN · 2 OF 7' });
    for (let i = 0; i < 60 && !pc.SC.stageOn; i++) await new Promise((r) => setTimeout(r, 50)); const s = pc.SC.stageOn, up = document.querySelector('.brief.stage .stgUp'); return s && s.set ? { key: s.set.key, up: !!up && up.getBoundingClientRect().height > 40, name: l.name } : { none: 1, name: l.name }; });
  console.log('diner', JSON.stringify(din)); if (!din || !din.key) fail.push('no stage inside the diner'); else { if (!/\|in\|/.test(din.key) || !/smoke/.test(din.key)) fail.push('the diner stage is not the diner with smoke out back: ' + din.key); if (!din.up) fail.push('the phone shows an empty band above the stage'); }
  await p.waitForTimeout(900); await p.screenshot({ path: 'w_backdrop_diner_phone.png' }); await p.close();
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
