// covers academy/callplay.js, academy/patrolfam.js, academy/twist.js (satisfaction 3, Mech-AJ): spacing holds for every
// call family, not only the de-escalations (tspacing) and the CAD types (tspreadtypes). A seeded 20-shift run (four
// calls a shift, any family, any of its call titles) with a save and reload at shift 10 fails if, in any scene:
//   - the situation it turns out to be (its truth) comes back while another truth that call could be hasn't played
//     since (callplay.js pre(), S.cpMem);
//   - the same first person comes back within three plays of that scene (when the scene has four or more names);
//   - a kind of call's twist comes back before every twist that fits it has played, or twice running (twist.js).
// Also: every family and core scene took part. No browser: the modules are plain ES modules.
const path = require('path'), url = require('url'); const A = (f) => url.pathToFileURL(path.join(__dirname, '..', 'academy', f)).href;
(async () => { const errs = []; let seed = 31; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const { installCallPlay } = await import(A('callplay.js')), { FAMILIES } = await import(A('patrolfam.js')), T = await import(A('twist.js'));
  let S = {}; let CP = installCallPlay({ S, TS: {} }); CP.addScenes(FAMILIES.filter((f) => f.truths && f.who));
  const HARD = /^(gunpublic|active|barricade|range|line|officer|shots|unsecured)$/;
  const calls = []; for (const sc of CP.SCENES) { const fam = FAMILIES.find((f) => f.id === sc.id); if (fam && fam.calls) fam.calls.forEach((c) => calls.push({ sc: sc.id, title: c[0], kind: c[2], text: c[3] || '' })); }
  /* core scenes: a title their own match reads */ const CORE = { prowler: 'Prowler in the yard', road: 'Fender bender blocking a lane at rush hour', driver: 'New driver frozen in the intersection', hazard: 'Disabled vehicle blocking the lane', welfare: 'Welfare check on an older resident' };
  Object.keys(CORE).forEach((id) => calls.push({ sc: id, title: CORE[id], kind: 'houses', text: '' }));
  const H = {}, played = new Set(), tw = {}; let reloads = 0;
  for (let sh = 1; sh <= 20; sh++) { if (sh === 11) { S = JSON.parse(JSON.stringify(S)); CP = installCallPlay({ S, TS: {} }); CP.addScenes(FAMILIES.filter((f) => f.truths && f.who)); reloads++; } /* a save and reload */
    for (let k = 0; k < 4 * 8; k++) { /* eight passes of four calls: enough plays per scene in twenty shifts to catch an early return */
      const d = calls[Math.floor(Math.random() * calls.length)], c = { title: d.title, text: d.text, kind: d.kind, where: 'Elm St' }, p = CP.pre(c); if (!p) continue; played.add(p.scene);
      const sc = CP.SCENES.find((x) => x.id === p.scene), ct = sc.callTruths && sc.callTruths[c.title], elig = (ct ? sc.truths.filter((x) => ct.indexOf(x.id) >= 0) : sc.truths).map((x) => x.id);
      const h = (H[p.scene] = H[p.scene] || { t: [], n: [] }), recent = h.t.slice(-(sc.truths.length - 1));
      if (elig.length > 1 && recent.indexOf(p.truth) >= 0 && elig.some((x) => recent.indexOf(x) < 0)) errs.push(p.scene + ': ' + p.truth + ' came back at shift ' + sh + ' while ' + elig.filter((x) => recent.indexOf(x) < 0).join('/') + ' had not played');
      h.t = h.t.filter((x) => x !== p.truth).concat(p.truth);
      const k0 = Object.keys(sc.who)[0], who = sc.truths.find((x) => x.id === p.truth).who, pool = ((who && who[k0] && who[k0].names) || sc.who[k0].names).length, n = p.names[k0][0];
      if (pool >= 4 && h.n.slice(-3).indexOf(n) >= 0) errs.push(p.scene + ': ' + n + ' came back within three plays at shift ' + sh); h.n.push(n);
      if (!HARD.test(sc.id)) { const ks = Object.keys(sc.who), mk = (kk) => kk ? { name: p.names[kk][0], first: p.names[kk][0].split(' ')[0], role: p.roles[kk] } : null, tr = sc.truths.find((x) => x.id === p.truth), fits = T.TWISTS.filter((w) => { try { return w.fit(sc, tr, c, mk(ks[0]), mk(ks[1])); } catch (e) { return false; } }).map((w) => w.id);
        const last = S.twL, w = T.choose(S, sc, tr, c, mk(ks[0]), mk(ks[1])); if (w) { const key = c.title.toLowerCase(), R = (S.twS[key] = S.twS[key] || []), th = (tw[key] = tw[key] || []);
          if (th.length && th[th.length - 1] === w.id && fits.length > 1) errs.push(key + ': the ' + w.id + ' twist twice running');
          const unseen = fits.filter((x) => th.indexOf(x) < 0 && x !== last); if (th.indexOf(w.id) >= 0 && unseen.length) errs.push(key + ': the ' + w.id + ' twist came back before ' + unseen.join('/'));
          th.push(w.id); const ri = R.indexOf(w.id); if (ri >= 0) R.splice(ri, 1); R.push(w.id); S.twL = w.id; } } } }
  const want = CP.SCENES.filter((s) => FAMILIES.some((f) => f.id === s.id && f.calls) || CORE[s.id]).map((s) => s.id), miss = want.filter((x) => !played.has(x)); if (miss.length) errs.push('scenes that never played: ' + miss.join(', '));
  if (!S.cpMem || !Object.keys(S.cpMem).length) errs.push('no scene memory in the save');
  console.log('scenes played', played.size, 'of', want.length, '| reloads', reloads, '| twist kinds', Object.keys(tw).length);
  const u = [...new Set(errs)]; console.log(u.length ? 'ERRORS ' + u.slice(0, 8).join(' / ') + (u.length > 8 ? ' (+' + (u.length - 8) + ')' : '') : 'no errors'); process.exit(u.length ? 1 : 0); })();
