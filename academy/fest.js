// A season's chapter closes with a party you can walk into (satisfaction 84, Journey21, 2026-12-28). Lazy: loaded by
// marks23.js. When a season's story ends (seasons.js finale writes S.fest), that shift and the next the district holds
// its close-of-season event in the open: bunting strung between two poles over the plaza or the park nearest HQ, a
// banner with the event's name (lanterns lit on the string after dark), a crowd that moves (people dancing, kids,
// someone singing into a mic), and dispatch says where it is once. Walk into it on foot and the season's person (in
// the same look their talk card and their street visits use) comes out of the crowd: a scene on the stage, how the
// season ended in their words, a word back from you, and the whole crowd cheers (a cheer made here from noise, a buzz,
// 20 RP and +2 district trust). Leave it alone and it's just a party you drove past.
// Loop: the season's story -> its ending is a place in the city -> walk in -> the city remembers you were part of it.
// Reads seasons.js (S.fest, SEASONS, the beat's pick), seasonface.js's look, the lots and walk tiles; feeds the street
// (the lazy draw list self.__pcDL, spawned people), the stage (H.dialogue), talkstate (markline.js mline), district
// trust, RP, the radio (one line) and the stats How to Play counts (festJoined).
// Cheap: the bunting, poles and banner are painted once to a cached canvas per event and drawn as one image; the crowd
// is 8 spawned people (cached sprites) with a wave toggled every second; nothing runs when no party is on.
import { iso } from './world.js';
import { mline } from './markline.js';
import { pixelBanner, SIGN_PX } from './pixelsign.js';
import { SEASONS } from './seasons.js';
const pc = () => globalThis.__pc || {};
export const PARTY = {
  fog: { name: 'CAUSEWAY BREAKFAST', what: 'Folding tables at the foot of the plaza, coffee urns steaming, and for the first morning in weeks you can see the bridge.' },
  spring: { name: 'BEACH LOT COOKOUT', what: 'The last weekend of spring break: a grill going, a cooler on every table, sunscreen in the air.' },
  grad: { name: 'SEND-OFF NIGHT', what: 'Seniors in their gowns, parents with cameras, a banner with every name on it.' },
  fourth: { name: 'BLOCK PARTY', what: 'Red, white and blue on every railing, a band on a flatbed, kids with sparklers waiting for dark.' },
  school: { name: 'FIRST WEEK FAIR', what: 'Backpacks, a face-painting table and the crossing guards getting a round of applause.' },
  storm: { name: 'WE\'RE STILL HERE', what: 'Generators off, porch lights back on: the whole block outside with whatever was left in the freezer, cooking it.' },
  holiday: { name: 'TOY DRIVE NIGHT', what: 'A tree in the plaza, boxes of wrapped toys, and a choir that only knows the first verse of everything.' } };
const SAY = [{ t: 'Whole block came out for this. Some of it\'s for you, you know.' }, { t: 'I told them you\'d come by. They didn\'t believe me.' }, { t: 'This is what it looks like when a season ends right. Stay a minute.' }, { t: 'You were there for the hard part. Be here for this part too.' }, { t: 'Lanterns are up. First night in a while nobody\'s scared of the dark here.', is: 'night' }];
const HAIL = [{ t: 'There they are. Come on over, Officer.' }, { t: 'Hey, get over here, you\'re missing it.' }, { t: 'Officer, we saved you a spot right up front.' }, { t: 'Look who came. Somebody get them a plate.' }];
const CHEER = [{ t: 'One more time, everybody, for the officer.' }, { t: 'That\'s our cop. Somebody turn the music up.' }, { t: 'Everybody, say thank you like you mean it.' }];
const BACK = [{ t: '"This is the good part of the job. Thank you for asking me."', back: 'Then come back next year. Bring your partner.' }, { t: '"You all did the work. I just showed up."', back: 'You showed up every time. That is the work.' }, { t: '"Save me a plate. I\'m still on shift."', back: '(laughing) Two plates. Go on, we\'ll hold them.' }];

export function installFest(H, SH) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), save = () => H.saveS && H.saveS();
  const night = () => { const h = pc().hourNow ? pc().hourNow() : 12; return h < 6.5 || h > 19; };
  const on = () => { const F = S.fest, W = pc().W; if (!F || !W || W.did == null) return null; const n = sh(); if (n < F.sh || n > F.sh + 1) return null; if (F.did != null && F.did !== W.did) return null; return F; };
  let P = null; // the party in this district now: { F, c, x, y, crowd: [e], art, who }
  function place(W) { const L = (W.lots || []).filter((l) => (l.kind === 'plaza' || l.kind === 'park') && l.door), hq = (W.lots || []).find((l) => l.kind === 'hq') || L[0]; if (!L.length || !hq) return null;
    const pl = L.filter((l) => l.kind === 'plaza'), pool = pl.length ? pl : L, d = (l) => Math.hypot(l.door[0] - hq.ox, l.door[1] - hq.oy), l = pool.slice().sort((a, b) => d(a) - d(b))[0];
    const cx = l.door[0] + .5, cy = l.door[1] - 2.5, props = W.props || []; let best = [cx, cy], bs = 1e9; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy, k = props.filter((p) => Math.hypot(p.x - x, p.y - y) < 2.2).length; if (k < bs) { bs = k; best = [x, y]; } } return { l, x: best[0], y: best[1] }; }
  function art(F) { const c = document.createElement('canvas'), Wd = 156, Ht = 104; c.width = Wd * 2; c.height = Ht * 2; const g = c.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#4b5563'; g.fillRect(4, 2, 2.4, Ht - 2); g.fillRect(Wd - 6.4, 2, 2.4, Ht - 2); g.fillStyle = '#9ca3af'; g.fillRect(3.4, 0, 3.6, 3); g.fillRect(Wd - 7, 0, 3.6, 3); /* two poles */
    const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f8fafc'], sag = (t) => 30 + Math.sin(t * Math.PI) * 12; g.strokeStyle = '#e5e7eb'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, x = 5 + t * (Wd - 10); if (i) g.lineTo(x, sag(t)); else g.moveTo(x, sag(t)); } g.stroke();
    for (let i = 1; i < 16; i++) { const t = i / 16, x = 5 + t * (Wd - 10), y = sag(t); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x - 3.6, y); g.lineTo(x + 3.6, y); g.lineTo(x, y + 7.5); g.closePath(); g.fill(); } /* the bunting */
    const s = pixelBanner(F.name, false, true); if (s) { const k = Math.min(SIGN_PX * 1.2, (Wd - 24) / s.lw), w = s.lw * k, h = s.lh * k; g.imageSmoothingEnabled = false; g.drawImage(s, (Wd - w) / 2, 2, w, h); /* the banner rides at the top of the poles, above any bubble */ } return { c, Wd, Ht }; }
  function floor() { const c = document.createElement('canvas'), Wd = 150, Ht = 76; c.width = Wd * 2; c.height = Ht * 2; const g = c.getContext('2d'); g.scale(2, 2); const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f8fafc', '#facc15'];
    g.fillStyle = 'rgba(250,204,21,.10)'; g.beginPath(); g.ellipse(Wd / 2, Ht / 2, Wd / 2 - 2, Ht / 2 - 2, 0, 0, 7); g.fill(); let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 150; i++) { const a = rnd() * 7, d = Math.sqrt(rnd()), x = Wd / 2 + Math.cos(a) * d * (Wd / 2 - 6), y = Ht / 2 + Math.sin(a) * d * (Ht / 2 - 4); g.fillStyle = cols[i % cols.length]; g.fillRect(x, y, 2, 1.4); } return { c, Wd, Ht }; } /* confetti on the ground, painted once */
  function lanterns(ctx, sx, sy, A, now) { const sag = (t) => 30 + Math.sin(t * Math.PI) * 12; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 1; i < 16; i += 2) { const t = i / 16, x = sx - A.Wd / 2 + 5 + t * (A.Wd - 10), y = sy - A.Ht + sag(t) + 2, f = .55 + .25 * Math.sin(now / 420 + i); const gr = ctx.createRadialGradient(x, y, 0, x, y, 7); gr.addColorStop(0, 'rgba(253,224,140,' + f + ')'); gr.addColorStop(1, 'rgba(253,224,140,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 7, y - 7, 14, 14); } ctx.restore(); }
  function draw(list, vis, ctx, now) { if (!P || pc().inside || (pc().W || {}).inside) return; const [sx, sy] = iso(P.x, P.y); if (!vis(sx, sy)) return; const A = P.art || (P.art = art(P.party));
    const Fl = P.fl || (P.fl = floor()), [gx, gy] = iso(P.x, P.y); list.push({ d: P.x + P.y - 4, f: () => ctx.drawImage(Fl.c, gx - Fl.Wd / 2, gy - Fl.Ht / 2, Fl.Wd, Fl.Ht) });
    list.push({ d: P.x + P.y + 4.5, /* strung above the crowd's heads, so it draws over them */ f: () => { ctx.drawImage(A.c, sx - A.Wd / 2, sy - A.Ht + 6, A.Wd, A.Ht); if (night()) lanterns(ctx, sx, sy + 6, A, now); } }); }
  (self.__pcDL = self.__pcDL || []).push(draw);
  const LOOKS = [['#ef4444', '#1e293b'], ['#facc15', '#3b4a5c'], ['#22c55e', '#1e293b'], ['#3b82f6', '#5d4037'], ['#f472b6', '#1e293b'], ['#f8fafc', '#3b4a5c'], ['#a855f7', '#1e293b'], ['#fb923c', '#3b4a5c']], SKIN = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac', '#a0662f'];
  function crowd(x, y) { const out = []; if (!H.spawn) return out; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .3, r = 1.2 + (i % 3) * .55, L = LOOKS[i], lk = { shirt: L[0], pants: L[1], skin: SKIN[i % 6], face: i % 2 ? 1 : -1, ph: 300 + i * 37 }; if (i === 2 || i === 6) Object.assign(lk, { kid: true, s: .78 }); if (i === 0) lk.prop = 'mic'; /* someone singing */
      const e = H.spawn(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, lk); if (e) { e.path = []; e.wait = 1e9; e.keep = 1; out.push(e); } } return out; }
  function drop() { if (!P) return; (P.crowd || []).concat(P.who ? [P.who] : []).forEach((e) => { try { H.unspawn(e); } catch (x) {} }); P = null; }
  function cheer() { try { if (S.sound === false) return; const A = pc().AC && pc().AC(); if (!A || !A.createBuffer) return; const n = Math.floor(A.sampleRate * 1.4), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / n, clap = (Math.random() < .03 ? 1 : .18) * (Math.random() * 2 - 1); d[i] = clap * Math.min(1, t * 8) * (1 - t) * .5; }
      const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(A.destination); s.start(); } catch (e) {} } /* a crowd's applause: clapped noise, swelling and fading */
  // the party on the stage (coordinator, Journey21 below-bar): the scene's set is the real place, so its own bunting and
  // crowd go up on it. Strung across the top: the bunting in the street's colors and the banner's name; behind the two
  // of you, the party: a row of people standing (kids smaller), two at a time waving, someone singing into the mic;
  // confetti drifting through the one light. The crowd's sprites come from the stage's cache (st.body), placed once;
  // per frame only the waves and the confetti move.
  const STG = { mo: null };
  function dress(st, pt) { if (!st || st.car || st.mo) return; const tall = () => innerHeight > innerWidth, ids = LOOKS.slice(0, 7).map((L, i) => H.sayAs ? H.sayAs('fest_c' + i, { name: 'At the party', icon: '🎉', role: pt.name, look: { shirt: L[0], pants: L[1], skin: SKIN[i % 6], hair: ['#1c1917', '#4a3728', '#8b5a2b', '#d6b370'][i % 4] } }) : null).filter(Boolean);
    const P0 = ids.map((id, i) => ({ id, rest: st.body(id, i % 2 ? 1 : 7), up: st.body(id, i % 2 ? 1 : 7, ['up', null]), kid: i === 2 || i === 5 })).filter((p) => p.rest), t0 = performance.now();
    const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f8fafc'], sign = pixelBanner(pt.name, false, true);
    // three knots of people, not a line: two at the sides talking to each other, one further back in the middle (a phone held
    // upright sees about x 140-340, so its knots sit inside that)
    const SPOT = { wide: [[44, -28, 1], [78, -34, 7], [104, -26, 1], [226, -46, 7], [258, -48, 1], [392, -30, 7], [430, -26, 1]], tall: [[150, -30, 1], [176, -36, 7], [198, -48, 1], [240, -52, 7], [282, -48, 1], [308, -34, 7], [332, -30, 1]] };
    const P1 = P0.map((p, i) => Object.assign(p, { alt: st.body(p.id, (i % 2 ? 1 : 7) === 1 ? 7 : 1) || p.rest }));
    st.mo = (now, cast) => { const t = (now - t0) / 1000, Sp = SPOT[tall() ? 'tall' : 'wide'], L = []; P1.forEach((p, i) => { const sp = Sp[i % Sp.length], back = sp[1] < -40, wave = Math.floor(t / 1.4) % 4 === i % 4 && p.up, face = sp[2] === (i % 2 ? 1 : 7) ? p.rest : p.alt; L.push([wave ? p.up : face, sp[0], (p.kid ? .8 : 1) * (back ? .9 : 1.04), 'calm', Math.sin(t * 3 + i) * .4, 0, sp[1], undefined, '@party' + i]); }); L.sort((x, y) => x[6] - y[6]); for (let i = L.length - 1; i >= 0; i--) cast.unshift(L[i]); return null; }; /* behind the near people: drawn first, the back knot before the side ones */
    st.moAfter = (g, now) => { const t = (now - t0) / 1000, W = 480, top = ((st.feet || {}).now || 0) + (tall() ? 8 : 36), /* a wide frame shows the place's own sign up top: the string hangs below it */ sag = (u) => top + 12 + Math.sin(u * Math.PI) * 14; g.save(); /* from the top of what shows: the stage camera lifts the set on a wide screen */ g.strokeStyle = 'rgba(229,231,235,.9)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; if (i) g.lineTo(u * W, sag(u)); else g.moveTo(0, sag(0)); } g.stroke();
      for (let i = 1; i < 22; i++) { const u = i / 22, x = u * W, y = sag(u), sw = Math.sin(t * 2 + i) * .8; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x + sw, y + 12); g.closePath(); g.fill(); } /* the flags, stirring */
      if (sign) { const k = Math.min(1.1, 110 / sign.lw), w = sign.lw * k, h = sign.lh * k, y = sag(.5) + 3; g.strokeStyle = 'rgba(229,231,235,.9)'; g.beginPath(); g.moveTo(W / 2 - w / 3, sag(.5)); g.lineTo(W / 2 - w / 3, y); g.moveTo(W / 2 + w / 3, sag(.5)); g.lineTo(W / 2 + w / 3, y); g.stroke(); g.imageSmoothingEnabled = false; g.drawImage(sign, (W - w) / 2, y, w, h); } /* the party's name hangs from the middle of the string */
      for (let n = 0; n < 34; n++) { const fx = (n * 61 + Math.sin(t + n) * 14) % W, fy = ((t * (18 + (n % 5) * 6) + n * 37) % 230) + 10; g.fillStyle = cols[n % cols.length]; g.globalAlpha = .8; g.fillRect(fx, fy, 2.4, 1.6); } g.globalAlpha = 1; g.restore(); }; /* confetti, still falling */
    if (H.stat) H.stat('festStaged'); }
  function talk() { const F = P.F, c = P.c, pt = P.party, who = c.who || ['fest', { name: 'A neighbor', icon: '🎉', role: 'At the party' }]; P.said = 1; F.said = sh(); save();
    const id = H.sayAs ? H.sayAs(who[0], Object.assign({}, who[1])) : 'narr'; /* the season's person, in the look seasonface.js gave them (one look) */
    const line = mline('fest:' + c.id, SAY, { who: who[1].name, place: pt.name, mood: 'warm', topic: 'season' }), opts = BACK.map((b) => ({ t: b.t, keepT: 1, fx: () => {}, reply: [[id, b.back]] })).sort(() => (Math.random() < .5 ? -1 : 1)).slice(0, 2);
    const lines = [['fx', () => { try { dress(pc().SC && pc().SC.stageOn, pt); } catch (e) {} return null; }], ['narr', 'The ' + pt.name.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()) + '. ' + pt.what], [id, line], ['choice', opts, 'A word back', { noIdle: 1, noQuiet: 1 }], ['narr', 'Somebody starts clapping, and then the whole crowd is.']];
    H.dialogue(lines, () => { (P && P.crowd || []).forEach((e, i) => { e.wave = true; setTimeout(() => { e.wave = false; }, 1600 + i * 120); }); cheer(); if (H.buzz) H.buzz('moment'); const cr = P && P.crowd[0]; if (cr && SH && SH.say) SH.say(cr, mline('festcheer', CHEER, { who: 'the crowd', place: pt.name, mood: 'warm', topic: 'season' })); /* the cheer has the stage: banners and chips wait, the camera stays on the crowd */ if (H.stat) H.stat('festJoined'); setTimeout(() => { if (H.award) H.award(20, c.name + ': you came to the party'); if (H.trust) { H.trust(1); H.trust(1); } }, 900); },
      { kicker: c.icon + ' ' + pt.name, focus: [P.x, P.y], ts: { kind: 'talk', place: pt.name, mood: 'warm', cast: { [who[0]]: { name: who[1].name, want: 'you to see what the season came to' } } } }); }
  // the camera takes in the party: centred on the crowd (a little toward you, so you're in the frame), pushed in on a
  // phone so the banner and the dancers read; let go when the hail's moment ends (shown.js lets go of its own push)
  function frame(me) { const f = pc().cineF, zu = (pc().cam || {}).zUser || 1; if (!f || !P) return; try { f(P.x + (me.x - P.x) * .3, P.y + (me.y - P.y) * .3, innerWidth < 600 ? Math.max(2.1, zu * 1.4) : Math.max(1.5, zu * 1.3)); } catch (e) {} setTimeout(() => { if (document.getElementById('dlg').hidden && !(SH && SH.stage())) try { f(null); } catch (e) {} }, 5200); }
  function tick() { const me = pc().P, W = pc().W, F = on(); if (!F || !me || !W || pc().inside || W.inside) { if (P && (!F || (W && W.did !== P.did))) drop(); return; } const c = SEASONS.find((x) => x.id === F.id); if (!c) return;
    if (!P) { const pl = place(W); if (!pl) return; P = { F, c, did: W.did, x: pl.x, y: pl.y, where: pl.l.name, party: PARTY[c.id] || PARTY.fourth, crowd: [] }; if (F.did == null) { F.did = W.did; save(); } }
    const d = Math.hypot(P.x - me.x, P.y - me.y); if (d < 20 && !P.crowd.length) P.crowd = crowd(P.x, P.y); if (d > 28 && P.crowd.length) { P.crowd.forEach((e) => { try { H.unspawn(e); } catch (x) {} }); P.crowd = []; }
    const t = performance.now(); if (P.crowd.length && (!P.wt || t > P.wt)) { P.wt = t + 900; P.crowd.forEach((e, i) => { if (i !== 0 && Math.random() < .45) e.wave = !e.wave; e.face = (t / 900 + i) % 4 < 2 ? 1 : -1; }); } /* dancing: arms up and down, turning */
    if (!F.told && H.radio && SH && SH.quiet()) { F.told = 1; save(); const pp = P; (SH && SH.beat ? (f) => SH.beat(f, 'fest') : H.beat ? (f) => H.beat(f, { key: 'fest', after: 4 }) : (f) => f()) /* through the pacing director, like every shown moment */(() => (pp.F.aired = 1, H.radio(H.disp ? H.disp().label : 'Dispatch', 'All units, the ' + pp.party.name.toLowerCase() + ' is on at ' + (pp.where || 'the plaza') + '. Stop by on foot if you\'re clear. They asked for you.'))); }
    if (!P.hailed && P.crowd.length > 2 && d < 11 && SH && SH.say && SH.quiet() && !SH.stage() && !document.querySelector('#trToast:not([hidden]), .s13Tick, #toast.on, .tCard')) { P.hailed = 1; P.crowd.forEach((e) => { e.wave = true; e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; }); if (H.buzz) H.buzz('tap'); const side = P.crowd.slice(1).filter((e) => !e.kid).sort((u, v) => (v.x + v.y) - (u.x + u.y))[0] || P.crowd[1]; /* the one nearest you at the front of the crowd: their bubble sits below the banner, not over it */ SH.say(side, mline('festhail', HAIL, { who: 'someone in the crowd', place: P.party.name, mood: 'warm', topic: 'season' })); frame(me); } /* the party sees you once the screen is clear (a trophy or a tick already up goes first): shown.js's stage holds the other cards and pushes the camera toward the crowd */
    if (!F.said && !P.said && !me.inCar && d < 2.6 && SH && SH.quiet() && !SH.stage() && H.dialogue) talk(); }
  return { tick, live: () => (P ? { x: P.x, y: P.y, id: P.c.id, crowd: P.crowd.length, said: !!P.said, name: P.party.name } : null), drop };
}
