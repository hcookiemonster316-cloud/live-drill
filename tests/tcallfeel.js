// calls feel like one scene with real people in it (items 4, 169, 294, 2026-12-17): plays seeded street calls with
// a partner riding and checks the transcript. No range-framed line (range instructor, cease fire, "the line") plays off the
// range; nobody calls Walsh "her"; Castillo never speaks in person on a call she isn't riding; feedback is a person's
// line, and the fact sits alone in the notebook line under the box, word for word.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=7&calm');
  const pt = await a.evaluate(() => window.__pc.S.vpart); console.log('riding: ' + pt); if (pt !== 'walsh') fail.push('Walsh is not riding: ' + pt); const RANGE = /range instructor|cease fire|\b(on|off|stops) the line\b|firing line/i; let n = 0, notes = 0, qs = 0;
  for (let k = 0; k < 5; k++) {
    const t = await C.open(a, (x) => !/range|on the line|lane|qualification/i.test(x.title + ' ' + x.text)); if (!t) { fail.push('no street call'); break; }
    const r = await C.play(a, { right: (i) => (i + k) % 2 === 0 }); n++; notes += r.notes.length;
    const qt = new Set(r.log.filter((l) => l.q).map((l) => l.text)); // question stems are item 292's business, not outcome framing
    r.log.forEach((l) => { if (qt.has(l.text)) { if (l.q) qs++; return; } if (l.stuck) fail.push(t + ': stuck ' + l.stuck); if (l.q) qs++;
      if (RANGE.test(l.text || '')) fail.push(t + ': range line on the street: ' + l.text.slice(0, 90));
      if (/your partner shakes her/i.test(l.text || '')) fail.push(t + ': Walsh called her: ' + l.text.slice(0, 90));
      if (l.text && /Castillo/i.test(l.who) && !/radio|whole district/i.test(l.who + l.sub + l.text)) /* a card with no spoken text (a recall card's asker) is not Castillo in person */ /* a radio line that ends the scene shows in the box, its plate reading "📻 on the radio" */ fail.push(t + ': Castillo in person while Walsh rides: ' + l.text.slice(0, 60));
      if (/^(No\. Thing is:|Not quite\. The way it works:|Hm\. No\. The book says:)/.test(l.text || '')) fail.push(t + ': reaction and fact in one box: ' + l.text.slice(0, 80));
      if (l.retry && /One more try/.test(l.retry)) fail.push(t + ': system retry line'); });
    r.notes.forEach((x) => { if (String(x).trim().length < 12) fail.push('empty notebook note: ' + x); });
    if (k === 0) console.log(r.log.slice(0, 40).map((l) => '  ' + (l.who || '') + ': ' + (l.text || l.stuck || '').slice(0, 110)).join('\n'));
    await C.clear(a);
  }
  console.log(n + ' calls, ' + qs + ' question lines, ' + notes + ' notebook notes');
  if (qs && !notes) fail.push('no notebook line under the box after ' + qs + ' questions');
  console.log(fail.length ? 'ERRORS ' + fail.slice(0, 6).join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
