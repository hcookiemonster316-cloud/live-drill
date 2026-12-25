// Investigation (owner's call, 2026-11-27): on a theft or burglary call the suspect is already gone, so you work it.
// Interview the witnesses (separately, with open questions, or their stories blur together), knock on doors before
// the trail goes cold, scrub camera footage against the time window dispatch gave you, then send a BOLO built from
// what you actually found. A good BOLO gets someone stopped two blocks away; a careless one gets the wrong person
// stopped; a thin one leaves the case open. Open cases go cold, and the people you left a card with can call your
// work cell months later with the lead you were missing. A few never close. That is on purpose.
//
// Loop: choose how to handle it -> the city remembers. Feeds the case file (every lead is searchable), your contacts
// (witnesses and the doors you left a card at) and the district's trust; reads the call, the chapter's facts and
// the dispatch time window. At most three fact checks per investigation (CLAUDE.md).
import { sprite, fromLook } from './pixelfolk.js';

const COLS = { red: '#b91c1c', orange: '#ea580c', yellow: '#ca8a04', green: '#15803d', blue: '#1d4ed8', gray: '#6b7280', white: '#e5e7eb', black: '#1f2937' };
// colors that honestly get mixed up: a sodium streetlight turns red orange, a shadow turns navy black
const MIX = { red: 'orange', orange: 'red', blue: 'black', black: 'blue', gray: 'white', white: 'gray', green: 'black', yellow: 'orange' };
const TOP = { hoodie: 'Hoodie', jacket: 'Jacket', tee: 'T-shirt' }, HAT = { none: 'No hat', cap: 'Ball cap', beanie: 'Beanie' }, BAG = { none: 'No bag', pack: 'Backpack', bag: 'Shoulder bag' }, DIR = { east: 'Heading east', west: 'Heading west' }, MARK = { limp: 'Limping, left leg', cast: 'Cast on the right wrist', lace: 'One orange shoelace', scar: 'Scar through one eyebrow' };
const ROWS = [['top', 'Top', TOP], ['col', 'Color', Object.fromEntries(Object.keys(COLS).map((k) => [k, k[0].toUpperCase() + k.slice(1)]))], ['hat', 'Hat', HAT], ['bag', 'Carrying', BAG], ['dir', 'Went', DIR], ['mark', 'Distinctive', MARK]];
const NAMES = ['Mrs. Abernathy', 'Luis', 'Dana Whitcomb', 'Mr. Oyelaran', 'Priya', 'Coach Reddick', 'Ms. Tran', 'Earl', 'Shonda', 'Mr. Feld', 'Kiki', 'Nadine'];
const SPOTS = [['Corner Market', 'biz'], ['Suds Laundromat', 'biz'], ['Hair by Jolene', 'biz'], ['Pho 88', 'biz'], ['Auto Glass', 'biz']];
// what an unsolved case can leave behind; a detail that shows up twice is worth noticing (it stays a mystery)
const ODD = ['a paper crane folded from a receipt, left on the counter', 'a chalk circle drawn on the sidewalk outside the door', 'every lock pried, but the cash drawer left full', 'a single white glove on the fence'];
// calls that are worked, not just answered; what was taken and who saw it
const KINDS = [
  { re: /burglary just occurred|smashed back door/i, took: 'the register drawer and two laptops', serial: true, vic: 'Store owner', wit: 'Stock clerk', where: 'the back door' },
  { re: /burglary alarm at a warehouse/i, took: 'a pallet jack and three boxes of power tools', serial: true, vic: 'Warehouse manager', wit: 'Night forklift driver', where: 'the rear dock' },
  { re: /purse snatched/i, took: 'a purse with her phone and ID', serial: false, vic: 'Victim', wit: 'Bus rider', where: 'the bus stop' },
  { re: /bike stolen/i, took: 'a blue commuter bike, lock cut', serial: true, vic: 'Bike owner', wit: 'Barista on break', where: 'the rack' },
  { re: /shed broken into/i, took: 'a mower and a toolbox', serial: true, vic: 'Homeowner', wit: 'Neighbor', where: 'the backyard shed' },
  { re: /packages missing/i, took: 'three packages off the porch', serial: false, vic: 'Resident', wit: 'Mail carrier', where: 'the porch' },
  { re: /tools stolen from a work truck/i, took: 'a saw, a drill and a nail gun', serial: true, vic: 'Contractor', wit: 'Crossing guard', where: 'the truck bed' }];

const R = (a) => a[Math.floor(Math.random() * a.length)], shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a person's look as pixelfolk draws it, from what they wore (the footage, and the photo lineup's array in lineup.js)
export function lookD(p) { const D = fromLook({ sex: p.sex, top: p.top === 'tee' ? 'tee' : p.top, shirt: COLS[p.col], acc: 'none', ph: p.ph, pants: '#2f3a4a' });
  if (p.top === 'jacket') D.cols.top = COLS[p.col]; if (p.top === 'hoodie') D.hood = 1;
  delete D.hat; if (p.hat === 'cap') D.hat = { kind: 'cap' }; if (p.hat === 'beanie') D.hat = { kind: 'beanie' }; if (D.hat) { D.cols.hat = '#111827'; delete D.fem; }
  delete D.pack; delete D.bag; if (D.prop === 'bag') delete D.prop; if (p.bag === 'pack') { D.pack = 1; D.cols.pack = '#374151'; } if (p.bag === 'bag') { D.bag = 1; D.cols.strap = '#3b2a1c'; }
  return D; }
export const LOOKS = { COLS, MIX, TOP, HAT };
const hm = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

import { workSceneHTML } from './board.js';
import { MB } from './mechb.js'; // a friend vouches for you at a shut door (mechanics item 132)
export function installInvestigate(H) {
  const S = H.S, esc = H.esc; let CUR = null; const hmc = (m) => hm((CUR ? CUR.base || 0 : 0) + m);
  const kindOf = (c) => c && KINDS.find((k) => k.re.test(c.title || ''));
  const fits = (c) => !!kindOf(c) && !c.ops && !c.deesc && !c.pursuit;
  const factFor = (les, re) => { const f = (H.factList([les]) || []).find((x) => re.test(x.text)); return f ? f.id : null; };

  // a person, drawn from what they wore; the footage and the BOLO read from the same record
  const person = (o) => ({ top: o.top || R(Object.keys(TOP)), col: o.col || R(Object.keys(COLS)), hat: o.hat || R(Object.keys(HAT)), bag: o.bag || R(Object.keys(BAG)), dir: o.dir || R(Object.keys(DIR)), mark: o.mark || R(Object.keys(MARK)), sex: o.sex || R(['m', 'f']), ph: o.ph != null ? o.ph : Math.floor(Math.random() * 999) });
  // the look-alike: same top and color (that is what everyone remembers), different in the details
  const lookalike = (p) => { const q = person({ top: p.top, col: p.col, sex: p.sex }); q.hat = R(Object.keys(HAT).filter((k) => k !== p.hat)); q.bag = R(Object.keys(BAG).filter((k) => k !== p.bag)); q.dir = p.dir === 'east' ? 'west' : 'east'; q.mark = R(Object.keys(MARK).filter((k) => k !== p.mark)); return q; }; /* the look-alike differs in the one detail that breaks the case (rec 44) */
  function spec(c) {
    const K = kindOf(c), cul = person({}), t0 = 10 + Math.floor(Math.random() * 6) * 2;
    const doors = shuffle(['cam', 'saw', 'nosy', 'none', 'nothing', 'none']).map((r, i) => ({ r, name: i % 2 ? R(SPOTS)[0] : (100 + i * 2 + Math.floor(Math.random() * 3) * 20) + ' ' + R(['Palm', 'Ibis', 'Cedar', 'Harbor']) + ' Ave' }));
    const w = shuffle(NAMES); const used = {}; doors.forEach((d) => { while (used[d.name]) d.name += ' B'; used[d.name] = 1; });
    return { base: (H.nowMin ? H.nowMin() : 840) - 50, k: KINDS.indexOf(K), cul, dec: lookalike(cul), win: [t0, t0 + 10], doors, w1: w[0], w2: w[1], lit: Math.random() < .5, seed: Math.random() };
  }

  // ---------- the footage: one frame per minute, 13:58 to 14:37 ----------
  const SPR = new Map(); // sprite per person, direction and step: drawn once, reused every frame you scrub
  function sprOf(p, d, ph) { const k = p.ph + p.col + p.top + p.hat + p.bag + d + ph; let s = SPR.get(k); if (s) return s;
    s = sprite(lookD(p), d, ph, true); if (SPR.size > 80) SPR.clear(); SPR.set(k, s); return s; }
  let BACK = null; // the street behind the camera: painted once
  function backdrop(w, h) { if (BACK && BACK.width === w) return BACK; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#3b4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#4b5563'; for (let x = 0; x < w; x += 46) g.fillRect(x + 4, 8, 38, h * .5); // storefronts
    g.fillStyle = '#1f2937'; for (let x = 0; x < w; x += 46) g.fillRect(x + 14, h * .3, 16, h * .28); // doors
    g.fillStyle = '#9ca3af'; g.fillRect(0, h * .58, w, h * .18); g.fillStyle = '#6b7280'; for (let x = 0; x < w; x += 18) g.fillRect(x, h * .58, 1, h * .18); // sidewalk
    g.fillStyle = '#27272a'; g.fillRect(0, h * .76, w, h * .24); g.fillStyle = '#eab308'; for (let x = 0; x < w; x += 30) g.fillRect(x, h * .87, 14, 2);
    BACK = c; return c; }
  // who is in frame at minute m: [person, x 0..1]
  function inFrame(sp, m) { const out = [], walk = (p, at) => { const k = m - at; if (k < 0 || k > 3) return; const f = (k + .5) / 4; out.push([p, p.dir === 'east' ? f : 1 - f, k]); };
    walk(sp.cul, sp.win[0] + 3 + Math.floor(sp.seed * 4)); walk(sp.dec, sp.win[1] + 6 + Math.floor(sp.seed * 5)); walk(sp.extra || (sp.extra = person({ top: 'tee', bag: 'none', hat: 'none' })), 3 + Math.floor(sp.seed * 5)); return out; }
  function drawFrame(cv, sp, m) { CUR = sp; const g = cv.getContext('2d'), w = cv.width, h = cv.height; g.imageSmoothingEnabled = false; g.drawImage(backdrop(w, h), 0, 0);
    inFrame(sp, m).forEach(([p, x, k]) => { const s = sprOf(p, p.dir === 'east' ? 2 : 6, k % 4); const sc = h / 110; g.drawImage(s, x * w - 24 * sc, h * .78 - 61 * sc, 48 * sc, 64 * sc); });
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); // scan lines
    g.fillStyle = '#000a'; g.fillRect(4, 4, 92, 16); g.fillStyle = '#f8fafc'; g.font = '700 11px "Meridian Text",monospace'; g.fillText('CAM 2  ' + hmc(m) + ':' + String((m * 17) % 60).padStart(2, '0'), 8, 16);
    g.fillStyle = '#000a'; g.fillRect(w - 64, 4, 60, 16); g.fillStyle = '#f8fafc'; g.fillText('W', w - 58, 16); g.fillRect(w - 46, 11, 24, 1); g.fillText('E', w - 16, 16); }

  // ---------- the investigation itself ----------
  function run(c, cid, res, done, opt) {
    opt = opt || {}; const HN = (H.partnerName && H.partnerName()) || 'Castillo'; const sp = c.inv = c.inv || spec(c); CUR = sp; const K = KINDS[sp.k] || KINDS[0], notes = [], cards = [], budget = { rec: opt.phone ? 1 : 3 };
    const mate = (H.coverName && H.coverName()) || ['Navarro', 'Pike', 'Mbeki', 'Tremblay'][Math.floor((sp.seed || 0) * 4)]; let radioDone = null;
    const TLN = 6; let knocks = 4, sep = null, asked = {}, camOpen = !!opt.phone, closed = false, tab = opt.phone ? 'cam' : 'wit', clip = null, chose = {};
    const reg = !opt.phone && MB.camAt ? MB.camAt(c) : null; if (reg) { camOpen = true; if (!sp.regPaid) { sp.regPaid = 1; if (H.award) H.award(10, 'a registered camera'); if (H.stat) H.stat('camRegUsed'); } } /* the camera registry (mechanics item 73): a resident on this block already sent their clip */
    const rec = (les, re, stem, ok) => { if (budget.rec <= 0) return; const fid = factFor(les, re); if (!fid) return; budget.rec--; H.record({ id: 'inv:' + stem.slice(0, 18), les, fid, stem }, ok); res.n++; if (ok) res.right++; (res.qs = res.qs || []).push({ stem, ok, fact: H.factText(fid) }); };
    // the telling detail (interaction rec 44, Obra Dinn): one thing only an open question to the passer-by gets you.
    // The look-alike on camera differs in exactly that, so it turns the case: a BOLO with it finds the right person.
    const keyFound = (tag) => { note('mark', sp.cul.mark, tag); if (sp.key) return; sp.key = 1; if (H.tone) { H.tone(659, .09, 'triangle', .04); H.tone(988, .12, 'triangle', .04, .1); H.tone(1319, .2, 'triangle', .04, .22); } if (H.buzz) H.buzz('ok'); setTimeout(() => { const n = document.querySelector('.ivChip.key'); if (n) n.classList.add('in'); }, 30); };
    const note = (row, val, src, bad) => { if (!notes.some((n) => n.row === row && n.val === val && n.src === src)) notes.push({ row, val, src, bad: !!bad }); };
    H.openModal('<div class="sceneHead p2"><b>INVESTIGATION · ' + esc(c.where.toUpperCase()) + '</b><h2>' + esc(opt.phone ? 'A new lead' : 'Work the scene') + '</h2><p>' + esc(opt.phone ? opt.phone : 'Taken: ' + K.took + '. Dispatch puts it between ' + hmc(sp.win[0]) + ' and ' + hmc(sp.win[1]) + '. The suspect is gone. Find out who, and which way.') + '</p></div>' +
      '<div id="ivScene"></div><div class="ivTabs" id="ivTabs"></div><div class="ivBody" id="ivBody"></div><div class="ivNotes" id="ivNotes"></div>' +
      '<div class="qAct"><button type="button" id="ivBolo">Write the BOLO</button>' + (opt.phone ? '' : '<button type="button" class="ghost" id="ivHint">Ask ' + esc(HN) + ' for a hint</button>') + '<button type="button" class="ghost" id="ivLater">Wrap up for now</button></div>');
    document.body.classList.add('woOn'); const $ = (id) => document.getElementById(id), body = $('ivBody');
    const tabs = () => { const TL = (opt.phone ? [['cam', '📹 Their footage']] : [['wit', '🗣️ Witnesses'], ['door', '🚪 Canvass · ' + knocks + ' knocks left'], ['radio', '📻 ' + mate + (radioDone ? '' : ' has a lead')], ['cam', reg ? '📹 Registered camera' : camOpen ? '📹 Camera' : '🔒 No camera yet']].concat(H.photos ? [['photo', '📷 Photos' + (sp.photo != null ? ' · ' + sp.photo + '/3' : '')]] : [], [['time', '🕒 Timeline' + (sp.tl != null ? ' · ' + sp.tl + '/' + TLN : '')]])); if ($('ivScene')) { $('ivScene').innerHTML = workSceneHTML(TL.map(([k, t]) => [k, t, k === 'cam' && !camOpen]), tab, esc); $('ivScene').querySelectorAll('[data-wt]').forEach((b) => { b.onclick = () => { tab = b.dataset.wt; H.beep(); draw(); }; }); } /* the pinned scene (PLANSYS 76) */ $('ivTabs').innerHTML = TL.map(([k, t], i) => '<button type="button" data-t="' + k + '" class="' + (tab === k ? 'on' : '') + '"' + (k === 'cam' && !camOpen ? ' disabled' : '') + '><span class="kk">' + (i + 1) + '</span> ' + esc(t) + '</button>').join('');
      $('ivTabs').querySelectorAll('button').forEach((b) => { b.onclick = () => { tab = b.dataset.t; H.beep(); draw(); }; }); };
    const drawNotes = () => { setTimeout(() => linkWire(), 0); $('ivNotes').innerHTML = notes.length ? '<small>What you have · tap two to compare</small>' + notes.map((n) => '<span class="ivChip' + (n.row === 'mark' ? ' key' : '') + (n.conf ? ' conf' : '') + (n.clash ? ' clash' : '') + '" data-ni="' + notes.indexOf(n) + '" role="button" tabindex="0">' + (n.row === 'mark' ? '🔑 ' : '') + esc(ROWS.find((r) => r[0] === n.row)[2][n.val]) + ' <em>' + esc(n.src) + '</em></span>').join('') : '<small>Nothing written down yet.</small>'; };
    // link two notes (dialogue rec D14, Sherlock Holmes: Chapter One): tap two chips; two sources that agree confirm it, two
    // that disagree mean one of them is wrong. Confirmed notes say so when you write the BOLO
    let linkA = null; const linkWire = () => { document.querySelectorAll('#ivNotes [data-ni]').forEach((ch) => { ch.onclick = () => { const n = notes[+ch.dataset.ni]; if (!n) return; if (linkA === null || linkA === n) { linkA = linkA === n ? null : n; ch.classList.toggle('sel', !!linkA); H.beep(); return; } const m = linkA; linkA = null; let say;
        if (m.row !== n.row) say = 'Those two aren\'t about the same thing.'; else if (m.src === n.src) say = 'Same source twice. That isn\'t two sources.'; else if (m.val === n.val) { m.conf = n.conf = 1; say = 'Two sources agree: confirmed.'; if (H.tone) { H.tone(784, .06, 'triangle', .03); H.tone(1175, .08, 'triangle', .03, .07); } if (H.stat) H.stat('notesLinked'); } else { m.clash = n.clash = 1; say = 'These two don\'t agree. One of them is wrong.'; if (H.tone) H.tone(220, .1, 'sine', .03); }
        drawNotes(); const p = document.createElement('p'); p.className = 'ivLink'; p.textContent = say; $('ivNotes').appendChild(p); }; }); };
    const draw = () => { tabs(); drawNotes(); ({ wit, door, radio, cam, bolo, photo, time })[tab](); };
    // timeline reconstruction (interaction rec 37, Return of the Obra Dinn, The Case of the Golden Idol): put what
    // happened in order; cards in the right place lock with a stamp, the rest come back marked unsure. Two checks.
    // What you lock goes into the report as the sequence of events.
    const TLf = () => [['norm', 'Everything normal at ' + K.where], ['in', 'Someone forces ' + K.where], ['take', K.took.charAt(0).toUpperCase() + K.took.slice(1) + ' taken'], ['out', 'The suspect walks off' + (clip != null ? ' (camera, ' + hmc(clip) + ')' : '')], ['call', 'The call comes in to dispatch'], ['you', 'You arrive on scene']];
    let tlPool = null, tlStrip = [], tlLock = {}, tlChecks = 0;
    function time() { const TL = TLf(); if (!tlPool) tlPool = shuffle(TL.map((x, i) => i)); const card = (i, where) => '<button type="button" class="tlCard' + (tlLock[i] ? ' lock' : '') + '" data-' + where + '="' + i + '"' + (tlLock[i] ? ' disabled' : '') + '>' + esc(TL[i][1]) + '</button>';
      body.innerHTML = '<p class="ivSay">' + (sp.tl != null ? 'The sequence is in your notes: ' + sp.tl + ' of ' + TLN + ' events locked.' : 'Put it in order. Tap a card to add it to the strip; tap it again to take it back.') + '</p><div class="tlStrip">' + TL.map((x, k) => '<div class="tlSlot"><i>' + (k + 1) + '</i>' + (tlStrip[k] != null ? card(tlStrip[k], 's') : '') + '</div>').join('') + '</div>' + (sp.tl == null ? '<div class="tlPool">' + tlPool.filter((i) => tlStrip.indexOf(i) < 0).map((i) => card(i, 'p')).join('') + '</div><button type="button" class="woOpt" id="tlCheck"' + (tlStrip.filter((x) => x != null).length < TLN ? ' disabled' : '') + '>Lock it in' + (tlChecks ? ' (last check)' : '') + '</button>' : '');
      body.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const k = tlStrip.findIndex((x, j) => x == null && j < TLN); const at = k >= 0 ? k : tlStrip.length; if (at >= TLN) return; tlStrip[at] = +b.dataset.p; H.beep(); time(); }; });
      body.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { const i = +b.dataset.s; if (tlLock[i]) return; tlStrip[tlStrip.indexOf(i)] = null; time(); }; });
      if ($('tlCheck')) $('tlCheck').onclick = () => { tlChecks++; let n = 0; tlStrip.forEach((i, k) => { if (i === k) { if (!tlLock[i]) n++; tlLock[i] = 1; } else tlStrip[k] = null; }); if (H.tone) { if (n) { H.tone(70, .2, 'sine', .12); H.tone(140, .08, 'square', .04, .02); } else H.tone(220, .12, 'triangle', .03); } if (H.buzz) H.buzz(n ? 'ok' : 'tap');
        const got = Object.keys(tlLock).length; if (got === TLN || tlChecks >= 2) { sp.tl = got; c.tlRow = ['🕒', 'Timeline', Math.round(got / TLN * 10), 10, got === TLN ? 'Every event in order' : got + ' of ' + TLN + ' in order; the rest unsure']; H.caseNote('Sequence at ' + c.where + ': ' + TL.filter((x, i) => tlLock[i]).map((x) => x[1].toLowerCase()).join(', then ') + (got < TLN ? ' (the rest unsure)' : '') + '.'); }
        time(); setTimeout(() => body.querySelectorAll('.tlCard.lock').forEach((x) => x.classList.add('in')), 20); }; }
    // evidence photos of the point of entry (interaction rec 15): wide, mid, close with a scale; the prints ride with the bag
    function photo() { const n = sp.photo; body.innerHTML = '<p class="ivSay">' + (n == null ? 'Before anything gets touched, photograph ' + esc(K.where) + ': wide, mid, then close with a scale.' : n === 3 ? 'Three clean prints of ' + esc(K.where) + '. They go in the bag with the evidence. Blown up, the wide shot shows dusty shoe prints on the sidewalk, heading ' + esc(sp.cul.dir) + '.' : n + ' of 3 usable prints. That\'s what you have.') + '</p>' + (n == null ? '<button type="button" class="woOpt" id="ivPhoto">Get the camera out</button>' : '');
      if ($('ivPhoto')) $('ivPhoto').onclick = () => H.photos({ where: K.where, sign: c.where }, (r) => { if (r == null) return; sp.photo = r; c.phRow = ['📷', 'Scene photos', r * 2 + (r === 3 ? 4 : 0), 10, r === 3 ? 'Wide, mid and a measurable close-up' : r + ' of 3 usable; ' + (r ? 'some framing missed' : 'none usable')]; if (r === 3) note('dir', sp.cul.dir, 'photos'); draw(); }); }
    // the cover unit's statement: theirs, not yours, until it's shared on the radio (rec 115)
    function radio() { const cp = sp.cul, hat = cp.hat === 'none' ? 'no hat, bareheaded' : 'a ' + HAT[cp.hat].toLowerCase();
      if (radioDone) { body.innerHTML = '<p class="ivSay">' + esc(radioDone) + '</p>'; return; }
      body.innerHTML = '<p class="ivSay"><b>' + esc(mate) + '</b> took a statement from the bus driver across the street. They have a detail you don\'t. How do you get it?</p>' + shuffle([['ask', 'Key up: "What did your witness give you on the suspect?"'], ['wait', 'Compare notes at the end of the shift'], ['walk', 'Wave them over to tell you in person']]).map(([o, t]) => '<button type="button" class="woOpt" data-o="' + o + '">' + esc(t) + '</button>').join('');
      body.querySelectorAll('.woOpt').forEach((b) => { b.onclick = () => { const o = b.dataset.o; H.beep();
        if (o === 'wait') { radioDone = 'By the end of the shift the BOLO has already gone out without it. Share what you have while it still helps.'; }
        else { if (o === 'walk') knocks = Math.max(0, knocks - 1); radioDone = mate + (o === 'ask' ? ' (radio): "Copy. My witness says ' : ': "My witness says ') + hat + '. Over."' + (o === 'walk' ? ' It took a few minutes you could have spent on the doors.' : ''); note('hat', cp.hat, mate); if (H.sharedClue) H.sharedClue(mate, o === 'ask'); }
        draw(); }; }); }
    // witnesses: separate them or not, then how you ask
    function wit() {
      if (sep === null) { body.innerHTML = '<p class="ivSay">' + esc(sp.w1) + ' (' + esc(K.wit.toLowerCase()) + ') and ' + esc(sp.w2) + ' (a passer-by) both saw someone near ' + esc(K.where) + '. They are already comparing notes.</p>' +
        ['Separate them and talk to each one alone', 'Talk to both together so it goes faster', 'Have them write it down together first'].map((t, i) => '<button type="button" class="woOpt" data-k="' + i + '">' + esc(t) + '</button>').join('');
        body.querySelectorAll('.woOpt').forEach((b) => { b.onclick = () => { sep = b.dataset.k === '0'; rec(4, /Separate everyone/i, 'Two witnesses saw the suspect. How do you take their statements?', sep); draw(); }; }); return; }
      const who = [[sp.w1, 'w1'], [sp.w2, 'w2']].filter((x) => !asked[x[1]]);
      if (!who.length) { body.innerHTML = '<p class="ivSay">' + (sep ? 'Two separate statements. Where they disagree, something else will have to settle it.' : 'Their stories match now. That is not the same as being right.') + '</p>' + (clip != null && !chose.still ? '<button type="button" class="woOpt" id="ivStill">' + esc('Show ' + sp.w1 + ' the camera still') + '<small class="wlv">Show evidence mid-talk</small></button>' : '');
        const st = $('ivStill'); if (st) st.onclick = () => { chose.still = 1; const cp = sp.cul; note('col', cp.col, sp.w1.split(' ').pop() + ', saw the still'); note('top', cp.top, sp.w1.split(' ').pop() + ', saw the still'); if (H.evid) H.evid('Statement', sp.w1 + ' looked at the camera still: "That\'s the one. ' + cp.col[0].toUpperCase() + cp.col.slice(1) + ', I see it now."', sp.w1); if (H.tone) { H.tone(659, .07, 'triangle', .03); H.tone(988, .1, 'triangle', .03, .08); } if (H.buzz) H.buzz('ok'); if (H.stat) H.stat('stillShown'); body.innerHTML = '<p class="ivSay"><b>' + esc(sp.w1) + ':</b> “That\'s the one. ' + esc(cp.col[0].toUpperCase() + cp.col.slice(1)) + '. I see it now. In that light I would have sworn otherwise.”</p>'; };
        return; } /* show evidence mid-talk: the camera still settles what a witness thought they saw (dialogue plan item 112) */
      const [nm, k] = who[0], cp = sp.cul, he = cp.sex === 'f' ? 'she' : 'he', him = cp.sex === 'f' ? 'her' : 'him', color = k === 'w1' && sp.lit ? MIX[cp.col] : cp.col, wrong = R(Object.keys(COLS).filter((x) => x !== cp.col && x !== color));
      const opts = shuffle([['open', '"Tell me what you saw. Start wherever you want."', 'Open question'], ['lead', '"Was ' + he + ' wearing a ' + wrong + ' ' + TOP[cp.top].toLowerCase() + '?"', 'Ask about one detail'], ['fast', '"Just the basics. I\'m short on time."', 'Keep it quick']]);
      body.innerHTML = '<p class="ivSay"><b>' + esc(nm) + '</b> ' + (k === 'w1' ? 'is still shaking.' : 'checks the time and waits.') + (k === 'w1' && S.ivRude >= 2 && !sp.rudeSaid ? (sp.rudeSaid = 1, ' "My neighbor says the last officer cut her off mid-sentence. Are you going to listen?"') : '') + ' How do you ask?</p>' /* witnesses remember how people were treated (dialogue plan item 153) */ + (S.ivLed && !S.ivModeled && H.partnerName && H.partnerName() ? (S.ivModeled = 1, '<p class="ivSay"><b>' + esc(H.partnerName()) + '</b>, to the witness, before you start: "Take your time. What did you see first?" Then a nod to you: your turn.</p>') : '') /* the partner models an open question, once, after you've led a witness (dialogue plan item 76) */ + opts.map(([o, t, w]) => '<button type="button" class="woOpt" data-o="' + o + '">' + esc(t) + '<small class="wlv">' + esc(w) + '</small></button>').join('');
      body.querySelectorAll('.woOpt').forEach((b) => { b.onclick = () => { const o = b.dataset.o; asked[k] = o; if (o === 'lead') S.ivLed = 1; if (o === 'open' && S.ivRude) S.ivRude--; if (k === 'w1') rec(4, /have each describe what happened, ask follow-up/i, 'A witness is ready to talk. How do you ask what they saw?', o === 'open');
        const tag = nm.split(' ').pop(); let say;
        if (o === 'lead') { say = (/^[aeiou]/.test(wrong) ? 'An ' : 'A ') + wrong + ' one? ...Yeah. Yeah, I think so.'; note('col', wrong, tag, true); note('top', cp.top, tag); }
        else if (o === 'fast') { S.ivRude = (S.ivRude || 0) + 1; say = k === 'w1' ? 'A ' + TOP[cp.top].toLowerCase() + '. That is all I really saw.' : 'Went ' + cp.dir + '. Fast.'; if (k === 'w1') note('top', cp.top, tag); else note('dir', cp.dir, tag); if (H.gear && H.gear('spot') >= 3 && cp.bag !== 'none' && !notes.some((n) => n.row === 'bag')) { say += ' (Your eye, sharpened by your gear, catches what they don\'t say: a ' + BAG[cp.bag].toLowerCase() + ' strap in their story.)'; note('bag', cp.bag, 'your eye'); } } /* gear changes procedure (PLANSYS 6) */
        else if (k === 'w1') { say = (sep ? (/^[aeiou]/.test(color) ? 'An ' : 'A ') : 'Like ' + sp.w2 + ' said, ' + (/^[aeiou]/.test(color) ? 'an ' : 'a ')) + color + ' ' + TOP[cp.top].toLowerCase() + '. ' + (sp.lit ? 'It was under that orange streetlight, though.' : 'I got a good look.'); note('top', cp.top, tag); note('col', color, tag, color !== cp.col); }
        else { const c2 = sep ? cp.col : color; say = 'I passed ' + him + ' on the sidewalk. ' + c2[0].toUpperCase() + c2.slice(1) + ', ' + (cp.bag === 'none' ? 'nothing in his hands' : 'a ' + BAG[cp.bag].toLowerCase()) + '. ' + he[0].toUpperCase() + he.slice(1) + ' went ' + cp.dir + ', toward the bus depot.'; note('col', c2, tag, c2 !== cp.col); note('bag', cp.bag, tag); note('dir', cp.dir, tag); say += ' ' + ({ limp: 'And ' + he + ' was limping. Favoring the left leg.', cast: 'Oh, and a cast. On the right wrist, the white kind.', lace: 'One shoelace was orange. The other one was white. Weird, right?', scar: 'There was a scar through one eyebrow. I noticed because ' + he + ' looked right at me.' })[cp.mark]; keyFound(tag); }
        const back = o === 'open' && k === 'w1' && color !== cp.col;
        // point out a contradiction (dialogue plan item 111): when this witness's color doesn't match what the other one
        // told you, you can read their words back and ask. The answer settles it, and the case file keeps both
        const other = notes.find((n) => n.row === 'col' && n.src !== tag && !/retold|pressed/.test(n.src) && !notes.some((m) => m.row === 'col' && m.src === n.src + ', retold')), myCol = (notes.filter((n) => n.row === 'col' && n.src === tag).pop() || {}).val, contra = !back && other && myCol && other.val !== myCol; /* open first, then narrow (rec 51): the follow-up that helps is the one that takes them back there (rec 53) */
        body.innerHTML = '<p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(say) + '”</p>' + (contra ? '<div id="ivContra"><button type="button" class="woOpt" data-c="1">' + esc('"' + other.src + ' told me ' + other.val + '. You\'re saying ' + myCol + '?"') + '<small class="wlv">Point out the difference</small></button></div>' : '') + (back ? '<div id="ivBack">' + shuffle([['ctx', '"Take me back there. Where were you standing? What was the light doing?"', 'Put them back in the moment'], ['sure', '"Are you sure about the color? It matters."', 'Press on the detail'], ['move', '"Okay. Anything else?"', 'Move on']]).map(([q, t, w]) => '<button type="button" class="woOpt" data-q="' + q + '">' + esc(t) + '<small class="wlv">' + esc(w) + '</small></button>').join('') + '</div>' : '') + '<button type="button" class="woOpt" id="ivCard">Give ' + esc(nm) + ' your card</button><button type="button" id="woNext">Next</button>';
        if (contra) $('ivContra').querySelector('[data-c]').onclick = (ev) => { const bt = ev.currentTarget, lit = other.val !== cp.col, line = lit ? 'Where was ' + other.src + ' standing? Under the streetlight? That light turns everything ' + other.val + '. In daylight it was ' + cp.col + '.' : myCol !== cp.col ? '...Okay. Maybe I\'m mixing it up. ' + other.src + ' was closer. Go with ' + cp.col + '.' : 'I passed right by. It was ' + cp.col + '. I\'d swear to it.';
          note('col', cp.col, tag + ', pressed'); bt.parentNode.innerHTML = '<p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(line) + '”</p>'; H.beep(); if (H.tone) { H.tone(587, .06, 'triangle', .03); H.tone(784, .1, 'triangle', .03, .07); } if (H.buzz) H.buzz('ok'); if (H.stat) H.stat('contradiction'); if (H.evid) H.evid('Statement', 'Contradiction settled: ' + other.src + ' said ' + other.val + ', ' + tag + ' said ' + myCol + '. Settled on ' + cp.col + '.', tag); else if (H.note) H.note('Contradiction settled: ' + other.src + ' said ' + other.val + ', ' + tag + ' said ' + myCol + '. Settled on ' + cp.col + '.'); };
        $('ivCard').onclick = () => { H.addContact('inv:' + nm, { name: nm, role: 'Witness, ' + c.where }); cards.push(nm); $('ivCard').disabled = true; }; $('woNext').onclick = draw;
        if (back) $('ivBack').querySelectorAll('[data-q]').forEach((q) => { q.onclick = () => { const w = q.dataset.q; H.beep(); const line = w === 'ctx' ? 'By the bus shelter, under that streetlight. Everything looks the wrong color under it. ...Huh. Picturing it again, it was ' + cp.col + '. Not ' + color + '. ' + cp.col[0].toUpperCase() + cp.col.slice(1) + '.' : w === 'sure' ? 'I said ' + color + ', didn\'t I? Then it was ' + color + '. I know what I saw.' : 'No. That\'s it. Can I go sit down?';
          if (w === 'ctx') { note('col', cp.col, tag + ', retold'); if (H.tone) { H.tone(659, .07, 'triangle', .03); H.tone(880, .1, 'triangle', .03, .08); } if (H.buzz) H.buzz('ok'); if (H.stat) H.stat('ctxRecall'); } else if (w === 'sure') { const n0 = notes.find((n) => n.row === 'col' && n.src === tag); if (n0) n0.firm = 1; if (H.buzz) H.buzz('tap'); }
          $('ivBack').innerHTML = '<p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(line) + '”</p>'; drawNotes(); }; }); }; }); }
    // the canvass: six doors, four knocks before the trail goes cold
    function door() {
      body.innerHTML = '<p class="ivSay">The block around ' + esc(c.where) + '. You have time for ' + knocks + ' more ' + (knocks === 1 ? 'door' : 'doors') + '.</p><div class="ivDoors">' + sp.doors.map((d, i) => '<button type="button" class="ivDoor' + (d.k ? ' seen' : '') + '" data-i="' + i + '"' + (d.k || !knocks ? ' disabled' : '') + '><b>' + esc(d.name) + '</b><small>' + esc(d.k || (knocks ? 'Knock' : 'Out of time')) + '</small></button>').join('') + '</div><div id="ivDoorSay"></div>';
      body.querySelectorAll('.ivDoor').forEach((b) => { b.onclick = () => { const d = sp.doors[+b.dataset.i]; knocks--; H.beep(); const cp = sp.cul; let say, extra = '';
        if (d.r === 'cam') { say = 'My camera points at the street. Take a look, it keeps a week.'; d.k = 'Camera'; camOpen = true; }
        else if (d.r === 'saw') { say = 'Somebody cut through my yard around then. ' + (cp.bag === 'none' ? 'Empty-handed' : BAG[cp.bag]) + ', going ' + cp.dir + '.'; d.k = 'Saw something'; note('bag', cp.bag, d.name); note('dir', cp.dir, d.name); }
        else if (d.r === 'nosy') { const rc = R(['black', 'gray']); say = 'Everybody knows it is that kid from the end of the block. Always in a ' + rc + ' hoodie.'; d.k = 'A rumor'; note('top', 'hoodie', 'rumor', cp.top !== 'hoodie'); note('col', rc, 'rumor', rc !== cp.col); }
        else if (d.r === 'none') { say = 'Nobody answers. A newspaper sits on the mat.'; d.k = 'Nobody home'; extra = '<button type="button" class="woOpt" id="ivLeave">Leave your card in the door</button>'; }
        else if (!sp.vch && (sp.vch = MB.voucher ? MB.voucher() || 0 : 0)) { say = 'I don\'t talk to police. Nothing personal.'; d.k = 'Won\'t talk'; d.r = 'shut'; extra = '<button type="button" class="woOpt" id="ivVouch">Ask ' + esc(sp.vch.name) + ' to vouch for you</button>'; } /* item 132: a regular who trusts you lives on this block */
        else { say = R(['Sorry, I was at work all day.', 'Didn\'t see a thing. My dog might have.', 'I had headphones in. Sorry, officer.']); d.k = 'Saw nothing'; }
        draw(); $('ivDoorSay').innerHTML = '<p class="ivSay"><b>' + esc(d.name) + ':</b> “' + esc(say) + '”</p>' + extra;
        if (d.r === 'shut') $('ivVouch').onclick = () => { const v = sp.vch, say2 = v.first + ' knocks for you. "It\'s me. This one\'s alright." The door opens wider. "Okay. Somebody cut across my steps around then. ' + (cp.bag === 'none' ? 'Empty-handed' : BAG[cp.bag]) + ', going ' + cp.dir + '."'; d.k = 'Vouched for'; note('bag', cp.bag, d.name); note('dir', cp.dir, d.name); MB.vouched(v, d.name); draw(); $('ivDoorSay').innerHTML = '<p class="ivSay">' + esc(say2) + '</p>'; };
        if (extra) $('ivLeave').onclick = () => { cards.push(d.name); $('ivLeave').disabled = true; $('ivLeave').textContent = 'Card left'; }; }; }); }
    // the footage: scrub to the minute, clip who you think it is
    function cam() {
      body.innerHTML = '<p class="ivSay">' + (opt.phone ? 'They send you the clip.' : reg ? 'The camera at ' + esc(reg.who) + ' is on your registry. They sent the clip before you asked.' : 'The camera covers the sidewalk.') + ' Dispatch said ' + hmc(sp.win[0]) + ' to ' + hmc(sp.win[1]) + '.</p><canvas class="ivCam" id="ivCam" width="320" height="150"></canvas><input type="range" class="ivScrub" id="ivScrub" min="0" max="39" value="' + (clip != null ? clip : 0) + '"><div class="ivCamRow"><span id="ivTime"></span><button type="button" id="ivClip">Clip this frame</button></div><div id="ivClipSay"></div>';
      const cv = $('ivCam'), sc = $('ivScrub'), show = () => { const m = +sc.value; drawFrame(cv, sp, m); $('ivTime').textContent = hmc(m); $('ivClip').disabled = !inFrame(sp, m).length; };
      sc.oninput = show; show();
      $('ivClip').onclick = () => { const m = +sc.value, f = inFrame(sp, m); if (!f.length) return; const p = (f.find((x) => x[0] === sp.cul) || f.find((x) => x[0] === sp.dec) || f[0])[0]; clip = m; const tag = 'camera ' + hmc(m);
        ['top', 'col', 'hat', 'bag', 'dir'].forEach((r) => note(r, p[r], tag, p[r] !== sp.cul[r])); sp.clipped = p === sp.cul ? 'cul' : p === sp.dec ? 'dec' : 'x';
        $('ivClipSay').innerHTML = '<p class="ivSay">Clipped at ' + hmc(m) + '. ' + (m < sp.win[0] || m > sp.win[1] ? 'That is outside the window dispatch gave you.' : 'That is inside the window.') + '</p>'; drawNotes(); }; }
    // the BOLO: one answer per line, from what you have (or unknown)
    function bolo() {
      body.innerHTML = '<p class="ivSay">What goes out to every unit. Only send what you can stand behind.</p>' + ROWS.map(([r, lab, V]) => { const seen = [...new Set(notes.filter((n) => n.row === r).map((n) => n.val))];
        return '<label class="ivRow"><span>' + lab + '</span><select data-r="' + r + '"><option value="">Unknown</option>' + seen.map((v) => '<option value="' + v + '"' + (chose[r] === v ? ' selected' : '') + '>' + esc(V[v]) + ' (' + esc(notes.filter((n) => n.row === r && n.val === v).map((n) => n.src).join(', ')) + ')' + (notes.some((n) => n.row === r && n.val === v && n.conf) ? ' · confirmed' : '') + '</option>').join('') + '</select></label>'; }).join('') + '<button type="button" id="ivSend">Send the BOLO to dispatch</button>';
      body.querySelectorAll('select').forEach((s) => { s.onchange = () => { chose[s.dataset.r] = s.value; }; });
      $('ivSend').onclick = () => recap(); }
    // read it back before it goes out (mechanics item 102), then say how sure you are (item 81): sure and right pays the
    // most; sure and wrong pays nothing and gets a word from your partner; "I think so" pays a little unless it's wrong
    function recap() { const picks = Object.entries(chose).filter(([, v]) => v); if (!picks.length) return finish(true);
      const rows = picks.map(([r, v]) => { const src = notes.filter((n) => n.row === r && n.val === v), lab = ROWS.find((x) => x[0] === r); return esc(lab[2][v]) + ' <em>(' + esc(src.map((n) => n.src).join(', ') || 'nobody') + (src.some((n) => n.conf) ? ', confirmed' : '') + ')</em>'; });
      body.innerHTML = '<p class="ivSay"><b>' + esc(HN) + '</b>, reading it back before you key up: "So we\'re resting on this."</p><ul class="ivRecap" style="margin:4px 0 8px;padding-left:18px;font-size:.88rem">' + rows.map((x) => '<li>' + x + '</li>').join('') + '</ul><p class="ivSay">How sure are you?</p>' +
        '<button type="button" class="woOpt" data-s="1">Sure. Send it.<small class="wlv">Right pays the most; wrong pays nothing</small></button><button type="button" class="woOpt" data-s="0">I think so. Send it.<small class="wlv">Pays a little unless it\'s wrong</small></button><button type="button" class="woOpt" data-s="x">Change one first<small class="wlv">Back to the BOLO</small></button>';
      body.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { H.beep(); if (b.dataset.s === 'x') { tab = 'bolo'; draw(); return; } sp.sure = b.dataset.s === '1'; finish(true); }; }); }
    // a hint, honestly priced (mechanics item 101): the first points to a place, the second names the clue; each takes a
    // little off what the BOLO pays. You never stall; working it out alone pays the most.
    function hint() { sp.hints = (sp.hints | 0) + 1; const cp = sp.cul, n = sp.hints; let say;
      if (n === 1) say = !sp.key ? 'The passer-by hasn\'t told you everything. Let them tell it their way.' : !camOpen ? 'One of those doors on the block has a camera. Knock.' : clip == null ? 'Scrub the footage, inside the window dispatch gave you.' : 'Two of your notes don\'t agree. Put them side by side.';
      else say = 'What breaks it: ' + MARK[cp.mark].toLowerCase() + '. ' + (sp.key ? 'You have it. Put it in the BOLO.' : 'The passer-by saw it. Ask them open.');
      const h = $('ivHint'); if (h) { h.disabled = n >= 2; h.textContent = n >= 2 ? 'No more hints' : 'Ask ' + HN + ' again'; }
      const pEl = document.createElement('p'); pEl.className = 'ivLink'; pEl.innerHTML = '<b>' + esc(HN) + ':</b> "' + esc(say) + '"'; $('ivNotes').appendChild(pEl); H.beep(); if (H.stat) H.stat('invHint'); }
    function finish(sent) { if (closed) return; closed = true; document.body.classList.remove('woOn'); H.closeModal();
      const picks = sent ? Object.entries(chose).filter(([, v]) => v) : [], right = picks.filter(([r, v]) => sp.cul[r] === v).length, wrong = picks.length - right;
      if (sent) rec(4, /A BOLO should include as much as possible/i, 'You are sending a BOLO. What goes in it?', picks.length >= 3 && !wrong);
      const keyRight = picks.some(([r, v]) => r === 'mark' && v === sp.cul.mark), out = wrong ? 'wrong' : right >= 4 || (right >= 3 && (sp.clipped === 'cul' || keyRight)) ? 'solved' : 'open'; sp.keyUsed = keyRight;
      { const base = sent ? (sp.sure ? (out === 'solved' ? 15 : 0) : (out === 'solved' ? 6 : out === 'open' ? 3 : 0)) : 0, pay = Math.max(0, base - 4 * (sp.hints | 0)); if (pay && H.award) H.award(pay, sp.sure ? 'sure, and right' : 'a careful BOLO'); if (sent && sp.sure && out === 'wrong') sp.sureWrong = 1; if (sent && sp.sure && out === 'solved' && H.stat) H.stat('invSure'); }
      sp.out = out; sp.right = right; sp.wrong = wrong; sp.cards = cards; sp.picks = Object.fromEntries(picks); c.invRow = ['🔎', 'Investigation', out === 'solved' ? 10 : out === 'open' ? Math.min(6, 2 + right) : 2, 10, out === 'solved' ? 'Your BOLO found them' + (keyRight ? ', on the detail that broke it' : '') + (sp.sure ? ', and you were sure' : '') + (sp.hints ? ' (' + sp.hints + (sp.hints > 1 ? ' hints' : ' hint') + ')' : '') : out === 'wrong' ? 'Your BOLO stopped the wrong person' + (sp.sure ? '. You were sure. ' + HN + ': "Sure is for when two sources agree."' : '') : right ? 'Not enough to find them yet' : 'The trail went cold'];
      H.caseNote(c.title + ' at ' + c.where + ': ' + (notes.length ? notes.map((n) => n.src + ' said ' + ROWS.find((r) => r[0] === n.row)[2][n.val].toLowerCase()).join('; ') : 'no leads') + '. BOLO: ' + (picks.length ? picks.map(([r, v]) => ROWS.find((x) => x[0] === r)[2][v].toLowerCase()).join(', ') : 'none sent') + '.');
      if (out === 'open' && !opt.phone) H.coldAdd(c, sp); if (out === 'solved' && !opt.phone && MB.luOffer) MB.luOffer(c, sp); /* a fair photo lineup next (mechanics item 72, lineup.js) */ done(out); }
    $('ivBolo').onclick = () => { tab = 'bolo'; draw(); }; $('ivLater').onclick = () => finish(false); if ($('ivHint')) $('ivHint').onclick = hint;
    draw();
  }
  // how it ended, in place of the call's usual ending (callvoice.js)
  function ending(c, cid) { const sp = c.inv || {}; CUR = sp; const o = sp.out || 'open', K = KINDS[sp.k] || KINDS[0], u = R(['2-Bravo-7', '1-Charlie-3', '3-Delta-9']);
    const line = o === 'solved' ? u + ' stops someone matching your BOLO two blocks ' + sp.cul.dir + '. ' + (sp.cul.sex === 'f' ? 'She' : 'He') + ' still has ' + K.took + (sp.cul.bag !== 'none' ? ', in the ' + BAG[sp.cul.bag].toLowerCase() + '.' : '.')
      : o === 'wrong' ? u + ' stops someone who matches your BOLO. They were at work all afternoon, and their manager says so. They are not happy, and they are right.'
      : 'You file the report. Without more to go on, the case stays open.' + (sp.cards && sp.cards.length ? ' Your card is with ' + sp.cards.length + (sp.cards.length > 1 ? ' people.' : ' person.') : '');
    c.ended = { good: o === 'solved', line, read: o !== 'wrong' }; return [['narr', line]]; }
  // the facts as you sent them, each marked right, wrong or unknown, for the replay (rec 151)
  function rebuild(sp) { if (!sp || !sp.cul || !sp.picks) return null; const p = sp.picks, f = {}; ROWS.forEach(([r, lab, V]) => { const v = p[r]; f[r] = { v: v || null, ok: v ? v === sp.cul[r] : null, label: v ? V[v] : lab + ' unknown' }; }); f.hex = f.col.v ? COLS[f.col.v] : null; f.took = (KINDS[sp.k] || KINDS[0]).where; return f; }
  return { fits, run, ending, KINDS, spec, inFrame, rebuild };
}

// cold cases: open investigations wait for a call back from someone you left a card with
export function installColdCases(H, INV) {
  const S = H.S; let t = 240 + Math.random() * 200;
  const list = () => { if (S.cold && !Array.isArray(S.cold)) { S.coldRec = S.coldRec || S.cold; S.cold = []; } return (S.cold = S.cold || []); }; /* a save from 539d789 kept the Records files here; they live in S.coldRec */
  function add(c, sp) { const L = list(), myst = Math.random() < .3 ? ODD[Math.floor(Math.random() * ODD.length)] : null;
    L.push({ t: c.title, w: c.where, d: H.did(), at: Date.now(), sp: { base: sp.base, k: sp.k, cul: sp.cul, dec: sp.dec, win: sp.win, seed: sp.seed, doors: [], w1: sp.w1, w2: sp.w2 }, cards: (sp.cards || []).slice(0, 4), myst, done: 0 }); if (L.length > 12) L.shift();
    H.caseNote('Open case: ' + c.title + ' at ' + c.where + '.' + (myst ? ' Left behind: ' + myst + '.' : '')); H.stat('invOpen'); }
  // every few minutes on duty, someone who has your card may call with the piece you were missing
  function tick(dt) { if (!H.ready()) return; t -= dt; if (t > 0) return; t = 300 + Math.random() * 240;
    const C = list().filter((x) => !x.done && !x.myst && x.cards.length && Date.now() - x.at > 60000); if (!C.length) return; const k = C[Math.floor(Math.random() * C.length)], who = k.cards[Math.floor(Math.random() * k.cards.length)];
    const id = H.sayAs('coldcall', { name: who, icon: '📱', role: 'Calling your work cell' });
    H.dialogue([['narr', 'Your work cell buzzes. A number you do not know.'], [id, 'Officer? You left your card. It is about ' + k.t.toLowerCase() + ', back at ' + k.w + '. My camera caught something. Want to see it?'],
      ['choice', [{ t: '"Can you send me the clip?"', reply: [['wait', (res, resume) => { const c = { title: k.t, where: k.w, inv: Object.assign({}, k.sp, { doors: [] }) };
        INV.run(c, id, res, (out) => { k.done = out === 'solved' ? 1 : 0; if (k.done) { H.award(60, 'Cold case closed'); H.stat('invCold'); H.caseNote('Closed: ' + k.t + ' at ' + k.w + ', from a clip a resident sent.'); H.toast('🗂️ Cold case closed: ' + k.t + '.'); if (MB.caseClosed) MB.caseClosed({ t: k.t, w: k.w, steps: [['📞', k.t], ['🪪', 'Your card left at the door'], ['📱', who + '\'s clip'], ['🚓', 'The BOLO stop']] }); /* the case closed ceremony (mechanics item 80) */ } resume(); }, { phone: who + ' sends you the clip from that afternoon. Same time window as before.' }); }]] },
        { t: 'Thank them, and say you will pass it to detectives', reply: [['narr', 'You forward it with a note. Someone else will close it, maybe.']], fx: () => { k.done = 2; } }]]], null, { kicker: 'WORK CELL' }); }
  return { add, tick, list, why: () => H.ready() };
}
