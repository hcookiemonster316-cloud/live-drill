// The theft case after the lineup (mech-j, 2026-12-25): items 75 (a search warrant you build), 92 (return the property in
// person) and 80 (the case closed ceremony). One case, followed to its end, so each step pays the next:
//   the lineup (lineup.js) -> half the property is missing and he won't consent -> you write the warrant: the facts
//   that make probable cause, then what you're searching for -> Judge Alvarez reads it on Justice Row -> you search
//   inside its scope -> the property goes to the owner in person -> the board clears and the file is stamped closed.
// A judge who strikes a rumor teaches what probable cause is; a judge who turns down "any stolen property" teaches
// particularity; a pill bottle you open looking for a laptop teaches scope. The recovered property and how it was found
// reach the lineup's court date (court.js through lineup.js). Loop: choose how to handle it -> the city remembers ->
// your career grows. Reads the investigation's suspect, place and witness and the lineup; feeds the court date, Judge
// Alvarez's trust (a regular on Justice Row), block trust, the HQ mailbox, the case file, RP, the hooks ledger
// (cliff.js 'cc') and the case count. Lazy: loads when the detective asks for the warrant. Nothing per frame.
import { css } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const P = (sex) => (sex === 'f' ? { he: 'she', him: 'her', his: 'her' } : { he: 'he', him: 'him', his: 'his' });
// per investigation kind (investigate.js KINDS, same order): what wasn't on the suspect, its size (L fits a garage or a
// closet, M also fits under a bed, S also fits a jewelry box; nothing fits a pill bottle), and the owner's words when it comes home
export const LOST = [
  ['the two laptops', 'M', 'My kids do their homework on those after close. They kept asking if the bad man has their games now.'],
  ['the boxes of power tools', 'L', 'Twenty years of tools. My crew sat around for two days because of this. I\'ll tell them it was you.'],
  ['her phone and ID', 'S', 'My mother\'s voicemails are on that phone. I didn\'t back them up. I didn\'t think I\'d need to.'],
  ['the bike', 'L', 'I ride it to the night shift. I\'ve been walking forty minutes each way. My legs thank you.'],
  ['the mower', 'L', 'It was my dad\'s. It\'s older than you are, and it still starts on the first pull.'],
  ['the packages', 'M', 'One of those boxes is my daughter\'s birthday present. She turns seven on Saturday.'],
  ['the drill and the nail gun', 'L', 'Those are my rent. No tools, no work. I didn\'t think anyone would find them.']];
// the mark an owner describes, and two the property room also has from other cases (item 103): the right one goes home
const MARKS = [['a sunflower sticker by the trackpad', 'a cracked corner taped over', 'a name label from a school'], ['initials burned into every handle', 'orange tape around the grips', 'a union decal on each box'],
  ['a cracked case with a photo inside', 'a glitter case with a ring holder', 'a plain black case, no marks'], ['a bell shaped like a ladybug', 'a reflector missing on the back', 'a basket zip-tied to the bars'],
  ['a dent in the deck, painted over red', 'a pull cord with a wooden handle', 'a grass bag patched with duct tape'], ['a return label with her name on it', 'a box marked FRAGILE in marker', 'a box with a smiley face drawn on'],
  ['a serial engraved by hand, ending 47', 'yellow paint on the battery pack', 'a name scratched into the case']];
const SPOTS = [['garage', 'The garage', 'L'], ['closet', 'The bedroom closet', 'L'], ['bed', 'Under the bed', 'M'], ['jewel', 'A jewelry box', 'S'], ['pill', 'A pill bottle', '']];
const FITS = { L: ['L'], M: ['L', 'M'], S: ['L', 'M', 'S'] };
// the place: generated once per case, kept on the save
const placeOf = (C) => C.apt || (C.apt = 'Apartment ' + (2 + (C.n % 4)) + 'B, ' + (200 + ((C.n * 37) % 90)) + ' ' + ['Ibis', 'Palm', 'Cedar', 'Harbor'][C.n % 4] + ' Ave');

// a theft case goes on after the lineup: kept on the save; the warrant is offered from the next shift (mechb.js asks)
export function start(H, q, lu) { const S = H.S, L = LOST[q.k | 0] || LOST[0]; S.chain = { n: lu.n, t: q.t, w: q.w, d: q.d, x: q.x, y: q.y, k: q.k | 0, vic: q.vic || 'the owner', wit: q.wit, sex: q.cul.sex, lu: { counts: lu.counts, pick: lu.pick }, items: L[0], st: 'wr', sh: shNow() }; H.saveS(); }

// ---------- 75: the warrant ----------
const CSS2 = '.ccG .ccCards{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ccG .ccCards button{font:inherit;font-size:.82rem;text-align:left;padding:8px 9px;border-radius:8px;border:1px solid #2a3b5e;background:#efe6cf;color:#1b2338;min-height:52px;box-shadow:0 1px 0 rgba(12,16,28,.5);transition:transform .12s}' +
  '.ccG .ccCards button.on{background:#fde68a;border-color:#f5b800;transform:translateY(-2px);box-shadow:0 0 0 2px rgba(245,184,0,.45)}.ccG .ccCards button small{display:block;color:#4b5368;font-size:.7rem;letter-spacing:0}' +
  '.ccG .ccPC{font-size:.8rem;color:#fde68a;margin:6px 0}.ccG .ccApt{display:block;width:100%;height:auto;border-radius:10px;background:#1a2236;margin:0 0 8px}.ccG .ccRoom{display:block;width:100%;height:auto;border-radius:10px;background:#0b1220;margin:0 0 8px;cursor:pointer;image-rendering:pixelated}.ccG .ccApt .sp{cursor:pointer}.ccG .ccApt .sp.lit rect{filter:drop-shadow(0 0 4px #f5b800)}' +
  '.ccG .ccStr{display:block;width:100%;height:auto}.ccG .ccStr line{transition:transform .5s cubic-bezier(.5,0,.8,.6),opacity .5s}.ccG .ccBoard{position:relative}.ccG .ccCard{position:absolute;transform:translate(-50%,-50%);width:15%;aspect-ratio:52/34;display:grid;place-items:center;background:#efe6cf;border:1px solid rgba(12,16,28,.5);border-radius:2px;box-shadow:0 2px 0 rgba(12,16,28,.4);font-size:1.1rem}.ccG .ccCard::before{content:"";position:absolute;top:-4px;left:50%;width:7px;height:7px;margin-left:-3.5px;border-radius:99px;background:#dc2626}.ccG .ccStamp{display:inline-block;font:700 26px Meridian,sans-serif;color:#ef4444;border:3px solid #ef4444;border-radius:6px;padding:2px 14px;transform:rotate(-6deg);animation:ggStamp .3s ease-out}';
let CSSON = false; const setup = () => { css(); if (!CSSON && typeof document !== 'undefined') { CSSON = true; const st = document.createElement('style'); st.textContent = CSS2; document.head.appendChild(st); } };
const sheet = (cls, label) => { const el = document.createElement('div'); el.className = 'gunG ccG ' + cls; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label); document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); return el; };
const shut = (el) => { el.classList.remove('in'); setTimeout(() => el.remove(), 220); };
// the facts you could put in it: two that tie him to the theft, two that tie the property to the place, four that sound
// like something and aren't probable cause. [id, text, kind: crime | place | lease | weak, what the judge says if it's struck]
function cards(C) { const x = P(C.sex), ap = placeOf(C), short = ap.split(',')[0];
  return [['stop', 'Stopped two blocks from ' + C.w + ' with part of the property on ' + x.him, 'crime'],
    C.lu.counts ? ['id', C.wit + ' picked ' + x.him + ' from a fair, blind photo array', 'crime'] : ['id', C.wit + ' picked ' + x.him + ' from your photo array', 'weak', 'Your array won\'t survive a motion. I can\'t lean on it either.'],
    ['carry', 'A neighbor saw ' + x.him + ' carry ' + C.items + ' into ' + short + ' that afternoon', 'place'],
    ['lease', cap(x.his) + ' name is on the lease for ' + short, 'lease'],
    ['rumor', 'People on the block say ' + x.he + '\'s always into something', 'weak', '"People say" is a rumor. It isn\'t a fact anyone can swear to.'],
    ['record', cap(x.he) + ' was arrested for shoplifting four years ago', 'weak', 'An old arrest says what ' + x.he + ' did once. It says nothing about this apartment.'],
    ['hunch', cap(x.he) + ' looked nervous when you mentioned ' + x.his + ' place', 'weak', 'Everyone looks nervous talking to police. I don\'t sign nerves.'],
    ['car', cap(x.his) + ' car was parked outside ' + short + ' all week', 'weak', 'A car parked outside its owner\'s home. That\'s a Tuesday.']]; }
export function openWarrant(H, C) { if (!C || typeof document === 'undefined' || document.querySelector('.ccG')) return; setup(); const S = H.S, esc = H.esc, ap = placeOf(C), x = P(C.sex), CARDS = shuffle(cards(C)), sel = new Set(C.wsel || []); let stage = 'pc', scope = null;
  const el = sheet('ccW', 'Search warrant'); const head = (h, p) => '<small>SEARCH WARRANT · ' + esc(ap.toUpperCase()) + '</small><h3>' + esc(h) + '</h3>' + (p ? '<p>' + esc(p) + '</p>' : '');
  function draw() {
    if (stage === 'pc') { el.innerHTML = '<div class="ggBox">' + head('What makes probable cause?', 'Det. Sgt. Rourke: "' + cap(C.items) + ' weren\'t on ' + x.him + ', and ' + x.he + ' won\'t let us in. Pick the facts you can swear to. Judge Alvarez reads every word."') +
        '<div class="ccCards">' + CARDS.map((c) => '<button type="button" data-c="' + c[0] + '" aria-pressed="' + sel.has(c[0]) + '" class="' + (sel.has(c[0]) ? 'on' : '') + '">' + esc(c[1]) + '</button>').join('') + '</div>' +
        '<p class="ccPC">' + sel.size + (sel.size === 1 ? ' fact' : ' facts') + ' in the affidavit' + (C.wtry ? ' · Judge Alvarez sent the first one back' : '') + '</p><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button><button type="button" class="ccNext"' + (sel.size ? '' : ' disabled') + '>Next</button></div></div>';
      el.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { const k = b.dataset.c; if (sel.has(k)) sel.delete(k); else sel.add(k); if (H.beep) H.beep(); draw(); }; }); }
    else if (stage === 'scope') { const opts = shuffle([['spec', cap(C.items) + ', taken from ' + C.w], ['any', 'Any stolen property found in the apartment'], ['all', 'Anything tied to any crime ' + x.he + ' may have done']]);
      el.innerHTML = '<div class="ggBox">' + head('What are you searching for?', 'A warrant names what you may look for. Where you may look follows from it.') + '<div class="ggOpts" style="grid-template-columns:1fr">' + opts.map((o) => '<button type="button" data-o="' + o[0] + '">' + esc(o[1]) + '</button>').join('') + '</div><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button></div></div>';
      el.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { scope = b.dataset.o; if (H.beep) H.beep(); C.wsel = [...sel]; H.saveS(); shut(el); judge(); }; }); }
    const lv = el.querySelector('.ggLeave'); if (lv) lv.onclick = () => { C.wsel = [...sel]; H.saveS(); shut(el); };
    const nx = el.querySelector('.ccNext'); if (nx) nx.onclick = () => { if (H.beep) H.beep(); stage = 'scope'; draw(); };
  }
  // Justice Row: the judge reads it aloud, strikes what isn't probable cause, and signs or sends it back
  function judge() { const p = pc(), picked = CARDS.filter((c) => sel.has(c[0])), weak = picked.filter((c) => c[2] === 'weak'), crime = picked.some((c) => c[2] === 'crime'), place = picked.some((c) => c[2] === 'place'), spec = scope === 'spec';
    const ok = crime && place && spec, J = 'alvarez', L = [['narr', 'Justice Row. Judge Alvarez\'s chambers, between hearings. She reads your affidavit with a pen in her hand.']];
    weak.forEach((c) => L.push([J, 'Struck. ' + c[3]]));
    if (!crime) L.push([J, 'Nothing here ties ' + x.him + ' to the theft. The stop, the property on ' + x.him + ', a fair identification: where are they?']);
    else if (!place) L.push([J, sel.has('lease') ? 'The lease says ' + x.he + ' lives there. Nothing says ' + C.items + ' are there.' : 'You want to search an apartment, and nothing here puts the property in it.']);
    if (crime && place && !spec) L.push([J, scope === 'any' ? '"Any stolen property" lets an officer open a jewelry box looking for a mower. Name what you\'re looking for.' : '"Anything tied to any crime" is a fishing license. I don\'t issue those.']);
    L.push(ok ? [J, weak.length ? 'What\'s left is enough. Signed. Next time, leave out what I\'d have to strike.' : 'Every line is something you can swear to. Signed.'] : [J, 'Not today. Bring it back when it says what it needs to.']);
    p.dialogue(L, () => { C.wtry = (C.wtry | 0) + 1; H.saveS();
      if (ok) { C.wclean = !weak.length && C.wtry === 1; if (H.stat) H.stat('warrant'); if (C.wclean) { const f = (S.npc || {})[J] || 0; if (p.trustSet && f >= 1 && f < 6) p.trustSet(J, f + 1); /* only once you've met her on her own street: nothing assumes a district came first */ if (H.stat) H.stat('warrantClean'); } /* a judge who trusts your paper */
        H.award(C.wclean ? 35 : 20, C.wclean ? 'a clean warrant' : 'a warrant'); setTimeout(() => search(H, C), 600); }
      else if (C.wtry >= 2) { C.st = 'close'; C.nowr = 1; H.saveS(); if (H.CASE && H.CASE.note) H.CASE.note('Search warrant for ' + ap + ' denied twice. ' + cap(C.items) + ' were not recovered.'); if (p.late && p.late.radio) p.late.radio('Det. Sgt. Rourke', 'Denied twice. We go to court with what we have. Learn what she struck.'); }
      else { C.off = -1; H.saveS(); if (p.late && p.late.radio) p.late.radio('Det. Sgt. Rourke', 'She sent it back. Read what she said, fix it, bring it to me. The draft is on your desk.'); } },
    { kicker: 'JUSTICE ROW · JUDGE ALVAREZ', ts: { kind: 'court', place: 'Justice Row', mood: 'formal', cast: { alvarez: { name: 'Judge Alvarez', want: 'a warrant every line of which is sworn fact', fear: 'signing the one that ruins an innocent door', hides: 'that she reads them twice' } } } }); }
  draw(); return el; }

// the search, inside the warrant's four corners: look where the property could be; a place it couldn't fit is outside it
export function search(H, C) { if (typeof document === 'undefined') return; setup(); const esc = H.esc, L = LOST[C.k] || LOST[0], size = L[1], at = size === 'L' ? 'garage' : size === 'M' ? (C.n % 2 ? 'bed' : 'closet') : 'jewel', looked = {}; let slips = 0, found = false;
  const el = sheet('ccS', 'The search'); const ap = placeOf(C);
  const svg = () => '<svg class="ccApt" viewBox="0 0 340 170" aria-hidden="true"><rect width="340" height="170" fill="#24304a"/><path d="M20 20h300v130H20z" fill="#c9b48e" stroke="rgba(12,16,28,.5)" stroke-width="2"/><path d="M120 20v130M230 20v80" stroke="#8d7a5c" stroke-width="3"/><path d="M20 20h300v130H20z" fill="url(#ccL)"/><defs><radialGradient id="ccL" cx=".15" cy=".1" r=".9"><stop offset="0" stop-color="#fff6dc" stop-opacity=".28"/><stop offset="1" stop-color="#0b1630" stop-opacity=".18"/></radialGradient></defs>' +
    [['garage', 30, 30, 80, 110, '#6b7280'], ['closet', 130, 30, 40, 60, '#8a6a44'], ['bed', 180, 40, 44, 50, '#3f5a8a'], ['jewel', 244, 44, 24, 16, '#b45309'], ['pill', 296, 46, 10, 14, '#f8fafc']].map(([k, x0, y0, w, h, f]) => '<g class="sp' + (looked[k] ? ' lit' : '') + '" data-sp="' + k + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="3" fill="' + f + '" stroke="rgba(12,16,28,.5)" stroke-width="1.5"/><text x="' + (x0 + w / 2) + '" y="' + (k === 'pill' ? y0 - 5 : k === 'garage' ? y0 + h - 8 : y0 + h + 12) + '" text-anchor="middle" font-size="9" fill="#1b2338" font-family="Meridian Text, sans-serif">' + SPOTS.find((q) => q[0] === k)[1].replace(/^(The|A) /, '').replace('bedroom ', '') + '</text>' + (looked[k] === 'out' ? '<path d="M' + x0 + ' ' + y0 + 'l' + w + ' ' + h + 'M' + (x0 + w) + ' ' + y0 + 'l' + (-w) + ' ' + h + '" stroke="#dc2626" stroke-width="2"/>' : looked[k] === 'empty' ? '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="3" fill="rgba(12,16,28,.35)"/>' : '') + (looked[k] === 'found' ? '<text x="' + (x0 + w / 2) + '" y="' + (y0 + h / 2 + 4) + '" text-anchor="middle" font-size="12" fill="#f5b800" font-family="Meridian, sans-serif">FOUND</text>' : '') + '</g>').join('') + '</svg>';
  // the room itself (searchroom.js, lazy): you walk to each place with your flashlight; the plan stays as the fallback
  let RM = null, busy = false;
  function draw(say) { el.innerHTML = '<div class="ggBox"><small>SEARCH · ' + esc(ap.toUpperCase()) + '</small><h3>' + esc(found ? cap(L[0]) + ', found' : 'Look for ' + L[0]) + '</h3><p>The warrant names ' + esc(L[0]) + '. Look where they could be.</p>' + (RM ? '<div class="ccRoomW"></div>' : svg()) +
      '<div class="ggOpts">' + SPOTS.map((s) => '<button type="button" data-sp="' + s[0] + '"' + (looked[s[0]] || found ? ' disabled' : '') + '>' + esc(s[1]) + '</button>').join('') + '</div><div class="ggOut">' + esc(say || '') + '</div><div class="ggAct">' + (found ? '<button type="button" class="ccOk">Bag and tag it</button>' : '') + '</div></div>';
    if (RM) { el.querySelector('.ccRoomW').appendChild(RM.cv); RM.cv.onclick = (e) => { const k = RM.hit(e); if (k) look(k); }; }
    el.querySelectorAll('button[data-sp], g[data-sp]').forEach((b) => { b.onclick = () => look(b.dataset.sp); }); const ok = el.querySelector('.ccOk'); if (ok) ok.onclick = done; }
  function look(k) { if (looked[k] || found || busy) return; if (RM) { busy = true; el.querySelectorAll('button[data-sp]').forEach((b) => { b.disabled = true; }); RM.go(k, () => { busy = false; look2(k); RM.set(k, looked[k]); }); return; } look2(k); }
  function look2(k) { const s = SPOTS.find((x) => x[0] === k), fit = FITS[size].indexOf(s[2]) >= 0;
    if (!fit) { slips++; looked[k] = 'out'; if (H.tone) H.tone(196, .14, 'sine', .035); if (H.buzz) H.buzz('tap'); return draw(cap(L[0]) + ' can\'t fit in ' + s[1].toLowerCase() + '. That\'s outside your warrant, and the defense will ask why you opened it.'); }
    if (k === at) { found = true; looked[k] = 'found'; if (H.tone) { H.tone(659, .07, 'triangle', .04); H.tone(988, .1, 'triangle', .04, .08); H.tone(1319, .18, 'triangle', .04, .2); } if (H.buzz) H.buzz('ok'); return draw('There. ' + cap(L[0]) + ', still with the store tags and the serials you were given.'); }
    looked[k] = 'empty'; if (H.beep) H.beep(); draw(s[1] + ': nothing.'); }
  function done() { const S = H.S; shut(el); C.slips = slips; C.st = 'ret'; C.rsh = shNow(); H.saveS(); if (H.stat) H.stat('searchDone');
    if (H.CASE && H.CASE.note) H.CASE.note('Search of ' + ap + ' under Judge Alvarez\'s warrant: ' + L[0] + ' recovered' + (slips ? '; ' + slips + (slips > 1 ? ' places' : ' place') + ' opened outside the warrant\'s scope' : ', every place searched within its scope') + '.');
    const pend = ((S.court || {}).pend || []).find((p) => p.lu && p.lu.n === C.n); if (pend) pend.lu.wr = { clean: !!C.wclean, slips, items: L[0] }; /* the court date hears how it was found */
    const AR = pc().UC && pc().UC.AR; if (AR && AR.hooks) AR.hooks.open('cc', { d: C.n, items: L[0], vic: C.vic, w: C.w }); H.award(slips ? 10 : 20, slips ? 'a search' : 'a search inside its scope'); H.saveS(); }
  draw(); import('./searchroom.js').then((m) => { RM = m.makeRoom(C.n, pc().meLookFor ? pc().meLookFor() : null); if (RM && !Object.keys(looked).length) draw(); }).catch(() => {}); return el; }

// ---------- 92: the property goes home, in person ----------
export function giveBack(H, C) { const p = pc(), S = H.S, L = LOST[C.k] || LOST[0], vid = p.sayAs ? p.sayAs('ccvic', { name: cap(C.vic), icon: '🧾', role: C.w }) : 'narr';
  const M = MARKS[C.k] || MARKS[0], mk = M[C.n % 3];
  const lines = [['narr', 'The property room has three of these from three different cases. The ' + C.vic.toLowerCase() + '\'s report says ' + mk + '.'],
    ['choice', shuffle(M).map((m) => ({ t: 'The one with ' + m, fx: () => { C.mark = m === mk ? 1 : 0; }, reply: m === mk ? [['narr', 'That\'s the one. The report and the item agree.']] : [['narr', 'Not that one: the report says ' + mk + '. You swap it for the right one before you go.']] })), 'Check it against the report'],
    ['narr', 'You carry ' + L[0] + ' up to ' + C.w + '. The ' + C.vic.toLowerCase() + ' sees what\'s in your arms before you say anything.'], [vid, 'Is that... that\'s mine. That\'s actually mine.'], [vid, L[2]],
    ['choice', [{ t: '"Check it over. Make sure it\'s all there."', reply: [[vid, 'It\'s all here. Even the scratch on the corner. Thank you. Really.']] }, { t: '"Sign here, and it\'s yours again."', reply: [[vid, 'I\'d sign anything you put in front of me right now. Thank you.']] }], 'Hand it over'],
    ['narr', 'Two people on the sidewalk watched the whole thing. They\'ll tell it on the block for a week.']];
  p.dialogue(lines, () => { C.st = 'close'; C.ret = 1; H.saveS(); if (p.blockTrust) p.blockTrust(1); if (H.stat) H.stat('propReturned'); H.award(25, 'property returned in person'); if (C.mark) { H.award(5, 'matched the owner\'s mark'); if (H.stat) H.stat('ownerMark'); }
    const M = (S.mail = S.mail || { q: [], box: [], cmd: 0, cpl: 0 }); M.box = M.box || []; M.box.push({ who: cap(C.vic) + ', ' + C.w, icon: '🧾', w: C.w, t: 'You didn\'t have to bring it yourself. You did. ' + L[2].split('. ')[0] + '. Thank you for that.', sh: shNow(), n: 1 }); /* the HQ mailbox, next shift */
    const AR = pc().UC && pc().UC.AR; if (AR && AR.hooks) AR.hooks.event('cc:' + C.n); if (H.CASE && H.CASE.note) H.CASE.note('Returned ' + L[0] + ' to the ' + C.vic.toLowerCase() + ' at ' + C.w + ', in person.');
    H.PACE.beat(() => closeCase(H, C), { key: 'ccclose', after: 4 }); },
  { kicker: 'RETURNING PROPERTY · ' + String(C.w).toUpperCase(), ts: { kind: 'street', place: C.w, mood: 'warm', cast: { ccvic: { name: cap(C.vic), want: 'what was taken, back', fear: 'that it was gone for good', hides: 'how much it mattered' } } } }); }

// ---------- 80: the case closed ceremony ----------
// the case board: one card per step you took, red string between them; the strings come off one by one, each with its
// own small snap, then the stamp lands and the hook's phrase resolves. Also plays for a cold case you close (investigate.js).
export function closeCase(H, C) { if (typeof document === 'undefined' || document.querySelector('.ccC')) return; setup(); const S = H.S, esc = H.esc;
  const steps = C.steps || [['📞', C.t], ['🗣', C.wit], ['🚓', 'The BOLO stop'], C.n != null ? ['🗂', C.lu && C.lu.counts ? 'A fair lineup' : 'The lineup'] : null, C.nowr ? null : C.slips != null ? ['📜', 'The warrant'] : null, C.ret ? ['🧾', 'Returned in person'] : null].filter(Boolean);
  const N = (S.closed = (S.closed | 0) + 1); C.st = 'done'; if (S.chain === C) S.chain = null; H.saveS(); if (H.stat) H.stat('casesClosed');
  const W = 340, step = (W - 72) / Math.max(1, steps.length - 1), pts = steps.map((s, i) => [36 + step * i, i % 2 ? 92 : 46]); /* cards inside the cork */
  const el = sheet('ccC', 'Case closed'); el.innerHTML = '<div class="ggBox" style="text-align:center"><small>CASE FILE · ' + esc(String(C.w || '').toUpperCase()) + '</small><h3>' + esc(cap(C.t || 'The case')) + '</h3>' +
    '<div class="ccBoard"><svg class="ccStr" viewBox="0 0 340 140" aria-hidden="true"><rect width="340" height="140" rx="8" fill="#5b4632"/><rect x="6" y="6" width="328" height="128" rx="6" fill="#7a5d40"/>' +
    pts.slice(1).map((q, i) => '<g class="ccS" data-i="' + i + '"><line x1="' + pts[i][0] + '" y1="' + pts[i][1] + '" x2="' + ((pts[i][0] + q[0]) / 2) + '" y2="' + ((pts[i][1] + q[1]) / 2) + '" stroke="#dc2626" stroke-width="2"/><line x1="' + ((pts[i][0] + q[0]) / 2) + '" y1="' + ((pts[i][1] + q[1]) / 2) + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#dc2626" stroke-width="2"/></g>').join('') +
    '</svg>' + steps.map((s, i) => '<span class="ccCard" style="left:' + (pts[i][0] / 3.4) + '%;top:' + (pts[i][1] / 1.4) + '%">' + s[0] + '</span>').join('') + '</div>' + /* the cards are HTML, so their icons are the game's own (icons.js skips SVG text) */
    '<p class="ccSteps" style="font-size:.78rem">' + steps.map((s) => esc(s[1])).join(' · ') + '</p><div class="ccSlot" style="min-height:44px"></div><p class="ccN" style="opacity:0">Cases you\'ve closed: ' + N + '</p><div class="ggAct" style="justify-content:center"><button type="button" class="ccOk" disabled>File it</button></div></div>';
  const strs = [...el.querySelectorAll('.ccS')]; let i = 0;
  const snap = () => { const g = strs[i]; if (g) { const [a, b] = g.querySelectorAll('line'); a.style.transform = 'translateY(30px) rotate(-8deg)'; b.style.transform = 'translateY(30px) rotate(8deg)'; a.style.opacity = b.style.opacity = '0'; if (H.tone) H.tone(1200 - i * 90, .04, 'square', .02); i++; setTimeout(snap, 260); return; }
    el.querySelector('.ccSlot').innerHTML = '<span class="ccStamp">CLOSED</span>'; if (H.tone) H.tone(70, .2, 'sine', .12); if (H.buzz) H.buzz('event'); const m = pc().music; if (m && m.isOn && m.isOn()) m.sting('cold'); /* the hook's phrase, resolved */
    el.querySelector('.ccN').style.opacity = '1'; const ok = el.querySelector('.ccOk'); ok.disabled = false; ok.onclick = () => shut(el); };
  setTimeout(snap, 500); if (H.CASE && H.CASE.note) H.CASE.note('Closed: ' + (C.t || 'a case') + ' at ' + (C.w || 'the scene') + '. Case ' + N + '.'); return el; }
