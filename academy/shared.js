// Shared, even alone (MMO recs 64, 72, 80, 82, 120, 123, 125, 126, 130): the parts of a shared city that work
// whether or not anyone else is online.
//  - Classmate chatter: when nobody else is in your district, Pike, Navarro, Mbeki and Tremblay work their own calls on
//    the radio, so the city never sounds empty (80, 130).
//  - Notes at the scene: after a call you can leave one short note from a fixed list ("Dog in the yard"). The next
//    cadet sent to that address sees it. Offline, classmates have left a few of their own (64, 82).
//  - Backup streaks: answering backup requests in time builds a streak shown on your ID card (120).
//  - The class: everyone who starts the same week is a cohort; at roll call on Mondays, the Officer of the Week is read
//    out from the weekly board, and every graduate's callsign goes on the graduation wall in the HQ lobby (72, 123,
//    125, 126).
// Loop: take a call -> the city remembers (notes) -> career grows (streaks, the wall). Reads presence, the weekly
// board and the call; feeds the radio, the call card and the ID card. Cheap: one read per address per call, one
// board read a week, chatter on a slow timer.
const NOTES = ['Dog in the yard', 'Caller is hard of hearing', 'Watch the back door', 'Kids in the home', 'Caller is friendly', 'Gate code on the mailbox', 'Weapons in the home', 'Language barrier: Spanish', 'Night-shift worker, sleeps days', 'Second call at this address this week', 'Elderly resident, moves slowly', 'Nothing unusual'];
const CLASS = ['Pike', 'Navarro', 'Mbeki', 'Tremblay'];
const CHATTER = [
  ['Navarro', 'Navarro, on scene at the laundromat. Dryer fire. Mostly a smell. Fire\'s here.'], ['Pike', 'Pike, out with a vehicle on Elm. Sleeping driver. ...He\'s fine. He\'s just very asleep.'],
  ['Mbeki', 'Mbeki, back in service. Lost kid at the market, found him at the candy stand. Shocking.'], ['Tremblay', 'Tremblay, en route to the church. Somebody\'s organ alarm again.'],
  ['Pike', 'Pike, can somebody bring me a coffee to the overpass. That\'s not a real request. It\'s a cry for help.'], ['Navarro', 'Navarro, clear the traffic stop. Warning issued. He thanked me twice.'],
  ['Mbeki', 'Mbeki, ten-four, holding the scene until the tow arrives.'], ['Tremblay', 'Tremblay, I\'ll take the noise complaint on Bayou. Somebody has to.'],
  ['Navarro', 'Navarro, out at the school crossing. Ms. Johnson says hi to everybody.'], ['Pike', 'Pike, back in service. That goose was not "unattended property."']];
const ECHO = [['1-Bravo-7', 2], ['2-Charlie-3', 0], ['3-Delta-11', 4], ['1-Alpha-26', 5], ['4-Echo-9', 6]];
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const weekOf = (d) => { const j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + 'w' + String(Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7)).padStart(2, '0'); };
export function installShared(H) {
  const S = H.S; let chatT = 90 + Math.random() * 90;
  // classmate chatter: only when you're the only cadet in the district, and never over a scene
  function tick(dt) { if ((chatT -= dt) > 0) return; chatT = 120 + Math.random() * 150; if (H.othersHere() > 0 || !H.free()) return; const own = Math.random() < .5 && H.line ? H.line('unit') : null; /* half the time a line that notices the weather or a street you worked (lines.js) */ const [w, l] = own && own.indexOf('|') > 0 ? own.split('|') : CHATTER[Math.floor(Math.random() * CHATTER.length)]; H.radio(w, l); }
  // notes at the scene
  const nkey = (c) => H.did() + '_' + slug(c.where);
  async function noteFor(c) { if (!c || !c.where) return null; const n = H.net(); let v = null; if (n) { try { v = await n.gget('mmo/nt/' + nkey(c)); } catch (e) {} }
    if (!v) { const h = [...nkey(c)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); if (h % 7 === 0) { const e = ECHO[h % ECHO.length]; v = { c: e[0], n: e[1], t: Date.now() - 864e5 * (1 + (h % 5)) }; } } /* offline, a classmate was here before you */
    if (!v || v.c === S.cs || !(v.n >= 0 && v.n < NOTES.length)) return null; return v; }
  // premise hazard flags (mechanics item 43): running the address on the way shows the note on the CAD card, and a flag
  // you knew about before you got there is a safety habit that pays on arrival
  async function flag(c) { const v = await noteFor(c); if (!v || c.flagN) return; c.flagN = NOTES[v.n]; c.flagBy = v.c; const el = document.querySelector('.ccPremR .ccPrem'); if (el && el.textContent.indexOf('flag:') < 0) el.insertAdjacentHTML('beforeend', '<span style="display:block;flex-basis:100%;width:100%"><b style="color:var(--gold,#f5b800)">Hazard flag:</b> ' + H.esc(c.flagN) + '</span>'); }
  async function arrive(c) { if (c.flagN && c.premRan) { if (!c.flagPaid) { c.flagPaid = 1; H.stat('flagUsed'); if (H.award) H.award(5, 'knew the hazard flag'); } return; } const v = await noteFor(c); if (!v) return; const days = Math.max(0, Math.round((Date.now() - v.t) / 864e5)); H.toast('\u{1f4dd} Note on this address from ' + v.c + (days ? ', ' + days + ' day' + (days > 1 ? 's' : '') + ' ago' : '') + ': "' + NOTES[v.n] + '."'); if (H.ack) setTimeout(() => H.ack('Note was helpful', () => { const n = H.net(); if (n) { try { n.gset('mmo/ntr/' + nkey(c) + '/' + S.cs, 1); } catch (e) {} } H.stat('ratedNote'); }), 1800); } /* rate a note helpful (interaction rec 8) */
  // the note card waits its turn (polish26, first-hour playtest: it landed under the walk narration, a level banner and
  // the order stamp in one frame): not on a cadet's first call, and only once no conversation, card or scene is up and
  // fewer than two prompts are on screen; it gives up after 20 s (the moment has passed)
  function offer(c, tries) { if (!c || !c.where || c.pursuit || self.__pcFT || (S.calls || 0) < 2) return; tries = tries || 0;
    { const pc = window.__pc, busy = document.querySelector('#dlg:not([hidden]), .brief, #modal:not([hidden]), #banner:not([hidden]), .promo') || (pc && pc.PACE && pc.PACE.full && pc.PACE.full()); if (busy) { if (tries < 20) setTimeout(() => offer(c, tries + 1), 1000); return; } }
    const box = document.createElement('div'); box.className = 'ntCard'; const picks = [11, ...[0, 1, 2, 3, 4, 6, 8, 10].sort(() => Math.random() - .5).slice(0, 3)];
    box.innerHTML = '<b>Leave a note for the next unit?</b>' + picks.map((i) => '<button type="button" data-n="' + i + '">' + H.esc(NOTES[i]) + '</button>').join('') + '<button type="button" data-n="-1" class="ntNo">No note</button>';
    document.body.appendChild(box); const kill = () => { box.remove(); }; setTimeout(kill, 12000);
    box.querySelectorAll('button').forEach((b) => b.onclick = () => { const i = +b.dataset.n; kill(); if (i < 0) return; const n = H.net(); if (n) { try { n.gset('mmo/nt/' + nkey(c), { c: S.cs, n: i, t: n.TS }); } catch (e) {} } H.toast('\u{1f4dd} Note left at ' + c.where + '.'); H.stat('notes'); S.myNotes = (S.myNotes || []).concat([{ w: c.where, x: c.x, y: c.y, d: H.did(), n: i, sh: H.shiftNo ? H.shiftNo() : 0, r: 0 }]).slice(-12); H.saveS(); }); }
  // your notes get read (interaction rec 8, Elden Ring's messages, Kind Words): a shift or more later, the next cadet at
  // that address may mark yours helpful; it pays a little, counts on the squad's trophy shelf and shows on the full map
  function rated() { const sh = H.shiftNo ? H.shiftNo() : 0, L0 = (S.myNotes || []).filter((m) => !m.r && sh - m.sh >= 1); if (!L0.length) return; const m = L0[0]; m.r = 1; if (Math.random() < .55) { const who = ['Pike', 'Navarro', 'Mbeki', 'Tremblay'][(m.w || '').length % 4]; m.by = who; H.saveS(); if (H.radio) H.radio(who, '(over the radio) ' + S.cs + ', your note at ' + m.w + ' helped. ' + (NOTES[m.n] === 'Dog in the yard' ? 'The dog was right there. Thanks.' : NOTES[m.n] === 'Weapons in the home' ? 'We went in careful because of it. Thanks.' : 'Saved us a minute. Thanks.')); else H.toast('\u{1f4dd} ' + who + ' marked your note at ' + m.w + ' helpful.'); /* thanks on the air, officer to officer */ H.stat('notesHelpful'); if (H.award) H.award(10, 'a helpful note'); } else H.saveS(); }
  // backup streaks
  function backupAnswered(onTime) { S.bkStreak = onTime ? (S.bkStreak || 0) + 1 : 0; S.bkBest = Math.max(S.bkBest || 0, S.bkStreak); H.saveS(); if (onTime && S.bkStreak >= 3 && S.bkStreak % 3 === 0) H.banner('\u{1f91d}', 'Backup streak: ' + S.bkStreak, 'You keep showing up. People notice.'); }
  // the class: cohort, officer of the week, graduation wall
  function cohort() { if (!S.cohort) { S.cohort = weekOf(new Date()); H.saveS(); } return 'Class ' + S.cohort.replace(/^(\d{4})w(\d+)$/, (m, y, w) => y.slice(2) + '-' + w); }
  async function officerOfWeek() { const d = new Date(), wk = weekOf(new Date(Date.now() - 7 * 864e5)); if (d.getDay() !== 1 || S.oowAt === wk) return; S.oowAt = wk; H.saveS(); const n = H.net(); let top = null;
    if (n) { try { const v = await n.gget('mmo/lb/' + wk); if (v) top = Object.values(v).filter((x) => x && x.c).sort((a, b) => (b.rp || 0) - (a.rp || 0))[0]; } catch (e) {} }
    const name = top ? top.c : CLASS[(d.getDate() + d.getMonth()) % CLASS.length]; setTimeout(() => H.radio('Sgt. Castillo', 'Officer of the Week: ' + name + '. ' + (name === S.cs ? 'Don\'t make it weird.' : 'Clap for them. Quietly.')), 9000); }
  async function gradWall() { const n = H.net(), mine = S.graduated ? [{ c: S.cs, k: cohort() }] : []; let all = []; if (n) { try { const v = await n.gget('mmo/gw/' + (S.cohort || weekOf(new Date()))); all = Object.values(v || {}); } catch (e) {} } return all.concat(mine).filter((x, i, a) => x && x.c && a.findIndex((y) => y.c === x.c) === i).slice(0, 60); }
  function graduated() { const n = H.net(); cohort(); if (n) { try { n.gset('mmo/gw/' + S.cohort + '/' + n.uid, { c: S.cs, t: n.TS }); } catch (e) {} } }
  return { flag, rated, tick, arrive, offer, backupAnswered, cohort, officerOfWeek, gradWall, graduated, NOTES };
}
