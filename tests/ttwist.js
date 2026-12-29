// covers academy/twist.js, academy/repeatcall.js, academy/callplay.js, academy/watchlog.js, academy/howto.js
// (satisfaction 6, Mech-AJ): a repeated call gets a twist slot, a scene beat with its own choice, picked from the
// twists not yet seen on that kind of call. Node part: over every scene and truth, a twist fits only where it makes
// sense (no second hidden kid, no balcony witness inside a store, no knife on a minor), its words fill, and the
// picker plays every fitting twist before any repeats, never the same one twice running. Browser part, phone and
// desktop: a repeated call plays the twist before the close, on the conversation state (no talkstate violations),
// the right choice counts (c.twist.ok, the stat), the RP meter rises once the talk ends, the album moment keeps it.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
const GOOD = ['I see the knife', 'not the name on your license', 'Who else is home', 'dog in another room', 'Are you diabetic', 'name and number', 'confirm it with the agency'];
(async () => { const errs = [];
  const T = await import('../academy/twist.js'), { installCallPlay } = await import('../academy/callplay.js'), { FAMILIES } = await import('../academy/patrolfam.js');
  const SC = installCallPlay({ S: {}, TS: {} }).SCENES.concat(FAMILIES.map((f) => Object.assign({}, f, { who: f.who })));
  const A = { name: 'Dana Ruiz', first: 'Dana', sex: 'f', role: 'Neighbor', id: 'cp_a' }, B = { name: 'Kyle Moss', first: 'Kyle', sex: 'm', role: 'Resident', id: 'cp_b' }, kid = { name: 'Mateo, 13', first: 'Mateo', role: 'Kid' };
  let fits = 0; const used = {};
  const castOf = (sc) => { const ks = Object.keys(sc.who || {}), m = (k, d) => k ? { name: sc.who[k].names[0][0], first: sc.who[k].names[0][0].split(' ')[0], sex: sc.who[k].names[0][1], role: sc.who[k].role, id: 'cp_' + k } : d; return [m(ks[0], A), ks[1] ? m(ks[1]) : null]; };
  for (const sc of SC) for (const tr of sc.truths || []) for (const kind of ['houses', 'shop']) { const c = { title: 'x', kind, where: 'Elm St' }, [A, B] = castOf(sc);
    for (const w of T.TWISTS) { let ok = false; try { ok = w.fit(sc, tr, c, A, B); } catch (e) { errs.push(w.id + ' fit threw on ' + sc.id + ': ' + e.message); } if (!ok) continue; fits++; used[w.id] = (used[w.id] || 0) + 1;
      if (w.id === 'kid' && /\b(kid|child|son|daughter|boy|girl)\b/i.test((tr.what || '') + ' ' + (tr.hides || ''))) errs.push('a kid twist on a truth that already hides a kid: ' + sc.id + ':' + tr.id);
      if ((w.id === 'kid' || w.id === 'dog') && kind === 'shop') errs.push(w.id + ' fits inside a shop on ' + sc.id);
      if (w.id === 'saw' && kind === 'shop') errs.push('a balcony witness inside a shop on ' + sc.id);
      if (w.id === 'blade' && tr.gun) errs.push('a knife twist on a gun truth ' + sc.id + ':' + tr.id); } }
  for (const id of ['elder', 'medical', 'welfare', 'lostkid', 'od', 'seizure']) { const sc = SC.find((x) => x.id === id); if (sc) for (const tr of sc.truths || []) for (const w of T.TWISTS.filter((x) => x.id === 'name' || x.id === 'hit')) { const [A, B] = castOf(sc); if (w.fit(sc, tr, { kind: 'houses' }, A, B)) errs.push(w.id + ' fits a care call: ' + id); } }
  for (const w of T.TWISTS) { if (w.fit({ id: 'x', who: {} }, { id: 'y', what: '' }, { kind: 'houses' }, kid, kid)) { if (/blade|name|low|hit/.test(w.id)) errs.push(w.id + ' fits a kid'); }
    const strs = [], walk = (x) => { if (typeof x === 'string') strs.push(x); else if (Array.isArray(x)) x.forEach(walk); }; walk([w.narr, w.think, w.prompt, w.opts.map((o) => [o.t, o.reply])]); if (strs.some((t) => /\{(?![cCoO][.}])/.test(t))) errs.push(w.id + ' has a token nobody fills'); if (w.opts.filter((o) => o.good).length !== 1) errs.push(w.id + ' needs one right way');
    { const K = { P: { caller: { name: 'Mrs. Ines Duarte', first: 'Mrs. Ines Duarte', id: 'cp_caller', role: 'Resident' } }, lines: [['fx', function () { c.ended = 1; }]], narr: () => {}, think: () => {}, choice: (p, o) => { K.got = (K.got || []).concat([p], o.map((x) => x.t)); } }, S0 = { twS: {} };
      T.install({ S: S0 }); for (let i = 0; i < 8; i++) T.beat(K, { id: 'domestic', who: { caller: {} } }, { title: 'Test call', rptN: 2, kind: 'houses' }, { id: 'y', what: '' }); if (!/Mrs\. Duarte/.test((K.got || []).join(' '))) errs.push('no twist named the person: ' + (K.got || []).slice(0, 3).join(' | ')); if (K.got && K.got.some((t) => /Mrs\. Ines|Mrs\.(?! Duarte)/.test(t))) errs.push('a formal name is not shortened: ' + K.got.join(' | ')); }
    const L = w.opts.map((o) => o.t.length); if (Math.max(...L) > Math.min(...L) * 1.5) errs.push(w.id + ': options differ too much in length ' + L.join('/')); if (!w.ok) errs.push(w.id + ' has no album line'); }
  for (const sc of SC) { const [A, B] = castOf(sc); for (const tr of sc.truths || []) for (const w of T.TWISTS) if (w.fit(sc, tr, { kind: 'houses' }, A, B) && /^(name|hit)$/.test(w.id) && /on the phone/i.test((B || {}).role || '')) errs.push(w.id + ' asks for a license from someone on the phone: ' + sc.id); }
  if (Object.keys(used).length < T.TWISTS.length) errs.push('twists that never fit any scene: ' + T.TWISTS.filter((w) => !used[w.id]).map((w) => w.id).join(', '));
  { const S = {}, sc = SC.find((s) => s.id === 'domestic'), tr = sc.truths.find((t) => t.id === 'words'), c = { title: 'Domestic disturbance', kind: 'houses' }, seq = [];
    for (let i = 0; i < 14; i++) { const w = T.choose(S, sc, tr, c, A, B); seq.push(w.id); const R = (S.twS[String(c.title).toLowerCase()] = S.twS[String(c.title).toLowerCase()] || []), ri = R.indexOf(w.id); if (ri >= 0) R.splice(ri, 1); R.push(w.id); S.twL = w.id; }
    const n = new Set(seq.slice(0, 7)).size, back = seq.some((x, i) => i && x === seq[i - 1]); if (n < 6) errs.push('the picker repeated before every fitting twist had played: ' + seq.join(',')); if (back) errs.push('the same twist twice running: ' + seq.join(',')); console.log('twist order', seq.join(' ')); }
  { const S5 = {}, CP = installCallPlay({ S: S5, TS: {} }), seq = [], who = []; for (let i = 0; i < 6; i++) { const p = CP.pre({ title: 'Fender bender blocking a lane at rush hour', text: '' }); if (!p) break; seq.push(p.truth); who.push(Object.values(p.names).map((n) => n[0]).join('+')); }
    const sc = CP.SCENES.find((x) => x.id === 'road'), nT = sc ? sc.truths.length : 0; if (seq.length < 6) errs.push('pre() played no road scene'); else { if (seq.some((t, i) => i && t === seq[i - 1]) && nT > 1) errs.push('a repeated scene turned out the same way twice running: ' + seq.join(',')); const w1 = who.map((x) => x.split('+')[0]); if (w1.some((x, i) => i && w1.slice(Math.max(0, i - 2), i).indexOf(x) >= 0)) errs.push('a repeated scene brought back the same person within three: ' + w1.join(', ')); }
    if (!S5.cpMem || !S5.cpMem.road) errs.push('the scene memory is not in the save (S.cpMem)'); console.log('road repeats', seq.join(' '), '|', who.map((x) => x.split('+')[0]).join(', ')); }
  const b = await chromium.launch();
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 900, calls: 30, cfg: { sound: false, callCine: false } }, '&seed=' + (vp.tag === 'phone' ? 21 : 34) + '&calm');
    const ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; for (let i = 0; i < 160 && !MB.twist; i++) await new Promise((r) => setTimeout(r, 250)); window.__pc.holdCalls(99999); return !!MB.twist; });
    if (!ok) { errs.push(vp.tag + ': twist.js never loaded'); await ctx.close(); continue; }
    await a.evaluate(() => { (globalThis.__tsLog || []).length = 0; });
    let got = null;
    for (let tries = 0; tries < 12 && !got; tries++) {
      const t = await C.open(a, (x) => { x.rptN = 3; return window.__twFits(x); }); /* a call a twist fits, so nothing from an earlier call is still on screen */ if (!t) break;
      for (let s = 0; s < 120; s++) { const st = await a.evaluate((G) => { const d = document.getElementById('dlg'); if (!d || d.hidden) return { gone: 1 }; const ch = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')].map((x) => x.innerText); return { ch, tw: ch.findIndex((x) => G.some((g) => x.indexOf(g) >= 0)), q: d.querySelectorAll('.dlgOpts.q [data-k]').length }; }, GOOD);
        if (st.gone) break; if (st.tw >= 0) { got = { title: t, opts: st.ch, pick: st.ch[st.tw] }; break; }
        if (st.ch.length) await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])')]; if (bs[0]) bs[0].click(); });
        else if (st.q) await a.evaluate(() => { const q = window.__curQ, c = q ? (Array.isArray(q.c) ? q.c[0] : q.c) : 0, bs = [...document.querySelectorAll('#dlg .dlgOpts.q [data-k]:not([disabled])')]; const bb = bs.find((x) => +x.dataset.k === c) || bs[0]; if (bb) bb.click(); const k = document.getElementById('dlgOk'); if (k) { k.disabled = false; k.click(); } });
        else await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(160); }
      if (!got) { await C.play(a, { choose: () => 0, right: () => true }); for (let i = 0, quiet = 0; i < 160 && quiet < 10; i++) { const up = await a.evaluate(() => { const m = document.getElementById('modal'); if (!m || m.hidden) return false; const b = [...m.querySelectorAll('button:not([disabled])')].find((x) => x.offsetParent && !/leave|skip/i.test(x.innerText)) || m.querySelector('#mDone'); if (b) b.click(); else window.__pc.closeModal(); return true; }); quiet = up ? 0 : quiet + 1; await a.waitForTimeout(250); } await C.clear(a); } } /* the call's report sheet goes before the next call opens */
    if (!got) { errs.push(vp.tag + ': no repeated call played a twist'); await ctx.close(); continue; }
    await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + 'tmechaj_twist_' + vp.tag + '.png' });
    const rp0 = await a.evaluate(() => window.__pc.S.xp || 0);
    const r = await C.play(a, { choose: (t) => { const i = t.findIndex((x) => GOOD.some((g) => x.indexOf(g) >= 0)); return i >= 0 ? i : 0; }, right: () => true });
    if (r.log.some((l) => l.stuck)) errs.push(vp.tag + ': stuck after the twist');
    const op = await a.evaluate(async () => { const m = await import('./twist.js'), L = (globalThis.__cpLast || {}).lines || []; return L.some((l) => l[0] === '@think' && /before|again|this call|these people|three different/i.test(String(l[1]))); }); if (!op) errs.push(vp.tag + ': the repeat had no opener of its own');
    const lc = await a.evaluate(() => { const c = window.__lastCall, L = (globalThis.__cpLast || {}).lines || [], ti = L.findIndex((l) => l[0] === 'choice' && /^(The knife|The name|The kid|The dog|The neighbor|The warrant)|shaking hands/.test(String(l[1]))), ci = L.findIndex((l, i) => i > ti && l[0] === 'fx'); return { tw: c && c.twist, why: c && c.twWhy, stat: (window.__pc.S.stat || {}).twistOk || 0, seen: window.__pc.S.twS }; });
    const tv = await a.evaluate(() => (globalThis.__tsLog || []).filter((v) => !(v.conv === 'amb:radio' && v.k === 'repeat')).map((v) => v.k + ': ' + String(v.t).slice(0, 80)));
    tv.forEach((v) => errs.push(vp.tag + ' talkstate: ' + v));
    if (!lc.tw || !lc.tw.ok) errs.push(vp.tag + ': the right twist choice did not count ' + JSON.stringify(lc.tw)); if (!lc.stat) errs.push(vp.tag + ': the How to Play stat did not count'); if (!lc.why) errs.push(vp.tag + ': no album line for the twist');
    await C.clear(a); let rp1 = rp0; for (let i = 0; i < 30 && rp1 <= rp0; i++) { await a.waitForTimeout(300); rp1 = await a.evaluate(() => window.__pc.S.xp || 0); }
    if (rp1 <= rp0) errs.push(vp.tag + ': the RP meter did not rise after the twist');
    console.log(vp.tag, got.title, '|', got.pick, '| twist', JSON.stringify(lc.tw), 'rp', rp0, '->', rp1, 'seen', JSON.stringify(lc.seen));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log('fits', fits); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
