// Radio and dispatch (mechanics 500, polish11). Loaded by polish.js in idle time; one cheap watcher on the radio strip
// (a MutationObserver: it runs only when a line comes in, never per frame) and one five-second check.
//
// Item 246, the radio glossary: the first time a radio term comes over the air (Code 3, BOLO, say again, back in
// service...), it gets a gold underline right in the radio line and goes into the Field Journal (Your watch) with what
// it means in plain words. Every fifth term pays 10 RP; the full glossary pays 50. Reads the radio strip; feeds the
// journal and the RP meter.
//
// Item 235, emergency traffic: now and then (after ten calls, at most once a shift, when you're between calls) another
// unit calls emergency traffic and the channel goes quiet. The radio strip turns red for twenty seconds. Stay off the
// air (no status, no key-up) and it counts as clean traffic in your radio discipline (safewins.js), with 5 RP and a word
// from Castillo; key up anyway and it counts against you. Reads the radio tally; feeds radio discipline and the DOR
// Radio row. Goes through PACE.beat.
const pc = () => window.__pc;
export const TERMS = [
  ['en route', /\ben route\b/i, 'On the way to the call.'], ['on scene', /\bon scene\b/i, 'Arrived at the call.'], ['Code 3', /\bcode 3\b/i, 'Lights and siren: an emergency response.'],
  ['BOLO', /\bBOLO\b/, 'Be on the lookout: a description every unit watches for.'], ['Priority 1', /\bpriority 1\b/i, 'An emergency: someone is in danger right now.'], ['back in service', /\bback in service\b/i, 'Clear of the call and free for the next one.'],
  ['copy', /\bcopy\b/i, 'Message received and understood.'], ['say again', /\bsay again\b/i, 'Repeat your last transmission.'], ['disregard', /\bdisregard\b/i, 'Ignore the last message; it is canceled.'],
  ['stand by', /\bstand ?by\b/i, 'Wait; the next word is coming.'], ['ETA', /\bETA\b/, 'Estimated time of arrival.'], ['perimeter', /\bperimeter\b/i, 'Units around an area so nobody slips out.'],
  ['all units', /\ball units\b/i, 'A message for every unit on the channel.'], ['emergency traffic', /\bemergency traffic\b/i, 'Only emergency talk on the channel until it is cleared.'], ['holding', /\bholding\b/i, 'Calls waiting for a free unit.'],
  ['tag', /\btag\b/i, 'A license plate.'], ['Air One', /\bair one\b/i, 'The department helicopter.'], ['K-9', /\bK-?9\b/, 'A police dog team.'],
  ['terminate', /\bterminat/i, 'End a pursuit: the risk is not worth the chase.'], ['upgrade', /\bupgrad/i, 'A call raised to a higher priority.']
];
let S = null, H = null, obs = null, etOn = null;
export function install(host) {
  H = host; S = H.S; S.gloss = S.gloss || {}; S.r11 = S.r11 || {}; const el = document.getElementById('radio'); if (!el || obs) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  obs = new MutationObserver(() => hear(el)); const watch = () => { const full = Object.keys(S.gloss).length >= TERMS.length; if (!full && !watching) { obs.observe(el, { childList: true }); watching = true; } else if (full && watching && MARKED.length) { MARKED.length = 0; } else if (full && watching) { obs.disconnect(); watching = false; } }; watch(); setInterval(() => { etTick(); claimTick(); watch(); }, 5000); /* the watcher stops once the glossary is full, and comes back if it ever isn't (a reset glossary) */ setTimeout(() => import('./radio12.js').then((m) => m.install(H)).catch(() => {}), 4000); /* the rest of Radio (polish12) */
}
// the strip is rewritten whole on every radio line (game.js radio), so a line marked a moment ago is marked again
// while it is still on screen: the next line no longer wipes the underline off the term it was just said in
const MARKED = []; let watching = false;
function hear(el) {
  for (const d of el.children) { const t0 = d.textContent || ''; for (const m of MARKED) if (m[0] === t0 && !d.querySelector('u.r11G')) mark(d, m[1]); }
  const last = el.lastElementChild; if (!last) return; const txt = last.textContent || ''; let n = 0;
  for (const [k, re] of TERMS) { if (S.gloss[k] || !re.test(txt)) continue; S.gloss[k] = (S.cal && S.cal.day) || 1; n++; mark(last, re); MARKED.push([txt, re]); if (MARKED.length > 3) MARKED.shift(); }
  if (!n) return; const tot = Object.keys(S.gloss).length; if (tot >= TERMS.length && obs && !MARKED.length) { obs.disconnect(); watching = false; } /* the glossary is full: stop reading the strip (the optimization pass for polish12's radio work) */ H.saveS(); try { H.beep(990, .04, 'sine', .02); H.beep(1480, .06, 'sine', .015, .06); } catch (e) {}
  if (tot === TERMS.length) H.award(50, 'the full radio glossary'); else if (tot % 5 === 0 && n) H.award(10, tot + ' radio terms in your glossary');
}
// the gold underline, right where the term was said (the next line rewrites the strip, so nothing lingers)
function mark(div, re) { const w = document.createTreeWalker(div, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const m = re.exec(t.nodeValue); if (!m) continue; const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const u = document.createElement('u'); u.className = 'r11G'; u.title = 'New in your radio glossary'; try { r.surroundContents(u); } catch (e) {} return; } }
// the Field Journal: what each term means, in the order you heard them
export function html(esc) {
  const G = S.gloss || {}, got = TERMS.filter(([k]) => G[k]); if (!got.length) return '';
  return '<div class="jLedger r11Gl"><b>Radio glossary · ' + got.length + ' of ' + TERMS.length + '</b><small class="ccHint">Every new term you hear on the air lands here. Every fifth pays 10 RP.</small><dl>' + got.map(([k, , m]) => '<dt>' + esc(k) + '</dt><dd>' + esc(m) + '</dd>').join('') + '</dl></div>';
}
const shNo = () => { const P = pc(); return P && P.MEM ? P.MEM.shiftNo : 0; };
function etTick() {
  const P = pc(); if (!P || !P.SW || etOn || (S.calls || 0) < 10 || S.r11.et === shNo() || P.curCall || !P.free || P.calm && P.calm.on) return;
  if (/[?&]mock\b/.test(location.search) && !/[?&]etraffic\b/.test(location.search)) return;
  S.r11.et = shNo(); if (Math.random() > .45) { H.saveS(); return; } H.saveS();
  P.PACE.beat(() => start(), { key: 'r11et' });
}
const UNITS = ['2-Bravo-9', '1-Charlie-4', '2-Delta-11'], WHY = ['foot pursuit, suspect armed', 'officer needs assistance at the rail yard', 'shots fired, units arriving'];
export function start(ms) {
  const P = pc(); if (!P || !P.SW || etOn) return false; const sw = P.SW, st0 = sw.st, u = UNITS[(Math.random() * 3) | 0], w = WHY[(Math.random() * 3) | 0]; let keyed = 0;
  sw.st = (ok, what) => { keyed++; return st0.call(sw, ok, what); }; const el = document.getElementById('radio'); if (el) el.classList.add('r11ET');
  try { P.late.radio(u, 'Emergency traffic! ' + w + '.'); setTimeout(() => P.late.radio('Dispatch', 'All units, emergency traffic only. Hold your traffic.'), 1200); H.beep(1050, .25, 'square', .03); H.beep(1050, .25, 'square', .03, .35); } catch (e) {}
  etOn = setTimeout(() => { etOn = null; sw.st = st0; if (el) el.classList.remove('r11ET'); const clean = !keyed; st0.call(sw, clean ? 1 : 0, 'emergency traffic'); (S.stat = S.stat || {})[clean ? 'etQuiet' : 'etBroke'] = ((S.stat || {})[clean ? 'etQuiet' : 'etBroke'] || 0) + 1;
    try { P.late.radio('Dispatch', 'All units, ' + u + ' is code 4. Resume normal traffic.'); setTimeout(() => P.late.radio('Sgt. Castillo', clean ? '(over the radio) Good. You stayed off the air when it counted.' : '(over the radio) Emergency traffic means off the air. Your status could wait.'), 1500); } catch (e) {}
    if (clean) { H.award(5, 'holding your traffic'); try { pc().PREM.buzz('ok'); } catch (e) {} } H.saveS(); }, ms || 20000);
  return true;
}
// Items 231 and 244, merged: claim a call, and the unit you helped pays it back. In a quiet stretch (between calls,
// after ten, once a shift, through PACE.beat), dispatch sends a routine call to a unit across the district. A chip under
// the radio says I'll take it: tap it and the call is yours (6 RP for the initiative, dispatch's thanks). That unit owes
// you one: the next time two or more calls are holding for you, it takes the routine one off your list on the air
// (holding.js). Reads calls holding and the quiet stretch; feeds RP and calls holding.
const FAR = ['2-Delta-11', '1-Charlie-4', '2-Bravo-9'];
function claimTick() {
  const P = pc(); if (!P || !P.HQ || etOn || (S.calls || 0) < 10 || S.r11.cl === shNo() || P.curCall || !P.free) return; if (/[?&]mock\b/.test(location.search) && !/[?&]claim\b/.test(location.search)) return;
  S.r11.cl = shNo(); H.saveS(); P.PACE.beat(() => offerClaim(), { key: 'r11cl', after: 20 });
}
export function offerClaim() {
  const P = pc(); if (!P || !P.HQ || P.curCall) return false; let c = null; try { c = P.holdBuild(); } catch (e) {} if (!c || c.prio !== 3 || c.ops || c.deesc) return false; const u = FAR[(Math.random() * FAR.length) | 0];
  try { P.late.radio('Dispatch', u + ', routine: ' + String(c.title).toLowerCase() + ' at ' + c.where + '. I know you are across the district.'); } catch (e) {}
  try { P.late.ackChip('📻 I\'ll take it', () => { const Q = P.HQ(); if (!Q || !Q.add(c)) return; (S.stat = S.stat || {}).claimed = ((S.stat || {}).claimed || 0) + 1; S.r11.owe = { u, sh: shNo() }; H.saveS(); H.award(6, 'taking a call off another unit'); setTimeout(() => { try { P.late.radio('Dispatch', 'Copy, ' + S.cs + '. Thanks for picking that up.'); P.late.radio(u, 'Appreciate it, ' + S.cs + '. I owe you one.'); } catch (e) {} }, 900); }); } catch (e) {}
  return true;
}
// holding.js asks when two or more calls are waiting: the unit that owes you one, once
export function owe() { const o = S.r11 && S.r11.owe; if (!o) return null; S.r11.owe = null; H.saveS(); return o.u; }
export const CSS = '.r11G{text-decoration:underline dotted #f5b800 2px;text-underline-offset:3px}#radio.r11ET{box-shadow:inset 3px 0 0 #ef4444;background:rgba(127,29,29,.35)}#radio.r11ET::before{content:"EMERGENCY TRAFFIC";display:block;font:800 .58rem "Meridian Text",system-ui;letter-spacing:.16em;color:#fca5a5}.r11Gl dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0 0;font-size:.76rem}.r11Gl dt{color:#f5b800;font-weight:700}.r11Gl dd{margin:0;color:#cbd5e1}';
