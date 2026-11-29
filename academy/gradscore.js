// "Badge Day": the graduation (owner's call, 2026-11-29: a graduation cinematic, as cinematic as the opening). 80 bpm,
// so one bar is exactly three seconds and every shot of the scene is cut on a bar. D major, the only cue in the game
// that is major from its first chord. Rendered once to music/grad_cue.mp3 by tools/render-cue.js grad.
//
//   0-6    dawn over Justice Plaza: a held D in the strings, a lone horn calls the first four notes of the motif
//   6-12   the class in rows: a soft snare roll grows under the strings, the horn answers itself a step higher
//   12-18  the lieutenant at the podium: timpani on the downbeats, the choir comes in underneath
//   18-24  your name is called: everything drops to one held chord, a riser, a heartbeat on the bass drum
//   24-30  the walk across the stage: a march, snare on two and four, brass in thirds
//   30-36  the badge: the choir swells, an impact as the pin goes in (31.5 s), bells ring out
//   36-42  Castillo's words: strings alone, warm, the cello under them
//   42-48  the caps go up: the whole band, the motif in the brass, a crash on 42
//   48-57  your reel: the motif again on the piano, softer, the strings carrying it
//   57-69  the title: the motif in full on the brass and choir, a ritardando, the last D major chord rings out
export const GRAD_LEN = 70;
export const GRAD_BAR = 3;
const b = .75; // one beat
const CH = { D: [50, 57, 62, 66], G: [43, 55, 59, 62], A: [45, 57, 61, 64], Bm: [47, 54, 59, 62], Em: [40, 55, 59, 64], F$m: [42, 54, 57, 61], A7: [45, 55, 61, 64] };
const MOTIF = [[69, 1.5], [74, .5], [72, 1 / 3], [74, 1 / 3], [72, 1 / 3], [69, 1], [67, .75], [69, .25], [64, 1], [62, 2]];
const MAJ = MOTIF.map(([m, d]) => [m === 72 ? 73 : m, d]); // the motif in D major: its C becomes C sharp
export function gradScore() {
  const E = [], n = (k, m, t, d, v, p) => E.push({ k, m, t, d, v, p: p || 0 }), dr = (k, t, v) => E.push({ k, t, v });
  const line = (k, notes, t0, v, oct, beat, stretch) => { let t = t0; for (const [m, d] of notes) { const len = d * (beat || b) * (stretch ? stretch(t - t0) : 1); if (m !== 'r') n(k, m + (oct || 0), t, len * .97, v); t += len; } return t; };
  const pad = (t, c, d, v, k) => CH[c].forEach((m, i) => n(k || 'strings', m, t, d, v, (i - 1.5) * .18));
  // 0-6: dawn, a held D and the horn's call
  n('strings', 50, 0, 6, .02); n('strings', 57, 0, 6, .016); n('drone', 38, 0, 12, .02);
  line('brass', MAJ.slice(0, 4), 1.5, .03, -12, 1.1);
  // 6-12: the class; a snare roll under the strings, the call a step higher
  pad(6, 'G', 3, .02); pad(9, 'A', 3, .022); for (let t = 7.5; t < 12; t += b / 4) dr('snare', t, .05 + (t - 7.5) * .02);
  line('brass', MAJ.slice(0, 4).map(([m, d]) => [m + 2, d]), 7.5, .034, -12, 1.1);
  // 12-18: the podium; timpani on the downbeats, the choir underneath
  ['D', 'Bm', 'G', 'A'].forEach((c, i) => { const t = 12 + i * 1.5; pad(t, c, 1.5, .022); CH[c].forEach((m) => n('choir', m + 12, t, 1.5, .01)); }); [12, 13.5, 15, 16.5].forEach((t, i) => dr('timp', t, .28 + i * .04)); n('bass', 38, 12, 6, .03);
  // 18-24: your name; one held chord, a riser, a heartbeat
  pad(18, 'A7', 6, .018); CH.A7.forEach((m) => n('choir', m + 12, 18, 6, .008)); for (let t = 19, k = 0; t < 24; t += .8, k++) { dr('kick', t, .3); dr('kick', t + .22, .18); }
  for (let t = 20; t < 24; t += b / 2) dr('snare', t, .03 + (t - 20) * .04); dr('crash', 23.9, .25);
  // 24-30: the walk; a march, brass in thirds
  ['D', 'G', 'D', 'A'].forEach((c, i) => { const t = 24 + i * 1.5; pad(t, c, 1.5, .02); n('bass', CH[c][0] - 12, t, 1.4, .04); dr('kick', t, .4); dr('snare', t + b, .32); dr('kick', t + 2 * b * .5, .2); });
  line('brass', [[66, 1], [69, 1], [74, 1.5], [73, .5], [71, 1], [69, 1], [71, 1], [69, 1]], 24, .03); line('brass', [[62, 1], [66, 1], [69, 1.5], [69, .5], [67, 1], [66, 1], [67, 1], [64, 1]], 24, .022);
  // 30-36: the badge; the choir swells, the pin goes in on 31.5, bells
  ['G', 'D'].forEach((c, i) => { pad(30 + i * 3, c, 3, .025); CH[c].forEach((m) => n('choir', m + 12, 30 + i * 3, 3, .016 + i * .004)); }); dr('impact', 31.5, .6); dr('crash', 31.5, .35); dr('timp', 31.5, .5);
  [86, 81, 78, 74].forEach((m, i) => n('bell', m, 31.6 + i * .35, 3, .02)); n('bass', 43, 30, 3, .035); n('bass', 38, 33, 3, .035);
  // 36-42: Castillo's words; strings alone, the cello under them
  ['Bm', 'G', 'D', 'A'].forEach((c, i) => { const t = 36 + i * 1.5; pad(t, c, 1.6, .02); n('strings', CH[c][0] - 12, t, 1.6, .03); });
  line('strings', [[74, 2], [73, 1], [71, 1], [69, 2], [66, 1], [69, 1]], 36, .03);
  // 42-48: the caps; the whole band, the motif in the brass
  dr('crash', 42, .45); dr('impact', 42, .4); ['D', 'G', 'Bm', 'A'].forEach((c, i) => { const t = 42 + i * 1.5; pad(t, c, 1.5, .026); CH[c].forEach((m) => n('choir', m + 12, t, 1.5, .014)); n('bass', CH[c][0] - 12, t, 1.4, .045); dr('kick', t, .45); dr('snare', t + b, .35); dr('hat', t + b / 2, .1); dr('hat', t + b * 1.5, .1); });
  line('brass', MAJ, 42, .036); line('brass', MAJ.map(([m, d]) => [m - 12, d]), 42, .024);
  // 48-57: the reel; the motif on the piano, softer, the strings carrying it
  ['D', 'Bm', 'G', 'A', 'D', 'G'].forEach((c, i) => { const t = 48 + i * 1.5; pad(t, c, 1.6, .018); n('piano', CH[c][0], t, 1.4, .03); n('piano', CH[c][2], t + b, 1, .022); });
  line('piano', MAJ, 48.5, .045, 12); line('strings', MAJ, 51.5, .02);
  // 57-69: the title; the motif in full on the brass and choir, slowing, the last chord rings
  const slow = (dt) => 1 + dt * .05; dr('timp', 57, .45); dr('crash', 57, .3);
  const end = line('brass', MAJ, 57, .062, 0, 1.15, slow); line('choir', MAJ, 57, .032, 12, 1.15, slow); line('brass', MAJ.map(([m, d]) => [m - 12, d]), 57, .044, 0, 1.15, slow); for (let t = 57; t < 64; t += 1.5) { dr('kick', t, .35); n('bass', 38, t, 1.4, .045); }
  ['G', 'A'].forEach((c, i) => pad(57 + i * 3, c, 3, .034)); const T = Math.min(end - 1.5, 64);
  CH.D.forEach((m, i) => { n('strings', m, T, 69 - T, .046, (i - 1.5) * .22); n('choir', m + 12, T + .3, 69 - T, .024); n('brass', m, T, 4, .036); }); n('bass', 38, T, 69 - T, .04); dr('timp', T, .5); dr('crash', T, .3); n('bell', 86, T + .4, 5, .016); n('bell', 81, T + .9, 5, .012);
  return E;
}
