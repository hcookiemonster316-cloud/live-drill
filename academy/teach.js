// Teach it back (Action plan, Step F: Learning). Late in the game a newer cadet, Mia Rivera, catches you at the
// academy range and asks how you do something. You explain it in your own choice of words: three pieces, in the order
// you'd say them, picked from things a cadet might say (some right, some the mistakes everybody makes). The game checks
// the idea, not the wording: your explanation needs the key ideas and none of the mistakes. Then she tries it on the
// range, and what happens shows whether your explanation was any good.
// Loop: your career grows -> you teach -> what you taught is tested on someone else. It reads the fact record (the
// technique's facts) and feeds it (a clean explanation counts as getting those facts right), and the mentor tally.

export const TECH = [ // Criminal Justice Firearms: the techniques a newer cadet gets wrong on the range
  { id: 'draw', ask: 'Batista says I fix my grip on the way out of the holster. How are you supposed to draw?', fact: /Draw step 2|set the grip before the draw|head and eyes up/i,
    key: [['Get your full grip while it\'s still in the holster', 'k'], ['Keep your finger straight along the frame', 'k'], ['Keep your eyes on the threat, not your hip', 'k']],
    bad: [['Grab it fast and fix the grip once it\'s out', 'The grip is set before the gun moves. Fixing it in the air is how it ends up on the ground.'], ['Finger on the trigger as soon as it clears', 'The finger stays indexed until you decide to shoot. Clearing the holster is not that decision.'], ['Look down so you find the holster every time', 'Your hands find the holster by feel. Your eyes stay where the danger is.']],
    good: 'She sets her grip in the holster, clears it with her finger along the frame, eyes downrange the whole time. Batista writes something on his clipboard.', badOut: 'She does it your way. The pistol bobbles on the way out and Batista calls cease fire.' },
  { id: 'tap', ask: 'Mine went click instead of bang on the line today, and I just froze. What do you do?', fact: /Phase I clearance fixes|Phase I, tap|Phase I, rack/i,
    key: [['Tap the bottom of the magazine to seat it', 'k'], ['Rack the slide all the way back and let it go', 'k'], ['Look at the threat again before you fire', 'k']],
    bad: [['Look in the ejection port to see what\'s stuck', 'You clear it in your workspace with your eyes on the threat, not with your face over the gun.'], ['Ride the slide forward so nothing else jams', 'Easing it forward is how you get a second malfunction. All the way back, then let it go.'], ['Press the trigger again and see if it fires', 'A second press on a dead round wastes the time you don\'t have. Tap, rack, then assess.']],
    good: 'Batista slips a dummy round into her magazine. Click. Tap, rack, eyes up, then the shot. Under two seconds.', badOut: 'Batista slips a dummy round into her magazine. Click. She does what you said and is still working the gun when the timer buzzes.' },
  { id: 'squib', ask: 'The guy next to me had a shot that went pop, with almost no kick. He kept shooting. Was that wrong?', fact: /Squib load in training|sounds like a pop/i,
    key: [['Stop firing the second it sounds like a pop', 'k'], ['Keep the muzzle pointed downrange', 'k'], ['Raise your support hand and wait for the instructor', 'k']],
    bad: [['Tap, rack and keep shooting', 'The bullet may still be sitting in the barrel. The next one goes in right behind it.'], ['Clear it yourself so you don\'t hold up the line', 'Instructors clear squib loads. Your job is to stop, point it downrange and wait.'], ['Look down the barrel to check for the bullet', 'You never put your face in front of a muzzle. Not for any reason.']],
    good: 'On the next relay her own shot goes pop. She stops, muzzle downrange, hand up. Batista takes the pistol and finds the bullet still in the barrel.', badOut: 'On the next relay her own shot goes pop, and she does what you said. Batista gets there first and takes the pistol out of her hands.' },
  { id: 'cover', ask: 'In the shoot house I keep hiding behind the drywall, and Batista keeps telling me I\'m dead. Why?', fact: /Concealment is anything|bullet-stopping capability|Cover can be concealment/i,
    key: [['Pick what will stop a bullet, not what hides you', 'k'], ['Keep your body and muzzle behind it', 'k'], ['Change where you shoot from when you can', 'k']],
    bad: [['Anything big enough to hide behind works', 'Hiding you is concealment. Drywall stops a look, not a round.'], ['Stick the muzzle past the edge so you\'re ready', 'The muzzle stays behind cover. Past the edge, it shows them exactly where you are.'], ['Keep popping up from the same spot', 'Your muzzle flash already told them where you were. Move when you can.']],
    good: 'Next run she skips the drywall and takes the engine block of the junk car. Batista walks past her without a word. In the shoot house that means alive.', badOut: 'Next run she does it your way. Batista taps her on the shoulder. "Dead again."' },
  { id: 'light', ask: 'Low-light qualification is tomorrow. What am I supposed to do with the flashlight?', fact: /gives away your position|positively identify a threat|silhouette you/i,
    key: [['Identify the threat before you ever fire', 'k'], ['Remember the light gives away where you are', 'k'], ['Don\'t step from the dark into a lit doorway', 'k']],
    bad: [['Fire at movement, it has to be him', 'You never fire at something you haven\'t identified. Movement is not a threat.'], ['Stand in the lit hallway so you can see', 'Dark into light puts your outline on display. You made yourself the target.'], ['Leave the light on so nobody can hide', 'The light is always telling them where you are. Use it, then move.']],
    good: 'On the night range a target turns: a man holding a phone. She lights it, holds fire, and waits for the one with the gun.', badOut: 'On the night range a target turns and she fires. Batista turns the lights up. The target was holding a phone.' },
  { id: 'reload', ask: 'When am I supposed to swap a half-empty magazine in a fight?', fact: /Tactical reload/i,
    key: [['Only in a lull, and only from behind cover', 'k'], ['Catch the partial in the same hand', 'k'], ['Pocket the partial, not the pouch', 'k']],
    bad: [['As soon as you\'ve fired a few rounds', 'In the middle of the fight you shoot. The swap waits for a lull and cover.'], ['Drop the partial on the ground, it\'s faster', 'Those rounds are yours. In a tactical reload you keep the partial.'], ['Put the partial back in your pouch', 'Then in the next fight you grab it thinking it\'s full.']],
    good: 'In the sim she waits for the lull, slides behind the barricade and swaps clean. The partial goes in her pocket.', badOut: 'In the sim she swaps in the open. The instructor freezes the scenario and points at her pouch.' }
];

export function installTeach(H) {
  const S = H.S, T = () => (S.teach = S.teach || { done: {}, n: 0 });
  const ready = () => (S.cleared || []).length >= 3 || (S.calls || 0) >= 120; // late in the game
  const next = () => TECH.find((t) => !T().done[t.id]) || null;
  function play(force) {
    const t = force ? TECH.find((x) => x.id === force) : next(); if (!t) return false; const rv = H.sayAs('rookie', { name: 'Mia Rivera', icon: '🔰', role: 'Newer cadet' });
    // the pieces, shuffled: every right idea and every mistake, worded the way a cadet would say it
    const chips = t.key.map((k) => ({ t: k[0], ok: 1 })).concat(t.bad.map((b) => ({ t: b[0], why: b[1] }))).sort(() => Math.random() - .5);
    H.dialogue([['narr', 'The academy range, between relays. A cadet from the newer class is waiting at the bench, ear protection around her neck.'], [rv, 'Hey, you\'re ' + (S.cs || 'the one everyone says to ask') + ', right? Can I ask you something?'], ...(H.oldMiss && H.oldMiss() ? [[rv, 'Pike says you used to get one wrong too: ' + H.oldMiss() + ' So you know what it\'s like.']] : []), [rv, t.ask], /* teach back with your mistakes (PLANSYS 35) */
      ['fx', () => {}]], () => build(t, chips, rv), { kicker: 'TEACH IT BACK' });
    return true;
  }
  // you build the explanation: pick three pieces, in the order you'd say them
  function build(t, chips, rv) {
    const pick = []; const html = () => '<div class="sceneHead"><b>TEACH IT BACK</b><h2>Explain it your way</h2><p>Pick three things to tell her, in the order you\'d say them.</p></div>' +
      '<p class="tbSay">' + (pick.length ? pick.map((i) => H.esc(chips[i].t)).join('. ') + '.' : '<i>Your explanation goes here.</i>') + '</p><div class="tbChips">' + chips.map((c, i) => '<button type="button" class="tbChip' + (pick.includes(i) ? ' on' : '') + '" data-tb="' + i + '">' + (pick.includes(i) ? (pick.indexOf(i) + 1) + ' · ' : '') + H.esc(c.t) + '</button>').join('') + '</div>' +
      '<div class="qAct"><button type="button" class="ghost" id="tbLater">Not now</button><button type="button" class="ghost" id="tbClear">Start over</button><button type="button" id="tbSay"' + (pick.length < 3 ? ' disabled' : '') + '>Tell her</button></div>';
    const draw = () => { H.openModal(html()); document.querySelectorAll('[data-tb]').forEach((b) => b.onclick = () => { const i = +b.dataset.tb, at = pick.indexOf(i); if (at >= 0) pick.splice(at, 1); else if (pick.length < 3) pick.push(i); draw(); });
      document.getElementById('tbClear').onclick = () => { pick.length = 0; draw(); }; document.getElementById('tbLater').onclick = () => { H.closeModal(); H.toast('🔰 Rivera will catch you another time.'); }; const go = document.getElementById('tbSay'); if (go) go.onclick = () => { H.closeModal(); judge(t, pick.map((i) => chips[i]), rv); }; };
    draw();
  }
  // the check is the idea: at least two of the key ideas and none of the mistakes
  function judge(t, said, rv) {
    const keys = said.filter((c) => c.ok).length, bad = said.find((c) => c.why), ok = keys >= 2 && !bad, st = T();
    const lines = [['narr', 'You tell her: "' + said.map((c) => c.t).join('. ') + '."'], ['narr', ok ? t.good : t.badOut]];
    if (ok) lines.push([rv, 'Okay. That actually makes sense. Thank you.'], ['narr', 'Batista, down the line, gives you a small nod. Teaching it is how you know you know it.']);
    else lines.push(['castillo', '(walking over) ' + (bad ? bad.why : 'You left out the part that matters most.') + ' Try it again with her.']);
    H.dialogue(lines, () => { if (ok) { st.done[t.id] = Date.now(); st.n++; H.stat('taught'); H.award(60, 'taught a newer cadet'); H.creditFacts(t.fact); } H.saveS(); if (!ok) setTimeout(() => build(t, [...t.key.map((k) => ({ t: k[0], ok: 1 })), ...t.bad.map((b) => ({ t: b[0], why: b[1] }))].sort(() => Math.random() - .5), rv), 600); }, { kicker: 'TEACH IT BACK' });
  }
  // now and then on the street, once you're late in the game: Rivera finds you
  function tick(force) { const st = T(); if (!H.free() || !next() || (!force && (!ready() || H.onStreetFor() < 60000 || Date.now() - (st.last || 0) < 12 * 60000 || (H.quizRest && H.quizRest())))) return false; st.last = Date.now(); H.saveS(); return play(); }
  return { tick, play, judge, ready, TECH };
}
