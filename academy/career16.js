// Career and progression, part four (mech-o, 2026-12-26). Lazy: loaded by career14.js (itself loaded by mechb.js's
// idle tick). Nothing here runs per frame: hooks other modules call through MB, and one modal at a time.
//
// Item 143, crisis intervention certification. Buying the CIT course (spend.js) books a class on your next evening off
// (offtime.js). The 40 hours end in a role-play with the instructor, Dana Whitfield, who runs the county's mobile
// crisis team: three moments, three things you could say, each the kind of line a real crisis talk turns on (ask
// directly, believe the fear without agreeing with it, find someone they trust). Two of three certifies you (certs.js
// row, the career log, RP); a miss costs nothing and the class sits again on the next evening. Once certified, a
// crisis talk (deesc.js: a person in crisis or hearing things) gets "Request mobile crisis" beside "Call for a cover
// unit". Dana arrives two turns later as a helper you can bring in (the talk's third-person slot: half your work),
// and a talk that ends well with her there is a warm handoff: RP, a stat the ribbons read, and she remembers you the
// next time. The course's own extra lines (check, believe) still come with enrolling.
// Loop: take a call -> choose how to handle it -> your career grows. Reads spend.js's course and deesc.js's talk;
// feeds certs.js, deesc.js's helper slot, RP and the career log.
//
// Item 144, weapon cleaning before inspection. The inspection menu (academy.js) gets "Clean duty weapon": an armory
// bench where you pick the next step of the chapter's cleaning order (Lesson 3.7) from three cards, and the sim pistol
// on the mat answers each step (the slide comes off, the bore shines, a drop of oil, the click of a function check).
// A wrong card is a real line from the book in the wrong place, and the armorer says the rule. A clean weapon adds a
// bonus row to inspection (Castillo notices; RP) and leaves a Ready mark on your next qualification (qual.js: the
// sights settle a little steadier). Reads fadata.js's cleaning facts; feeds inspection and the range.
//
// Item 145, safe storage at home. Some nights you go home to sleep, someone younger than 16 is staying over. Where the
// duty weapon goes is your call: unloaded and locked in the gun box, or somewhere that sounds safe. The right way is
// a small standing bonus (once a week) and a morning line from the kid; a lapse is a conduct note (conduct.js
// 'storage': the discipline ladder, never a lecture). Reads offtime.js's rest evening and the storage law
// (s. 790.174, Lesson 1.1); feeds conduct.js and standing.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
const dayKey = () => new Date().toISOString().slice(0, 10);
let H = null;

// ------------------------------------------------------------------ 143: CIT
export const CIT_NAME = 'Crisis Intervention Team (CIT)';
const DANA = { name: 'Dana Whitfield', icon: '👩‍⚕️', role: 'Mobile crisis counselor' };
const C = () => (H.S.cit = H.S.cit || { pass: 0, tries: 0, n: 0 });
export const certified = () => !!(H && H.S.certs && H.S.certs.cit);
// the role-play: what Dana says in role, then three things you could say (the first is the one that works), and her
// word out of role either way. Written from the same moves the street's crisis talks score (deesc.js)
const ROLE = [
  ['I\'m fine. I\'m just tired of all of it. You can go.', ['"Are you thinking about killing yourself?"', '"Don\'t say that. You\'ve got so much to live for."', '"I know exactly how you feel. Everyone gets tired."'],
    'That\'s it. Asking doesn\'t put the idea there. It tells them they can say it.', 'It sounds kind. It lands like a door closing. Ask it straight next time.'],
  ['They\'re in the streetlights. Watching. You see them, right?', ['"I don\'t see them, but I believe you\'re scared."', '"There\'s nothing there. I promise it isn\'t real."', '"Yeah, I see them too. Let\'s get you away."'],
    'Good. You didn\'t argue with what they see, and you didn\'t pretend. You stayed.', 'Arguing makes you one of them. Agreeing makes it worse. Believe the fear, not the lights.'],
  ['If you call an ambulance, I\'m gone. I\'m not going to a hospital.', ['"Is there someone you trust I could call for you?"', '"It isn\'t up to you. The ambulance is coming."', '"Okay. I\'ll leave you alone, then. Take care."'],
    'Yes. Someone they trust does more than any order. Then you call me.', 'Orders start a fight, and walking away leaves them alone. Find their person.']];
export function citClass(next) {
  if (!H) return false; const p = pc(), S = H.S, c = C(); c.tries++; p.sayAs('dana', DANA);
  let right = 0; const L = [['narr', 'Forty hours in a church hall off Bay Street. The last afternoon is role-play, and the instructor plays the person in crisis.'],
    ['dana', c.tries > 1 ? 'Back again. Good. Same chair, same three minutes.' : 'I\'m Dana. I run the county\'s mobile crisis team. Today I\'m somebody having the worst night of their life.']];
  ROLE.forEach((r, i) => { L.push(['dana', r[0]]); const o = r[1].map((t, k) => ({ t, good: k === 0 ? 1 : 0, bad: k !== 0, reply: [['dana', '(out of role) ' + (k === 0 ? r[2] : r[3])]], fx: () => { if (k === 0) { right++; H.beep(660 + i * 110, .07, 'triangle', .035); buzz('touch'); } else H.beep(247, .08, 'sine', .03); } }));
    L.push(['choice', o.sort(() => Math.random() - .5)]); });
  p.dialogue(L, () => { if (right >= 2) passCit(next); else { S.courseEve = CIT_NAME; H.saveS(); p.dialogue([['dana', right ? 'Close. One more evening and you\'ll have it. I\'ll save your chair.' : 'Hard one. Everybody\'s first time is. Come back next week and we\'ll run it again.'], ['narr', 'The class goes on your next evening off. It costs nothing more.']], next); } }, { kicker: 'OFF DUTY · CIT CLASS · ROLE-PLAY' });
  return true; }
function passCit(next) { const S = H.S, p = pc(), c = C(); c.pass = shNow() || 1; S.courseEve = null; S.certs = S.certs || {}; S.certs.cit = Date.now();
  H.stat('citCert'); (S.carLog = S.carLog || []).push(['cert', 'Certified: Crisis Intervention Team', shNow(), 'the CIT role-play']); try { p.journal('Certified: Crisis Intervention Team. Dana Whitfield signed the card.'); } catch (e) {} H.saveS();
  p.dialogue([['dana', 'That\'s a pass. Here\'s my card. When you\'re out there with someone like that, call us. We come.'], ['narr', 'The certificate goes in your locker. Mobile crisis is a button away on your next crisis call.']], () => {
    [523, 659, 784].forEach((f, i) => setTimeout(() => H.beep(f, .12, 'triangle', .04), 120 + i * 110)); buzz('ok');
    H.banner('🎓', 'Certified: Crisis Intervention Team', 'On a crisis call you can request mobile crisis. Dana comes.'); setTimeout(() => H.award(40, 'CIT certification'), 900); next && next(); }, { kicker: 'OFF DUTY · CIT CLASS' }); }
// deesc.js: who the button is for (a person in crisis, or one who hears things), its HTML in the talk's alt row, and
// what happens on each turn and at the end
const fits = (st) => certified() && st && st.p && (st.p.crisis || st.p.hears);
export function citBtn(st) { if (!fits(st)) return ''; return '<button type="button" class="ghost" id="deMct"' + (st.mct ? ' disabled' : '') + '>' + (st.mct ? (st.third && st.third[8] ? 'Mobile crisis on scene' : 'Mobile crisis on the way') : 'Request mobile crisis') + '</button>'; }
export function citWire(st, tdeToast) { const b = document.getElementById('deMct'); if (!b || st.mct) return; b.onclick = () => { st.mct = st.turn + 2; b.disabled = true; b.textContent = 'Mobile crisis on the way'; H.stat('citCall'); H.beep(523, .06, 'square', .02); H.beep(659, .06, 'square', .02, .08); buzz('tap');
  (tdeToast || ((t) => pc().toast(t)))('📞 Mobile crisis en route, about two minutes. Keep them talking.'); st.log.push({ t: (performance.now() - st.t0) / 1000, a: null, T: st.T, line: '(radio) Mobile crisis requested.' }); }; }
export function citTurn(st) { if (!st || !st.mct || st.third || st.turn < st.mct) return; const n = C().n, who = st.p.who ? st.p.who.split(' ')[0] : '';
  const hi = n >= 2 ? '"Officer ' + (H.S.cs || '') + '. We keep meeting like this." (to ' + (who || 'them') + ') "Hi. I\'m Dana. Okay if I sit with you two?"' : '"Hi' + (who ? ', ' + who : '') + '. I\'m Dana, with mobile crisis. Okay if I sit with you two?"';
  st.third = ['Dana Whitfield, mobile crisis', '👩‍⚕️', 'ally', hi, '"This is Dana. She\'s good at this, and she\'s here for you."', 'Dana sits a few feet off and lets the quiet do some work. ' + (who || 'They') + ' looks at her, then back at you.', 'Dana waits by the stairwell door.', 'Bring the counselor in', 1];
  st.thirdNow = true; st.log.push({ t: (performance.now() - st.t0) / 1000, a: null, T: st.T, line: '(Dana Whitfield, mobile crisis) ' + hi }); H.beep(440, .07, 'triangle', .03); buzz('tap'); }
export function citEnd(st, how) { if (!st || !st.mct) return ''; const c = C(), came = !!st.third, ok = how === 'win';
  if (ok && came) { c.n++; H.stat('citHandoff'); setTimeout(() => H.award(st.thirdOk ? 25 : 15, 'a warm handoff to mobile crisis'), 1400); H.saveS();
    return st.thirdOk ? 'Dana walks them to her car and turns back to you: "Nice handoff. Call me anytime."' : 'Dana takes it from there. A warm handoff: they leave with someone whose whole job is this.'; }
  if (ok) return 'Mobile crisis pulls in as it ends, and Dana takes it from there.';
  return came ? 'Dana stays with them after you step back. Nobody is alone with it tonight.' : ''; }

// ------------------------------------------------------------------ 144: the cleaning bench
// the chapter's order (Lesson 3.7, facts 228-248), with the book's own reason for each step
export const STEPS = [
  ['ammo', 'Move every live round out of the cleaning area', 'Live ammunition leaves the cleaning area before anything else.'],
  ['check', 'Magazine out, slide locked back, chamber checked', 'Safety check before you take it apart: magazine out, slide back, chamber, well and barrel.'],
  ['strip', 'Fieldstrip it with the takedown lever', 'Fieldstrip once it is safe, with the right tools in good light.'],
  ['bore', 'Brush the bore in at the breech, out the muzzle', 'The bore brush goes in at the breech and clears the muzzle each stroke.'],
  ['parts', 'Clean the slide rails, extractor and pin hole', 'The rails, the extractor and the firing pin hole get cleaned before you wipe down.'],
  ['wipe', 'Wipe every part with clean, dry patches', 'Wipe until the solvent and debris are gone, with new dry patches.'],
  ['oil', 'Oil the rails lightly and wipe off the excess', 'Lubricate the rails, then wipe off the excess. The magazine stays dry inside.'],
  ['func', 'Reassemble it and do a function check', 'Reassemble, function check, then holster it and wash your hands.']];
// real lines in the wrong form: what the book warns against, sized like the steps
const FOILS = ['Brush the bore from the muzzle back to the breech', 'Oil the inside of the magazine before you load it', 'Leave a film of solvent on to keep the rust off', 'Load the magazine first so it is ready after', 'Do the function check, then take it apart to clean'];
function benchSVG(k) { // the sim pistol on the mat, by step reached (0..8)
  const off = k >= 3 && k < 8, sh = (x) => (k >= x ? 1 : 0);
  return '<svg class="c16Gun" viewBox="0 0 300 120" role="img" aria-label="Training pistol on the cleaning mat">' +
    '<rect x="4" y="8" width="292" height="108" rx="10" fill="#14321f"/><rect x="4" y="8" width="292" height="108" rx="10" fill="none" stroke="#2f6b45" stroke-dasharray="4 5"/>' +
    (k < 1 ? '<g fill="#d4a24c" stroke="#7a5420"><rect x="240" y="22" width="9" height="22" rx="3"/><rect x="254" y="24" width="9" height="22" rx="3"/><rect x="268" y="20" width="9" height="22" rx="3"/></g>' : '') +
    '<g class="c16Frame"><path d="M40 62 h120 l6 10 h-30 l-12 34 h-26 l6 -34 h-64 z" fill="#2b2f36" stroke="#0b0d10" stroke-width="2"/><path d="M118 72 q6 16 -2 22" fill="none" stroke="#0b0d10" stroke-width="2"/></g>' +
    '<g class="c16Mag" style="transform:translate(' + (k >= 2 && k < 8 ? -66 : 0) + 'px,' + (k >= 2 && k < 8 ? -4 : 0) + 'px)"><rect x="90" y="84" width="20" height="30" rx="2" fill="#3a3f47" stroke="#0b0d10" stroke-width="2"/></g>' +
    '<g class="c16Slide" style="transform:translate(0px,' + (off ? -44 : 0) + 'px)"><rect x="34" y="44" width="136" height="20" rx="3" fill="' + (sh(5) ? '#565d68' : '#3d424a') + '" stroke="#0b0d10" stroke-width="2"/>' + (sh(5) ? '<path class="c16Shine" d="M44 49 h100" stroke="#e5e7eb" stroke-width="2" stroke-linecap="round" opacity=".8"/>' : '') + '<g fill="#0b0d10">' + [0, 1, 2, 3, 4].map((i) => '<rect x="' + (128 + i * 7) + '" y="48" width="3" height="12"/>').join('') + '</g></g>' +
    (off ? '<g class="c16Barrel"><rect x="190" y="70" width="80" height="11" rx="5" fill="' + (sh(4) ? '#9aa3ad' : '#5b616a') + '" stroke="#0b0d10" stroke-width="2"/>' + (sh(4) ? '<path class="c16Shine" d="M196 73 h64" stroke="#fff" stroke-width="2" opacity=".85"/>' : '') + '<rect x="190" y="92" width="70" height="5" rx="2" fill="#7c858f"/></g>' : '') +
    (k === 7 ? '<circle class="c16Oil" cx="100" cy="40" r="4" fill="#f5b800"/>' : '') +
    (k >= 8 ? '<text x="150" y="30" text-anchor="middle" font-family="Meridian, system-ui" font-size="15" font-weight="700" fill="#86efac">CLICK · FUNCTION CHECK GOOD</text>' : '') + '</svg>'; }
export function cleanBench(done) { if (!H) return false; const p = pc(), S = H.S; css();
  let k = 0, miss = 0; const t0 = performance.now();
  const round = (msg, bad) => { const st = STEPS[k], later = STEPS.slice(k + 1).map((s) => s[1]), pool = later.concat(FOILS).filter((t) => t !== st[1]).sort(() => Math.random() - .5), cards = [st[1], pool[0], pool[1]].sort(() => Math.random() - .5);
    p.openModal('<div class="c16B"><div class="sceneHead"><b>ARMORY · DUTY WEAPON · SIM PISTOL</b><h2>Clean it in the book\'s order</h2><p>Step ' + (k + 1) + ' of ' + STEPS.length + '. Pick what comes next.</p></div>' + benchSVG(k) +
      '<div class="c16Pips">' + STEPS.map((s, i) => '<i class="' + (i < k ? 'on' : i === k ? 'now' : '') + '"></i>').join('') + '</div>' +
      '<p class="c16Say' + (bad ? ' bad' : '') + '" aria-live="polite">' + E(msg || 'The armorer leans on the counter. "Your weapon, your order. Go."') + '</p>' +
      '<div class="c16Cards">' + cards.map((t, i) => '<button type="button" data-c="' + i + '">' + E(t) + '</button>').join('') + '</div><div class="qAct"><button type="button" class="ghost" id="c16Out">Step away</button></div></div>');
    document.querySelectorAll('.c16Cards [data-c]').forEach((b) => b.onclick = () => { const t = cards[+b.dataset.c];
      if (t !== st[1]) { miss++; H.beep(220, .09, 'sine', .035); buzz('confirm'); b.classList.add('no'); b.disabled = true; const sayNo = document.querySelector('.c16Say'); if (sayNo) { sayNo.textContent = '"Not yet." ' + st[2]; sayNo.classList.add('bad'); } return; }
      H.beep(520 + k * 60, .06, 'triangle', .035); buzz('touch'); k++; if (k < STEPS.length) round(rnd(['Mm-hm.', 'Good.', 'Yep.', 'Keep going.'])); else finish(); });
    const o = document.getElementById('c16Out'); if (o) o.onclick = () => { p.closeModal(); done && done(false); }; };
  const finish = () => { const secs = Math.round((performance.now() - t0) / 1000), gold = miss === 0, kept = miss <= 2; S.prep = S.prep || {}; if (kept) { S.prep.clean = dayKey(); S.wReady = 1; } H.stat('wClean'); if (gold) H.stat('wCleanGold'); H.saveS();
    p.openModal('<div class="c16B"><div class="sceneHead"><b>ARMORY · DUTY WEAPON</b><h2>' + (gold ? 'Spotless' : kept ? 'Clean' : 'The armorer finishes it with you') + '</h2><p>' + STEPS.length + ' steps · ' + (miss ? miss + ' out of order' : 'every step in order') + ' · ' + secs + ' s</p></div>' + benchSVG(8) +
      '<p class="c16Say">' + E(gold ? '"That\'s the order. Clean, dry inside the magazine, oil where it slides." She stamps your card.' : kept ? '"Clean. Mind the order next time." She stamps your card.' : '"We\'ll do the rest together. Order matters. Come back tomorrow."') + '</p>' +
      (kept ? '<p class="c16Got">✓ Inspection: a clean weapon is a bonus row · Ready mark for your next qualification</p>' : '') + '<div class="qAct"><button type="button" id="c16Ok">Back to inspection</button></div></div>');
    if (kept) { [659, 784, 988].forEach((f, i) => setTimeout(() => H.beep(f, .08, 'triangle', .035), 80 + i * 90)); buzz('ok'); }
    const b = document.getElementById('c16Ok'); if (b) { b.focus({ preventScroll: true }); b.onclick = () => { p.closeModal(); done && done(kept); }; } };
  round(); return true; }
// inspection's bonus row and Castillo's word (academy.js reads both)
export const cleanToday = () => !!(H && H.S.prep && H.S.prep.clean === dayKey());

// ------------------------------------------------------------------ 145: safe storage at home
const VISIT = [
  ['Your sister drops Mateo off for the night. He\'s nine, and he wants to see everything.', 'Mateo', 'Is that box where your work stuff sleeps?', 'He did not try the closet. Your sister saw the shelf, though.'],
  ['Your neighbor\'s son, Jaylen, is staying over while she works a double. He\'s fourteen and bored.', 'Jaylen', 'Your box is locked. I checked. Kidding. Mostly.', 'Jaylen found it before breakfast and put it right back. He told his mother.'],
  ['Your cousin brings her twins over for the weekend. They\'re seven and they open every drawer.', 'The twins', 'We found your box! It\'s locked. We didn\'t touch it.', 'One of the twins found it. Nobody was hurt, and the whole family heard about it.']];
const SPOTS = [['"Unloaded and locked in the gun box, key on me."', 1], ['"Top shelf of the closet. He can\'t reach that."', 0], ['"In the holster on the dresser, out of the way."', 0]];
export function homeStore(next) { if (!H) return false; const S = H.S, p = pc(), hs = (S.hstore = S.hstore || { sh: -9, ok: 0, bad: 0 }), sh = shNow();
  if ((S.calls || 0) < 8 || sh - hs.sh < 3) return false; hs.sh = sh; const v = rnd(VISIT); H.saveS();
  const pick = (ok) => () => { H.stat(ok ? 'storeRight' : 'storeLapse'); if (ok) { hs.ok++; const wk = Math.floor(Date.now() / 6048e5); if (hs.wk !== wk) { hs.wk = wk; try { p.COND.bump(1); } catch (e) {} setTimeout(() => { H.banner('🔐', 'Stored right', 'Unloaded and locked with a minor in the house. +1 standing'); buzz('ok'); }, 300); } } else { hs.bad++; try { p.COND.wrong('storage'); } catch (e) {} } H.saveS(); };
  p.dialogue([['narr', 'Home. ' + v[0]], ['narr', 'Your duty weapon is still on your belt. Where does it go tonight?'],
    ['choice', SPOTS.map(([t, ok]) => ({ t, good: ok, bad: !ok, fx: pick(!!ok), reply: ok ? [['narr', 'Unload, lock, key on your ring. It takes forty seconds.'], ['narr', 'In the morning: "' + v[2] + '"']] : [['narr', 'It seems fine at midnight.'], ['narr', 'In the morning: ' + v[3]]] })).sort(() => Math.random() - .5)],
    ['narr', 'Phone face down. You sleep until the alarm.']], next, { kicker: 'OFF DUTY · HOME' });
  return true; }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c16B .c16Gun{display:block;width:100%;max-width:420px;margin:4px auto 6px;height:auto}.c16B .c16Slide,.c16B .c16Mag{transition:transform .35s cubic-bezier(.3,1.4,.5,1)}' +
  '.c16B .c16Shine{animation:c16Sh 1.2s ease-out}@keyframes c16Sh{from{opacity:0;transform:translateX(-30px)}to{opacity:.85}}.c16B .c16Oil{animation:c16Drop .6s ease-in}@keyframes c16Drop{from{transform:translateY(-18px);opacity:0}}' +
  '.c16Pips{display:flex;gap:5px;justify-content:center;margin:2px 0 8px}.c16Pips i{width:18px;height:5px;border-radius:3px;background:#334155}.c16Pips i.on{background:#86efac}.c16Pips i.now{background:#f5b800}' +
  '.c16Say{margin:4px 0 8px;font-size:.9rem;color:#fde68a;min-height:2.4em}.c16Say.bad{color:#fca5a5}.c16Got{margin:0 0 8px;color:#86efac;font-size:.84rem}' +
  '.c16Cards{display:grid;gap:8px}.c16Cards button{font:inherit;text-align:left;padding:11px 12px;min-height:46px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#e5e7eb}.c16Cards button.no{border-color:#ef4444;opacity:.55;animation:c16No .24s}' +
  '@keyframes c16No{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}@media (prefers-reduced-motion:reduce){.c16B *{animation:none!important;transition:none!important}}';
  document.head.appendChild(s); }

export function install(h) { H = h; { const S = H.S; if (S.courses && S.courses.cit && !(S.certs && S.certs.cit) && S.courseEve !== CIT_NAME && !S.cit) { S.certs = S.certs || {}; S.certs.cit = S.courses.cit; H.saveS(); } } /* a cadet who took CIT before the class had a role-play already sat it */ import('./career17.js').then((m) => m.install(h)).catch(() => {}); /* 146, 147, 148 */ Object.assign(MB, { citClass, citBtn, citWire, citTurn, citEnd, citOn: certified, cleanBench, cleanToday, homeStore, CIT_NAME }); return { citClass, cleanBench, homeStore }; }
