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
export function installPaper(H) {
  const S = H.S;
  function due() { const n = H.shiftNo(); return n >= 5 && n % 5 === 0 && S.paperAt !== n; }
  function front() { const n = H.shiftNo(), r = ((n * 9301 + 49297) % 233280) / 233280, J = (S.journal || []).slice(-5), lines = [].concat(...J.map((e) => e.lines || [])), best = J.slice().reverse().find((e) => e.why && !/Quiet shift|Nothing logged/.test(e.why));
    const kind = best && /chase|pursuit/i.test(best.why) ? 'pursuit' : best && /court|testif/i.test(best.why) ? 'court' : best ? 'call' : 'quiet';
    const where = (lines.find((l) => / on [A-Z]/.test(l)) || '').replace(/^.* on ([^.]+)\..*$/, '$1') || 'Main Street', what = best ? best.why.split('.')[0] : '';
    const head = pick(HEAD[kind], r).replace('{cs}', S.cs || 'Cadet').replace('{where}', where).replace('{what}', what.length > 48 ? what.slice(0, what.lastIndexOf(' ', 46)) + '...' : what);
    const items = []; const lf = (S.leads || []).filter((l) => l.done && !l.cold).length; if (lf) items.push(lf + ' tips from residents followed up by academy cadets this term, says the department.');
    const nick = nicknameOf(S); if (nick) items.push('On the street they have a name for one cadet: "' + nick + '." We asked who. Everybody knew.');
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
    return { head, lede: best ? best.why : 'No headlines this week. In police work, that is the headline.', items: items.slice(0, 3), letter, column, n }; }
  function show(done) { const p = front(); S.paperAt = p.n; (S.papers = S.papers || []).push({ n: p.n, at: Date.now(), head: p.head, lede: p.lede, letter: p.letter ? p.letter.who : '' }); if (S.papers.length > 12) S.papers.shift(); /* the archive (PLAN100 item 45) */ H.saveS();
    H.openModal('<div class="paper"><div class="ppMast">THE PORT MERIDIAN LEDGER<small>Est. 1902 · Shift ' + p.n + ' edition</small></div><h2>' + H.esc(p.head) + '</h2><p class="ppLede">' + H.esc(p.lede) + '</p><ul>' + p.items.map((x) => '<li>' + H.esc(x) + '</li>').join('') + '</ul>' + (p.column ? '<div class="ppLetter"><b>ON THE BEAT</b><p>' + H.esc(p.column) + '</p></div>' : '') + (p.letter ? '<div class="ppLetter"><b>LETTERS</b><p>\u201c' + H.esc(p.letter.text) + '\u201d</p><small>' + H.esc(p.letter.who) + '</small></div>' : '') + '</div><div class="qAct"><button type="button" id="mDone">Back to roll call</button></div>');
    const b = document.getElementById('mDone'); if (b) b.onclick = () => { H.closeModal(); if (done) done(); }; H.stat('papers'); }
  return { due, show, front };
}
