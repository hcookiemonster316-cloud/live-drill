// Finished arcs show on the street (Journey11, the cheap payoffs): a model Porch Watch puts WE CALL on Maple Court, a
// mediation deal that holds puts its sign where it lives, the District 2 election has lawn signs from the first event
// to the count and the winner's thank-you after, and every sign fits the plate (14 letters) at a place that exists in
// its district. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const { DISTRICTS } = await mod('data.js'), A2 = await mod('act2.js'), PW = await mod('porchwatch.js'), MD = await mod('mediate.js'), EL = await mod('election.js');
  const names = (d) => { const n = []; const w = (a) => a.forEach((x) => { if (Array.isArray(x)) n.push(x[1]); else if (x && x.strip) w(x.strip); }); w(DISTRICTS[d].lots); return n; };
  const fit = (what, d, at, a, b) => { if (names(d).indexOf(at) < 0) errs.push(what + ': no ' + at + ' in district ' + d); [a, b].forEach((t) => { if (!t || t.length > 14) errs.push(what + ': "' + t + '" does not fit the plate'); }); };
  fit('porch', 1, 'Maple Court', PW.SIGN.sign, PW.SIGN.sub);
  for (const d in MD.STREET) { const [at, a, b] = MD.STREET[d]; fit('mediation ' + d, +d, at, a, b); }
  EL.YARD.forEach((m) => fit('yard', m.d, m.at, m.text, m.sub)); ['beckett', 'albright'].forEach((w) => fit('thanks ' + w, 1, 'Eastside Community Center', EL.THANKS[w][0], EL.THANKS[w][1]));
  // a save that ended a model watch before the sign existed gets it at load
  { const S = { flags: { porchModel: 1 }, stat: { shifts: 20 } }, n0 = A2.MARKS.length; try { PW.installPorch({ S, W: () => null, cues: () => null }); } catch (e) { errs.push('porch install: ' + e.message); }
    if (!((S.ever || {}).place || {})['1:Maple Court']) errs.push('no WE CALL sign on Maple Court'); if (!A2.MARKS.slice(n0).some((m) => m.text === 'WE CALL')) errs.push('WE CALL is not on the street'); }
  // the election's lawn signs go up after the first event and come down at the count
  { const S = { stat: { shifts: 20 }, grp: { 1: { v: [60, 40] } }, elec: { st: 1, k: [0], g: ['good'], sh: 5 } }; let I = null; try { I = EL.installElection({ S, W: () => null, cues: () => null, saveS() {} }); } catch (e) { errs.push('election install: ' + e.message); }
    if (I) { I.tick(); if (A2.MARKS.filter((m) => /^elec:yard/.test(m.q || '')).length !== 2) errs.push('no lawn signs during the campaign'); S.elec.won = 'beckett'; I.tick();
      if (A2.MARKS.some((m) => /^elec:yard/.test(m.q || ''))) errs.push('the lawn signs stayed after the count'); if (!((S.ever || {}).place || {})[EL.THANKS.k]) errs.push('no thank-you after the count'); } }
  if (errs.length) { console.log('FAIL tstreetpay\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tstreetpay: finished arcs on the street'); console.log('no errors');
})().catch((e) => { console.log('FAIL tstreetpay', e); process.exit(1); });
