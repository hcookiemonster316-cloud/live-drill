// The sound of a cutscene's place (cinematic pass 3, owner's call 2026-11-29: "as cinematic as the opening"). The
// opening has its own foley under its score (the projector's hum, the flicker, a heartbeat); every other scene had only
// music. Now each place has a bed under the music, made from scratch from noise and oscillators: an office's air and
// fluorescent hum, the street's traffic rising and falling, a garage's drone and a drip, water at the marina, the
// cruiser's engine and the road (rain on the glass when it's wet), a crowd murmuring at the graduation. And a few
// hits a shot can ask for at a moment: footsteps, paper, a badge pin, a door, a radio chirp.
// Loop: the story (a call's outcome, a chapter) -> the city remembers; reads the scene's set and the sound settings,
// feeds the cutscene player. Cheap: one shared two-second noise buffer, a handful of nodes per scene, all stopped
// and let go when the scene ends; nothing at all with sound off.
export function installCineSound(H) {
  const S = H.S, A = () => (S.sound ? H.audio() : null), vol = () => (S.cfg && S.cfg.sfx != null ? S.cfg.sfx : .8);
  let NB = null; // white noise, made once
  const noiseBuf = (a) => { if (NB && NB.sampleRate === a.sampleRate) return NB; const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let br = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; br = (br + .02 * w) / 1.02; d[i] = i % 2 ? w : br * 3.5; } return (NB = b); }; // white and brown, interleaved: one buffer serves bright and dark beds through their filters
  const src = (a, loop) => { const s = a.createBufferSource(); s.buffer = noiseBuf(a); s.loop = loop !== false; return s; };
  const filt = (a, type, f, q) => { const x = a.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x; };
  // a layer: a source through filters into a gain, optionally swelling with a slow LFO; returns its nodes to stop
  function layer(a, out, o) { const nodes = []; let s;
    if (o.osc) { s = a.createOscillator(); s.type = o.osc; s.frequency.value = o.f; } else s = src(a);
    let head = s; (o.filters || []).forEach(([t, f, q]) => { const x = filt(a, t, f, q); head.connect(x); head = x; });
    const g = a.createGain(); g.gain.value = o.v; head.connect(g).connect(out);
    if (o.lfo) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.lfo[0]; lg.gain.value = o.v * o.lfo[1]; l.connect(lg).connect(g.gain); l.start(); nodes.push(l); }
    s.start(a.currentTime + Math.random() * .05, o.osc ? undefined : Math.random() * 1.9); nodes.push(s); return nodes; }
  // the beds: each a few layers and, for some, a sound that comes and goes
  const BEDS = {
    room: { layers: [{ filters: [['lowpass', 320]], v: .5 }, { osc: 'sine', f: 120, v: .025 }, { osc: 'sine', f: 60, v: .04 }] }, // air handling, a fluorescent tube
    dispatch: { base: 'room', every: [5, 9], hit: 'chirp' },
    street: { layers: [{ filters: [['lowpass', 480]], v: .6, lfo: [.07, .45] }, { filters: [['bandpass', 1400, .8]], v: .05, lfo: [.13, .6] }] }, // traffic rising and falling, tyres
    garage: { layers: [{ osc: 'sawtooth', f: 46, filters: [['lowpass', 110]], v: .09 }, { filters: [['bandpass', 220, 1.2]], v: .35 }], every: [3, 7], hit: 'drip' },
    marina: { layers: [{ filters: [['lowpass', 700]], v: .55, lfo: [.18, .8] }, { filters: [['highpass', 2500]], v: .03, lfo: [.18, .9] }] }, // water lapping at the pilings
    jail: { base: 'room', every: [7, 12], hit: 'clank' },
    car: { layers: [{ osc: 'sawtooth', f: 38, filters: [['lowpass', 130]], v: .11, lfo: [.3, .15] }, { filters: [['lowpass', 380]], v: .55 }] }, // the engine, the road under you
    rain: { layers: [{ filters: [['highpass', 1300], ['lowpass', 6000]], v: .1, lfo: [.09, .3] }] },
    crowd: { layers: [{ filters: [['bandpass', 520, 1.1]], v: .5, lfo: [3.1, .35] }, { filters: [['bandpass', 900, 1.4]], v: .3, lfo: [4.3, .4] }, { filters: [['lowpass', 260]], v: .25 }] } }; // a plaza of families murmuring
  const KIND_BED = { dispatch: 'dispatch', records: 'room', office: 'room', school: 'room', court: 'room', firehouse: 'room', jail: 'jail', garage: 'garage', yard: 'garage', marina: 'marina', street: 'street', plaza: 'street', motel: 'street', shop: 'street', car: 'car', crowd: 'crowd' };
  // one-off hits: footsteps, paper, a badge pin going in, a door, a radio chirp, a drip, a far-off clank
  function hit(k, at) { const a = A(); if (!a) return; const t = a.currentTime + (at || 0), v = vol(), g = a.createGain(); g.connect(a.destination);
    const env = (peak, len) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak * v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len); };
    const nz = (type, f, q, len) => { const s = src(a, false), x = filt(a, type, f, q); s.connect(x).connect(g); s.start(t, Math.random() * 1.5, len + .02); };
    const tone = (type, f0, f1, len) => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + len); o.connect(g); o.start(t); o.stop(t + len + .02); };
    if (k === 'step') { env(.22, .09); nz('lowpass', 420, 1, .09); }
    else if (k === 'paper') { env(.12, .22); nz('bandpass', 3200, 1.5, .22); }
    else if (k === 'pin') { env(.2, .35); tone('triangle', 2600, 2400, .35); nz('highpass', 5000, 0, .04); }
    else if (k === 'door') { env(.3, .3); tone('sine', 95, 60, .3); nz('lowpass', 900, 1, .08); }
    else if (k === 'chirp') { env(.05, .26); tone('square', 1450, 0, .12); const o2 = a.createOscillator(); o2.type = 'square'; o2.frequency.value = 1900; o2.connect(g); o2.start(t + .14); o2.stop(t + .24); }
    else if (k === 'drip') { env(.06, .18); tone('sine', 1900, 700, .16); }
    else if (k === 'car') { env(.16, .9); nz('bandpass', 380, .8, .9); tone('sawtooth', 70, 110, .8); } /* the cruiser passing the lens (scene rec 118) */
    else if (k === 'static') { env(.07, .5); nz('bandpass', 2400, .6, .45); tone('square', 1200, 0, .05); } /* radio static and its squelch tail (scene rec 120) */
    else if (k === 'clank') { env(.06, .9); tone('triangle', 310, 290, .9); tone('triangle', 467, 450, .7); } }
  // a place's bed, faded in under the music; returns stop()
  function bed(kind, o) { const a = A(); const none = () => {}; if (!a) return none; const name = KIND_BED[kind] || (kind ? 'room' : null); if (!name) return none;
    const out = a.createGain(), master = .15 * vol(); out.gain.setValueAtTime(.0001, a.currentTime); out.gain.exponentialRampToValueAtTime(Math.max(.0002, master), a.currentTime + 1.2); out.connect(a.destination);
    const B = BEDS[name], base = B.base ? BEDS[B.base] : null, nodes = []; ((base ? base.layers : []).concat(B.layers || [])).forEach((l) => nodes.push(...layer(a, out, l)));
    if (o && o.wet) BEDS.rain.layers.forEach((l) => nodes.push(...layer(a, out, Object.assign({}, l, { v: l.v * 2.5 }))));
    let tm = 0; const sched = () => { if (!B.every) return; tm = setTimeout(() => { hit(B.hit); sched(); }, (B.every[0] + Math.random() * (B.every[1] - B.every[0])) * 1000); }; sched();
    let dead = false; return () => { if (dead) return; dead = true; clearTimeout(tm); const t = a.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.exponentialRampToValueAtTime(.0001, t + .9); setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch (e) {} }); out.disconnect(); }, 1000); }; }
  return { bed, hit, BEDS, KIND_BED };
}
