// the scene board's numbered pins never crowd (mobile rec 5): for a spread of driving and walk-around questions, every
// pair of pins is at least 42 board units apart (28 px on a 264 px phone board) and every pin sits whole inside the frame.
const path = require('path');
(async () => { const errs = []; const { boardOf } = await import(path.join(__dirname, '..', 'academy', 'board.js'));
  const Q = [
    ['Brake firmly and steadily without locking up', 'Swerve into the next lane to get around it', 'Honk and keep your speed to warn the driver', 'Key the radio and tell dispatch about it'],
    ['Steer into the skid and ease off the gas', 'Brake hard and turn the wheel away', 'Hold the wheel straight and brake', 'Radio dispatch before you correct'],
    ['Check your mirrors and signal before moving over', 'Brake and steer right at once', 'Turn on the lights and siren', 'Honk twice and keep going'],
    ['Find out what is leaking before you drive', 'Ignore it, since cars always drip a little', 'Top off the oil and get on the road', 'Note it on the form at the end of the shift']];
  let n = 0; for (const opts of Q) { const b = boardOf({ act: 1, opts, c: 0 }); if (!b) continue; n++; const U = b.pins.map((p) => [p.x * 4, p.y * 1.1]);
    for (let i = 0; i < U.length; i++) { if (b.pins[i].y < 16 || b.pins[i].y > 80 || b.pins[i].x < 5.4 || b.pins[i].x > 94.6) errs.push(b.lay + ': pin ' + (i + 1) + ' at the edge ' + JSON.stringify(b.pins[i])); for (let j = i + 1; j < U.length; j++) { const d = Math.hypot(U[i][0] - U[j][0], U[i][1] - U[j][1]); if (d < 41.5) errs.push(b.lay + ': pins ' + (i + 1) + ' and ' + (j + 1) + ' are ' + d.toFixed(1) + ' apart'); } }
    console.log(b.lay, JSON.stringify(b.pins.map((p) => [p.x, p.y]))); }
  if (n < 2) errs.push('only ' + n + ' boards were built');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
