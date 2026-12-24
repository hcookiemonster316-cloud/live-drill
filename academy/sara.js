// Item 171, the problem-solving project (SARA: scan, analyze, respond, assess). A goal that runs over three shifts on one
// district's front. Scan: read the beat's call log and name the problem that keeps coming back (the same kind of call at
// the same place). Analyze, next shift: what the reports have in common, and which thing at the spot explains it.
// Respond, in the same sitting: pick what to do about it. Assess, two shifts later: the before-and-after count. A
// response that removes the cause makes those calls stop for real (dispatch stops sending them there, MB.quiet in
// mechb.js), pushes the front back two steps, raises block trust, goes on your ID card and in the Gazette, and marks the
// spot on the map. Sitting on the spot in your car works while you sit there; the calls come back.
// Loop: drive the city -> take a call -> the city remembers. Reads the front (fronts.js: its feeds), the district's
// named places and the shift count; feeds the call mix (patrolcalls.js), the front clock, block trust, the case file,
// RP, the ID card, the Gazette (lives.js) and the map. Opened from the case file's front board (one button, only after
// your first prevention survey). Loaded only when you open it; nothing runs per frame.
// Each sitting is one choice at most twice, never a quiz: options are the same shape and length.
import { MB, css } from './mechb.js';
export const LABEL = { shoplift: 'Shoplifting', suspect: 'Suspicious person', alarm: 'Burglar alarm', abandoned: 'Abandoned car', hitrun: 'Hit and run', trespass: 'Trespassing',
  neighbors: 'Neighbor dispute', vandal: 'Vandalism', prowler: 'Prowler', fraud: 'Fraud report', domestic: 'Family dispute' };
// per district (the front's first feed): when the reports happen, what they share, the three things at the spot (the
// first explains the pattern), and three responses (the first removes that cause; the last only sits on it)
export const CASES = [
  { fam: 'shoplift', kinds: ['shop', 'gas', 'mall', 'books', 'pawn', 'pizza'], hours: [18, 19], read: 'All four came in the hour after six, when the day shift goes home.',
    find: ['After six, one clerk covers the whole floor alone', 'The razors and baby formula sit in an open aisle', 'A bus stop sits right outside the front door'],
    resp: ['Get the manager to overlap two clerks past six', 'Ask the store to lock the razors in a case', 'Park your car out front at six for a week'],
    fixed: 'a second clerk on the floor after six' },
  { fam: 'abandoned', kinds: ['garage', 'autoshop', 'carwash', 'park', 'plaza'], hours: [1, 3], read: 'All four were dropped overnight in the far row, out of sight of the street.',
    find: ['A fence and parked trucks hide the far row', 'The lot charges nothing and has no time limit', 'A scrap yard two blocks over pays in cash'],
    resp: ['Get the owner to open the fence line to the street', 'Ask the owner to post a two-hour parking limit', 'Sit on the lot in your car for two nights'],
    fixed: 'the far row opened up to the street' },
  { fam: 'trespass', kinds: ['park', 'school', 'plaza', 'church'], hours: [22, 23], read: 'All four were after closing, through the same gap in the back fence.',
    find: ['A stretch of the back fence is cut wide open', 'The back path goes dark once the lights shut', 'Kids from the school use it as a shortcut home'],
    resp: ['Get the fence mended and the gap checked weekly', 'Ask the city to put lights along the path', 'Walk the grounds yourself at closing for a week'],
    fixed: 'the cut in the back fence mended' },
  { fam: 'alarm', kinds: ['autoshop', 'garage', 'shop', 'office', 'books'], hours: [2, 4], read: 'All four tripped at the back loading door, and it was standing open each time.',
    find: ['The loading door\'s latch is bent and won\'t catch', 'Copper wire is stacked in plain view of the road', 'The alarm company takes twenty minutes to call'],
    resp: ['Get the owner to fix the latch and add a drop bar', 'Ask them to move the copper inside a locked cage', 'Swing by the lot twice a night for a week'],
    fixed: 'a new latch and a drop bar on the loading door' },
  { fam: 'fraud', kinds: ['apartments', 'tower'], hours: [13, 15], read: 'All four callers dialed the same number, off the same flyer, the same week.',
    find: ['A flyer with a fake bank number hangs in the lobby', 'Many residents here live alone and keep cash home', 'The mail room door downstairs has no working lock'],
    resp: ['Take the flyers down and warn residents at a meeting', 'Ask the bank to call older customers about scams', 'Stand in the lobby every afternoon for a week'],
    fixed: 'the fake flyers down and a warning on the board' }];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rnd = (a) => a[(Math.random() * a.length) | 0];
const shuf = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const two = (n) => String(n).padStart(2, '0');
// the scan: eight log lines; four are the problem (one kind, one place, one hour band), the rest look like it on purpose
export function scanLog(cs, places, other) { const [P, P2, P3] = places, [K2, K3] = other, lab = LABEL[cs.fam], h = (a) => two(a[0] + ((Math.random() * (a[1] - a[0] + 1)) | 0)) + ':' + two((Math.random() * 60) | 0);
  const rows = [[lab, P, h(cs.hours)], [lab, P, h(cs.hours)], [lab, P, h(cs.hours)], [lab, P, h(cs.hours)], [lab, P2, h([9, 16])], [LABEL[K2] || K2, P, h([10, 17])], [LABEL[K2] || K2, P, h([20, 23])], [LABEL[K3] || K3, P3, h([0, 23])]];
  const days = shuf([...Array(14).keys()]).slice(0, 8).sort((x, y) => x - y); return shuf(rows).map((r, i) => ({ day: DAYS[days[i] % 7], t: r[2], kind: r[0], at: r[1] })); } /* oldest first, like a real log */
export const scanOpts = (cs, places, other) => [[LABEL[cs.fam] + ' at ' + places[0], 1], [LABEL[cs.fam] + ' at ' + places[1], 0], [(LABEL[other[0]] || other[0]) + ' at ' + places[0], 0]];
function sheet(H, kick, title, body) { css(); const el = document.createElement('div'); el.className = 'gunG saG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Problem-solving project');
  el.innerHTML = '<div class="ggBox"><small>' + H.esc(kick) + '</small><h3>' + H.esc(title) + '</h3>' + body + '<div class="ggOut"></div><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 220); }; el.querySelector('.ggLeave').onclick = close; return { el, close, q: (x) => el.querySelector(x) }; }
const STY = '.saG .saLog{font:12px/1.5 ui-monospace,Menlo,monospace;background:#13244a;border-radius:10px;padding:8px 10px;margin:0 0 8px;color:#dbe3f3;display:grid;grid-template-columns:auto auto 1fr;gap:0 10px}.saG .saLog i{font-style:normal;color:#a5b0c7}' +
  '.saG .saBars{display:grid;grid-template-columns:5.5em 1fr 2em;gap:6px 8px;align-items:center;margin:6px 0 8px;font-size:.85rem}.saG .saBars span{height:14px;border-radius:4px;background:#fb923c;transform-origin:left;animation:saGrow .6s ease-out both}.saG .saBars span.af{background:#22c55e;animation-delay:.35s}' +
  '.saG blockquote{margin:6px 0;padding:6px 10px;border-left:3px solid #f5b800;color:#eef2fa;font-size:.88rem}@keyframes saGrow{from{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.saG .saBars span{animation:none}}';
let STYD = false; const sty = () => { if (STYD) return; STYD = true; const s = document.createElement('style'); s.textContent = STY; document.head.appendChild(s); };
const shiftNo = () => { const pc = window.__pc; return pc && pc.MEM ? pc.MEM.shiftNo : 0; };
// what the project needs next, for the front board's button: null when it has to wait for another shift
export function stageOf(S, d) { const P = S.sara; if (!P || P.d !== d || P.done) return 'scan'; const sh = shiftNo(); if (P.stage === 'analyze') return sh > P.sh ? 'analyze' : null; if (P.stage === 'assess') return sh >= P.sh + 2 ? 'assess' : null; return null; }
// one choice: buttons of the same shape, one tap answers, the reply shows under them
function choose(H, s, opts, then) { const box = s.q('.ggOpts'); box.innerHTML = opts.map((o, i) => '<button type="button" data-o="' + i + '">' + H.esc(o[0]) + '</button>').join('');
  box.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const o = opts[+b.dataset.o]; box.querySelectorAll('button').forEach((x) => { x.disabled = true; }); b.style.borderColor = '#f5b800'; b.style.background = '#2a3a66'; H.PREM.buzz('confirm'); H.beep(o[1] ? 660 : 440, .06, 'triangle', .03); then(o, b); }); }
export function openSara(H, d) { sty(); const S = H.S, pc = window.__pc, cs = CASES[d] || CASES[0], st = stageOf(S, d); if (!st) return;
  const dn = pc.W && pc.W.D ? pc.W.D.name : 'your beat', kick = 'PROBLEM-SOLVING PROJECT · ' + dn.toUpperCase();
  if (st === 'scan') { const lots = (pc.W ? pc.W.lots : []).filter((l) => l.name && l.door && l.kind !== 'houses'), fit = shuf(lots.filter((l) => cs.kinds.indexOf(l.kind) >= 0).map((l) => l.name)), names = [...new Set(fit.concat(shuf(lots.map((l) => l.name))))]; if (names.length < 3) return; /* the problem's spot is a place of its kind: shoplifting at a store, never on a street of houses */
    const places = names.slice(0, 3), F = (pc.UC && pc.UC.FR && pc.UC.FR.FRONTS[d]) || { feeds: [cs.fam, 'suspect', 'vandal'] }, other = F.feeds.filter((f) => f !== cs.fam).concat(['vandal', 'suspect']).slice(0, 2);
    const log = scanLog(cs, places, other), s = sheet(H, kick + ' · SCAN', 'What keeps coming back?', '<p>The last two weeks of calls on your beat. Find the one problem that repeats: same kind of call, same place.</p><div class="saLog">' +
      log.map((r) => '<i>' + r.day + ' ' + r.t + '</i><b>' + H.esc(r.kind) + '</b><span>' + H.esc(r.at) + '</span>').join('') + '</div><div class="ggOpts"></div>');
    choose(H, s, shuf(scanOpts(cs, places, other)), (o) => { if (!o[1]) { s.q('.ggOut').textContent = 'Count them again: which kind of call shows up at one place, four times?'; setTimeout(() => s.q('.ggOpts').querySelectorAll('button').forEach((x) => { x.disabled = false; x.style.borderColor = ''; x.style.background = ''; }), 900); return; }
      S.sara = { d, fam: cs.fam, at: places[0], stage: 'analyze', sh: shiftNo(), base: 4, won: (S.sara && S.sara.won) || [] }; H.saveS(); H.stat('saraScan');
      H.CASE.note('Problem-solving project: ' + LABEL[cs.fam].toLowerCase() + ' at ' + places[0] + ', four calls in two weeks. Look for the cause next shift.');
      s.q('.ggOut').innerHTML = '<span class="ggStamp">SCANNED · ' + H.esc(o[0].toUpperCase()) + '</span>'; s.q('.ggLeave').textContent = 'Back to patrol'; s.q('.ggLeave').onclick = () => { s.close(); H.award(10, 'community: a problem named'); }; });
    return; }
  const P = S.sara;
  if (st === 'analyze') { let found = -1; const s = sheet(H, kick + ' · ANALYZE', LABEL[P.fam] + ' at ' + P.at, '<p>What the four reports share:</p><blockquote>' + H.esc(cs.read) + '</blockquote><p>What you find at ' + H.esc(P.at) + '. Which one explains it?</p><div class="ggOpts"></div>');
    const step2 = () => { s.q('small').textContent = kick + ' · RESPOND'; s.q('p').textContent = 'What will you do about it?'; s.q('blockquote').remove(); s.q('p:nth-of-type(2)') && s.q('p:nth-of-type(2)').remove(); s.q('.ggOut').textContent = '';
      choose(H, s, shuf(cs.resp.map((r, i) => [r, i]).map((x) => [x[0], x[1] === 0, x[1]])), (o) => { P.resp = o[2]; P.cause = found; P.stage = 'assess'; P.sh = shiftNo(); H.saveS(); H.stat('saraPlan');
        H.CASE.note('Problem-solving project, the response: ' + o[0].toLowerCase() + '. The numbers come back in two shifts.');
        s.q('.ggOut').innerHTML = '<span class="ggStamp">PLAN SET · CHECK IN TWO SHIFTS</span>'; s.q('.ggLeave').textContent = 'Back to patrol'; s.q('.ggLeave').onclick = () => { s.close(); if (found === 0) H.award(10, 'community: found the cause'); }; }); };
    choose(H, s, shuf(cs.find.map((f, i) => [f, i === 0, i])), (o) => { found = o[2]; s.q('.ggOut').textContent = o[1] ? 'That fits all four.' : 'True, but it doesn\'t explain the pattern in the reports. Keep it in mind.'; setTimeout(step2, 1300); });
    return; }
  // assess: the count since, and what it gets you
  const ok = P.resp === 0, after = ok ? (P.cause === 0 ? 0 : 1) : P.resp === 2 ? 3 : 2, s = sheet(H, kick + ' · ASSESS', 'Did it work?', '<p>' + H.esc(LABEL[P.fam] + ' at ' + P.at) + ', two weeks before and since.</p><div class="saBars"><b>Before</b><span style="width:' + (P.base * 22) + '%"></span><em>' + P.base + '</em><b>Since</b><span class="af" style="width:' + Math.max(2, after * 22) + '%"></span><em>' + after + '</em></div><blockquote></blockquote>');
  P.done = 1; P.ok = ok; P.after = after; P.shDone = shiftNo(); const bq = s.q('blockquote'); s.q('.ggLeave').textContent = 'Back to patrol';
  if (ok) { P.won = (P.won || []).concat([{ d, fam: P.fam, at: P.at, fix: cs.fixed, sh: shiftNo() }]).slice(-10); H.saveS(); H.stat('saraWon');
    bq.textContent = rnd(['Castillo: "Calls drop when the cause goes. That\'s the whole trick."', 'Castillo: "Nobody got arrested and the calls stopped. Write that down."', 'Castillo: "You fixed the place, not the night. Good."']);
    s.q('.ggOut').innerHTML = '<span class="ggStamp">PROBLEM SOLVED · ' + H.esc(P.at.toUpperCase()) + '</span>'; H.CASE.note('Problem solved: ' + LABEL[P.fam].toLowerCase() + ' at ' + P.at + ' (' + cs.fixed + '). Calls there went from ' + P.base + ' to ' + after + '.');
    try { pc.UC.FR.bump(d, -2, 'your problem-solving project'); } catch (e) {} try { pc.blockTrust(2); } catch (e) {} H.PREM.buzz('event'); try { const m = pc.music; if (S.sound && m && m.isOn && m.isOn()) m.sting('leadOpen'); } catch (e) {}
    s.q('.ggLeave').onclick = () => { s.close(); H.award(60, 'community: a problem solved'); H.banner('🧩', 'Problem solved', LABEL[P.fam] + ' at ' + P.at + ' stopped. It\'s on your ID card and the map.'); }; }
  else { H.saveS(); H.stat('saraBack'); bq.textContent = P.resp === 2 ? 'Castillo: "It stopped while you sat there. Then you left."' : 'Castillo: "It helped a little. The thing that made it easy is still there."';
    s.q('.ggOut').textContent = 'The calls came back. Start a new project and look again at what the reports share.'; s.q('.ggLeave').onclick = () => { s.close(); H.award(15, 'community: a project assessed'); }; }
}
