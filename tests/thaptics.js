// one haptic gateway (mobile recs 298, 302, 320, 321): no module calls navigator.vibrate except premium.js; the gateway
// buzzes in four named tiers, holds everything while vibration is off in Settings and while the page is hidden; the
// "remembered" mark goes through it as a moment.
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
(async () => { const errs = [], dir = path.join(__dirname, '..', 'academy');
  for (const f of fs.readdirSync(dir).filter((x) => /\.js$/.test(x) && x !== 'premium.js')) { const s = fs.readFileSync(path.join(dir, f), 'utf8'); if (/navigator\.vibrate\s*\(/.test(s)) errs.push(f + ' calls navigator.vibrate directly (use PREM.buzz / H.buzz)'); }
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.addInitScript(() => { globalThis.__buzzLog = []; globalThis.__vib = []; try { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (p) => { globalThis.__vib.push(p); return true; } }); } catch (e) {} });
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=2');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await a.mouse.click(5, 5);
  const r = await a.evaluate(async () => { const pc = window.__pc, P = pc.PREM, out = {}; const n = () => globalThis.__vib.length;
    await new Promise((r) => setTimeout(r, 200)); /* a touch-tier buzz never stacks within 60 ms of another one: let the page's own taps settle */ globalThis.__buzzLog.length = 0; globalThis.__vib.length = 0; P.buzz.touch(); await new Promise((r) => setTimeout(r, 80)); P.buzz.confirm(); P.buzz.moment(); P.buzz.event(); P.buzz('p1');
    out.tiers = globalThis.__buzzLog.map((x) => x[1]).join(','); out.on = n();
    pc.S.cfg.haptics = false; globalThis.__vib.length = 0; P.buzz('call'); P.buzz.event(); out.off = n(); pc.S.cfg.haptics = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); globalThis.__vib.length = 0; P.buzz('call'); out.hidden = n(); delete document.hidden;
    globalThis.__vib.length = 0; globalThis.__buzzLog.length = 0; await new Promise((r) => setTimeout(r, 4100)); pc.remembered && pc.remembered(); out.rmb = globalThis.__buzzLog.map((x) => x[1]).join(',');
    return out; });
  console.log(JSON.stringify(r));
  if (r.tiers !== 'touch,confirm,moment,event,event') errs.push('tiers: ' + r.tiers); if (r.on !== 5) errs.push('expected 5 vibrations, got ' + r.on);
  if (r.off) errs.push('buzzed ' + r.off + ' times with vibration off'); if (r.hidden) errs.push('buzzed ' + r.hidden + ' times with the page hidden');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
