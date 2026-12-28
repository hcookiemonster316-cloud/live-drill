// covers academy/menus.js (the pause menu, promotion card, transfers and Leave for now; lazy)
// one Esc, one layer (desktop rec 35, layers.js): every overlay type opens, and one Esc closes exactly that layer and
// nothing under it. Settings opened from the pause menu steps back to the pause menu; a card over a conversation closes
// and leaves the conversation; the conversation's log closes before the conversation; the comms panel, the key sheet,
// the journal, a title card, the full map and photo mode each close on one Esc; with nothing open Esc opens the pause menu.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, dlgAuto: 'tap', autoDlg: false } }, '&seed=5&calm');
  const state = () => a.evaluate(() => { const v = (s) => { const el = document.querySelector(s); return !!(el && !el.hidden && !el.closest('[hidden]') && el.getClientRects().length); };
    return { modal: v('#modal'), fe: v('#fe'), pause: v('#fe .pmBox'), settings: v('#fe .setGrid'), keys: v('#fe .keySheet'), quick: v('#quick'), dlg: v('#dlg'), log: v('#dlg .dlgLogBox'), tcard: v('.tCard'), lore: v('.lorePop'), map: !!window.__pc.FMAP.on, photo: document.body.classList.contains('photo') }; });
  const esc = async () => { await a.keyboard.press('Escape'); await a.waitForTimeout(450); };
  const step = async (tag, open, want, after) => { await a.evaluate(() => document.querySelectorAll('.lorePop').forEach((x) => x.remove())); await open(); await a.waitForTimeout(500); const s0 = await state(); await esc(); const s1 = await state(); const top = await a.evaluate(() => window.__pc.LAYERS.last);
    const bad = Object.keys(want).filter((k) => s1[k] !== want[k]); console.log(tag + ': ' + JSON.stringify(Object.keys(s0).filter((k) => s0[k])) + ' -> Esc (' + top + ') -> ' + JSON.stringify(Object.keys(s1).filter((k) => s1[k])));
    if (bad.length) errs.push(tag + ': after one Esc ' + bad.map((k) => k + '=' + s1[k]).join(', ')); if (after) await after(); await a.waitForTimeout(300); };
  const shut = () => a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} const fe = document.getElementById('fe'); if (fe && !fe.hidden && window.__pc.pauseClose) window.__pc.pauseClose(); });
  // nothing open: the pause menu; then the pause menu itself closes
  await step('street', async () => {}, { pause: true });
  await step('pause menu', async () => {}, { fe: false });
  // Settings from the pause menu steps back to the pause menu, then the pause menu closes
  await step('settings from pause', async () => { await esc(); await a.evaluate(() => [...document.querySelectorAll('#fe .pmBox [data-i]')].find((x) => /settings/i.test(x.textContent)).click()); await a.waitForSelector('#fe .setGrid'); }, { settings: false, pause: true });
  await step('pause again', async () => {}, { fe: false });
  // a card (Motor Pool) closes
  await step('motor pool', () => a.evaluate(() => window.__pc.motorPool()), { modal: false });
  // the journal
  await step('journal', () => a.evaluate(() => window.__pc.journal()), { modal: false, fe: false });
  // the comms panel
  await step('comms', () => a.evaluate(() => document.getElementById('bRadio').click()), { quick: false, pause: false });
  // the key sheet
  await step('key sheet', () => a.evaluate(() => window.__pc.POL.keySheet()), { keys: false, pause: false });
  // a conversation: its log closes first, then a card above it closes without touching it
  await a.evaluate(() => { window.__dlgDone = 0; window.__pc.dialogue([['castillo', 'Stay a minute. I want to go over the stop you made on Harbor before you head out.'], ['castillo', 'One more thing about the paperwork, and then you can go back out.'], ['castillo', 'Okay. That is all I had for you today. Go.']], () => { window.__dlgDone = 1; }); }); await a.waitForSelector('#dlg:not([hidden])');
  await step('conversation log', () => a.evaluate(() => { const b = document.querySelector('#dlg [data-c="log"]'); if (b) b.click(); }), { log: false, dlg: true });
  // the card goes over a conversation that is still open: on CI the three test lines had sometimes run out by now (the
  // card then opened over nothing, and Esc rightly left no conversation); start it again if so, then test the Esc
  await a.evaluate(() => { if (document.getElementById('dlg').hidden) { console.log('tesc: the conversation had ended; opening it again'); window.__dlgDone = 0; window.__pc.dialogue([['castillo', 'Before you go: one more thing about that stop on Harbor.'], ['castillo', 'Okay. That is all. Go.']], () => { window.__dlgDone = 1; }); } }); await a.waitForSelector('#dlg:not([hidden])');
  await step('card over a conversation', () => a.evaluate(() => window.__pc.motorPool()), { modal: false, dlg: true });
  await a.evaluate(() => { for (let i = 0; i < 6 && !window.__dlgDone; i++) document.getElementById('dlg').click(); }); await a.waitForTimeout(600); for (let i = 0; i < 6; i++) { if (await a.evaluate(() => document.getElementById('dlg').hidden)) break; await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(400); }
  // a title card
  await step('title card', () => a.evaluate(() => { const el = document.createElement('div'); el.className = 'tCard'; el.innerHTML = '<div class="tcIn"><h1>Test</h1><em>Tap to continue</em></div>'; el.onclick = () => el.remove(); document.body.appendChild(el); }), { tcard: false, pause: false });
  // the full map and photo mode keep their own Esc, and it still works
  await step('full map', () => a.evaluate(() => window.__pc.FMAP.open()), { map: false, pause: false });
  await step('photo mode', () => a.keyboard.press('p'), { photo: false, pause: false });
  await shut();
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
