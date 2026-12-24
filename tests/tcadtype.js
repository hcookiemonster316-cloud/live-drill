// mechanics audit 2026-12-24: the CAD card names the call's type from the call itself (gametext.js cadType), never from the
// lesson it trains ("ROUTINE · USE OF DEADLY FORCE" on a raccoon in the kitchen). Every lesson call and weather call gets a
// specific type; a handful of everyday calls land where they should. No browser.
(async () => { const B = require('url').pathToFileURL(require('path').resolve(__dirname, '../academy')).href + '/', errs = [];
  const { cadType } = await import(B + 'gametext.js'), { CALLS } = await import(B + 'fadata.js');
  const titles = Object.values(CALLS).flat().map((c) => c[0]); let wx = []; try { const e = await import(B + 'epicdata.js'); wx = Object.values(e.WX_CALLS || {}).flat().map((c) => (Array.isArray(c) ? c[0] : c && c.title)).filter((t) => typeof t === 'string'); } catch (e) {}
  titles.concat(wx).forEach((t) => { if (cadType(t) === 'CALL FOR SERVICE') errs.push('no CAD type for "' + t + '"'); });
  [['Raccoon in the kitchen', 'ANIMAL CALL'], ['Child locked in a hot car', 'WELFARE CHECK'], ['Loud party on Heron Lane', 'DISTURBANCE'], ['Burglar alarm at the bank', 'ALARM'], ['Man with a gun at the park', 'WEAPONS CALL'], ['Fender bender on Main', 'TRAFFIC']].forEach(([t, k]) => { if (cadType(t) !== k) errs.push('"' + t + '" reads ' + cadType(t) + ', not ' + k); });
  if (/lessonName\(call\.les\)/.test(require('fs').readFileSync(require('path').resolve(__dirname, '../academy/game.js'), 'utf8').match(/class="ccTop".{0,300}/)[0])) errs.push('the CAD card still shows the lesson');
  console.log(titles.length + wx.length, 'call titles'); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
