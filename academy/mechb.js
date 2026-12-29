// Story and systems mechanics from the 500-item list (mech-b, 2026-12-24), one host for all of them so game.js (at its
// size cap) carries a single install line. Other modules reach them through MB (callplay.js, patrolcalls.js, epic.js).
//
// Item 74, found firearm procedure. A found gun on a call is made safe and processed with your hands, steps tapped in
// order: clear, glove and photograph, muzzle safe, the Lesson 3.3 unload steps, bag, tag, serial. A slip costs the
// evidence score, never the call. Reads the gun truth (patrolfam.js) and its facts; feeds the debrief (epic.js
// afterCall), the case file (evidence, serial trace lead) and RP.
//
// Item 112, neighbors as witnesses. On a call where someone saw something, a regular whose home or shop is that kind of
// place (Ruth on her porch at the houses, Dot at the diner) comes over. How much they say is their trust in you: at two
// hearts they give you the one detail the caller is about to get wrong; at five they also know where the person goes,
// which is a lead in your case file. Below two they watch and go back inside.
// Loop: take a call -> the people you know pay it back. Reads S.npc (hearts) and the witness sheet (witness.js); feeds
// the statement check (the caught piece), the case file and RP.
// Cheap: everything here runs once per call or per tap; nothing per frame.
import { LH } from './learn.js';
import { FAMILY } from './friends.js'; // meet the family on the trust ladder (mechanics item 122)
import { NEAR } from './recall.js';
import { answer } from './answer.js';
import { cadType } from './gametext.js';
export const MB = {};
const rnd = (a) => a[(Math.random() * a.length) | 0];
const mock = () => typeof location !== 'undefined' && /[?&]mock\b/.test(location.search);
const opt = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search);
let CSS = false;
export function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.gunG{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(5,9,20,.72);opacity:0;transition:opacity .2s}.gunG.in{opacity:1}' +
  '.gunG .ggBox{width:min(560px,94vw);max-height:92vh;overflow:auto;background:#0b1630;border:1px solid #13244a;border-radius:16px;padding:14px 16px;color:#eef2fa;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
  '.gunG small{letter-spacing:.14em;color:#f5b800;font-size:.72rem}.gunG h3{margin:2px 0 4px;font-size:1.15rem}.gunG p{margin:0 0 8px;color:#a5b0c7;font-size:.88rem}' +
  '.gunG svg{display:block;width:100%;height:auto;border-radius:10px;background:#1a2236}.gunG .ggDone{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;min-height:24px}' +
  '.gunG .ggDone span{font-size:.74rem;padding:3px 8px;border-radius:99px;background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.4);color:#bbf7d0;animation:ggIn .3s ease-out}' +
  '.gunG .ggOpts{display:grid;grid-template-columns:1fr 1fr;gap:6px}.gunG .ggOpts button{font:inherit;font-size:.86rem;text-align:left;padding:9px 10px;border-radius:10px;border:1px solid rgba(245,184,0,.35);background:#13244a;color:#eef2fa;min-height:44px;cursor:pointer}' +
  '.gunG .ggOpts button.no{animation:ggNo .35s}.gunG .ggOpts button.hint{border-color:#f5b800;box-shadow:0 0 0 2px rgba(245,184,0,.35)}.gunG .ggOut{min-height:1.3em;font-size:.86rem;color:#fde68a;margin:6px 0}' +
  '.gunG .ggAct{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}.gunG .ggAct button{font:inherit;padding:8px 14px;border-radius:10px;border:0;background:#f5b800;color:#0b1630;font-weight:700;min-height:40px}.gunG .ggAct .ghost{background:transparent;color:#a5b0c7;border:1px solid #334}' +
  '.gunG .ggSealB{display:block;width:100%;margin:8px 0;padding:12px;border:2px dashed #f5b800;border-radius:8px;background:repeating-linear-gradient(90deg,#3b2f12 0 6px,#2a2210 6px 12px);color:#fde68a;font:700 14px Meridian,sans-serif;letter-spacing:.06em;cursor:pointer}.ggSealB.on{border-style:solid;background:#f5b800;color:#1d2333;transition:background .5s,color .5s;letter-spacing:.16em}.ggSeal{display:inline-block;margin:0 0 10px 10px;padding:3px 8px;border:1.5px solid #f5b800;border-radius:6px;color:#fde68a;font:700 11px Meridian,sans-serif;letter-spacing:.14em;transform:rotate(2deg)}.ggStamp{font-weight:800;letter-spacing:.12em;color:#86efac;border:2px solid #86efac;border-radius:8px;padding:4px 10px;display:inline-block;margin:10px 0 10px 10px;transform:rotate(-4deg);transform-origin:left center;animation:ggStamp .45s cubic-bezier(.2,1.6,.4,1)}' +
  '.gunG .mag{transition:transform .5s cubic-bezier(.5,0,.8,.6),opacity .5s}.gunG .slide{transition:transform .25s}.gunG .round{opacity:0}.gunG .round.go{animation:ggRound .7s ease-out forwards}.gunG .bag{opacity:0;transition:opacity .4s}' +
  '@keyframes ggNo{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}@keyframes ggIn{from{transform:scale(.6);opacity:0}}@keyframes ggStamp{from{transform:scale(2.2) rotate(-4deg);opacity:0}}' +
  '@keyframes ggRound{0%{opacity:1;transform:none}100%{opacity:1;transform:translate(60px,-30px) rotate(200deg)}}' +
  '@media (prefers-reduced-motion:reduce){.gunG *{animation:none!important;transition:none!important}}' +
  '.svBlock{margin:0 0 8px}.svBlock .svP.on{filter:drop-shadow(0 0 3px #f5b800)}' +
  '.rcSheet.rcBig{position:relative}.rcSheet .rcStamp{position:absolute;right:6px;top:-6px;font-weight:800;letter-spacing:.12em;color:#86efac;border:2px solid #86efac;border-radius:8px;padding:2px 8px;background:rgba(11,22,48,.85);transform:rotate(-5deg);animation:ggStamp .45s cubic-bezier(.2,1.6,.4,1);pointer-events:none}';
  document.head.appendChild(s); }

// ------------------------------------------------------------------ item 74: the found firearm, step by step
// [key, what you tap, what a slip there means (said after a wrong tap that skipped it)]
export const GUN_STEPS = [
  ['clear', 'Move people back and keep the space clear', 'People first. Nobody near it while you work.'],
  ['photo', 'Glove up and photograph it where it lies', 'Where it lay is evidence. Photograph before it moves.'],
  ['muzzle', 'Pick it up muzzle safe, finger indexed', 'Treat it as loaded: muzzle safe, finger off the trigger.'],
  ['safety', 'Engage the safety, if it has one', 'Unloading starts with the safety, if it has one.'],
  ['mag', 'Press the release and let the magazine drop', 'The magazine comes out before you work the slide.'],
  ['rack', 'Rack the slide to eject the chambered round', 'There can still be one in the chamber. Rack it out.'],
  ['lock', 'Lock the slide back, then look and feel', 'Lock it open and check the chamber and well, by eye and by touch.'],
  ['bag', 'Bag it, tag it and run the serial', 'It is evidence until the paperwork says otherwise.']];
// does this truth have a found gun to process (the 'safe' choice), and did the player handle the moment right
export const gunFound = (T) => !!(T && T.gun && T.alt && (T.alt.opts || []).some((o) => o.key === 'safe'));
const PISTOL = '<svg viewBox="0 0 300 120" aria-hidden="true"><defs><linearGradient id="ggSl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b93a7"/><stop offset=".35" stop-color="#4b5266"/><stop offset="1" stop-color="#2a3042"/></linearGradient>' +
  '<linearGradient id="ggFr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#454b5c"/><stop offset="1" stop-color="#1c2131"/></linearGradient></defs>' +
  '<rect x="0" y="92" width="300" height="28" fill="#24304a"/><ellipse cx="150" cy="100" rx="96" ry="6" fill="rgba(8,14,30,.55)"/>' +
  '<g class="pist" stroke="rgba(12,16,28,.5)" stroke-width="1.5"><path class="mag" d="M98 56h22l6 44h-22z" fill="#30364a"/><path d="M82 46h70l-4 10h-20l-6 10h-12l6 30h-26l-6-36z" fill="url(#ggFr)"/>' +
  '<path d="M126 56c4 8 10 10 18 8" fill="none" stroke="#141826" stroke-width="3"/>' +
  '<g class="slide"><rect x="80" y="30" width="134" height="18" rx="3" fill="url(#ggSl)"/><path d="M84 32h126" stroke="#c9cfdc" stroke-width="1.2" opacity=".7"/><rect x="150" y="34" width="22" height="7" rx="1" fill="#141826"/><path d="M88 36v8M93 36v8M98 36v8" stroke="#22283a"/></g>' +
  '<rect class="round" x="160" y="34" width="9" height="5" rx="2" fill="#d4a537"/></g>' +
  '<rect class="bag" x="62" y="20" width="176" height="86" rx="8" fill="rgba(200,220,255,.16)" stroke="#e5e7eb" stroke-dasharray="4 3"/>' +
  '<text class="bag" x="74" y="100" fill="#f5b800" font-size="10" font-family="Meridian Text,sans-serif">EVIDENCE · FOUND PROPERTY</text></svg>';
function gun(c, T, done) {
  const H = MB.H; if (!H || typeof document === 'undefined' || (mock() && !opt('gunproc'))) { done(); return; }
  css(); const el = document.createElement('div'); el.className = 'gunG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Process the found firearm');
  const order = GUN_STEPS.map((s) => s[0]), shuffled = GUN_STEPS.slice().sort(() => Math.random() - .5);
  el.innerHTML = '<div class="ggBox"><small>FOUND FIREARM · HANDS ON</small><h3>Make it safe, then make it evidence</h3><p>Tap each step in the order your training says. Treat it as loaded the whole time.</p>' + PISTOL +
    '<div class="ggDone" aria-live="polite"></div><div class="ggOut"></div><div class="ggOpts">' + shuffled.map((s) => '<button type="button" data-g="' + s[0] + '">' + H.esc(s[1]) + '</button>').join('') + '</div>' +
    '<div class="ggAct"><button type="button" class="ghost ggLeave">Step away</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  let at = 0, slips = 0, miss = 0, slip0 = -1, live = true; const out = el.querySelector('.ggOut'), dn = el.querySelector('.ggDone'), q = (s) => el.querySelector(s);
  const show = (k) => { if (k === 'mag') { q('.mag').style.transform = 'translateY(44px)'; q('.mag').style.opacity = '0'; } if (k === 'rack') { const r = q('.round'); r.classList.add('go'); q('.slide').style.transform = 'translateX(-14px)'; setTimeout(() => { if (live && at < 7) q('.slide').style.transform = ''; }, 260); }
    if (k === 'lock') q('.slide').style.transform = 'translateX(-14px)'; if (k === 'bag') el.querySelectorAll('.bag').forEach((b) => { b.style.opacity = 1; }); };
  const close = (fin) => { if (!live) return; live = false; document.removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 220); fin(); };
  const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); leave(); } }; document.addEventListener('keydown', key, true); /* capture: the sheet is on top, so its Escape comes before the pause menu's */
  const leave = () => close(() => { c.gunProc = { at, slips, left: 1 }; c.gunRow = ['🧤', 'Found firearm', Math.min(4, at), 10, 'You stepped away at step ' + (at + 1) + ' of 8. Another unit finished it.']; (c.mbRows = c.mbRows || []).push(c.gunRow); done(); });
  q('.ggLeave').onclick = leave;
  el.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { if (!live || b.disabled) return; const k = b.dataset.g;
    if (k === order[at]) { b.disabled = true; b.style.visibility = 'hidden'; el.querySelectorAll('.hint').forEach((x) => x.classList.remove('hint')); miss = 0; const s = GUN_STEPS[at]; dn.insertAdjacentHTML('beforeend', '<span>' + (at + 1) + '. ' + H.esc(s[1].split(',')[0]) + '</span>'); show(k); at++;
      H.beep(392 * Math.pow(2, at / 12), .09, 'triangle', .045); H.PREM.buzz('touch'); out.textContent = '';
      if (at === order.length) seal(); return; }
    slips++; miss++; if (slip0 < 0) slip0 = at; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); H.beep(196, .12, 'sine', .04); H.PREM.buzz('confirm'); out.textContent = 'Not yet. ' + GUN_STEPS[at][2];
    if (miss >= 2) { const h = el.querySelector('[data-g="' + order[at] + '"]'); if (h) h.classList.add('hint'); } });
  // item 17: the bag closes with one tap on its seal strip: a zip, and the seal takes the time and your call sign (the
  // property report and the court's chain of custody quote it)
  let sealT = ''; function seal() { q('.ggOpts').innerHTML = ''; out.innerHTML = '<button type="button" class="ggSealB">Tap the strip to seal the bag ▸</button>'; const b = q('.ggSealB'); b.focus();
    b.onclick = () => { if (b.disabled) return; b.disabled = true; const pc = window.__pc, h = pc && pc.hourNow ? pc.hourNow() : 12, hh = String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0');
      sealT = hh + ' · ' + (H.S.cs || 'your unit'); for (let i = 0; i < 7; i++) H.beep(1800 + i * 90, .018, 'square', .012, i * .028); H.beep(140, .08, 'square', .04, .22); H.PREM.buzz('tap');
      b.classList.add('on'); b.textContent = 'SEALED ' + sealT; setTimeout(finish, 650); }; }
  function finish() { const score = Math.max(2, 10 - slips * 2), clean = slips === 0, trace = traceOf(c, T);
    c.gunProc = { at, slips, score }; c.gunRow = ['🧤', 'Found firearm', score, 10, clean ? 'Made safe and bagged by the book, every step in order. The serial ran: ' + trace.short : slips + ' tap' + (slips > 1 ? 's' : '') + ' out of order. ' + GUN_STEPS[Math.max(0, slip0)][2]]; (c.mbRows = c.mbRows || []).push(c.gunRow);
    q('.ggOpts').innerHTML = ''; q('.ggLeave').textContent = 'Back to the scene'; out.innerHTML = '<span class="ggStamp">' + (clean ? 'SAFE · BAGGED · TRACED' : 'SAFE · BAGGED') + '</span>' + (sealT ? '<span class="ggSeal">SEALED ' + H.esc(sealT) + '</span>' : '');
    q('p').textContent = 'Serial check: ' + trace.line;
    answer('medium', out); /* a lead found: the medium tier (mechanics item 2) */ H.stat('gunProc'); if (clean) H.stat('gunClean');
    H.CASE.evid('gun', 'Found firearm at ' + (c.where || 'the scene') + ': photographed in place, made safe, bagged and tagged' + (sealT ? ', sealed ' + sealT : '') + '. Serial: ' + trace.line, 'Your property report', c.where || '');
    if (trace.lead) H.CASE.note('Serial trace: ' + trace.line);
    if (trace.lead && H.COURT && H.COURT.file) { const pc = window.__pc; H.COURT.file({ how: 'arrest', title: 'the stolen pistol', les: 5, filed: true, procOk: clean ? 3 : 1, where: c.where || 'the scene', x: c.x, y: c.y, did: pc && pc.W ? pc.W.did : 0, miss: [], gun: { slips, step: slip0 } }); q('p').textContent += ' You\'ll be called to court on it.'; } /* the found gun goes to court: the property report is the chain of custody (item 74) */
    H.saveS(); /* RP lands once you are back in the scene, so a promotion never covers the stamp */
    q('.ggLeave').onclick = () => close(() => { H.award(clean ? 30 : 15, 'procedure: a found firearm made safe and processed'); if (trace.lead) setTimeout(() => H.award(8, 'a lead from the serial trace'), 900); done(); }); }
}
// what the serial comes back as, from the truth the call planted
function traceOf(c, T) { const w = (T && T.what) || '';
  if (/stolen/.test(w)) return { lead: 1, short: 'stolen in an Eastside burglary.', line: 'reported stolen in an Eastside burglary two weeks ago. The detective gets your report tonight.' };
  if (/guard/.test(w)) return { lead: 0, short: 'registered, no record.', line: 'registered to a licensed security guard, no record. It waits in property for him with proof of ownership.' };
  return { lead: 0, short: 'no record.', line: 'no record. It goes to property as found.' }; }
MB.gun = gun;

// ------------------------------------------------------------------ item 112: the neighbors you know see things
// a regular whose home is this kind of place, in this district, ranked by trust; [] when nobody fits
function neighborFor(c) { const pc = typeof window !== 'undefined' && window.__pc, all = (pc && pc.NPCS) || [], S = MB.H && MB.H.S; if (!S || !c || !c.kind) return null;
  const d = pc && pc.W ? pc.W.did : null, fits = all.filter((n) => !n.cat && n.home === c.kind && (d == null || n.d === d));
  if (!fits.length) return null; fits.sort((a, b) => ((S.npc || {})[b.id] || 0) - ((S.npc || {})[a.id] || 0)); return fits[0]; }
const first = (n) => { const nm0 = String(n.name).replace(/\s*\(.*\)/, ''), p = nm0.replace(/^(Mr|Mrs|Ms|Dr|Sgt|Grandma|Old)\.?\s+/, '').split(' '); return /^(Mr|Mrs|Ms|Dr|Sgt)\.?$/.test(nm0.split(' ')[0]) ? nm0 : p[0]; };
// lines that go before the caller's statement: the neighbor's own account, as much as their trust allows
function neighbor(c, s) { const H = MB.H; if (!H || !s || !s.fix || c.nbw) return null; const n = neighborFor(c); if (!n) return null;
  const h = (H.S.npc || {})[n.id] || 0, nm = first(n); c.nbw = { id: n.id, h };
  if (h < 2) return [['narr', rnd([nm + ' watches from across the way, then goes back inside.', nm + ' looks over, sees the uniform, and finds something else to do.', nm + ' was out here a minute ago. Not now.'])]];
  const fix = String(s.fix), F = fix.charAt(0).toUpperCase() + fix.slice(1);
  const out = [['narr', rnd([nm + ' comes over before you can start.', nm + ' waves you down on the way in.', nm + ' is already walking over.'])],
    [n.id, rnd(['I saw some of it. ' + F + '. I\'m sure of that much.', 'I was right there. ' + F + ', I\'d swear to it.', 'Write this down. ' + F + '. I had a good look.', F + '. I saw that part clear as day.']), { ks: { topic: 'witness' } }]];
  if (h >= 5) { const spot = rnd(['behind the laundromat', 'by the bus shelter on Bay St', 'past the corner store', 'through the lot off Oak Ave']);
    out.push([n.id, rnd(['And I\'ve seen that one before. Cuts through ' + spot + ' most nights.', 'Same one as last week, I think. Goes ' + spot + ' after dark.', 'They come by here a lot. Always ' + spot + '.'])],
      ['fx', () => { H.CASE.note(n.name + ' saw it at ' + (c.where || 'the scene') + ': ' + fix + ', and has seen them before, ' + spot + '.'); H.CASE.evid('witness', n.name + ': "' + F + '." Seen before ' + spot + '.', n.name, c.where || ''); H.stat('nbLead'); H.award(8, 'a lead from a neighbor who trusts you'); return []; }]); }
  H.stat('nbWit'); return out; }
MB.neighbor = neighbor;

// ------------------------------------------------------------------ item 251: what each partner is good at on calls
// Walsh takes the radio in a foot chase when you miss a callout (footchase.js); Park writes the scene notes for you
// (a row in the debrief and an entry in the case file, from callplay.js's close); Castillo watches a tense talk and
// calls the warning sign early (deesc.js: a longer window on it). Trust 70 turns it on; 85 makes it better.
// Loop: partners first -> how calls play. Reads S.vpart and S.pmem (partners.js trust); feeds the foot chase's radio
// discipline, the debrief and case file, and the de-escalation tell window.
export const STRENGTH = { walsh: ['Takes the radio', 'In a foot chase, if you miss a callout, Walsh makes it for you (twice at 85 trust).'],
  park: ['Writes the scene notes', 'After a call scene, Park\'s notes land in your case file and the debrief (more detail at 85 trust).'],
  castillo: ['Calls the warning sign', 'In a tense talk, Castillo calls the warning sign early: a longer window to act on it (longer still at 85 trust).'] };
function ps(k) { const S = MB.H && MB.H.S; if (!S || S.vpart !== k) return 0; const t = ((S.pmem || {})[k] || { t: 60 }).t; return t >= 85 ? 2 : t >= 70 ? 1 : 0; }
MB.ps = ps;
// Park's notes, once per call scene: what the scene turned out to be, in his quick list voice
function sceneNotes(c, what, good) { const H = MB.H, lv = ps('park'); if (!H || !lv || !c || c.parkN) return; c.parkN = 1; const w = c.where || 'the scene', t = String(what || 'what we found').replace(/\.$/, '');
  const line = lv === 2 ? rnd(['Times, names, what we saw. ', 'Wrote it all down. Twice. ', 'Got it. All of it. ']) + w + ': ' + t + (good ? '. Clean.' : '. Worth a second look.') : 'Notes from ' + w + ': ' + t + '.';
  H.CASE.note('Ofc. Park\'s notes. ' + line); (c.mbRows = c.mbRows || []).push(['📝', 'Park\'s notes', 0, 0, line]); H.stat('parkNotes'); H.award(lv === 2 ? 10 : 6, 'case file: Park\'s scene notes'); }
MB.sceneNotes = sceneNotes;

// ------------------------------------------------------------------ item 302: review on the due day
// A fact you fixed comes back on a spacing schedule (learn.js SPACING). Answered right on its due day (within a day of
// coming due) it pays 15 RP and a buzz; a day or more late, 5. Your Path glows with how many are due.
// Loop: learning as play -> your career grows. Reads learn.js's review timing (LH.review); feeds RP (Study track) and
// Your Path. Cheap: one call per review answer.
function review(id, when) { const H = MB.H; if (!H || !when) return; H.stat(when === 2 ? 'rvOnDay' : 'rvLate'); setTimeout(() => { H.award(when === 2 ? 15 : 5, when === 2 ? 'study: a fact reviewed on its due day' : 'study: a late review'); if (when === 2) H.PREM.buzz('confirm'); }, 1800); }
MB.review = review;
// ------------------------------------------------------------------ item 305: quote the book in court
// On redirect, the first law point can be quoted instead of answered: the rule as the book has it, beside the same rule
// with one word turned (may for must, before for after) or its last clause dropped. Word for word wins the point
// outright; one word off wins half of it. Loop: learning as play -> the city remembers (the verdict). Reads the fact
// text (learn.js) and recall.js's near-miss pairs; feeds court.js's law score.
const NMAP = new Map(); NEAR.forEach(([a, b]) => { NMAP.set(a, b); if (!NMAP.has(b)) NMAP.set(b, a); });
function quote(q) { const t = q && q.fact; if (!t || t.split(' ').length > 34) return null; const w = t.split(' '), swaps = [];
  w.forEach((x, i) => { const m = /^([A-Za-z]+)(.*)$/.exec(x); if (m && NMAP.has(m[1].toLowerCase())) swaps.push([i, m]); });
  if (!swaps.length) return null; const turn = ([i, m]) => { const v = w.slice(), r = NMAP.get(m[1].toLowerCase()); v[i] = (/^[A-Z]/.test(m[1]) ? r.charAt(0).toUpperCase() + r.slice(1) : r) + m[2]; return v.join(' '); };
  const opts = [{ t: t, v: 2 }, { t: turn(swaps[0]), v: 1 }];
  if (swaps.length > 1) opts.push({ t: turn(swaps[swaps.length - 1]), v: 1 }); else { const c = t.lastIndexOf(', '); if (c > t.length / 2) opts.push({ t: t.slice(0, c) + '.', v: 1 }); }
  return { fid: q.fid, opts: opts.map((o) => ({ t: '"' + o.t.replace(/\.$/, '') + '."', v: o.v })).sort(() => Math.random() - .5) }; }
MB.quote = quote;

// ------------------------------------------------------------------ item 136: the monthly range qualification
// Once a month (and the shift after a miss, for the remedial), once you know three Safety facts, the range master's
// invite comes as one chip through the beat queue, never on a call. qual.js loads only when you take it.
let qOff = -1;
function qualTick() { const H = MB.H, S = H && H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.late || (mock() && !opt('qual'))) return;
  const sh = pc.MEM ? pc.MEM.shiftNo : 0, Q = S.qual || {}, month = new Date().toISOString().slice(0, 7), due = Q.m !== month || (Q.rem && Q.remSh !== sh);
  if (!due) return judgeTick(S, pc, sh); if (qOff === sh || Object.keys(S.facts || {}).filter((k) => { const f = pc.L && pc.L.factById ? pc.L.factById(k) : null; return f && f.les === 0; }).length < 3) return;
  qOff = sh; H.PACE.beat(() => pc.late.ackChip('🎯 Range: qualify for the month', () => openQ()), { key: 'qual' }); }
// item 276: the judgment simulator's invite, every third shift once two Deadly Force facts are known (never the shift the
// range calls), rotating its scenarios; judge.js loads only when you take it
let jOff = -1;
function judgeTick(S, pc, sh) { const J = S.jsim || {}; if (jOff === sh || qOff === sh || (J.sh != null && sh - J.sh < 3)) return;
  if (Object.keys(S.facts || {}).filter((k) => { const f = pc.L && pc.L.factById ? pc.L.factById(k) : null; return f && f.les === 1; }).length < 2) return;
  jOff = sh; MB.H.PACE.beat(() => pc.late.ackChip(J.re ? '🖥 Sim room: Vance\'s score is still on the screen. Rematch' : '🖥 Sim room: a judgment scenario', () => openJ(J.re)), { key: 'jsim' }); } /* item 296: the rematch, on the scenario he beat you on */
function openJ(id) { const H = MB.H, S = H.S, pc = window.__pc; S.jsim = S.jsim || { best: {} }; S.jsim.sh = pc.MEM ? pc.MEM.shiftNo : 0;
  import('./judge.js').then((m) => { css(); const n = S.jsim.n || 0, sim = (id && m.SIMS.find((x) => x.id === id)) || m.SIMS[n % m.SIMS.length]; m.openJudge(H, sim, () => {}); }).catch(() => {}); }
MB.judge = openJ;
function openQ() { const H = MB.H, S = H.S; if (S.qual && S.qual.rem) { S.qual.remSh = window.__pc.MEM ? window.__pc.MEM.shiftNo : 0; }
  import('./qual.js').then((m) => { css(); m.openQual(H, () => {}); }).catch(() => {}); }
MB.qual = openQ;
// ------------------------------------------------------------------ items 172 and 175: a prevention survey pushes the front
// From the case file's front board (one button, only in the district you're in, once a shift): a block drawn as a
// survey sheet. Mark what invites trouble (a dead light, a hedge over the windows, a broken latch, a dumpster against
// the fence) and leave what helps (a bench facing the street, a bike rack in view of the counter). Report it: two or more
// right marks push the district's front back a step (the same clock calls and portents fill), block trust goes up, the
// fixes are done by next shift (dispatch says so), and for three shifts the call mix leans toward people asking for help
// (patrolcalls.js cityTone, item 173). Loop: the city remembers. Reads fronts.js; feeds the front clock, block trust, the
// case file, RP and the call mix.
export const SPOTS = [['light', 'The light over the side door is out', 1, 'a new light over the side door'], ['hedge', 'The hedge has grown over the front windows', 1, 'the hedge trimmed below the windows'],
  ['latch', 'The back gate\'s latch is broken', 1, 'a new latch on the back gate'], ['dump', 'A dumpster is pushed against the fence', 1, 'the dumpster moved off the fence'],
  ['alley', 'The alley has no line of sight from the street', 1, 'a mirror at the alley mouth'], ['bench', 'A bench faces the street', 0, 'A bench means somebody watching the street. That helps.'],
  ['rack', 'The bike rack is in view of the counter', 0, 'A rack the clerk can see is a rack nobody works on.'], ['plant', 'Low planters line the sidewalk', 0, 'Low planters keep sight lines open. Those help.']];
// the block the survey sheet is about, drawn in code: a corner store with its side door, windows, back gate, fence and
// alley, the street in front. Each spot on the sheet has its place here and its number; marking one rings it in gold.
// Lit from the upper left, ink outline, nothing borrowed. Only the spots this sheet asks about are drawn.
const SVSPOT = { light: [150, 52], hedge: [92, 96], latch: [262, 70], dump: [300, 108], alley: [228, 120], bench: [72, 150], rack: [170, 150], plant: [120, 166] };
function blockSVG(keys) { const k = new Set(keys), ink = 'stroke="rgba(12,16,28,.5)" stroke-width="1.5"', part = (x, svg) => (k.has(x) ? '<g class="svP" data-p="' + x + '">' + svg + '</g>' : '');
  return '<svg class="svBlock" viewBox="0 0 340 190" aria-hidden="true"><defs><linearGradient id="svW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9b48e"/><stop offset="1" stop-color="#8d7a5c"/></linearGradient></defs>' +
    '<rect width="340" height="190" fill="#24304a"/><rect y="136" width="340" height="54" fill="#3a4560"/><rect y="132" width="340" height="6" fill="#59647d"/>' +
    '<path d="M40 40h170v92H40z" fill="url(#svW)" ' + ink + '/><path d="M40 40h170l-6-10H46z" fill="#e2d2ae" ' + ink + '/><rect x="60" y="78" width="60" height="34" fill="#2a3b5e" ' + ink + '/><rect x="140" y="62" width="22" height="50" fill="#4b3a2a" ' + ink + '/>' +
    '<path d="M210 60h110M210 60v72M320 60v72" fill="none" stroke="#8c94a8" stroke-width="2"/><path d="M214 66h102M214 84h102M214 102h102M214 120h102" stroke="#6b7387" stroke-width="1"/>' +
    part('light', '<circle cx="151" cy="56" r="5" fill="#3b4357" ' + ink + '/><path d="M146 52h10" stroke="#1d2333" stroke-width="2"/>') +
    part('hedge', '<path d="M54 116c0-26 14-38 36-38s38 12 36 38z" fill="#2f6b3e" ' + ink + '/><path d="M64 98c8-8 22-10 34-4" stroke="#4c9a5e" stroke-width="2" fill="none"/>') +
    part('latch', '<rect x="250" y="64" width="26" height="68" fill="none" stroke="#a5acbc" stroke-width="2.5"/><path d="M276 92l8 6" stroke="#f59e0b" stroke-width="3"/>') +
    part('dump', '<path d="M284 98h34v32h-34z" fill="#2f5d4c" ' + ink + '/><path d="M282 98h38l-4-8h-30z" fill="#3f7a63" ' + ink + '/>') +
    part('alley', '<path d="M210 132l18-72h12l-6 72z" fill="#141a29" opacity=".85"/>') +
    part('bench', '<path d="M54 148h36v5H54zM58 153v8M86 153v8M54 142h36v3H54z" fill="#8a6a44" ' + ink + '/>') +
    part('rack', '<path d="M156 160v-12a6 6 0 0 1 12 0v12M172 160v-12a6 6 0 0 1 12 0v12" fill="none" stroke="#a5acbc" stroke-width="2.5"/>') +
    part('plant', '<path d="M104 160h32v10h-32z" fill="#6b5a44" ' + ink + '/><path d="M108 160c2-6 8-8 12-4 4-6 10-4 12 4" fill="#3f8a52"/>') +
    keys.map((x, i) => (SVSPOT[x] ? '<g class="svN" data-p="' + x + '"><circle cx="' + SVSPOT[x][0] + '" cy="' + (SVSPOT[x][1] - 22) + '" r="8" fill="#0b1630" stroke="#f5b800" stroke-width="1.5"/><text x="' + SVSPOT[x][0] + '" y="' + (SVSPOT[x][1] - 18.5) + '" text-anchor="middle" font-size="10" fill="#f5b800" font-family="Meridian, sans-serif">' + (i + 1) + '</text></g>' : '')).join('') + '</svg>'; }
// a sheet never opens over a conversation or scene (time and place): it waits until the dialogue box is closed
export function whenFree(fn, tries) { const d = typeof document !== 'undefined' && document.getElementById('dlg'), busy = (d && !d.hidden) || (typeof document !== 'undefined' && document.querySelector('.gunG.in'));
  if (!busy) return fn(); if ((tries | 0) > 2400) return; setTimeout(() => whenFree(fn, (tries | 0) + 1), 500); } /* waits out a long talk (it gave up after two minutes, and the sheet you asked for never came) */
function survey(d) { if (typeof document !== 'undefined') { if (document.querySelector('.svG')) return; /* one sheet at a time */ const dl = document.getElementById('dlg'); if ((dl && !dl.hidden) || document.querySelector('.gunG.in')) return whenFree(() => survey(d)); } const H = MB.H, S = H.S, pc = window.__pc, sh = pc.MEM ? pc.MEM.shiftNo : 0; if ((S.survey = S.survey || {})[d] === sh) return; css();
  const pick = SPOTS.filter((x) => x[2]).sort(() => Math.random() - .5).slice(0, 4).concat(SPOTS.filter((x) => !x[2]).sort(() => Math.random() - .5).slice(0, 2)).sort(() => Math.random() - .5), mark = {};
  const el = document.createElement('div'); el.className = 'gunG svG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Prevention survey');
  el.innerHTML = '<div class="ggBox"><small>PREVENTION SURVEY · ' + H.esc(String(pc.W && pc.W.D ? pc.W.D.name : 'your beat').toUpperCase()) + '</small><h3>What on this block invites trouble?</h3><p>Mark what makes it easy to hide, get in or go unseen. Leave what helps.</p>' + blockSVG(pick.map((x) => x[0])) + '<div class="ggOpts">' +
    pick.map((x, i) => '<button type="button" data-sv="' + x[0] + '" aria-pressed="false"><b style="color:#f5b800">' + (i + 1) + '</b> ' + H.esc(x[1]) + '</button>').join('') + '</div><div class="ggOut"></div><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button><button type="button" class="svGo">Report it</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const q = (x) => el.querySelector(x), close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 220); };
  el.querySelectorAll('[data-sv]').forEach((b) => b.onclick = () => { const k = b.dataset.sv; mark[k] = !mark[k]; b.setAttribute('aria-pressed', String(!!mark[k])); b.style.borderColor = mark[k] ? '#f5b800' : ''; b.style.background = mark[k] ? '#2a3a66' : ''; el.querySelectorAll('.svBlock [data-p="' + k + '"]').forEach((g) => { g.classList.toggle('on', !!mark[k]); const c = g.querySelector('circle'), t = g.querySelector('text'); if (c && t) { c.setAttribute('fill', mark[k] ? '#f5b800' : '#0b1630'); t.setAttribute('fill', mark[k] ? '#0b1630' : '#f5b800'); } }); /* the spot rings on the picture */ H.beep(mark[k] ? 660 : 440, .05, 'triangle', .03); H.PREM.buzz('touch'); });
  q('.ggLeave').onclick = close;
  q('.svGo').onclick = () => { const right = pick.filter((x) => x[2] && mark[x[0]]), wrong = pick.filter((x) => !x[2] && mark[x[0]]), missed = pick.filter((x) => x[2] && !mark[x[0]]); S.survey[d] = sh;
    const ok = right.length - wrong.length >= 2; q('.ggOpts').innerHTML = ''; q('.svGo').remove(); q('.ggLeave').textContent = 'Back to patrol';
    q('p').innerHTML = right.length + ' of ' + (right.length + missed.length) + ' found' + (wrong.length ? ' · ' + H.esc(wrong.map((x) => x[3]).join(' ')) : '') + (missed.length ? '<br>Missed: ' + H.esc(missed.map((x) => x[1].toLowerCase()).join('; ')) + '.' : '');
    q('.ggOut').innerHTML = ok ? '<span class="ggStamp">REPORTED · FIXES ORDERED</span>' : 'Not enough here to order fixes. Try another block next shift.';
    if (ok) { S.prevent = S.prevent || {}; S.prevent[d] = sh; { const Pl = pc.P, L = (pc.W ? pc.W.lots : []).filter((l) => l.name && l.door).sort((u, v) => Math.hypot(u.door[0] - Pl.x, u.door[1] - Pl.y) - Math.hypot(v.door[0] - Pl.x, v.door[1] - Pl.y))[0]; (S.svFix = S.svFix || []).push({ d, sh, fix: right.map((x) => x[3]), at: L ? L.name : null, x: L ? L.door[0] + .5 : null, y: L ? L.door[1] + .5 : null }); } /* where, so the fixes show on the map */ while (S.svFix.length > 6) S.svFix.shift();
      H.CASE.note('Prevention survey: reported ' + right.map((x) => x[1].toLowerCase()).join('; ') + '.'); H.stat('survey'); H.saveS();
      try { pc.UC.FR.bump(d, -1, 'your survey'); } catch (e) {} try { pc.blockTrust(1); } catch (e) {} H.PREM.buzz('moment');
      q('.ggLeave').onclick = () => { close(); H.award(5 * right.length, 'community: a prevention survey'); }; } else H.saveS(); };
}
MB.survey = survey;
// once a shift: the fixes from last shift's survey are done, and the call mix's lean is said on the air (item 173)
let toneSh = -1;
function cityTick() { const H = MB.H, S = H && H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.late || !pc.W || mock()) return; const sh = pc.MEM ? pc.MEM.shiftNo : 0, d = pc.W.did;
  const f = (S.svFix || []).find((x) => x.d === d && x.sh < sh && !x.done); if (f) { f.done = 1; H.saveS(); H.PACE.beat(() => pc.late.radio('Dispatch', 'Public works says ' + f.fix.slice(0, 2).join(' and ') + ' went in on your beat. Thanks for the survey.'), { key: 'svfix' }); return; }
  if (toneSh === sh) return; const tn = tone(); if (Math.abs(tn) < .5) return; toneSh = sh;
  H.PACE.beat(() => pc.late.radio('Dispatch', tn > 0 ? rnd(['Your district\'s been calling for help more than for trouble lately. Nice to hear.', 'Mostly folks asking for a hand on your beat tonight. That\'s your doing.']) : rnd(['Lot of trouble calls out of your district lately. People there stopped expecting much.', 'Your beat\'s been noisy. Disturbances, mostly. Somebody should check on those blocks.'])), { key: 'tone' }); }
// how the district feels about you, -1 (neglected) to 1 (trusting): block trust, plus prevention work there lately
function tone() { const S = MB.H && MB.H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.W) return 0; const d = pc.W.did, t = (S.trust || {})[d], pv = (S.prevent || {})[d], sh = pc.MEM ? pc.MEM.shiftNo : 0;
  const v = (t == null ? 0 : (t - 50) / 40) + (pv != null && sh - pv <= 3 ? .35 : 0); return Math.max(-1, Math.min(1, Math.abs(v) < .2 ? 0 : v)); }
MB.tone = tone;

// ------------------------------------------------------------------ item 171: the problem-solving project (sara.js, lazy)
// The front board's second button, once you've done a prevention survey somewhere: scan, analyze and respond, assess.
// What stays loaded is small: the button, the call mix it quiets, the ID card line, the map marks and one nudge a stage.
const saraSh = () => (typeof window !== 'undefined' && window.__pc && window.__pc.MEM ? window.__pc.MEM.shiftNo : 0);
function saraStage(S, d) { const P = S.sara; if (!P || P.d !== d || P.done) return 'scan'; const sh = saraSh(); if (P.stage === 'analyze') return sh > P.sh ? 'analyze' : null; if (P.stage === 'assess') return sh >= P.sh + 2 ? 'assess' : null; return null; }
MB.saraBtn = (d, e) => { const S = MB.H && MB.H.S; if (!S || !Object.keys(S.survey || {}).length) return ''; const P = S.sara, live = P && !P.done, st = saraStage(S, d);
  if (live && P.d !== d) return ''; if (!st) return '<small class="saWait">Problem-solving project: ' + e(P.stage === 'analyze' ? 'look for the cause next shift' : 'the numbers come back in ' + Math.max(1, P.sh + 2 - saraSh()) + ' shift' + (P.sh + 2 - saraSh() > 1 ? 's' : '')) + '</small>';
  return '<button type="button" class="ghost frSurvey" data-sara="' + d + '">' + e(st === 'scan' ? 'Start a problem-solving project' : st === 'analyze' ? 'Project: look for the cause' : 'Project: did it work?') + '</button>'; };
// the calls a solved project stopped: dispatch passes them over in that district (a plan in place quiets them while it runs)
MB.quiet = () => { const S = MB.H && MB.H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.W) return null; const d = pc.W.did, out = [];
  for (const w of (S.sara && S.sara.won) || []) if (w.d === d) out.push(w.fam); const P = S.sara; if (P && !P.done && P.stage === 'assess' && P.d === d && P.resp !== 1 && saraSh() - P.sh <= (P.resp === 0 ? 9 : 1)) out.push(P.fam); return out.length ? out : null; };
// the qualification bar worn over the pocket (item 136): a pin with a target and one bar per level, gold, silver, bronze
export function qualBadge(b, w) { const k = { Expert: [3, '#e3b341', '#7a5a12'], Sharpshooter: [2, '#cbd5e1', '#64748b'], Marksman: [1, '#d08b4a', '#6b3f17'] }[b]; if (!k) return ''; let bars = '';
  for (let i = 0; i < k[0]; i++) bars += '<rect x="' + (25 + i * 7) + '" y="6" width="4" height="12" rx="1" fill="' + k[1] + '" stroke="' + k[2] + '"/>';
  return '<svg class="qBadge" viewBox="0 0 48 24" width="' + (w || 40) + '" height="' + ((w || 40) / 2) + '" role="img" aria-label="' + b + ' qualification bar"><rect x="1" y="3" width="46" height="18" rx="4" fill="#13244a" stroke="rgba(12,16,28,.5)" stroke-width="1.5"/>' +
    '<circle cx="12" cy="12" r="7" fill="none" stroke="' + k[1] + '" stroke-width="2"/><circle cx="12" cy="12" r="2.6" fill="' + k[1] + '"/><path d="M4 5h40" stroke="rgba(255,255,255,.18)"/>' + bars + '</svg>'; }
MB.id = () => idBits() + (C14 ? C14.ribId() : ''); /* 140: the ribbon rack on its own line (career14.js) */
const idBits = () => { const S = MB.H && MB.H.S, n = ((S && S.sara && S.sara.won) || []).length; return (S && S.qual && S.qual.b ? ' ' + qualBadge(S.qual.b, 34) : '') + (n ? ' · 🧩 ' + n + ' problem' + (n > 1 ? 's' : '') + ' solved' : '') + (S && S.stamps ? ' · <a href="#" data-stamps>🛂 ' + Object.keys(S.stamps).length + ' stamps</a>' : ''); };
// the map: what your surveys got fixed and the spots your projects turned around, in the district you're in
MB.marks = (add) => { const S = MB.H && MB.H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.W) return; const d = pc.W.did;
  for (const f of S.svFix || []) if (f.d === d && f.done && f.x != null) add('note', f.x, f.y, 'Fixed: ' + f.fix[0] + (f.fix.length > 1 ? ' and ' + (f.fix.length - 1) + ' more' : ''), '#86efac');
  { const D = (S.camReg || {})[d] || {}; for (const k in D) { const [bx, by] = k.split(',').map(Number); add('note', bx * 11 + 7.5, by * 11 + 7.5, 'Camera registry: ' + D[k].who, '#93c5fd'); } } /* 73 */
  { const C = S.chain; if (C && C.st === 'ret' && C.d === d && C.x != null) add('note', C.x, C.y, 'Return ' + C.items + ' to the ' + String(C.vic).toLowerCase(), '#f5b800'); } /* 92: where to walk */
  { const sh = shNow(); for (const v of S.canv || []) if (v.d === d && sh - v.sh <= 2) v.ds.forEach((x) => add('note', x.x, x.y, 'Canvass' + (v.w ? ' at ' + v.w : '') + ': ' + x.k, CVH[x.k] || '#94a3b8', true)); } /* 83 (mech-k's note): the canvass as you worked it, for three shifts */
  if (ME) ME.marks(S, d, add); const W = (S.sara && S.sara.won) || []; for (const w of W) if (w.d === d) { const l = pc.W.lots.find((x) => x.name === w.at && x.door); if (l) add('note', l.door[0] + .5, l.door[1] + .5, 'Problem solved: ' + w.fix, '#86efac'); } };
function saraTick() { const H = MB.H, S = H && H.S, pc = typeof window !== 'undefined' && window.__pc, P = S && S.sara; if (!P || P.done || !pc || !pc.late || !pc.W || pc.W.did !== P.d || mock()) return; const st = saraStage(S, P.d);
  if (!st || P.told === P.stage) return; P.told = P.stage; H.saveS(); H.PACE.beat(() => pc.late.radio('Dispatch', st === 'analyze' ? 'About ' + P.at + ': the reports are on your case file when you get a minute. See what they share.' : 'Your project at ' + P.at + ': the numbers are in. Case file, front board.'), { key: 'sara' }); }

// ------------------------------------------------------------------ items 76, 107, 108 (mech-d): hooks; the words are in mechd.js
// 76: every arrest on a call asks the Miranda question once he is in the back seat (warrant service and pursuits ask
// their own). The answer goes to the court case through mirSet/mirTake, so the court reads it whichever flow asked.
let MIRP = null, MD = null; const md = () => (MD ? Promise.resolve(MD) : import('./mechd.js').then((m) => (MD = m)));
MB.mirSet = (v) => { MIRP = { v, t: Date.now() }; };
MB.mirTake = () => { const m = MIRP; MIRP = null; return m && Date.now() - m.t < 6e5 ? m.v : undefined; };
MB.mir = (c) => { if (!c || c.ops || c.pursuit || /^Pursuit/.test(c.title || '')) return []; let D = null;
  return [['wait', (res, resume) => { md().then((m) => { D = m; resume(); }).catch(resume); }], ['fx', () => (D ? D.miranda(MB.H, c) : [])]]; };
// 107: a regular who told you something a shift ago may check whether you listened (once a shift, at most). The check
// takes that talk through the weave's 'talk' beat, the same way a text or a birthday does. 110: on a shift without one,
// a regular who sells food may offer it free for the uniform (mechd.js freebie).
function memTalk(r, sid) { const H = MB.H, S = H && H.S, n = r && r.n, pc = window.__pc; if (!S || !n || n.cat || !pc || !pc.MEM) return null; const now = pc.MEM.shiftNo;
  if (!ME && (S.npc || {})[n.id] >= 1) me().catch(() => {}); /* one heart: greet by name (116) */ const mt = () => (ME ? ME.talk(H, n, sid, now) : null);
  if (!MD) { if ((S.npc || {})[n.id] >= 1 || ((S.beats || {}).cool || {})[n.id] != null) md().catch(() => {}); return mt(); }
  return MD.apology(H, n, sid, now) || memAsk(H, S, n, sid, now) || mt() || MD.freebie(H, n, sid, now, mock() ? opt('freebie') : 1); }
// 109, 114, 115 (mech-e): wants you help with, introductions, a referral for a repeat offender; the words are in meche.js
let ME = null; const me = () => (ME ? Promise.resolve(ME) : import('./meche.js').then((m) => (ME = m)));
MB.meReady = () => !!ME;
MB.refer = (c) => { const S = MB.H && MB.H.S, r = S && c && c.rep && (S.reps || {})[c.rep.id]; if (!r || c.rep.stage !== 1 || r.refO || (mock() && !opt('refer'))) return [];
  return [['wait', (res, resume) => { me().then(() => resume()).catch(resume); }], ['fx', () => (ME ? ME.refer(MB.H, c) : [])]]; };
// 130: a friend with the right skill, once a week, from the scene (only once someone is at five hearts)
// returns the lines that replace the choice: the offer, then the choice (the fitting way marked if they helped)
MB.skill = (c, fam, ch) => { const S = MB.H && MB.H.S; if (!S || !ch || !Array.isArray(ch[1]) || !ch[1].some((o) => o.good) || !Object.values(S.npc || {}).some((v) => v >= 5) || (mock() && !opt('skill'))) return null;
  return [['wait', (res, resume) => { me().then(() => resume()).catch(resume); }], ['fx', () => (ME ? ME.skill(MB.H, c, fam, ch) : [])], ['fx', () => [c.skMk ? ['choice', ch[1].map((o) => (o.good ? Object.assign({}, o, { t: '💛 ' + o.t }) : o))].concat(ch.slice(2)) : ch]]]; };
function meTick() { const S = MB.H && MB.H.S; if (!S) return; if (!ME) { const w = Object.values(S.want || {}).some((x) => x.st === 'filed' || x.st === 'done') || Object.values(S.intro || {}).some((x) => x.st === 'met') || Object.values(S.reps || {}).some((x) => x.ref && !x.ref.told) || Object.values(S.rideA || (S.ride && typeof S.ride === 'object' ? S.ride : {})).some((x) => x.st === 'yes') || Object.keys(S.welf || {}).length || Object.keys(S.bw || {}).length; if (w) me().catch(() => {}); return; } ME.tick(MB.H); }
function memAsk(H, S, n, sid, now) { if (!MD.has(n.id) || ((S.heart || {})[n.id] == null ? -1 : S.heart[n.id]) < 2) return null; const M = (S.mq = S.mq || {}), m = M[n.id];
  if (!m) { M[n.id] = { sh: now, miss: 0 }; H.saveS(); return null; } /* they told you this shift; they ask on a later one */
  if (m.done || now <= m.sh || S.mqSh === now || (mock() && !opt('memq')) || (!opt('memq') && Math.random() > .45)) return null;
  return MD.memq(H, n, sid); }
// 111: a resource card before you leave a call where someone needs more than tonight (the words and the follow-up in mechd.js)
const CARD_FAMS = new Set(['domestic', 'intox', 'trespass', 'fraud', 'neighbors', 'shoplift']);
MB.card = (c, fam, whoF, ok) => { const S = MB.H && MB.H.S; if (!S || !CARD_FAMS.has(fam) || (mock() && !opt('cards')) || (((S.stat || {}).cardRight || 0) >= 3 && Math.random() < .4)) return []; let D = null;
  return [['wait', (res, resume) => { if (!ok()) { resume(); return; } md().then((m) => { D = m; resume(); }).catch(resume); }], ['fx', () => (D && ok() ? D.card(MB.H, c, fam, whoF(D.NEED[fam][1])) : [])]]; };
function cardTick() { const H = MB.H, S = H && H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !(S.rcards || []).some((x) => !x.told) || !pc || !pc.late || !pc.MEM || (mock() && !opt('cards'))) return; if (!MD) { md().catch(() => {}); return; } MD.cardFollow(H); }
MB.memTalk = memTalk; MB.mdReady = () => !!MD;
// 108: the trust ladder on each regular's journal card: what each step of trust brings, the next one named, the rest grey
const LAD = [[1, 'Tips on the street'], [2, 'The detail a caller gets wrong'], [3, 'A gift and their family story'], [5, 'A lead for your case file'], [6, 'What they don\'t tell people']];
// 108: Your Path names the regular here who is one heart from their next step (what that heart opens)
MB.ladNext = (d) => { const S = MB.H && MB.H.S, pc = typeof window !== 'undefined' && window.__pc; if (!S || !pc || !pc.NPCS) return ''; let best = null;
  for (const n of pc.NPCS) { if (n.d !== d || n.cat) continue; const f = (S.npc || {})[n.id] || 0, nx = f > 0 && LAD.find((s) => f < s[0]); if (nx && nx[0] - f === 1 && (!best || nx[0] > best[1][0])) best = [n, nx]; }
  return best ? ' ' + best[0].name + ' is one heart from ' + best[1][1].charAt(0).toLowerCase() + best[1][1].slice(1) + '.' : ''; };
MB.lad = (n, f) => { const nx = LAD.find((s) => f < s[0]), F = FAMILY[n.id], fm = F && (MB.H.S.fam || {})[n.id]; return (ME ? ME.card(MB.H.S, n) : '') + (F && (fm || f >= 4) ? '<span class="tFam" style="display:block;font-size:.68rem;margin-top:3px;color:' + (fm ? '#f5d36b' : '#a5b0c7') + '">' + (fm ? '✓ ' + F[2] + ' Family friend · you\'ve met ' + F[0] + ', ' + F[1] + '.' : '🏠 Next · meet ' + F[0] + ', ' + F[1] + ', to open the last part of the story.') + '</span>' : '') + '<span class="tLad" style="display:flex;flex-wrap:wrap;gap:3px;margin:3px 0 0;font-size:.68rem">' + LAD.map((s) => '<span class="tl" style="padding:1px 6px;border-radius:8px;border:1px solid ' + (f >= s[0] ? '#f5b80088;color:#f5d36b' : s === nx ? '#a5b0c7;color:#eef2fa' : '#13244a;color:#a5b0c766') + '">' + (f >= s[0] ? '✓ ' : s === nx ? 'Next · ' : '') + s[1] + ' · ' + s[0] + '💛</span>').join('') + '</span>'; };

// 128 (mech-f): a dispatcher who knows you: a quiet button at roll call, a line on the CAD card, calls held longer (words in mechf.js)
let MF = null; const mf = () => (MF ? Promise.resolve(MF) : import('./mechf.js').then((m) => (MF = m)));
const dspR = (S, d) => ((S && S.dspF) || {})[d] || {}; const shNow = () => { const p = typeof window !== 'undefined' && window.__pc; return p && p.MEM ? p.MEM.shiftNo : 0; };
MB.roll = (d, after) => { const S = MB.H && MB.H.S, r = dspR(S, d), now = shNow(); if (!S) return; { const sc = MB.rcScr(), q0 = sc && document.querySelector('#modal .qAct'); if (q0) q0.insertAdjacentHTML('beforebegin', '<p class="fact rcLetter">📬 <b>' + MB.H.esc(sc[0]) + ':</b> ' + MB.H.esc(sc[1]) + '<br><i>' + MB.H.esc(sc[2]) + '</i></p>'); } /* 120 */ { const sn = C11 && C11.rollNote(MB.H), q1 = sn && document.querySelector('#modal .qAct'); if (q1) q1.insertAdjacentHTML('beforebegin', '<p class="fact rcLetter">🧑‍✈️ <b>' + MB.H.esc(sn[0]) + ':</b> ' + MB.H.esc(sn[1]) + '<br><i>' + MB.H.esc(sn[2]) + '</i></p>'); } /* items 40+49: the sergeant remembers you asked her out */ { const sg = C14 && C14.rollLine(), q2 = sg && document.querySelector('#modal .qAct'); if (q2) q2.insertAdjacentHTML('beforebegin', '<p class="fact rcLetter">📋 <b>' + MB.H.esc(sg[0]) + ':</b> ' + MB.H.esc(sg[1]) + '<br><i>' + MB.H.esc(sg[2]) + '</i></p>'); } /* 141: an exact procedure read out */ if (r.lv) mf().catch(() => {}); if ((r.lv || 0) >= 4 || r.sh === now || ((S.stat || {}).shifts || 0) < 2 || (mock() && !opt('dsp'))) return;
  const q = document.querySelector('#modal .qAct'); if (!q || q.querySelector('#mDsp')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.id = 'mDsp'; b.textContent = '🎧 Check in with dispatch'; q.appendChild(b);
  b.onclick = () => { b.disabled = true; mf().then((m) => { try { window.__pc.closeModal(); } catch (e) {} m.dspTalk(MB.H, d, now, after); }).catch(() => { b.disabled = false; }); }; };
const cad0 = (c, esc) => { const S = MB.H && MB.H.S, p = typeof window !== 'undefined' && window.__pc, d = p && p.W ? p.W.did : 0; if (!S || !dspR(S, d).lv) return ''; if (!MF) { mf().catch(() => {}); return ''; } const t = MF.cadLine(S, d, c); return t ? '<div class="ccRow ccDsp"><i>DISPATCH</i><div class="ccW">' + esc(t) + '</div></div>' : ''; };
// prep on the way (item 37, prep.js, lazy): the CAD card of a taken call offers one prep move; the module loads the
// first time one draws and the card's row fills in a moment later. Its buttons answer through one delegated click.
let PRP = null, PRPL = null; const prp = () => PRPL || (PRPL = import('./prep.js').then((m) => (PRP = m)));
MB.cad = (c, esc) => { let r = ''; if (c && (!PRP || !C11) && !c.accepted && ((MB.H.S || {}).calls || 0) >= 6) { prp().catch(() => {}); c11().catch(() => {}); } /* the card that offers the call warms it up */ if (c && c.accepted && !c.ops) { if (PRP) r = PRP.row(MB.H, c, esc); else prp().then(() => { const el = typeof document !== 'undefined' && document.querySelector('.callCard .ccPremR'); if (el && !document.querySelector('.ccPrep') && window.__pc.call === c) el.insertAdjacentHTML('beforebegin', PRP.row(MB.H, c, MB.H.esc)); }).catch(() => {}); } return firstRow(c) + cad0(c, esc) + r; };
// satisfaction 10 (Mech-AH): a quiet FIRST TIME stamp on a kind of call you've never had in this career, so newness is
// felt. Keyed by the nature line before any colon (a traffic stop is one kind whatever the violation); kept in S.fst.
// Story and quick-patrol cards count like any other. The stamp stays on that call's card for as long as it's up.
function firstRow(c) { if (!c || !c.title) return ''; const S = MB.H && MB.H.S; if (!S) return ''; if (c.fst == null) { const k = String(c.title).split(':')[0].trim().toLowerCase().slice(0, 48), F = (S.fst = S.fst || {}); c.fst = !F[k] && (S.calls || 0) >= 1 ? 1 : 0; F[k] = 1; { const d = (globalThis.__pc && globalThis.__pc.W || {}).did; if (d != null) { const D = (S.fstD = S.fstD || {}); (D[d] = D[d] || {})[k] = 1; } } /* per district too (satisfaction 8, game.js spreadT) */ if (c.fst) { S.stat = S.stat || {}; S.stat.fstN = (S.stat.fstN || 0) + 1; } }
  if (c.fst && typeof document !== 'undefined') setTimeout(() => { const t = document.querySelector('#callCard .ccT'); if (t && !t.querySelector('.ccFirst')) t.insertAdjacentHTML('beforeend', ' <span class="ccFirst" style="display:inline-block;vertical-align:middle;margin-left:6px;padding:1px 5px;border:1px solid rgba(233,196,106,.6);border-radius:3px;color:#e9c46a;font:700 12px Meridian,system-ui;letter-spacing:.06em;transform:rotate(-2deg)">FIRST TIME</span>'); }, 0); /* beside the nature line, taking no row of its own */
  return ''; }
// your call for the shift is the call card (reach.js, item 62): the calls dispatch can send lean to kinds still blank
MB.ccLean = (pool) => { const S = MB.H && MB.H.S; if (!S || S.focusK !== 'cc') return null; const C = S.ccard || {}; return pool.filter((c) => !C[cadType(c[0])]); };
MB.prepLine = (c) => (PRP && c && c.prep ? PRP.line(MB.H, c) : null);
MB.prepScene = (c, lines) => { if (PRP && c && c.prep) PRP.scene(MB.H, c, lines); };
MB.ptSug = (c, lines) => { if (MB.nick) { try { MB.nick(c, lines, c && c.cid); } catch (e) {} } if (C11) C11.gen(MB.H, c, lines, c && c.cid, 1); if (PRP) PRP.suggest(MB.H, c, lines); }; /* your partner's suggestion on a tough call (item 60) */
MB.prepNote = (S) => (PRP ? PRP.note(S) : null);
// the rest of the Core loop (core11.js, lazy): one hook once a call's lines are built (game.js MB.gen; callplay.js via
// MB.ptSug). Warmed by the same CAD card that warms prep.js
let C11 = null, C11L = null; const c11 = () => C11L || (C11L = import('./core11.js').then((m) => (C11 = m)));
MB.gen = (c, lines, cid) => { if (MB.nick) { try { MB.nick(c, lines, cid); } catch (e) {} } /* the caller says the place's local name (nicknames.js) */ if (C11) C11.gen(MB.H, c, lines, cid); else if (((MB.H.S || {}).calls || 0) >= 6) c11().catch(() => {}); if (C14) { try { C14.gen(c, lines, cid); } catch (e) {} } if (PRP && !c.ftp) PRP.suggest(MB.H, c, lines); }; /* 139/141 (career14.js): the sign-off ride (Castillo only watches: no partner suggestion) and a mastered way's signature move */
let C14 = null; const c14 = () => (C14 ? Promise.resolve(C14) : import('./career14.js').then((m) => (C14 = m.install(MB.H))));
MB.c14 = () => c14(); MB.clog = () => { const c = C14 && C14.c15(); if (c) c.open(); }; MB.clogN = () => { const c = C14 && C14.c15(); return c ? c.count() : 0; }; MB.ribMark = () => (C14 ? C14.ribMark() : null); MB.ftRow = () => (C14 ? C14.pathRow() : ''); /* the extra beat first, so the partner's suggestion sits right before the choice it is about */
MB.words = (d, g, esc) => (C11 ? C11.quote(MB.H, d, g, esc) : null); /* item 57: their words on the debrief */
MB.handoff = (o, u) => (C11 ? C11.handoff(MB.H, o, u) : null); /* item 51 */
MB.c11Rows = () => (C11 ? C11.rows(MB.H) : []); MB.c11Settle = (g) => (C11 ? C11.settle(MB.H, g) : ''); /* the extra beat's debrief row; handling it now rests on the grade (items 40+49) */
if (typeof document !== 'undefined') document.addEventListener('click', (e) => { { const df = e.target && e.target.closest && e.target.closest('[data-dorf]'); if (df) dorPick(df); } const b = e.target && e.target.closest && e.target.closest('[data-prep]'); if (b && PRP) { e.stopPropagation(); PRP.pick(MB.H, window.__pc.call, b.dataset.prep); } });
// 121, 124 (mech-f): the evening menu offers at most one of the youth league or a Coffee with a Cop table, only when due
MB.offOpt = (S) => { if (!MF) { mf().catch(() => {}); return null; } const p = window.__pc, now = shNow(), d = p && p.W ? p.W.did : 0; if (MF.palDue(S, now) && (!mock() || opt('pal'))) return MF.palOpt(S); if (MF.cwcDue(S, d, now) && (!mock() || opt('cwc'))) return MF.cwcOpt(S, d); if (MG && MG.readDue(S, now) && (!mock() || opt('read'))) return MG.readOpt(S); /* 133 */ if (MB.scanOpt && (!mock() || opt('scan'))) return MB.scanOpt(S, now); /* 248, radio12.js */ return null; };
MB.offPlay = (o, next) => o.k === 'scan' && MB.scanPlay ? MB.scanPlay(o, next) : o.k === 'read' ? mg().then((m) => m.readPlay(MB.H, o, shNow(), next)).catch(() => next()) : mf().then((m) => (o.k === 'pal' ? m.palPlay : m.cwcPlay)(MB.H, o, shNow(), next)).catch(() => next());
MB.dspWait = (S) => { const p = typeof window !== 'undefined' && window.__pc, d = p && p.W ? p.W.did : 0; return dspR(S, d).lv >= 2 ? 20 : 0; };

// 120, 125, 134 (mech-g): residents' letters read at roll call, the squad room's mailbox, a helper you thanked (words in mechg.js)
let MG = null; const mg = () => (MG ? Promise.resolve(MG) : import('./mechg.js').then((m) => (MG = m)));
const mailS = () => (MB.H && MB.H.S && MB.H.S.mail) || {};
MB.rcScr = () => { const M = mailS(), q = M.q, now = shNow(), i = q ? q.findIndex((x) => x.sh < now) : -1; if (i < 0) return null; const x = q.splice(i, 1)[0]; MB.H.saveS(); mg().then((m) => m.readOut(MB.H, x)).catch(() => {}); return x.scr; };
MB.mailN = () => { const now = shNow(); return (mailS().box || []).filter((x) => x.n && x.sh < now).length; };
MB.mail = (esc) => { const M = mailS(), now = shNow(), B = (M.box || []).filter((x) => x.sh < now), nw = B.filter((x) => x.n).length; if (!B.length && !M.cmd) return ''; if (nw) setTimeout(() => mg().then((m) => m.mailRead(MB.H)).catch(() => {}), 0);
  return '<h3 class="srH">📬 Your mailbox' + (nw ? ' · ' + nw + ' new' : '') + '</h3>' + (M.cmd ? '<p class="lkSum">🏅 On the board: ' + M.cmd + ' commendation' + (M.cmd > 1 ? 's' : '') + ' from residents' + ((M.pins || []).length ? ' (' + M.pins.slice(-3).map((x) => esc(x[0]) + ', ' + esc(x[1])).join(' · ') + ')' : '') + '</p>' : '') +
    '<div class="srMail" style="display:grid;gap:6px">' + B.slice().reverse().slice(0, 8).map((x) => '<div class="srLet' + (x.n ? ' new' : '') + '" style="background:#efe6cf;color:#1b2338;border-radius:4px;padding:7px 10px;border-left:4px solid ' + (x.n ? '#f5b800' : '#c9bfa5') + ';box-shadow:0 1px 0 rgba(12,16,28,.5)"><p style="margin:0;font-family:\'Meridian Text\',serif">' + esc(x.t) + '</p><small style="color:#4b5368">' + esc(x.who) + (x.n ? ' · new' : '') + '</small></div>').join('') + '</div>'; };
MB.reel = () => { const M = mailS(), n = (M.box || []).length, o = []; if (n) o.push(['📬', n + (n > 1 ? ' letters' : ' letter') + ' from people you helped']); if (M.cmd) o.push(['🏅', M.cmd + (M.cmd > 1 ? ' commendations' : ' commendation') + ' from residents']); return o; };
// 127: the language line's operator is one person you come to know; her notes after the call come in the mailbox (mechg.js)
MB.interp = (base) => { const S = MB.H && MB.H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.sayAs) return base; const I = (S.interp = S.interp || { n: 0 }), sid = p.sayAs('interp', { name: 'Amira Saleh', icon: '📞', role: 'Operator 4471, the language line' });
  const hi = !I.n ? 'Language line, this is Amira, operator 4471. One moment, I\'m bringing in an interpreter for you.' : I.n < 4 ? 'Amira, 4471. It\'s you again, ' + S.cs + '. Interpreter coming on now.' : 'It\'s Amira. I know your voice by now. Your interpreter is on.';
  return [['fx', () => { I.n++; I.due = 1; MB.H.saveS(); return [[sid, hi]]; }]].concat(base); };
// 132: a regular who trusts you (3+ hearts) in this district can vouch for you at a door that won't talk to police (investigate.js)
MB.voucher = () => { const S = MB.H && MB.H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.W || !p.NPCS || (mock() && !opt('vouch')) || (!mock() && Math.random() > .5)) return null;
  const n = p.NPCS.filter((x) => x.d === p.W.did && !x.cat && ((S.npc || {})[x.id] || 0) >= 3).sort(() => Math.random() - .5)[0]; return n ? { id: n.id, name: n.name, first: String(n.name).replace(/^(Mr\.|Ms\.|Mrs\.|Miss|Dr\.|Sgt\.|Coach|Big|Old)\s+/, '').split(' ')[0] } : null; };
MB.vouched = (v, door) => mg().then((m) => m.vouched(MB.H, v, door)).catch(() => {});
// 134: a helper you thanked can turn up on a later tense call in the same district (deesc.js asks at turn two)
MB.helper = () => { const S = MB.H && MB.H.S, p = typeof window !== 'undefined' && window.__pc, now = shNow(), d = p && p.W ? p.W.did : 0; if (!S || (mock() && !opt('helper'))) return null;
  const id = Object.keys(S.helpers || {}).find((k) => { const h = S.helpers[k]; return h.d === d && !h.back && now - h.sh >= 2; }); if (!id) return null; const h = S.helpers[id];
  const t = [h.name + ', who helped you before', h.icon, 'ally', '"Officer? It\'s ' + h.name + '. I know this one from around here. Let me help."', '"' + h.name + ', stand where they can see you. Say their name."', 'They hear a voice they know, and their shoulders come down.', h.name + ' waits a while, then goes back inside.']; t.hid = id; return t; };
MB.deThird = (st, pid, how) => { const t = st.third; if (t.hid) { mg().then((m) => m.helped(MB.H, t.hid, !!st.thirdOk)).catch(() => {}); return; } if (t[2] !== 'ally' || !st.thirdOk || how === 'lose' || (MB.H.S.helpers || {})[pid]) return;
  setTimeout(() => { if (MB.H.ackChip) MB.H.ackChip('Thank ' + t[0].replace(/,.*$/, ''), () => mg().then((m) => m.thank(MB.H, pid, t[0])).catch(() => {})); }, 2600); };

// 72 (mech-j): a fair photo lineup after your BOLO stops someone (lineup.js, lazy). The detective asks once the bag is
// logged at the property room (or the run is over), as one chip through the beat queue; ignored, it comes back next
// shift once, then the detective runs it without you. The array's court date reads it back (court.js asks MB.lu*).
let LU = null; const lu = () => (LU ? Promise.resolve(LU) : import('./lineup.js').then((m) => (LU = m)));
MB.luOffer = (c, sp) => { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !sp || !sp.cul || (mock() && !opt('lineup'))) return;
  S.luQ = { t: c.title || 'the burglary', w: c.where || 'the scene', les: c.les, x: c.x, y: c.y, d: p && p.W ? p.W.did : 0, cul: sp.cul, wit: sp.w2 || 'the passer-by', key: !!sp.key, k: sp.k | 0, vic: ((((p && p.INV) || {}).KINDS || [])[sp.k] || {}).vic || 'the owner', at: Date.now(), sh: shNow() }; H.saveS(); };
function luTick() { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.late) return; if (!LU && ((S.court || {}).pend || []).some((x) => x.lu)) lu().catch(() => {}); /* the court date needs its words */
  try { chainTick(H, S, p); } catch (e) {}
  const q = S.luQ; if (!q || q.off === shNow()) return; if (p.late.evr && p.late.evr() && Date.now() - q.at < 240000) return; /* the bag goes to the property room first */
  if ((q.n | 0) >= 2) { S.luQ = null; H.saveS(); return; } q.off = shNow(); q.n = (q.n | 0) + 1; H.saveS();
  H.PACE.beat(() => { if (S.luQ !== q) return; if (p.late.radio) p.late.radio('Det. Sgt. Rourke', q.n > 1 ? 'Your witness from ' + q.w + ' is still waiting on that photo array. Today, if you can.' : 'Rourke, Investigations. Your BOLO stop from ' + q.w + ' is in my office. Your witness needs to look at photos before I charge. Build me a fair array.'); lu().catch(() => {}); setTimeout(() => H.ackChip('🗂 Build the photo lineup', () => whenFree(() => lu().then((m) => m.openLineup(H, q)).catch(() => {}))), 1400); }, { key: 'lineup' }); }
// 75, 92, 80 (mech-j): the theft case after the lineup (casechain.js, lazy): the warrant from the next shift, the
// property handed back when you're near the place, the case closed ceremony at the end (or when a cold case closes)
let CC = null; const cc = () => (CC ? Promise.resolve(CC) : import('./casechain.js').then((m) => (CC = m)));
function chainTick(H, S, p) { const C = S.chain; if (!C) return; const now = shNow();
  if (C.st === 'wr' && now > C.sh && C.off !== now) { C.off = now; H.saveS(); H.PACE.beat(() => { if (S.chain !== C || C.st !== 'wr') return; if (p.late.radio && !C.wtry) p.late.radio('Det. Sgt. Rourke', cap0(C.items) + ' weren\'t on your suspect from ' + C.w + ', and there\'s an apartment he won\'t open. Write me a warrant Judge Alvarez will sign.'); setTimeout(() => H.ackChip('📜 Write the search warrant', () => whenFree(() => cc().then((m) => m.openWarrant(H, S.chain)).catch(() => {}))), 1400); }, { key: 'ccwr' }); return; }
  if (C.st === 'ret') { if (!C.told) { C.told = 1; H.saveS(); H.PACE.beat(() => p.late.radio && p.late.radio('Det. Sgt. Rourke', 'Property room released ' + C.items + '. The ' + String(C.vic).toLowerCase() + ' at ' + C.w + ' doesn\'t know yet. That one\'s yours to deliver.'), { key: 'ccret0' }); return; }
    if (now - (C.rsh | 0) >= 6) { C.st = 'close'; H.saveS(); return; } /* the property room mailed it (the hook's own payoff); the file still closes */
    const P0 = p.P; if (!p.W || p.W.did !== C.d || !P0 || C.x == null || Math.hypot(P0.x - C.x, P0.y - C.y) > 8 || Date.now() - (C.roff || 0) < 120000) return; C.roff = Date.now();
    H.PACE.beat(() => { if (S.chain === C && C.st === 'ret') H.ackChip('🧾 Return ' + C.items + ' in person', () => whenFree(() => cc().then((m) => m.giveBack(H, C)).catch(() => {}))); }, { key: 'ccret' }); return; }
  if (C.st === 'close' && !((S.court || {}).pend || []).some((x) => x.lu && x.lu.n === C.n)) H.PACE.beat(() => { if (S.chain === C) cc().then((m) => m.closeCase(H, C)).catch(() => {}); }, { key: 'ccclose' }); }
const cap0 = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
MB.chainStart = (q, lu) => cc().then((m) => m.start(MB.H, q, lu)).catch(() => {});
MB.caseClosed = (C) => cc().then((m) => MB.H.PACE.beat(() => m.closeCase(MB.H, C), { key: 'ccclose' })).catch(() => {});
MB.lineup = (q) => lu().then((m) => m.openLineup(MB.H, q || MB.H.S.luQ));
MB.luCourt = (p, def, ada, st) => (LU && p.lu ? LU.courtLines(p, def, ada, st) : []);
MB.luScore = (p, st) => (LU && p.lu ? LU.score(p, st) : 0);
MB.luWhy = (p, st) => (LU && p.lu ? LU.why(p, st) : null);
MB.luPart = (p) => (p.lu ? (p.lu.counts ? ['Identification', 2, 'a fair array, shown blind'] : p.lu.pick !== 'sus' ? ['Identification', 1, p.lu.pick === 'none' ? 'the witness made no pick' : 'the witness picked a filler'] : ['Identification', 0, 'the array will be suppressed']) : null);
MB.luDone = (p, v) => { if (LU && p.lu) LU.done(MB.H, p, v); const C = MB.H.S.chain; if (C && p.lu && C.n === p.lu.n && C.st !== 'ret') { C.st = 'close'; MB.H.saveS(); } };

// 73 (mech-j): the resident camera registry (words in mechj.js, lazy). After a call that ended well on a block that
// trusts you (block trust 3+), the resident offers to put their doorbell camera on your list, once a shift, as one chip.
// Later, a theft worked on that block or the next one over opens with their clip already sent (investigate.js asks
// MB.camAt): block trust turns into evidence. Reads block trust and the call's ending; feeds the investigation's camera.
let MJ = null; const mj = () => (MJ ? Promise.resolve(MJ) : import('./mechj.js').then((m) => (MJ = m)));
const blkOf = (x, y) => [Math.floor((x - 2) / 11), Math.floor((y - 2) / 11)];
function camOffer(c, res) { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.W || !c || c.x == null || c.inv || (mock() && !opt('camreg'))) return;
  const d = p.W.did, k = blkOf(c.x, c.y).join(), R = (S.camReg = S.camReg || {}), D = (R[d] = R[d] || {}); if (D[k] || R.off === shNow() || (((S.btrust || {})[d] || {})[k] || 0) < 3) return;
  if (!(c.ended ? c.ended.good : res && res.right)) return; R.off = shNow(); H.saveS(); const who = String(c.where || 'the block');
  H.PACE.beat(() => H.ackChip('📹 ' + who + ': register their camera', () => whenFree(() => mj().then((m) => m.camReg(H, d, k, who)).catch(() => {}))), { key: 'camreg' }); }
MB.camOffer = camOffer;
MB.camAt = (c) => { const S = MB.H && MB.H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.W || !c || c.x == null) return null; const D = (S.camReg || {})[p.W.did] || {}, [bx, by] = blkOf(c.x, c.y);
  for (const k in D) { const [x, y] = k.split(',').map(Number); if (Math.abs(x - bx) <= 1 && Math.abs(y - by) <= 1) return D[k]; } return null; };

// 138 (mech-j): one row of the daily observation report to work on. Tap a row's name under the report to make it your
// focus; each shift Castillo's rating of it counts, and three good days in a row (6 of 7 or better) pay a bonus and a
// line from her, then you pick the next one. Reads talk2.js's report rows; feeds RP and the training officer's voice.
MB.dorFocus = (rows, esc) => { const H = MB.H, S = H && H.S; if (!S || !rows || !rows.length) return ''; const F = S.dorF; let say = '';
  if (F && F.k && F.sh !== shNow()) { const r = rows.find((x) => x[0] === F.k); if (r) { F.sh = shNow(); F.st = r[1] >= 6 ? (F.st | 0) + 1 : 0; if (F.st >= 3) { F.up = (F.up | 0) + 1; F.st = 0; const k = F.k; F.k = null; H.award(40, 'three good days: ' + k.toLowerCase()); if (H.stat) H.stat('dorUp'); say = 'Castillo: "' + k + ', three days running. That\'s a habit now. Pick the next one."'; } else say = F.k + ': ' + F.st + ' of 3 good days' + (r[1] >= 6 ? '.' : '. Castillo wants a 6 or better.'); H.saveS(); } }
  const pick = !S.dorF || !S.dorF.k; return '<div class="mbDorF" style="margin-top:6px;font-size:.8rem">' + (say ? '<p style="margin:0 0 4px;color:#fde68a">' + esc(say) + '</p>' : '') + (pick ? '<span style="color:#a5b0c7">Work on one next: </span>' + rows.map((r) => '<button type="button" data-dorf="' + esc(r[0]) + '" style="font:inherit;font-size:.76rem;margin:2px;padding:3px 9px;border-radius:99px;border:1px solid rgba(245,184,0,.45);background:#13244a;color:#eef2fa">' + esc(r[0]) + '</button>').join('') : '<span style="color:#a5b0c7">Working on: <b style="color:#f5b800">' + esc(S.dorF.k) + '</b></span>') + '</div>'; };
function dorPick(b) { const H = MB.H, S = H.S, k = b.dataset.dorf; S.dorF = Object.assign(S.dorF || {}, { k, st: 0, sh: shNow() }); H.saveS(); if (H.beep) H.beep(); const box = b.closest('.mbDorF'); if (box) box.innerHTML = '<span style="color:#a5b0c7">Working on: <b style="color:#f5b800">' + H.esc(k) + '</b>. Castillo rates it every shift.</span>'; }

// 94, 95, 91 (mech-k): the case desk (words and sheets in desk.js, lazy). Once a shift: the pawn logs as one chip when a
// week has passed and an open theft could have turned up at a counter; a cross-district detective's answer the shift
// after you asked. At the end of a watch with evidence on it, the shift report has the property room's line.
let DK = null; const dk = () => (DK ? Promise.resolve(DK) : import('./desk.js').then((m) => { m.MBX.caseClosed = MB.caseClosed; return (DK = m); }));
let deskSh = -1;
function deskTick() { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.late || !p.W || (mock() && !opt('desk'))) return; const sh = shNow(); if (deskSh === sh) return;
  const C = (Array.isArray(S.cold) ? S.cold : []).filter((k) => !k.done && !k.myst && k.sp); if (!C.length) { deskSh = sh; return; } deskSh = sh;
  if (C.some((k) => k.xd && k.xd.sh < sh && !k.xd.a)) H.PACE.beat(() => dk().then((m) => m.xdReply(H)), { key: 'xdreply' });
  else dk().then((m) => { if (m.canSweep(S)) H.PACE.beat(() => H.ackChip('📒 The pawn logs are in: check them against your open thefts', () => whenFree(() => m.desk(H))), { key: 'pawn' }); }).catch(() => {}); }
MB.desk = () => dk().then((m) => m.desk(MB.H));
// 97 + 100 (mech-l): back at the hour, and the detective shadow day (mechl.js, lazy). The hour cue is a soft look cue at
// the place, only in the case's district during its hour; the shadow day is one chip at a shift's start, once, at Corporal.
let ML = null, mlSh = -1; const ml = () => (ML ? Promise.resolve(ML) : import('./mechl.js').then((m) => (ML = m)));
function mlTick() { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.late || !p.W || !p.hourNow || (mock() && !opt('mechl'))) return;
  const did = p.W.did; if ((Array.isArray(S.cold) ? S.cold : []).some((k) => !k.done && !k.hr && k.d === did && k.sp && k.sp.base != null)) ml().then((m) => m.hourCue(H)).catch(() => {});
  if (S.goal) ml().then((m) => m.goalTick(H)).catch(() => {}); /* 142: each bar row you cross toward your goal pays */
  const sh = shNow(); if (mlSh === sh) return; mlSh = sh;
  if (!S.goal && !S.goalAsked && p.rankIdx && p.rankIdx() >= 1) { ml().then((m) => { if (m.canGoal(S, p)) H.PACE.beat(() => H.ackChip('🎯 Castillo asks where you\'re headed', () => whenFree(() => m.goalAsk(H))), { key: 'goal' }); }).catch(() => {}); return; } /* one chip a shift: the goal first, the shadow day after */
  if (S.shadow || !p.rankIdx || p.rankIdx() < 2) return;
  ml().then((m) => { if (!m.canShadow(S, p)) return; H.PACE.beat(() => H.ackChip('🔎 A detective asked for you: ride along for an hour?', () => whenFree(() => Promise.all([dk(), import('./learn.js'), import('./data.js')]).then(([d, L, D]) => m.shadowDay(H, d.DET, L.pickFacts, (D.DISTRICTS[did] || D.DISTRICTS[0]).lessons)))), { key: 'shadow' }); }).catch(() => {}); }
MB.mlTick = mlTick;
// the canvass's colors on the full map (mechk.js HUE, kept here so the map never loads the investigation)
const CVH = { Camera: '#3b82f6', 'Saw something': '#f5b800', 'A rumor': '#ea580c', 'Card left': '#e5e7eb', 'Nobody home': '#e5e7eb', 'Saw nothing': '#64748b', "Won't talk": '#b91c1c', 'Vouched for': '#86efac', 'Heard something': '#fde68a' };
// 84 (mech-k's note): the sketch walks. An open case whose sketch has three solid features or more, in this district,
// once a shift: dispatch passes on a caller's sighting, and one walker out on the street wears what your witnesses
// described. Nothing points at them; Look closely flags them ("dressed like your sketch"). Noticing them gets a unit's
// field interview: a new card on the cold case (so its callback can come), 20 RP and a note in the case file. Reads the
// cold cases (investigate.js), the walkers and Look closely; feeds the cold case, RP and the case file.
const SKC = { red: '#b91c1c', orange: '#ea580c', yellow: '#ca8a04', green: '#15803d', blue: '#1d4ed8', gray: '#6b7280', white: '#e5e7eb', black: '#1f2937' }, SKT = { hoodie: 'hoodie', jacket: 'jacket', tee: 'T-shirt' };
let SKP = null;
function skTick() { const H = MB.H, S = H && H.S, p = typeof window !== 'undefined' && window.__pc; if (!S || !p || !p.W || !p.P || (mock() && !opt('mechk'))) return; if (p.inside || p.curCall) return; const did = p.W.did, sh = shNow(), peds = p.peds || [];
  if (SKP) { if (peds.indexOf(SKP) < 0) SKP = null; return; }
  const k = (Array.isArray(S.cold) ? S.cold : []).find((x) => !x.done && x.d === did && x.sp && (x.sp.sketch | 0) >= 3 && x.sp.skf && x.sp.skf.col && !x.skSeen && x.skSh !== sh); if (!k) return;
  const P = p.P, cand = peds.filter((q) => { const r = Math.hypot(q.x - P.x, q.y - P.y); return !q.keep && !q.flag && !q.bike && !q.dog && !q.kid && !q.vance && !q.lkx && r > 9 && r < 30; }); if (!cand.length) return;
  k.skSh = sh; const q = cand[Math.floor(Math.random() * cand.length)], f = k.sp.skf; q.shirt = SKC[f.col] || q.shirt; if (f.top) q.top = f.top === 'tee' ? undefined : f.top; q._pk = null; q._lk2 = null; /* dressed as described; the sprite key follows */
  const what = f.col + (f.top ? ' ' + SKT[f.top] : ' top'), nl = (p.W.lots || []).filter((l) => l.name && l.door).sort((a, b) => Math.hypot(a.door[0] - q.x, a.door[1] - q.y) - Math.hypot(b.door[0] - q.x, b.door[1] - q.y))[0], where = nl ? nl.name : 'the area';
  q.lkx = { kind: 'body', txt: 'Dressed like your sketch: ' + what, note: 'Someone in a ' + what + ', like your sketch for the ' + String(k.t).toLowerCase() + ', near ' + where + '.', fn: () => skSeen(k, q, what) }; SKP = q; if (H.saveS) H.saveS();
  H.PACE.beat(() => { if (p.late && p.late.radio) p.late.radio('Dispatch', 'Units in ' + (p.W.D ? p.W.D.name : 'the district') + ', a caller saw someone in a ' + what + ' near ' + where + '. Could fit the sketch on the ' + String(k.t).toLowerCase() + '.'); }, { key: 'skwalk' }); }
function skSeen(k, q, what) { const H = MB.H, S = H.S, p = window.__pc; if (k.skSeen) return; k.skSeen = 1; k.cards = (k.cards || []).concat(['A unit\'s field interview']).slice(-5); k.at = 0; q.lkx = null; SKP = null;
  if (H.award) H.award(20, 'your sketch, on the street'); if (H.stat) H.stat('sketchSeen'); if (H.CASE && H.CASE.note) H.CASE.note('Your sketch for the ' + String(k.t).toLowerCase() + ' on the street: a ' + what + '. A unit did a field interview; the name is on the case.'); if (H.saveS) H.saveS();
  H.PACE.beat(() => { if (p.late && p.late.radio) p.late.radio('Dispatch', 'Copy. A unit\'s doing a field interview on your ' + what + '. The name goes on your case.'); }, { key: 'skseen', any: true }); }
MB.skTick = skTick; MB.goalRow = () => (ML && MB.H ? ML.goalRow(MB.H) : '');
function clerkLine() { const H = MB.H, S = H && H.S; if (!S) return ''; const sh = shNow(), n = (S.evid || []).filter((r) => r.sh === sh && !/Statement|Vehicle/.test(r.k)).length; if (!n || (S.clerk && S.clerk.sh === sh)) return '';
  return '<button type="button" data-clerk class="ghost" style="display:block;margin:8px auto 0;font:inherit;font-size:.86rem;padding:8px 14px;border-radius:10px;border:1px solid #f5b800;background:#1e293b;color:#f8fafc">🏷 Property room: ' + n + (n > 1 ? ' items' : ' item') + ' to log before you go</button>'; }
MB.clerk = () => dk().then((m) => m.clerk(MB.H));
export function installMechB(H) { MB.H = H; import('./learn2.js').then((m) => m.install(H)).catch(() => {}); /* learning 311/326/335 (mech-z) */ MB.away0 = (H.S && H.S.lastSeen) || 0; /* 157: when you last played, read before this session starts counting (career15.js) */ LH.review = review; { const t0 = setInterval(() => { const w = typeof window !== 'undefined' && window.__pc && window.__pc.WV && window.__pc.WV(); if (w && w.on) { clearInterval(t0); w.on('talk', memTalk); w.on('call', () => { const A = MB.H && MB.H.S.alibi; if (A && A.st === 'asked') { A.n++; if (A.n >= 1) MB.H.PACE.beat(() => import('./mechk.js').then((m) => m.alibiReply(MB.H)), { key: 'alibiR' }); } }); /* 90 (mech-k): dispatch calls back after your next call */ w.on('end', () => { try { return clerkLine(); } catch (e) { return ''; } }); w.on('call', (c, res) => { try { camOffer(c, res); } catch (e) {} if (ME) ME.onCall(MB.H, c, res); if (res && res.n) mg().then((m) => m.onCall(MB.H, c, res)).catch(() => {}); }); } }, 1000); } if (typeof setInterval !== 'undefined') setInterval(() => { try { qualTick(); } catch (e) {} try { cityTick(); } catch (e) {} try { deskTick(); } catch (e) {} try { mlTick(); } catch (e) {} try { skTick(); } catch (e) {} try { saraTick(); } catch (e) {} try { cardTick(); } catch (e) {} try { meTick(); } catch (e) {} try { luTick(); } catch (e) {} try { c14().then((m) => m.tick()).catch(() => {}); } catch (e) {} try { if (!MF && ((H.S.stat || {}).shifts || 0) >= 4) mf().catch(() => {}); } catch (e) {} if (!MB.ju) MB.ju = import('./juice.js').then((m) => (MB.ju = m.installJuice(MB.H))).catch(() => { MB.ju = null; }); }, 15000);
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-survey]'); if (b) { try { window.__pc.closeModal(); } catch (er) {} survey(+b.dataset.survey); } { const cb = e.target && e.target.closest && e.target.closest('[data-clerk]'); if (cb) { cb.disabled = true; MB.clerk(); } } if (e.target && e.target.closest && e.target.closest('[data-stamps]')) { e.preventDefault(); import('./juice.js').then((m) => m.book()).catch(() => {}); } const sb = e.target && e.target.closest && e.target.closest('[data-sara]'); if (sb) { try { window.__pc.closeModal(); } catch (er) {} const d = +sb.dataset.sara; whenFree(() => import('./sara.js').then((m) => m.openSara(MB.H, d)).catch(() => {})); } }); return MB; }
