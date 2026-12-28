// covers academy/shown2.js (satisfaction 94; Mech-AB): dispatch's word after a good call is warm when the district
// trusts you, clipped when it doesn't or you're on notice, nothing extra in between, and once a shift.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'desk', width: 1280, height: 800 }, { tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { vpart: 'walsh', cfg: { sound: false, callCine: false } }, '&seed=4&calm');
    await a.waitForFunction(() => !!globalThis.__pcShown2, null, { timeout: 30000 }).catch(() => errs.push(vp.tag + ': shown2.js never installed'));
    // 94: dispatch's word: warm at high trust, clipped at low trust, once a shift
    const tn = await a.evaluate(async () => { const pc = window.__pc; try { pc.dropCall(); } catch (e) {} pc.closeModal(); const w = (ms) => new Promise((r) => setTimeout(r, ms)), S = pc.S, d = pc.W.did, T = globalThis.__pcShown2.TONE, L = (k) => Object.values(T).flatMap((x) => x[k]).map((l) => globalThis.__pcShown2.when(l)); /* the lines as said, with the clock filled in */ const said = [], r0 = pc.late.radio; pc.late.radio = function (who, m) { said.push(String(m)); return r0.apply(this, arguments); }; /* every line on the air, in order */
      const wait = async (k, from) => { for (let i = 0; i < 700; i++) { const hit = said.slice(from).find((x) => L(k).includes(x)); if (hit) return hit; if (pc.curCall) { try { pc.dropCall(); } catch (e) {} } await w(100); } return null; }; /* a call the city dispatches meanwhile holds every beat (never on a call) */
      S.trust = S.trust || {}; S.trust[d] = 82; (S.s2 = S.s2 || {}).tone = -1; globalThis.__pcShown2.onCall({ title: 'Noise complaint', ended: { good: true } }, {}); const warm = await wait('warm', 0);
      const n1 = said.length; globalThis.__pcShown2.onCall({ title: 'Noise complaint', ended: { good: true } }, {}); await w(2500); const again = said.slice(n1).some((x) => L('warm').includes(x) || L('cool').includes(x));
      try { pc.dropCall(); } catch (e) {} S.trust[d] = 20; S.s2.tone = -1; const n2 = said.length; globalThis.__pcShown2.onCall({ title: 'Noise complaint', ended: { good: true } }, {}); const tc = globalThis.__pcShown2.toneOf(), s2c = JSON.stringify(S.s2), qn = pc.PACE.beats; const cool = await wait('cool', n2) || ('none ' + tc + ' ' + s2c + ' q' + qn + ' ' + JSON.stringify(pc.PACE.dbg) + ' dlg' + document.getElementById('dlg').hidden + ' modal' + document.getElementById('modal').hidden + ' call' + !!pc.curCall + ' ' + said.slice(n2).join('|'));
      S.trust[d] = 50; S.s2.tone = -1; const tier = globalThis.__pcShown2.toneOf(); pc.late.radio = r0; const hr = pc.hourNow(), night = said.some((x) => /tonight/.test(x)), braces = said.some((x) => /\{/.test(x)); return { warm, again, cool, mid: tier, hr, night, braces }; });
    await a.screenshot({ path: SHOTS + 'tmechab_tone_' + vp.tag + '.png' });
    console.log(vp.tag, 'tone', JSON.stringify(tn)); if (!tn.warm) errs.push(vp.tag + ': no warm word from dispatch at high trust'); if (tn.again) errs.push(vp.tag + ': dispatch had a second word the same shift'); if (!tn.cool || /^none/.test(tn.cool)) errs.push(vp.tag + ': no clipped word from dispatch at low trust'); if (tn.braces) errs.push(vp.tag + ': a dispatch line kept a {placeholder}'); if (tn.night && tn.hr >= 5 && tn.hr < 21) errs.push(vp.tag + ': dispatch said tonight at ' + tn.hr + ':00'); if (tn.mid !== null) errs.push(vp.tag + ': a middling record still changed dispatch\'s voice');
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
