// The stop console (interaction recs 1 and 45: Papers, Please's desk, Watch Dogs' profiler, Police Simulator's MDT).
// At a traffic stop the driver hands over license, registration and insurance; they sit side by side on the desk with
// the MDT beside them. Run the tag and run the license to get the returns, compare names, dates and the plate, then
// either stamp VERIFIED (a heavy thunk) or flag the one thing that doesn't match. The documents and returns come from
// the stop's own variant, so the catch is always real: a suspended license only shows on the run, an expired
// registration only on the card's date, and a clean stop is clean.
// Loop: take a call -> choose how to handle it. Reads the traffic stop's variant and today's date; feeds the stop's
// procedure score (and so the debrief and report). Cheap: one overlay built when the stop gets there, gone after.
import { answer } from './answer.js';
const THANKS = ['Thank you, officer. That was quick.', 'Appreciate it. You have a safe one.', 'Thanks. Have a good rest of your shift.', 'Okay. Thank you for being nice about it.'];
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '/' + d.getFullYear();
const shift = (days) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d; };
// what each variant's paperwork and returns say, and what (if anything) doesn't add up
const DOCS = {
  clean: { car: '2019 Toyota Camry, gray', dob: '04/11/1988', lic: 'B215-440-88-411-0', reg: 300, ins: 140, ret: { tag: 'VALID · 2019 TOYOTA CAMRY GRY · NO WANTS', lic: 'VALID · CLASS E · NO WANTS' }, bad: null },
  suspended: { car: '2011 Ford F-150, white', dob: '09/02/1979', lic: 'D400-122-79-302-0', reg: 210, ins: 90, ret: { tag: 'VALID · 2011 FORD F150 WHI · NO WANTS', lic: 'SUSPENDED · UNPAID FINES · NO WANTS' }, bad: 'lic' },
  dui: { car: '2015 Honda Fit, blue', dob: '12/30/1996', lic: 'A520-777-96-930-0', reg: 160, ins: 200, ret: { tag: 'VALID · 2015 HONDA FIT BLU · NO WANTS', lic: 'VALID · CLASS E · NO WANTS' }, bad: null },
  nervous: { car: '2017 Honda Odyssey, silver', dob: '06/19/1991', lic: 'R200-319-91-619-0', reg: -48, ins: 120, ret: { tag: 'EXPIRED REGISTRATION · 2017 HONDA ODYSSEY SIL · NO WANTS', lic: 'VALID · CLASS E · NO WANTS' }, bad: 'reg' } };
const FLAGS = [['lic', 'License status'], ['reg', 'Registration date'], ['name', 'Names don\'t match'], ['plate', 'Plate doesn\'t match']];
export function installStopConsole(H) {
  function open(v, vid, done) { const d = DOCS[vid] || DOCS.clean, tag = String(v.tag || '').replace(/^Florida tag\s*/i, ''), poi = H.poi ? H.poi() : null, who = (poi && poi.name) || v.who || 'Driver'; /* PLANSYS 99: now and then the driver is a person of interest from a tale you're working */
    const card = (cls, title, rows) => '<div class="scDoc ' + cls + '"><small>' + title + '</small>' + rows.map(([k, val]) => '<p><span>' + k + '</span><b>' + val + '</b></p>').join('') + '</div>';
    const el = document.createElement('div'); el.className = 'stopC'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Traffic stop documents');
    el.innerHTML = '<div class="scBox"><div class="scHead"><small>TRAFFIC STOP · DOCUMENTS</small><b>' + H.esc(who) + '</b><p>Run the tag and the license, compare everything, then stamp it or flag what doesn\'t match.</p></div>' +
      '<div class="scDesk">' + card('lic', 'FLORIDA DRIVER LICENSE', [['Name', H.esc(who.toUpperCase())], ['DOB', d.dob], ['No.', d.lic], ['Expires', fmt(shift(900))]]) +
      card('reg', 'VEHICLE REGISTRATION', [['Owner', H.esc(who.toUpperCase())], ['Plate', H.esc(tag)], ['Vehicle', H.esc(d.car)], ['Expires', fmt(shift(d.reg))]]) +
      card('ins', 'PROOF OF INSURANCE', [['Insured', H.esc(who.toUpperCase())], ['Vehicle', H.esc(d.car)], ['Expires', fmt(shift(d.ins))]]) + '</div>' +
      '<div class="scMdt"><div class="scRow"><button type="button" data-run="tag">Run tag ' + H.esc(tag) + '</button><output data-o="tag">-</output></div><div class="scRow"><button type="button" data-run="lic">Run license</button><output data-o="lic">-</output></div></div>' +
      '<div class="scAct"><button type="button" class="scVer" data-v="ok">Stamp VERIFIED</button><div class="scFlags"><small>Or flag:</small>' + FLAGS.map(([k, t]) => '<button type="button" data-v="' + k + '">' + t + '</button>').join('') + '</div></div><em class="scToday">Today: ' + fmt(shift(0)) + '</em><div class="scMark" hidden></div></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); const ran = {};
    el.querySelectorAll('[data-run]').forEach((b) => { b.onclick = () => { const k = b.dataset.run, o = el.querySelector('[data-o="' + k + '"]'); if (ran[k]) return; ran[k] = 1; b.disabled = true; o.textContent = 'QUERYING...'; H.beep(1200, .03, 'square', .02); setTimeout(() => { o.textContent = d.ret[k]; o.classList.toggle('bad', /SUSPENDED|EXPIRED/.test(d.ret[k])); H.beep(880, .05, 'triangle', .03); H.beep(1320, .06, 'triangle', .03, .07); if (k === 'lic' && poi && !el.querySelector('.scPoi')) { const pn = document.createElement('div'); pn.className = 'scPoi'; pn.innerHTML = '<b>CASE BOARD MATCH</b><span>Named in an open case: ' + H.esc(poi.tale) + '. Not wanted. No grounds to hold on this alone.</span><button type="button">Note it for the case</button>'; o.parentNode.after(pn); H.buzz('tap'); H.beep(660, .06, 'square', .02, .15); pn.querySelector('button').onclick = (e) => { e.stopPropagation(); if (pn.dataset.done) return; pn.dataset.done = 1; pn.querySelector('button').textContent = 'Noted in your case file'; pn.querySelector('button').disabled = true; if (H.poiNote) H.poiNote(poi); H.beep(784, .06, 'triangle', .03); }; } }, 650); }; });
    let over = false; const key = (e) => { if (e.key !== 'Escape' || over) return; e.preventDefault(); e.stopPropagation(); over = true; removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done({ pts: 0, right: false, ran: false, bad: d.bad, left: true }); }; addEventListener('keydown', key, true); /* you can always walk away */
    el.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { if (over) return; over = true; removeEventListener('keydown', key, true); const pick = b.dataset.v, right = pick === 'ok' ? !d.bad : pick === d.bad, both = ran.tag && ran.lic, pts = right ? (both ? 2 : 1) : 0;
      const m = el.querySelector('.scMark'); m.hidden = false; m.textContent = pick === 'ok' ? 'VERIFIED' : 'FLAGGED'; m.className = 'scMark ' + (pick === 'ok' ? 'ok' : 'flag'); void m.offsetWidth; m.classList.add('in');
      H.beep(70, .22, 'sine', .14); H.beep(140, .08, 'square', .05, .02); H.buzz(right ? 'ok' : 'bad'); H.hitPause(90); /* the thunk */
      const why = right ? (pick === 'ok' ? (both ? 'Everything matches, and you ran both. Clean.' : 'It was clean, but run the tag and the license every time. The paper can\'t tell you a license is suspended.') : (both ? 'Good catch.' : 'Good catch. Run both every time, though.')) : d.bad === 'lic' ? 'The card looked fine. The run said SUSPENDED. That\'s why you run every license.' : d.bad === 'reg' ? 'Check the dates: the registration expired ' + Math.abs(d.reg) + ' days ago.' : 'Nothing was wrong on this one. Flag only what you can point to.';
      const n = document.createElement('p'); n.className = 'scWhy ' + (right ? 'ok' : 'no'); n.textContent = why; el.querySelector('.scBox').appendChild(n);
      // a clean stop ends friendly (mechanics item 34): everything checked and nothing wrong, so a green check sweeps the
      // desk, the driver thanks you by the papers you hand back, and the block remembers a stop that was fair and quick
      const clean = pick === 'ok' && right && both; if (clean) { const sw = document.createElement('i'); sw.className = 'scSweep'; sw.setAttribute('aria-hidden', 'true'); el.querySelector('.scBox').appendChild(sw); const ty = document.createElement('p'); ty.className = 'scThanks'; ty.textContent = (who === 'Driver' ? 'The driver' : who) + ': "' + THANKS[Math.floor(Math.random() * THANKS.length)] + '"'; el.querySelector('.scBox').appendChild(ty); setTimeout(() => { answer('small', sw); try { const pc = globalThis.__pc; if (pc && pc.blockTrust) pc.blockTrust(1); const S = pc && pc.S; if (S) { S.cleanStop = Date.now(); S.stat = S.stat || {}; S.stat.cleanStop = (S.stat.cleanStop || 0) + 1; } } catch (e) {} }, 380); }
      setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 250); done({ pts, right, ran: both, bad: d.bad, clean }); }, clean ? 2300 : right ? 1500 : 2600); }; }); }
  return { open, DOCS };
}
