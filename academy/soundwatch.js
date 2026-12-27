// Sound that survives the phone (mobile recs 299 and 300). Loaded by polish.js a few seconds after boot.
// 299: iOS suspends the audio engine after a phone call, Siri or another app's audio ('suspended' or 'interrupted'), and a
// resume can fail quietly until a later tap. While the page is visible and sound is on, a dead engine shows one small chip,
// "Tap to restore sound"; the tap itself resumes it (game.js resumes on every pointerdown) and the chip goes when it runs.
// 300: on iPhones the silent switch mutes Web Audio but not <audio> elements, so the music could play with no sirens or
// voices. Where Safari has navigator.audioSession (16.4+), the session is 'playback' while sound is on, so the music and
// the effects follow the same rule (both play, like any game with its sound turned on); with sound off it goes back to
// 'auto'. Where it is missing, the music is quiet with the effects anyway (score.js mutes with S.sound).
export function installSoundWatch(H) {
  const S = H.S; let chip = null;
  const show = (on) => {
    if (on && !chip) { chip = document.createElement('button'); chip.type = 'button'; chip.id = 'sndChip'; chip.className = 'sndChip'; chip.innerHTML = '<i aria-hidden="true">🔇</i> Tap to restore sound'; chip.onclick = () => { const a = H.audio(); if (a && a.resume) a.resume().then(check, check); }; document.body.appendChild(chip); requestAnimationFrame(() => chip && chip.classList.add('on')); }
    else if (!on && chip) { const c = chip; chip = null; c.classList.remove('on'); setTimeout(() => c.remove(), 260); if (H.buzz) H.buzz('tick'); }
  };
  let ran = false; const check = () => { const a = H.audio(); if (a && a.state === 'running') ran = true; show(!!(a && ran && S.sound && !document.hidden && a.state !== 'running' && a.state !== 'closed')); }; /* only once sound has played: before the first tap the browser holds it, and that is the title's job */
  const session = () => { try { if (navigator.audioSession) { const t = S.sound ? 'playback' : 'auto'; if (navigator.audioSession.type !== t) navigator.audioSession.type = t; } } catch (e) {} };
  let hooked = null; const tick = () => { const a = H.audio(); if (a && hooked !== a) { hooked = a; a.addEventListener('statechange', check); } session(); check(); };
  setInterval(tick, 2000); tick(); document.addEventListener('visibilitychange', () => setTimeout(check, 600));
  return { check, get on() { return !!chip; } };
}
