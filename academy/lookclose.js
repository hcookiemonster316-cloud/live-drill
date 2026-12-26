// Look closely (owner's call, 2026-12-20: "Look closely mode"; the problem, in the owner's words: "Most encounters,
// clues, events are self initiated rather than being initiated by the player. The player should feel more in
// control."). Toggle it (the eye button beside the action button, or V on a keyboard): time slows, the street dims
// around your officer, and what a trained eye would catch inside a radius gets a soft outline with our own icon: hands,
// body language, items, exits, plates, smells. Tap one to notice it. Each noticed detail goes into the shared
// conversation state (talkstate.js notice), so the next conversation knows you saw it: a walker you read gets a line
// that fits what they're going through, anyone else gets a beat where you can bring it up, and the case file gets the
// ones that matter (a plate, a scene, something off). Noticing gives better options; it never skips a fact check.
// Observation (the perception stat and how often you "look it over first") widens the radius.
// Loop: take a call -> choose how to handle it. Reads the walkers, regulars, citizens, the call, traffic, the BOLO,
// observation spots and caches; feeds talkstate (the next conversation), pedVerbs and every dialogue (better options),
// the case file and the stats. Cheap: the scan runs three times a second only while the mode is on; marks are a dozen
// DOM buttons moved with a transform; the dimming is one CSS gradient. Nothing runs while it is off.
import { svg } from './icons.js';
export const MORE = []; /* providers: (P, near) => [{ key, x, y, kind, txt, who, fn }] */
const KIND = { hands: ['hand', 'Hands'], body: ['silhouette', 'Body'], item: ['magnifier', 'Item'], exit: ['exit', 'Exit'], plate: ['plate', 'Plate'], smell: ['nose', 'Smell'] };
// what a walker might be going through, two things that give it away, and the line that fits once you've seen them
export const STATES = {
  lost: { d: [['body', 'Turning in a slow circle at the corner'], ['item', 'Phone map open, held sideways']], say: '"Looks like you\'re turned around. Where are you headed?"', reply: ['Is it that obvious? Founders Plaza. I\'ve passed this corner three times.', 'Two blocks that way, past the bank. Thank you. Really.'], role: 'Turned around' },
  hurry: { d: [['body', 'Checks the time every few seconds'], ['item', 'Work badge still clipped on']], say: '"Running late? I won\'t keep you long."', reply: ['Twelve minutes late. My manager counts.', 'Thanks. Have a good one.'], role: 'In a hurry' },
  upset: { d: [['hands', 'Phone gripped tight, knuckles pale'], ['body', 'Jaw set, staring at nothing']], say: '"Rough phone call? You want a second before you go?"', reply: ['My landlord. Again.', '...Thanks for asking. I\'m okay. I will be.'], role: 'Upset' },
  hurt: { d: [['body', 'Favoring the left leg'], ['hands', 'A scraped palm, still bleeding']], say: '"That hand looks bad. Can I take a look?"', reply: ['Tripped on the curb. It\'s nothing.', '(It isn\'t nothing. You clean it with the kit from your belt.) Okay. Thank you.'], role: 'Hurt', help: 1 },
  waiting: { d: [['item', 'Bus pass in hand'], ['body', 'Watching the road, up on their toes']], say: '"Bus running late again?"', reply: ['Twenty minutes. The 9 never comes on time.', 'You\'d think they\'d fix that. Anyway. Thanks, officer.'], role: 'Waiting on a bus' },
  paint: { d: [['hands', 'One hand stays in a jacket pocket'], ['item', 'Blue paint on the fingertips']], say: '"Nice color on your fingers. Painting somewhere?"', reply: ['(They pull the hand out of the pocket. A spray cap.) It\'s a mural. The owner said yes.', 'Mostly yes. I\'ll go ask him again.'], role: 'Paint on the hands', note: 1 },
  drink: { d: [['smell', 'Beer on the breath, early in the day'], ['body', 'Leaning on the wall to stay steady']], say: '"Long night? Let\'s get you sitting down with some water."', reply: ['I\'m fine. I\'m... yeah. Water.', '(They sit. They stop swaying.) Thanks. My sister\'s coming.'], role: 'Unsteady', help: 1 },
  fine: { d: [['body', 'Relaxed, humming to themselves']], say: '"Sounds like a good day so far."', reply: ['Can\'t complain. Well, I can. I won\'t.'], role: 'Having a good day' } };
const ORDER = ['lost', 'hurry', 'upset', 'hurt', 'waiting', 'paint', 'drink', 'fine', 'fine', 'waiting', 'hurry', 'lost'];
const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const KIDS = ['lost', 'waiting', 'fine', 'hurt', 'fine'];
export function stateOf(key, p) { const h = hash(key); return p && (p.kid || p.age === 'kid') ? KIDS[h % KIDS.length] : ORDER[h % ORDER.length]; } /* a child is never the one who smells of beer */
export function installLookClose(H) {
  const body = document.body; let on = false, raf = 0, scanT = 0, veil = null, tally = null, nTotal = 0;
  const marks = new Map(), NOT = new Map(); // NOT: what you noticed, by key, for the next conversation
  const R = () => Math.min(9, 4.2 + (H.per ? H.per() : 0) * .6 + Math.max(0, (H.obsLvl ? H.obsLvl() : 1) - 1) * .5);
  const can = () => H.street() && !H.P().inCar && !H.P().boat;
  function toggle() { if (on) return off(true); if (!can()) { if (H.toast) H.toast(H.P().inCar ? '👀 Step out of the car to look closely.' : '👀 Nothing to look at closely right now.'); if (H.beep) H.beep(170, .05, 'sine', .02); return; } start(); }
  function start() { on = true; body.classList.add('lookOn'); if (!veil) { veil = document.createElement('div'); veil.id = 'lookVeil'; veil.setAttribute('aria-hidden', 'true'); body.appendChild(veil); tally = document.createElement('div'); tally.id = 'lookTally'; tally.innerHTML = '<i>' + svg('eyes') + '</i><b>LOOK CLOSELY</b><span></span>'; body.appendChild(tally); }
    veil.hidden = false; tally.hidden = false; tallyTxt(); if (H.hold) H.hold(); /* toasts wait until you're done looking */ H.setScale(.35); if (H.anim) H.anim('look'); scanAround();
    if (H.beep) { H.beep(520, .09, 'sine', .03); H.beep(390, .14, 'sine', .03, .08); } if (H.buzz) H.buzz('confirm'); if (H.stat) H.stat('lookClose'); scanT = 0; loop(); }
  function off(byYou) { if (!on) return; on = false; body.classList.remove('lookOn'); H.setScale(1); cancelAnimationFrame(raf); marks.forEach((m) => m.el.remove()); marks.clear(); openG = null; body.classList.remove('lkFanOn'); if (cap) cap.hidden = true; if (veil) veil.hidden = true; if (tally) tally.hidden = true; if (byYou && H.beep) { H.beep(390, .06, 'sine', .025); H.beep(560, .08, 'sine', .025, .06); } if (byYou && H.buzz) H.buzz('touch'); }
  // the cadet scans: a point one way, then the other
  let scanI = 0; function scanAround() { const P = H.P(); scanI = 0; const go = () => { if (!on || scanI > 1) return; const s = scanI++ ? -1 : 1; if (H.anim) H.anim('look', P.x + s * 2, P.y - s * 2); setTimeout(go, 700); }; go(); }
  const tallyTxt = () => { if (tally) tally.querySelector('span').textContent = nTotal ? 'Noticed ' + [...NOT.values()].filter((n) => Date.now() - n.t < 180000).length : 'Tap what stands out'; };
  // everything worth noticing within the radius
  function details() { const P = H.P(), r = R(), out = [], near = (o) => Math.hypot(o.x - P.x, o.y - P.y) < r;
    const people = []; for (const p of H.peds()) if (!p.bike && !p.dog && near(p)) people.push(p); people.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    people.slice(0, 5).forEach((p) => { const k = p._lk2 || (p._lk2 = H.pedKey(p) + ':' + ((Math.random() * 1e6) | 0)); /* one person, not everyone who dresses alike */ if (p.flag && p.flag.f) { const F = FLAGD[p.flag.f.k] || FLAGD.lost; out.push({ key: 'f:' + k, ent: p, x: p.x, y: p.y, kind: F[0], txt: F[1], say: F[2], reply: F[3], who: 'flag' }); return; } if (p.lkx) { out.push({ key: 'x:' + k, ent: p, x: p.x, y: p.y, kind: p.lkx.kind, txt: p.lkx.txt, who: 'x', note: p.lkx.note, fn: p.lkx.fn }); return; } /* a walker another system marked for a trained eye (the sketch, mechb.js) */
      const sk = stateOf(k, p), st = STATES[sk]; st.d.forEach(([kind, txt], i) => out.push({ key: 'p:' + k + ':' + i, ped: k, st: sk, ent: p, x: p.x, y: p.y, kind, txt, i, say: st.say, reply: st.reply[0], who: 'ped' })); });
    for (const g of H.regs()) if (g.n && !g.n.cat && near(g)) { const RB = REGD[hash(g.n.id) % REGD.length]; out.push({ key: 'r:' + g.n.id, ent: g, x: g.x, y: g.y, kind: RB[0], txt: RB[1], say: RB[2], reply: RB[3], who: 'reg' }); }
    for (const c of H.citizens()) if (near(c)) out.push({ key: 'c:' + Math.round(c.x) + ',' + Math.round(c.y), ent: c, x: c.x, y: c.y, kind: 'item', txt: 'A folded flyer, a question rehearsed under the breath', say: '"You look like you\'ve got a question. Go ahead."', reply: 'Oh. Yes. Sorry, I was working up to it.', who: 'cit' });
    const c = H.call(); if (c && c.x != null && Math.hypot(c.x - P.x, c.y - P.y) < r + 3) { out.push({ key: 'call:' + c.inc + ':exit', x: c.x + 1.2, y: c.y - .6, kind: 'exit', txt: 'A side gate standing open', say: '"Before we start: who else is here? That side gate is open."', reply: 'The gate? It\'s always open. Nobody\'s back there. I think.', who: 'call', note: 'Side gate open at ' + c.where + '.' });
      const tl = H.tell && H.tell(c); if (tl) out.push({ key: 'call:' + c.inc + ':tell', x: c.x - .7, y: c.y + .8, kind: tl.kind || 'item', txt: tl.txt.charAt(0).toUpperCase() + tl.txt.slice(1), who: 'call', tell: tl.id, note: tl.txt.charAt(0).toUpperCase() + tl.txt.slice(1) + ', at ' + c.where + '.' }); /* the scene's own tell (callplay.js truths): seen before contact, the call can use it */
      const car = H.traffic().find((t) => Math.hypot(t.x - c.x, t.y - c.y) < 5); if (car) out.push({ key: 'call:' + c.inc + ':plate', x: car.x, y: car.y, ent: car, kind: 'plate', txt: plateOf(car) + ', parked close, engine ticking', say: '"Whose car is that? The engine\'s still warm."', reply: 'That one? My cousin\'s. He just got here. Why?', who: 'call', note: 'Plate ' + plateOf(car) + ' parked at ' + c.where + ', engine warm.' }); }
    const bo = H.bolo && H.bolo(); for (const t of H.traffic()) { if (!near(t) || !(t.stopped || t.yieldT > 0 || t.moving === false)) continue; const hit = bo && bo.on && t.color === bo.color; out.push({ key: 't:' + plateOf(t), x: t.x, y: t.y, ent: t, kind: 'plate', txt: plateOf(t) + (hit ? ', the lookout\'s color' : ', idling'), who: 'car', bolo: hit ? t : null, note: hit ? 'Plate ' + plateOf(t) + ': same color as the lookout. Worth running.' : null }); if (out.length > 16) break; }
    for (const o of H.observes()) if (!o.seen && near(o)) out.push({ key: 'o:' + Math.round(o.x) + ',' + Math.round(o.y), x: o.x, y: o.y, kind: 'item', txt: o.text, who: 'obs', obs: o, note: 'Something off: ' + o.text + '.' });
    for (const k of H.caches()) if (!k.shown && near(k)) out.push({ key: 'k:' + Math.round(k.x) + ',' + Math.round(k.y), x: k.x, y: k.y, kind: 'item', txt: 'Something glints under there', who: 'cache', cache: k });
    for (const f of MORE) { try { f(P, near).forEach((x) => out.push(x)); } catch (e) {} } /* other modules' things worth a look (plaques.js) */
    return out.slice(0, 18); }
  // one marker per person or thing, over their head; a person's details fan out beside it when you tap it. Markers are
  // spread so none overlaps another (a few passes of push-apart over a dozen boxes), and one caption at a time shows
  // what you just noticed, in a line of its own under the LOOK CLOSELY pill
  const gid = (d) => (d.ped ? 'p:' + d.ped : d.key.replace(/:\d+$/, '')), HEAD = { hands: -40, body: -40, item: -40, smell: -40, exit: -16, plate: -18 };
  let openG = null, cap = null, capT = 0;
  // the clear band: below the top HUD, above the tally, the caption and the thumb buttons; markers never leave it
  let band = null, bandT = 0; function clearBand() { const t = performance.now(); if (band && t - bandT < 1000) return band; bandT = t; const vw = innerWidth, vh = innerHeight; let top = 8, bot = vh - 8;
    for (const sel of ['#hud .hTop', '.hTop', '#hChips', '#mini']) { const e = document.querySelector(sel); if (e && e.getClientRects().length) { const r = e.getBoundingClientRect(); if (r.bottom < vh * .4 && r.left < vw * .6) top = Math.max(top, r.bottom + 4); } }
    for (const e of [tally, document.getElementById('actBtn'), document.getElementById('lookBtn'), document.querySelector('.hBot')]) { if (e && !e.hidden && e.getClientRects().length) { const r = e.getBoundingClientRect(); if (r.top > vh * .5) bot = Math.min(bot, r.top - (e === tally ? 64 : 6)); } } /* over the tally, room for the caption's two lines */
    return (band = { l: 24, r: vw - 24, t: top + 22, b: bot - 34 }); }
  function layout() { const z = Math.max(.85, Math.min(1.6, H.zoom())), pts = [], B = clearBand(); marks.forEach((m) => { const d = m.d, s = H.toScreen(d.ent ? d.ent.x : d.x, d.ent ? d.ent.y : d.y); m.x = s[0] + (d.who === 'reg' ? 30 * z : 0); m.y = s[1] + (d.who === 'reg' ? -22 : HEAD[d.kind] || -30) * z; /* a regular's name tag sits over their head: their marker goes beside it */ pts.push(m); });
    /* each marker is a 40 x 54 box with its label under it: push apart until no two boxes touch, then keep them in the clear band */
    const W2 = 52, H2 = 58; for (let it = 0; it < 8; it++) { let moved = false; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], dx = b.x - a.x, dy = b.y - a.y, ox = W2 - Math.abs(dx), oy = H2 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; moved = true;
        if (ox / W2 < oy / H2) { const p = ox / 2 + .5, sx = dx >= 0 ? 1 : -1; a.x -= sx * p; b.x += sx * p; } else { const p = oy / 2 + .5, sy = dy >= 0 ? 1 : -1; a.y -= sy * p; b.y += sy * p; } }
      for (const m of pts) { m.x = Math.max(B.l, Math.min(B.r, m.x)); m.y = Math.max(B.t, Math.min(B.b, m.y)); } if (!moved) break; }
    pts.forEach((m) => { const tf = 'translate(' + Math.round(m.x) + 'px,' + Math.round(m.y) + 'px)'; if (tf !== m.tf) { m.tf = tf; m.el.style.transform = tf; } const lf = m.x > innerWidth * .62; if (lf !== m.lf) { m.lf = lf; m.el.classList.toggle('fanL', lf); } /* the fan opens toward the open side */ }); }
  function say(t) { if (!cap) { cap = document.createElement('div'); cap.id = 'lookCap'; cap.setAttribute('role', 'status'); document.body.appendChild(cap); } cap.textContent = t; cap.hidden = false; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); clearTimeout(capT); capT = setTimeout(() => { if (cap) cap.hidden = true; }, 2800); }
  function scan() { if (!can()) { off(false); return; } const ds = details(), G = new Map();
    for (const d of ds) { const g = gid(d); if (!G.has(g)) G.set(g, []); G.get(g).push(d); }
    G.forEach((list, g) => { let m = marks.get(g); const d = list[0], K = KIND[list.length > 1 ? 'body' : d.kind] || KIND.item;
      if (!m) { const el = document.createElement('button'); el.type = 'button'; el.className = 'lkMark'; el.innerHTML = '<i></i><small></small><em class="lkN"></em><div class="lkFan"></div>'; body.appendChild(el); m = { el, d, list, g, sig: '' }; marks.set(g, m);
        el.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest && e.target.closest('[data-k]'); if (b) { notice(m, b.dataset.k); return; } if (m.list.length === 1) notice(m, m.list[0].key); else fan(m); }); requestAnimationFrame(() => el.classList.add('in')); }
      m.d = d; m.list = list; const left = list.filter((x) => !NOT.has(x.key)).length, sig = list.map((x) => x.key + (NOT.has(x.key) ? '+' : '')).join('|');
      if (sig !== m.sig) { m.sig = sig; m.el.querySelector('i').innerHTML = svg(list.length > 1 ? 'eyes' : K[0]); m.el.querySelector('small').textContent = list.length > 1 ? (d.who === 'ped' ? 'Person' : 'Look') : K[1]; m.el.querySelector('.lkN').textContent = list.length > 1 && left ? left : ''; m.el.classList.toggle('got', !left); m.el.setAttribute('aria-label', list.length > 1 ? list.length + ' details' : K[1]);
        m.el.querySelector('.lkFan').innerHTML = list.length > 1 ? list.map((x) => '<button type="button" data-k="' + x.key + '" class="' + (NOT.has(x.key) ? 'got' : '') + '"><i>' + svg((KIND[x.kind] || KIND.item)[0]) + '</i><span>' + (KIND[x.kind] || KIND.item)[1] + '</span></button>').join('') : ''; } });
    marks.forEach((m, k) => { if (!G.has(k)) { if (openG === m) { openG = null; body.classList.remove('lkFanOn'); } m.el.remove(); marks.delete(k); } }); }
  function fan(m) { if (openG && openG !== m) openG.el.classList.remove('open'); const o = !m.el.classList.contains('open'); m.el.classList.toggle('open', o); openG = o ? m : null; body.classList.toggle('lkFanOn', o); /* the others step back while one fans out */ if (H.beep) H.beep(o ? 760 : 600, .03, 'triangle', .02); if (H.buzz) H.buzz('touch'); }
  function loop() { raf = requestAnimationFrame(loop); if (!on) return; const now = performance.now(); if (now - scanT > 330) { scanT = now; try { scan(); } catch (e) { off(false); return; } }
    const P = H.P(), s = H.toScreen(P.x, P.y), s2 = H.toScreen(P.x + R(), P.y), rp = Math.max(60, Math.hypot(s2[0] - s[0], s2[1] - s[1]) * 1.05); veil.style.setProperty('--lx', Math.round(s[0]) + 'px'); veil.style.setProperty('--ly', Math.round(s[1] - 14) + 'px'); veil.style.setProperty('--lr', Math.round(rp) + 'px');
    layout(); }
  // you noticed it: the mark answers (the detail in words, a check, a spark to the tally), a soft two-note and a tap,
  // and it is written where the next conversation and the case file will read it
  function notice(m, key) { const d = (m.list || [m.d]).find((x) => x.key === key) || m.d; if (NOT.has(d.key)) { say(d.txt); if (H.beep) H.beep(700, .03, 'triangle', .02); return; }
    const n = Object.assign({ t: Date.now(), used: false }, d); delete n.ent; NOT.set(d.key, n); nTotal++; m.sig = ''; say(d.txt); m.el.classList.remove('pop'); void m.el.offsetWidth; m.el.classList.add('pop');
    if (H.beep) { H.beep(880, .04, 'triangle', .03); H.beep(1320, .06, 'triangle', .03, .05); } if (H.buzz) H.buzz('touch'); if (H.stat) H.stat('noticed'); fly(m.el); tallyTxt(); try { scan(); } catch (e) {}
    if (H.TS && H.TS.notice) H.TS.notice(d.key, { kind: d.kind, txt: d.txt, who: d.who, st: d.st || null, tell: d.tell || null }); /* a call's tell becomes 'tell:<id>' when the scene opens (talkstate.js) */
    if (openG === m && (m.list || []).every((x) => NOT.has(x.key))) setTimeout(() => { if (openG === m) fan(m); }, 650);
    if (d.note && H.caseNote) H.caseNote('👀 ' + d.note); if (d.who === 'ped' && STATES[d.st] && STATES[d.st].note && H.caseNote && d.i === 1) H.caseNote('👀 Fresh paint on a walker\'s hands near ' + H.nearName(d.x, d.y) + '.');
    if (d.obs) { d.obs.seen = true; if (H.ping) H.ping(d.x, d.y, '#a855f7'); } if (d.cache) { d.cache.shown = true; if (H.ping) H.ping(d.x, d.y, '#fde047'); }
    if (d.fn) { try { d.fn(); } catch (e) {} }
    if (d.bolo) say(plateOf(d.bolo) + ' matches the lookout\'s color. Tap the car to run it.'); }
  function fly(from) { if (!tally) return; const a = from.getBoundingClientRect(), b = tally.getBoundingClientRect(), s = document.createElement('i'); s.className = 'lkSpark'; s.style.left = Math.round(a.left + a.width / 2) + 'px'; s.style.top = Math.round(a.top + a.height / 2) + 'px'; body.appendChild(s);
    requestAnimationFrame(() => { s.style.transform = 'translate(' + Math.round(b.left + 24 - a.left - a.width / 2) + 'px,' + Math.round(b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(.5)'; s.style.opacity = '.2'; }); setTimeout(() => { s.remove(); if (tally) { tally.classList.remove('bump'); void tally.offsetWidth; tally.classList.add('bump'); } }, 480); }
  // ---- the payoff: what you noticed changes the next conversation
  const fresh = (n) => !n.used && Date.now() - n.t < 180000;
  // a walker you read: the line that fits them, first in the list
  function pedOpts(p, id, done) { const k = p._lk2; if (!k) return null; const got = [...NOT.values()].filter((n) => n.ped === k && fresh(n)); if (!got.length) return null; got.forEach((n) => { n.used = true; }); const st = STATES[got[0].st] || STATES.fine;
    return { role: st.role, opt: { t: '👀 ' + st.say, good: 1, fx: () => { if (H.stat) H.stat('noticeUsed'); if (H.trust) H.trust(st.help ? 2 : 1); if (H.award) H.award(st.help ? 15 : 8, 'you noticed first'); if (st.help && H.anim) H.anim('help', p.x, p.y); if (done) done(st); }, reply: [[id, st.reply[0]]].concat(st.reply[1] ? [[id, st.reply[1]]] : []) } }; }
  // anyone else: a beat before their first choice where you can bring up what you saw (never in place of a question)
  function inject(lines) { if (!Array.isArray(lines) || !NOT.size) return lines; const P = H.P(); if (!P) return lines; const got = [...NOT.values()].filter((n) => fresh(n) && n.say && n.who !== 'ped' && Math.hypot(n.x - P.x, n.y - P.y) < 4.5).slice(0, 2); if (!got.length) return lines;
    const i = lines.findIndex((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].length && !l[1].some((o) => o && o.q)); if (i < 0) return lines;
    let spk = null; for (let j = i - 1; j >= 0; j--) { const w = lines[j] && lines[j][0]; if (typeof w === 'string' && !/^(narr|@you|@think|choice|q|fx|wait|look|gate|interrupt)$/.test(w) && typeof lines[j][1] === 'string' && !/^\(over the radio\)/.test(lines[j][1])) { spk = w; break; } } if (!spk) return lines;
    got.forEach((n) => { n.used = true; });
    const beat = ['choice', got.map((n) => ({ t: '👀 ' + n.say, good: 1, trust: 1, fx: () => { if (H.stat) H.stat('noticeUsed'); if (H.award) H.award(8, 'you noticed first'); if (H.TS && H.TS.learn) H.TS.learn('seen:' + n.key); }, reply: [[spk, n.reply]] })).concat([{ t: 'Keep it to yourself for now' }]), 'You noticed something before you got here.'];
    return lines.slice(0, i).concat([beat], lines.slice(i)); }
  /* the key (V) is read by interact.js, which loads this module the first time you use it */
  // anything that takes the screen (a conversation, a card, the car) ends the look; what you noticed stays
  setInterval(() => { if (on && !can()) off(false); }, 300);
  return { toggle, start, off, get on() { return on; }, notice: (key) => { for (const m of marks.values()) if ((m.list || []).some((x) => x.key === key)) { notice(m, key); return true; } return false; }, marks: () => [...marks.values()].flatMap((m) => (m.list || []).map((x) => x.key)), groups: () => marks.size, noticed: () => [...NOT.values()], pedOpts, inject, R, details };
}
const FLAGD = { lost: ['item', 'A phone map, turned around twice', '"You look turned around. Where are you trying to get to?"', 'Founders Plaza. I\'ve been walking in a circle, haven\'t I?'],
  wallet: ['hands', 'A wallet held out like it might bite', '"That wallet isn\'t yours, is it? Good on you for waving."', 'No. It was on the bench. There\'s an ID in it.'],
  hole: ['body', 'Keeps pointing down at the curb', '"Show me where. Is it by the bus stop?"', 'Right there. A kid almost went in it this morning.'] };
const REGD = [['body', 'Keeps glancing up the street', '"Waiting on somebody, or keeping an eye on something?"', 'Bit of both. You\'ll see.'], ['hands', 'Turning a key ring over and over', '"Something on your mind? You\'ve been at those keys a while."', 'Ha. Caught me. Long week.'], ['item', 'A letter folded in a coat pocket, half out', '"Looks like you\'ve been carrying that letter around."', 'You notice everything, don\'t you. Later. Maybe.']];
const PL = 'ABCDEFGHJKLMNPRSTVWXYZ';
export function plateOf(t) { if (t._pl) return t._pl; const h = hash((t.color || '') + (t.ph || '') + (t.id || '') + Math.round(t.sp * 100 || 0) + (t._k || (t._k = Math.random()))); return (t._pl = PL[h % 22] + PL[(h >> 5) % 22] + PL[(h >> 10) % 22] + '-' + String(100 + (h >> 15) % 900)); }
// the tell of each call situation (callplay.js scenes): what you see before contact, the kind of detail, what the cadet
// says about it, how the first person you meet answers. Noticed, the scene's first choice uses it (callplay.js K.choice).
export const TELLS = {
  'prowler:kid': ['wet paint on the gravel by the gate', 'item', '"There\'s wet paint by the gate. Has somebody been tagging the cars?"', 'Paint. ...Yeah. Same kid, a couple of nights now. I should have said.'],
  'prowler:cold': ['a blanket folded on a boxcar step', 'item', '"Somebody folded a blanket on that boxcar step. Does someone sleep out here?"', 'On the cold nights. Maybe. I don\'t lock that one.'],
  'prowler:thief': ['fresh cuts in a signal cable, copper showing', 'item', '"That signal cable has fresh cuts. Has copper gone missing before?"', 'Last week. I didn\'t call it in. Figured nobody would come.'],
  'unsecured:range': ['a range bag by the front door, ear muffs on top', 'item', '"That range bag by the door. Did the owner just get back from shooting?"', 'An hour ago. Carried it in and came right back out.'],
  'unsecured:nephew': ['a second truck in the drive with an out-of-county tag', 'plate', '"Whose truck is that with the out-of-county tag?"', 'His brother\'s. He stays every other weekend.'],
  'unsecured:kid': ['a kid\'s bike dropped on the lawn, front door open', 'item', '"There\'s a kid\'s bike on the lawn and the door\'s open. Who\'s home?"', 'His boy. Two friends. That\'s who I saw with it.'],
  'gunpublic:carry': ['a gun shop bag folded in his back pocket', 'item', '"He\'s got a gun shop bag in his pocket. Did he just buy it?"', 'Could be. He was showing it off like a new phone.'],
  'gunpublic:sale': ['an open backpack, and cash being counted', 'hands', '"Was money changing hands? Somebody over there is counting cash."', 'Yeah. That\'s why I called. It looked like a sale.'],
  'gunpublic:toy': ['black paint flaking off the tip of the barrel', 'item', '"The tip of that barrel is flaking. Could it be painted?"', 'Painted? He\'s a kid. Wait. Is it a toy?'],
  'shots:fireworks': ['paper scraps and a burnt smell behind the dumpster', 'smell', '"Something burnt back by the dumpster. Did you see kids back there?"', 'Kids? Maybe. They were laughing before the bangs.'],
  'shots:backfire': ['a delivery truck idling rough, black smoke at the pipe', 'item', '"That delivery truck runs rough. Did the bangs come when it pulled out?"', 'Now that you say it. Yeah. Every time it leaves.'],
  'shots:real': ['two brass casings by the dock', 'item', '"There\'s brass by the dock. Did you see a car leave after the shots?"', 'A dark sedan. Fast. I didn\'t get the plate.'],
  'barricade:evict': ['an eviction notice taped to the door of 3C', 'item', '"There\'s a notice on 3C\'s door. Did he get it today?"', 'This morning. I taped it up myself. I didn\'t think he\'d...'],
  'barricade:ex': ['kids\' drawings in his window, beer cans on the sill', 'item', '"Kids\' drawings in his window. Where are his kids tonight?"', 'With their mother. She left Friday. He\'s been drinking since.'],
  'barricade:scared': ['a camera taped over the peephole of 3C', 'item', '"He taped a camera over his peephole. Who is he afraid of?"', 'Afraid? I knocked late last night. About the notices. Oh.'],
  'road:phone': ['a phone in the footwell, screen still lit', 'item', '"Your phone is in the footwell, still lit. Were you on it?"', '(a long pause) It buzzed. I looked for one second.'],
  'road:tires': ['front tires worn smooth, no tread left', 'item', '"Your front tires are worn smooth. When were they last looked at?"', 'I know. I know. Payday is Friday.'],
  'road:noins': ['an expired insurance card on the other dash', 'plate', '"The card on that dash is expired. Did you two agree to skip the report?"', 'Well... he asked. He said it would be easier.'],
  'driver:scared': ['a student driver magnet, hands locked on the wheel', 'hands', '"I see the student magnet. Take a breath. You can let go of the wheel."', 'I can\'t. Every time I let go I think it\'ll roll.'],
  'driver:nolicense': ['a learner\'s permit on the seat, no adult in the car', 'item', '"There\'s a learner\'s permit on the seat. Who should be riding with you?"', '...My mom. She doesn\'t know I have the car.'],
  'driver:dare': ['three teens in the car behind, phones up, filming', 'body', '"Your friends behind you are filming. Did they put you up to this?"', 'They said go. I didn\'t. Now I\'m the joke.'],
  'hazard:unaware': ['an oil sheen running into the storm drain', 'item', '"Your oil is running into the storm drain. Did you see it?"', 'Oh no. No, I didn\'t. Where does that go?'],
  'hazard:corners': ['a bag of absorbent, unopened, by the truck', 'item', '"There\'s absorbent right there, unopened. Did you know about this?"', '(won\'t look at the bag) I was going to get to it.'],
  'hazard:boss': ['a work order on the dash, signed by a supervisor', 'item', '"Whose name is on that work order? Did somebody tell you to do it this way?"', 'My boss. Do it this way or don\'t come back, he said.'],
  'welfare:fall': ['a purple bruise on the wrist, a cane left by the door', 'body', '"That wrist looks sore. Did you take a fall?"', 'A little one. Yesterday. Don\'t tell my daughter.'],
  'welfare:heater': ['a space heater glowing a foot from the curtains', 'item', '"Your heater is close to those curtains. Is the heat off in here?"', 'Since Tuesday. The heater is all I\'ve got.'],
  'officer:fine': ['a body camera on the other officer\'s chest, light still green', 'item', '"Your camera was running the whole time? Good. Let\'s write it to match."', 'Start to finish. I want the report to say exactly what it shows.'],
  'officer:gap': ['the other officer\'s camera, its light off', 'item', '"Your camera light is off. When did it go off?"', '(looks at it) ...Before the cuffs. It was on. Then it wasn\'t.'],
  'officer:hurt': ['the other officer flexing one hand, the knuckles swelling', 'hands', '"Your hand is swelling. Let me see it before we write a word."', 'It\'s fine. Okay. It\'s not fine. I can\'t close it all the way.'],
  'active:inside': ['a second-floor window in Courtroom B, blinds pulled shut', 'exit', '"The blinds in Courtroom B just came down. Is he still in there?"', 'Nobody came out that door. He\'s up there. I\'d bet my badge.'],
  'active:fled': ['the loading dock door propped open, no one near it', 'exit', '"The loading dock is standing open. Did anyone go out the back?"', 'That dock is always shut. Somebody went out it. Fast.'],
  'active:ad': ['a deputy\'s empty holster on the holding room bench, through the glass', 'item', '"There\'s an empty holster in the holding room. Whose is it?"', 'That\'s Deputy Price\'s room. ...Oh no. Was it his?'],
  'welfare:fine': ['the phone unplugged at the wall, cord wrapped tight', 'item', '"Your phone is unplugged. Did you and your family have words?"', 'We did. I needed a quiet day. That\'s allowed.'] };
