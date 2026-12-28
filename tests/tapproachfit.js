// covers academy/callplay.js (approachTable, onRoad), academy/fadata.js: a call only asks questions that belong to it.
// First-hour report (Polish26): the guided range call "Cadet dropped a pistol on the line" (HQ) asked the cruiser
// walk-around ("The car sat all shift. Before you roll?"). Every way-in question is about driving to the call, so none
// may come up on a call you walk to (the range, HQ, the academy); and the range's calls must still find their own scene
// (callplay's scene match on the title), never another call's.
const path = require('path'), { pathToFileURL } = require('url'); const A = (f) => pathToFileURL(path.join(__dirname, '..', 'academy', f)).href;
(async () => { globalThis.window = globalThis.window || globalThis; const errs = [];
  const CP = await import(A('callplay.js')), FA = await import(A('fadata.js'));
  const T = CP.approachTable({ isNight: () => true, hourNow: () => 23, FX: { rain: true } });
  let n = 0, onsite = 0;
  for (const [d, list] of Object.entries(FA.CALLS)) for (const c0 of list) { const c = { title: c0[0], prio: c0[1], kind: c0[2], text: c0[3] }; n++;
    const site = c.kind === 'hq' || CP.ONSITE.test(c.title + ' ' + c.text); if (site) onsite++;
    const fits = T.filter((x) => x.fit(c)).map((x) => x.q);
    if (site && fits.length) errs.push('"' + c.title + '" (' + c.kind + ') would ask: ' + fits.join(' | ')); }
  const pistol = { title: 'Cadet dropped a pistol on the line', prio: 3, kind: 'hq', text: 'Range control reports a firearm on the ground at lane four.' };
  if (T.some((x) => /car sat all shift/.test(x.q) && x.fit(pistol))) errs.push('the walk-around still fits the dropped-pistol call');
  const street = { title: 'Suspicious vehicle', prio: 3, kind: 'street', text: 'A car has been parked with the engine running for an hour.' };
  if (!T.some((x) => x.fit(street))) errs.push('no way-in question fits an ordinary street call any more');
  if (!onsite) errs.push('no on-site calls found in fadata (test is not checking anything)');
  if (errs.length) { console.log('ERRORS ' + errs.slice(0, 12).join(' / ')); process.exit(1); } console.log(n + ' calls, ' + onsite + ' on site'); console.log('no errors'); /* run.sh reads the last line, word for word */
})().catch((e) => { console.log('FAIL tapproachfit ' + e.message); process.exit(1); });
