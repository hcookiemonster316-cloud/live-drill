// Picture check for speed changes (X97, "never trade visual quality for speed"): the same seeded scenes from two copies
// of the game (before / after), screenshotted with the city paused, with a per-pixel difference and side-by-side images.
//   node tools/shotab.js <rootA> <rootB> [out dir, default /tmp/shotab]   (roots are repo folders or built sites)
// Scenes: day and night street on desktop and on a phone, at each quality tier given in TIERS (default high,low).
const { chromium } = require('playwright'); const cp = require('child_process'); const fs = require('fs');
const [RA, RB] = [process.argv[2], process.argv[3]]; const OUT = process.argv[4] || '/tmp/shotab'; fs.mkdirSync(OUT, { recursive: true });
const TIERS = (process.env.TIERS || 'high,low').split(',');
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
try { cp.execSync('pkill -f "gzserve.js .* 879[45]"'); } catch (e) {}
const srv = [cp.spawn('node', [__dirname + '/../tests/gzserve.js', RA, '8794']), cp.spawn('node', [__dirname + '/../tests/gzserve.js', RB, '8795'])];
async function shot(b, port, vp, mob, tier, hour, file) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob }); const page = await ctx.newPage();
  const U = 'http://localhost:' + port + '/academy/?mock&skiptitle&calm&seed=5';
  await page.goto(U); await page.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), Object.assign({}, SAVE, { cfg: { quality: tier, autoQ: false, res: 1, gpu: false } }));
  await page.reload(); await page.waitForSelector('#start:not([hidden])', { timeout: 60000 }); await page.click('#stGo'); await page.waitForTimeout(300); await page.click('#mDone').catch(() => {});
  await page.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  await page.evaluate(([tier, hour]) => { const pc = window.__pc; pc.closeModal(); pc.S.cfg.quality = tier; pc.S.cfg.autoQ = false; pc.S.cfg.gpu = false; pc.applyCfg(); const h0 = pc.hourNow(), c0 = pc.clock; let d = (hour - h0) * 60; if (d < 0) d += 1440; pc.setClock(c0 + d); const fx = pc.FX; if (fx) { fx.rain = false; fx.storm = false; fx.fog = 0; fx.cold = false; fx.wind = .15; fx.drops = []; } }, [tier, hour]);
  await page.waitForTimeout(2500); await page.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.lorePop, #toast, .toast').forEach((e) => e.remove()); }); await page.waitForTimeout(400);
  await page.evaluate(() => window.__pc.pause && window.__pc.pause(true)); await page.waitForTimeout(300);
  await page.screenshot({ path: file }); await ctx.close();
}
(async () => { await new Promise((r) => setTimeout(r, 600)); const b = await chromium.launch(); const rows = [];
  const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
  for (const [name, vp, mob] of [['desk', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 844 }, true]]) for (const tier of TIERS) for (const hour of [12, 22]) {
    const k = name + '_' + tier + '_' + hour, fa = OUT + '/' + k + '_A.png', fb = OUT + '/' + k + '_B.png';
    await shot(b, 8794, vp, mob, tier, hour, fa); await shot(b, 8795, vp, mob, tier, hour, fb);
    let diff = '?'; try { diff = cp.execFileSync('python3', ['-c', "import sys;from PIL import Image, ImageChops;a=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB');d=ImageChops.difference(a,b).convert('L');h=d.histogram();n=sum(h);print('%.2f avg, %.2f%% of pixels off by >10' % (sum(i*c for i,c in enumerate(h))/n, 100*sum(h[11:])/n));w=a.width;s=Image.new('RGB',(w*2+10,a.height),'white');s.paste(a,(0,0));s.paste(b,(w+10,0));s.save(sys.argv[3])", fa, fb, OUT + '/' + k + '_AB.png']).toString().trim(); } catch (e) { diff = 'diff failed'; } if (false) { const a = PNG.sync.read(fs.readFileSync(fa)), c = PNG.sync.read(fs.readFileSync(fb)); let s = 0, big = 0; for (let i = 0; i < a.data.length; i += 4) { const d = Math.abs(a.data[i] - c.data[i]) + Math.abs(a.data[i + 1] - c.data[i + 1]) + Math.abs(a.data[i + 2] - c.data[i + 2]); s += d; if (d > 30) big++; } diff = (s / (a.data.length / 4) / 3).toFixed(2) + ' avg, ' + (big / (a.data.length / 4) * 100).toFixed(2) + '% of pixels off by >10'; }
    rows.push(k + ': ' + diff); console.log(k + ': ' + diff); }
  await b.close(); srv.forEach((x) => x.kill()); })();
