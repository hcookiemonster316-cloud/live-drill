// Names that keep turning up in your case file (journey rec 78). The case file lets you search everything you have
// heard. Now and then a name comes over the radio in passing, on a call that isn't yours: a witness who signed and left,
// a boy who gave his name and walked off. One mention is nothing. After the third, with nothing in your file to say who
// they are, the name glows faintly when your search finds it, and the file has one quiet line that a name keeps
// turning up. Pin the name and it becomes a small case: the oldest note points you to a place, and two beats inside
// play out what the three notes were hiding (a witness for hire behind staged crashes; a runaway three units sent on
// his way without running his name). Reading your own notes is the whole trick, and it pays.
// Loop: drive the city (the radio) -> the case file (search, notice, pin) -> choose how to handle it inside -> the city
// remembers (a hook, the Gazette, trust) -> career (RP). Reads your shifts (any district, any order: the line names a
// place in the district you are in), the case file's search (casefile.js asks this module for its one line, by
// globalThis.__pcDN) and the pacing director (one mention a shift, never during a call, a scene or indoors); feeds the
// case file (a radio log line for each mention), the chains (hooks2.js runs both beats), district trust and the stats How
// to Play counts. One name at a time: the second starts after the first is pinned or has waited ten shifts.
// Save key: S.j14.nm = { id: [shift, ...] }, S.j14.pin = { id: shift }.
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const UNITS = ['Central', 'Eastside', 'Riverside', 'Industrial', 'Justice Row'];
const DINER = ['Night Owl Diner', 'Sunrise Café', 'Pelican Diner', 'The Lunch Pail', 'The Gavel Grill'];
export const PLACES = [['Founders Plaza', 'Downtown Transit Center', 'Night Owl Diner'], ['Gas & Go', 'Eastgate Motel', 'Eastside Plaza'], ['Riverside Park', 'River Market', 'Riverside Marina'], ['Big Rig Truck Stop', 'Eastline Rail Yard', 'Coastline Freight'], ['Justice Plaza', 'County Jail', 'Freedom Bail Bonds']];
const pinned = (id) => (S) => (((S.j14 || {}).pin || {})[id]) != null;
const not = (r) => (r.c[0] || {}).g !== 'slip';
const said = (r, f) => r.c.some((c) => c && c.f === f);
export const THREADS = [
  { id: 'nm0', name: 'Odette Crane', words: ['odette', 'crane'], who: 'she',
    street: 'Little rear-end crash at {p} this morning. A lady with a crossword gave the officer a statement, Odette Crane, and was gone before the tow.',
    log: ['a two-car fender bender by {p}, nobody hurt. The witness who called it in, an Odette Crane, signed a statement and left. Report only.', 'a rear-end crash at {p}, minor, both drivers want it on paper. Statement from a passer-by, Odette Crane. Report only.', 'a sideswipe outside {p}, no injuries. One witness, Odette Crane, saw the whole thing, she says. Report only.'],
    pinT: (d) => 'Pinned: Odette Crane. Three crashes, three statements, the same witness, gone before the unit came. Someone at ' + DINER[d] + ' knows her.' },
  { id: 'nm1', name: 'Ellis Ward', words: ['ellis', 'ward'], who: 'he',
    street: 'A cop stopped a boy with a backpack by {p} last night, asked his name, Ellis Ward, and let him go. Kid looked like he hadn\'t slept in a week.',
    log: ['a juvenile out past curfew near {p} gave his name as Ellis Ward, fourteen. Sent home. Report only.', 'a shoplift at {p}, a juvenile, gave the name Ellis Ward. Released to an adult who came for him. Report only.', 'a boy sleeping in a doorway at {p} said he was Ellis Ward and walked off before the unit arrived. Report only.'],
    pinT: () => 'Pinned: Ellis Ward. Three stops, three units, and nobody ran the name. The records terminal at the station will.' }];
export const NAMES = [
  { id: 'nm0', d: null, kind: 'name', people: { odette: { name: 'Odette Crane', icon: '📝', role: 'a witness to three crashes', look: L('f', '#a16207', '#44403c', '#a8a29e', '#e0b48a', { glasses: 1 }) }, mendes: { name: 'Carla Mendes', icon: '🗂', role: 'insurance fraud investigator', look: L('f', '#1e3a8a', '#1f2937', '#1a1a1a', '#8d5a3b') } },
    gz: ['A Witness for Hire, and a Body Shop', 'Four staged crashes across the city led to one body shop\'s estimates and one paid witness, after a cadet noticed the same name in three reports.'],
    beats: [
      { at: (d) => DINER[d], cue: 'The name from your notes, Odette Crane, is inside', icon: '📝', kick: 'A NAME IN YOUR NOTES · ODETTE CRANE', who: ['odette'], start: pinned('nm0'),
        set: () => [['narr', 'A booth at the back. A woman in her sixties with a crossword and a cold coffee.'], ['odette', 'You\'re the third officer this month. No. The first who sat down.'], ['@think', 'Three crashes on three streets. The same witness, always gone before the unit comes.']],
        opts: () => [['Lay out all three crashes and let her talk.', 'good', [['odette', '(she folds the crossword) A man pays me a hundred dollars to say what I saw. I didn\'t see anything.']], { f: 'talk', note: 'Odette Crane: paid a hundred dollars a statement to witness crashes she never saw.' }],
          ['Find out who tells her where the crashes will be.', 'good', [['odette', 'A man from a body shop. He calls the night before with a corner and a time.'], ['@think', 'The night before. They\'re staged.']], { f: 'shop', note: 'Odette Crane: a man from a body shop calls her the night before each crash with a corner and a time.' }],
          ['Arrest her now for filing false statements.', 'mixed', [['odette', '(she doesn\'t move) For what I wrote? Prove it was false.'], ['narr', 'You can\'t, not yet. She finishes her coffee and leaves a dollar.']], { trust: -1 }],
          ['Leave it there: nobody was hurt in any of them.', 'slip', [['narr', 'Three insurance claims and a witness for hire. You let it sit, and she goes back to her crossword.']], {}, { what: 'Left a paid witness to staged crashes unreported after she admitted it.', out: 'Counseled: suspected insurance fraud goes to the fraud unit.' }]],
        hq: { q: { good: 'Odette Crane says someone calls the night before. Where is the next crash?', mixed: 'Odette Crane walked out of the diner. Will she sign another statement?', slip: 'Odette Crane is still doing her crossword. Whose claim is next?' },
          up: 'A fourth crash report came in overnight with a familiar kind of witness on it.',
          a: (o) => ['Odette called the station: the shop wants her at a corner on Thursday. She gave the corner to the fraud unit too.', 'Odette gave up the shop\'s name: Gulfside Collision. The fraud unit has three of its estimates on file.', 'Odette signed a fourth statement the next morning, at a crash across town. The fraud unit wants to talk to you.', 'A fourth crash, the same body shop, and Odette Crane\'s name again. The fraud unit found it before you did.'][o.k || 0] } },
      { at: 'station', gap: 1, when: not, cue: 'The insurer\'s fraud unit is waiting with the crash files, inside', icon: '🗂', kick: 'A NAME IN YOUR NOTES · FOUR CLAIMS', who: ['mendes'],
        set: (S, r) => [['narr', 'The report room. Carla Mendes from the insurer\'s fraud unit has the three claim files, and a fourth from this week.'], ['mendes', 'Same body shop on all four estimates. Same witness on three. And now, you.']].concat(said(r, 'shop') ? [['@think', 'The night before, a corner and a time. They\'re planned.']] : said(r, 'talk') ? [['@think', 'A hundred dollars a statement. She\'d say so again, under oath.']] : [['@think', 'She walked out on me. The files didn\'t.']]),
        opts: () => [['Give Mendes your notes and the report numbers.', 'good', [['mendes', 'Your three radio log lines are a timeline. I couldn\'t get that from the claims.'], ['narr', 'The fraud unit and detectives take the shop the next week: four estimates, four staged crashes.']], { trust: 2 }],
          ['Bring Odette in as a witness against the shop.', 'good', [['mendes', 'A witness who admits it. That\'s the whole case.'], ['narr', 'Odette testifies for immunity. The shop owner and two drivers are charged.']], { trust: 2 }],
          ['Charge every driver in all four crashes today.', 'mixed', [['mendes', 'And tip the shop before we can show it\'s theirs?'], ['narr', 'Two drivers are charged. The shop changes its name.']], { trust: -1 }],
          ['Hand the files back to Mendes and stay out of it.', 'mixed', [['mendes', '(she packs the files) Fine. It\'ll take me a year without you.']], {}]],
        end: { good: 'The staged crashes stopped. Odette Crane sends the station a crossword every Christmas, with one answer filled in.', mixed: 'The crashes slowed, then moved. A new body shop sign went up on the old one\'s lot.' } }] },
  { id: 'nm1', d: null, kind: 'name', people: { pruitt: { name: 'Ms. Pruitt', icon: '🖥', role: 'records clerk', look: L('f', '#475569', '#1f2937', '#9ca3af', '#a0673d', { glasses: 1 }) }, ellis: { name: 'Ellis Ward', icon: '🎒', role: 'fourteen, a runaway', look: L('m', '#4b5563', '#1e3a8a', '#1a1a1a', '#5a3a26') } },
    gz: ['A Runaway Gets a Visit', 'A fourteen-year-old who ran from a youth home three times to look for his little sister was found by a cadet who ran the name from three old radio calls.'],
    beats: [
      { at: 'station', cue: 'The records terminal can run Ellis Ward, inside', icon: '🖥', kick: 'A NAME IN YOUR NOTES · ELLIS WARD', who: ['pruitt'], start: pinned('nm1'),
        set: () => [['narr', 'The records terminal. Ms. Pruitt types the name from your radio log.'], ['pruitt', 'Ellis Ward. Missing juvenile, runaway. Harbor Light Youth Home entered him six weeks ago.'], ['@think', 'Three stops, three units, and each one sent him on his way.']],
        opts: () => [['Call the youth home and find out why he runs.', 'good', [['narr', 'The caseworker picks up on the first ring. Ellis runs to find his little sister, placed with a different family.']], { f: 'home', note: 'Ellis Ward, 14, missing runaway from Harbor Light Youth Home: he runs to find his little sister.' }],
          ['Line up the three places in your notes and look.', 'good', [['@think', 'A curfew stop, a shoplift, a doorway. All three a block from the same bus line.']], { f: 'map', note: 'Ellis Ward: all three stops within a block of the same bus line.' }],
          ['Put him on the hot sheet and wait for a hit.', 'mixed', [['pruitt', 'He\'s been on it six weeks. Three hits. Nobody looked.']], {}],
          ['Leave it: each unit released him to an adult.', 'slip', [['pruitt', 'An adult came for him once. (she taps the screen) Did anybody ask who?']], {}, { what: 'Closed out a missing-juvenile hit without calling the custodian.', out: 'Counseled: a missing-person hit gets the custodian called.' }]],
        hq: { q: { good: 'Ellis Ward is out there with no bed tonight. Where does he go?', mixed: 'Ellis Ward is on the hot sheet again. Will anyone run it this time?', slip: 'Ms. Pruitt printed the entry and left it in your tray. Will you read it?' },
          up: 'Ms. Pruitt left a printout of Ellis Ward\'s entry in your tray.',
          a: (o) => ['The caseworker called back: Ellis\'s sister is with a family across town. He doesn\'t know where. He\'s been riding buses to look.', 'A bus driver knows him: a boy who rides the line end to end, and gets off where the diners leave crackers out.', 'Ellis Ward\'s name came up on the hot sheet again overnight. The unit sent him home.', 'Ms. Pruitt\'s printout is still in your tray. A diner called about a boy in the back booth.'][o.k || 0] } },
      { at: (d) => DINER[d], gap: 1, when: not, cue: 'A boy in the back booth, inside', icon: '🎒', kick: 'A NAME IN YOUR NOTES · THE BACK BOOTH', who: ['ellis'],
        set: (S, r) => [['narr', 'The back booth. A boy with a backpack, making a meal of free crackers and ketchup.'], ['ellis', '(he sees the uniform and freezes) I didn\'t take anything.']].concat(said(r, 'home') ? [['@think', 'His sister. That\'s who he\'s looking for.']] : said(r, 'map') ? [['@think', 'The bus line. He rides it, and gets off here.']] : [['@think', 'Fourteen. Same backpack the curfew stop described.']]),
        opts: () => [['Sit down, order him a real meal, and ask about her.', 'good', [['ellis', 'Kayla. She\'s eight. They moved her and nobody will tell me where.'], ['narr', 'You call his caseworker while he eats. She sets up a visit with Kayla for Saturday.']], { trust: 2 }],
          ['Call his caseworker in front of him, and say why.', 'good', [['ellis', '(he listens to every word) You told her I\'m not bad.'], ['narr', 'The caseworker comes for him herself, and promises the visit he has been running for.']], { trust: 2 }],
          ['Cuff him for his own safety and drive him back.', 'mixed', [['narr', 'He goes limp in the back seat and says nothing. He is gone from the home again two nights later.']], { trust: -1 }],
          ['Let him go on his way: being hungry isn\'t a crime.', 'slip', [['narr', 'He slips out the side door with the crackers. The entry stays open.']], {}, { what: 'Released a juvenile listed as a missing runaway without notifying the custodian.', out: 'Counseled: a missing-person hit gets the custodian called and the entry cleared.' }]],
        end: { good: 'Ellis Ward sees his sister every other Saturday now. His entry is cleared, and he hasn\'t run since.', mixed: 'Ellis Ward is back at Harbor Light. His name will come up again, somewhere.' } }] }];
export let LIVE = null; /* the running copy, for the tests */
export function installNames(H, J) {
  const S = H.S, R = () => { const r = (S.j14 = S.j14 || {}); r.nm = r.nm || {}; r.pin = r.pin || {}; return r; }, shiftNow = () => ((S.stat || {}).shifts || 0);
  const loc = typeof location !== 'undefined' ? location.search : '', on = !/[?&]mock\b/.test(loc) || /[?&]names\b/.test(loc);
  const idle = () => { try { return !!(H.idle && H.idle() && H.quiet && H.quiet()); } catch (e) { return false; } };
  const heard = (t) => (R().nm[t.id] || []).length;
  const dangling = () => THREADS.filter((t) => heard(t) >= 3 && R().pin[t.id] == null);
  // one name at a time: the next starts once the one before is pinned, or has waited ten shifts unpinned
  function live() { for (const t of THREADS) { const h = R().nm[t.id] || []; if (h.length < 3) return t; if (R().pin[t.id] == null && shiftNow() - h[2] < 10) return null; } return null; }
  let lastT = 0, pend = 0;
  // the middle mention comes from someone passing, when someone is close (a name heard on the street as well as the air)
  function streetSay(t, h, pl) { if (h.length !== 1 || !t.street) return null; const G = globalThis.__pc || {}, P = G.P, bk = (G.POLB && G.POLB()) || null; if (!P || !bk) return null;
    const p = (G.peds || []).find((e) => !e.busy && !e.bike && !e.dog && !e.kid && Math.hypot(e.x - P.x, e.y - P.y) < 5 && !bk.some((b) => b.e === e)); if (!p) return null; const tx = t.street.replace('{p}', pl[h.length % pl.length]); bk.push({ e: p, text: tx, t: 7, t0: 7 }); return tx; }
  function mention(t, W) { const h = (R().nm[t.id] = R().nm[t.id] || []), raw = t.log[h.length]; if (!raw || !H.radio) return false; const pl = PLACES[W.did] || PLACES[0], line = UNITS[W.did] + ' units, ' + raw.replace('{p}', pl[h.length % pl.length]);
    const st = streetSay(t, h, pl); if (!st) H.radio(H.disp ? H.disp().label : 'Dispatch', line); h.push(shiftNow()); lastT = Date.now(); if (H.note) { try { H.note(st ? 'Heard on the street: ' + st : 'Radio log: ' + line); } catch (e) {} } if (H.stat) H.stat('nameHeard'); if (H.saveS) H.saveS(); return true; }
  function tick() { if (!on) return; const W = H.W && H.W(); if (!W || W.did == null || W.inside || pend && Date.now() - pend < 90e3 || Date.now() - lastT < 90e3) return; if (shiftNow() < 2) return;
    const t = live(); if (!t) return; const h = R().nm[t.id] || []; if (h[h.length - 1] === shiftNow() || !idle()) return;
    pend = Date.now(); const go = () => { pend = 0; const W2 = H.W && H.W(); if (W2 && W2.did != null && !W2.inside && idle() && live() === t) mention(t, W2); }; if (H.beat) H.beat(go, { after: 6, key: 'j14n' }); else go(); }
  // pinning a name: the case opens where you are; the door says so
  function pin(id) { const t = THREADS.find((x) => x.id === id); if (!t || R().pin[id] != null || heard(t) < 3) return false; R().pin[id] = shiftNow(); const W = H.W && H.W();
    if (H.stat) H.stat('namePin'); if (H.award) H.award(10, 'a name in your notes'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS();
    const G = globalThis.__pc; try { if (G && G.closeModal) G.closeModal(); } catch (e) {} if (H.jot) H.jot('🧩 ' + t.pinT(W && W.did != null ? W.did : 0)); return true; }
  // the case file's one line (casefile.js calls this while it draws): a glow when your search finds a name that dangles
  let css = false; const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function html(res) { if (typeof document === 'undefined') return ''; if (!css) { css = true; const st = document.createElement('style'); st.textContent = '.cfDN{margin:0 0 10px;padding:9px 11px;border-radius:10px;border:1px solid rgba(253,230,138,.55);background:rgba(253,230,138,.08);box-shadow:0 0 14px rgba(253,230,138,.22);display:grid;gap:4px}.cfDN b{color:#fde68a}.cfDN span{font-size:.8rem;opacity:.85}.cfDN button{justify-self:start;background:#fde68a;color:#2a2418;border:0;border-radius:8px;padding:5px 12px;font-weight:600}.cfDNh{margin:0 0 10px;font-size:.78rem;opacity:.7;font-style:italic}.cfGlow{background:rgba(234,179,8,.28);box-shadow:0 0 6px rgba(234,179,8,.5);border-radius:3px}'; document.head.appendChild(st); }
    const D = dangling(), words = (res && res.words) || [], hit = D.find((t) => t.words.some((w) => words.includes(w)));
    if (hit) { setTimeout(() => glow(hit), 0); const n = res.n || 0; return '<div class="cfDN" data-dnbox="' + hit.id + '"><b>✦ ' + esc(hit.name) + '</b><span>In ' + n + ' of your entries, and nothing in your file says who ' + hit.who + ' is.</span><button type="button" data-dn="' + hit.id + '">Pin the name</button></div>'; }
    if (D.length && !words.length) return '<p class="cfDNh">✦ A name keeps turning up in your notes, three times now. Nothing says who it is.</p>';
    return ''; }
  function glow(t) { document.querySelectorAll('#modal .cfHit p').forEach((p) => { if (p.querySelector('.cfGlow')) return; const re = new RegExp('(' + t.name + ')', 'g'); if (re.test(p.textContent)) p.innerHTML = p.innerHTML.replace(new RegExp('(?![^<]*>)(' + t.name.split(' ').map((w) => '(?:<mark>)?' + w + '(?:</mark>)?').join(' ') + ')', 'g'), '<span class="cfGlow">$1</span>'); }); }
  if (typeof document !== 'undefined') { globalThis.__pcDN = html; document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest && ev.target.closest('[data-dn]'); if (b) { ev.preventDefault(); pin(b.dataset.dn); } }); }
  return (LIVE = { tick, mention: (t) => mention(t, H.W && H.W()), pin, html, dangling, live, state: R, THREADS });
}
