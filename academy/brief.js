// The briefing (owner's call, 2026-11-27): a cinematic before the start screen. Briefing Room B, 0547 hours. The
// lights stutter on, Sgt. Castillo takes the lectern under the projector, and the class gets the last talk it hears as
// a classroom: the city, the calls, what it costs to get it wrong and why doing it right is the only way. It is
// meant to be intense and motivational, and it ends on the title.
//
// Made from scratch like everything else: the room, the class and Castillo are drawn with the game's own sprites, the
// one light in the room is the projector (the art guide's "one light, one line"), the score is "The Briefing"
// (scoredata.js) and every other sound is synthesized here. Plays once per new cadet; replay it from the main menu.
// Loop: the academy is the frame. Reads the cadet (name, call sign) and the city (districts); feeds the start screen.
import { sprite, fromLook } from './pixelfolk.js';
import { BAR } from './briefscore.js';

const W = 480, H = 270, NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
export function installBriefing(X) {
  const S = X.S, esc = X.esc;
  // ---------- sound: hum, flicker, heartbeat, riser, impact ----------
  const A = () => (S.sound ? X.audio() : null), vol = () => (S.cfg && S.cfg.sfx != null ? S.cfg.sfx : .8);
  function noise(a, dur) { const b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; return s; }
  function flick(at) { const a = A(); if (!a) return; const t = a.currentTime + (at || 0), s = noise(a, .05), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = 2400; g.gain.setValueAtTime(.12 * vol(), t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); s.connect(f).connect(g).connect(a.destination); s.start(t); }
  let humN = null;
  function hum(on) { const a = A(); if (!a) return; if (on && !humN) { const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 240; g.gain.value = .0001; g.gain.exponentialRampToValueAtTime(.018 * vol(), a.currentTime + .6); o.connect(f).connect(g).connect(a.destination); o.start(); humN = { o, g }; }
    if (!on && humN) { const n = humN; humN = null; n.g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .5); n.o.stop(a.currentTime + .6); } }
  function beat(at) { const a = A(); if (!a) return; [0, .22].forEach((d, k) => { const t = a.currentTime + (at || 0) + d, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(k ? 52 : 64, t); o.frequency.exponentialRampToValueAtTime(34, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime((k ? .22 : .34) * vol(), t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .3); }); }
  function riser(dur) { const a = A(); if (!a) return; const t = a.currentTime, s = noise(a, dur), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'bandpass'; f.Q.value = 6; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5200, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08 * vol(), t + dur * .95); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .05); s.connect(f).connect(g).connect(a.destination); s.start(t); }
  function key(at) { const a = A(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = 1900 + Math.random() * 500; g.gain.setValueAtTime(.012 * vol(), t); g.gain.exponentialRampToValueAtTime(.0001, t + .02); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .03); }

  // ---------- pictures: drawn once per shot, then only the light moves ----------
  const C = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const SP = new Map();
  const spr = (look, d, k) => { const key = k + d; let s = SP.get(key); if (!s) { s = sprite(fromLook(look), d, 0, false); SP.set(key, s); } return s; };
  const cadetLook = (i) => ({ officer: true, ph: 11 + i * 7, sex: i % 3 === 1 ? 'f' : 'm' });
  let ROOM = null;
  function room() { if (ROOM) return ROOM; const [c, g] = C(W, H);
    g.fillStyle = '#121a2b'; g.fillRect(0, 0, W, H); g.fillStyle = '#18223a'; g.fillRect(0, 0, W, 150); // back wall
    g.fillStyle = '#0e1524'; g.fillRect(0, 150, W, H - 150); // floor
    g.fillStyle = '#1f2a44'; for (let x = 0; x < W; x += 60) g.fillRect(x, 150, 1, H - 150);
    g.fillStyle = '#e8edf5'; g.fillRect(150, 22, 180, 100); g.fillStyle = '#c9d3e3'; g.fillRect(150, 118, 180, 4); // projector screen
    g.fillStyle = '#2a3350'; g.fillRect(48, 30, 70, 46); g.fillStyle = '#f5b800'; g.font = '700 9px "Meridian Text",monospace'; g.fillText('BRIEFING', 56, 46); g.fillText('ROOM B', 60, 58); g.fillStyle = '#9aa5bd'; g.fillText('PMPD', 70, 70);
    g.fillStyle = '#3a2a1e'; g.fillRect(360, 104, 42, 50); g.fillStyle = '#4a3626'; g.fillRect(356, 100, 50, 8); // lectern
    // the class, from behind: three rows
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = spr(cadetLook(r * 9 + i), 4, 'c' + (r * 9 + i)), sc = .62 + r * .16, x = 24 + i * 52 + (r % 2) * 22 - r * 10, y = 196 + r * 30; g.drawImage(s, x - 24 * sc, y - 61 * sc, 48 * sc, 64 * sc); }
    ROOM = c; return c; }
  function screenArt(g, kind, t, D) { // what the projector shows: drawn into the screen rectangle
    g.save(); g.beginPath(); g.rect(150, 22, 180, 100); g.clip();
    if (kind === 'badge') { g.fillStyle = '#0b1630'; g.fillRect(150, 22, 180, 100); g.fillStyle = '#f5b800'; g.beginPath(); g.moveTo(240, 34); g.lineTo(266, 44); g.lineTo(266, 70); g.quadraticCurveTo(264, 96, 240, 110); g.quadraticCurveTo(216, 96, 214, 70); g.lineTo(214, 44); g.closePath(); g.fill(); g.fillStyle = '#0b1630'; g.font = '800 11px "Meridian",sans-serif'; g.fillText('PMPD', 225, 78); }
    if (kind === 'map') { g.fillStyle = '#0b1630'; g.fillRect(150, 22, 180, 100); const n = D.length; D.forEach((d, i) => { const on = t > .5 + i * .55, x = 160 + (i % 4) * 42, y = 32 + Math.floor(i / 4) * 44; g.fillStyle = on ? d.color : '#1e2a44'; g.globalAlpha = on ? 1 : .6; g.fillRect(x, y, 36, 36); g.globalAlpha = 1; if (on) { g.fillStyle = '#0b1630'; g.font = '700 6px "Meridian Text",monospace'; g.fillText(d.name.split(' ')[0].toUpperCase().slice(0, 10), x + 2, y + 33); } }); }
    g.restore(); }
  // the one light: the projector beam from behind the class, onto the screen
  // the beam is painted once at full strength and stamped at the strength each frame needs (no new gradient per frame)
  let BEAM = null;
  let GOLDP = null; // the opening card's pool of gold (pass 17)
  function beam(g, k) { if (!BEAM) { const [c, b] = C(W, H), gr = b.createLinearGradient(240, H, 240, 22); gr.addColorStop(0, 'rgba(255,244,214,0)'); gr.addColorStop(1, 'rgba(255,244,214,.3)'); b.fillStyle = gr; b.beginPath(); b.moveTo(232, H); b.lineTo(150, 22); b.lineTo(330, 22); b.lineTo(248, H); b.closePath(); b.fill(); BEAM = c; }
    const a = Math.min(1, .16 * k / .3); if (a <= 0) return; g.globalAlpha = a; g.drawImage(BEAM, 0, 0); g.globalAlpha = 1; }
  function shade(g, k) { if (k < 1) { g.fillStyle = 'rgba(2,4,10,' + (1 - k) + ')'; g.fillRect(0, 0, W, H); } }
  // Castillo up close: her sprite, large, cropped to the shoulders, lit from the screen
  function close(g, t, push) { const lk = X.castLook('castillo') || { officer: true, sex: 'f' }, s = spr(lk, 0, 'cas0'), sc = 7 + push * t; g.fillStyle = '#0c1220'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(150, 40, 10, 150, 40, 360); gr.addColorStop(0, 'rgba(255,244,214,.18)'); gr.addColorStop(1, 'rgba(255,244,214,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.drawImage(s, 268 - 24 * sc, 40 - 9 * sc, 48 * sc, 64 * sc); } // the head sits below the top of the frame
  function cad(g, t, lines) { g.fillStyle = '#020806'; g.fillRect(0, 0, W, H); g.font = '700 13px "Meridian Text",monospace'; let y = 56; const shown = Math.floor(t * 46);
    let left = shown; lines.forEach((l) => { const n = Math.max(0, Math.min(l.length, left)); left -= l.length + 4; g.fillStyle = /^P1/.test(l) ? '#ff6b6b' : '#7cf0a4'; g.fillText(l.slice(0, n), 26, y); y += 26; });
    const w = Math.sin(t * 9) > 0; g.fillStyle = w ? 'rgba(220,38,38,.22)' : 'rgba(37,99,235,.22)'; g.fillRect(0, 0, W, H); // the light bar's wash
    g.fillStyle = 'rgba(255,255,255,.04)'; for (let yy = 0; yy < H; yy += 3) g.fillRect(0, yy, W, 1); }

  // ---------- the cut: [seconds, picture, words, sound] ----------
  function shots(D) {
    const nm = X.addressed ? X.addressed() : 'Cadet', cs = S.cs || null;
    return [
      { d: BAR, cap: ['', 'PORT MERIDIAN POLICE ACADEMY · BRIEFING ROOM B · 0547 HOURS'], go: () => { [0, .35, .5, 1.4, 1.55, 2.2].forEach((x) => flick(x)); setTimeout(() => hum(true), 2200); },
        draw: (g, t) => { g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); const on = t > 2.2 ? 1 : [0, .35, .5, 1.4, 1.55].some((x) => t > x && t < x + .08) ? .6 : 0; shade(g, on * .55); if (t > 2.2) beam(g, Math.min(1, (t - 2.2) * 2)); } },
      { d: 2 * BAR, cap: ['Sgt. Castillo', 'Eyes up. Phones down. This is the last briefing you get as a classroom.'],
        draw: (g, t) => { const z = 1 + t * .012; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); shade(g, .55); beam(g, 1); const lk = X.castLook('castillo') || { officer: true, sex: 'f' }, s = spr(lk, 0, 'cas0'); g.drawImage(s, 381 - 24 * 1.25, 152 - 61 * 1.25, 60, 80); g.restore(); } },
      { d: 2 * BAR, cap: ['Sgt. Castillo', 'Tomorrow the city does the teaching. It does not grade on a curve, and it does not forget.'],
        draw: (g, t) => close(g, t, .08) },
      { d: 2 * BAR, cap: ['Sgt. Castillo', NUM[D.length] + ' districts. Every call you take, every door you knock on, every promise you make, the city remembers.'], 
        draw: (g, t) => { const z = 1.12 + t * .025; g.save(); g.translate(240, 72); g.scale(z, z); g.translate(-240, -72); g.drawImage(room(), 0, 0); screenArt(g, 'map', t, D); shade(g, .62); beam(g, 1); g.restore(); } },
      { d: 2 * BAR, cap: ['Dispatch', 'All units, stand by.'], go: () => { for (let k = 0; k < 40; k++) key(k * .11); X.chirp(); },
        draw: (g, t) => cad(g, t, ['P1  BURGLARY JUST OCCURRED  BAYFRONT MALL', 'P2  WELL-BEING CHECK  RIVERSIDE APTS', 'P1  VEHICLE FAILS TO STOP  HARBOR BLVD', 'P2  CHILD RAN INTO THE ROAD  EASTGATE', 'P3  CITIZEN NEEDS ASSISTANCE  CENTRAL']) },
      { d: 2 * BAR, cap: ['Sgt. Castillo', 'Some calls you will get wrong. Own it. Learn it. Do it right the next time.'],
        draw: (g, t) => close(g, t, .16) },
      { d: 2 * BAR, cap: ['Sgt. Castillo', 'Doing it right is not the slow way. It is the only way. On your feet.'], go: () => { riser(2 * BAR - .45); },
        draw: (g, t) => { g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); shade(g, .5 - Math.min(.3, t * .05)); beam(g, 1 + t * .1); const lk = X.castLook('castillo') || { officer: true, sex: 'f' }, s = spr(lk, 0, 'cas0'); g.drawImage(s, 381 - 30, 152 - 76, 60, 80); if (t > 5.2) { g.fillStyle = 'rgba(255,255,255,' + Math.min(.9, (t - 5.2) * .9) + ')'; g.fillRect(0, 0, W, H); } } },
      { d: 2 * BAR, cap: ['', (cs ? nm + ', ' + cs + '. ' : nm + '. ') + 'Port Meridian is waiting.'], title: true,
        draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); const k = Math.min(1, t * 3); g.globalAlpha = k; if (!GOLDP) { const [c, b] = C(W, H), gr = b.createRadialGradient(240, 120, 4, 240, 120, 260); gr.addColorStop(0, 'rgba(245,184,0,.22)'); gr.addColorStop(1, 'rgba(245,184,0,0)'); b.fillStyle = gr; b.fillRect(0, 0, W, H); GOLDP = c; } g.drawImage(GOLDP, 0, 0); g.globalAlpha = 1; } }]; /* pass 17: the gold pool is painted once */
  }
  // ---------- the score: "Hold the Line" (briefscore.js), rendered to an MP3 and started on the first frame ----------
  let CUE = null, cueSrc = null, cueGain = null;
  function prefetch() { if (CUE || !S.sound) return CUE; const a = X.audio(); if (!a) return null; CUE = X.cueLoad(a, 'brief_cue', X.mv || ''); return CUE; }
  function cueStart(buf) { const a = A(); if (!a || !buf) return; cueGain = a.createGain(); cueGain.gain.value = .9 * (S.cfg && S.cfg.music != null ? S.cfg.music : .8); cueSrc = a.createBufferSource(); cueSrc.buffer = buf; cueSrc.connect(cueGain).connect(a.destination); cueSrc.start(); }
  function cueStop(fast) { const a = A(); if (!a || !cueSrc) return; const t = a.currentTime, s0 = cueSrc; cueGain.gain.cancelScheduledValues(t); cueGain.gain.setValueAtTime(cueGain.gain.value, t); cueGain.gain.linearRampToValueAtTime(0, t + (fast ? .6 : 3.5)); setTimeout(() => { try { s0.stop(); } catch (e) {} CUE = null; /* the decoded score (20-30 MB) is let go once it has played */ }, fast ? 700 : 3600); cueSrc = null; }
  // ---------- the player ----------
  let live = null;
  function play(done) {
    if (live) return; if (S.sound) { X.musicStop(); const p = prefetch(); if (p) { live = { end: () => {} }; const go = (buf) => { live = null; run(done, buf); }; let fired = false; const once = (b) => { if (!fired) { fired = true; go(b); } }; p.then(once); setTimeout(() => once(null), 2500); return; } }
    run(done, null);
  }
  function run(done, buf) { const D = X.districts(), cut = shots(D), el = document.createElement('div'); el.className = 'brief';
    el.innerHTML = '<div class="bfBars t"></div><canvas class="bfCv" width="' + W + '" height="' + H + '"></canvas><div class="bfBars b"></div><div class="bfTitle" hidden><h1><span>PATROL</span><span>CITY</span></h1><p>Learn it on the street.</p></div><div class="bfCap"><b></b><p></p></div><button type="button" class="bfSkip">Skip ›</button>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const cv = el.querySelector('.bfCv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const capB = el.querySelector('.bfCap b'), capP = el.querySelector('.bfCap p');
    let i = -1, t0 = 0, raf = 0, typed = 0;
    const end = (natural) => { if (!live) return; live = null; cancelAnimationFrame(raf); hum(false); cueStop(natural !== true); S.seenBrief = 1; X.save(); el.classList.add('out'); setTimeout(() => { el.remove(); done && done(); }, 700); };
    const next = () => { i++; if (i >= cut.length) return end(true); const s = cut[i]; t0 = performance.now(); typed = 0; capB.textContent = s.cap[0]; capP.textContent = ''; el.querySelector('.bfCap').classList.toggle('narr', !s.cap[0]); el.querySelector('.bfTitle').hidden = !s.title; if (s.title) el.querySelector('.bfTitle').classList.add('in'); try { s.go && s.go(); } catch (e) {} };
    const loop = (now) => { if (!live) return; const s = cut[i], t = (now - t0) / 1000; s.draw(g, t);
      const want = Math.min(s.cap[1].length, Math.floor(t * 38)); if (want !== typed) { typed = want; capP.textContent = s.cap[1].slice(0, typed); }
      if (t >= s.d) next(); raf = requestAnimationFrame(loop); };
    el.querySelector('.bfSkip').onclick = (e) => { e.stopPropagation(); end(); };
    addEventListener('keydown', function k(e) { if (!live) { removeEventListener('keydown', k); return; } if (e.key === 'Escape') end(); });
    live = { end }; cueStart(buf); next(); raf = requestAnimationFrame(loop);
  }
  // ---------- roll call (item 6, 2026-12-17): every later shift opens back in Briefing Room B ----------
  // 12 to 20 s, cut from the briefing's own pictures: the lights come on, the district's sergeant at the lectern with
  // one line, the projector showing the BOLO or what the city remembers from last time, one line from your partner,
  // then the street. The cue is the shift's own theme (X.cue('@shift_...')); skippable after the first shot.
  // o: { hour, shift, district, sarge: { name, look, line }, screen: [kicker, text], partner: { name, look, line } | null, short }
  function screenText(g, kick, text) { g.save(); g.beginPath(); g.rect(150, 22, 180, 100); g.clip(); g.fillStyle = '#0b1630'; g.fillRect(150, 22, 180, 100);
    g.fillStyle = '#f5b800'; g.font = '700 8px "Meridian Text",monospace'; g.fillText(String(kick || '').toUpperCase(), 158, 36); g.fillStyle = '#e8edf5'; g.font = '600 9px "Meridian Text",monospace';
    const ws = String(text || '').split(' '); let ln = '', y = 52; for (const w of ws) { if (g.measureText(ln + w).width > 160) { g.fillText(ln, 158, y); y += 12; ln = ''; if (y > 112) break; } ln += w + ' '; } if (y <= 112) g.fillText(ln, 158, y); g.restore(); }
  function atLectern(g, look, k) { const s = spr(look, 0, 'rc' + k); g.drawImage(s, 381 - 30, 152 - 70, 60, 80); }
  function rollCall(o, done) {
    if (live) { done && done(false); return; }
    const sg = o.sarge, cut = [], bar = o.bar || 0, D = (d) => (bar ? Math.max(1, Math.round(d / bar)) * bar : d); // every shot a whole number of the shift theme's bars
    if (!o.short) cut.push({ d: D(3), cap: ['', 'BRIEFING ROOM B \u00b7 ' + o.hour + ' \u00b7 ' + String(o.shift || '').toUpperCase() + ' \u00b7 ' + String(o.district || '').toUpperCase()], go: () => { [0, .3, .45].forEach((x) => flick(x)); setTimeout(() => hum(true), 900); },
      draw: (g, t) => { g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); const on = t > .9 ? 1 : [0, .3, .45].some((x) => t > x && t < x + .08) ? .6 : 0; shade(g, on * .55); if (t > .9) beam(g, Math.min(1, (t - .9) * 2)); atLectern(g, sg.look, 's'); } });
    cut.push({ d: D(Math.min(6, 2.4 + sg.line.length / 30)), cap: [sg.name, sg.line], draw: (g, t) => { const z = 1 + t * .015; g.save(); g.translate(381, 150); g.scale(z, z); g.translate(-381, -150); g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); shade(g, .55); beam(g, 1); atLectern(g, sg.look, 's'); g.restore(); } });
    if (o.screen) cut.push({ d: D(Math.min(6, 2.6 + o.screen[1].length / 34)), cap: [sg.name, o.screen[2] || 'On the screen. Read it twice.'], draw: (g, t) => { const z = 1.25 + t * .03; g.save(); g.translate(240, 72); g.scale(z, z); g.translate(-240, -72); g.drawImage(room(), 0, 0); screenText(g, o.screen[0], o.screen[1]); shade(g, .6); beam(g, 1); atLectern(g, sg.look, 's'); g.restore(); } });
    if (o.partner && !o.short) cut.push({ d: D(Math.min(5, 2.2 + o.partner.line.length / 32)), cap: [o.partner.name, o.partner.line], draw: (g, t) => { g.drawImage(room(), 0, 0); screenArt(g, 'badge', t); shade(g, .5); beam(g, 1); atLectern(g, sg.look, 's'); const s = spr(o.partner.look, 4, 'rcp'), sc = 1.25; g.drawImage(s, 110 - 24 * sc, 230 - 61 * sc, 48 * sc, 64 * sc); } });
    const el = document.createElement('div'); el.className = 'brief rc';
    el.innerHTML = '<div class="bfBars t"></div><canvas class="bfCv" width="' + W + '" height="' + H + '"></canvas><div class="bfBars b"></div><div class="bfCap"><b></b><p></p></div><button type="button" class="bfSkip" hidden>Skip \u203a</button>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const cv = el.querySelector('.bfCv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const capB = el.querySelector('.bfCap b'), capP = el.querySelector('.bfCap p'), sk = el.querySelector('.bfSkip');
    const stopCue = X.cue ? X.cue(o.cue) : () => {}; let i = -1, t0 = 0, raf = 0, base = 0, acc = 0; // shot starts sit on an absolute clock, so a slow frame never drifts a cut off the bar
    const end = () => { if (!live) return; live = null; cancelAnimationFrame(raf); hum(false); if (stopCue) stopCue(); el.classList.add('out'); setTimeout(() => { el.remove(); done && done(true); }, 600); globalThis.__rcEnd = performance.now(); };
    const next = () => { if (i >= 0) acc += cut[i].d * 1000; i++; if (i >= cut.length) return end(); const sh = cut[i]; if (!base) base = performance.now(); t0 = base + acc; capB.textContent = sh.cap[0]; capP.textContent = ''; el.querySelector('.bfCap').classList.toggle('narr', !sh.cap[0]); if (sh.go) sh.go(); if (i >= 1) sk.hidden = false; (globalThis.__rcCuts = globalThis.__rcCuts || []).push([i, t0]); };
    const loop = (now) => { if (!live) return; const sh = cut[i], t = (now - t0) / 1000; sh.draw(g, t); const want = Math.min(sh.cap[1].length, Math.floor(t * 38)); if (capP.textContent.length !== want) capP.textContent = sh.cap[1].slice(0, want); if (t >= sh.d) next(); raf = requestAnimationFrame(loop); };
    sk.onclick = (e) => { e.stopPropagation(); end(); };
    live = { end }; let go0 = false; const start = () => { if (go0 || !live) return; go0 = true; globalThis.__rcStart = performance.now(); next(); raf = requestAnimationFrame(loop); }; if (stopCue && stopCue.ready) { stopCue.ready.then(start); setTimeout(start, 1600); } else start(); // the first cut waits for the theme's first bar
  }
  return { play, prefetch, rollCall, get on() { return !!live; }, end: () => live && live.end() };
}
