// The director (owner's call, 2026-11-27): cutscenes for calls, side cases, the story, city events and rare finds,
// cinematic like the opening briefing, with music that fits the moment. This module plays a shot list in the live
// city: letterbox bars come in, the camera glides and pushes through the real streets (the cars and people keep
// moving), close-ups bring up the person's portrait and their line, title cards and stamps land, slow motion holds a
// beat, and the whole frame takes a color grade for the mood while a cue from the mood library plays over it.
// Tap, Skip or Escape ends it at once. How often scenes play is set in Settings (all / big moments / off), and calls
// only get a beat the first time, on Priority 1, or now and then, so the loop never drags.
//
// Loop: every part of it (take a call, handle it, the city remembers, the career grows). Reads the camera, the
// portraits and the clock; feeds the music (the mood library ducks the score) and the case file.
//
// shots: { k: 'est', at:[x,y], from:[dx,dy], z0, z1, d, card:{top,title,sub} }   an establishing glide
//        { k: 'push', at:[x,y], z0, z1, d }                                      a slow push in
//        { k: 'close', id, at:[x,y], line, d }                                   a close-up with the person's line
//        { k: 'title', kicker, title, sub, d }                                   a title card over the held frame
//        { k: 'caption', text, d } · { k: 'stamp', text, tone, d } · { k: 'slow', d }
export const MOODS = ['tension', 'heartbreak', 'triumph', 'mystery', 'danger', 'humor', 'dawn', 'aftermath', 'pursuit', 'hope', 'eerie', 'resolve'];

import { G, gEvent, beatHold } from './grammar.js'; // one scene grammar (rec 1)
import { thingIn, insert } from './inserts.js'; // PLANSYS 92: one camera language, the same insert shots as evidence and the story scenes
export function installCinema(H) {
  const S = H.S, esc = H.esc;
  S.cfg = S.cfg || {}; S.cutSeen = S.cutSeen || {};
  const mode = () => (H.mockOff() ? 'off' : S.cfg.cutscenes || 'all');
  let live = null;
  const wait = (s, tok) => new Promise((ok) => { const id = setTimeout(ok, s * 1000); tok.waits.push(() => { clearTimeout(id); ok(); }); });
  // the frame: bars, the grade, the card, the caption, the close-up panel
  // film grain (a little imperfection makes footage feel shot): a tile of noise made once, drifting over the frame
  let GRAIN = null; const grain = () => { if (GRAIN) return GRAIN; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); GRAIN = c.toDataURL(); return GRAIN; };
  function frame(mood) { const el = document.createElement('div'); el.className = 'cn g-' + (mood || 'resolve');
    el.innerHTML = '<i class="cnBar t"></i><i class="cnBar b"></i><i class="cnGrade"></i><i class="cnVig"></i><i class="cnGrain" style="background-image:url(' + grain() + ')"></i><div class="cnCard"></div><div class="cnTitle"></div><div class="cnClose"><canvas width="96" height="96"></canvas><div><b></b><small></small><p></p></div></div><div class="cnCap"></div><div class="cnStamp"></div><button type="button" class="cnSkip">Skip ›</button>';
    document.body.appendChild(el); requestAnimationFrame(() => on(el)); return el; }
  function on(e) { e.classList.add('on'); } // the frame helper: every layer of a shot comes on through here
  const type = (el, text, tok, cps) => { el.textContent = ''; let k = 0; const id = setInterval(() => { el.textContent = text.slice(0, ++k); if (k >= text.length) clearInterval(id); }, 1000 / (cps || 40)); tok.waits.push(() => { clearInterval(id); el.textContent = text; }); };
  // a camera move eased in and out, like a dolly or a crane (it starts gently and settles), not a chase. dur 0: cut.
  function dolly(tok, A0, B0, dur) { if (!dur) { H.cam(B0[0], B0[1], B0[2], 0, true); return; } const t0 = performance.now();
    const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    const step = (now) => { if (tok.dead) return; const u = Math.min(1, (now - t0) / (dur * 1000)), e = ease(u); H.cam(A0[0] + (B0[0] - A0[0]) * e, A0[1] + (B0[1] - A0[1]) * e, A0[2] + (B0[2] - A0[2]) * e, 0, true); if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }
  async function shot(s, el, tok) {
    const M = S.cfg.motion !== false;
    if (s.k === 'est') { const [x, y] = s.at, [dx, dy] = s.from || [-4, 3]; H.cam(x + dx, y + dy, s.z0 || 1.05, 0, true); dolly(tok, [x + dx, y + dy, s.z0 || 1.05], [x, y, s.z1 || 1.55], M ? (s.d || 2) * .92 : 0);
      if (s.card) { const c = el.querySelector('.cnCard'); c.innerHTML = '<small>' + esc(s.card.top || '') + '</small><b></b><span>' + esc(s.card.sub || '') + '</span>'; on(c); type(c.querySelector('b'), s.card.title || '', tok, 34); } }
    if (s.k === 'push') { const [x, y] = s.at; H.cam(x, y, s.z0 || 1.5, 0, true); dolly(tok, [x, y, s.z0 || 1.5], [x, y, s.z1 || 1.85], M ? Math.max(1.6, s.push || 2.6) : 0); }
    if (s.k === 'close') { if (s.at) H.cam(s.at[0], s.at[1], s.z || 1.95, M ? .7 : 9); const c = el.querySelector('.cnClose'), who = H.who(s.id) || {};
      const cv = c.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 96, 96); let tries = 0; const paint = () => { if (tok.dead) return; let p = null; try { p = H.portrait(s.id); } catch (e) {} if (p) g.drawImage(p, 0, 0, 96, 96); else if (++tries < 40) requestAnimationFrame(paint); }; paint(); // the face is painted off the main thread; it lands a frame or two later
      c.querySelector('b').textContent = who.name || ''; c.querySelector('small').textContent = who.role || ''; on(c); type(c.querySelector('p'), s.line || '', tok, 36); }
    if (s.k === 'title') { const t = el.querySelector('.cnTitle'); t.innerHTML = '<small>' + esc(s.kicker || '') + '</small><b>' + esc(s.title || '') + '</b>' + (s.sub ? '<span>' + esc(s.sub) + '</span>' : ''); t.classList.remove('on'); void t.offsetWidth; on(t); }
    if (s.k === 'caption') { const c = el.querySelector('.cnCap'); on(c); type(c, s.text || '', tok, 38); }
    if (s.k === 'stamp') { const c = el.querySelector('.cnStamp'); c.className = 'cnStamp ' + (s.tone || 'good'); c.textContent = s.text || ''; void c.offsetWidth; on(c); setTimeout(() => { if (!tok.dead) H.thud(s.tone); }, 260); } // the stinger lands with the stamp
    if (s.k === 'insert' && s.pic) { let c = el.querySelector('.cnIns'); if (!c) { c = document.createElement('div'); c.className = 'cnIns'; c.innerHTML = '<canvas width="480" height="270"></canvas><small></small>'; el.appendChild(c); } const g = c.querySelector('canvas').getContext('2d'); g.drawImage(s.pic, 0, 0, 480, 270); c.querySelector('small').textContent = s.cap || ''; c.classList.remove('on'); void c.offsetWidth; on(c); if (H.tick) H.tick(); }
    if (s.k === 'slow' && M) H.slow(s.d || .8);
    await wait(s.d || 2, tok);
    if (s.k === 'close') el.querySelector('.cnClose').classList.remove('on');
    if (s.k === 'insert') { const c = el.querySelector('.cnIns'); if (c) c.classList.remove('on'); }
    if (s.k === 'title' && !s.keep) el.querySelector('.cnTitle').classList.remove('on');
  }
  // play a scene: resolves when it ends (or is skipped). opts: { mood, music: false, key, big }
  function play(shots, opts, done) {
    opts = opts || {};
    if (mode() === 'off' || (mode() === 'big' && !opts.big)) { done && done(false); return; }
    // a big scene (a payoff, the story) waits for the screen to clear (a lore card, another scene) rather than being lost
    if ((live || !H.ready()) && opts.big && H.want && !opts.mq) { H.want('scene', () => play(shots, Object.assign({}, opts, { mq: 1 }), done), { key: opts.key || 'scene', expires: 60000, drop: () => done && done(false) }); return; } // a big scene waits its turn in the moment queue (item 53)
    if (live || !H.ready()) { if (opts.big && (opts.tries || 0) < 150) { /* up to a minute: a lore card waits for a tap */ setTimeout(() => play(shots, Object.assign({}, opts, { tries: (opts.tries || 0) + 1 }), done), 400); return; } done && done(false); return; }
    shots.forEach((s) => { if (s.k === 'close') try { H.portrait(s.id); } catch (e) {} }); // warm the faces now so close-ups land painted
    const tok = { waits: [], dead: false }, el = frame(opts.mood), stopMusic = opts.music === false ? () => {} : H.cue(opts.mood || 'resolve');
    H.lock(true); live = { tok };
    const end = () => { if (tok.dead) return; tok.dead = true; tok.waits.forEach((f) => f()); live = null; stopMusic(); H.lock(false); H.release(); el.classList.remove('on'); el.classList.add('out'); setTimeout(() => el.remove(), 500); if (opts.key) { S.cutSeen[opts.key] = (S.cutSeen[opts.key] || 0) + 1; H.save(); } done && done(true); };
    el.querySelector('.cnSkip').onclick = (e) => { e.stopPropagation(); if (globalThis.__ptLog) globalThis.__ptLog('skip', (opts && opts.key) || 'scene'); end(); }; el.onclick = end;
    const esc0 = (e) => { if (e.key === 'Escape' && !tok.dead) { removeEventListener('keydown', esc0); end(); } }; addEventListener('keydown', esc0);
    // the grammar (rec 1): the frame fades up; a card or title's sound leads its picture by 0.3 s; a cut waits up to half a
    // beat to land on the cue's beat
    gEvent('fade-up', 'cinema');
    (async () => { for (let k = 0; k < shots.length; k++) { const s = shots[k]; if (tok.dead) return; if (k > 0 && (s.card || s.k === 'title' || s.k === 'stamp')) { if (H.tick) H.tick(); gEvent('lead', 'cinema'); await wait(G.lead, tok); } else if (k === 0 && s.card) { if (H.tick) H.tick(); gEvent('lead', 'cinema'); }
      await shot(s, el, tok); if (!tok.dead) { const bh = beatHold(stopMusic); /* the last cut, back to the street, lands on the beat too */ if (bh) { gEvent('cut-held', 'cinema'); await wait(bh, tok); } } } end(); })();
  }

  // ---------------- service calls: an arrival shot and a resolution beat ----------------
  const hhmm = () => { const h = H.hour(); return String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0') + ' HRS'; };
  const callMood = (c) => (c.pursuit ? 'pursuit' : c.prio === 1 ? 'danger' : H.investigates(c) ? 'mystery' : c.prio === 2 ? 'tension' : H.hour() < 9 ? 'dawn' : 'hope');
  // every arrival is framed, scaled to what the scene adds, never skipped on a die roll (item 2, 2026-12-17):
  //   full  (3.2 s glide, card, the call's own insert): first time for this call, every Priority 1, any call carrying a
  //         callback (a consequence, a repeat address, a regular, a promise)
  //   short (1.2 s push-in on the address with the card): every other call
  //   cut   (0.4 s in, card held 0.9 s): the third or later time this shift for the same call
  // "Big moments only" keeps full arrivals and cuts the rest down; only "Off" plays none.
  const callback = (c) => !!(c.cons || c.rep || c.reg || c.promise || c.back);
  function arrTier(c) { const sh = (S.stat || {}).shifts || 0, A = S.arrSh && S.arrSh.sh === sh ? S.arrSh : (S.arrSh = { sh, n: {} }), n = A.n[c.title] = (A.n[c.title] || 0) + 1;
    if (!S.cutSeen['arr:' + c.title] || c.prio === 1 || callback(c)) return 'full'; if (n >= 3 || mode() === 'big') return 'cut'; return 'short'; }
  // the ending beat: first time, P1, a callback, or every third call; never a coin flip
  const callWorth = (c, phase) => { const k = phase + ':' + c.title; if (!S.cutSeen[k] || c.prio === 1 || callback(c)) return true; return mode() === 'all' && ((S.calls || 0) % 3 === 0); };
  // crossing into a district (transitions audit 14): the loading card lifts into an establishing glide down onto your car
  // with the district's name typed on a card, so a new place is arrived at, not cut to. Full (2.6 s, wide, with its cue)
  // the first time; a 1.1 s push-in after; "Big moments only" keeps the first one; tap skips. Reads the district's
  // standing (the card's top line) and its landmark; feeds the moment queue (calls wait while it plays) and the grammar log.
  function districtArrive(o, go, n) { const P = H.me(); if (mode() === 'off' || !P) { go(); return; }
    if ((live || !H.ready()) && (n || 0) < 6) { setTimeout(() => districtArrive(o, go, (n || 0) + 1), 250); return; } /* a card that lands with the street gets 1.5 s to clear */ if (live || !H.ready()) { go(); return; }
    const key = 'dist:' + o.did, first = !S.cutSeen[key]; if (mode() === 'big' && !first) { go(); return; }
    const card = { top: (o.top ? o.top + ' · ' : '') + hhmm(), title: o.name, sub: o.sub || '' }, night = H.hour() < 6.5 || H.hour() > 19.5;
    const shots = first ? [{ k: 'est', at: [P.x, P.y], from: [-6, 5], z0: 1.0, z1: 1.55, d: 2.6, card }] : [{ k: 'est', at: [P.x, P.y], from: [-2, 1.5], z0: 1.35, z1: 1.55, d: 1.1, card }];
    gEvent('est', 'district'); play(shots, { mood: night ? 'mystery' : 'dawn', key, music: first }, () => go()); }
  function callArrive(c, go) {
    if (mode() === 'off') { go(); return; }
    const tier = arrTier(c), P = H.me(), from = P ? [P.x - c.x, P.y - c.y] : [-4, 3], len = Math.hypot(from[0], from[1]) || 1, f = Math.min(1, (tier === 'full' ? 7 : 2.5) / len);
    const card = { top: (c.prio === 1 ? 'PRIORITY 1' : c.prio === 2 ? 'PRIORITY 2' : 'ROUTINE') + ' · ' + hhmm(), title: c.title, sub: c.where };
    const shots = tier === 'full' ? [{ k: 'est', at: [c.x, c.y], from: [from[0] * f, from[1] * f], z0: 1.1, z1: 1.6, d: c.prio === 1 ? 2.6 : 3.2, card }]
      : tier === 'short' ? [{ k: 'est', at: [c.x, c.y], from: [from[0] * f, from[1] * f], z0: 1.4, z1: 1.6, d: 1.2, card }]
      : [{ k: 'est', at: [c.x, c.y], from: [0, 0], z0: 1.6, z1: 1.6, d: 1.3, card }];
    if (tier === 'full') { const k = thingIn((c.title || '') + ' ' + (c.desc || c.text || '')), pic = k ? insert(k, c.title) : null; if (pic) shots.push({ k: 'insert', pic, d: 1.5, cap: 'Dispatch notes: ' + String(c.title || '').toLowerCase() }); } /* the call's own thing, shot the way evidence is (PLANSYS 92) */
    if (c.prio === 1 && tier === 'full') shots.push({ k: 'slow', d: .9 });
    const t0 = performance.now(); (globalThis.__arrLog = globalThis.__arrLog || []).push({ title: c.title, tier });
    play(shots, { mood: callMood(c), key: 'arr:' + c.title, big: true, tier }, (shown) => { const L = globalThis.__arrLog[globalThis.__arrLog.length - 1]; L.ms = Math.round(performance.now() - t0); L.shown = !!shown; go(); });
  }
  // hold the last line, then resolve (item 57): 1.2 s on the person's last word before the ending scene opens; a tap
  // skips the hold
  function callResolve(c, go) { const e0 = c.ended; if (!e0 || !e0.line || !callWorth(c, 'res') || mode() === 'off') { callResolve0(c, go); return; }
    let done = false; const t0 = performance.now(); const fire = () => { if (done) return; done = true; removeEventListener('pointerdown', fire, true); removeEventListener('keydown', fire, true); globalThis.__holdMs = Math.round(performance.now() - t0); callResolve0(c, go); };
    addEventListener('pointerdown', fire, true); addEventListener('keydown', fire, true); setTimeout(fire, 1200); }
  function callResolve0(c, go) {
    const e = c.ended; if (!e || !e.line || !callWorth(c, 'res')) { go(); return; }
    const inv = c.inv && c.inv.out, good = e.after === 'wrong' ? false : e.after === 'right' ? true : e.good, /* the stamp agrees with the ending line (sweep) */ mood = inv === 'wrong' ? 'heartbreak' : good ? (c.prio === 1 ? 'triumph' : 'resolve') : e.read === false ? 'heartbreak' : 'aftermath';
    const stamp = inv === 'open' ? ['CASE OPEN', 'open'] : inv === 'wrong' ? ['WRONG PERSON', 'bad'] : good ? ['CLEARED', 'good'] : ['ON RECORD', 'rough'];
    if (H.callEnd) { H.callEnd(c, { mood, stamp, good, key: 'res:' + c.title }, go); return; } // drawn as a scene now; the ending line was just said, so it isn't shown again
    play([{ k: 'push', at: [c.x, c.y], z0: 1.6, z1: 1.95, d: .1 }, { k: 'caption', text: e.line, d: Math.min(5.5, 1.6 + e.line.length / 38) }, { k: 'stamp', text: stamp[0], tone: stamp[1], d: 1.3 }],
      { mood, key: 'res:' + c.title, big: c.prio === 1 || !S.cutSeen['res:' + c.title] }, () => go());
  }
  // ---------------- side cases: an opening when you meet the person, a payoff when it closes ----------------
  const OPEN_MOOD = { funny: 'humor', tense: 'tension', sad: 'heartbreak', gray: 'mystery', triumph: 'hope', warm: 'dawn' };
  const CLOSE_MOOD = { funny: 'humor', tense: 'resolve', sad: 'aftermath', gray: 'aftermath', triumph: 'triumph', warm: 'hope' };
  const clip = (t, n) => (t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t);
  // q: the case; at: where the person stands; line: their first line, shown in the close-up. The offer that follows
  // leaves that line out, so nothing is said twice.
  function sideOpen(q, at, line, emo, district, go) {
    if (S.cutSeen['so:' + q.id] || !at) { go(false); return; }
    const shots = [{ k: 'est', at: [at.x, at.y], from: [-5, 4], z0: 1.05, z1: 1.6, d: 3.4, card: { top: 'SIDE CASE · ' + (district || '').toUpperCase(), title: q.title, sub: q.blurb ? clip(q.blurb, 90) : '' } }];
    if (line) shots.push({ k: 'close', id: q.giver, at: [at.x, at.y], line: clip(line, 170), d: Math.min(6, 2.4 + line.length / 40) });
    play(shots, { mood: OPEN_MOOD[emo] || 'mystery', key: 'so:' + q.id }, (shown) => go(shown && !!line));
  }
  function sideClose(q, who, at, line, emo, go) {
    if (S.cutSeen['sc:' + q.id]) { go(); return; }
    const shots = [{ k: 'push', at: [at.x, at.y], z0: 1.5, z1: 1.85, d: .1 }];
    if (who && line) shots.push({ k: 'close', id: who, at: [at.x, at.y], line: clip(line, 170), d: Math.min(6, 2.4 + line.length / 40) });
    shots.push({ k: 'title', kicker: q.saga ? 'STORY ARC COMPLETE' : 'SIDE CASE CLOSED', title: q.title, d: 2.6, keep: true }, { k: 'stamp', text: 'CLOSED', tone: 'good', d: 1.4 });
    play(shots, { mood: CLOSE_MOOD[emo] || 'resolve', key: 'sc:' + q.id, big: true }, () => go());
  }
  return { play, districtArrive, callArrive, callResolve, sideOpen, sideClose, get on() { return !!live; }, end: () => live && live.tok && live.tok.waits.forEach((f) => f()) };
}
