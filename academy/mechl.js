// Investigation, part three (mech-l, 2026-12-25). Lazy: loaded only when one of its moments comes (unitcalls.js and
// missing.js open the search grid; mechb.js's tick checks the hour and the shadow day; investigate.js the notebook).
//
// Item 78, the search grid. A missing child (another unit's call you help with) or Samuel Okafor at the depot: the
// area splits into nine squares and you send yourself, your partner and the volunteers you have into them, a few at
// a time. Each square comes back clear, warm (something of theirs, a shoe print, someone who saw them) or found. What
// the family told you points at two squares; a smart grid finds them in the first ten minutes. Reads the partner
// (VAR), the district's two community groups (groups.js standing sends volunteers) and Grandma Ruth's porch watch;
// feeds block trust, RP and the closing scene, which plays at the square you found them in.
//
// Item 97, back at the hour. An open case keeps the hour it happened. On a later shift in that district, during that
// hour, the scene shows something it only shows then (a motion light over a hidden camera, the same bus, the same dog
// walker) as a soft look cue at the place. Looking pays a lead: a new person with your card, so the cold case's call
// back can come, a note in the case file and RP. Reads the open cases (investigate.js S.cold) and the clock; feeds the
// cold case callback, the case file and RP.
//
// Item 100, the detective shadow day. At Corporal, once, your district's detective asks you to ride along. They teach
// one tool, the second knock: a door that saw nothing is asked what it heard. The tool stays in your canvass. Reads
// your rank and the detective unit's bar (units.js counts how often you looked it over first); feeds that bar, the
// canvass, the Observer build (S.insight) and the detective you'll hear from on the case desk.
//
// Item 104, the notebook holds ten. An investigation's notebook keeps the ten newest notes; past that the oldest one
// you didn't pin falls off. Pins show only once the notebook is nearly full. A pinned note that turns out true when
// the case is read pays insight (the Observer build); a pinned wrong one costs nothing but tells you so.
import { GROUPS } from './groups.js';
import { N } from './world.js';
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pick = (a, r) => a[Math.floor((r == null ? Math.random() : r) * a.length) % a.length];
let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.mlG{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .2s}.mlG.in{opacity:1}' +
  '.mlP{width:min(560px,96vw);max-height:94vh;overflow:auto;background:#111827;border:1px solid #334155;border-radius:14px;padding:12px 14px;color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}' +
  '.mlP small.k{color:#f5b800;letter-spacing:.06em;font-size:.72rem}.mlP h3{margin:2px 0 4px;font:700 1.1rem Meridian,system-ui}.mlSay{margin:6px 0;font-size:.86rem;min-height:1.2em}.mlSay b{color:#fde68a}' +
  '.mlTeam{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.mlTeam span{font-size:.76rem;padding:3px 8px;border-radius:99px;border:1px solid #475569;background:#1e293b}.mlTeam span.on{border-color:#f5b800;color:#fde68a}' +
  '.mlGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:8px 0;padding:6px;border-radius:12px;background:#0b1220;border:1px solid #1f2a3d}' +
  '.mlGrid button{position:relative;min-height:74px;font:inherit;font-size:.8rem;line-height:1.15;padding:6px;border-radius:9px;border:1px solid #334155;background:#16233a;color:#e5e7eb;text-align:left}' +
  '.mlGrid button i{display:block;font-style:normal;font-size:1.05rem}.mlGrid button em{position:absolute;right:5px;bottom:4px;font-style:normal;font-size:.68rem;color:#fde68a}' +
  '.mlGrid button.as{border-color:#f5b800;background:#3b2f0b}.mlGrid button.clr{background:#0f172a;color:#64748b;border-style:dashed}.mlGrid button.warm{background:#3b1d0b;border-color:#fb923c;color:#fed7aa}' +
  '.mlGrid button.hit{background:#14532d;border-color:#4ade80;color:#dcfce7;animation:mlHit .5s ease-out}@keyframes mlHit{0%{transform:scale(.9)}60%{transform:scale(1.06)}100%{transform:scale(1)}}' +
  '.mlAct{display:flex;gap:8px;align-items:center}.mlAct button{flex:1;font:inherit;padding:9px;border-radius:10px;border:1px solid #f5b800;background:#1e293b;color:#f8fafc;min-height:42px}.mlAct button:disabled{opacity:.45}' +
  '.mlClock{font:700 .9rem Meridian,system-ui;color:#fde68a;min-width:5.5em}' +
  '.mlGrid.onMap{position:relative;overflow:hidden;background:#06101c}.mlGrid.onMap canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}' +
  '.mlGrid.onMap button{background:rgba(10,20,38,.28);border-color:rgba(203,213,225,.5);text-shadow:0 1px 2px #000,0 0 6px #000}.mlGrid.onMap button.as{background:rgba(59,47,11,.62)}.mlGrid.onMap button.clr{background:rgba(5,10,20,.78)}.mlGrid.onMap button.warm{background:rgba(124,45,18,.6)}.mlGrid.onMap button.hit{background:rgba(20,83,45,.72)}' +
  '.ivChip .mlPin{margin-left:4px;font-style:normal;opacity:.4;cursor:pointer}.ivChip.pin .mlPin{opacity:1}.ivChip.pin{outline:1px solid #f5b800}.mlFell{display:block;font-size:.72rem;color:#94a3b8;margin-top:2px}';
  document.head.appendChild(s); }
function sheet(html) { css(); const el = document.createElement('div'); el.className = 'mlG'; el.innerHTML = '<div class="mlP" role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); return el; }
const shut = (el) => { el.classList.remove('in'); setTimeout(() => el.remove(), 200); };
const tone = (H, k) => { const b = (H && H.beep) || null, p = pc(); const bp = b || ((f, d, w, v) => { try { const A = p.AC && p.AC(); if (!A) return; const o = A.createOscillator(), g = A.createGain(); o.type = w; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + d); } catch (e) {} });
  if (k === 'hit') { bp(660, .07, 'triangle', .035); setTimeout(() => bp(880, .07, 'triangle', .035), 90); setTimeout(() => bp(1320, .16, 'triangle', .035), 180); } else if (k === 'warm') bp(520, .08, 'triangle', .025); else if (k === 'clr') bp(300, .05, 'sine', .015); else bp(440, .04, 'sine', .02);
  if (k === 'hit') { const P = pc().PREM; try { if (H && H.buzz) H.buzz('ok'); else if (P && P.buzz) P.buzz('ok'); } catch (e) {} } };
const pause = (on) => { const p = pc(); if (p.setPaused) p.setPaused(on); };

// ------------------------------------------------------------------ 78: the search grid
// [icon, square, what you see when it's clear, what's there when it's warm]
const PARK = [['🧒', 'The pocket park slide', 'Kids on the swings. None in yellow.', 'A small yellow mitten on the bottom step.'], ['🦆', 'The pocket park pond', 'Ducks and a man with bread. No child.', 'Small muddy shoe prints at the water\'s edge.'], ['🌿', 'The hedges by the fence', 'Branches and a lost tennis ball.', 'A gap in the hedge, just a child\'s height.'],
  ['☂', 'The picnic shelter', 'Empty tables, a forgotten cooler.', 'A juice box, still cold, on the bench.'], ['🅿', 'The parking lot out back', 'Cars, nobody inside them. You check every back seat.', 'A woman by her car saw a yellow raincoat go past.'], ['🏀', 'The basketball court', 'Teenagers. They saw nobody that small.', 'One of the teenagers points: "A little kid went that way."'],
  ['🏠', 'The tool shed', 'Locked. The groundskeeper opens it: rakes, no child.', 'The groundskeeper\'s gray cat, sitting on the roof.'], ['🌊', 'The creek path', 'Joggers, and a heron in the shallows.', 'A yellow hood string caught on a bush.'], ['🚏', 'The bus stop', 'The driver saw no child alone.', 'Small shoe prints in the wet sand by the bench.']];
// what the family says points at two squares; [mom's line, squares, where the cadet sees them, the child's first words]
const KIDWHY = [['"{k} plays hide and seek with {his} cousins. Somewhere small."', [0, 2], ['under the slide', 'inside the hedges'], 'I was playing hide and seek. Nobody found me.'],
  ['"{k} won\'t stop talking about the ducks."', [1, 7], ['by the duck pond', 'on the creek path, watching ducks'], 'I wanted to see the ducks. Where\'s my mom?'],
  ['"There\'s a gray cat {k} always chases."', [6, 2], ['behind the tool shed', 'inside the hedges'], 'There was a cat. I followed it. Then I got lost.'],
  ['"{k} missed {his} nap. {He}\'s worn out."', [3, 0], ['asleep under the shelter bench', 'asleep under the slide'], 'I fell asleep. Is my mom mad?']];
const STATION = [['🚃', 'Platform one', 'Commuters. Nobody in slippers.', 'A man on the bench: "An old fellow in a cap asked me which platform."'], ['🎟', 'Platform two, the old ticket windows', '', ''], ['🏛', 'The ticket hall', 'The departures board, a cleaner, no Samuel.', 'One slipper, left by the old mural of the depot.'],
  ['🚌', 'The bus bays', 'The 7 bus is gone. The next one is empty.', 'The 7\'s driver radios back: she let off an old man in a cap here.'], ['🪑', 'The waiting benches', 'Travelers asleep on their bags.', 'A station agent saw a man in a conductor\'s cap "going to work."'], ['☕', 'The station café', 'The barista hasn\'t seen him.', 'The barista gave an old man a free coffee. He asked for 1962 prices.'],
  ['🧻', 'The restrooms', 'Empty. You check every stall.', 'A wet paper towel and a slipper print on the tile.'], ['🅿', 'The parking garage', 'Concrete and cold air. No one.', 'A security guard saw a man in slippers walk toward the platforms.'], ['🚧', 'The old freight yard', 'Fenced off, gate locked, nothing moving.', 'Slipper prints in the gravel along the fence, heading back in.']];
const ADJ = (i) => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter((j) => j >= 0 && j < 9);
// who searches: you, your partner, and volunteers from the district's groups that think well of you (groups.js)
export function team(S, extra) { const p = pc(), T = [['You', 'you']]; const v = p.VAR && p.VAR.partner && p.VAR.partner(), pn = v && v.p && v.p.name ? v.p.name.split(' ').pop() : null; if (pn) T.push([pn, 'partner']);
  const did = p.W ? p.W.did : 0, g = (S.grp || {})[did]; const reps = GROUPS[did] || []; if (g && g.v) g.v.forEach((x, i) => { if (x >= 55 && reps[i] && T.length < 4) T.push([reps[i].rep.split(' ')[0] + ' (' + reps[i].short + ')', 'vol']); });
  (extra || []).forEach((x) => { if (T.length < 4) T.push(x); }); if (T.length < 2) T.push(['A neighbor', 'vol']); return T; }
export function kidPlan(x, r) { const w = pick(KIDWHY, r == null ? Math.random() : r), j = Math.random() < .5 ? 0 : 1; x.why = w; x.gat = w[1][j]; x.seen = w[2][j]; x.kidL = w[3]; return x; }
// the grid on the map (mech-l's note: the grid was a sheet over the street): the nine squares sit over the district as
// the cruiser's AVL draws it, turned the same way, the place they were last seen pinned in the middle. Painted once
// per search from the minimap's cached base (no tile walk), then reused by every redraw of the sheet.
const MAPK = 22; // canvas pixels per tile: the 3x3 covers about fourteen tiles across
function mapCv(xy, pin) { const m = typeof document !== 'undefined' && document.getElementById('mini'), base = m && m.base; if (!base || !xy) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = 300; const g = cv.getContext('2d'), c = MAPK * Math.SQRT1_2;
  g.fillStyle = '#06101c'; g.fillRect(0, 0, 300, 300); g.save(); g.setTransform(c, c, -c, c, 150 - c * (xy[0] - xy[1]), 150 - c * (xy[0] + xy[1])); g.imageSmoothingEnabled = false; g.globalAlpha = .95; g.drawImage(base, 0, 0, N, N); g.restore();
  { const lg = g.createRadialGradient(110, 90, 20, 150, 150, 220); lg.addColorStop(0, 'rgba(255,236,190,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = lg; g.fillRect(0, 0, 300, 300); } /* one light, top left */
  if (pin) { const px = 150 + c * ((pin[0] - xy[0]) - (pin[1] - xy[1])), py = 150 + c * ((pin[0] - xy[0]) + (pin[1] - xy[1])); if (px > 8 && px < 292 && py > 8 && py < 292) { g.strokeStyle = '#facc15'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 7, 0, 6.283); g.stroke(); g.fillStyle = '#facc15'; g.beginPath(); g.arc(px, py, 2.5, 0, 6.283); g.fill(); } } /* where they were last seen */
  return cv; }
// the world spot under a square's middle; the map is centered so the square they're in sits over the real place
export function squareXY(xy, i) { const c = MAPK * Math.SQRT1_2, sx = ((i % 3) - 1) * 100 / c, sy = (Math.floor(i / 3) - 1) * 100 / c; return [xy[0] + (sx + sy) / 2, xy[1] + (sy - sx) / 2]; }
// the sheet; G: { kick, title, why, sq, at, cand, team, place, xy? }; done(result)
export function grid(H, G, done) { const S = H.S, el = sheet(''), st = { r: 0, as: {}, clr: {}, warm: {}, over: 0 }, per = G.team.length, pz = pc().paused, paused = !(typeof pz === 'function' ? pz() : pz), MAP = G.xy ? mapCv((() => { const o = squareXY([0, 0], G.at); return [G.xy[0] - o[0], G.xy[1] - o[1]]; })(), G.seen) : null;
  if (paused) pause(true);
  const draw = (say) => { const box = el.querySelector('.mlP'), nAs = Object.keys(st.as).length;
    box.innerHTML = '<small class="k">' + E(G.kick) + '</small><h3>' + E(G.title) + '</h3><p class="mlSay">' + G.why + '</p>' +
      '<div class="mlTeam">' + G.team.map((t, i) => '<span class="' + (Object.values(st.as).indexOf(i) >= 0 ? 'on' : '') + '">' + E(t[0]) + '</span>').join('') + '</div>' +
      '<div class="mlGrid' + (MAP ? ' onMap' : '') + '">' + G.sq.map((q, i) => { const c = st.over && i === G.at ? 'hit' : st.clr[i] ? 'clr' : st.warm[i] ? 'warm' : st.as[i] != null ? 'as' : '';
        return '<button type="button" data-q="' + i + '" class="' + c + '"' + (st.clr[i] || st.warm[i] || st.over ? ' disabled' : '') + '><i>' + q[0] + '</i>' + E(q[1]) + (st.as[i] != null ? '<em>' + E(G.team[st.as[i]][0].split(' ')[0]) + '</em>' : st.warm[i] ? '<em>warm</em>' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="mlSay" aria-live="polite">' + (say || (st.r ? '' : 'Tap a square to send the next searcher. ' + per + (per > 1 ? ' searchers' : ' searcher') + ', ten minutes a sweep.')) + '</p>' +
      '<div class="mlAct"><span class="mlClock">' + (st.r * 10) + ' min</span>' + (st.over ? '<button type="button" id="mlGo">' + E(G.go || 'Go to them') + '</button>' : '<button type="button" id="mlRun"' + (nAs ? '' : ' disabled') + '>Send them (' + nAs + '/' + per + ')</button>') + '</div>';
    if (MAP) box.querySelector('.mlGrid').prepend(MAP); /* the same painted canvas, moved back under the new buttons */
    box.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { const i = +b.dataset.q; if (st.over || st.clr[i] || st.warm[i]) return; if (st.as[i] != null) delete st.as[i]; else { const used = Object.values(st.as); const f = G.team.findIndex((t, k) => used.indexOf(k) < 0); if (f < 0) return; st.as[i] = f; } tone(H, 'tap'); draw(); }; });
    const run = box.querySelector('#mlRun'); if (run) run.onclick = sweep; const go = box.querySelector('#mlGo'); if (go) go.onclick = () => { shut(el); if (paused) pause(false); done(st.res); }; };
  function sweep() { st.r++; const lines = []; let hit = false; Object.keys(st.as).forEach((k) => { const i = +k, who = G.team[st.as[i]][0];
      if (i === G.at) { hit = true; return; } if (ADJ(i).indexOf(G.at) >= 0 || G.cand.indexOf(i) >= 0 && G.sq[i][3]) { st.warm[i] = 1; lines.push('<b>' + E(who) + ':</b> ' + E(G.sq[i][3])); } else { st.clr[i] = 1; lines.push(E(who) + ': ' + E(G.sq[i][2])); } });
    st.as = {}; if (hit) return found(); const warm = lines.some((l) => /<b>/.test(l)); tone(H, warm ? 'warm' : 'clr');
    if (st.r >= 4) { st.clr = {}; Object.keys(st.warm).forEach((k) => { st.clr[k] = 1; }); lines.push('Forty minutes. ' + E(G.team.length > 1 ? G.team[1][0] : 'Dispatch') + ' points at ' + E(G.sq[G.at][1].toLowerCase()) + ': "Nobody\'s been there yet."'); }
    draw(lines.join('<br>')); }
  function found() { st.over = 1; const min = st.r * 10, sm = st.r <= 1 ? 2 : st.r === 2 ? 1 : 0; tone(H, 'hit'); const p = pc();
    const rp = st.r <= 1 ? 45 : st.r === 2 ? 30 : 20; if (H.award) H.award(rp, 'the search grid'); else if (p.award) p.award(rp, 'the search grid');
    const tr = sm ? 2 : 1; if (H.trust) H.trust(tr); else if (p.blockTrust) p.blockTrust(tr); if (H.stat) H.stat('gridFind');
    const R = (S.grid = S.grid || { n: 0, best: 99 }); R.n++; R.best = Math.min(R.best, min);
    if (G.xy && p.W) { const w = G.xy; S.gridMk = { did: p.W.did, sh: shNow(), x: w[0], y: w[1], t: G.mk + ' · ' + G.sq[G.at][1].toLowerCase() + ', ' + min + ' min' }; } /* the full map keeps where you found them this shift (unitcalls.js marks) */
    if (H.saveS) H.saveS();
    st.res = { r: st.r, min, sq: G.at, smart: !!sm }; draw('<b>' + E(G.sq[G.at][1]) + '.</b> ' + E(G.hit) + ' ' + min + ' minutes in.' + (sm ? ' What the family told you was the map.' : ' Found. Next time, start where the family pointed.')); }
  draw(); return el; }
// another unit's missing child (unitcalls.js): the grid, then the scene at the square you found them in
export function kidGrid(H, x, go) { kidPlan(x); const he = x.he ? 'he' : 'she', his = x.he ? 'his' : 'her', mom = x.why[0].replace(/\{k\}/g, x.k).replace(/\{his\}/g, his).replace(/\{He\}/g, he[0].toUpperCase() + he.slice(1));
  grid(H, { kick: 'ASSIST · ' + x.u + ' · SEARCH GRID', title: x.k + ', six, yellow raincoat · around ' + x.w2, why: '<b>' + (x.he ? 'His' : 'Her') + ' mom:</b> ' + E(mom), sq: PARK, at: x.gat, cand: x.why[1], team: team(H.S), hit: 'A yellow raincoat, ' + x.seen + '.', go: 'Go to ' + x.k, xy: x.xy, seen: x.seenXY, mk: 'Found ' + x.k },
    (res) => { x.grid = res; go(); }); }
const depotXY = () => { const W = pc().W, l = W && W.lots.find((x) => x.name && /transit|depot|station/i.test(x.name) && x.door); return l ? [l.door[0] + .5, l.door[1] + .6] : null; };
// Samuel at the depot (missing.js, the right place in time): the grid, then the ticket window
export function elderGrid(H, mp, go) { const S = H.S, ruth = !!(S.flags || {}).ruthWatch;
  grid(H, { kick: 'MISSING · SAMUEL OKAFOR · SEARCH GRID', title: 'Downtown Transit Center', why: '<b>Ms. Okafor:</b> "He sold tickets there in 1962. He still talks about the windows."' + (ruth ? ' Grandma Ruth\'s watch saw him get off the 7 bus.' : ''),
    sq: STATION, at: 1, cand: [1, 3], team: team(S, [['The station agent', 'vol']].concat(ruth ? [['Ruth\'s porch watch', 'vol']] : [])), hit: 'An old man in slippers and a conductor\'s cap, at the closed ticket window.', go: 'Sit down with him', xy: depotXY(), mk: 'Found Samuel' },
    (res) => { mp.grid = res; go(); }); }

// ------------------------------------------------------------------ 97: back at the hour
const HOURCL = [['light', 'Look: the porch light across the street', 'The porch light across from {w} clicks on by itself. A motion light, and tucked under it, a doorbell camera you\'d never see by day.', 'The homeowner, Mr. Daley, comes out in a robe. "It records all night. I never thought to check."', 'Mr. Daley, the doorbell camera'],
  ['bus', 'Look: the bus that stops at this hour', 'The {h} bus pulls up at the corner by {w} with the same squeal of brakes. Same route, same driver, every day at this time.', 'The driver, Ms. Pruitt, leans out. "Same time every day. I see everybody at that corner. Give me your card."', 'Ms. Pruitt, the bus driver'],
  ['walk', 'Look: the dog walker on her loop', 'A woman walks a white dog past {w}, slowly, the loop she does at this hour every day.', 'She stops when you wave. "Every day, this time. Oh, that day? I remember someone. Call me."', 'Mrs. Abbott, the dog walker']];
export const hourOf = (k) => { const m = ((((k.sp.base | 0) + ((k.sp.win || [0])[0] | 0)) % 1440) + 1440) % 1440; return Math.floor(m / 60); };
export const hourName = (h) => ((h % 12) || 12) + (h < 12 ? ' a.m.' : ' p.m.');
const hourList = (S, did) => (Array.isArray(S.cold) ? S.cold : []).filter((k) => !k.done && k.sp && k.sp.base != null && !k.hr && k.d === did && Date.now() - (k.at || 0) > 120000);
export function hourDue(S) { const p = pc(); if (!p.W || !p.hourNow) return null; const h = Math.floor(p.hourNow()) % 24; return hourList(S, p.W.did).find((k) => hourOf(k) === h) || null; }
let HCUE = null;
export function hourCue(H) { const p = pc(), S = H.S, IA = p.ia && p.ia.CUES, W = p.W; if (!IA || !IA.add || !W) return; if (HCUE && IA.list && IA.list.indexOf(HCUE) >= 0) { if (HCUE._k && hourOf(HCUE._k) === Math.floor(p.hourNow()) % 24) return; IA.drop(HCUE); HCUE = null; }
  const k = hourDue(S); if (!k) return; const l = (W.lots || []).find((x) => x.name === k.w && x.door); if (!l) { k.hr = -1; return; }
  const C = HOURCL[Math.floor((k.sp.seed || 0) * 997) % HOURCL.length];
  HCUE = IA.add({ id: 'hourclue', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: '🕐', label: C[1], tag: 'The hour it happened', w: 1, ttl: 3600000, seenR: 9, kind: 'look', remember: false, col: '#fde68a', act: () => { HCUE = null; hourLook(H, k, C); } }); HCUE._k = k; }
function hourLook(H, k, C) { const p = pc(), S = H.S, h = hourOf(k), f = (t) => t.replace(/\{w\}/g, k.w).replace(/\{h\}/g, hourName(h));
  const id = p.sayAs ? p.sayAs('ml_hour', { name: C[4].split(',')[0], icon: '🕐', role: C[4].split(', ')[1] || 'Here at this hour' }) : 'narr';
  const pay = () => { k.hr = 1; k.cards = (k.cards || []).concat([C[4].split(',')[0]]).slice(-5); k.at = 0; if (H.award) H.award(25, 'back at the hour'); if (H.stat) H.stat('hourClue'); if (H.CASE && H.CASE.note) H.CASE.note('Back at ' + k.w + ' at ' + hourName(h) + ', the hour of ' + k.t.toLowerCase() + ': ' + C[4] + ' has your card.'); if (H.saveS) H.saveS(); };
  (p.dlg || (() => {}))([['narr', f(hourName(h) + ', ' + k.w + '. The same hour as the ' + k.t.toLowerCase() + '. ' + C[2]), { ks: { topic: 'hour', learn: 'hour:' + C[0] } }],
    ['choice', [{ t: '"Evening. Were you here this time last week?"', fx: pay, reply: [[id, C[3]], ['@think', 'Some things only show at the hour it happened.']] },
      { t: '"Sorry to bother you. Do you have a minute?"', fx: pay, reply: [[id, C[3]], ['@think', 'Same hour, same people. That\'s why you came back.']] }].sort(() => Math.random() - .5), 'Someone who is only here at this hour']], () => {}); }

// ------------------------------------------------------------------ 100: the detective shadow day
export const SHADOW_RANK = 2; // Corporal
export const canShadow = (S, p) => !S.shadow && p.rankIdx && p.rankIdx() >= SHADOW_RANK && ((S.stat || {}).shifts || 0) >= 3;
const DLOOK = [{ shirt: '#334155', pants: '#1f2937', hair: '#7c2d12', skin: '#e0b48f' }, { shirt: '#7f1d1d', pants: '#111827', hair: '#111827', skin: '#a26a42' }, { shirt: '#14532d', pants: '#334155', hair: '#d1d5db', skin: '#6b4226' }, { shirt: '#78350f', pants: '#1f2937', hair: '#facc15', skin: '#f1c9a5' }, { shirt: '#1e3a8a', pants: '#0f172a', hair: '#1f2937', skin: '#8d5524' }];
export function shadowDay(H, DET, pickFacts, LES) { const p = pc(), S = H.S, i = (p.W ? p.W.did : 0) % DET.length, D = DET[i];
  const det = p.sayAs('ml_det' + i, { name: D.n, icon: '🔎', role: 'Detective, ' + D.d, look: DLOOK[i] }), man = p.sayAs('ml_man', { name: 'Mr. Kessler', icon: '🚪', role: 'Saw nothing, last week' });
  let q = null; try { const f = pickFacts(S, LES, 1, { near: 'witness statement interview canvass' }); q = (p.VAR && p.VAR.actify ? p.VAR.actify(f) : f)[0]; } catch (e) {}
  const R = { sh: shNow(), det: i, t: 0 }; const give = (ok) => { R.ok = ok ? 1 : 0; };
  p.dlg([['narr', D.n + ' picks you up out front in an unmarked car. A cold coffee in the cup holder, a case file on the dash.', { ks: { topic: 'ride', learn: 'shadow:ride' } }],
    [det, 'Patrol knocks once. Detectives knock twice. A burglary from last week, and a man who told patrol he saw nothing.', { ks: { topic: 'ride', bridge: 1 } }],
    [man, 'Like I told the other officer. I didn\'t see anything. I was in the kitchen.', { ks: { topic: 'door' } }],
    ['choice', [{ t: '"Okay. What did you hear from the kitchen, though?"', fx: () => give(1), reply: [[man, '...A car door. Two slams, then somebody running toward the alley.'], [det, 'There it is. People who saw nothing still heard something.']] },
      { t: '"Are you sure? Think hard. Did you see anything at all?"', fx: () => give(0), reply: [[man, 'I said no. I\'m sure.'], [det, 'Push for sight and you get a guess or a shut door. Ask about a sense he did use.']] },
      { t: '"Okay. Here\'s my card, in case anything comes back."', fx: () => give(0), reply: [[man, 'Sure.'], [det, 'Cards are good. One more question before the card is better. Ask what he heard.']] }].sort(() => Math.random() - .5), 'The man who saw nothing'],
    [det, 'Keep that one. The second knock is yours now: a door that saw nothing, ask what it heard.', { ks: { topic: 'tool', bridge: 1, learn: 'shadow:knock' } }]]
    .concat(q ? [['q', q, 'ml_det' + i]] : [])
    .concat([[det, 'And if you ever want a desk upstairs, Rourke posts the bar. I\'ll tell her you rode with me.', { ks: { topic: 'unit', bridge: 1 } }]]),
    () => { R.t = 1; S.shadow = R; S.ways = S.ways || {}; S.ways.observe = (S.ways.observe || 0) + 1; /* the detective unit's bar counts it (units.js) */ if (H.award) H.award(R.ok ? 40 : 25, 'a shadow day'); if (H.stat) H.stat('shadowDay'); if (H.CASE && H.CASE.note) H.CASE.note('Rode with ' + D.n + ' (' + D.d + '). The second knock: a door that saw nothing, ask what it heard.'); if (p.toast) p.toast('🔎 New in your canvass: the second knock.'); if (H.saveS) H.saveS(); }); }
// the tool in the canvass (investigate.js): a door that saw nothing, asked what it heard
export const knockBtn = (S) => (S.shadow && S.shadow.t ? '<button type="button" class="woOpt" id="ivKnock2">"Okay. What did you hear around then, though?"</button>' : '');
export function knockSay(S, cp, BAG) { S.insight = (S.insight || 0) + 1; S.knock2 = (S.knock2 || 0) + 1; return 'Heard, though. Footsteps going ' + cp.dir + ', fast, and ' + (cp.bag === 'none' ? 'nothing rattling' : 'something bumping, like a ' + BAG[cp.bag].toLowerCase()) + '.'; }

// ------------------------------------------------------------------ 104: the notebook holds ten
export const CAP = 10;
// keep the ten newest; the oldest unpinned, non-key note falls off. Returns what fell, if anything.
export function cap(notes) { if (notes.length <= CAP) return null; const i = notes.findIndex((n) => !n.pin && n.row !== 'mark'); if (i < 0) return null; return notes.splice(i, 1)[0]; }
// pins show once the notebook is nearly full
export function pins(box, notes, fell, label) { if (!box || notes.length < CAP - 2) return; box.querySelectorAll('[data-ni]').forEach((ch) => { const n = notes[+ch.dataset.ni]; if (!n || n.row === 'mark') return; if (n.pin) ch.classList.add('pin');
    const b = document.createElement('i'); b.className = 'mlPin'; b.textContent = '📌'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', n.pin ? 'Unpin' : 'Pin'); b.onclick = (e) => { e.stopPropagation(); n.pin = !n.pin; ch.classList.toggle('pin', !!n.pin); b.setAttribute('aria-label', n.pin ? 'Unpin' : 'Pin'); }; ch.appendChild(b); });
  const s = document.createElement('small'); s.className = 'mlFell'; s.textContent = 'Your notebook holds ' + CAP + '. ' + (fell ? 'Fell off: ' + label(fell) + '. ' : '') + 'Pin what matters.'; box.appendChild(s); }
// when the case is read: a true pin pays insight, a wrong one says so
export function pinPay(S, notes) { const P = notes.filter((n) => n.pin); if (!P.length) return ''; const ok = P.filter((n) => !n.bad).length, bad = P.length - ok; const g = Math.min(2, ok); S.insight = (S.insight || 0) + g; S.pinOK = (S.pinOK || 0) + ok;
  return ok && !bad ? 'Every note you pinned held up.' : ok ? ok + ' of your pins held up; ' + bad + ' didn\'t.' : 'None of your pins held up. Weigh the views next time.'; }

// ------------------------------------------------------------------ 142: the career goal you set
// Once you're past your first rank, Castillo asks where you're headed (one chip at a shift's start). The unit you name
// becomes a line on Your Path with its next unmet bar row, and every row you cross pays RP and a word from Castillo.
// Reads units.js's bars (the lead's rank, standing and street stats); feeds Your Path, RP and the unit's tryout.
export const GOALN = { k9: 'K9', det: 'the detective bureau', neg: 'crisis negotiation', marine: 'the marine unit', brt: 'the behavioral resource team', hoi: 'homeless outreach', sro: 'school resource' };
export const canGoal = (S, p) => !S.goal && !S.goalAsked && p.rankIdx && p.rankIdx() >= 1 && ((S.stat || {}).shifts || 0) >= 2 && !!p.UNITX;
export function goalAsk(H) { const p = pc(), S = H.S; S.goalAsked = shNow(); const c = 'castillo', pick = (u) => () => { S.goal = u; S.goalN = goalMet(u); };
  const opt = (u, t) => ({ t, fx: pick(u), reply: [[c, 'Then we start counting toward it today. It\'s on your Path.']] });
  p.dlg([['narr', 'Castillo, coffee in hand, before you pull out.', { ks: { topic: 'goal', learn: 'goal:ask' } }], [c, 'Five years from now. Where do you want to be? Say it out loud and I\'ll hold you to it.', { ks: { topic: 'goal', bridge: 1 } }],
    ['choice', [opt('k9', '"K9. I want a partner with four legs."'), opt('det', '"The detective bureau. I like the long cases."'), opt('neg', '"Crisis negotiation. Talking people down."'), opt('marine', '"The marine unit. Out on the water."'),
      { t: '"Patrol, honestly. Ask me again later."', reply: [[c, 'Fair. I\'ll ask again when you\'ve seen more of it.']], fx: () => { S.goalAsked = shNow() + 10; } }], 'Castillo waits']], () => { if (H.saveS) H.saveS(); }); }
export const goalMet = (u) => { const X = pc().UNITX, rows = (X && X.bar(u)) || []; return rows.filter((r) => r.ok).length; };
export function goalTick(H) { const S = H.S, X = pc().UNITX; if (!S.goal || !X) return; const rows = X.bar(S.goal) || []; if (!rows.length) return; const n = rows.filter((r) => r.ok).length, was = S.goalN | 0; if (n <= was) { if (n < was) S.goalN = n; return; }
  S.goalN = n; const done = n >= rows.length, p = pc(); if (H.award) H.award(done ? 40 : 20, done ? 'the bar for ' + GOALN[S.goal] : 'a step toward ' + GOALN[S.goal]); if (H.stat) H.stat('goalStep');
  if (p.toast) p.toast(done ? '🎯 Castillo: "That\'s the bar for ' + GOALN[S.goal] + '. Go ask about the tryout."' : '🎯 Castillo: "One more row toward ' + GOALN[S.goal] + '. I saw."'); if (H.saveS) H.saveS(); }
export function goalRow(H) { const S = H.S, X = pc().UNITX; if (!S.goal || !X) return ''; const rows = X.bar(S.goal) || [], nx = rows.find((r) => !r.ok);
  return '<div class="pathNext"><i>🎯</i><span><small>Your goal: ' + E(GOALN[S.goal] || S.goal) + '</small><b>' + E(nx ? nx.label + ': ' + nx.v + ' of ' + nx.t : 'You meet the bar') + '</b><em>' + E(nx ? rows.filter((r) => r.ok).length + ' of ' + rows.length + ' rows met. Each one you cross pays.' : 'Talk to the unit\'s lead about the tryout.') + '</em></span></div>'; }
