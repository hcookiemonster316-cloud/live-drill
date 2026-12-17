// outcome lines agree with the choice just made (item 11, 2026-12-17): every pursuit/stop temptation branch is played
// through the call's ending; a refused shortcut (terminate, acknowledge) never ends on a chase, a taken one never ends
// clean, whatever the quiz score. The call-end scene closes a pursuit on pursuit steps, not a traffic stop's list.
const path = require('path'), fs = require('fs'); const A = path.join(__dirname, '..', 'academy');
(async () => {
  const fail = []; const CV = await import(path.join(A, 'callvoice.js')), CD = await import(path.join(A, 'conduct.js'));
  const V = CV.installCallVoice({ calls: () => 99, partnerId: () => 'walsh', pick: (k, a) => a[Math.floor(Math.random() * a.length)] });
  const CHASE = /chase for|stay on him longer|join as a third car/i;
  const titles = ['Vehicle fails to stop', 'Pursuit heading for the courthouse', 'Driver won\'t pull over on Bay'];
  for (const T of CD.TEMPT.filter((t) => t.re.test('fails to stop pursuit'))) for (const title of titles) for (let i = 0; i < 100; i++) {
    for (const side of ['right', 'wrong']) {
      const c = { title, text: '', after: side + ':' + T.id }, res = { n: 3, right: i % 4 };
      const [[, line]] = V.ending(c, 'caller', res);
      if (side === 'right' && CHASE.test(line)) fail.push('terminate branch ended on a chase: ' + title + ' / ' + line);
      if (side === 'wrong' && !CHASE.test(line) && /fails to stop|Pursuit/.test(title) && T.id === 'chase') fail.push('kept chasing but ended clean: ' + line);
    }
  }
  // a firearm call never ends on a fire line
  const fa = V.ending({ title: 'Cadet dropped a pistol on the line', text: 'Range control reports a firearm on the ground at lane four.' }, 'caller', { n: 3, right: 0 });
  if (/fire arrives|smoke/i.test(fa[0][1])) fail.push('firearm call ended on a fire line: ' + fa[0][1]);
  const sc = fs.readFileSync(path.join(A, 'storycine.js'), 'utf8'); if (!/PURSUIT\.test\(o\.title[^]*?Write the pursuit report[^]*?PROC\.test/.test(sc)) fail.push('pursuit close card not ahead of the traffic-stop list');
  console.log(fail.length ? 'ERRORS ' + fail.slice(0, 5).join(' | ') + ' (' + fail.length + ')' : 'no errors'); process.exit(fail.length ? 1 : 0);
})();
