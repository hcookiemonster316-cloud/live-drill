// Cues: the city signals, you decide (owner, 2026-12-20: "Most encounters, clues, events are self initiated rather
// than being initiated by the player. The player should feel more in control."). Things that used to open on their
// own (a flagger grabbing you, a passer-by blurting a rumor, a rare moment taking the screen, a scene starting at a
// quiet moment) are now cues: visible (a soft ring and our own icon over the person or the spot) and audible (a short
// tone the first time it comes into sight), and they open nothing until you act: E on a keyboard, the action button on
// a phone (actbtn.js), or a tap. Ignored, a cue runs its course the way it would on a real street: the waver gives up,
// the moment passes. The consequence is stated in one line when it happens, never a surprise; when you had seen it,
// the city remembers you passed (S.passed, read back at end of watch).
// A scene that would have started by itself waits as a "wants a word" cue instead: a chip under the radio and Talk on
// the action button. Ignored, it comes back once later; story beats are never lost.
// Loop: drive the city -> take a call -> the city remembers. Reads the walkers, the clock and the street; feeds the
// nearest-thing pick (E, the action button), the case file through each cue's own action, block trust and the end of
// watch recap. Cheap: a quarter-second tick over a handful of cues; draw items are reused per cue.
// people who wave you down: what they ask, the good and the poor answer, and how they take it (interact.js)
export const FLAGS = [
  { k: 'lost', icon: '🧭', name: 'Visitor', role: 'Waved you down', ask: 'Officer! Sorry, I\'m turned around. Which way to Founders Plaza?', good: 'Walk them to the corner and point the way', bad: 'Tell them to look it up on their phone', gl: 'Oh, that\'s easy. Thank you. People here are nicer than I heard.', bl: 'Right. Sure. Thanks anyway.' },
  { k: 'wallet', icon: '🙋', name: 'Jogger', role: 'Waved you down', ask: 'Officer! I found this wallet on the bench. There\'s an ID in it.', good: 'Take it and log it as found property', bad: 'Tell them to keep it, someone will come back', gl: 'Good. I\'d want somebody to do that for me.', bl: '…Keep it? I can\'t keep it.' },
  { k: 'hole', icon: '🚧', name: 'Bus rider', role: 'Waved you down', ask: 'Officer! There\'s a hole by the bus stop a kid could break an ankle in.', good: 'Note the spot and call it in to public works', bad: 'Tell them that\'s not a police problem', gl: 'Thank you. I\'ve told three people. You\'re the first one who wrote it down.', bl: 'Then whose problem is it?' }];
const ANIMK = { flag: 'help', rumor: 'talk', wave: 'talk', rare: 'look', touch: 'search', corner: 'search', lead: 'look' }; /* how your officer acts each one out (interact.js anim) */
import { pixelSign, SIGN_PX } from './pixelsign.js';
// a freestanding sign on two posts, the plate from our own letters (art guide: signs are pixel plates with the ink line)
function signArt(g, x, y, text, night) { const sp = pixelSign(text, night, true), u = SIGN_PX, w = sp.lw * u, h = sp.lh * u, top = y - 20 - h; g.fillStyle = 'rgba(12,16,28,.5)'; g.fillRect(x - w * .32 - 1, top + h - 1, 4, 22); g.fillRect(x + w * .32 - 2, top + h - 1, 4, 22);
  g.fillStyle = night ? '#4b5563' : '#6b7280'; g.fillRect(x - w * .32, top + h, 2, 20); g.fillRect(x + w * .32 - 1, top + h, 2, 20); g.fillStyle = night ? '#6b7280' : '#9ca3af'; g.fillRect(x - w * .32, top + h, 1, 20); g.fillRect(x + w * .32 - 1, top + h, 1, 20);
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(sp, Math.round(x - w / 2), Math.round(top), w, h); g.imageSmoothingEnabled = sm; }
export function installCues(H) {
  const S = H.S, L = [], WQ = []; let chip = null, wcur = null;
  const now = () => performance.now();
  // a cue: { id, x, y | ent, icon, label, w (1 a word, 2 someone needs you, 3 urgent), ttl ms, seenR, act(c), gone(c, seen) -> line, kind }
  function add(o) { const old = L.find((c) => c.id === o.id); if (old) return old; const c = Object.assign({ w: 1, ttl: 60000, seenR: 9, born: now(), seen: false, col: '#fde68a' }, o); L.push(c); beckon(c); return c; }
  // the cue's own gesture: a walker raises a hand, a regular waves; again when it first comes into sight (cached poses, a timer each)
  function beckon(c) { const e = c.ent; if (!e) return; const t = now(); if (e.n) { if (!e.n.cat) e.waveT = Math.max(e.waveT || 0, t + 1600); } else if (!e.wave) { e.gest = 'raise'; e.gestT = t + 1300; } }
  const pos = (c) => (c.ent ? [c.ent.x, c.ent.y] : [c.x, c.y]);
  function drop(c) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); }
  function expire(c) { drop(c); let msg = null; try { msg = c.gone ? c.gone(c, c.seen) : null; } catch (e) {} if (msg && H.jot) H.jot(msg);
    if (c.seen && c.remember !== false) { const p = pos(c); S.passed = S.passed || []; S.passed.push({ k: c.kind || 'cue', label: c.label, fk: c.fk, name: c.name, where: H.nearName ? H.nearName(p[0], p[1]) : '', sh: H.shiftNo ? H.shiftNo() : 0, t: Date.now() }); if (S.passed.length > 20) S.passed.splice(0, S.passed.length - 20); if (H.log) H.log(c.pass || ('You saw it and went on by: ' + c.label.replace(/^[A-Z][a-z]+:\s*/, '').toLowerCase() + (S.passed[S.passed.length - 1].where ? ', near ' + S.passed[S.passed.length - 1].where : '') + '.'), c.passWhy || 'The city keeps track of what you pass by.'); if (H.saveS) H.saveS(); } } /* the end-of-watch log reads it back */
  let acting = false; function act(c) { drop(c); if (H.stat) H.stat('cueAct'); acting = true; try { c.act(c); } catch (e) { console.error(e); } finally { acting = false; } } /* what a cue opens, you started */
  let tT = 0; function tick(dt) { if ((tT -= dt) > 0) return; tT = .25; const P = H.P(); if (!P) return; const tn = now();
    for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; if (c.ent && H.alive && !H.alive(c.ent)) { expire(c); continue; } const p = pos(c), d = Math.hypot(p[0] - P.x, p[1] - P.y);
      if (!c.seen && d < c.seenR && !H.inside()) { c.seen = true; c.seenT = tn; beckon(c); if (H.beep) { H.beep(c.w >= 2 ? 1046 : 880, .05, 'sine', .022); H.beep(c.w >= 2 ? 1318 : 1046, .07, 'sine', .022, .08); } if (H.buzz && c.w >= 2) H.buzz('touch'); }
      if (c.esc && !c.escd && tn - c.born > c.ttl * .5) { c.escd = 1; try { c.esc(c); } catch (e) {} } /* ignored long enough, it grows (the smoke thickens, the waver calls out once) */
      if (tn - c.born > c.ttl) expire(c); }
    if (!wcur && WQ.length && H.street()) showWord(); }
  // the nearest-thing pick reads these: [x, y, label, priority, fn]
  function cands(P, rch) { const out = []; for (const c of L) { const p = pos(c); if (Math.abs(p[0] - P.x) > 3 || Math.abs(p[1] - P.y) > 3) continue; out.push([p[0], p[1], c.label, .4 + c.w * .15, () => rch(p[0], p[1], () => act(c), null, c.anim || ANIMK[c.kind])]); }
    if (wcur) out.push([P.x, P.y - .01, 'Talk: ' + wcur.who + (wcur.n > 1 ? ' (again)' : ''), -.5, () => takeWord()]); return out; }
  function weightAt(x, y) { for (const c of L) { const p = pos(c); if (Math.hypot(p[0] - x, p[1] - y) < .6) return c.w; } return 0; }
  // the mark: a soft ring that breathes, our own icon above it; brighter once you've seen it, red-gold when it matters
  let TN = 0; function draw(list, vis, tn) { TN = tn; if (H.inside()) return; const P = H.P(); for (const c of L) { if (c.nodraw) continue; /* the thing draws its own mark (touch spots, lead ears); over a person the icon sits where a citizen's ? does, under any shout */ const p = pos(c); if (Math.abs(p[0] - P.x) + Math.abs(p[1] - P.y) > 40) continue; const q = H.iso(p[0], p[1]); if (!vis(q[0], q[1])) continue;
      const it = c._it || (c._it = { d: 0, f: () => { const q2 = H.iso(...pos(c)), tn = TN; /* this frame's time, not the first frame's */ H.ring(q2[0], q2[1], c.w >= 3 ? '#f87171' : c.w === 2 ? '#fbbf24' : c.col, tn); if (c.plate && H.ctx) signArt(H.ctx(), q2[0], q2[1], c.plate, H.night && H.night()); if (c.art && H.ctx) c.art(H.ctx(), q2[0], q2[1], tn); /* the thing itself, painted once (lures.js) */ if (!c.plate) H.bubble(q2[0], q2[1] - (c.ent ? 46 : 40), c.icon, c.w >= 3 ? '#f87171' : c.w === 2 ? '#fbbf24' : c.col, tn); if (c.tag && c.seen && H.label) { let ty = q2[1] + 13; const P0 = H.P(), pp = P0 && !P0.inCar ? H.iso(P0.x, P0.y) : null; if (pp && Math.abs(pp[0] - q2[0]) < 12 + c.tag.length * 3.4 && ty + 10 > pp[1] - 46 && ty - 10 < pp[1] + 2) ty = pp[1] + 14; H.label(q2[0], ty, c.tag, c.w >= 2 ? '#fbbf24' : '#fde68a'); } /* standing right beside them, the tag drops under your officer's feet instead of hiding behind you (label() keeps your officer clear) */ } }); it.d = p[0] + p[1] + .9; list.push(it); } }
  // ---- someone in the street who wants you (2026-12-21): the city's people-scenes stand a few steps off as a person
  // with a cue instead of opening on you. o: { id, who, icon, tag, look, w, ttl, pass, run(look) }. They face you, wave
  // when they come into sight, and walk on when it runs out. One path for street life, epilogues, the groups' reps.
  function meet(o) { const P = H.P(); if (!P || !H.spawn || !H.walkNear) return null; let t = null;
    for (let k = 0; k < 14 && !t; k++) { const c = H.walkNear(13); const d = c ? Math.hypot(c[0] + .5 - P.x, c[1] + .5 - P.y) : 0; if (d > 5 && d < 15) t = c; } if (!t) return null;
    const e = H.spawn(t[0] + .5, t[1] + .5, Object.assign({}, o.look || {})); e.face = Math.sign((P.x - P.y) - (e.x - e.y)) || 1; const free = () => { e.wait = 2; e.keep = 0; };
    return add({ id: o.id, ent: e, icon: o.icon, label: 'Talk: ' + o.who, tag: o.tag, w: o.w || 1, ttl: o.ttl || 75000, kind: 'wave', remember: !!o.pass, pass: o.pass, name: o.who,
      gone: (c, seen) => { free(); return o.gone ? o.gone(seen) : null; }, act: () => { try { o.run(Object.assign({}, e, { x: 0, y: 0, path: null, moving: false, wait: 0 })); } finally { setTimeout(free, 4000); } } }); }
  // ---- "wants a word": a scene that would have opened by itself waits for you
  function later(spec, run) { if (WQ.some((w) => w.key && w.key === spec.key)) return true; WQ.push(Object.assign({ who: 'Someone', icon: '💬', n: 1, run }, spec)); if (H.stat) H.stat('wordQueued'); return true; }
  function showWord() { const w = WQ.shift(); if (!w) return; wcur = w; w.t = now();
    if (!chip) { chip = document.createElement('button'); chip.type = 'button'; chip.id = 'wordChip'; chip.className = 'wordChip'; document.body.appendChild(chip); chip.addEventListener('click', (e) => { e.stopPropagation(); takeWord(); }); }
    chip.innerHTML = '<i>' + (w.icon || '💬') + '</i><span>' + H.esc(w.who) + (w.n > 1 ? ' still wants a word' : ' wants a word') + '</span><b>▸</b>'; chip.hidden = false; chip.classList.remove('in'); void chip.offsetWidth; chip.classList.add('in');
    if (H.beep) { H.beep(740, .05, 'triangle', .025); H.beep(988, .07, 'triangle', .025, .07); } if (H.buzz) H.buzz('touch');
    clearTimeout(showWord._t); showWord._t = setTimeout(() => { if (wcur !== w) return; wcur = null; chip.hidden = true; if (w.n < 2) { w.n++; setTimeout(() => { WQ.push(w); }, w.again || 180000); if (H.jot) H.jot('💬 ' + w.who + ' will catch you later.'); } else if (w.lose && H.jot) H.jot(w.lose); }, w.ttl || 60000); }
  function takeWord() { const w = wcur; if (!w) return false; wcur = null; if (chip) chip.hidden = true; clearTimeout(showWord._t); if (H.beep) { H.beep(660, .04, 'triangle', .03); H.beep(990, .06, 'triangle', .03, .05); } if (H.buzz) H.buzz('confirm'); if (H.stat) H.stat('wordTaken'); try { w.run(); } catch (e) { console.error(e); } return true; }
  return { add, meet, drop, act, expire, tick, cands, weightAt, draw, later, takeWord, get list() { return L; }, get acting() { return acting; }, get word() { return wcur; }, get queue() { return WQ; } };
}
// ---- what used to grab you, now asks (loaded with the cues after boot; interact.js holds the timers and the flagger)
// flaggers signal and wait (Help opens their ask); a regular who knows you waves you over (Known on the Beat); a scene the
// city would open by itself waits as "wants a word". I: { CUES, CUEFX, flag, beep, buzz, street, userT, dlgT } from interact.js
export function installAsks(G, I) { const S = G.S, CUES = I.CUES, CUEFX = I.CUEFX, flag = I.flag, now = () => performance.now(), beep = I.beep, buzz = I.buzz, street = I.street;
  // ---- flaggers: they signal and wait; Help opens their ask
  function flagTalk(p, f) { const id = G.sayAs('cit', { look: Object.assign({}, p, { moving: false, path: null, x: 0, y: 0, wave: false }), name: f.name, icon: f.icon, role: f.role });
    G.dialogue([[id, f.ask], ['choice', [{ t: f.good, good: 1, fx: () => { G.blockTrust(1); G.jot('📣 You stopped for them. The block noticed.'); buzz('ok'); G.stat('flagged'); }, reply: [[id, f.gl]] }, { t: f.bad, good: 0, fx: () => { G.blockTrust(-1); }, reply: [[id, f.bl]] }]]], () => {}, { now: 1 }); }
  function flagCue(p) { if (!CUES) return; const f = p.flag.f, who = f.name.toLowerCase(); CUES.add({ id: 'flag', ent: p, icon: '✋', label: 'Help: the ' + who, tag: 'Needs help', w: 2, ttl: 45000, kind: 'flag', fk: f.k, pass: 'A ' + who + ' waved you down and you went on by.', passWhy: 'The block saw it.',
    esc: () => { if (p.flag && G.POL.urgentBark) G.POL.urgentBark(p, G.rnd(['Officer? Please?', 'Over here. Please.', 'Hello? Officer?'])); }, /* ignored a while, they call out once more */
    act: () => { p.flag = null; p.wave = false; flag.p = null; flagTalk(p, f); },
    gone: (c, seen) => { p.flag = null; p.wave = false; if (flag.p === p) flag.p = null; if (!seen || !G.W) return null; G.blockTrust(-1); return '✋ The ' + who + ' stopped waving and walked off. The block saw you pass. Block trust -1.'; } }); }
  function flagTick(dt) { const P = G.P; if (flag.p) { const p = flag.p, tn = now(); if (!G.peds.includes(p) || !p.flag || (!CUEFX && tn > p.flag.until) || G.inside) { if (p.flag) { p.flag = null; p.wave = false; } flag.p = null; return; } p.wait = 9; p.path = []; p.moving = false; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1;
      if (!CUEFX && Math.hypot(p.x - P.x, p.y - P.y) < (P.inCar ? 2.6 : 1.8) && !P.moving && G.streetFree()) { const f = p.flag.f; p.flag = null; p.wave = false; flag.p = null; flagTalk(p, f); } return; }
    if (!G.STREETAMB || (flag.n -= dt) > 0 || !G.streetFree() || G.CUT || G.paused || G.ATTRACT) return; flag.n = 150 + Math.random() * 110;
    const near = G.peds.filter((q) => !q.bike && !q.dog && !q.flag && q.x + q.y >= P.x + P.y - 1 && Math.hypot(q.x - P.x, q.y - P.y) > 5 && Math.hypot(q.x - P.x, q.y - P.y) < 11); /* on the camera's side of you, so a building doesn't hide them */ if (!near.length) return;
    const p = near[(Math.random() * near.length) | 0]; p.flag = { f: FLAGS[(Math.random() * FLAGS.length) | 0], until: now() + 45000 }; p.wave = true; G.WAVERS.push(p); flag.p = p; if (G.POL.urgentBark) G.POL.urgentBark(p, G.rnd(['Officer! Over here!', 'Excuse me! Officer!', 'Hey! Can you help?'])); beep(1480, .05, 'sine', .02); beep(1320, .07, 'sine', .02, .09); if (CUEFX) flagCue(p); }
  // ---- Known on the Beat: a regular who knows you waves you over; ask what they saw
  let waveT = 0; function waveTick(dt) { const P = G.P, WV = G.WAVED; if (!G.hasSk('com2') || G.inside || (waveT += dt) < 1) return; waveT = 0; const r = G.regs.find((x) => !WV[x.n.id] && !x.n.cat && (S.npc[x.n.id] || 0) >= 2 && Math.hypot(x.x - P.x, x.y - P.y) < 5); if (!r) return; WV[r.n.id] = 1;
    const show = () => { const o = G.observes.filter((q) => !q.seen).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; if (o) { o.seen = true; G.PINGS.push({ x: o.x, y: o.y, t: now(), c: '#a855f7' }); G.jot(r.n.name + (CUEFX ? ': "' : ' waves you over: "') + 'Officer, take a look over there."'); } else G.jot(r.n.name + (CUEFX ? ': "Quiet one today, officer. Just saying hi."' : ' waves: "Quiet one today, officer."')); };
    if (!CUEFX || !CUES) { r.waveT = now() + 2500; show(); return; } r.waveT = now() + 20000; CUES.add({ id: 'wave:' + r.n.id, ent: r, icon: '👋', tag: 'Waving you over', label: 'Ask what ' + r.n.name.split(' ')[0] + ' saw', w: 1, ttl: 20000, kind: 'wave', name: r.n.name.split(' ')[0], pass: r.n.name + ' waved you over and you went on by.', passWhy: 'Regulars remember who stops.', act: () => { r.waveT = 0; show(); }, gone: () => { r.waveT = 0; return null; } }); }
  // ---- "wants a word": did the city start this conversation by itself? Nothing you pressed in the last moments, no
  // conversation just ended (a scene that continues one), not the shift's first half minute, a free street, nothing urgent
  function selfStarted(opts) { if (!CUEFX || !CUES || (opts && (opts.now || opts.urgent))) return false; if (CUES.acting) return false; if (G.LULL) return true; /* a lull scene is the city's idea even while you drive */ const tn = now(); if (tn - I.userT() < 2500 || tn - I.dlgT() < 8000 || tn - G.SHIFT_T0 < 30000) return false;
    return street() && !G.inside && !G.storyBusy && !(G.call && G.call.accepted) && !!S.tutDone && !G.RIDING && !G.PUR && !document.querySelector('.tCard,.rv'); }
  // tests: which of the gates above is shut right now
  function whyNot() { const tn = now(), o = []; if (!CUEFX) o.push('cues off'); if (tn - I.userT() < 2500) o.push('pressed'); if (tn - I.dlgT() < 8000) o.push('talked'); if (tn - G.SHIFT_T0 < 30000) o.push('shift start'); if (!street()) o.push('street'); if (G.inside) o.push('inside'); if (G.storyBusy) o.push('story'); if (G.call && G.call.accepted) o.push('call'); if (!S.tutDone) o.push('tutorial'); if (G.RIDING) o.push('riding'); if (G.PUR) o.push('pursuit'); if (document.querySelector('.tCard,.rv')) o.push('card'); return o; }
  function whoOf(lines) { for (const l of lines || []) { const w = l && l[0]; if (typeof w !== 'string' || /^(narr|@you|@think|choice|q|fx|wait|look|gate|interrupt)$/.test(w)) continue; const t = G.TEMP[w] || G.CAST[w] || G.NPCS.find((n) => n.id === w); if (t && t.name) { const nm = String(t.name).replace(/^(Ofc\.|Sgt\.|Cpl\.|Det\.|Mr\.|Mrs\.|Ms\.|Dr\.|Deputy|Capt\.)\s+/, '').split(' '); return [G.CAST[w] ? nm[nm.length - 1] : nm[0], t.icon || '💬']; } } return ['Someone', '💬']; }
  function defer(lines, done, opts) { if (!selfStarted(opts)) return false; const who = whoOf(lines); CUES.later({ who: who[0], icon: who[1], key: (opts && opts.kicker) || who[0] }, () => G.dialogue(lines, done, Object.assign({}, opts || {}, { now: 1 }))); return true; }
  return { flagTalk, flagTick, waveTick, defer, whoOf, selfStarted, whyNot };
}
