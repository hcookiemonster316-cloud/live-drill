// The radio between calls on the shared state (radiolife.js): over many seeded shifts in every district, at every hour
// and weather, a scene airs only when the moment fits it (no "three in the morning" at nine, no moon through the rain,
// no lunch at 2 a.m.), a follow-up only after its setup ("that loose dog from earlier"), the channel is the district's
// own dispatcher and sergeant (no "thanks, Velvet" in Eastside), one place fills a whole scene, nothing repeats in a
// shift, and your own cleared calls come back as follow-ups: once each, a few minutes later, never before you cleared
// them, in the dispatcher's own voice. Runs without a browser.
(async () => { const errs = []; const { installRadioLife } = await import('../academy/radiolife.js'); const { DCAST } = await import('../academy/districts.js');
  let seed = 7; Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let now = 1e12; Date.now = () => now;
  let aired = 0, payoffs = 0;
  for (let d = 0; d < 5; d++) for (const wx of [{}, { rain: 1 }, { storm: 1 }, { fog: 1 }]) {
    const S = {}, D = DCAST[d]; let h = 0, sh = 0, m = 0; const R = installRadioLife({ S, hour: () => h, wx: () => wx, shiftNo: () => sh, shiftMin: () => m, disp: () => ({ id: D.disp.id, d: D.disp, label: 'Dispatch (' + D.disp.short + ')' }), sgt: () => D.sgt.short, places: () => ['Harbor Rd Market', 'Founders Plaza', 'the Pine St apartments'] });
    for (sh = 1; sh <= 6; sh++) { const seen = new Set(); let dog = false; const start = [6, 13, 18][sh % 3];
      if (sh === 3) S.doneCalls = [{ sc: 'lostkid', t: 'truck', good: true, where: 'Founders Plaza', at: now }, { sc: 'domestic', t: 'shove', good: false, where: 'the Pine St apartments', at: now }];
      for (m = 0; m < 720; m += 25) { h = (start + m / 60) % 24; now += 90000; const sc = R.scene(); if (!sc) continue; aired++;
        const txt = sc.map((l) => l[1]).join(' '), who = sc.map((l) => l[0]).join(' '), night = h >= 20 || h < 6, tag = 'd' + d + ' h' + h.toFixed(1) + ' ' + JSON.stringify(wx) + ': ';
        if (/\{place\}|\{street\}|\{where\}/.test(txt)) errs.push(tag + 'an unfilled slot: ' + txt.slice(0, 80));
        if (/three in the morning/.test(txt) && !(h >= 2 && h < 4.5)) errs.push(tag + 'three in the morning at the wrong hour');
        if (/moment of silence at noon/.test(txt) && !(h >= 11.75 && h < 12.4)) errs.push(tag + 'noon silence at the wrong hour');
        if (/moon's out/.test(txt) && (!night || wx.rain || wx.storm || wx.fog)) errs.push(tag + 'the moon when it can\'t be seen');
        if (/Taking my lunch/.test(txt) && !(h >= 11 && h < 14.5)) errs.push(tag + 'lunch at the wrong hour');
        if (/out in the garden|roses finally bloomed/.test(txt) && night) errs.push(tag + 'a garden line at night');
        if (/there's a loose dog/.test(txt)) dog = true; if (/loose dog from earlier/.test(txt) && !dog) errs.push(tag + 'a follow-up with no setup: ' + txt.slice(0, 60));
        if (/\bDispatch\b(?! \()/.test(who)) errs.push(tag + 'a bare "Dispatch" instead of the district\'s dispatcher');
        if (D.disp.short !== 'Velvet' && /Velvet/.test(txt + who)) errs.push(tag + 'Velvet on another district\'s channel');
        if (/Okonkwo/.test(who + txt)) errs.push(tag + 'a sergeant who isn\'t in this district');
        if (seen.has(txt)) errs.push(tag + 'the same scene twice in a shift'); seen.add(txt);
        if (/little one wants to know|still holding hands|Same couple/.test(txt)) { payoffs++; if (sh < 3) errs.push(tag + 'a follow-up before the call was cleared'); }
        const places = (txt.match(/Harbor Rd Market|Founders Plaza|the Pine St apartments/g) || []); if (new Set(places).size > 1) errs.push(tag + 'two places in one scene: ' + txt.slice(0, 90)); } } }
  // a follow-up is about what the call turned out to be: a wallet call never hears about a guard's pistol; the firearms
  // scenes come back too, five ways each
  { const S = { doneCalls: [] }, R = installRadioLife({ S, hour: () => 12, wx: () => ({}), shiftNo: () => 1, disp: () => ({ id: 'velvet', d: { id: 'velvet', short: 'Velvet' }, label: 'Dispatch' }) }), A = R.AFTER;
    for (const sc of Object.keys(A)) for (const t of Object.keys(A[sc])) { if (t === 'good' || t === 'bad') continue; for (const g of ['good', 'bad']) { const pool = A[sc][t][g]; if (!pool) continue;
      if (pool.length < 5) errs.push(sc + '/' + t + ' ' + g + ': ' + pool.length + ' follow-ups (5 to 10)');
      S.doneCalls = [{ sc, t, good: g === 'good', where: 'Bay St', at: now - 300000 }]; const l = R.payoff(), txt = l ? l[0][1] : ''; const own = pool.concat(A[sc][g] || []).some((x) => txt.indexOf(x.replace('{where}', 'Bay St').slice(5, 40)) >= 0 || txt.toLowerCase().indexOf(x.replace('{where}', 'Bay St').slice(5, 40).toLowerCase()) >= 0); if (!own) errs.push(sc + '/' + t + ' got a follow-up about something else: ' + txt.slice(0, 80)); } }
    for (const sc of ['prowler', 'unsecured', 'gunpublic', 'shots', 'barricade', 'officer', 'active']) if (!A[sc]) errs.push('no follow-ups for ' + sc);
    // every everyday truth (patrolfam.js), good and bad, five or more, plain: no exclamation, no sentence over 26 words
    const { FAMILIES } = await import('../academy/patrolfam.js'); for (const f of FAMILIES) for (const t of f.truths) for (const g of ['good', 'bad']) { const pool = (A[f.id] && A[f.id][t.id] && A[f.id][t.id][g]) || []; if (pool.length < 5) errs.push(f.id + '/' + t.id + ' ' + g + ': only ' + pool.length + ' follow-ups'); pool.forEach((x) => { if (/!/.test(x)) errs.push('exclamation: ' + x); if (x.split(/(?<=[.?])\s+/).some((z) => z.split(/\s+/).length > 26)) errs.push('long: ' + x); }); }
    // each dispatcher passes it on five or more ways, never the same way twice running
    const { VOICE_DAY } = await import('../academy/radioafter.js'); for (const k of ['velvet', 'disp_drummond', 'disp_coleman', 'disp_sloane', 'disp_benavides']) if (!VOICE_DAY[k] || ['good', 'bad'].some((g) => !VOICE_DAY[k][g] || VOICE_DAY[k][g].length < 5)) errs.push(k + ': fewer than five ways to pass on a follow-up'); }
  const once = payoffs; console.log('scenes aired ' + aired + ', follow-ups on your calls ' + once);
  if (aired < 400) errs.push('the radio aired only ' + aired + ' scenes'); if (!payoffs) errs.push('no follow-up on a cleared call ever aired');
  if (payoffs > 2 * 20) errs.push('follow-ups repeated: ' + payoffs);
  console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 12).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
