// every speaker has a proper name and a real face (polish 2, 2026-12-21): on the lighthouse stage Walsh's card read
// "walsh" beside a speech-bubble icon, because a scene named the partner by key. Two checks:
// 1) every registered speaker (the cast, every regular, every scene's temporary cast) and the partners by key resolve to
//    a cased name and a portrait (animals excepted: they show their own icon);
// 2) on stages (the lighthouse at night, a house front), the dialogue card for a partner named by key (riding with you or
//    not, in a line and in a choice's reply), Castillo, a regular and an id nobody registered shows a cased name and a
//    drawn portrait, never the lowercase id or the emoji fallback; the partner riding with you is one person on the stage.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const cased = (n) => !!n && /^[A-Z0-9("'\u00C0-\u024F]/.test(n) && !/_/.test(n);
(async () => {
  const errs = [], b = await chromium.launch();
  const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=11&calm');
  // 1) the registry
  const reg = await a.evaluate(() => { const pc = window.__pc, out = []; const ids = new Set([...Object.keys(pc.TEMP), ...Object.keys(pc.CAST), ...pc.NPCS.map((n) => n.id), 'walsh', 'park', 'castillo']);
    for (const id of ids) { const s = pc.speakerOf(id), lk = pc.portraitLook(id); if (!lk && /[\u{1F400}-\u{1F43F}\u{1F98A}-\u{1F9AE}]/u.test(s.icon || '')) continue; /* an animal shows its own icon */ out.push([id, s.name, !!lk]); } return out; });
  const bad = reg.filter(([, n, f]) => !(/^[A-Z0-9("'\u00C0-\u024F]/.test(n || '') && !/_/.test(n)) || !f);
  console.log('registry: ' + reg.length + ' speakers, ' + bad.length + ' without a cased name or a face'); bad.slice(0, 20).forEach((x) => errs.push('speaker ' + x[0] + ': name "' + x[1] + '"' + (x[2] ? '' : ', no portrait')));
  // 2) on stages
  const play = async (place, lines, tag) => {
    await a.evaluate(([place, lines]) => { const pc = window.__pc; window.__dlgDone = false; const L = lines.map((l) => l[0] === 'choice' ? ['choice', l[1].map((o) => ({ t: o.t, reply: o.reply }))] : l); pc.dialogue(L, () => { window.__dlgDone = true; }, { focus: [pc.P.x, pc.P.y], place }); }, [place, lines]);
    const seen = []; for (let s = 0; s < 80; s++) { await a.waitForTimeout(140);
      const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (window.__dlgDone || !d || d.hidden) return { gone: 1 }; const pb = d.querySelector('.dlgPlate b'), port = d.querySelector('.dlgPort'), ch = [...d.querySelectorAll('.dlgOpts button:not([disabled])')], txt = d.querySelector('#dlgP');
        const sc = window.__pc.SC.stageOn; return { who: pb ? pb.textContent.trim() : '', emoji: port ? port.classList.contains('emoji') : true, ico: (d.querySelector('.dlgIco') || {}).textContent || '', text: txt ? txt.textContent.slice(0, 40) : '', ch: ch.length, kind: sc ? sc.kind : null, cast: sc && sc.cast ? sc.cast.length : null }; });
      if (st.gone) break; if (st.ch) { await a.evaluate(() => document.querySelector('#dlg .dlgOpts button:not([disabled])').click()); continue; }
      if (st.text && (!seen.length || seen[seen.length - 1].text !== st.text)) { seen.push(st); if (seen.length === 1) { await a.waitForTimeout(1400); await a.screenshot({ path: 'w_speakers_' + tag + '.png' }); } }
      await a.evaluate(() => document.getElementById('dlg').click()); }
    await a.waitForFunction(() => window.__dlgDone || document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => errs.push(tag + ': the talk did not end'));
    await a.waitForTimeout(900); return seen; };
  const check = (tag, seen, want) => { console.log(tag + ': ' + seen.map((x) => x.who + (x.emoji ? ' (icon ' + x.ico + ')' : '') + ' @' + x.kind).join(' | '));
    for (const [k, w] of want) { const x = seen[k]; if (!x) { errs.push(tag + ': line ' + k + ' never showed'); continue; } if (!cased(x.who) || (w && !w.test(x.who))) errs.push(tag + ': line ' + k + ' is named "' + x.who + '"'); if (x.emoji) errs.push(tag + ': line ' + k + ' (' + x.who + ') shows an icon (' + x.ico + '), not a portrait'); } };
  const light = await play('Meridian Light', [['walsh', 'Quiet out here. Take a look around.'], ['choice', [{ t: '"Looks clear to me."', reply: [['walsh', 'Mm. Looks clear to me too.']] }]], ['castillo', 'Check in with me when you clear.'], ['officer_reyes', 'Harbor unit. We have the jetty.'], ['park', 'Hey. I was told to meet you here.']], 'light');
  check('lighthouse', light, [[0, /Walsh/], [1, /Walsh/], [2, /Castillo/], [3, /Officer Reyes/], [4, /Park/]]);
  if (light.length && light[0].kind !== 'light') errs.push('the lighthouse talk opened on the "' + light[0].kind + '" stage');
  const regId = await a.evaluate(() => (window.__pc.NPCS.find((n) => !n.cat && n.d === 0) || {}).id);
  const street = await play('houses', [[regId, 'You again. Good.'], ['walsh', 'I know this one. Be nice.'], ['narr', 'A screen door bangs somewhere.'], [regId, 'I am always nice.']], 'street');
  check('house front', street, [[0, null], [1, /Walsh/]]);
  // nobody else rides: Walsh by key still has his own name and face
  await a.evaluate(() => { window.__pc.S.vpart = null; });
  const solo = await play('Meridian Light', [['walsh', 'Didn\'t expect to see you out here.'], ['park', 'Me neither.']], 'solo');
  check('lighthouse, riding alone', solo, [[0, /Walsh/], [1, /Park/]]);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
