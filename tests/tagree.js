// the map, the radio and the scene tell the same story (owner, 2026-12-21: "If there is a dispatch call I should be able
// to actually see what is happening on the map"). For every call in the game that is staged on the street (incident.js),
// with several seeds: the people on the street are the call's own people (the names callplay.js rolled once, CPL.pre)
// in the same clothes the scene's portrait and stage give them; a call about a gun shows the gun where dispatch put it
// (in his hand or in his waistband) and no other call shows one; a man barricaded inside is not standing on the
// sidewalk; a crash dispatch calls two cars shows two crumpled cars; the minimap has a dot for every person and car;
// the stage puts opposite you someone who is really there (or on the phone) and everyone else who is there behind them.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=3&calm');
  const r = await a.evaluate(async () => {
    const pc = window.__pc, INC = pc.INC; await INC.ready; const out = { n: 0, fams: {}, errs: [] }; const err = (c, m) => { if (out.errs.length < 40) out.errs.push(c.title + ': ' + m); };
    const mods = await Promise.all(['./fadata.js', './vodata.js', './ch5data.js', './epicdata.js'].map((f) => import(new URL(f, location.href).href).catch(() => ({}))));
    const all = []; for (const m of mods) for (const k of ['CALLS', 'CALLS_CH5', 'WX_CALLS']) { const T = m[k]; if (!T) continue; for (const l of Object.keys(T)) for (const c of T[l] || []) if (Array.isArray(c) && typeof c[0] === 'string') all.push(c); }
    for (let i = 0; i < 200 && !pc.CPL.SCENES.some((x) => x.fam); i++) await new Promise((r) => setTimeout(r, 100)); /* the everyday patrol calls load after boot (patrolcalls.js) */
    try { (await import(new URL('./patrolcalls.js', location.href).href)).PATROL_CALLS.forEach((c) => all.push(c)); } catch (e) {}
    const seen = new Set(), calls = all.filter((c) => !seen.has(c[0]) && seen.add(c[0])).map((c) => ({ c }));
    for (const k of Object.keys(INC.STAGE)) { const m = /^(de|op):(.+)$/.exec(k); if (m) calls.push({ c: [k, 2, 'houses', 'Talk it down.'], [m[1] === 'de' ? 'deesc' : 'ops']: m[2] }); } /* the de-escalations and the patrol jobs, as their setups say */
    const lot = pc.W.lots.find((l) => l.door && l.kind === 'houses') || pc.W.lots.find((l) => l.door), x = lot.door[0] + .5, y = lot.door[1] + .5;
    const KEYS = ['skin', 'hair', 'shirt', 'pants', 'top', 'kid', 'age', 'build', 'acc'], sig = (lk) => JSON.stringify(lk ? KEYS.map((k) => lk[k]).concat([lk.kit ? lk.kit.shirt : null]) : null);
    const GUN = /\b(gun|pistol|handgun|firearm)\b/i;
    for (const { c: cc, deesc, ops } of calls) for (const seed of [1, 2, 3]) {
      pc.seed(seed); const c = { title: cc[0], prio: cc[1], kind: cc[2] === 'any' ? 'street' : cc[2], text: cc[3] || '', where: 'Test Street', x, y, les: 0, t0: 0, deesc: deesc || null, ops: ops || null };
      const X = INC._stage(c); if (!X) continue; out.n++; out.fams[X.type] = (out.fams[X.type] || 0) + 1; const words = c.title + ' ' + c.text, pre = c.cpPre, here = X.people.filter((p) => !p.gone);
      // 1 the call's own people, by name and by look, the same on the street as in the scene
      for (const p of here) { const k = !p.hide && /^cp_(.+)$/.exec(p.id); if (k && pre) { if (!pre.names[k[1]] || pre.names[k[1]][0] !== p.name) err(c, 'the street has ' + p.name + ' as ' + k[1] + ', the scene ' + (pre.names[k[1]] || [])[0]); else { pc.sayAs(p.id, { name: pre.names[k[1]][0], icon: pre.icons[k[1]], role: pre.roles[k[1]] + ' · ' + c.where }); if (sig(pc.castLook(p.id)) !== sig(p.look) && !(p.look.kid && X.type === 'gunpublic')) err(c, p.name + ' dresses differently on the street and in the scene'); } }
        if (p.id === 'caller') { if (!c.vpre || c.vcn !== p.name) err(c, 'the caller on the street is not the caller the scene opens on'); pc.sayAs('caller', { name: c.vcn, icon: c.vci, role: 'Caller · ' + c.where }); if (sig(pc.castLook('caller')) !== sig(p.look)) err(c, 'the caller dresses differently on the street and in the scene'); } }
      if (pre) { try { const K = pc.CPL.build(c, 'caller', 0, []); if (K) for (const k of Object.keys(pre.names)) { const t = pc.TEMP['cp_' + k]; if (!t || t.name !== pre.names[k][0]) err(c, 'the scene renamed ' + k); } } catch (e) { err(c, 'scene build: ' + e.message); } }
      // 2 a weapon where dispatch says, and nowhere else
      const guns = here.filter((p) => p.gun);
      if (X.type === 'gunpublic') { if (!GUN.test(words)) err(c, 'a gun call without a gun in its words'); if (guns.length !== 1) err(c, guns.length + ' guns on the street'); else if (/waistband|tuck/i.test(words) !== (guns[0].gun === 'belt')) err(c, 'the gun is not where dispatch put it (' + guns[0].gun + ')'); else if (pre && pre.names.subj && guns[0].name !== pre.names.subj[0]) err(c, 'the gun is on the wrong person'); }
      else if (guns.length) err(c, 'a gun on the street the radio never mentioned');
      if (pre && pre.names.subj && pre.names.subj[1] !== 'm' && /\b(a man|man with|his)\b/i.test(words)) err(c, 'dispatch says a man; the scene has a woman');
      if (X.type === 'barricade' && here.some((p) => p.id === 'cp_subj')) err(c, 'the barricaded man is standing on the sidewalk');
      // 3 vehicles: a crash is two crumpled cars; "two cars" is two cars
      const cars = X.cars.filter((v) => !v.police && !v.gone);
      if (X.type === 'road' && !(cars.length === 2 && cars.every((v) => v.crumple))) err(c, 'a crash without two crumpled cars');
      if (/\b(two|both) (cars|vehicles)\b|touched bumpers/i.test(words) && X.type !== 'shots' && cars.length !== 2) err(c, 'dispatch says two cars; the street has ' + cars.length);
      // 4 the maps and the stage: a dot for each person and car; opposite you someone who is there; everyone else behind
      INC._use(X); const L = INC.live(); if (!L || L.dots.length !== here.length + X.cars.filter((v) => !v.gone).length) err(c, 'the minimap dots do not match the street');
      const lines = pre ? Object.keys(pre.names).map((k) => ['cp_' + k, 'Hello.']) : [['caller', 'Hello.']], who = INC.who(c, lines) || (here.some((p) => p.id === 'caller') ? 'caller' : null);
      if (who && /^cp_/.test(who) && !here.some((p) => p.id === who) && here.some((p) => /^cp_/.test(p.id))) err(c, 'the stage faces ' + who + ', who is not there, while others are');
      const ex = INC.extras(c, who), shown = here.filter((p) => !p.hide && p.id !== who).length; if (ex.length !== Math.min(5, shown)) err(c, 'the stage shows ' + ex.length + ' of ' + shown + ' people who are there');
      if (ex.some((e) => e[2] === who)) err(c, 'the person opposite you is also in the crowd');
      INC.clear();
    }
    return out; });
  console.log('staged', r.n, 'calls x seeds;', JSON.stringify(r.fams));
  if (r.n < 60) fail.push('only ' + r.n + ' staged calls were checked');
  r.errs.forEach((e) => fail.push(e));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
