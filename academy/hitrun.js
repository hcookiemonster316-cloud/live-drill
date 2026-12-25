// Mechanics items 105 and 85 (mech-k, 2026-12-25): after a hit and run is pieced together, the car is still out there.
// 105, neighbors who saw the car: three people along its way (a jogger at the corner, a bus driver at the stop, a vendor
// up the street) each get one question as you roll past: which way it went, or what they caught of the plate. Three
// people, one question each, so you choose what you need. 85, the partial plate: the MDT lists the cars that could be
// it; filter by the color the scene gave you, the characters you were told and where it went, then send a unit to the
// one you're sure of. A hit is a short stop at the driver's door, the damage from the scene on the car.
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the scene (epicdata.js: the color, the
// damage, the direction) and the MDT's look (stopconsole.js); feeds the debrief (a Partial plate row), the case file,
// RP and a conversation on talkstate.js at the driver's door. Loaded only after a hit-and-run scene.
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const CH = 'ABCDEFGHJKLMNPRSTVWXYZ', NUM = '23456789', AREAS = ['north', 'south', 'east', 'west'], MAKES = ['compact sedan', 'pickup', 'SUV', 'minivan', 'hatchback'];
const pick = (s) => s[Math.floor(Math.random() * s.length)];
const plateOf = () => pick(NUM) + pick(CH) + pick(CH) + ' ' + pick(NUM) + pick(NUM) + pick(CH);

// what the scene says the car was, and the records the MDT returns
export function truth(sc) { const F = sc.facts || [], fact = (re) => { const f = F.find((x) => re.test(x[0])); return f ? f[1][f[2]] : null; };
  const col = fact(/car that (fled|hit)/i) || 'gray', dmg = fact(/on impact/i) || 'a headlight', way = fact(/drove off|heading|toward/i) || 'north';
  const dir = AREAS.find((d) => new RegExp(d, 'i').test(way)) || 'north';
  let p = plateOf(); while (!/[2-9]/.test(p.slice(4))) p = plateOf();
  const recs = [], key = p.slice(0, 2), dig = p[5], area = dir, vic = (F.map((x) => x[0] + x[1].join(' ')).join(' ').match(/motorcycle|parked sedan/i) || ['parked car'])[0].toLowerCase();
  recs.push({ p, col, make: pick(MAKES), area, me: 1 });
  const other = (c) => ['red', 'blue', 'white', 'silver', 'black'].filter((x) => x !== c);
  const mk = (o) => { let q = plateOf(); if (o.key) q = key + q.slice(2); if (o.nokey) while (q.slice(0, 2) === key) q = plateOf(); if (o.dig && !q.includes(dig)) q = q.slice(0, 5) + dig + q.slice(6); if (o.nodig) q = q.replace(new RegExp(dig, 'g'), dig === '2' ? '3' : '2'); return { p: q, col: o.col, make: pick(MAKES), area: o.area }; };
  recs.push(mk({ key: 1, dig: 1, col: other(col)[0], area })); // everything but the color
  recs.push(mk({ key: 1, nodig: 1, col, area: AREAS.find((a) => a !== area) })); // the color and the start, wrong side of town
  recs.push(mk({ key: 1, nodig: 1, col, area })); // the color, the start and the side: only the digit tells them apart
  recs.push(mk({ nokey: 1, dig: 1, col, area })); // the color, the digit and the side, a different start
  recs.push(mk({ nokey: 1, col, area: AREAS.find((a) => a !== area) }));
  for (let i = 0; i < 4; i++) recs.push(mk({ col: pick(other(col)), area: pick(AREAS) }));
  return { col, dmg, dir, key, dig, vic, recs: recs.sort(() => Math.random() - .5) }; }
// who saw what, by the question you ask
export const WHO = [['jogger', 'A jogger at the corner', '🏃'], ['bus', 'The bus driver at the stop', '🚌'], ['vendor', 'The fruit vendor up the street', '🍉']];
export function answer(T, who, q) { if (q === 'way') return who === 'jogger' ? 'It took the corner hard and went ' + T.dir + '.' : who === 'bus' ? 'Blew past my stop, still heading ' + T.dir + '.' : 'Went ' + T.dir + ', toward the apartments on that side.';
  return who === 'jogger' ? 'Way too fast to read. Sorry.' : who === 'bus' ? 'Florida plate. Started with ' + T.key.split('').join(' ') + '. I\'m sure of that.' : 'There was a ' + T.dig + ' near the end. That\'s all I got.'; }

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.hrG{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .2s}.hrG.in{opacity:1}' +
  '.hrP{width:min(620px,96vw);max-height:96vh;overflow:auto;background:#0b1220;border:1px solid #334155;border-radius:14px;padding:12px 14px;color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}' +
  '.hrP small.k{color:#f5b800;letter-spacing:.06em;font-size:.72rem}.hrP h3{margin:2px 0 6px;font:700 1.12rem Meridian,system-ui}.hrRoute{width:100%;display:block;border-radius:10px;background:#1f2937}' +
  '.hrWho{display:grid;gap:6px;margin:8px 0}.hrWho>div{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;border:1px solid #334155;border-radius:10px}.hrWho b{flex-basis:100%;font-size:.84rem}' +
  '.hrWho button,.hrF button,.hrGo{font:inherit;font-size:.82rem;padding:6px 11px;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#f8fafc;min-height:36px}.hrWho p{margin:0;flex-basis:100%;color:#fde68a;font-size:.86rem}' +
  '.hrMdt{font-family:"Meridian Text",monospace;background:#020617;border:1px solid #14532d;border-radius:10px;padding:8px;color:#86efac}.hrF{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0}.hrF span{font-size:.74rem;color:#4ade80;width:62px}.hrF button.on{background:#14532d;border-color:#22c55e}' +
  '.hrPl{display:flex;gap:3px}.hrPl i{width:22px;height:28px;border:1px solid #166534;border-radius:4px;display:grid;place-items:center;font-style:normal;color:#bbf7d0}.hrPl i.k{background:#14532d}' +
  '.hrList{margin-top:6px;display:grid;gap:4px}.hrList button{display:flex;gap:10px;text-align:left;font:inherit;font-size:.82rem;padding:6px 8px;border-radius:7px;border:1px solid #166534;background:#052e16;color:#dcfce7;min-height:36px}.hrList button b{width:76px;letter-spacing:.08em}' +
  '.hrSay{margin:6px 0;font-size:.88rem;min-height:1.2em}.hrGo{border-color:#f5b800}';
  document.head.appendChild(s); }

// open after the scene is pieced together; done(row) with a debrief row, or null
export function open(H, sc, c, done) { css(); const T = truth(sc), esc = H.esc || ((x) => String(x)), got = {}, asked = {}, F = { col: null, key: false, dig: false, area: null };
  const el = document.createElement('div'); el.className = 'hrG'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const tone = (ok) => { if (!H.beep) return; if (ok) { H.beep(660, .06, 'triangle', .03); setTimeout(() => H.beep(880, .1, 'triangle', .03), 70); } else H.beep(240, .08, 'sine', .03); };
  const close = (row) => { el.classList.remove('in'); setTimeout(() => el.remove(), 200); LAST.T = null; done(row); };
  LAST.T = T; LAST.F = F; LAST.got = got;
  // stage 1: the route, three people, one question each
  function route() { const n = Object.keys(asked).length;
    el.innerHTML = '<div class="hrP" role="dialog" aria-label="Along its way"><small class="k">HIT AND RUN · ' + esc(String(c.where || 'the lot').toUpperCase()) + '</small><h3>It went ' + esc(T.dir === 'east' || T.dir === 'west' ? 'out the ' + T.dir + ' side' : T.dir) + '. Ask along its way.</h3>' +
      '<svg class="hrRoute" viewBox="0 0 300 70" aria-hidden="true"><rect x="0" y="28" width="300" height="16" fill="#374151"/><g fill="#eab308">' + [0, 1, 2, 3, 4, 5, 6].map((k) => '<rect x="' + (8 + k * 44) + '" y="35" width="20" height="2"/>').join('') + '</g><rect x="4" y="18" width="34" height="34" rx="4" fill="#475569"/><text x="21" y="40" font-size="10" text-anchor="middle" fill="#e5e7eb">LOT</text>' +
      WHO.map(([k], i) => '<g><circle cx="' + (90 + i * 80) + '" cy="20" r="9" fill="' + (asked[k] ? '#f5b800' : '#94a3b8') + '" stroke="#0f172a" stroke-width="2"/><text x="' + (90 + i * 80) + '" y="64" font-size="9" text-anchor="middle" fill="#cbd5e1">' + (i + 1) + '</text></g>').join('') + '</svg>' +
      '<p class="hrSay">One question each as you roll past. ' + (3 - n) + ' left.</p><div class="hrWho">' + WHO.map(([k, nm], i) => '<div><b>' + (i + 1) + '. ' + esc(nm) + '</b>' + (asked[k] ? '<p>“' + esc(answer(T, k, asked[k])) + '”</p>' : '<button type="button" data-w="' + k + '" data-q="way">"Which way did it go?"</button><button type="button" data-w="' + k + '" data-q="plate">"Catch any of the plate?"</button>') + '</div>').join('') + '</div>' +
      (n >= 1 ? '<button type="button" class="hrGo" data-go>' + (n >= 3 ? 'Run it on the MDT' : 'Run it on the MDT now') + '</button>' : '') + '</div>';
    el.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { const k = b.dataset.w, q = b.dataset.q; asked[k] = q; if (q === 'way') got.area = 1; else if (k === 'bus') got.key = 1; else if (k === 'vendor') got.dig = 1; tone(!(q === 'plate' && k === 'jogger')); if (H.stat) H.stat('routeAsk'); route(); }; });
    const g = el.querySelector('[data-go]'); if (g) g.onclick = mdt; }
  // stage 2: the MDT, filtered by what you know
  function mdt() { const fit = T.recs.filter((r) => (!F.col || r.col === F.col) && (!F.key || r.p.slice(0, 2) === T.key) && (!F.dig || r.p.slice(4).includes(T.dig)) && (!F.area || r.area === F.area));
    const chip = (k, v, lab, on) => '<button type="button" data-f="' + k + '" data-v="' + v + '" class="' + (on ? 'on' : '') + '">' + esc(lab) + '</button>';
    el.innerHTML = '<div class="hrP" role="dialog" aria-label="The MDT"><small class="k">MDT · PARTIAL PLATE QUERY</small><h3>Narrow it down</h3><div class="hrMdt">' +
      '<div class="hrF"><span>COLOR</span>' + ['red', 'blue', 'white', 'silver', 'black'].map((x) => chip('col', x, x, F.col === x)).join('') + '</div>' +
      '<div class="hrF"><span>PLATE</span><div class="hrPl">' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<i class="' + ((F.key && i < 2) || (F.dig && i === 5) ? 'k' : '') + '">' + (i === 3 ? ' ' : F.key && i < 2 ? T.key[i] : F.dig && i === 5 ? T.dig : '?') + '</i>').join('') + '</div>' + (got.key ? chip('key', 1, 'Starts with ' + T.key, F.key) : '') + (got.dig ? chip('dig', 1, 'A ' + T.dig + ' near the end', F.dig) : '') + '</div>' +
      '<div class="hrF"><span>LIVES</span>' + AREAS.map((x) => chip('area', x, x + ' side', F.area === x)).join('') + '</div>' +
      '<div class="hrList">' + fit.map((r) => '<button type="button" data-p="' + r.p + '"><b>' + r.p + '</b><span>' + esc(r.col + ' ' + r.make + ', ' + r.area + ' side') + '</span></button>').join('') + '</div><p class="hrSay">' + fit.length + ' of ' + T.recs.length + ' records. Tap the one to send a unit to.</p></div>' +
      '<button type="button" class="hrGo" data-x style="border-color:#475569;margin-top:8px">Leave it for the report</button></div>';
    el.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { const k = b.dataset.f, v = b.dataset.v; F[k] = k === 'key' || k === 'dig' ? !F[k] : F[k] === v ? null : v; if (H.beep) H.beep(720, .03, 'triangle', .02); mdt(); }; });
    el.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => send(T.recs.find((r) => r.p === b.dataset.p), fit.length); });
    el.querySelector('[data-x]').onclick = () => { if (H.CASE && H.CASE.note) H.CASE.note('Hit and run at ' + (c.where || 'the scene') + ': a ' + T.col + ' car, ' + T.dmg + ' off it, went ' + T.dir + '. Partial plate not run.'); close(['🔢', 'Partial plate', 2, 10, 'Not run; the car is still out there']); }; }
  function send(r, left) { const hit = !!r.me, sure = left === 1; tone(hit); if (H.stat) H.stat(hit ? 'plateHit' : 'plateMiss');
    const u = pick(['2-Bravo-7', '1-Charlie-3', '3-Delta-9']), p = pc(), sid = p.sayAs ? p.sayAs('hrdrv', { name: 'Driver', icon: '🚗', role: 'registered owner' }) : 'narr';
    const row = hit ? ['🔢', 'Partial plate', sure ? 10 : 7, 10, sure ? 'Narrowed to one and it was the car' : 'Picked from ' + left + ' and it was the car'] : ['🔢', 'Partial plate', 2, 10, 'The unit stopped the wrong car'];
    if (hit) { if (H.award) H.award(sure ? 18 : 10, sure ? 'a partial plate run down' : 'the right car'); if (H.CASE && H.CASE.evid) H.CASE.evid('Vehicle', 'Hit and run: ' + r.p + ', a ' + r.col + ' ' + r.make + ', ' + T.dmg + ' off it, found at the owner\'s address', 'The MDT and ' + u, c.where); }
    el.classList.remove('in'); setTimeout(() => el.remove(), 200);
    const L = hit ? [['narr', u + ' (radio): "Found it parked on the ' + r.area + ' side. ' + cap(T.dmg.replace(/^(a|an|its) /, '')) + ' missing. Owner\'s home. I\'ll hold it for you."'],
      [sid, 'I know why you\'re here. I didn\'t think I hit it that hard. I panicked.'],
      ['choice', [{ t: '"Leaving was the crime. Staying would have been a ticket."', reply: [[sid, '...Yeah. I know that now. What happens?'], ['narr', 'You write the notice to appear for leaving the scene of a crash with damage, and the crash report. The owner of the ' + T.vic + ' gets a name and an insurance number tonight.']] },
        { t: '"Walk me through it. Then we talk about what happens."', reply: [[sid, 'I heard it hit, and I just... drove. I came back an hour later. The lot was empty.'], ['narr', 'It goes in the report as said. You write the notice to appear for leaving the scene, and the owner of the ' + T.vic + ' gets a name tonight.']] }]]]
      : [['narr', u + ' (radio): "Stopped the ' + r.col + ' ' + r.make + ', plate ' + r.p + '. No damage on it, and the owner was at work all day. Releasing them."'], ['narr', 'The car that did it is still out there. The partial goes in the report.']];
    if (p.dialogue) p.dialogue(L, () => done(row), { kicker: 'HIT AND RUN · ' + String(c.where || '').toUpperCase(), ts: { kind: 'call', place: c.where || 'the owner\'s address', mood: hit ? 'tense' : 'flat', cast: { hrdrv: { name: 'Driver', want: 'for this to be smaller than it is', fear: 'losing their license', hides: 'that they came back and drove off again' } } } });
    else done(row); }
  route(); return { el, T };
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const LAST = {};
