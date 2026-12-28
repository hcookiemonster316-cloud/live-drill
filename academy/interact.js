// How the player meets the world (owner, 2026-12-20: "Can we change the way the player interacts with the world around
// them?" -> Action button and Look closely; "Most encounters, clues, events are self initiated rather than being
// initiated by the player. The player should feel more in control."; "there should be animations for every
// interaction"). One place wires the three parts to the game and holds what used to live in game.js:
//   - the action button (actbtn.js), Look closely (lookclose.js) and the cues (cues.js);
//   - the street animations: your officer turns to what you use and acts it out (a raised hand to talk, kneel to search
//     or help, the cuffing hold, a point to look), the other person turns and gestures back, a door swings open;
//   - flaggers, who now signal and wait (with cues on) instead of opening their ask as you walk past;
//   - Known on the Beat, the regular who waves you over: a cue to ask what they saw;
//   - "wants a word": a conversation the city would open by itself, on a free street with nothing you just did, waits
//     as a chip and a Talk on the action button.
// Loop: drive the city -> take a call -> choose -> the city remembers. Reads the game through one host (G: getters for
// the live state, the game's own functions); feeds the nearest-thing pick, every dialogue, block trust, the case file
// and the end-of-watch log. Cheap: one quarter-second tick; poses use the cached sprite pipeline (a cache key and a
// timer); the door swing is a few rects for 0.4 s; nothing runs per frame while nothing is happening.
const Q = (re) => re.test(location.search);
export function installInteract(G) {
  const S = G.S, mock = Q(/[?&]mock\b/), CUEFX = !mock || Q(/[?&]cues\b/), DOORFX = !mock || Q(/[?&]doorfx\b/), now = () => performance.now();
  const beep = (...a) => { if (S.sound) G.beep(...a); }, buzz = (k) => G.PREM.buzz(k), $ = G.$;
  let USER_T = 0, DLG_END_T = 0, DOORSW = null, last = null;
  addEventListener('pointerdown', () => { USER_T = now(); }, true); addEventListener('keydown', () => { USER_T = now(); }, true);
  { const watch = () => { const d = $('dlg'); if (d && typeof MutationObserver === 'function') new MutationObserver(() => { if (d.hidden) DLG_END_T = now(); }).observe(d, { attributes: true, attributeFilter: ['hidden'] }); }; if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch(); }
  const toScreen = (x, y) => { const [ix, iy] = G.iso(x, y), rc = G.cv.getBoundingClientRect(), c = G.cam; return [rc.left + rc.width / 2 + (ix - c.x) * c.z, rc.top + rc.height / 2 + (iy - 20 - c.y) * c.z]; };
  const covered = () => !$('dlg').hidden || !$('modal').hidden || !G.fe().hidden || G.BODYCL.contains('deOn') || ($('quick') || { hidden: true }).hidden === false; /* the comms drawer too: its Send button sits under the thumb buttons */
  const street = () => !!G.W && !G.ATTRACT && !G.paused && !G.CUT && !G.scene && $('start').hidden && !covered() && !G.RING && !G.PHOTO;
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
  function reach(x, y, fn, kind, as) { const go = () => { anim(as || (whoAt(x, y) ? 'talk' : kind || 'look'), x, y); fn(); }; /* as: the cue says how it's acted out (Help kneels, Look points) */ const P = G.P; if (Math.hypot(x - P.x, y - P.y) < 1.9) go(); else G.goTo(x, y, go); }
  // the door swings open first, then you're in (0.38 s; test saves keep the instant door unless &doorfx)
  function door(l) { if (!DOORFX || G.inside || !l || !G.W) return false; if (l._sw === 2) { l._sw = 0; return false; } if (l._sw) return true; l._sw = 1; const d = G.doorSpot(l); anim('enter', d[0], d[1]);
    setTimeout(() => { l._sw = 2; DOORSW = null; if (!G.inside) G.enterBuilding(l); else l._sw = 0; }, 380); return true; }
  function draw(list, vis, tn) { if (CUES) CUES.draw(list, vis, tn); const d = DOORSW; if (!d) return; const k = (tn - d.t) / 420; if (k >= 1) { DOORSW = null; return; } const q = G.iso(d.x, d.y), sx = q[0], sy = q[1], g = G.ctx;
    list.push({ d: d.x + d.y + .2, f: () => { const w = 8, h = 13, x0 = sx - w / 2, y0 = sy - h - 1, e = 1 - Math.pow(1 - k, 3), pw = Math.max(1.2, w * Math.cos(e * Math.PI * .46));
      g.fillStyle = 'rgba(10,14,26,.92)'; g.fillRect(x0, y0, w, h); g.fillStyle = 'rgba(253,230,138,' + (.35 * e).toFixed(3) + ')'; g.fillRect(x0 + 1, y0 + 1, w - 2, h - 1); /* warm light from inside as it opens */
      g.fillStyle = '#8a5a2b'; g.fillRect(x0, y0, pw, h); g.fillStyle = '#b07a42'; g.fillRect(x0, y0, Math.min(pw, 1.2), h); /* the lit edge on the upper-left key */ g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = .8; g.strokeRect(x0, y0, w, h); } }); }
  // ---- the three parts
  // the three parts load after boot, not in it (the boot download has a budget): cues and the button right away, Look
  // closely the first time you use it
  let CUES = null, ACTB = null, LOOK = null, LMOD = null, scale = 1, lookP = null;
  const cuesHost = { S, P: () => G.P, iso: G.iso, ring: G.ring, bubble: G.bubble, label: G.label, beep, buzz, jot: G.jot, saveS: G.saveS, shiftNo: () => G.MEM.shiftNo, nearName: (x, y) => (G.W ? G.nearName(x, y) : ''), inside: () => !!G.inside, esc: G.esc, stat: G.stat,
    street: () => street() && !G.inside && !(G.call && G.call.accepted), log: (t, why) => G.WL.add('passed', t, why), alive: (e) => G.peds.includes(e) || G.regs.includes(e) || G.citizens.includes(e), spawn: G.spawnP, ctx: () => G.ctx, night: () => !!(G.isNight && G.isNight()), walkNear: (r) => (G.W ? G.nearTile(G.W.walk, r) : null) };
  const actHost = { pos: () => G.P, pick: () => G.NEAR.pick(), use: () => { if (!G.paused && !G.scene) G.NEAR.use(); }, free: () => street() && !G.inside && !G.P.inCar, street, call: () => G.call, cardUp: () => { const e = $('callCard'); return !!(e && !e.hidden); }, copy: () => { const b = $('ccGo'); if (b) b.click(); },
    look: () => toggleLook(), lookOn: () => !!(LOOK && LOOK.on), beep, buzz, stat: G.stat, anim, weight: (t) => (CUES ? CUES.weightAt(t.x, t.y) : 0) };
  import('./cues.js').then((m) => { CUES = m.installCues(cuesHost); ASK = m.installAsks(G, { CUES, CUEFX, flag, beep, buzz, street, userT: () => USER_T, dlgT: () => DLG_END_T }); }); import('./actbtn.js').then((m) => { ACTB = m.installActBtn(actHost); });
  const lookHost = { P: () => G.P, street: () => street() && !G.inside, peds: () => G.peds, regs: () => G.regs, citizens: () => G.citizens, call: () => G.call, traffic: () => G.traffic, observes: () => G.observes, caches: () => G.FX.caches, bolo: () => G.BOLO,
    pedKey: G.pedKey, toScreen, zoom: () => G.cam.z, per: () => G.ST().per || 0, obsLvl: () => G.wayLvl('observe'), setScale: (v) => { G.LOOKS = v; scale = v; }, beep, buzz, stat: G.stat, anim, toast: G.jot, TS: G.TS, caseNote: (t) => G.CASE.note(t), nearName: G.nearName,
    hold: G.toastHold, tell: (c) => (G.cpOK(c) ? G.CPL.tellOf(c) : null), /* only a call that plays as one scene (callplay.js) has a tell */ ping: (x, y, c) => G.PINGS.push({ x, y, t: now(), c }), trust: G.blockTrust, award: G.award, key: () => G.POL.keyOf('look') || 'v' };
  const loadLook = () => lookP || (lookP = import('./lookclose.js').then((m) => { LMOD = m; return (LOOK = m.installLookClose(lookHost)); }));
  function toggleLook() { if (LOOK) LOOK.toggle(); else loadLook().then((L) => L.toggle()); }
  addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.closest && e.target.closest('input,textarea,select'))) return; if ((e.key || '').toLowerCase() !== 'v') return; if (!(LOOK && LOOK.on) && !street()) return; e.preventDefault(); toggleLook(); }); /* V: Look closely */
  // ---- flaggers, the regular who waves, "wants a word": cues.js installAsks, loaded with the cues
  const flag = { n: 80 + Math.random() * 60, p: null }; let ASK = null;
  const flagTick = (dt) => { if (ASK) ASK.flagTick(dt); }, flagTalk = (p, f) => { if (ASK) ASK.flagTalk(p, f); }, defer = (lines, done, opts) => !!ASK && ASK.defer(lines, done, opts);
  // ---- the nearest-thing pick: things you've seen that are off, and every cue
  function cands(out, rch) { const P = G.P; if (!G.inside && !window.__pcHold) G.observes.forEach((o) => { if (o.seen && Math.abs(o.x - P.x) < 3 && Math.abs(o.y - P.y) < 3) out.push([o.x, o.y, 'Look: ' + o.text, .2, () => rch(o.x, o.y, () => G.observeScene(o))]); }); return CUES ? out.concat(CUES.cands(P, rch)) : out; }
  function tick(dt) { if (CUES) CUES.tick(dt); if (ASK) ASK.waveTick(dt); }
  return { CUEFX, get ACTB() { return ACTB; }, get LOOK() { return LOOK; }, get CUES() { return CUES; }, get ASK() { return ASK; }, loadLook, toggleLook, anim, whoAt, reach, door, draw, flag, flagTick, flagTalk, tick, cands, defer, inject: (l) => { if (self.__pcInj) l = self.__pcInj(l); (self.__pcInjs || []).forEach((f) => { try { l = f(l); } catch (e) {} }); /* more scene beats that join a call as it opens (ptback.js) */ return LOOK ? LOOK.inject(l) : l; }, /* a witness who came back steps into the scene (marks25.js) */ lookOn: () => !!(LOOK && LOOK.on), pedOpts: (p, id, d) => (LOOK ? LOOK.pedOpts(p, id, d) : null), cue: CUEFX ? (o) => (CUES ? CUES.add(o) : null) : null, arrived: () => { USER_T = now(); }, tellRow: (k) => (LMOD && LMOD.TELLS[k]) || null, tellOf: (c) => (G.cpOK(c) ? G.CPL.tellOf(c) : null), quietNow: () => { USER_T = 0; DLG_END_T = 0; }, /* tests: the last press and the last conversation were long ago */ get doorSw() { return DOORSW; }, get last() { return last; }, get LOOKS() { return scale; }, TS: G.TS };
}
