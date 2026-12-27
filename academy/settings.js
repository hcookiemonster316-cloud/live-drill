// Settings (boot headroom, 2026-12-21): the whole Settings page lives here and loads after boot, in idle time once the
// start screen is up, or on the first open if that comes sooner. game.js hands it what it reads through H; getters keep
// the live values (the save, the network, the attract mode, the GPU state).
export function installSettings(H) {
  function settingsPanel(back) {
    const { S, WIN, fe, esc, DRS, READ_K, GLP, GPUERR, SHARE_WHY, audio, music, ATTRACT, moodNow, hud, saveS, applyCfg, feSound, beep, PT, PREM, net, saveSoundtrack, soundtrackLeft, $ } = H;
    if (S.cfg.share !== true) S.cfg.share = S.cfg.share === false ? false : null; /* speed data: null = never asked, then the player's own yes or no */
    if (S.cfg.goalHud == null) S.cfg.goalHud = true; if (S.cfg.newMarks == null) S.cfg.newMarks = true; if (S.cfg.skipAll == null) S.cfg.skipAll = false; if (S.cfg.captions == null) S.cfg.captions = false; if (S.cfg.solidBox == null) S.cfg.solidBox = false; if (S.cfg.recall == null) S.cfg.recall = true; const c = S.cfg, seg = (k, opts) => '<div class="seg" data-k="' + k + '">' + opts.map(([v, t]) => '<button type="button" data-v="' + v + '" class="' + (String(c[k]) === String(v) ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
    const el = fe(); el.hidden = false; el.onclick = null; el.className = 'fe menuBg';
    el.innerHTML = '<div class="feCard"><div class="feHead"><span>Options</span><h2>Settings</h2></div><div class="setGrid">' +
      WIN.row() + '<label>Sound<div class="seg" data-k="sound"><button type="button" data-v="true" class="' + (S.sound ? 'on' : '') + '">On</button><button type="button" data-v="false" class="' + (S.sound ? '' : 'on') + '">Off</button></div></label>' +
      '<label>Music volume<input type="range" min="0" max="1" step=".05" value="' + c.music + '" data-r="music"></label>' +
      '<label>City sound<input type="range" min="0" max="1" step=".05" value="' + (c.amb != null ? c.amb : .7) + '" data-r="amb"></label>' +
      '<label>Effects volume<input type="range" min="0" max="1" step=".05" value="' + c.sfx + '" data-r="sfx"></label>' +
      '<label>Graphics quality' + seg('quality', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra 4K']].filter((o) => o[0] !== 'ultra' || !(matchMedia('(pointer:coarse)').matches && screen.width < 900) || c.quality === 'ultra')) + '</label>' + /* a phone isn't offered Ultra 4K: heat and battery for pixels it can't show (mobile rec 30) */
      '<label>Resolution' + seg('res', [['auto', 'Auto'], ['1', 'Full'], ['.75', '3/4'], ['.5', 'Half']]) + '<small class="setNote">Fewer pixels runs smoother on older phones and laptops. Auto follows Graphics quality.</small></label>' +
      '<label>Auto-adjust graphics' + seg('autoQ', [[true, 'On'], [false, 'Off']]) + (c.autoQ !== false ? '<small class="setNote">Auto: ' + ({ low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' }[c.quality] || 'High') + (DRS.k < .99 ? ', ' + Math.round(DRS.k * 100) + '% resolution' : '') + '. It steps down to hold 30 fps and back up when there is room.</small>' : '') + '</label>' + /* says what auto picked (mobile rec 30) */
      '<label>Show rank on your uniform and car' + seg('rankShow', [[false, 'Off'], [true, 'On']]) + '</label>' +
      (matchMedia('(hover:hover)').matches ? '<label>HUD on very wide screens' + seg('hudEdge', [[false, 'Centred'], [true, 'Screen edges']]) + '<small class="setNote">Wider than 21:9, the HUD sits in a 16:9 frame in the middle so the clock and your card stay near the street.</small></label>' : '') +
      '<label>Compass bar (marks by direction)' + seg('compass', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Shift length' + seg('shiftLen', [['short', 'Short (8 min)'], ['full', 'Full (16 min)'], ['relaxed', 'Relaxed (24 min)']]) + '</label>' +
      '<label>Break reminder after an hour' + seg('breakRem', [[true, 'On'], [false, 'Off']]) + '</label>' +
      '<label>Text speed' + seg('text', [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']]) + '<small class="setHint">Auto reads at about ' + Math.round(170 / (READ_K[S.cfg.text] || 1)) + ' words a minute</small></label>' +
      '<label>Camera shake' + seg('shake', [[true, 'On'], [false, 'Off']]) + '</label>' +
      '<label>Reduce flashing' + seg('flash', [['normal', 'Off'], ['reduced', 'On']]) + '</label>' +
      '<label>Vibration' + seg('haptics', [[true, 'Full'], ['light', 'Light'], [false, 'Off']]) + '</label>' +
      '<label>One thing at a time (the city waits)' + seg('oneAtATime', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Simple HUD' + seg('simpleHud', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Left-handed layout' + seg('lefty', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Large buttons' + seg('bigTargets', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Striped meters' + seg('patternMeters', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Motion effects' + seg('motion', [[true, 'Full'], [false, 'Reduced']]) + '</label>' +
      '<label>Voice acting' + seg('voice', [['story', 'Story scenes'], ['all', 'Everyone'], ['off', 'Off']]) + '</label>' +
      (matchMedia('(hover:hover)').matches && innerWidth >= 1100 ? '<label>Interface scale' + seg('uiScale', [['.8', '80%'], ['.9', '90%'], ['1', '100%'], ['1.15', '115%'], ['1.3', '130%'], ['1.5', '150%']].map((o) => [o[0], o[1]])) + '<small class="setNote">The whole HUD, on top of the size it picks for this screen. Text size below is separate.</small></label>' : '') +
      '<label>Text size' + seg('tsize', [['normal', 'Normal'], ['large', 'Large'], ['xl', 'Extra large'], ['xxl', 'Huge']]) + '<small>' + (matchMedia('(pointer:coarse)').matches ? 'Huge sets dialogue as large as this screen can hold a line (the accessibility guideline for subtitles).' : 'Huge sets dialogue at 46 px on a 1080p screen (the accessibility guideline for subtitles).') + '</small></label>' +
      '<label>Colour mode' + seg('cmode', [['none', 'Standard'], ['deut', 'Deuteranopia'], ['prot', 'Protanopia'], ['trit', 'Tritanopia'], ['hc', 'High contrast']]) + '</label>' +
      '<label>Font' + seg('font', [['default', 'Default'], ['readable', 'Device font']]) + '</label>' +
      '<label>Timers in talks, questions and looks' + seg('timers', [['on', 'Timed'], ['off', 'No time limit']]) + '</label>' +
      '<label>Look closely' + seg('lookHold', [[false, 'Tap to toggle'], [true, 'Hold']]) + '</label>' +
      '<h3 class="setH">Assists</h3><p class="setNote">Assists never cut what you earn. They are here so everyone can learn the chapter.</p>' +
      '<label>Challenge' + seg('challenge', [['story', 'Story'], ['standard', 'Standard'], ['veteran', 'Veteran']]) + '<small class="setNote">' + ({ story: 'More time to decide, steering help on the course, hints on.', veteran: 'Normal time, no steering help, no hints. The facts are the same in every mode.' }[c.challenge] || 'Normal time to decide, hints on. The facts are the same in every mode.') + '</small></label>' +
      '<label>Decision time' + seg('timeX', [[1, 'Normal'], [1.5, 'Longer'], [2, 'Double'], [3, 'Triple']]) + '</label>' +
      '<label>Steering help on the driving course' + seg('steerAssist', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Story assist in investigations' + seg('storyAssist', [[false, 'Off'], [true, 'On']]) + '<small class="setNote">A link your notes suggest that is wrong is cut for you; a right one glows.</small></label>' +
      '<label>Cuffing assist (a wider fit zone)' + seg('cuffAssist', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Color-blind friendly colors' + seg('cvd', [[false, 'Off'], [true, 'On']]) + '<small class="setNote">Good and bad show as blue and orange instead of green and red.</small></label>' +
      '<label>Marker contrast' + seg('hiMark', [[false, 'Normal'], [true, 'High']]) + '</label>' +
      '<label>Read menus and dialogue aloud' + seg('readAloud', [[false, 'Off'], [true, 'On']]) + '</label>' + '<label>Read-aloud voices' + seg('raOne', [[false, 'One per character'], [true, 'One voice']]) + '</label>' +
      '<label>A sound that points to your next step' + seg('navPing', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Sounds for signals' + seg('sigSnd', [[false, 'Off'], [true, 'On']]) + '<small>A short chime when a study ping or something to look into appears.</small></label>' +
      '<label>Word-for-word drills' + seg('recall', [[true, 'On'], [false, 'Off']]) + '<small>Facts you already know come back as tiles to build, a changed word to catch, or one word off. All by tapping.</small></label>' +
      '<label>Skip' + seg('skipAll', [[false, 'Only what I\'ve read'], [true, 'Everything']]) + '<small>Skip stops at a line you haven\'t seen before, unless you pick Everything.</small></label>' +
      '<label>Sound captions' + seg('captions', [[true, 'On'], [false, 'Off']]) + '<small>Names sounds that matter as they play: sirens, horns, thunder, a door.</small></label>' +
      '<label>Solid text boxes' + seg('solidBox', [[true, 'On'], [false, 'Off']]) + '<small>Fully opaque behind dialogue, the radio and car talk.</small></label>' +
      '<label>Your radio sign-off' + seg('signoff', [['', 'None'], ['Over.', 'Over.'], ['Copy, thanks.', 'Copy, thanks.'], [(S.cs || 'Unit') + ', clear.', 'Callsign, clear.']]) + '<small>Added to what you say on the radio. People notice.</small></label>' +
      '<label>Line spacing' + seg('lineAir', [[false, 'Normal'], [true, 'Airy']]) + '<small>More space between lines of dialogue.</small></label>' +
      '<label>Letter spacing' + seg('wideFont', [[false, 'Normal'], [true, 'Wide']]) + '<small>Wider letters in dialogue, easier for some readers.</small></label>' +
      '<label>Dim the city during talks' + seg('dimBack', [[false, 'Off'], [true, 'On']]) + '<small>The street fades behind a conversation.</small></label>' +
      '<label>Speaker names' + seg('nameBig', [[false, 'Normal'], [true, 'Larger']]) + '<small>Names sized apart from the words.</small></label>' +
      '<label>Choice shapes' + seg('shapeTone', [[true, 'Shapes and colors'], [false, 'Colors only']]) + '<small>Risky and careful choices carry a shape, not only a color.</small></label>' +
      '<label>Choices within thumb reach' + seg('thumb', [[false, 'Off'], [true, 'On']]) + '<small>On phones, choices sit low on the screen.</small></label>' +
      '<label>Heads-up before hard calls' + seg('heavyWarn', [[false, 'Off'], [true, 'On']]) + '<small>One line of warning before a death notice or a crisis call.</small></label>' +
      '<label>Scene feedback' + seg('sceneFb', [[false, 'Off'], [true, 'On']]) + '<small>After a scene, one tap: felt good or felt off. Kept in the playtest log.</small></label>' +
      '<label>Something-new marks' + seg('newMarks', [[true, 'On'], [false, 'Off']]) + '<small>A speech mark over a regular who has something new to tell you.</small></label>' +
      '<label>Next goals on screen' + seg('goalHud', [[true, 'On'], [false, 'Off']]) + '<small>Your three closest goals, under the shift orders. Tap one to make it your focus.</small></label>' +
      '<label>Directions on the radio' + seg('spokenDir', [[false, 'Off'], [true, 'On']]) + '</label>' + (matchMedia('(pointer:coarse)').matches ? '<label>Drive with' + seg('drivePad', [[false, 'Tap the road'], [true, 'Thumb pad']]) + '<small class="setNote">The pad: turn left or right at the next corner with your left thumb, brake and gas with your right.</small></label>' : '') +
      '<label>Hold to confirm arrests and force' + seg('holdCommit', [[true, 'On'], [false, 'Off']]) + '</label>' +
      '<label>Dialogue flow' + seg('dlgFlow', [[true, 'Smart'], [false, 'Classic']]) + '</label>' +
      '<label>Short lines' + seg('dlgAuto', [['short', 'Continue on their own'], ['tap', 'Wait for a tap']]) + '</label>' +
      '<label>Family mode: only my squad online' + seg('family', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Ride with' + seg('rideWith', [['any', 'Whoever\'s on'], ['walsh', 'Walsh'], ['park', 'Park'], ['castillo', 'Castillo'], ['solo', 'Alone']]) + '</label>' +
      '<label>Soundtrack offline<button type="button" class="feBtn" id="sndAll">Save the whole soundtrack</button><small class="setNote" id="sndAllN"></small></label>' +
      '<label>Battery saver' + seg('saver', [[false, 'Off'], ['auto', navigator.getBattery ? 'On battery, under 30%' : matchMedia('(pointer:coarse)').matches ? 'Low Power Mode, or after 20 min' : 'In Low Power Mode'], [true, 'Always']]) + '<small class="setNote">A steady 30 frames a second. Looks the same, uses less power.</small></label>' +
      '<label>Ask how a shift went' + seg('rateAsk', [[true, 'On'], [false, 'Off']]) + '</label>' +
      '<label>Speed readout' + seg('perf', [[false, 'Off'], [true, 'On']]) + '</label>' +
      '<label>Speed report<span class="spBtns"><button type="button" class="feBtn" id="spRun">Run speed test</button><button type="button" class="feBtn" id="spCopy">Copy report</button></span><small class="setNote" id="spNote">Twelve seconds standing where you are: six on each renderer. The numbers stay on this device unless you share them below.</small></label>' +
      '<label>Share speed data' + seg('share', [[false, 'Off'], [true, 'On']]) + '<small class="setNote">' + SHARE_WHY + '</small>' + (S.perfSent ? '<button type="button" class="feBtn" id="spDel">Delete what I shared (' + S.perfSent + ')</button>' : '') + '</label>' +
      (GLP && GLP.ok ? '<label>Graphics engine' + seg('glpost', [[false, 'Classic'], [true, 'Fused effects (beta)'], ['auto', 'Auto: test both']]) + (c.glpost === 'auto' && S.glAuto ? '<small class="setNote">Picked ' + (S.glAuto.on ? 'fused' : 'classic') + ': ' + S.glAuto.c + ' ms classic, ' + S.glAuto.f + ' ms fused per frame</small>' : '') + '</label><label>GPU city' + seg('gpu', [[false, 'Off'], ['auto', 'Auto'], [true, 'On']]) + '<small class="setNote">Draws the whole street on the graphics chip, not only its effects. Same picture. Auto keeps it on unless it is slower here.' + (GPUERR ? ' Not available on this device.' : S.cfg.gpu === 'auto' && S.gpuAuto ? ' Auto: ' + (S.gpuAuto.on ? 'on' : 'off') + ' (' + S.gpuAuto.f + ' vs ' + S.gpuAuto.c + ' ms a frame).' : '') + '</small></label>' : '') + /* the screen effects in one GPU pass: try it on a desktop that runs slow */
      '<label>Playtest log' + seg('playtest', [[false, 'Off'], [true, 'On']]) + (c.playtest ? '<button type="button" class="feBtn" id="ptCopy">Copy playtest report</button>' : '') + '</label>' +
      '<label>My exam date<input type="date" data-d="examDate" value="' + esc(c.examDate || '') + '"></label>' +
      '</div><div class="feBtns"><button type="button" class="feBtn" id="setBack">Back</button></div></div>';
    el.querySelectorAll('.seg button').forEach((b) => b.onclick = () => { const k = b.closest('.seg').dataset.k; let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false; if (k === 'fullscreen') { WIN.setFull(v); b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); return; }
      if (k === 'sound') { S.sound = v; if (v) { audio(); music.start(ATTRACT ? 'title' : moodNow()); } else music.stop(); hud && !ATTRACT && hud(); } else { c[k] = v; if (k === 'quality') c.qMax = v; if (k === 'challenge') Object.assign(c, { story: { timeX: 2, steerAssist: true, hints: true }, standard: { timeX: 1, steerAssist: false, hints: true }, veteran: { timeX: 1, steerAssist: false, hints: false } }[v] || {}); /* difficulty that respects time (PLAN100 item 96): one choice sets the pieces below it; the lessons never change */ } saveS(); applyCfg(); feSound('move'); settingsPanel(back); });
    const rv = (r) => { const p = Math.round(r.value * 100) + '%'; r.setAttribute('aria-valuetext', p); r.style.setProperty('--p', p); }; /* the gold fill follows the value */ el.querySelectorAll('input[type=range][data-r]').forEach(rv); el.querySelectorAll('[data-r]').forEach((r) => r.oninput = () => { c[r.dataset.r] = +r.value; if (r.type === 'range') rv(r); applyCfg(); if (r.dataset.r === 'sfx') beep(880, .05, 'triangle', .04); }); el.querySelectorAll('[data-r]').forEach((r) => r.onchange = () => saveS());
    { const note = $('spNote'), say = (t) => { if (note) note.textContent = t; }, run = $('spRun'), cp = $('spCopy'), sd = $('spSend'); /* speed reports from real devices (PLAN100 item 81) */
      if (run) run.onclick = (e) => { e.preventDefault(); if (PT.benching) return; feSound('move'); say('Testing… hold still for twelve seconds.'); run.disabled = true; const m = $('modal'); if (m) m.classList.add('spBench'); /* the settings card fades so the city is what gets drawn */ PT.bench(() => { run.disabled = false; if (m) m.classList.remove('spBench'); feSound('ok'); PREM.buzz && PREM.buzz('ok'); say(PT.speedText(PT.speedReport())); }); };
      if (cp) cp.onclick = async (e) => { e.preventDefault(); const r = await PT.speedCopy(); feSound('move'); say(r === true ? 'Copied. Paste it in a message.' : 'Copy failed. Select the text below.'); if (r !== true) { const t = document.createElement('textarea'); t.value = r; t.className = 'ptText'; cp.parentNode.after(t); } };
      const del = $('spDel'); if (del) del.onclick = async (e) => { e.preventDefault(); if (del.disabled) return; del.disabled = true; let ok = false; try { ok = !!(net && net.perfDelete); if (ok) await net.perfDelete(); } catch (er) { ok = false; } if (ok) { S.perfSent = 0; saveS(); } feSound(ok ? 'ok' : 'back'); say(ok ? 'Deleted. Nothing from this device is kept now.' : 'Couldn\'t reach the server (offline?). Try again later.'); if (!ok) del.disabled = false; else del.remove(); }; }
    { const b = $('ptCopy'); if (b) b.onclick = async (e) => { e.preventDefault(); const r = await PT.copy(); b.textContent = r === true ? 'Copied. Paste it in a message.' : 'Copy failed: long-press to select'; if (r !== true) { const t = document.createElement('textarea'); t.value = r; t.className = 'ptText'; b.after(t); } }; }
    el.querySelectorAll('[data-d]').forEach((r) => r.onchange = () => { c[r.dataset.d] = r.value || ''; S.examTold = null; saveS(); feSound('move'); });
    { const b = $('sndAll'); if (b) { b.onclick = (e) => { e.preventDefault(); feSound('move'); saveSoundtrack($('sndAllN')); }; soundtrackLeft().then((m) => { const n = $('sndAllN'); if (n && m) n.textContent = m.left.length ? m.left.length + ' of ' + m.all + ' tracks still to save' : 'All ' + m.all + ' tracks saved on this device'; }); } }
    $('setBack').onclick = () => { feSound('back'); if (typeof back === 'function') back(); else { const f = $('fe'); f.hidden = true; f.innerHTML = ''; } }; /* opened with nowhere to go back to (a test, a deep link): just close */
  }
  return { open: settingsPanel };
}
