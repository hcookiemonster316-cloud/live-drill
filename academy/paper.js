// The Port Meridian Ledger (owner's call, 2026-11-28; Red Dead's newspapers, Fallout: New Vegas radio): every fifth
// shift, a front page waits at roll call. It's written from what you actually did: the call that mattered most in your
// watch log, the leads you followed, a story you closed, the choice that came back, and a small item about the street
// you've been working. Good weeks and bad weeks both make the paper. And the street gives you a nickname from your
// habits ("the one who pays for coffee"), which passers-by use when they talk about you.
//
// Loop: the city remembers (it prints what you did); reads the watch log, the leads, the fallout flags and your stats;
// feeds the roll-call screen and the passers-by. Cheap: built once, when it's due.
const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
const HEAD = { call: ['Cadet {cs} on {where}: "{what}"', 'Quiet Work on {where}', 'Academy Cadet Handles {what}'], pursuit: ['Chase Called Off Near {where}; Nobody Hurt', 'Patience on {where}'],
  court: ['Cadet Testifies; Judge Notes "Clean Report"'], regular: ['A Neighbor Remembers'], scene: ['Reading the Scene on {where}'], back: ['Second Visit Fixes What the First Missed'], quiet: ['A Quiet Week in Port Meridian', 'Nothing Burned, Nobody Lost: A Good Week'] };
// a nickname from your habits, the way a street names people
export function nicknameOf(S) { const st = S.stat || {}, f = S.flags || {}, w = S.ways || {};
  const c = [[(st.touch || 0) >= 6, 'the one who notices things'], [(st.leads || 0) >= 5, 'the one who listens'], [(w.talk || 0) >= 15 && (w.talk || 0) > (w.enforce || 0) * 2, 'the one who talks people down'],
    [!!(f.paidDelgado || f.paidDot), 'the one who pays for coffee'], [(st.pTerm || st.pursuitTerm || 0) >= 3, 'the one who knows when to stop'], [(w.observe || 0) >= 15, 'the one who looks before asking'], [(st.corners || 0) >= 6, 'the one who walks everywhere']].filter((x) => x[0]);
  return c.length ? c[c.length - 1][1] : null; }
// the front-page photo (PLAN100 item 45): a halftone picture of the week's best call, drawn in code (made from
// scratch) in the paper's inks and lit from the upper left like the rest of the game. One composition per kind of
// story (a call on the street, a pursuit that ended at an intersection, the courthouse steps, a quiet street at dawn),
// with the details moved by the edition number so two front pages never print the same picture
export function photoSvg(kind, n) {
  const r = (k) => ((n * 9301 + 49297 + k * 7919) % 233280) / 233280, x0 = Math.round(r(1) * 30), ink = '#1f1a14', mid = '#6d6355', pale = '#b9ad97', hi = '#f3ead7';
  const cruiser = (x, y, s, flip) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')"><path d="M-34 0h68v-12l-10-2-8-10h-30l-9 10-11 3z" fill="' + mid + '"/><path d="M-24-14l7-8h24l7 8z" fill="' + pale + '"/><path d="M-22-14l6-7h6l-4 7z" fill="' + hi + '"/><rect x="-8" y="-27" width="16" height="4" rx="1" fill="' + ink + '"/><rect x="-34" y="-9" width="68" height="3" fill="' + pale + '"/><circle cx="-20" cy="0" r="6" fill="' + ink + '"/><circle cx="20" cy="0" r="6" fill="' + ink + '"/></g>';
  const person = (x, y, h, hat) => '<g transform="translate(' + x + ' ' + y + ')"><rect x="-4" y="' + (-h) + '" width="8" height="' + (h * .62) + '" rx="3" fill="' + ink + '"/><rect x="-3.5" y="' + (-h * .4) + '" width="3" height="' + (h * .4) + '" fill="' + ink + '"/><rect x=".5" y="' + (-h * .4) + '" width="3" height="' + (h * .4) + '" fill="' + ink + '"/><circle cx="0" cy="' + (-h - 4) + '" r="4.5" fill="' + ink + '"/>' + (hat ? '<rect x="-6" y="' + (-h - 9) + '" width="12" height="3" fill="' + ink + '"/>' : '') + '</g>';
  let scene;
  if (kind === 'pursuit') scene = '<path d="M0 104h280v46H0z" fill="' + pale + '"/><path d="M118 104l-30 46M162 104l30 46" stroke="' + hi + '" stroke-width="3" stroke-dasharray="8 7"/><rect x="230" y="40" width="4" height="64" fill="' + ink + '"/><rect x="222" y="36" width="20" height="12" rx="2" fill="' + mid + '"/>' + cruiser(96 + x0, 128, 1.15, false) + cruiser(196 - x0 / 2, 122, .9, true) + person(150 + x0 / 3, 132, 22, true);
  else if (kind === 'court') scene = '<path d="M60 38h160l-80-22z" fill="' + mid + '"/><rect x="62" y="38" width="156" height="6" fill="' + ink + '"/>' + [0, 1, 2, 3, 4].map((i) => '<rect x="' + (74 + i * 30) + '" y="46" width="10" height="50" fill="' + pale + '"/><rect x="' + (74 + i * 30) + '" y="46" width="4" height="50" fill="' + hi + '"/>').join('') + '<path d="M40 96h200v10H40zM30 106h220v10H30zM20 116h240v34H20z" fill="' + mid + '"/>' + person(128 + x0, 116, 24, true) + person(150 + x0, 116, 22, false);
  else if (kind === 'quiet') scene = '<circle cx="210" cy="36" r="14" fill="' + hi + '"/><rect x="150" y="62" width="60" height="46" fill="' + mid + '"/><rect x="214" y="74" width="44" height="34" fill="' + mid + '"/><rect x="158" y="70" width="8" height="10" fill="' + pale + '"/><rect x="174" y="70" width="8" height="10" fill="' + pale + '"/><path d="M0 108h280v42H0z" fill="' + pale + '"/><path d="M0 128h280" stroke="' + hi + '" stroke-width="3" stroke-dasharray="14 10"/><rect x="' + (40 + x0) + '" y="34" width="4" height="74" fill="' + ink + '"/><path d="M' + (36 + x0) + ' 34h16l-3 6h-10z" fill="' + ink + '"/>' + cruiser(110, 132, .85, false);
  else scene = '<rect x="0" y="30" width="96" height="78" fill="' + mid + '"/><rect x="0" y="30" width="96" height="4" fill="' + pale + '"/><rect x="8" y="40" width="14" height="16" fill="' + pale + '"/><rect x="30" y="40" width="14" height="16" fill="' + pale + '"/><rect x="58" y="70" width="22" height="38" fill="' + ink + '"/><path d="M0 108h280v42H0z" fill="' + pale + '"/><path d="M0 114h280" stroke="' + mid + '" stroke-width="2"/>' + cruiser(196 - x0, 132, 1.1, true) + person(104 + x0, 124, 24, true) + person(126 + x0, 124, 21, false);
  return '<svg class="ppPhoto" viewBox="0 0 280 150" role="img" aria-label="Ledger photo"><defs><pattern id="ppDot" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="' + ink + '" opacity=".3"/></pattern><linearGradient id="ppSky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + hi + '"/><stop offset="1" stop-color="' + pale + '"/></linearGradient></defs><rect width="280" height="150" fill="url(#ppSky)"/>' + scene + '<rect width="280" height="150" fill="url(#ppDot)"/><rect x=".5" y=".5" width="279" height="149" fill="none" stroke="' + ink + '"/></svg>';
}
// the fronts' warning signs in the paper's voice (2026-12-21): what's open on the street, and what a cadet looked into
const FRONT_INK = [['Shop owners off Founders Plaza report foil-lined bags turning up in the alleys', 'A store clerk downtown was hurt trying to stop a group of shoplifters'],
  ['An Eastside car turned up stripped, its VIN plate pried off', 'Neighbors on the Eastside ask why a closed garage runs its lights all night'],
  ['Eviction notices with no court stamp appeared on the fishing co-op door', 'A dock shed burned on the Riverside waterfront; the owners had refused to sell'],
  ['A rail signal box was found open in the Industrial Park, its wiring gone', 'A box truck has been seen behind the old Hale plant after dark'],
  ['A witness in the Moreno case found all four tires flat', 'A juror on Justice Row says the calls come every night at nine']];
function frontItems(S) { const out = []; Object.keys(S.fronts || {}).forEach((d) => { const c = S.fronts[d], ink = FRONT_INK[d]; if (!c || !ink) return; [2, 4].forEach((at, i) => { const p = (c.port || {})[at]; if (!p) return; out.push(ink[i] + (p.open ? '. Police have not said whether they are looking into it.' : '. A cadet from the academy looked into it, the department says.')); }); }); return out; }
export function installPaper(H) {
  const S = H.S;
  function due() { const n = H.shiftNo(); return n >= 5 && n % 5 === 0 && S.paperAt !== n; }
  function front() { const n = H.shiftNo(), r = ((n * 9301 + 49297) % 233280) / 233280, J = (S.journal || []).slice(-5), lines = [].concat(...J.map((e) => e.lines || [])), best = J.slice().reverse().find((e) => e.why && !/Quiet shift|Nothing logged/.test(e.why));
    const kind = best && /chase|pursuit/i.test(best.why) ? 'pursuit' : best && /court|testif/i.test(best.why) ? 'court' : best ? 'call' : 'quiet';
    const where = (lines.find((l) => / on [A-Z]/.test(l)) || '').replace(/^.* on ([^.]+)\..*$/, '$1') || 'Main Street', what = best ? best.why.split('.')[0] : '';
    const head = pick(HEAD[kind], r).replace('{cs}', S.cs || 'Cadet').replace('{where}', where).replace('{what}', what.length > 48 ? what.slice(0, what.lastIndexOf(' ', 46)) + '...' : what);
    const items = []; const lf = (S.leads || []).filter((l) => l.done && !l.cold).length; if (lf) items.push(lf + ' tips from residents followed up by academy cadets this term, says the department.');
    { const fi = frontItems(S); if (fi.length) items.push(fi[fi.length - 1]); }
    const nick = nicknameOf(S); if (nick) items.push('On the street they have a name for one cadet: "' + nick + '." We asked who. Everybody knew.');
    { const dd = H.deedItem ? H.deedItem() : null; if (dd) items.push(dd); } { const oe = H.offItem ? H.offItem() : null; if (oe) items.push(oe); } /* offender arcs end in the paper (PLANSYS 75) */ /* the Ledger reports what the city remembers (PLANSYS 54) */
    { const lf2 = H.learnedFact ? H.learnedFact() : null; if (lf2) items.push('From the department\'s safety desk this week: ' + lf2); } /* headlines echo what you learned (PLANSYS 29) */
    const tl = H.tale(); if (tl) items.push(tl);
    const fall = Object.keys(S.fallTold || {}).slice(-1)[0]; if (fall && H.fallText(fall)) items.push(H.fallText(fall));
    if (!items.length) items.push('The academy class rotates through all five districts this term. Residents are asked to say hello.');
    const letter = H.letter ? H.letter() : null;
    // On the Beat (PLAN100 item 45): the paper's columnist on the cadet the street keeps talking about, from how you talk
    // to people (your manner), never your grades
    const mn = H.manner ? H.manner() : null, COL = { warm: ['Ask around about the academy cadets and one comes up more than the rest: the one who asks how you are and waits for the answer. We could use more of that.', 'A woman on the east side told us a cadet stayed ten extra minutes just to make sure she was all right. Ten minutes. She timed it.'],
      curious: ['There\'s a cadet out there who asks a lot of questions. Good ones. The kind that make you think about your own answer.', 'Shopkeepers say one cadet always asks how business is, and then actually wants to know. Curiosity is a kind of respect.'],
      funny: ['Somebody on the academy roster has the whole block repeating their jokes. Laughing at a traffic stop is new to us. We\'re not complaining.', 'A cadet made a grumpy man at the bus stop laugh this week. Witnesses say it was the first time in years.'],
      straight: ['One cadet doesn\'t waste words. Says what happens next, then does it. People on the street like knowing where they stand.', 'Plain talk is underrated. One cadet this term has a lot of it, and the block has noticed.'] }[mn];
    const column = COL ? COL[n % COL.length] : null;
    return { head, lede: best ? best.why : 'No headlines this week. In police work, that is the headline.', items: items.slice(0, 3), letter, column, n, kind, where }; }
  function show(done) { const p = front(); S.paperAt = p.n; (S.papers = S.papers || []).push({ n: p.n, at: Date.now(), head: p.head, lede: p.lede, letter: p.letter ? p.letter.who : '' }); if (S.papers.length > 12) S.papers.shift(); /* the archive (PLAN100 item 45) */ H.saveS();
    H.openModal('<div class="paper"><div class="ppMast">THE PORT MERIDIAN LEDGER<small>Est. 1902 · Shift ' + p.n + ' edition</small></div><h2>' + H.esc(p.head) + '</h2><figure class="ppFig">' + photoSvg(p.kind, p.n) + '<figcaption>' + H.esc(p.kind === 'court' ? 'Academy cadets outside the courthouse this week.' : p.kind === 'quiet' ? 'Dawn on ' + p.where + '. A quiet week on the beat.' : (S.cs || 'A cadet') + ' on ' + p.where + ' this week.') + ' <i>Ledger photo</i></figcaption></figure><p class="ppLede">' + H.esc(p.lede) + '</p><ul>' + p.items.map((x) => '<li>' + H.esc(x) + '</li>').join('') + '</ul>' + (p.column ? '<div class="ppLetter"><b>ON THE BEAT</b><p>' + H.esc(p.column) + '</p></div>' : '') + (p.letter ? '<div class="ppLetter"><b>LETTERS</b><p>\u201c' + H.esc(p.letter.text) + '\u201d</p><small>' + H.esc(p.letter.who) + '</small></div>' : '') + '</div><div class="qAct"><button type="button" id="mDone">Back to roll call</button></div>');
    const b = document.getElementById('mDone'); if (b) b.onclick = () => { H.closeModal(); if (done) done(); }; H.stat('papers'); }
  return { due, show, front };
}
