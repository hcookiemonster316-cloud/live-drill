// A city you can hear (Action plan, Step F: music and sound). Under the music, the city has its own sound, all of it
// synthesized here from noise and oscillators (no recordings): a traffic hum that follows how many cars are around you,
// rain and wind from the weather, the murmur of a crowd when people gather, water lapping by the harbor, birds at dawn,
// crickets after dark,
// a car swishing past, a horn somewhere downtown, and radio static when dispatch talks. It has its own volume, and
// turning the music off still leaves a living city.
// Loop: drive the city -> what you hear tells you where you are (busy, quiet, wet, by the water). It reads the weather,
// traffic, crowds and the clock; it plays under the score and with the radio.

export function installCitySound(H) {
  const S = H.S; let winT = 12, winN = 0, md = 0; let a = null, bus = null, L = null, birdT = 0, hornT = 0, crackT = 0, passT = 0, crickT = 0, thT = 8;
  // looping noise, made once: white (rain), pink (wind, crowd) and brown (traffic, water)
  function noise(kind, sec) { const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (kind === 'white') d[i] = w * .5; else if (kind === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .11; } else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; } }
    const f = Math.min(2000, n >> 2); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); } return b; } // the end fades into the start, so the loop has no click
  function loop(buf, filt, freq, q) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; s.loopStart = Math.random() * .5; f.type = filt; f.frequency.value = freq; if (q) f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(); return { s, f, g }; }
  function build() { a = H.audio(); if (!a) return false; bus = a.createGain(); bus.gain.value = 0; bus.connect(a.destination);
    const W = noise('white', 2.5), P = noise('pink', 3.1), B = noise('brown', 3.7);
    L = { traffic: loop(B, 'lowpass', 420), rain: loop(W, 'bandpass', 3800, .45), wind: loop(P, 'bandpass', 520, 1.4), crowd: loop(P, 'bandpass', 760, 1.6), water: loop(B, 'bandpass', 340, .9) };
    // the crowd murmurs (its level wavers at the pace of speech) and the wind gusts (its pitch drifts)
    const mod = (target, hz, depth) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); };
    mod(L.crowd.f.frequency, 3.7, 160); mod(L.wind.f.frequency, .11, 260); mod(L.water.f.frequency, .23, 90);
    return true; }
  const set = (p, v) => p.setTargetAtTime(v, a.currentTime, .9);
  // one-shots: a short life of their own, then gone
  function chirp(t0) { const n = 3 + ((Math.random() * 4) | 0), base = 2600 + Math.random() * 1800; for (let i = 0; i < n; i++) { const t = t0 + i * (.09 + Math.random() * .05), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base * (1 + Math.random() * .15), t); o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * .3), t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .08); } }
  function cricket(t0) { const hz = 4300 + Math.random() * 600; for (let k = 0; k < 2 + ((Math.random() * 3) | 0); k++) for (let i = 0; i < 3; i++) { const t = t0 + k * .32 + i * .045, o = a.createOscillator(), g = a.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.012, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .035); } }
  function swish(t, loud) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = L.traffic.s.buffer; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(260, t + 1.3); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12 * loud, t + .5); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + 1.5); }
  function horn(t) { const f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.018, t + .03); g.gain.setValueAtTime(.018, t + .28); g.gain.exponentialRampToValueAtTime(.0001, t + .36); [349, 440].forEach((hz) => { const o = a.createOscillator(); o.type = 'square'; o.frequency.value = hz; o.connect(f); o.start(t); o.stop(t + .4); }); f.connect(g); g.connect(bus); }
  // thunder far off in a storm (rec 106): brown noise through a falling low-pass, a slow swell and a long tail
  function thunder(t) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = L.traffic.s.buffer; f.type = 'lowpass'; f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(70, t + 3.4); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + .5 + Math.random() * .4); g.gain.exponentialRampToValueAtTime(.0001, t + 4.2); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 2); s.stop(t + 4.4); }
  function staticBurst(t, len, v) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = L.rain.s.buffer; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0001, v), t + .008); g.gain.setValueAtTime(v, t + len); g.gain.exponentialRampToValueAtTime(.0001, t + len + .04); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 2); s.stop(t + len + .06);
    const o = a.createOscillator(), og = a.createGain(); o.type = 'square'; o.frequency.value = 1250; og.gain.setValueAtTime(.0001, t + len); og.gain.exponentialRampToValueAtTime(Math.max(.0001, v * .25), t + len + .005); og.gain.exponentialRampToValueAtTime(.0001, t + len + .05); o.connect(og); og.connect(bus); o.start(t + len); o.stop(t + len + .06); } // the squelch tail
  // PLANWORLD 13: each district has a sound of its own, now and then under everything else, so you know where you are
  // with your eyes shut: the plaza fountain in Central, a bus's air brakes on the Eastside, gulls over Riverside, a
  // freight horn in the Industrial Park, the courthouse bell on Justice Row. Synthesized here; one every minute or so.
  let sigT = 20; const SIG_CAP = ['[the fountain in the plaza]', '[a bus\'s air brakes hiss]', '[gulls over the water]', '[a freight horn, long and low]', '[the courthouse bell]'];
  function sig(did, t) { const g = a.createGain(); g.connect(bus); const env = (v, at, len) => { g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .04); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); };
    if (did === 0) { const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = L.rain.s.buffer; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .6; s.connect(f); f.connect(g); env(.03, 0, 2.6); s.start(t); s.stop(t + 2.8); }
    else if (did === 1) { const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = L.rain.s.buffer; f.type = 'highpass'; f.frequency.value = 3000; s.connect(f); f.connect(g); env(.035, 0, .9); s.start(t); s.stop(t + 1); }
    else if (did === 2) { [0, .5, 1.1].forEach((d0) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1500, t + d0); o.frequency.exponentialRampToValueAtTime(900, t + d0 + .35); og.gain.setValueAtTime(.0001, t + d0); og.gain.exponentialRampToValueAtTime(.012, t + d0 + .05); og.gain.exponentialRampToValueAtTime(.0001, t + d0 + .4); o.connect(og); og.connect(bus); o.start(t + d0); o.stop(t + d0 + .45); }); }
    else if (did === 3) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.connect(g); [146.8, 185].forEach((hz) => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.connect(f); o.start(t); o.stop(t + 2.4); }); env(.02, 0, 2.3); }
    else if (did === 4) { [330, 660, 990, 1320].forEach((hz, i) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'sine'; o.frequency.value = hz; og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.016 / (i + 1), t + .01); og.gain.exponentialRampToValueAtTime(.0001, t + 3.5); o.connect(og); og.connect(bus); o.start(t); o.stop(t + 3.6); }); } }
  let lv = {};
  // about once a second: where you are decides what you hear
  function update(dt) { const vol = (S.sound ? (S.cfg.amb != null ? S.cfg.amb : .7) : 0) * (H.talking && H.talking() ? .45 : 1); /* the world quiets for talk (dialogue plan item 193); the siren layer is separate and stays */ if (!L) { if (!vol || !build()) return; } if (a.state !== 'running') return;
    const st = H.state(), t = a.currentTime, day = st.hour >= 6.5 && st.hour < 19.5, dawn = st.hour >= 5.3 && st.hour < 8.6, inn = st.inside;
    set(bus.gain, vol);
    lv = { traffic: inn ? .02 : (.035 + .11 * Math.min(1, st.cars / 7)) * (day ? 1 : .55), rain: st.rain ? (st.storm ? .2 : .1) * (inn ? .25 : st.inCar ? 1.6 : 1) : 0, /* rain on the car roof is louder and closer */ wind: inn ? 0 : st.storm ? .12 : .018 * (day ? 1 : .7),
      crowd: inn ? Math.min(.05, .012 * st.peds) : .085 * Math.min(1, st.peds / 9), water: inn ? 0 : st.water ? .07 : 0 };
    for (const k in L) set(L[k].g.gain, lv[k]); set(L.traffic.f.frequency, inn ? 220 : 420); if (L.rain.f) set(L.rain.f.frequency, st.inCar ? 1800 : 3800); /* in the car the rain is a duller drum on the roof */
    if (inn) return; birdT -= dt; crickT -= dt; hornT -= dt; crackT -= dt; passT -= dt;
    if (birdT <= 0 && !st.rain && (dawn || day && Math.random() < .3)) { birdT = (dawn ? 2.5 : 9) + Math.random() * (dawn ? 4 : 14); if (st.cars < 6) chirp(t + Math.random() * .5); }
    if (crickT <= 0 && !st.rain && (st.hour >= 20.5 || st.hour < 5) && st.cars < 4) { crickT = .6 + Math.random() * 2.2; cricket(t + Math.random() * .5); } // crickets after dark, when it's quiet
    if (passT <= 0 && st.near > 0) { passT = 1.2 + Math.random() * 2; swish(t + Math.random() * .4, Math.min(1, .45 + st.near * .2) * (st.rain ? 1.3 : 1)); }
    if (hornT <= 0 && day && st.cars >= 5) { hornT = 25 + Math.random() * 50; if (Math.random() < .6) (H.caption && H.caption('[a car horn, somewhere downtown]'), horn)(t + Math.random()); }
    if (st.storm && (thT -= dt) <= 0) { thT = 18 + Math.random() * 35; (H.caption && H.caption('[thunder rolling in]'), thunder)(t + Math.random() * 2); }
    if ((sigT -= dt) <= 0) { sigT = 45 + Math.random() * 45; const d0 = st.did | 0, day0 = st.hour >= 6 && st.hour < 22; if (day0 || d0 === 3) { if (H.caption) H.caption(SIG_CAP[d0]); sig(d0, t + Math.random()); } }
    // the block's mood in its sound (satisfaction 72, show don't tell): a block that trusts you (block trust 4+) has music
    // drifting out of an open window or a porch radio by day; one that doesn't (-4 or less) has a door slamming or a dog
    // behind a fence. Every 18-40 s at most, alternating, so the street says how it feels before anyone tells you
    if ((winT -= dt) <= 0) { winT = 18 + Math.random() * 22; const p = typeof window !== 'undefined' && window.__pc && window.__pc.P; if (p && !st.rain) { const tr = (((S.btrust || {})[st.did | 0] || {})[Math.floor((p.x - 2) / 11) + ',' + Math.floor((p.y - 2) / 11)]) || 0;
      if (tr >= 4 && st.hour >= 8 && st.hour < 22) { winN++; if (H.caption) H.caption(winN % 2 ? '[music drifting from an open window]' : '[a radio playing on a porch]'); tune(t + Math.random() * .5, st.inCar, winN); md = 1; }
      else if (tr <= -4) { winN++; if (winN % 2) { if (H.caption) H.caption('[a door slams somewhere down the block]'); slam(t + Math.random() * .5); } else { if (H.caption) H.caption('[a dog barking behind a fence]'); bark(t + Math.random() * .5); } md = -1; } else md = 0; } }
    if (crackT <= 0 && st.inCar) { crackT = 20 + Math.random() * 25; staticBurst(t + Math.random(), .05 + Math.random() * .08, .012); } }
  // a few bars through a window (made here: a triangle lead over a sine bass, muffled by a low-pass, panned off to a side)
  const TUNES = [[0, 2, 4, 2, 5, 4], [4, 5, 7, 5, 4, 2], [2, 4, 5, 4, 2, 0], [7, 5, 4, 5, 2, 4]], PENT = [262, 294, 330, 392, 440, 523, 587, 659];
  function tune(t0, inCar, n) { const ph = TUNES[n % TUNES.length], f = a.createBiquadFilter(), g = a.createGain(), pn = a.createStereoPanner ? a.createStereoPanner() : null; f.type = 'lowpass'; f.frequency.value = inCar ? 900 : 1500; g.gain.value = inCar ? .6 : 1;
    f.connect(g); if (pn) { pn.pan.value = n % 2 ? .55 : -.55; g.connect(pn); pn.connect(bus); } else g.connect(bus);
    ph.forEach((k, i) => { const t = t0 + i * .26, o = a.createOscillator(), e = a.createGain(); o.type = 'triangle'; o.frequency.value = PENT[k] * 2; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(.016, t + .02); e.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(e); e.connect(f); o.start(t); o.stop(t + .26); });
    [0, 3].forEach((k, i) => { const t = t0 + i * .78, o = a.createOscillator(), e = a.createGain(); o.frequency.value = PENT[ph[k]] / 2; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(.014, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + .74); o.connect(e); e.connect(f); o.start(t); o.stop(t + .78); }); }
  // a door slammed (a low thump of brown noise and a short rattle) and a dog (two rough barks)
  function slam(t) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = L.traffic.s.buffer; f.type = 'lowpass'; f.frequency.value = 260; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .45); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + .5); }
  function bark(t0) { for (let i = 0; i < 2; i++) { const t = t0 + i * .28, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t); o.frequency.exponentialRampToValueAtTime(260, t + .12); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .14); o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + .15); } }
  // another unit rolling somewhere else (alive 258, 2026-12-21): a wail, far off, panned to where it is and duller the
  // farther it is; synthesized here (two detuned saws through a lowpass), about five seconds, under the music
  function farSiren(dx, dy) { if (!L || !S.sound || a.state !== 'running' || H.state().inside) return false; const t = a.currentTime + .1, d = Math.hypot(dx, dy), pan = Math.max(-.9, Math.min(.9, (dx - dy) / 40)), far = Math.min(1, d / 70);
    const f = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : null; f.type = 'lowpass'; f.frequency.value = 1500 - far * 900; f.Q.value = .4;
    const peak = .02 * (1 - far * .6); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 1.2); g.gain.setValueAtTime(peak, t + 3.2); g.gain.exponentialRampToValueAtTime(.0001, t + 5.6);
    f.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
    [0, 7].forEach((det) => { const o = a.createOscillator(); o.type = 'sawtooth'; o.detune.value = det; const fr = o.frequency; fr.setValueAtTime(620, t); for (let k = 0; k < 2; k++) { fr.linearRampToValueAtTime(1350, t + k * 2.6 + 1.3); fr.linearRampToValueAtTime(640, t + k * 2.6 + 2.6); } o.connect(f); o.start(t); o.stop(t + 5.8); });
    if (H.caption) H.caption(pan < -.3 ? '[a siren, far off to the west]' : pan > .3 ? '[a siren, far off to the east]' : '[a siren, somewhere across the district]'); return true; }
  // the radio keys up: a burst of static before dispatch talks and the squelch after
  // you key up (satisfaction 158): the mic's click and a short breath of carrier before your words; dispatch keeps the
  // burst of static, and its squelch tail closes the line
  function radio(me) { if (!L || !S.sound || a.state !== 'running') return; const t = a.currentTime;
    if (me) { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = 2100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .04); staticBurst(t + .03, .06, .012); return; }
    staticBurst(t, .14, .03); staticBurst(t + 1.4, .09, .018); }
  return { update, radio, farSiren, sigCaps: SIG_CAP, get levels() { return lv; }, get mood() { return md; }, moodNow: () => { winT = 0; } };
}
