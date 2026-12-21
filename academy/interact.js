// How the player meets the world (owner, 2026-12-20: "Can we change the way the player interacts with the world around
// them?" -> Action button; "there should be animations for every interaction"). One place wires the street side of
// interaction to the game and holds what used to live in game.js:
//   - the action button (actbtn.js), loaded after boot;
//   - the street animations: your officer turns to what you use and acts it out (a raised hand to talk, kneel to search
//     or help, the cuffing hold, a point to look), the other person turns and gestures back, a door swings open;
//   - flaggers, who wave you down on a free street;
//   - Known on the Beat, the regular who waves you over.
// Loop: drive the city -> take a call -> choose -> the city remembers. Reads the game through one host (G: getters for
// the live state, the game's own functions); feeds the nearest-thing pick, every dialogue, block trust and the case
// file. Cheap: poses use the cached sprite pipeline (a cache key and a timer); the door swing is a few rects for 0.4 s;
// nothing runs per frame while nothing is happening.
const Q = (re) => re.test(location.search);
export const FLAGS = [
  { k: 'lost', icon: '🧭', name: 'Visitor', role: 'Waved you down', ask: 'Officer! Sorry, I\'m turned around. Which way to Founders Plaza?', good: 'Walk them to the corner and point the way', bad: 'Tell them to look it up on their phone', gl: 'Oh, that\'s easy. Thank you. People here are nicer than I heard.', bl: 'Right. Sure. Thanks anyway.' },
  { k: 'wallet', icon: '🙋', name: 'Jogger', role: 'Waved you down', ask: 'Officer! I found this wallet on the bench. There\'s an ID in it.', good: 'Take it and log it as found property', bad: 'Tell them to keep it, someone will come back', gl: 'Good. I\'d want somebody to do that for me.', bl: '…Keep it? I can\'t keep it.' },
  { k: 'hole', icon: '🚧', name: 'Bus rider', role: 'Waved you down', ask: 'Officer! There\'s a hole by the bus stop a kid could break an ankle in.', good: 'Note the spot and call it in to public works', bad: 'Tell them that\'s not a police problem', gl: 'Thank you. I\'ve told three people. You\'re the first one who wrote it down.', bl: 'Then whose problem is it?' }];
export function installInteract(G) {
  const S = G.S, DOORFX = !Q(/[?&]mock\b/) || Q(/[?&]doorfx\b/), now = () => performance.now();
  const beep = (...a) => { if (S.sound) G.beep(...a); }, buzz = (k) => G.PREM.buzz(k), $ = G.$;
  let DOORSW = null, last = null;
  const covered = () => !$('dlg').hidden || !$('modal').hidden || !G.fe().hidden || G.BODYCL.contains('deOn');
  const street = () => !!G.W && !G.ATTRACT && !G.paused && !G.CUT && $('start').hidden && !covered() && !G.RING && !G.PHOTO;
  // ---- the street animations
  function whoAt(x, y) { let best = null, bd = 1.3; const chk = (o) => { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } }; G.peds.forEach(chk); G.citizens.forEach(chk); G.regs.forEach(chk); return best; }
  const POSE = { talk: ['raise', 1100], enter: ['carry', 600], search: ['hold', 1500], help: ['carry', 1800], cuff: ['hold', 1900], look: ['raise', 900] };
  function anim(kind, x, y) { const P = G.P; if (!P || P.inCar || P.boat) return; const tn = now();
    if (kind === 'copy') { G.MICT = tn + 1400; return; }
    if (x != null) { const f = Math.sign((x - y) - (P.x - P.y)); if (f) P.face = f; P.back = (x + y) < (P.x + P.y); }
    const p = POSE[kind] || POSE.look; G.ACTP = last = { g: p[0], until: tn + p[1], kind }; if (kind === 'search' || kind === 'help') G.KNEELT = tn + p[1];
    if (kind === 'enter' && x != null) DOORSW = { x, y, t: tn };
    if (x == null || kind === 'enter') return; const who = whoAt(x, y); if (!who) return;
    if (who.n) { if (!who.n.cat) who.waveT = tn + 1400; return; } /* a regular waves back */
    who.face = Math.sign((P.x - P.y) - (who.x - who.y)) || 1; who.back = (P.x + P.y) < (who.x + who.y); who.wait = Math.max(who.wait || 0, 3); who.path = []; who.moving = false;
    if (!who.wave) { who.gest = kind === 'help' ? 'up' : kind === 'cuff' ? 'hold' : kind === 'search' ? 'cross' : 'raise'; who.gestT = tn + p[1] + 300; } }
  // walk there if needed, then act it out and do it (taps and the nearest-thing pick both come through here)
  function reach(x, y, fn, kind) { const go = () => { anim(whoAt(x, y) ? 'talk' : kind || 'look', x, y); fn(); }; const P = G.P; if (Math.hypot(x - P.x, y - P.y) < 1.9) go(); else G.goTo(x, y, go); }
  // the door swings open first, then you're in (0.38 s; test saves keep the instant door unless &doorfx)
  function door(l) { if (!DOORFX || G.inside || !l || !G.W) return false; if (l._sw === 2) { l._sw = 0; return false; } if (l._sw) return true; l._sw = 1; const d = G.doorSpot(l); anim('enter', d[0], d[1]);
    setTimeout(() => { l._sw = 2; DOORSW = null; if (!G.inside) G.enterBuilding(l); else l._sw = 0; }, 380); return true; }
  function draw(list, vis, tn) { const d = DOORSW; if (!d) return; const k = (tn - d.t) / 420; if (k >= 1) { DOORSW = null; return; } const q = G.iso(d.x, d.y), sx = q[0], sy = q[1], g = G.ctx;
    list.push({ d: d.x + d.y + .2, f: () => { const w = 8, h = 13, x0 = sx - w / 2, y0 = sy - h - 1, e = 1 - Math.pow(1 - k, 3), pw = Math.max(1.2, w * Math.cos(e * Math.PI * .46));
      g.fillStyle = 'rgba(10,14,26,.92)'; g.fillRect(x0, y0, w, h); g.fillStyle = 'rgba(253,230,138,' + (.35 * e).toFixed(3) + ')'; g.fillRect(x0 + 1, y0 + 1, w - 2, h - 1); /* warm light from inside as it opens */
      g.fillStyle = '#8a5a2b'; g.fillRect(x0, y0, pw, h); g.fillStyle = '#b07a42'; g.fillRect(x0, y0, Math.min(pw, 1.2), h); /* the lit edge on the upper-left key */ g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = .8; g.strokeRect(x0, y0, w, h); } }); }
  // ---- the action button loads after boot, not in it (the boot download has a budget)
  let ACTB = null;
  const actHost = { pos: () => G.P, pick: () => G.NEAR.pick(), use: () => { if (!G.paused && !G.scene) G.NEAR.use(); }, free: () => street() && !G.inside && !G.scene && !G.P.inCar, street, call: () => G.call, cardUp: () => { const e = $('callCard'); return !!(e && !e.hidden); }, copy: () => { const b = $('ccGo'); if (b) b.click(); },
    beep, buzz, stat: G.stat, anim, weight: () => 0 };
  import('./actbtn.js').then((m) => { ACTB = m.installActBtn(actHost); });
  // ---- flaggers (interaction rec 63): every few minutes of free patrol, someone near the road starts waving and calling
  // "Officer!". No marker: you have to notice. Walk up (or stop the car beside them) and they ask for something small.
  const flag = { n: 80 + Math.random() * 60, p: null };
  function flagTalk(p, f) { const id = G.sayAs('cit', { look: Object.assign({}, p, { moving: false, path: null, x: 0, y: 0, wave: false }), name: f.name, icon: f.icon, role: f.role });
    G.dialogue([[id, f.ask], ['choice', [{ t: f.good, good: 1, fx: () => { G.blockTrust(1); G.jot('📣 You stopped for them. The block noticed.'); buzz('ok'); G.stat('flagged'); }, reply: [[id, f.gl]] }, { t: f.bad, good: 0, fx: () => { G.blockTrust(-1); }, reply: [[id, f.bl]] }]]], () => {}); }
  function flagTick(dt) { const P = G.P; if (flag.p) { const p = flag.p, tn = now(); if (!G.peds.includes(p) || tn > p.flag.until || G.inside) { p.flag = null; p.wave = false; flag.p = null; return; } p.wait = 9; p.path = []; p.moving = false; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1;
      if (Math.hypot(p.x - P.x, p.y - P.y) < (P.inCar ? 2.6 : 1.8) && !P.moving && G.streetFree()) { const f = p.flag.f; p.flag = null; p.wave = false; flag.p = null; flagTalk(p, f); } return; }
    if (!G.STREETAMB || (flag.n -= dt) > 0 || !G.streetFree() || G.CUT || G.paused || G.ATTRACT) return; flag.n = 150 + Math.random() * 110;
    const near = G.peds.filter((q) => !q.bike && !q.dog && !q.flag && q.x + q.y >= P.x + P.y - 1 && Math.hypot(q.x - P.x, q.y - P.y) > 5 && Math.hypot(q.x - P.x, q.y - P.y) < 11); /* on the camera's side of you, so a building doesn't hide them */ if (!near.length) return;
    const p = near[(Math.random() * near.length) | 0]; p.flag = { f: FLAGS[(Math.random() * FLAGS.length) | 0], until: now() + 45000 }; p.wave = true; G.WAVERS.push(p); flag.p = p; if (G.POL.urgentBark) G.POL.urgentBark(p, G.rnd(['Officer! Over here!', 'Excuse me! Officer!', 'Hey! Can you help?'])); beep(1480, .05, 'sine', .02); beep(1320, .07, 'sine', .02, .09); }
  // ---- Known on the Beat: a regular who knows you waves you over and points out something that's off nearby
  let waveT = 0; function tick(dt) { const P = G.P, WV = G.WAVED; if (!G.hasSk('com2') || G.inside || (waveT += dt) < 1) return; waveT = 0; const r = G.regs.find((x) => !WV[x.n.id] && !x.n.cat && (S.npc[x.n.id] || 0) >= 2 && Math.hypot(x.x - P.x, x.y - P.y) < 5); if (!r) return; WV[r.n.id] = 1; r.waveT = now() + 2500;
    const o = G.observes.filter((q) => !q.seen).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; if (o) { o.seen = true; G.jot(r.n.name + ' waves you over: "Officer, take a look over there."'); } else G.jot(r.n.name + ' waves: "Quiet one today, officer."'); }
  return { get ACTB() { return ACTB; }, anim, whoAt, reach, door, draw, flag, flagTick, flagTalk, tick, get doorSw() { return DOORSW; }, get last() { return last; } };
}
