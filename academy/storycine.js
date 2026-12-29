// The story scenes (owner's call, 2026-11-27): the main story gets illustrated scenes like the opening briefing. Each
// chapter opens on its district at night and its title (about half a minute), each part of a chapter opens on the
// place and the person you came to see (about fifteen seconds), and each chapter closes on the faces you met and how
// they feel about you now. Tiered by weight, played once each, skippable at any moment (Skip, Escape or Enter).
//
// Made from scratch: every place is painted here in code, once, with the art guide's one light (a desk lamp, a neon
// sign, a floodlight) and the people are the game's own sprites. Only the light, the camera and the words move, so a
// frame is one cached picture and a few sprites, and the city behind it is not drawn at all while a scene is up.
//
// Loop: the story (take the case, meet the people, the city remembers). Reads the chapters and the people you met
// (their standing with you is shown at the close); feeds the mood library (music) and the cutscene log, which the
// Field Journal uses to play a scene again.
import { sprite, fromLook } from './pixelfolk.js';
import { thingIn, insert } from './inserts.js';
import { G, HUSH, gEvent, beatHold } from './grammar.js'; // one scene grammar (rec 1)
import { paint, iconFor } from './icons.js';
import { pixelSign } from './pixelsign.js';


const W = 480, H = 270, NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const OPEN_MOOD = ['dawn', 'mystery', 'eerie', 'tension', 'resolve'], PART_MOOD = ['dawn', 'mystery', 'mystery', 'tension', 'resolve'], END_MOOD = ['hope', 'hope', 'aftermath', 'hope', 'triumph'];

export function installStoryCine(X) {
  // the real-place backdrops (backdrop.js) load after boot, off the start-up budget; until then a stage uses the painted sets
  let BDM = null; setTimeout(() => import('./backdrop.js').then((m) => { BDM = m; }).catch(() => {}), 1500); let XS = null; setTimeout(() => import('./arcsets.js').then((m) => { XS = m; }).catch(() => {}), 2500); /* the turning points' own sets, off the start-up budget */ const backdrop = (o) => (BDM ? BDM.backdrop(o) : null), backdropCache = () => (BDM ? BDM.backdropCache() : new Map());
  const S = X.S;
  const C = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const seeded = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 10000) / 10000; };
  const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // a soft glow is one stamp per color and radius, laid down at the glow's strength (it was a new radial gradient per glow per
  // frame); the stamp holds the same falloff at full strength, and the copy's alpha scales it exactly as the color stop did
  // pass 56: the pool of shade a title sits in is painted once at full strength and laid down at the moment's strength
  let TSH = null; const titleShade = (g, a) => { if (!(a > 0)) return; if (!TSH) { const [c, cg] = C(W, H), v = cg.createRadialGradient(240, 128, 20, 240, 128, 260); v.addColorStop(0, 'rgba(2,4,10,1)'); v.addColorStop(1, 'rgba(2,4,10,0)'); cg.fillStyle = v; cg.fillRect(0, 0, W, H); TSH = c; } const ga = g.globalAlpha; g.globalAlpha = ga * a; g.drawImage(TSH, 0, 0); g.globalAlpha = ga; };
  const GLW = new Map(); const glow = (g, x, y, r, col, a) => { if (!(r > 1) || !(a > 0)) return; const rq = Math.max(2, Math.round(r)), key = col + '|' + rq; let c = GLW.get(key); if (!c) { if (GLW.size > 120) GLW.clear(); c = document.createElement('canvas'); c.width = c.height = rq * 2; const cg = c.getContext('2d'), gr = cg.createRadialGradient(rq, rq, 1, rq, rq, rq); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); cg.fillStyle = gr; cg.fillRect(0, 0, rq * 2, rq * 2); GLW.set(key, c); }
    const ga = g.globalAlpha, sm = g.imageSmoothingEnabled; g.globalAlpha = ga * Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = ga; g.imageSmoothingEnabled = sm; };

  // ---------- the places: painted once each ----------
  // kind of place from the step's location; every kind has one light (x, y, radius, colour) and two marks on the floor
  const KIND = [[/Meridian Light|Lighthouse/, 'light'], [/Dispatch/, 'dispatch'], [/Records|Clerk|Evidence/, 'records'], [/Tower|Office/, 'office'], [/HQ|Substation/, 'office'], [/Auto|Garage|Truck Stop|Fuel|Gas/, 'garage'], [/Motel/, 'motel'], [/Bodega|Pawn|Shop|Jewel/, 'shop'], [/School/, 'school'],
    [/Marina|Dock|River/, 'marina'], [/Storage|Rail|Yard|Scrap|Salvage|Freight/, 'yard'], [/Fire Station/, 'firehouse'], [/Courthouse|Court of|Clerk/, 'court'], [/Court$|Lane|Row\b|Terrace|Street|Drive|Way\b|Apartments|Circle|Place\b/, 'street'], [/Jail/, 'jail'], [/Plaza|Justice/, 'plaza']];
  const kindOf = (at) => (KIND.find(([re]) => re.test(at || '')) || [0, 'plaza'])[1];
  const SETS = new Map();
  let BED = null, BEDWET = false; // the place of the scene about to play, for its sound bed (pass 3)
  function set(kind, at, tint, day) { BED = kind; BEDWET = false;
    const key = kind + '|' + at + (day ? '|d' : ''); if (SETS.has(key)) { const o0 = SETS.get(key); o0.kind = kind; return o0; }
    const [c, g] = C(W, H), r = seeded(at), L = { x: 240, y: 60, r: 220, col: '255,226,170', a: .3 }, fl = 214;
    const sky = (top, bot) => { const gr = g.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, day ? '#5b8fc4' : top); gr.addColorStop(1, day ? '#c6dbea' : bot); g.fillStyle = gr; g.fillRect(0, 0, W, fl); }; // the stage's sky follows the street's hour
    const sign = (txt, x, y, col, sz) => { g.font = '800 ' + (sz || 10) + 'px "Meridian",sans-serif'; g.fillStyle = col; g.fillText(txt, x, y); };
    const wall = (top) => { R(g, top || '#18223a', 0, 0, W, fl); R(g, '#0f1626', 0, fl, W, H - fl); R(g, '#0b111d', 0, fl, W, 2); for (let x = 0; x < W; x += 48) R(g, '#141d30', x, fl + 2, 1, H - fl); };
    if (kind === 'office' || kind === 'records' || kind === 'dispatch') {
      wall(kind === 'dispatch' ? '#0f1626' : '#18223a');
      if (kind === 'office') { // a desk lamp, blinds, the board
        for (let y = 40; y < 118; y += 6) R(g, '#22304d', 330, y, 104, 3); R(g, '#2c3b5c', 326, 36, 112, 4); // blinds
        R(g, '#2a3350', 40, 44, 120, 74); for (let i = 0; i < 9; i++) R(g, ['#e8edf5', '#f5b800', '#c9d3e3', '#93c5fd'][i % 4], 50 + (i % 5) * 21, 52 + Math.floor(i / 5) * 30, 14, 18); // the case board
        R(g, '#3a2a1e', 190, 168, 140, 10); R(g, '#2a1e15', 196, 178, 8, 36); R(g, '#2a1e15', 316, 178, 8, 36); // desk
        R(g, '#1f2937', 214, 150, 30, 18); R(g, '#7dd3fc', 217, 153, 24, 11); // monitor
        R(g, '#facc15', 292, 146, 14, 6); R(g, '#475569', 298, 152, 2, 16); L.x = 299; L.y = 150; L.r = 200; L.col = '255,214,140'; L.a = .42;
        sign('PMPD', 60, 140, '#f5b800', 9);
      }
      if (kind === 'records') { for (let s = 0; s < 3; s++) { R(g, '#2a2f45', 20 + s * 150, 30, 130, 170); for (let y = 40; y < 196; y += 26) { R(g, '#0f1626', 24 + s * 150, y + 20, 122, 4); for (let b = 0; b < 7; b++) R(g, r() < .5 ? '#a8865c' : '#c9a46e', 28 + s * 150 + b * 17, y + 4, 14, 16); } }
        R(g, '#374151', 238, 0, 4, 34); R(g, '#fde68a', 232, 34, 16, 8); L.x = 240; L.y = 40; L.r = 230; L.col = '255,236,180'; L.a = .38; }
      if (kind === 'dispatch') { for (let i = 0; i < 6; i++) { const x = 26 + i * 76; R(g, '#0b1220', x, 52, 64, 40); R(g, i % 2 ? '#065f46' : '#1e3a8a', x + 3, 55, 58, 34); for (let k = 0; k < 4; k++) R(g, i % 2 ? '#34d399' : '#93c5fd', x + 7, 60 + k * 7, 20 + ((i * 7 + k * 13) % 30), 2); }
        R(g, '#1f2937', 0, 150, W, 24); for (let i = 0; i < 4; i++) R(g, '#111827', 40 + i * 110, 120, 70, 30); L.x = 240; L.y = 72; L.r = 260; L.col = '125,211,252'; L.a = .3; sign('DISPATCH', 196, 30, '#93c5fd', 11); }
    } else if (kind === 'garage') { wall('#1c1f26');
      R(g, '#0a0f1a', 30, 40, 200, 150); for (let y = 40; y < 104; y += 8) R(g, '#3f4655', 30, y, 200, 6); // the door, half up, night outside
      R(g, '#4b5563', 280, 60, 6, 154); R(g, '#4b5563', 420, 60, 6, 154); R(g, '#6b7280', 276, 130, 154, 6); // the lift
      R(g, '#7f1d1d', 296, 104, 118, 26); R(g, '#991b1b', 314, 92, 72, 14); R(g, '#111827', 304, 128, 18, 10); R(g, '#111827', 390, 128, 18, 10); // a car up on it
      R(g, '#374151', 249, 0, 2, 30); R(g, '#fef3c7', 240, 30, 20, 6); L.x = 250; L.y = 36; L.r = 230; L.col = '255,240,200'; L.a = .4; sign("EARL'S", 52, 30, '#f59e0b', 12);
    } else if (kind === 'street') { sky('#070b18', '#16203a'); // a residential row at night: porches, one porch light on, a palm, a chain-link gate
      for (let i = 0; i < 4; i++) { const x = -20 + i * 130, h = 92 + (i % 2) * 14; poly(g, '#1a1f2e', [[x, fl - h], [x + 60, fl - h - 34], [x + 120, fl - h]]); R(g, ['#232a3d', '#29243a', '#1f2a36', '#2a2631'][i], x, fl - h, 120, h);
        R(g, '#3b3226', x + 14, fl - 30, 92, 4); for (let k = 0; k < 6; k++) R(g, '#4b3f2f', x + 16 + k * 17, fl - 26, 3, 26); // the porch rail
        R(g, '#121722', x + 48, fl - 58, 24, 58); R(g, i === 1 ? '#f5d08a' : '#0f1420', x + 18, fl - h + 18, 22, 18); R(g, '#0f1420', x + 80, fl - h + 18, 22, 18); }
      R(g, '#111', 112, fl - 74, 4, 6); L.x = 170; L.y = fl - 64; L.r = 170; L.col = '255,214,150'; L.a = .34; // the porch light on the second house
      R(g, '#2b2218', 430, 70, 6, fl - 70); for (let k = 0; k < 6; k++) { g.save(); g.translate(433, 72); g.rotate(-1.4 + k * .55); R(g, '#16301f', 0, -3, 40, 6); g.restore(); } // a palm
      R(g, '#0d121c', 0, fl, W, H - fl); for (let x = 0; x < W; x += 6) R(g, '#3a4150', x, fl - 12, 1, 12); R(g, '#3a4150', 0, fl - 12, W, 1);
    } else if (kind === 'firehouse') { wall('#2a1414'); // the apparatus bay: a red door rolled up, the truck's grille, a work light
      R(g, '#7f1d1d', 60, 30, 360, 150); for (let y = 34; y < 70; y += 8) R(g, '#991b1b', 60, y, 360, 4); R(g, '#1a0f0f', 80, 70, 320, 110); R(g, '#b91c1c', 120, 100, 240, 80); R(g, '#e5e7eb', 150, 112, 180, 30);
      for (let k = 0; k < 9; k++) R(g, '#9ca3af', 156 + k * 20, 116, 8, 22); R(g, '#fbbf24', 132, 150, 22, 12); R(g, '#fbbf24', 326, 150, 22, 12); sign('STATION 3', 196, 24, '#fde68a', 12); L.x = 240; L.y = 40; L.r = 230; L.col = '255,230,190'; L.a = .3;
    } else if (kind === 'motel') { sky('#070b18', '#121a2e');
      R(g, '#1f2533', 0, 70, W, 144); R(g, '#2a3142', 0, 132, W, 4); for (let i = 0; i < 8; i++) { R(g, '#3b2f2a', 20 + i * 58, 84, 24, 46); R(g, '#3b2f2a', 20 + i * 58, 150, 24, 60); sign(String(101 + i), 24 + i * 58, 146, '#9ca3af', 7); sign(String(201 + i), 24 + i * 58, 80, '#9ca3af', 7); }
      for (let x = 0; x < W; x += 8) R(g, '#4b5563', x, 120, 2, 12); R(g, '#4b5563', 0, 118, W, 2); // the railing
      R(g, '#1f2937', 380, 10, 80, 26); sign('VACANCY', 386, 29, '#f43f5e', 11); L.x = 420; L.y = 24; L.r = 260; L.col = '244,63,94'; L.a = .32; R(g, '#0b0f17', 0, fl, W, H - fl);
    } else if (kind === 'shop') { wall('#1d1a24');
      for (let s = 0; s < 3; s++) { R(g, '#2b2433', 20 + s * 64, 40, 56, 150); for (let y = 50; y < 186; y += 22) { R(g, '#1a1520', 20 + s * 64, y + 16, 56, 3); for (let b = 0; b < 5; b++) R(g, ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#eab308', '#a855f7'][Math.floor(r() * 6)], 24 + s * 64 + b * 10, y + 4, 8, 12); } }
      R(g, '#0a1020', 250, 36, 200, 100); R(g, '#3b2f2a', 236, 150, 230, 64); R(g, '#4a3a32', 232, 146, 238, 6); // window, counter
      sign(/Pawn/.test(at) ? 'PAWN' : 'OPEN', 318, 82, '#22d3ee', 18); L.x = 350; L.y = 76; L.r = 240; L.col = '34,211,238'; L.a = .3;
    } else if (kind === 'school') { wall('#1e2a3a');
      for (let i = 0; i < 14; i++) { R(g, i % 2 ? '#1d4ed8' : '#1e40af', 10 + i * 24, 60, 22, 120); R(g, '#93c5fd', 14 + i * 24, 70, 14, 2); R(g, '#93c5fd', 14 + i * 24, 74, 14, 2); }
      R(g, '#dbeafe', 370, 40, 90, 120); R(g, '#1e2a3a', 413, 40, 4, 120); L.x = 414; L.y = 100; L.r = 300; L.col = '219,234,254'; L.a = .34; sign('GO OWLS', 120, 40, '#facc15', 12);
    } else if (kind === 'light') { sky('#040814', '#10203a'); // the Port Meridian Light: the tower on the point, the beam over the water, the jetty underfoot
      if (!day) for (let i = 0; i < 50; i++) R(g, 'rgba(255,255,255,' + (.15 + r() * .45) + ')', Math.floor(r() * W), Math.floor(r() * 120), 1, 1);
      R(g, day ? '#2f6f96' : '#071630', 0, 150, W, fl - 150); for (let i = 0; i < 46; i++) R(g, day ? 'rgba(255,255,255,.22)' : 'rgba(147,197,253,.16)', Math.floor(r() * W), 154 + Math.floor(r() * 56), 6 + Math.floor(r() * 20), 1); // the river
      if (!day) { g.save(); g.globalCompositeOperation = 'lighter'; const bm = g.createLinearGradient(240, 52, 480, 24); bm.addColorStop(0, 'rgba(255,238,180,.42)'); bm.addColorStop(1, 'rgba(255,238,180,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(240, 50); g.lineTo(480, 8); g.lineTo(480, 76); g.closePath(); g.fill(); g.restore(); } // the beam, out over the water
      g.fillStyle = '#1b2533'; g.beginPath(); g.moveTo(162, 160); g.lineTo(322, 160); g.lineTo(308, 150); g.lineTo(178, 148); g.closePath(); g.fill(); // the rocks of the point
      const tw = (y) => 11 + (y - 70) * .07, col = day ? '#efebe2' : '#c9c5bd'; for (let y = 70; y < 152; y += 2) { const w = tw(y); R(g, col, Math.round(240 - w), y, Math.round(w * 2), 2); R(g, day ? '#cdc8bd' : '#a19d96', Math.round(240 + w * .3), y, Math.round(w * .7), 2); }
      [[92, 101], [122, 131]].forEach(([a, b]) => { for (let y = a; y < b; y += 2) { const w = tw(y); R(g, '#b42318', Math.round(240 - w), y, Math.round(w * 2), 2); } });
      R(g, '#1f2633', 224, 66, 32, 4); for (let x = 226; x < 256; x += 5) R(g, '#2b3442', x, 58, 1, 8); R(g, '#1f2633', 226, 57, 28, 2); // the gallery
      R(g, day ? '#a9c1d3' : '#ffe9a8', 231, 42, 18, 15); for (let x = 231; x <= 249; x += 6) R(g, '#0c1428', x, 42, 2, 15); g.fillStyle = '#9f2f22'; g.beginPath(); g.moveTo(228, 42); g.quadraticCurveTo(240, 28, 252, 42); g.closePath(); g.fill(); // lantern and cap
      R(g, '#3a2a1e', 210, 196, 270, 18); for (let x = 210; x < W; x += 14) R(g, '#2a1e15', x, 196, 1, 18); R(g, '#2a1e15', 300, 150, 6, 46); R(g, '#2a1e15', 420, 150, 6, 46); // the jetty
      R(g, '#1e2a3a', 0, 196, 210, 18); for (let i = 0; i < 12; i++) R(g, '#2a3a4e', Math.floor(r() * 200), 198 + Math.floor(r() * 12), 8 + Math.floor(r() * 10), 3); // the path stones
      R(g, day ? '#4a4038' : '#1c1a1c', 0, fl, W, H - fl); R(g, day ? '#5a4c40' : '#262226', 0, fl, W, 2); for (let x = 0; x < W; x += 30) R(g, day ? '#3e352e' : '#151316', x, fl + 2, 1, H - fl); for (let i = 0; i < 16; i++) R(g, day ? '#5e5247' : '#2a2629', Math.floor(r() * W), fl + 6 + Math.floor(r() * 46), 6 + Math.floor(r() * 12), 2); // the landing underfoot (was see-through)
      L.x = 240; L.y = 50; L.r = 220; L.col = '255,232,160'; L.a = .14; if (!day) { glow(g, 240, 50, 64, '255,232,160', .55); L.x = 70; L.y = 20; L.r = 320; L.col = '170,190,235'; L.a = .16; } /* night: the lantern is a practical, the moon the key */
    } else if (kind === 'marina') { sky('#050a16', '#0c1830');
      R(g, '#061024', 0, 150, W, H - 150); for (let i = 0; i < 40; i++) R(g, 'rgba(147,197,253,.18)', Math.floor(r() * W), 156 + Math.floor(r() * 100), 6 + Math.floor(r() * 18), 1);
      for (let i = 0; i < 3; i++) { const x = 40 + i * 140; g.fillStyle = '#0b1324'; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 90, 150); g.lineTo(x + 76, 166); g.lineTo(x + 10, 166); g.closePath(); g.fill(); R(g, '#0b1324', x + 40, 70, 3, 80); }
      R(g, '#3a2a1e', 120, 196, 360, 18); for (let x = 120; x < W; x += 14) R(g, '#2a1e15', x, 196, 1, 18); R(g, '#374151', 330, 90, 4, 106); R(g, '#fde68a', 324, 84, 16, 8);
      L.x = 332; L.y = 88; L.r = 220; L.col = '253,230,138'; L.a = .36;
    } else if (kind === 'yard') { sky('#060a14', '#111827');
      if (/Rail/.test(at)) for (let i = 0; i < 4; i++) { R(g, ['#7c2d12', '#1e3a8a', '#365314', '#57534e'][i], 10 + i * 120, 110, 110, 70); R(g, '#0b0f17', 10 + i * 120, 180, 110, 6); }
      else for (let i = 0; i < 6; i++) { R(g, '#374151', 14 + i * 78, 96, 70, 90); for (let y = 100; y < 184; y += 6) R(g, '#4b5563', 18 + i * 78, y, 62, 3); sign(String(10 + i), 40 + i * 78, 94, '#facc15', 8); }
      for (let x = 0; x < W; x += 10) R(g, 'rgba(156,163,175,.35)', x, 150, 1, 64); R(g, 'rgba(156,163,175,.5)', 0, 150, W, 1); // chain link
      R(g, '#374151', 60, 20, 4, 194); R(g, '#f8fafc', 52, 16, 22, 8); L.x = 62; L.y = 22; L.r = 300; L.col = '226,232,240'; L.a = .36; R(g, '#0b0f17', 0, fl, W, H - fl);
    } else if (kind === 'court' || kind === 'plaza') {
      sky(kind === 'court' ? '#1e1b4b' : '#070b18', kind === 'court' ? '#f59e0b' : '#1a2238');
      if (kind === 'court') { R(g, '#2a2f45', 90, 40, 300, 30); g.fillStyle = '#2a2f45'; g.beginPath(); g.moveTo(80, 40); g.lineTo(240, 6); g.lineTo(400, 40); g.closePath(); g.fill(); for (let i = 0; i < 7; i++) R(g, '#3b4260', 104 + i * 42, 70, 16, 110); for (let s = 0; s < 4; s++) R(g, '#2a2f45', 70 - s * 12, 180 + s * 9, 340 + s * 24, 9); L.x = 240; L.y = 200; L.r = 320; L.col = '253,186,116'; L.a = .3; sign('JUSTICE', 202, 60, '#cbd5e1', 11); }
      else { for (let i = 0; i < 16; i++) { const h = 40 + Math.floor(r() * 110), w = 20 + Math.floor(r() * 26), x = i * 32 - 10; R(g, '#0d1426', x, fl - h - 30, w, h + 30); for (let k = 0; k < 10; k++) if (r() < .4) R(g, '#fde68a', x + 3 + Math.floor(r() * (w - 6)), fl - h - 24 + Math.floor(r() * h), 2, 2); }
        R(g, '#1f2937', 200, 168, 80, 16); R(g, '#273449', 216, 150, 48, 18); R(g, '#93c5fd', 236, 130, 8, 20); R(g, '#374151', 120, 80, 4, 134); R(g, '#fde68a', 114, 74, 16, 8); L.x = 122; L.y = 78; L.r = 240; L.col = '253,230,138'; L.a = .38; }
      R(g, '#111827', 0, fl, W, H - fl);
    } else if (kind === 'home') { wall('#16131f'); // the cadet's apartment at night: the city in the window, the bed, the nightstand lamp and the flashlight
      R(g, '#070b18', 40, 34, 170, 110); for (let i = 0; i < 26; i++) { const x = 44 + Math.floor(r() * 160), h = 20 + Math.floor(r() * 60); R(g, '#0d1426', x, 144 - h, 10 + Math.floor(r() * 10), h); if (r() < .7) R(g, '#facc15', x + 2, 144 - h + 6, 2, 2); }
      for (let y = 34; y < 144; y += 7) R(g, 'rgba(34,40,62,.55)', 40, y, 170, 3); R(g, '#2a2440', 36, 30, 178, 4); R(g, '#2a2440', 36, 144, 178, 4); // blinds and sill
      R(g, '#2b2236', 250, 150, 230, 64); R(g, '#e8e2d4', 250, 140, 230, 14); R(g, '#3a3150', 250, 136, 60, 10); // the bed, a pillow
      R(g, '#3a2a1e', 196, 158, 46, 56); R(g, '#2a1e15', 196, 158, 46, 4); // nightstand
      R(g, '#9ca3af', 210, 150, 22, 6); R(g, '#d1d5db', 228, 151, 6, 4); R(g, '#6b7280', 212, 151, 2, 4); // the flashlight
      R(g, '#facc15', 202, 120, 18, 12); R(g, '#475569', 210, 132, 2, 26); L.x = 211; L.y = 126; L.r = 210; L.col = '255,210,140'; L.a = .44; // the one light: a bedside lamp
      R(g, '#2a1e15', 330, 60, 60, 48); R(g, '#e5e7eb', 334, 64, 52, 40); sign('ACADEMY', 336, 80, '#1e3a8a', 7); sign('CLASS 26-10', 336, 92, '#1e3a8a', 6); // the class photo on the wall
    } else if (kind === 'apt') { wall('#1d2233'); // an apartment hallway: numbered doors, a carpet runner, one fluorescent tube
      for (let i = 0; i < 4; i++) { const x = 30 + i * 118; R(g, '#2b2438', x, 70, 62, 144); R(g, '#231d2e', x + 4, 74, 54, 140); R(g, '#c9a46e', x + 46, 142, 6, 6); sign(String(204 + i), x + 18, 94, '#c9d3e3', 9); R(g, '#3a3150', x - 2, 66, 66, 4); }
      R(g, '#3b1f2a', 0, fl, W, H - fl); for (let x = 0; x < W; x += 24) R(g, '#4a2834', x, fl + 20, 12, 3); R(g, '#e5f2ff', 170, 10, 140, 6); L.x = 240; L.y = 14; L.r = 260; L.col = '226,240,255'; L.a = .34;
    } else if (kind === 'stop') { sky('#070b18', '#1a2238'); // a traffic stop on the roadside: the car ahead, your cruiser behind it, its spotlight on the driver's door
      R(g, '#1a1d24', 0, 150, W, H - 150); for (let x = 0; x < W; x += 40) R(g, '#facc15', x, 206, 22, 3); R(g, '#2a2f3a', 0, 148, W, 4);
      for (let i = 0; i < 9; i++) { const h = 30 + Math.floor(r() * 50); R(g, '#0f1424', i * 56, 148 - h, 44, h); }
      R(g, '#4b5563', 250, 150, 150, 34); R(g, '#374151', 274, 132, 92, 22); R(g, '#93c5fd', 282, 136, 34, 14); R(g, '#111827', 262, 178, 22, 12); R(g, '#111827', 366, 178, 22, 12); R(g, '#ef4444', 394, 158, 6, 8); // the stopped car
      R(g, '#e5e7eb', 40, 156, 150, 32); R(g, '#1e3a8a', 40, 168, 150, 8); R(g, '#d1d5db', 62, 140, 96, 18); R(g, '#111827', 52, 182, 22, 12); R(g, '#111827', 158, 182, 22, 12); R(g, '#ef4444', 80, 134, 18, 6); R(g, '#3b82f6', 102, 134, 18, 6); // your cruiser
      L.x = 250; L.y = 150; L.r = 200; L.col = '255,244,214'; L.a = .4; sign('PMPD', 98, 176, '#1e3a8a', 7);
    } else if (kind === 'park') { sky('#070b18', '#14213a'); // a park walk: trees, a bench, one lamp
      for (let i = 0; i < 6; i++) { const x = i * 90 - 10 + Math.floor(r() * 20); R(g, '#2b2218', x + 20, 110, 8, fl - 110); g.fillStyle = day ? '#2f5d3a' : '#12261b'; g.beginPath(); g.arc(x + 24, 96, 34 + Math.floor(r() * 10), 0, 7); g.fill(); }
      R(g, day ? '#5a7a4a' : '#16241a', 0, fl, W, H - fl); R(g, '#8a8172', 140, fl + 6, 200, 18); R(g, '#3a2a1e', 300, 176, 70, 6); R(g, '#3a2a1e', 304, 182, 4, 14); R(g, '#3a2a1e', 362, 182, 4, 14); R(g, '#3a2a1e', 300, 164, 70, 4);
      R(g, '#374151', 110, 60, 4, 154); R(g, '#fde68a', 102, 54, 20, 8); L.x = 112; L.y = 60; L.r = 230; L.col = '253,230,138'; L.a = .36;
    } else if (kind === 'range') { wall('#1b2230'); // the indoor range: baffles overhead, lane dividers, numbered lanes, silhouette targets downrange, the range light, the yellow line
      for (let y = 0; y < 36; y += 9) { R(g, '#121826', 0, y, W, 5); R(g, '#263048', 0, y + 5, W, 1); } /* the ceiling baffles */
      R(g, '#141a28', 0, 150, W, 64); for (let x = 0; x < W; x += 16) R(g, '#10151f', x, 150, 1, 64); /* the backstop, downrange */
      for (let i = 0; i < 7; i++) { const x = 20 + i * 66, cx = x + 36; R(g, '#2a3242', x, 40, 6, 174); R(g, '#3a4458', x, 40, 2, 174); /* the divider, lit on its left */
        R(g, '#4b5563', cx - 1, 44, 2, 30); R(g, '#e8edf5', cx - 13, 74, 26, 40); g.strokeStyle = 'rgba(12,16,28,.6)'; g.lineWidth = 1; g.strokeRect(cx - 12.5, 74.5, 25, 39);
        g.fillStyle = '#1e3a5f'; g.beginPath(); g.arc(cx, 84, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 10, 112); g.lineTo(cx - 9, 96); g.quadraticCurveTo(cx, 89, cx + 9, 96); g.lineTo(cx + 10, 112); g.closePath(); g.fill(); /* a silhouette target */
        g.strokeStyle = 'rgba(232,237,245,.7)'; g.beginPath(); g.ellipse(cx, 101, 4, 5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, 101, 7, 8, 0, 0, 7); g.stroke(); if (r() < .6) { R(g, '#0b0f17', cx - 1 + Math.floor(r() * 4), 99 + Math.floor(r() * 4), 2, 2); R(g, '#0b0f17', cx - 3 + Math.floor(r() * 5), 97 + Math.floor(r() * 6), 2, 2); } /* rings and a few holes */
        const ln = pixelSign(String(i + 1), !day, false); g.drawImage(ln, cx - ln.lw / 2, 124, ln.lw, ln.lh); }
      R(g, '#0f141f', 0, 170, W, 44); R(g, '#3a4458', 0, 170, W, 3); for (let i = 0; i < 7; i++) { const x = 20 + i * 66; R(g, '#2a3242', x + 10, 176, 52, 6); R(g, '#1f2937', x + 14, 182, 4, 32); R(g, '#1f2937', x + 54, 182, 4, 32); } /* the shooting benches */
      R(g, '#12161f', 0, fl, W, H - fl); R(g, '#facc15', 0, fl + 18, W, 4); R(g, '#e5e7eb', 120, 12, 240, 5); /* the line and one bank of lights */
      { const es = pixelSign('EYES AND EARS', !day, true); g.drawImage(es, Math.round(240 - es.lw), 18, es.lw * 2, es.lh * 2); } R(g, '#111827', 446, 16, 16, 26); R(g, '#22c55e', 449, 19, 10, 9); R(g, '#3f1d1d', 449, 30, 10, 9); glow(g, 454, 23, 18, '34,197,94', .5); /* the range light: green, the line is hot only when it's red */
      L.x = 240; L.y = 18; L.r = 280; L.col = '240,246,255'; L.a = .34;
    } else if (kind === 'briefing') { wall('#18223a'); // Briefing Room B: the screen, the badge on it, the lectern, the projector's beam
      R(g, '#e8edf5', 150, 22, 180, 100); g.fillStyle = '#f5b800'; g.beginPath(); g.moveTo(240, 34); g.lineTo(266, 44); g.lineTo(266, 70); g.quadraticCurveTo(264, 96, 240, 110); g.quadraticCurveTo(216, 96, 214, 70); g.lineTo(214, 44); g.closePath(); g.fill();
      R(g, '#3a2a1e', 360, 104, 42, 50); R(g, '#4a3626', 356, 100, 50, 8); R(g, '#2a3350', 48, 30, 70, 46); sign('ROOM B', 58, 58, '#f5b800', 9); L.x = 240; L.y = 70; L.r = 230; L.col = '255,244,214'; L.a = .32;
    } else if (kind === 'jail') { wall('#1a1f2b');
      for (let i = 0; i < 3; i++) { R(g, '#0b0f17', 20 + i * 150, 50, 120, 150); for (let x = 24; x < 140; x += 10) R(g, '#6b7280', x + i * 150, 50, 3, 150); R(g, '#6b7280', 20 + i * 150, 50, 120, 4); R(g, '#6b7280', 20 + i * 150, 120, 120, 3); }
      R(g, '#e5e7eb', 200, 8, 80, 6); L.x = 240; L.y = 14; L.r = 300; L.col = '226,252,240'; L.a = .3;
    }
    if (XS && XS.PAINT[kind] && (kind !== 'office' || XS.sceneFor({ at }) === 'office')) XS.PAINT[kind](g, { R, poly, glow, sign: pixelSign, r, L, fl, day, sky, C, W, H, at }); /* the turning points' own sets (arcsets.js); the State Attorney's desk only in her office, not every HQ or office stage (Journey23) */
    if (tint) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tint; g.globalAlpha = .18; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // the one light, laid on once; its flicker is a second stamp of the same picture
    const [lc, lg] = C(W, H); glow(lg, L.x, L.y, L.r, L.col, L.a);
    g.fillStyle = day ? 'rgba(2,4,10,.1)' : 'rgba(2,4,10,.38)'; g.fillRect(0, 0, W, H); g.drawImage(lc, 0, 0); if (!day) g.drawImage(lc, 0, 0);
    // the close-up background: the same place, pushed in, dimmed and softened
    const [bc, bg] = C(W, H); try { bg.filter = 'blur(3px)'; } catch (e) {} bg.drawImage(c, L.x * .4, L.y * .2, W * .6, H * .6, 0, 0, W, H); bg.filter = 'none'; bg.fillStyle = 'rgba(4,6,12,.55)'; bg.fillRect(0, 0, W, H); glow(bg, L.x > 240 ? W - 40 : 40, 30, 330, L.col, .22);
    const o = { c, bg: bc, light: lc, L, fl, kind }; SETS.set(key, o); if (SETS.size > 24) SETS.delete(SETS.keys().next().value); return o;
  }
  // the district at night for a chapter's opening: a skyline in its colour, lit windows, one searchlight
  const SKY = new Map();
  function skyline(D, day) { const sk = D.id + (day ? 'd' : 'n'); if (SKY.has(sk)) return SKY.get(sk); const [c, g] = C(W + 120, H), r = seeded('sky' + D.id), col = D.color || '#f5b800';
    const gr = g.createLinearGradient(0, 0, 0, H); if (day) { gr.addColorStop(0, '#5b8fd6'); gr.addColorStop(.62, '#a9c6ea'); gr.addColorStop(1, '#e7d7b8'); } else { gr.addColorStop(0, '#03060d'); gr.addColorStop(.62, '#0b1222'); gr.addColorStop(1, '#141c30'); } g.fillStyle = gr; g.fillRect(0, 0, W + 120, H);
    g.globalAlpha = .22; glow(g, (W + 120) / 2, 236, 340, hexRgb(col), 1); g.globalAlpha = 1;
    if (!day) for (let i = 0; i < 60; i++) R(g, 'rgba(255,255,255,' + (.2 + r() * .5) + ')', Math.floor(r() * (W + 120)), Math.floor(r() * 110), 1, 1);
    const wins = []; for (let x = -10; x < W + 120;) { const w = 18 + Math.floor(r() * 34), h = 50 + Math.floor(r() * (D.theme === 'downtown' ? 150 : 90)); R(g, day ? '#3a4a66' : '#070c18', x, 236 - h, w, h + 40); if (r() < .3) R(g, day ? '#3a4a66' : '#070c18', x + w / 2 - 1, 236 - h - 14, 2, 14);
      for (let yy = 236 - h + 6; yy < 230; yy += 7) for (let xx = x + 3; xx < x + w - 4; xx += 6) if (r() < .32) { R(g, day ? (r() < .5 ? '#8fb3e0' : '#2c3a54') : r() < .85 ? '#fcd58a' : hexOf(col), xx, yy, 2, 3); wins.push([xx, yy]); } x += w + 2 + Math.floor(r() * 6); }
    R(g, day ? '#2a3448' : '#05080f', 0, 236, W + 120, 34); const o = { c, wins, day }; SKY.set(sk, o); return o; }
  const hexRgb = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
  const hexOf = (h) => h;

  // ---------- the people ----------
  const SPR = new Map();
  const KIDS = new Map(), kidOf = (id) => { if (!id) return false; if (KIDS.has(id)) return KIDS.get(id); let k = false; try { const l = X.look(id); k = !!(l && l.kid); } catch (e) {} if (KIDS.size > 60) KIDS.clear(); KIDS.set(id, k); return k; };
  // the sprite cache is keyed by the look too: 'caller' and the other stand-in speakers are a different person every call
  // pz: a gesture ([right arm, left arm] poses from pixelfolk: raise, hold, hip, cross, up); ph: a walking step
  const body = (id, d, pz, ph, fz, ex) => { let lk = null; try { lk = X.look(id); } catch (e) {} const k = id + '|' + d + '|' + (pz ? pz.join(',') : '') + '|' + (ph == null ? '' : ph) + '|' + (fz || '') + '|' + (ex || '') + '|' + (lk ? JSON.stringify(lk.folk || lk).length + ':' + (lk.shirt || (lk.kit && lk.kit.shirt) || '') + (lk.ph || '') + (lk.skin || '') : ''); if (SPR.has(k)) return SPR.get(k);
    let s = null; try { if (lk && !lk.cat) { let D = lk.folk || fromLook(lk); if (pz) D = Object.assign({}, D, { pose: pz[0] || undefined, poseL: pz[1] || undefined }, pz[0] === 'ear' || pz[1] === 'ear' ? { prop: 'phone' } : null, pz[2] ? { prop: pz[2] } : null); /* pz[2]: a prop in the hand (favors.js acts, castsoft.js) */ if (fz) D = Object.assign({}, D, fz === 'b' ? { eyes: 'closed' } : { talk: 1 }); if (ex) D = Object.assign({}, D, ex === 'smile' ? { smile: 1 } : { expr: ex }); /* how they feel shows on the face (closing statements) */ s = sprite(D, d, ph || 0, ph != null); } } catch (e) {} SPR.set(k, s); if (SPR.size > 260) SPR.delete(SPR.keys().next().value); return s; };
  // ---------- acting (owner's call, 2026-11-28: "they have bodies, they can use their hands, they can walk") ----------
  // a person in a scene: their resting pose, the gestures they talk with, their walk and their back (for an
  // over-the-shoulder shot), each made once when the scene is built and never per frame
  const GP = { ask: ['raise', null], point: ['raise', null], open: ['hold', 'hold'], hips: ['hip', 'hip'], arms: ['cross', 'cross'], wave: ['up', null], hands: ['up', 'up'], argue: ['raise', 'raise'], phone: ['mic', null] };
  const gestOf = (l) => (/\?["\u201d]?\s*$/.test(l) ? 'ask' : /\b(there|that one|over there|look at|right here|this one|see that|that door|that car)\b/i.test(l) ? 'point' : /!|\b(never|enough|told you|unbelievable|ridiculous|seriously|again)\b/i.test(l) ? 'hips'
    : /\b(sorry|gone|lost|alone|miss (him|her)|passed|funeral|scared|afraid)\b/i.test(l) ? 'arms' : /^(hi|hey|hello|morning|evening|oh,? it's you)\b/i.test(l) ? 'wave' : 'open');
  const cast = (id, d, ex) => (id ? { id, d, ex, me: /^@you/.test(id), rest: body(id, d, null, null, null, ex), g: {}, w: null, back: {}, f: {}, bph: ([...id].reduce((h, c) => h + c.charCodeAt(0), 0) % 37) / 10 } : null);
  // a face that lives (cinematic pass 7): a blink every few seconds (each person on their own rhythm) and the mouth
  // opening on the syllables while the words come; each variant drawn once per person and pose, then reused
  const faceOf = (a, pk, fz) => { if (!fz) return pk === 'rest' ? a.rest : poseOf(a, pk); const k = pk + fz; if (a.f[k] !== undefined) return a.f[k]; return (a.f[k] = body(a.id, a.d, pk === 'rest' ? null : GP[pk], null, fz, a.ex) || (pk === 'rest' ? a.rest : poseOf(a, pk))); };
  // where the other person stands (rec 181): a stranger keeps their distance, a friend stands close (hearts from the
  // regulars' trust), and an argument closes the gap
  const gapX = (id, hot) => Math.round(318 - Math.max(0, Math.min(6, (S.npc || {})[id] || 0)) * 9 - (hot ? 34 : 0));
  const poseOf = (a, k) => (a.g[k] !== undefined ? a.g[k] : (a.g[k] = body(a.id, a.d, GP[k], null, null, a.ex)));
  const walkOf = (a, n) => { if (!a.w) a.w = [0, 1, 2, 3].map((k) => body(a.id, 2, null, k * Math.PI / 2 + .01)); return a.w[n % 4] || a.rest; };
  // the listener seen from behind, dark and soft: the near shoulder in an over-the-shoulder shot
  const backOf = (a, d) => { if (!a) return null; if (a.back[d] !== undefined) return a.back[d]; const s = body(a.id, d); if (!s) return (a.back[d] = null); const c = document.createElement('canvas'); c.width = s.width + 8; c.height = s.height + 8; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    try { g.filter = 'blur(1px)'; } catch (e) {} g.drawImage(s, 4, 4); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(5,8,15,.6)'; g.fillRect(0, 0, c.width, c.height); return (a.back[d] = c); };
  // this instant of a line: a gesture on the beats of what they say, back to rest in the pauses and once it's said;
  // a small lift while the words come, breathing when they don't
  function acting(a, line, t, capAt, force, hold) { if (!a) return [null, 0]; const typed = (t - (capAt == null ? .3 : capAt)) * 38, talking = typed > 0 && typed < (line || '').length + 6, k = force || gestOf(line || '');
    const k1 = a.me && k !== 'ask' && k !== 'wave' ? 'open' : k; /* the cadet talks with open hands, never hands on hips or arms crossed at someone (rec 183) */
    const on = hold ? k1 !== 'rest' : talking && (k1 === 'arms' || k1 === 'hips' ? true : k1 === 'wave' ? typed < 24 : Math.floor(typed / 24) % 2 === 0), pk = on && poseOf(a, k1) ? k1 : 'rest';
    const blink = !still() && ((t + (a.bph || 0)) % 3.6) < .13, open = talking && !blink && typed < (line || '').length && Math.floor(t * 7.5) % 2 === 0 && !/[ ,.?!]/.test((line || '')[Math.floor(typed)] || ' ');
    return [faceOf(a, pk, blink ? 'b' : open ? 't' : null), talking ? Math.abs(Math.sin(t * 9.5)) * .5 : Math.sin(t * 1.8) * .2]; }
  // a person standing on the set, lit from the set's light, with a contact shadow
  function stand(g, s, x, y, sc, L, bob, sway) { if (!s) return; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y + 1, 15 * sc / 1.6, 4 * sc / 1.6, 0, 0, 7); g.fill(); g.drawImage(s, x + (sway || 0) - 24 * sc, y - 61 * sc - (bob || 0), 48 * sc, 64 * sc); }
  // o: { bob (in sprite pixels), ots (the listener's dark back, near the lens) }
  const still = () => S.cfg && S.cfg.motion === false; // reduced motion: cuts instead of push-ins and zooms (rec 201)
  function closeUp(g, st, s, t, push, side, o) { g.drawImage(st.bg, 0, 0); if (!s) return; const sc = 6.6 + (still() ? 0 : push) * t, em = (o && o.em) || '', jx = em === 'anger' && !still() ? Math.sin(t * 38) * 1.4 * Math.max(0, 1 - t / 1.2) : 0, sy = em === 'grief' ? Math.min(1, t / 1.5) * .9 : em === 'joy' && !still() ? -Math.abs(Math.sin(t * 7)) * .5 * Math.max(0, 1 - t / 1.4) : 0, x = (side < 0 ? 170 : 310) + jx * sc; { const aw = o && o.away && t > o.away[0] && t < o.away[1]; if (aw) { g.save(); g.translate(2 * x, 0); g.scale(-1, 1); } g.drawImage(s, x - 24 * sc, 46 - 9 * sc - ((o && o.bob) || 0) * sc + sy * sc, 48 * sc, 64 * sc); if (aw) g.restore(); } /* looks away on an evasive line (rec 180) */
    if (o && o.ots) { const k = 9.4, ox = side < 0 ? 446 : 34; g.drawImage(o.ots, ox - (o.ots.width / 2) * k, 70 - 6 * k, o.ots.width * k, o.ots.height * k); }
    const gr = g.createLinearGradient(0, H - 80, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, H - 80, W, 80); }
  // how a temperament stands still (rec 147): [rhythm, size, a quick shift now and then]; a worrier never settles
  const TEMPO = { still: [1, 0, 0], /* a thing on the stage (a chair): no breath */ calm: [1, 1, 0], worrier: [1.8, 1.3, 1.2], shy: [1.3, .8, .8], chatty: [1.5, 1.2, .6], nosy: [1.4, 1, .9], hustler: [1.7, 1.2, .7], tired: [.6, .7, 0], gruff: [.8, .7, 0], formal: [.7, .6, 0], proud: [.8, .8, 0], cheerful: [1.3, 1.1, .4], dry: [.7, .7, 0] };
  // the set softened behind the people while they talk (rec 169): the walls blurred, the floor they stand on sharp; made once per set
  const softOf = (st) => { if (st.cSoft) return st.cSoft; const [c, g] = C(W, H); g.drawImage(st.c, 0, 0); try { g.filter = 'blur(2px)'; } catch (e) {} g.save(); g.beginPath(); g.rect(0, 0, W, st.fl - 6); g.clip(); g.drawImage(st.c, 0, 0); g.restore(); g.filter = 'none'; return (st.cSoft = c); };

  // ---------- depth: a foreground for every place (cinematic pass 6) ----------
  // Something between the camera and the people, out of focus and in shadow, at the edges of a wide shot: the corner of
  // a desk and a lamp indoors, a lamp post and a hydrant on the street, tyres and a hanging chain in a garage, the rail
  // at the marina. It slides against the push-in, so the room has depth. Painted once per kind, blurred once.
  const FGS = new Map();
  const FG_OF = { office: 'desk', records: 'desk', court: 'desk', school: 'desk', dispatch: 'desk', firehouse: 'desk', jail: 'bars', street: 'post', plaza: 'post', motel: 'post', shop: 'post', garage: 'tyres', yard: 'tyres', marina: 'rail' };
  function fgOf(kind, L) { const f = FG_OF[kind]; if (!f) return null; if (FGS.has(f)) return FGS.get(f); const [c0, g] = C(W + 80, H), k = '#0d111b';
    g.fillStyle = k; g.strokeStyle = k;
    if (f === 'desk') { g.fillRect(0, 226, 190, 50); g.fillRect(40, 160, 92, 62); g.fillRect(78, 222, 16, 6); g.beginPath(); g.moveTo(486, 0); g.lineTo(W + 80, 0); g.lineTo(W + 80, H); g.lineTo(500, H); g.closePath(); g.fill(); g.fillRect(160, 188, 5, 40); g.beginPath(); g.moveTo(146, 190); g.lineTo(180, 190); g.lineTo(170, 172); g.lineTo(156, 172); g.fill(); } // a monitor and a lamp on the near desk, a door frame
    else if (f === 'bars') { for (let x = 6; x < 70; x += 13) g.fillRect(x, 0, 5, H); for (let x = 470; x < W + 80; x += 13) g.fillRect(x, 0, 5, H); g.fillRect(0, 40, 72, 6); g.fillRect(468, 40, 120, 6); }
    else if (f === 'post') { g.fillRect(488, 0, 16, H); g.fillRect(440, 24, 60, 8); g.fillRect(440, 32, 22, 10); g.fillRect(44, 206, 38, 70); g.fillRect(34, 220, 58, 10); g.beginPath(); g.arc(63, 206, 19, Math.PI, 0); g.fill(); } // a lamp post, a hydrant
    else if (f === 'tyres') { for (let n = 0; n < 4; n++) { g.beginPath(); g.ellipse(70, 262 - n * 22, 62, 17, 0, 0, 7); g.fill(); } g.lineWidth = 3; for (let y = 0; y < 130; y += 8) { g.beginPath(); g.ellipse(520, y, 3, 5, 0, 0, 7); g.stroke(); } g.fillRect(508, 130, 24, 10); }
    else if (f === 'rail') { g.fillRect(-10, 238, W + 100, 9); for (let x = 20; x < W + 80; x += 110) g.fillRect(x, 214, 13, 62); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-10, 232); for (let x = 0; x < W + 80; x += 90) g.quadraticCurveTo(x + 45, 244, x + 90, 232); g.stroke(); }
    if (L) { g.globalCompositeOperation = 'source-atop'; const lg = g.createRadialGradient(L.x + 40, L.y, 4, L.x + 40, L.y, (L.r || 220) * 1.4); lg.addColorStop(0, 'rgba(' + (L.col || '255,226,170') + ',.5)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, W + 80, H); g.globalCompositeOperation = 'source-over'; } // a rim of the set's own light
    const [c, gb] = C(W + 80, H); try { gb.filter = 'blur(3px)'; } catch (e) {} gb.drawImage(c0, 0, 0); gb.filter = 'none'; FGS.set(f, c); return c; }
  // the pistol dispatch described, on whoever has it: the grip over the waistband, or in the hand held low
  const pistolAt = (g, x, y, sc, how) => { const k = sc / 1.6, belt = how === 'belt', px = x + (belt ? 4 : 13) * k, py = y - (belt ? 36 : 28) * k; g.fillStyle = '#0c101c'; g.fillRect(px - 1 * k, py - 1 * k, (belt ? 5 : 11) * k, (belt ? 8 : 5) * k); g.fillStyle = '#3a3f4a'; if (belt) g.fillRect(px, py, 3 * k, 6 * k); else { g.fillRect(px, py, 9 * k, 3 * k); g.fillRect(px, py, 3 * k, 6 * k); } };
  function wide(g, st, t, z0, z1, cast, flick, soft) { const z = still() ? z1 : z0 + (z1 - z0) * ease(Math.min(1, t)); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(soft ? softOf(st) : st.c, 0, 0);
    const idle = !still(); cast.forEach(([s, x, sc, tp, eb, ex, dy, gun], i) => { const f = TEMPO[tp] || TEMPO.calm; stand(g, s, x, st.fl + 20 + (dy || 0), sc, st.L, (idle ? Math.max(0, Math.sin(t * 1.7 * f[0] + i * 2.3)) * .5 * sc * f[1] : 0) + (eb || 0) * sc, (idle ? Math.sin(t * .45 * f[0] + i * 4.1) * .8 * sc * f[1] + (f[2] && Math.sin(t * 7 + i) > .92 ? f[2] * sc : 0) : 0) + (ex || 0)); if (gun) pistolAt(g, x, st.fl + 20 + (dy || 0), sc, gun); }); /* eb, ex: a line's lift and a reaction's shake (the stage) */ /* breathing and a weight shift, each on their own rhythm (rec 147) */ if (flick) { g.globalAlpha = flick; g.drawImage(st.light, 0, 0); g.globalAlpha = 1; } g.restore(); { const fg = st.kind && !st.key && fgOf(st.kind, st.L); /* a real place (backdrop.js) is its own set: no hand-made foreground over its people */ if (fg) g.drawImage(fg, -40 + (still() ? 0 : (1.14 - z) * 140), (z - 1) * 40); } }
  // the thing a line names, held on while the line goes on: a hard cut, then a slow push in, the exposure settling
  function insertShot(g, pic, t) { const u = Math.min(1, t / 5), z = 1.02 + .07 * ease(u); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2 + Math.sin(t * .6) * 3, -H / 2); g.drawImage(pic, 0, 0); g.restore();
    if (t < .4) { g.fillStyle = 'rgba(2,4,9,' + (.5 * (1 - t / .4)) + ')'; g.fillRect(0, 0, W, H); } }
  // one spoken line, staged: the speaker in close-up (over the listener's shoulder when there is one), acting it;
  // when the line names a thing, the camera cuts to the thing partway through and stays there while the line ends
  function lineShot(o) { const { a, line, sv, side, listener, seen } = o, d = fit(line), k = thingIn(line), pic = k && !seen[k] ? insert(k, line) : null; if (pic) seen[k] = 1;
    const cutAt = pic ? Math.min(2.4, Math.max(1.3, d * .38)) : 99, ots = listener ? backOf(listener, side < 0 ? 5 : 3) : null;
    const away = !(a && a.me) && EVADE.test(line) ? [.3 + d * .25, .3 + d * .55] : null;
    return { d: pic ? d + 1 : d, draw: (g, t) => { if (t >= cutAt) { insertShot(g, pic, t - cutAt); return; } const [s, bob] = acting(a, line, t, .3); closeUp(g, sv, s, t, CONFESS.test(line) ? .11 : .05, side, { bob, ots, em: EMO_OF(line), away }); /* a slow push-in on a confession (rec 143) */ if (o.after) o.after(g, t); } }; }
  const EMO_OF = (l) => /!|\b(get out|how dare|enough|you people|don't touch)\b/i.test(l || '') ? 'anger' : /\b(gone|died|passed|funeral|buried|never coming back|lost (him|her))\b/i.test(l || '') ? 'grief' : /\b(thank you|we did it|he's okay|she's okay|found (him|her|it))\b/i.test(l || '') ? 'joy' : '';
  const EVADE = /\b(I don't know|no idea|never seen|wasn't (there|me)|I was (home|asleep|at work)|don't remember|nothing happened|I didn't see)\b/i; // a tell, not a verdict: they look away
  const CONFESS = /\b(I did it|it was me|I lied|I\'m sorry|I never told|the truth is|I should have|forgive)\b/i;
  // a thought: the cadet's face, still, the frame a shade cooler; nobody in the scene hears it
  const thinkShot = (sv, me, line) => ({ d: fit(line), think: 1, cap: ['You \u00b7 thinking', line], draw: (g, t) => { closeUp(g, sv, me ? me.rest : null, t, .03, -1, { bob: Math.sin(t * 1.4) * .15 }); grade(g, '120,90,200', .1); } });
  const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  // ---------- the player: the same machinery as the briefing ----------
  let live = null;
  const mode = () => (X.mockOff() ? 'off' : (S.cfg && S.cfg.cutscenes) || 'all');
  const fit = (line) => Math.max(4.6, Math.min(9.5, (line || '').length / 38 + 2.6)); // time to type the line and read it

  // ---------- the look of a scene (cinematic passes 4 and 5) ----------
  // Light and grade: each mood has its own colour (teal for tension, red for danger, cold blue for heartbreak, warm gold
  // for hope), laid over the shot in soft light; a lens vignette; a film grain that moves every frame. Light that moves
  // with a reason: fluorescent tubes that dip now and then indoors, a lightbar's red and blue washing a street scene
  // when it's urgent. Camera: a handheld drift on tense scenes (never with reduced motion, never on a title). All of it
  // is drawn from a few cached layers, so a scene costs four extra copies a frame.
  const MGRADE = { tension: ['40,96,118', .34], danger: ['170,34,34', .26], pursuit: ['170,34,34', .2], mystery: ['76,54,130', .3], heartbreak: ['62,86,130', .36, .28], aftermath: ['96,104,116', .26, .24], eerie: ['60,110,90', .3, .15],
    triumph: ['255,190,110', .26], hope: ['255,200,130', .22], resolve: ['255,206,150', .18], dawn: ['255,180,140', .24], humor: ['255,226,180', .12] };
  const HAND = { tension: 1, danger: 1.4, pursuit: 1.6, aftermath: .6, eerie: .7 };
  const TUBES = { office: 1, dispatch: 1, records: 1, jail: 1, school: 1, court: 1 };
  let VG = null, GRN = null, BARW = [];
  const barWash = (ph) => { if (BARW[ph]) return BARW[ph]; const [c, g] = C(W, H), lg = g.createLinearGradient(ph ? 0 : W, 0, ph ? W * .55 : W * .45, 0); lg.addColorStop(0, ph ? 'rgba(255,40,40,.12)' : 'rgba(40,90,255,.12)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); return (BARW[ph] = c); };
  const vign = () => { if (VG) return VG; const [c, g] = C(W, H), R = Math.hypot(W, H) / 2, gr = g.createRadialGradient(W / 2, H * .52, R * .45, W / 2, H * .52, R); gr.addColorStop(0, 'rgba(2,4,10,0)'); gr.addColorStop(.7, 'rgba(2,4,10,.32)'); gr.addColorStop(1, 'rgba(2,4,10,.7)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return (VG = c); };
  const grain = (k) => { if (!GRN) GRN = [0, 1, 2, 3].map((n) => { const [c, g] = C(W, H), im = g.createImageData(W, H), d = im.data, r = seeded('grain' + n); for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c; }); return GRN[k & 3]; };
  function look(g, s, t, now, mood, place, urgent) { const gr = MGRADE[mood];
    if (gr && !s.title && !s.raw) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = gr.css || (gr.css = 'rgba(' + gr[0] + ',' + gr[1] + ')'); /* pass 25: the mood's color string, built once */ g.fillRect(0, 0, W, H); if (gr[2]) { g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,' + gr[2] + ')'; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over'; }
    if (!s.raw && TUBES[place] && !still()) { const k = Math.floor(now / 90), dip = (k * 2654435761 >>> 0) % 97 < 2; if (dip) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 0, W, H); } } // a tube dips for a frame or two
    if (urgent && !s.raw && !still()) { const ph = Math.floor(now / 260) % 2; g.globalCompositeOperation = 'lighter'; g.drawImage(barWash(ph), 0, 0); g.globalCompositeOperation = 'source-over'; } /* pass 58: the two lightbar washes are painted once */ // the lightbar washing the scene
    g.drawImage(vign(), 0, 0);
    if (!still()) { g.globalAlpha = .05; g.globalCompositeOperation = 'overlay'; g.drawImage(grain(Math.floor(now / 42)), 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
  // the handheld camera: a slow drift from two sines, a hair of zoom so the edges never show
  function hand(g, s, t, mood) { const a = HAND[mood]; if (!a || still() || s.title || s.card || s.raw) return false; const T = performance.now() / 1000, x = (Math.sin(T * 1.3) * .6 + Math.sin(T * 2.9 + 1) * .4) * 1.6 * a, y = (Math.sin(T * 1.7 + 2) * .6 + Math.sin(T * 3.3) * .4) * 1.1 * a, r = Math.sin(T * .9) * .0035 * a;
    g.save(); g.translate(W / 2 + x, H / 2 + y); g.rotate(r); g.scale(1.035, 1.035); g.translate(-W / 2, -H / 2); return true; }

  // ---------- transitions (cinematic pass 9) ----------
  // Films mostly cut hard, so most shots still do. A scene fades up from black; a thought dissolves in and out (it's
  // inside your head); a title or a chapter card dips through black; a line that hits (HUSH) smash-cuts with no
  // softening at all. The frame being left is kept in one small canvas for the dissolve.
  let PREV = null;
  function run(key, mood, cut, done) {
    if (live || mode() === 'off') { done && done(false); return; }
    const el = document.createElement('div'); el.className = 'brief sc';
    el.innerHTML = '<div class="bfBars t"></div><canvas class="bfCv" width="' + W + '" height="' + H + '"></canvas><div class="bfBars b"></div><div class="scTitle"><small></small><b></b><span></span></div><div class="scName"><b></b><span></span></div><div class="scCard"><small></small><b></b><span></span></div><div class="scStamp"></div><div class="bfCap"><b></b><p></p></div><button type="button" class="bfSkip">Skip ›</button>';
    { const tot = cut.reduce((a, s) => a + (s.d || 0), 0); el.classList.add(cut.lb || (tot < 8 ? 'w1' : tot < 25 ? 'w2' : 'w3')); }
    const wasCine = document.body.classList.contains('cine'); if (cut[0] && cut[0].live) { el.classList.add('live', 'pre'); document.body.classList.add('cine'); setTimeout(() => el.classList.remove('pre'), 90); } // the HUD steps back for the live shot // opens on the live street, then the bars slide in (rec 173) // letterbox by weight: thin bars for a beat, full for a cinematic (rec 170)
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const cv = el.querySelector('.bfCv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const cap = el.querySelector('.bfCap'), capB = cap.querySelector('b'), capP = cap.querySelector('p'), tl = el.querySelector('.scTitle'), cd = el.querySelector('.scCard'), sp = el.querySelector('.scStamp');
    const stop = X.cue(mood); X.lock(true); const stopBed = X.bed ? X.bed(BED, { wet: BEDWET }) : () => {}; const place = BED, urgent = /^(danger|pursuit)$/.test(mood) && /street|plaza|car/.test(place || ''); BED = null; // the place under the music (pass 3)
    let VT = 0, VN = 0, i = -1, t0 = 0, raf = 0, typed = 0, line = ''; const src = /^(ride|firstcar)/.test(key || '') || cut.some((x) => x.ride) ? 'ride' : String(key || 'story').replace(/[:\d].*$/, ''); gEvent('fade-up', src);
    let me = null; /* this scene's own handle: a scene that ended keeps no say over the next one (its last frame or timer used to end the scene that followed) */
    const end = (natural) => { if (!live || live !== me) return; live = null; if (natural === true && X.ended) setTimeout(() => X.ended(key), 700); /* end on the next action (rec 135) */ if (natural !== true && X.toast) { const key1 = cut.slice(Math.max(0, i)).map((s) => s.cap).filter((c) => c && c[1]).sort((a, b) => b[1].length - a[1].length)[0]; if (key1) X.toast('🎬 ' + (key1[0] ? key1[0] + ': ' : '') + '"' + (key1[1].length > 110 ? key1[1].slice(0, key1[1].lastIndexOf(' ', 106)) + '...' : key1[1]) + '"'); } /* skip that keeps the meaning (rec 172): the line that mattered most, on the way out */ if (X.hush) X.hush(false); cancelAnimationFrame(raf); removeEventListener('keydown', key2); try { stop(natural === true && cut.cueEnd !== 'open'); } catch (e) {} /* a cliffhanger's cue is left open (scene rec 257) */ try { stopBed(); } catch (e) {} S.cutSeen = S.cutSeen || {}; S.cutSeen[key] = 1; { const t0 = cut.find((s) => s.title) || cut.find((s) => s.cap && s.cap[1]); if (t0 && key) { S.cutT = S.cutT || {}; S.cutT[key] = [Date.now(), (t0.title ? t0.title[1] : t0.cap[1]).slice(0, 70)]; const ks = Object.keys(S.cutT); if (ks.length > 120) delete S.cutT[ks[0]]; } } /* the scene album (rec 194) */ if (natural !== true && SD) SD.skipped(key, cut, i); X.save(); el.classList.add('out'); X.lock(false); if (!wasCine) document.body.classList.remove('cine'); setTimeout(() => { el.remove(); done && done(true); }, 650); };
    const next = () => { if (i >= 0) { if (!PREV) PREV = C(W, H); PREV[1].drawImage(cv, 0, 0); } i++; if (i >= cut.length) return end(true); const s = cut[i]; s._from = i > 0 ? cut[i - 1] : null; el.classList.toggle('live', !!s.live); t0 = VT; if (s.tr && SD && SD.TRANS[s.tr] && SD.TRANS[s.tr].sfx && X.hit) X.hit(SD.TRANS[s.tr].sfx); if (s.tr) gEvent('tr:' + s.tr, src); typed = 0; line = s.cap ? s.cap[1] : ''; capB.textContent = s.cap ? s.cap[0] : ''; capP.textContent = ''; cap.classList.toggle('narr', !!s.cap && !s.cap[0]); cap.classList.toggle('think', !!s.think); cap.hidden = !s.cap;
      if (s.title) { tl.querySelector('small').textContent = s.title[0]; tl.querySelector('b').textContent = s.title[1]; tl.querySelector('span').textContent = s.title[2] || ''; tl.classList.remove('in'); void tl.offsetWidth; tl.classList.add('in'); if (!s._heard) setTimeout(() => live === me && X.thud('open'), 380); } else if (s.keepTitle !== true) tl.classList.remove('in');
      if (X.hush) X.hush(!!(s.hush || s.cap && HUSH.test(s.cap[1] || ''))); // silence before the hit (rec 164)
      { const nmEl = el.querySelector('.scName'); clearTimeout(nmEl._t); if (s.who) { nmEl.querySelector('b').textContent = s.who[0]; nmEl.querySelector('span').textContent = s.who[1]; nmEl.classList.remove('in'); void nmEl.offsetWidth; nmEl.classList.add('in'); nmEl._t = setTimeout(() => nmEl.classList.remove('in'), 2800); } } /* a name card, lower third (pass 8) */
      if (s.card) { cd.querySelector('small').textContent = s.card[0]; cd.querySelector('b').textContent = s.card[1]; cd.querySelector('span').textContent = s.card[2] || ''; cd.classList.add('in'); } else cd.classList.remove('in');
      if (s.stamp) { const at = s.stampAt || 1.2; if (s.big) setTimeout(() => { if (live === me) X.hush(true); }, Math.max(0, at - .6) * 1000 / me.spd); /* the last step: the music holds its breath (rec 65) */ setTimeout(() => { if (live === me) X.thud('good'); }, Math.max(0, at - .3) * 1000 / me.spd); setTimeout(() => { if (live !== me) return; sp.textContent = s.stamp; sp.classList.toggle('big', !!s.big); sp.classList.toggle('loss', !!s.loss); sp.classList.add('in'); if (s.big) { X.hush(false); if (X.buzz) X.buzz('p1'); } }, at * 1000 / me.spd); } // the thud lands just before the stamp (rec 193)
      try { s.go && s.go(); } catch (e) {} };
    let lastF = performance.now(), kicks = 0, visT = 0; /* never stuck (owner's report, 2026-12-20: a black screen on a phone): a frame that throws ends the scene instead of freezing on its black fade-up, a loop that stopped (the tab came back, a frame was dropped) is restarted, and a scene that runs far past its own length ends */
    const guard = setInterval(() => { if (!live || live !== me) { clearInterval(guard); return; } if (document.hidden || me.paused) { lastF = performance.now(); return; } visT += 1; const tot = cut.reduce((a, s) => a + (s.d || 0), 0); if (visT > tot + 25) { end(); return; } if (performance.now() - lastF > 2500) { if (++kicks > 3) { end(); return; } cancelAnimationFrame(raf); lastF = performance.now(); raf = requestAnimationFrame(loop); } }, 1000);
    const loop = (now) => { if (!live || live !== me) return; lastF = performance.now(); try { loop1(now); } catch (e) { try { console.error('scene', e); } catch (x) {} end(); } };
    const loop1 = (now) => { if (VN) VT += Math.min(100, now - VN) * (me.paused ? 0 : me.spd); VN = now; const s = cut[i], t = (VT - t0) / 1000; const hh = !s.live && hand(g, s, t, mood); s.draw(g, t); if (hh) g.restore(); if (!s.live) look(g, s, t, now, mood, place, urgent); if (s.tr && SD) SD.drawTr(g, s.tr, t, PREV && PREV[0], s);
      if (!still() && !s.live) { const pv = s._from; if (i === 0 && t < G.fadeUp) { g.fillStyle = 'rgba(0,0,0,' + (1 - t / G.fadeUp) + ')'; g.fillRect(0, 0, W, H); } /* fade up */ else if (pv && PREV && (s.think || pv.think) && t < G.thought && !(s.cap && HUSH.test(s.cap[1] || ''))) { g.globalAlpha = 1 - t / G.thought; g.drawImage(PREV[0], 0, 0); g.globalAlpha = 1; } /* a thought dissolves */ else if ((s.title || s.card) && t < G.dip) { g.fillStyle = 'rgba(0,0,0,' + (1 - t / G.dip) + ')'; g.fillRect(0, 0, W, H); } /* up from the dip */
        const nx2 = cut[i + 1]; if (nx2 && (nx2.title || nx2.card) && t > s.d - G.dip) { g.fillStyle = 'rgba(0,0,0,' + Math.min(1, (t - (s.d - G.dip)) / G.dip) + ')'; g.fillRect(0, 0, W, H); } } /* down into the dip before a title */
      const want = Math.min(line.length, Math.floor(Math.max(0, t - (s.capAt || .3)) * 38)); if (want !== typed) { typed = want; capP.textContent = line.slice(0, typed); }
      const nx = cut[i + 1]; if (nx && !s._pre && t >= s.d - G.lead) { s._pre = 1; gEvent('lead', src); if (nx.title) { nx._heard = 1; X.thud('open'); } const fx = nx.cap && SFX_OF(nx.cap[1]); if (fx && X.sfx) X.sfx(fx); } // sound before picture: the next shot's sound, 0.3 s early (rec 193)
      let due = t >= s.d || (typed && typed === line.length && /(—|--)$/.test(line) && t >= (s.capAt || .3) + line.length / 38 + .12);
      if (due && nx && t >= s.d && stop.untilBeat && me.spd === 1) { if (s._hold == null) { const bh = beatHold(stop); s._hold = bh ? t + bh : 0; if (bh) gEvent('cut-held', src); } if (s._hold && t < s._hold) due = false; } /* every cut lands on the beat: wait up to half a beat (rec 192; all cuts, cinematic pass 2); a cut-off line still hands over at once */
      if (s.fx && X.hit) s.fx.forEach((e) => { if (!e.done && t >= e[0]) { e.done = 1; X.hit(e[1]); } }); if (s.steps && X.hit && (s.stepsTo == null || t < s.stepsTo)) { const n = Math.floor(t * s.steps); if (n !== s._st) { s._st = n; X.hit('step'); } } /* foley on the frame it's seen (pass 3) */
      if (due) next(); raf = requestAnimationFrame(loop); }; // a cut-off line hands straight to the next speaker (rec 157)
    const key2 = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); end(); } };
    el.querySelector('.bfSkip').onclick = (e) => { e.stopPropagation(); if (globalThis.__ptLog) globalThis.__ptLog('skip', key || 'story scene'); end(); }; addEventListener('keydown', key2);
    live = me = { end, spd: 1, paused: false, setSpd: (v) => { me.spd = v; }, lines: () => cut.slice(0, i + 1).map((x) => x.cap).filter((c) => c && c[1]) }; if (SD) SD.chrome(el, me);
    if (mood && mood[0] === '@' && stop.ready) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); let go = false; const start = () => { if (go || live !== me) return; go = true; next(); raf = requestAnimationFrame(loop); }; stop.ready.then(start); setTimeout(start, 1600); } /* a scene with its own score starts with its music, so the cuts sit on its bars */
    else { next(); raf = requestAnimationFrame(loop); }
  }
  const SFX_OF = (l) => (/\b(siren|sirens)\b/i.test(l || '') ? 'siren' : /\b(crash(ed)?|slams? into|smash(ed)?|collid)/i.test(l || '') ? 'crash' : /\b(door slams|slams the door|kicks? (the|a) door)\b/i.test(l || '') ? 'door' : null);
  const ok = (l) => l && typeof l[1] === 'string' && l[0] !== 'choice' && l[0] !== 'q' && l[0] !== 'gate' && !/^\(over the radio\)/.test(l[1]);
  const isPerson = (id) => id && id !== 'narr' && !String(id).startsWith('v_');
  // the first line of a scene, shown in the scene and then left out of the conversation that follows
  // the lines a scene opens with, up to the first choice, question or line that depends on something (at most five):
  // played in the cutscene, then left out of the conversation that follows
  const lineCond = (l) => { const c = l && l[2]; if (!c || typeof c !== 'object') return 1; if (Object.keys(c).some((k) => k !== 'if' && k !== 'unless' && k !== 'intro')) return 0; const F = S.flags || {}; return [].concat(c.if || []).every((f) => F[f]) && ![].concat(c.unless || []).some((f) => F[f]) ? 1 : -1; }; /* 1: plays (no condition, or it reads the save and holds), -1: the save says skip it, 0: something else rides on it */
  const openLines = (st) => { const out = []; if (st.radio) return out; /* a briefing on the radio en route (journey 67): it plays in the dialogue, nobody stands in the picture */ let wds = 0; for (const l of st.say || []) { const lc = lineCond(l); if (lc < 0) continue; if (out.length >= 5 || wds > 60 || !ok(l) || !lc || !(l[0] === 'narr' || l[0] === '@think' || isPerson(l[0]))) break; out.push(l); wds += String(l[1] || '').split(/\s+/).length; } return out; }; /* long lines became two beats (natural-speech rec 33): the scene keeps the same length by counting words, not lines */
  const firstLine = (st) => { const l = (st.say || []).find((x) => lineCond(x) >= 0); /* the first line the save says plays (any district order) */ return ok(l) && (l[0] === 'narr' || isPerson(l[0])) ? l : null; };

  // a part of a chapter (about fifteen seconds): the place, the person, their first line
  const coldPick = (c) => { for (let k = c.steps.length - 1; k >= 1; k--) { const st = c.steps[k], l = (st.say || []).find((x) => ok(x) && isPerson(x[0]) && x[0] !== '@you' && x[0] !== '@think' && !(x[2] && typeof x[2] === 'object') && x[1].length < 110 && (EMO_OF(x[1]) || CONFESS.test(x[1]) || /[?!]$/.test(x[1]))); if (l) return { st, l }; } return null; };
  function part(c, idx, st, done) {
    const key = 'st' + c.d + '_' + idx; if ((S.cutSeen || {})[key]) { done(false); return; }
    const D = X.district(c.d), at = st.at || D.name, sv = set(kindOf(at), at, D.color), l0 = firstLine(st), who = st.radio ? null : st.who || (l0 && isPerson(l0[0]) ? l0[0] : null), meA = cast('@you', 1), themA = who && who !== '@you' ? cast(who, 7) : null, me = meA.rest, them = themA ? themA.rest : null;
    const opening = idx === 0;
    const cut = [];
    if (opening) { const cold = coldPick(c); if (cold) { const csv = set(kindOf(cold.st.at || D.name), (cold.st.at || D.name) + '|cold', D.color), ca = cast(cold.l[0], 7), sh = lineShot({ a: ca, line: cold.l[1], sv: csv, side: 1, listener: null, seen: {} }), d0 = sh.draw; sh.cap = [(X.who(cold.l[0]) || {}).name || '', cold.l[1]]; sh.draw = (g, t) => { d0(g, t); grade(g, '40,70,120', .2); };
        const black = (g) => { g.fillStyle = '#020409'; g.fillRect(0, 0, W, H); }; cut.push({ d: 1.4, cap: ['', 'LATER'], capAt: .2, draw: black }, sh, { d: 2.2, cap: ['', 'EARLIER THAT DAY'], capAt: .3, draw: black }); } // the chapter opens mid-scene, then cuts back (rec 97)
      const sky = skyline(D, X.day());
      cut.push({ d: 3.4, cap: ['', 'PORT MERIDIAN · ' + D.name.toUpperCase() + ' · ' + X.hour()], draw: (g, t) => { g.fillStyle = '#020409'; g.fillRect(0, 0, W, H); g.globalAlpha = Math.min(1, t / 2.4) * .5; g.drawImage(sky.c, -60, 0); g.globalAlpha = 1; } },
        { d: 6.2, draw: (g, t) => { const k = ease(Math.min(1, t / 6.2)); g.drawImage(sky.c, -120 * k, 0); const r = seeded('tw' + Math.floor(t * 4)); if (!sky.day) for (let n = 0; n < 6; n++) { const w = sky.wins[Math.floor(r() * sky.wins.length)]; if (w) R(g, 'rgba(3,6,13,.9)', w[0] - 120 * k, w[1], 2, 3); }
          titleShade(g, Math.min(.62, t * .3)); // the title gets a pool of shade to sit in
          if (sky.day) return; const a = .25 + .15 * Math.sin(t * .8); g.save(); g.globalAlpha = a; g.translate(380 - 120 * k, 236); g.rotate(-.5 + Math.sin(t * .5) * .35); const gr = g.createLinearGradient(0, 0, 0, -260); gr.addColorStop(0, 'rgba(255,244,214,.6)'); gr.addColorStop(1, 'rgba(255,244,214,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-40, -260); g.lineTo(40, -260); g.lineTo(3, 0); g.fill(); g.restore(); },
          title: ['Chapter ' + NUM[c.d], c.title, D.name], capAt: 99, cap: null },
        { d: 4.6, keepTitle: true, draw: (g, t) => { g.drawImage(sky.c, -120, 0); g.fillStyle = 'rgba(2,4,9,' + Math.min(.7, t * .4) + ')'; g.fillRect(0, 0, W, H); } });
    }
    { const tx = who ? gapX(who) : 318; cut.push({ d: opening ? 5.6 : 4.8, card: [(opening ? 'Chapter ' + NUM[c.d] : 'Chapter ' + NUM[c.d] + ' · Part ' + NUM[idx]), at, st.goal || ''], draw: (g, t) => (t < 2.2 ? walk(g, sv, t, 2, meA, themA, 1, 1.04, tx) : wide(g, sv, .5 + (t - 2.2) / 5, 1, 1.08, [[me, 150, 1.6], [them, tx, 1.6]], .25 + .12 * Math.sin(t * 2.3))) }); } // the cadet walks to their mark first (rec 146)
    const ls = openLines(st); if (ls.length) stage(ls, sv, meA, themA, !themA).forEach((x) => cut.push(x)); // the scene plays out, not just its first line
    run(key, opening ? OPEN_MOOD[c.d] || 'dawn' : PART_MOOD[c.d] || 'resolve', cut, (shown) => done(shown && ls.length > 0));
  }
  // the end of a chapter (about twenty-five seconds): the last place at dawn, the faces you met and where you stand
  function finale(c, done) {
    const key = 'ch' + c.d + '_end'; if ((S.cutSeen || {})[key]) { done(false); return; }
    const D = X.district(c.d), last = c.steps[c.steps.length - 1], at = last.at || D.name, sv = set(kindOf(at), at, '#f59e0b');
    const ids = []; c.steps.forEach((s) => { if (s.who && ids.indexOf(s.who) < 0 && s.who !== 'castillo') ids.push(s.who); }); ids.push('castillo');
    const faces = ids.slice(-6).map((id) => ({ id, s: body(id, 0), w: X.who(id) || {}, n: Math.max(0, Math.min(6, (S.npc || {})[id] || 0)) }));
    const cut = [
      { d: 4.4, cap: ['', 'End of watch. ' + D.name + ' goes quiet.'], draw: (g, t) => { wide(g, sv, t / 4.4, 1.12, 1.02, [], .2); g.fillStyle = 'rgba(253,186,116,' + Math.min(.16, t * .05) + ')'; g.fillRect(0, 0, W, H); } },
      { d: 3 + faces.length * 1.3, cap: ['', 'The people you met. They will remember how you handled it.'], capAt: .6, draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .35; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1;
        const n = faces.length, gap = Math.min(78, 440 / n), x0 = W / 2 - (gap * (n - 1)) / 2;
        faces.forEach((f, k) => { const a = Math.max(0, Math.min(1, (t - .4 - k * 1.1) * 2)); if (!a) return; const x = x0 + k * gap, y = 112 + (1 - ease(a)) * 16; g.globalAlpha = a;
          R(g, '#0c1322', x - 30, y - 62, 60, 76); g.strokeStyle = k === n - 1 ? '#f5b800' : '#334155'; g.lineWidth = 2; g.strokeRect(x - 30, y - 62, 60, 76);
          g.save(); g.beginPath(); g.rect(x - 29, y - 61, 58, 74); g.clip(); if (f.s) g.drawImage(f.s, x - 24 * 2.6, y - 70, 48 * 2.6, 64 * 2.6); g.restore();
          g.font = '700 8px "Meridian Text",monospace'; g.fillStyle = '#e2e8f0'; g.textAlign = 'center'; g.fillText((f.w.name || '').split(' ').slice(-1)[0].slice(0, 12), x, y + 26);
          for (let p = 0; p < 6; p++) R(g, p < f.n ? '#f5b800' : '#1e293b', x - 23 + p * 8, y + 32, 6, 4); g.textAlign = 'left'; g.globalAlpha = 1; }); } },
      { d: 5.4, title: ['End of Chapter ' + NUM[c.d], c.title, ''], stamp: 'CASE NOTES FILED', stampAt: 1.6, big: true, draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .5; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1; } }];
    run(key, END_MOOD[c.d] || 'hope', cut, () => done());
  }
  // a turning point (arcs.js): the place, then what changed on it (its new sign, held large in the one light), then the
  // arc's name with a stamp. A loss plays at the same weight, in cold light: a loss that happens quietly isn't one.
  function climax(o, done) {
    const key = 'cx_' + o.id; if ((S.cutSeen || {})[key]) { done(false); return; }
    const sv = set((XS && XS.sceneFor(o)) || kindOf(o.at), o.at, o.loss ? '#64748b' : '#f59e0b'), a = o.sign ? pixelSign(o.sign[0], true) : null, b = o.sign ? pixelSign(o.sign[1], true, true) : null, col = o.loss ? '96,140,220' : '253,186,116';
    const cut = [
      { d: 5, cap: ['', o.line], draw: (g, t) => { wide(g, sv, t / 5, 1.14, 1.02, [], .2); grade(g, col, Math.min(.14, t * .05)); } },
      { d: 4.4, cap: ['', o.change], capAt: .4, draw: (g, t) => { g.drawImage(sv.bg, 0, 0); g.fillStyle = 'rgba(5,8,15,' + Math.min(.55, t * .4) + ')'; g.fillRect(0, 0, W, H);
        if (a) { const k = ease(Math.min(1, t / 1.6)), s = 3 + k, w = Math.max(a.lw, b.lw) * s, x = W / 2 - w / 2, y = 70 + (1 - k) * 12; g.imageSmoothingEnabled = false; g.globalAlpha = Math.min(1, t * 1.5); glow(g, W / 2 - 60, y - 10, 140, col, .35); g.drawImage(a, W / 2 - a.lw * s / 2, y, a.lw * s, a.lh * s); g.drawImage(b, W / 2 - b.lw * s / 2, y + a.lh * s + 6, b.lw * s, b.lh * s); g.globalAlpha = 1; } else grade(g, col, .12); } },
      { d: 5.2, title: [o.kicker, o.title, ''], stamp: 'CHANGED FOR GOOD', stampAt: 1.5, big: true, loss: o.loss, draw: (g) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .5; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1; } }];
    run(key, o.loss ? 'aftermath' : 'triumph', cut, (shown) => done(shown));
  }
  // a special shift (special.js) opens on the city under its conditions: a storm, the grid going dark, a festival
  // night, a parade morning; then the shift's name and Castillo's first line. Once per kind of shift.
  const EV = { hurricane: { mood: 'danger', day: false }, blackout: { mood: 'eerie', day: false }, festival: { mood: 'hope', day: false }, parade: { mood: 'triumph', day: true } };
  function weather(g, k, t, sky) {
    if (k === 'hurricane') { g.fillStyle = 'rgba(30,41,59,.45)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(191,219,254,.38)'; g.lineWidth = 1; g.beginPath(); const r = seeded('rain' + Math.floor(t * 24));
      for (let n = 0; n < 140; n++) { const x = r() * (W + 80) - 40, y = r() * H; g.moveTo(x, y); g.lineTo(x - 9, y + 22); } g.stroke();
      const f = (t * 1.3) % 2.6; if (f < .12 || (f > .22 && f < .3)) { g.fillStyle = 'rgba(226,232,255,' + (f < .12 ? .55 : .3) + ')'; g.fillRect(0, 0, W, H); } }
    if (k === 'blackout') { const edge = W + 120 - Math.min(1, t / 3.2) * (W + 160); // the grid fails block by block, right to left
      sky.wins.forEach(([x, y]) => { if (x - 60 > edge) R(g, '#070c18', x - 60, y, 2, 3); }); if (t > 3.2) { g.fillStyle = 'rgba(2,4,9,.35)'; g.fillRect(0, 0, W, H); }
      if (t > 3.6) { const sx = 150 + Math.sin(t * 1.4) * 80; g.save(); g.globalAlpha = .22; g.translate(sx, 250); g.rotate(-.3 + Math.sin(t) * .2); const gr = g.createLinearGradient(0, 0, 0, -120); gr.addColorStop(0, 'rgba(255,250,220,.9)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-2, 0); g.lineTo(-22, -120); g.lineTo(22, -120); g.lineTo(2, 0); g.fill(); g.restore(); } }
    if (k === 'festival') { for (let s2 = 0; s2 < 3; s2++) { const y0 = 150 + s2 * 22; for (let n = 0; n < 26; n++) { const x = n * 19 + (s2 % 2) * 9, y = y0 + Math.sin(n / 25 * Math.PI) * 18; const on = ((n + s2 + Math.floor(t * 3)) % 4) !== 0; R(g, on ? ['#f43f5e', '#facc15', '#22d3ee', '#a78bfa'][(n + s2) % 4] : '#334155', x, y, 3, 3); } }
      for (let b = 0; b < 3; b++) { const ph = (t * .55 + b * .37) % 1.4; if (ph > 1) continue; const cx = 90 + b * 150, cy = 60 + (b % 2) * 20, col = ['250,204,21', '244,63,94', '34,211,238'][b]; if (ph < .08) { g.globalAlpha = .5; glow(g, cx, cy, 90, col, .5); g.globalAlpha = 1; } for (let n = 0; n < 22; n++) { const an = n / 22 * Math.PI * 2, rr = 8 + ph * 74; for (let tr = 0; tr < 3; tr++) { const q = rr - tr * 6; if (q > 0) R(g, 'rgba(' + col + ',' + (1 - ph) * (1 - tr * .3) + ')', cx + Math.cos(an) * q, cy + Math.sin(an) * q + ph * ph * 16, 3 - tr, 3 - tr); } } } }
    if (k === 'parade') { const r = seeded('cf'); for (let n = 0; n < 90; n++) { const x = (r() * W + Math.sin(t * 2 + n) * 10) % W, y = (r() * H + t * (30 + r() * 40)) % H; R(g, ['#f5b800', '#ffffff', '#3b82f6', '#22c55e'][n % 4], x, y, 3, 2); }
      R(g, '#1e3a8a', 120, 120, 240, 22); g.font = '800 11px "Meridian",sans-serif'; g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.fillText('CONGRATULATIONS, GRADUATES', 240, 135); g.textAlign = 'left'; }
  }
  function event(k, sp, did, done) {
    const key = 'ev_' + k, E = EV[k]; if (!E || (S.cutSeen || {})[key]) { done(false); return; }
    const D = X.district(did), sky = skyline(D, E.day), l0 = (sp.brief || [])[0], who = l0 && isPerson(l0[0]) ? l0[0] : null, sv = set('plaza', D.name + k, null), sp0 = who ? body(who, 7) : null;
    const cut = [
      { d: 5.4, cap: ['Dispatch', sp.radio || ''], draw: (g, t) => { const kk = ease(Math.min(1, t / 5.4)); g.drawImage(sky.c, -60 * kk, 0); weather(g, k, t, sky); } },
      { d: 4.4, title: ['Special shift', sp.name, D.name], draw: (g, t) => { g.drawImage(sky.c, -60, 0); weather(g, k, 5.4 + t, sky); titleShade(g, Math.min(.6, t * .4)); } }];
    if (who && ok(l0)) { const sh = lineShot({ a: cast(who, 7), line: l0[1], sv, side: 1, listener: null, seen: {}, after: (g, t) => weather(g, k, 10 + t, sky) }); sh.cap = [(X.who(who) || {}).name || '', l0[1]]; cut.push(sh); }
    run(key, E.mood, cut, (shown) => done(shown && !!who && ok(l0)));
  }
  // a walk-in: the cadet comes into frame from the left while the other person waits, a two-shot that settles
  const walk = (g, sv, t, d, me, them, z0, z1, tx) => { if (me && me.rest !== undefined && !me.w) walkOf(me, 0); const k = ease(Math.min(1, t / d)), moving = k < .97; g.save(); const z = z0 + (z1 - z0) * k; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(sv.c, 0, 0);
    const ts = them && them.rest !== undefined ? them.rest : them, ms = me && me.rest !== undefined ? (moving ? walkOf(me, Math.floor(t * 7)) : me.rest) : me; // real steps while you walk in, then you stop and face them
    if (ts) stand(g, ts, tx || 318, sv.fl + 20, 1.6); if (ms) stand(g, ms, -40 + 190 * k, sv.fl + 20, 1.6); g.globalAlpha = .2 + .1 * Math.sin(t * 2); g.drawImage(sv.light, 0, 0); g.globalAlpha = 1; g.restore(); };
  // narration over the set; if it names a thing, the camera finds the thing
  function narrShot(sv, people, line, seen, after) { const d = fit(line), k = thingIn(line), pic = k && !seen[k] ? insert(k, line) : null; if (pic) seen[k] = 1; const cutAt = pic ? Math.min(2, d * .35) : 99;
    return { d: pic ? d + 1 : d, cap: ['', line], draw: (g, t) => { if (t >= cutAt) { insertShot(g, pic, t - cutAt); return; } wide(g, sv, 1 + t / 9, 1.1, 1.18, people, .3, true); if (after) after(g, t); } }; }
  // the listener's face, no words: how it landed (held after the lines that hit hardest)
  const reactShot = (sv, a, side, after) => ({ d: 1.4, draw: (g, t) => { closeUp(g, sv, a.rest, t, .04, side, { bob: a.me && !still() && t > .35 && t < .95 ? -Math.sin((t - .35) / .6 * Math.PI) * .6 : Math.sin(t * 1.6) * .15 }); if (after) after(g, t); } }); // the cadet nods: heard you (rec 183)
  const hits = (l) => /[?!]|\b(sorry|never|gone|promise|why|trust|lied?|lying)\b/i.test(l || '');
  const NOTICE = { dent: 'That dent\'s fresh. Paint still in it.', pry: 'Pry marks. Flat blade, and somebody was in a hurry.', lock: 'Scratches around the keyhole. Not from a key.', phone: 'Screen\'s cracked from the inside out. Dropped, not thrown.', keys: 'Spare key. Somebody planned on coming back.', note: 'Same handwriting as before. Same pen, too.', photo: 'Somebody looked at this a lot. The corners are soft.', receipt: 'Time stamp on the receipt. That goes in the report.', taillight: 'Broken from the outside. Not a bulb.', prints: 'Prints. Don\'t touch anything near those.', ledger: 'Two sets of numbers. Two different pens.', tire: 'Cut, not worn.' }
  // a run of lines from a scene, staged: who says what, to whom, what they point at, what you think
  function stage(lines, sv, me, them, solo, after) { const seen = {}, out = [], met = {}; const who = {}; const actorOf = (id) => (id === '@you' || id === '@think' ? me : id === them_id ? them : who[id] || (who[id] = cast(id, 7))); let them_id = them ? them.id : null;
    const little = (lines.map((l) => l[1]).join(' ').match(/\b(little (girl|boy|one)|toddler|the kid|a kid|the child|her daughter|his daughter|her son|his son|the baby|dog|puppy|pup)\b/i) || [])[0], firstHit = little ? lines.findIndex((l, k) => k > 0 && l[0] !== '@think' && (EMO_OF(l[1]) || hits(l[1]))) : -1; // kids and animals react first (rec 184)
    let hot = false; lines.forEach((l, k) => { if (k === firstHit) { const pic = insert(/dog|pup/i.test(little) ? 'dog' : 'kid'); if (pic) out.push({ d: 1.2, draw: (g, t) => insertShot(g, pic, t + 1) }); } const [id, line] = l; if (id && id !== 'narr' && id !== '@think' && EMO_OF(line) === 'anger') hot = true; if (!id || id === 'narr') { out.push(narrShot(sv, solo || !them ? [[me && me.rest, 200, 1.6]] : [[me && me.rest, 150, 1.6], [them.rest, gapX(them.id, hot), 1.6, X.temper ? X.temper(them.id) : null]], line, seen, after)); return; }
      if (id === '@think') { out.push(thinkShot(sv, me, line)); return; }
      const mine = id === '@you', a = actorOf(id), side = mine ? -1 : 1, nm = mine ? (S.cs || 'You') : (X.who(id) || {}).name || '', listener = solo ? null : mine ? them : me;
      if (a) poseOf(a, gestOf(line)); if (listener) backOf(listener, side < 0 ? 5 : 3); // built now, while the scene is set up, so no cut ever waits on a sprite
      const k0 = thingIn(line), fresh = k0 && !seen[k0]; const sh = lineShot({ a, line, sv, side, listener, seen, after }); sh.cap = [nm, line]; if (!mine && isPerson(id) && !met[id] && X.who(id)) { met[id] = 1; const w = X.who(id); if (w.role) sh.who = [w.name, w.role]; } out.push(sh); /* their name card the first time they speak (pass 8) */ if (fresh && NOTICE[k0] && !mine && Math.random() < .5) out.push(thinkShot(sv, me, NOTICE[k0])); /* the cadet notices what the camera just showed (rec 155) */
      const nx = lines[k + 1]; if (listener && hits(line) && nx && nx[0] !== id) out.push(reactShot(sv, listener, -side, after)); }); // shot, reverse shot
    return out; }
  // their closing statement (owner's call, 2026-12-01: no hearts): how they feel about you and how it came out, said on
  // their face and in their body. Glad: a smile (a laugh on an exclaimed line, a quiet proud look after a hard case),
  // hands open, a small lift, warm light. Even: a calm face, hands at rest. Hurt: a worried face, arms crossed, eyes
  // going away partway through; angry when they're asking or telling you off, hands on hips, a jolt. Cold light.
  function closingShot(sv, me, id, cl) {
    const line = cl.line, sharp = /[!?]["\u201d]?\s*$/.test(line) || /^(you|a |next time|telling|filling|threat|handcuffs|break)/i.test(line);
    const f = cl.feel === 'pos' ? (cl.sad ? { ex: 'proud', g: 'open' } : { ex: /!/.test(line) ? 'laugh' : 'smile', g: 'open', em: 'joy', col: '253,186,116' })
      : cl.feel === 'neg' ? (sharp ? { ex: 'angry', g: 'hips', em: 'anger', hold: 1, col: '96,140,220' } : { ex: 'worried', g: 'arms', hold: 1, away: 1, col: '96,140,220' }) : { ex: '', g: 'open' };
    const a = cast(id, 7, f.ex), d = fit(line) + .9, ots = backOf(me, 3), nm = (X.who(id) || {}).name || '';
    poseOf(a, f.g); // built now, so no frame waits on a sprite
    return { d, cap: [nm, line], draw: (g, t) => { const [s, bob] = acting(a, line, t, .3, f.g, f.hold); closeUp(g, sv, s, t, .06, 1, { bob: bob + (f.em === 'joy' ? .15 : 0), ots, em: f.em, away: f.away ? [d * .55, d] : null }); if (f.col) grade(g, f.col, Math.min(.1, t * .05)); } };
  }
  const grade = (g, col, a) => { g.fillStyle = 'rgba(' + col + ',' + a + ')'; g.fillRect(0, 0, W, H); };
  // a scene from the cadet's own story (cadet.js): the place, then each line on the face of whoever says it
  function beat(b, done) {
    const key = 'cadet' + b.n; if ((S.cutSeen || {})[key]) { done(false); return; }
    const sv = set(b.set, 'cadet' + b.set + b.n, null), me = cast(b.set === 'home' || b.n === 4 ? '@you:off' : '@you', 1); const sky = b.storm ? skyline(X.district(2), false) : null;
    const other = (b.cut.find((l) => l[0] && l[0] !== '@you' && l[0] !== '@think' && l[0] !== 'narr') || [])[0], them = other ? cast(other, 7) : null, solo = !them || other === 'nana' || other === 'castillo' && b.n === 3;
    const rain = b.storm ? (g, t) => weather(g, 'hurricane', 6 + t, sky) : null;
    const cut = [{ d: 4.2, cap: b.cut[0][0] ? null : ['', b.cut[0][1]], draw: (g, t) => { if (b.n === 1 || b.n === 2) wide(g, sv, t / 4.2, 1.16, 1.04, [[me.rest, 150, 1.6]], .2 + .08 * Math.sin(t * 2)); else walk(g, sv, t, 3.2, me, solo ? null : them, 1.02, 1.1); if (rain) rain(g, t); } }];
    const rest = b.cut.slice(b.cut[0][0] ? 0 : 1);
    stage(rest.map((l) => (l[0] === 'nana' ? ['@think', l[1]] : l)), sv, me, them, solo, rain).forEach((x, k) => { if (rest[k] && rest[k][0] === 'nana') x.cap = [(X.who('nana') || {}).name || 'Nana', rest[k][1]]; cut.push(x); }); // Nana is a voice in your head here
    cut.push({ d: 4.6, title: ['Your story \u00b7 ' + NUM[b.n - 1], b.title, ''], draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .55; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1; grade(g, '253,186,116', Math.min(.12, t * .05)); } });
    run(key, b.mood || 'hope', cut, (shown) => done(shown));
  }
  // side cases, drawn like the story (owner's call, 2026-11-28: "more cinematic", not a zoom and a tint that repeats
  // the line): opening = the place, the cadet walking in, the case's name, then the person's first line on their face
  // (left out of the talk that follows); closing = the two of them, the cadet's own thought, the person's closing
  // statement on their face (how they feel about you and how it came out), then CLOSED.
  // the opening shot is the street you're standing on (rec 173): the world keeps drawing under the bars, nothing new to
  // paint; only outdoors, and only when you are out there (a scene indoors still cuts to its set)
  const liveHere = (at) => !!X.inside && !X.inside() && /^(street|plaza|marina|yard)$/.test(kindOf(at));
  const liveShot = (at) => ({ d: 2.6, live: 1, cap: ['', (at || '').toUpperCase() + ' \u00b7 ' + X.hour()], capAt: .5, draw: (g) => g.clearRect(0, 0, W, H) });
  function side(phase, o, done) {
    const key = (phase === 'open' ? 'so:' : 'sc:') + o.id; if ((S.cutSeen || {})[key]) { done(false); return; }
    if (phase === 'open' && !o.saga && X.did) { const d = X.did(), k = d + ':' + ((S.story || {})[d] || 0); S.scB = S.scB || {}; const b = S.scB[d] && S.scB[d].k === k ? S.scB[d] : (S.scB[d] = { k, m: 0 }); if (b.m >= 3) { done(false); return; } b.m++; } // three side-case openings per district per story part (rec 198)
    const sv = set(kindOf(o.at), o.at || 'side' + o.id, null), me = cast('@you', 1), them = o.who ? cast(o.who, 7) : null;
    const cut = [], here = liveHere(o.at);
    if (phase === 'open') {
      cut.push(here ? liveShot(o.at || o.district) : { d: 3.4, cap: ['', (o.at || o.district || '').toUpperCase() + ' \u00b7 ' + X.hour()], capAt: .5, draw: (g, t) => wide(g, sv, t / 3.4, 1.18, 1.06, them ? [[them.rest, 318, 1.6]] : [], .2 + .1 * Math.sin(t * 2.2)) },
        { d: 4.2, card: ['Side case \u00b7 ' + (o.district || ''), o.title, o.blurb || ''], draw: (g, t) => walk(g, sv, t, 2.6, me, them, 1.06, 1.12, o.who ? gapX(o.who) : 318) });
      if (o.line && them) stage([[o.who, o.line]], sv, me, them, false).forEach((x) => cut.push(x));
    } else {
      cut.push({ d: 3.6, draw: (g, t) => { wide(g, sv, t / 3.6, 1.04, 1.14, [[me.rest, 150, 1.6], [them && them.rest, 318, 1.6]], .3); grade(g, '253,186,116', Math.min(.14, t * .05)); } });
      if (o.mine) cut.push(thinkShot(sv, me, o.mine));
      if (them && o.close && o.close.line) cut.push(closingShot(sv, me, o.who, o.close)); else if (them) cut.push({ d: 2.4, draw: (g, t) => closeUp(g, sv, them.rest, t, .08, 1, { bob: Math.sin(t * 1.6) * .15 }) });
      cut.push({ d: 4.6, title: [o.saga ? 'Story arc complete' : 'Side case closed', o.title, ''], stamp: 'CLOSED', stampAt: 1.6, big: true, draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .55; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1; grade(g, '253,186,116', .1); } });
    }
    run(key, o.mood || (phase === 'open' ? 'mystery' : 'resolve'), cut, (shown) => done(shown && phase === 'open' && !!(o.line && them)));
  }
  // a call's wrap-up (owner's call, 2026-11-28: no zoom-and-tint that repeats the ending): the place, you and the
  // person you came for, warm if it went well and cold if it didn't; then the cadet's own line, then the stamp
  // what happened, as your BOLO tells it (rec 151): grainy footage of the place, a figure made from the facts you sent
  function rebuildShot(sv, f) { const dir = f.dir.v === 'west' ? -1 : 1, wrongs = ['top', 'col', 'hat', 'bag', 'dir'].filter((r) => f[r].ok === false);
    const say = ['top', 'col', 'hat', 'bag', 'dir'].map((r) => f[r].v ? f[r].label + (f[r].ok === false ? ' (wrong)' : '') : null).filter(Boolean);
    const part = (r, g, t, fn) => { const st = f[r].ok; if (st === false) { if (Math.floor(t * 14) % 3 === 0) return; g.save(); g.translate(Math.sin(t * 53) * 4, 0); fn(st); g.restore(); return; } fn(st); };
    return { d: 4.6, cap: ['', 'What happened, from what you sent: ' + (say.length ? say.join(', ') : 'nothing') + '.'], capAt: .6, draw: (g, t) => {
      g.drawImage(sv.c, 0, 0); g.fillStyle = 'rgba(8,14,10,.55)'; g.fillRect(0, 0, W, H); // the place, as a security camera sees it
      const u = Math.min(1, t / 4.4), x = W / 2 - dir * 90 + dir * 180 * u, y = sv.fl + 14, step = Math.sin(t * 9) * 4, gray = '#4b5563', col = (st) => (st === null || !f.hex ? gray : f.hex);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y + 2, 16, 4, 0, 0, 7); g.fill();
      R(g, '#1f2937', x - 8 + step * .5, y - 34, 7, 34); R(g, '#1f2937', x + 1 - step * .5, y - 34, 7, 34); // legs, walking
      part('bag', g, t, (st) => { if (!f.bag.v || f.bag.v === 'none') return; g.fillStyle = st === null ? gray : '#3f3f46'; if (f.bag.v === 'pack') g.fillRect(x - dir * 18 - 6, y - 70, 12, 24); else { g.fillRect(x + dir * 10, y - 44, 10, 12); g.fillRect(x - 2, y - 72, 2, 30); } });
      part('col', g, t, (st) => { g.fillStyle = col(st); g.fillRect(x - 12, y - 74, 24, 42); if (f.top.v === 'tee') { g.fillStyle = '#a77b58'; g.fillRect(x - 16, y - 64, 4, 22); g.fillRect(x + 12, y - 64, 4, 22); } else { g.fillStyle = col(st); g.fillRect(x - 16, y - 72, 4, 32); g.fillRect(x + 12, y - 72, 4, 32); } });
      part('top', g, t, (st) => { if (f.top.v === 'hoodie') { g.fillStyle = st === null ? gray : (f.hex || gray); g.beginPath(); g.arc(x, y - 84, 12, Math.PI, 0); g.fill(); } else if (f.top.v === 'jacket') { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 74); g.lineTo(x, y - 32); g.stroke(); } });
      g.fillStyle = '#8a6a50'; g.beginPath(); g.arc(x, y - 84, 9, 0, 7); g.fill(); // the head: never shown in detail, nobody's face
      part('hat', g, t, (st) => { if (!f.hat.v || f.hat.v === 'none') return; g.fillStyle = st === null ? gray : '#111827'; if (f.hat.v === 'cap') { g.fillRect(x - 9, y - 95, 18, 6); g.fillRect(x + dir * 6, y - 91, dir * 10, 3); } else g.fillRect(x - 10, y - 97, 20, 9); });
      if (f.dir.ok === false && Math.floor(t * 6) % 2) { g.fillStyle = 'rgba(194,85,96,.35)'; g.fillRect(0, 0, W, H); } // the wrong way: the whole frame stutters
      for (let yy = 0; yy < H; yy += 3) R(g, 'rgba(0,0,0,.18)', 0, yy, W, 1); // scan lines
      g.font = '700 10px "Meridian Text",monospace'; g.fillStyle = wrongs.length ? '#c25560' : '#c9d2dc'; g.fillText((wrongs.length ? 'RECONSTRUCTION · ' + wrongs.length + ' DETAIL' + (wrongs.length > 1 ? 'S' : '') + ' WRONG' : 'RECONSTRUCTION'), 14, 22); g.fillStyle = '#c9d2dc'; g.fillText('CAM 2 · ' + X.hour(), W - 120, 22);
    } }; }
  const PROC = /\b(speed(ing|er)?|ran (a|the) (red|stop)|red light|stop sign|swerv|reckless|traffic stop|expired tag|no tag|plate|headlight out|taillight|tinted|DUI|drunk driv)/i;
  const PURSUIT = /fails to stop|pursuit|won't pull over|fled in a car|fleeing car|racing/i;
  function callEnd(o, done) {
    { const sh = X.shiftNo ? X.shiftNo() : 0, B = S.cutBud && S.cutBud.sh === sh ? S.cutBud : (S.cutBud = { sh, s: 0 }); if (B.s > ((S.calls || 0) < 4 ? 20 : 75)) { done && done(false); return; } B.s += 9; } // a scene budget per shift: call endings stop once the shift has had its share (recs 137, 199; story scenes always play)
    const sv = set(kindOf(o.at), o.at || 'call', null), me = cast(o.home ? '@you:off' : '@you', 1), them = o.who ? cast(o.who, 7) : null, col = o.good ? '253,186,116' : '96,140,220';
    const cut = [liveHere(o.at) ? liveShot(o.at) : { d: 3, cap: ['', (o.at || '').toUpperCase() + ' \u00b7 ' + X.hour()], capAt: .4, draw: (g, t) => { wide(g, sv, t / 3, 1.04, 1.12, them ? [[me.rest, 150, 1.6], [them.rest, 318, 1.6]] : [[me.rest, 200, 1.6]], .26); grade(g, col, Math.min(.14, t * .06)); } }];
    if (o.rebuild) cut.push(rebuildShot(sv, o.rebuild));
    else if (PURSUIT.test(o.title || '')) [['plate', '1 \u00b7 Lights and siren off'], ['mdt', '2 \u00b7 Tag and direction to dispatch'], ['report', '3 \u00b7 Write the pursuit report']].forEach(([k, txt]) => { const pic = insert(k); if (pic) cut.push({ d: 1.4, cap: ['Procedure', txt], capAt: .05, draw: (g, t) => insertShot(g, pic, t + .4) }); }); // a pursuit closes on pursuit steps, never a traffic stop's (item 11)
    else if (PROC.test(o.title || '')) [['mdt', '1 \u00b7 Run the plate'], ['license', '2 \u00b7 Check the license'], ['report', '3 \u00b7 Write it up']].forEach(([k, txt]) => { const pic = insert(k); if (pic) cut.push({ d: 1.4, cap: ['Procedure', txt], capAt: .05, draw: (g, t) => insertShot(g, pic, t + .4) }); }); // the routine, in order (rec 185)
    if (o.mine) { const th = thinkShot(sv, me, o.mine), d0 = th.draw; th.draw = (g, t) => { d0(g, t); grade(g, col, .06); }; cut.push(th); } // what you think of how it went
    if (them && o.close && o.close.line) cut.push(closingShot(sv, me, o.who, o.close)); // what they think of how it went
    cut.push({ d: 3.2, title: [o.good ? 'Cleared' : 'On record', o.title || '', ''], stamp: o.stamp && o.stamp[0], stampAt: .9, draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); g.globalAlpha = .55; g.drawImage(sv.bg, 0, 0); g.globalAlpha = 1; grade(g, col, .1); } });
    run(o.key, o.mood || 'resolve', cut, () => done());
  }

  // ---------- the car is a set (rec 174) ----------
  // the cruiser seen through its own windshield: you at the wheel, your partner beside you, the rear window behind
  // you with the street sliding away; in front, the dash glow, the laptop and (in the rain) the wipers. Painted once per
  // weather; per frame only the streetlights that slide past and the wipers move.
  let CAR = null;
  function carSet(wet) { BED = 'car'; BEDWET = !!wet; const key = wet ? 'w' : 'd'; if (CAR && CAR.key === key) return CAR;
    const [c, g] = C(W, H), fl = 214, L = { x: 150, y: 200, r: 200, col: '120,220,200', a: .26 };
    R(g, '#07090e', 0, 0, W, H); R(g, '#141820', 0, 0, W, 40); // the roof liner
    { const gr = g.createLinearGradient(0, 52, 0, 122); gr.addColorStop(0, '#0a1426'); gr.addColorStop(1, '#1c2436'); g.fillStyle = gr; g.fillRect(104, 52, 272, 70); } // the rear window, the street behind
    for (let x = 108; x < 372; x += 16) R(g, '#0d1220', x, 92 - ((x * 7) % 22), 12, 30 + ((x * 7) % 22)); // rooftops through the glass
    R(g, '#2a2f3a', 236, 52, 8, 70); // the cage between the seats and the back
    for (let x = 108; x < 372; x += 9) R(g, 'rgba(120,130,150,.25)', x, 52, 1, 70);
    const seat = (x) => { R(g, '#1b1f27', x - 46, 112, 92, 100); R(g, '#232833', x - 40, 104, 80, 14); R(g, '#12151b', x - 46, 204, 92, 10); };
    seat(170); seat(310);
    const [lc, lg] = C(W, H); glow(lg, 150, 214, 200, '120,220,200', .3); glow(lg, 240, 230, 140, '150,190,255', .28); // the dash and the laptop
    g.drawImage(lc, 0, 0);
    const [bc, bgx] = C(W, H); try { bgx.filter = 'blur(3px)'; } catch (e) {} bgx.drawImage(c, 60, 30, W * .7, H * .7, 0, 0, W, H); bgx.filter = 'none'; bgx.fillStyle = 'rgba(4,6,12,.5)'; bgx.fillRect(0, 0, W, H); glow(bgx, 60, 240, 300, '120,220,200', .2);
    const [fc, fg] = C(W, H); // in front of you: the dash, the laptop, the pillars, the top of the windshield
    { const gr = fg.createLinearGradient(0, 196, 0, H); gr.addColorStop(0, '#1d222c'); gr.addColorStop(1, '#090b10'); fg.fillStyle = gr; fg.beginPath(); fg.moveTo(0, 206); fg.quadraticCurveTo(240, 184, W, 206); fg.lineTo(W, H); fg.lineTo(0, H); fg.closePath(); fg.fill(); }
    R(fg, '#0c1016', 110, 214, 86, 30); for (let k = 0; k < 3; k++) { fg.strokeStyle = 'rgba(120,220,200,.8)'; fg.lineWidth = 2; fg.beginPath(); fg.arc(128 + k * 26, 230, 9, Math.PI, Math.PI * 2); fg.stroke(); } // the gauges
    R(fg, '#10141c', 214, 176, 56, 40); R(fg, '#9cc3ff', 218, 180, 48, 30); R(fg, '#3d8bff', 218, 180, 48, 6); for (let k = 0; k < 4; k++) R(fg, 'rgba(18,40,90,.7)', 222, 190 + k * 5, 20 + (k * 9) % 22, 2); // the laptop on its mount: the call card glowing
    poly(fg, '#06080c', [[0, 0], [70, 0], [26, 270], [0, 270]]); poly(fg, '#06080c', [[W, 0], [W - 70, 0], [W - 26, 270], [W, 270]]); R(fg, '#06080c', 0, 0, W, 22); // the pillars and the roof edge
    if (wet) for (let n = 0; n < 160; n++) { const x = (n * 53) % W, y = (n * 97) % 200 + 20; fg.fillStyle = 'rgba(200,220,255,.18)'; fg.fillRect(x, y, 1.5, 3 + (n % 4)); } // drops on the glass
    return (CAR = { key, c, bg: bc, light: lc, fg: fc, L, fl, wet, car: true }); }
  // above the car's frame on a tall phone (Journey23: it was an empty band): the headliner over your heads, its seams, the
  // dome light off, the two visors folded up and the light-bar switch panel with its one red and one blue lamp, meeting
  // the frame's roof edge at the bottom row; painted once
  let CUP = null; const carUp = () => { if (CUP) return CUP; const [c, g] = C(W, 120), gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, '#191d26'); gr.addColorStop(.8, '#10131a'); gr.addColorStop(1, '#06080c'); g.fillStyle = gr; g.fillRect(0, 0, W, 120);
    for (let x = 30; x < W; x += 60) R(g, 'rgba(0,0,0,.22)', x, 0, 1, 104); for (let y = 14; y < 100; y += 28) R(g, 'rgba(255,255,255,.025)', 0, y, W, 1); /* the headliner's seams */
    R(g, '#0c0f15', 206, 30, 68, 22); R(g, '#1a1f29', 208, 32, 64, 18); R(g, 'rgba(226,232,240,.08)', 212, 35, 56, 12); R(g, '#222834', 208, 32, 64, 1); /* the dome light, off */
    R(g, '#0b0e14', 196, 64, 88, 20); R(g, '#1d2330', 197, 65, 86, 1); for (let k = 0; k < 5; k++) R(g, '#151a24', 202 + k * 16, 70, 12, 9); R(g, '#7f1d1d', 207, 73, 3, 3); R(g, '#1e3a8a', 223, 73, 3, 3); glow(g, 208, 74, 7, '239,68,68', .25); glow(g, 224, 74, 7, '59,130,246', .25); /* the light-bar switches */
    for (const [x, f] of [[70, 1], [410, -1]]) { R(g, '#14181f', x - 64, 92, 128, 22); R(g, '#1f2430', x - 64, 92, 128, 1); R(g, '#0d1016', x + f * 40 - 6, 96, 12, 4); } /* the visors, folded up */
    R(g, '#06080c', 0, 114, W, 6); return (CUP = c); };
  // the street sliding past: a warm sweep across the whole frame every few seconds, and the lights in the rear window
  // pass 57: the passing light is one 240-wide band painted once and slid across (a new gradient over the whole frame before)
  let PASSB = null; const passing = (g, t) => { if (still()) return; const p = (t * .42) % 1, x = -200 + p * 900; if (!PASSB) { const [c, cg] = C(240, H), gr = cg.createLinearGradient(0, 0, 240, 0); gr.addColorStop(0, 'rgba(255,214,150,0)'); gr.addColorStop(.5, 'rgba(255,214,150,.09)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, 240, H); PASSB = c; } const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.drawImage(PASSB, x - 120, 0); g.globalCompositeOperation = op; };
  function carWide(g, st, t, cast) { g.drawImage(st.c, 0, 0);
    g.save(); g.beginPath(); g.rect(104, 52, 272, 70); g.clip(); for (let n = 0; n < 5; n++) { const u = ((t * .5 + n * .2) % 1), x = 120 + n * 52 + u * 30, y = 70 + u * 24, r = 2 + u * 5; g.fillStyle = 'rgba(255,214,150,' + (.7 * (1 - u)) + ')'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); // streetlights falling away behind you
    const idle = !still(); cast.forEach(([s, x, sc], i) => stand(g, s, x, st.fl + 20, sc, st.L, idle ? Math.max(0, Math.sin(t * 1.7 + i * 2.3)) * .4 * sc + Math.abs(Math.sin(t * 9)) * .25 : 0, 0)); // the road under you
    g.drawImage(st.fg, 0, 0);
    if (st.wet && !still()) { for (let n = 0; n < 22; n++) { const x = (n * 89) % W, y = ((t * (22 + (n % 5) * 9) + n * 41) % 200) + 20; R(g, 'rgba(210,225,250,.3)', x, y, 1.5, 5); R(g, 'rgba(210,225,250,.12)', x, y - 9, 1, 9); } } /* drops running down the glass */
    if (st.wet && !still()) { const a = Math.sin(t * 2.6) * .9; for (const ox of [150, 330]) { g.save(); g.translate(ox, 262); g.rotate(a - .2); R(g, '#0a0c10', -3, -150, 5, 150); g.restore(); } } // the wipers
    passing(g, t); }
  // a quiet beat in the cruiser: the partner scene's opening lines, played in the car, then the talk goes on as usual
  function ride(o, done) {
    const key = o.key; if (key && (S.cutSeen || {})[key]) { done(false, 0); return; }
    const sv = carSet(!!o.wet), me = cast('@you', 1), them = o.who ? cast(o.who, 7) : null, ls = openLines({ say: o.lines || [] });
    if (!ls.length || !them) { done(false, 0); return; }
    const cut = [{ d: 3.4, ride: 1, cap: ['', 'UNIT ' + (S.cs || '') + ' · ' + X.hour()], capAt: .5, draw: (g, t) => carWide(g, sv, t, [[me.rest, 170, 1.6], [them.rest, 310, 1.6]]) }];
    const two = [[me.rest, 170, 1.6], [them.rest, 310, 1.6]]; stage(ls, sv, me, them, false, passing).forEach((x) => { if (x.cap && x.cap[0] === '') x.draw = (g, t) => carWide(g, sv, t + 3.4, two); cut.push(x); }); // narration stays in the car
    run(key, o.mood || 'resolve', cut, (shown) => done(shown, ls.length)); }
  // ---------- graduation (owner's call, 2026-11-29: a graduation cinematic, as cinematic as the opening) ----------
  // Cut to "Badge Day" (gradscore.js): 80 bpm, one bar three seconds, every shot a whole number of bars, the badge pinned
  // on the score's impact and the title on its last motif. Painted once per piece; only the light, the people and the
  // camera move. o: { cs, name, line (Castillo's), reel: [[icon, text]] }
  const GB = 3, DRESS = { shirt: '#1b2a4a', pants: '#141f38', hat: 'cap', hatCol: '#0f1830', patch: '#d4a537' };
  let GSPR = new Map(); const folk = (look, d, k) => { const key = k + '|' + d; if (GSPR.has(key)) return GSPR.get(key); let s = null; try { s = sprite(fromLook(look), d, 0, false); } catch (e) {} GSPR.set(key, s); return s; }; // the crowd's own cache, so 40 extra faces never push the city's people out of SPR
  const cadetL = (i) => ({ kit: DRESS, ph: 11 + i * 7, sex: i % 3 === 1 ? 'f' : 'm', skin: ['#f1c9a5', '#c68e63', '#7a4b2a', '#e0b48f', '#a26a42'][i % 5] });
  const famL = (i) => ({ ph: 101 + i * 13, shirt: ['#c0392b', '#2980b9', '#16a085', '#8e44ad', '#d35400', '#ecf0f1', '#f1c40f'][i % 7], pants: ['#3b4a5c', '#2c3e50', '#5d4037'][i % 3], skin: ['#f1c9a5', '#e0b48f', '#c68e63', '#a26a42', '#7a4b2a', '#5a3620'][i % 6] });
  let GR = null;
  function gradSets() { if (GR) return GR; const out = {};
    { const [c, g] = C(W + 80, H), gr = g.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, '#1d2b4d'); gr.addColorStop(.55, '#b86b5a'); gr.addColorStop(1, '#f6c58a'); g.fillStyle = gr; g.fillRect(0, 0, W + 80, 180); // dawn
      glow(g, 420, 150, 140, '255,214,150', .55); g.fillStyle = '#ffe3b0'; g.beginPath(); g.arc(420, 160, 16, 0, 7); g.fill();
      const r = seeded('gradsky'); g.fillStyle = '#3a3552'; for (let x = 0; x < W + 80; x += 18 + Math.floor(r() * 16)) { const h = 30 + r() * 70; g.fillRect(x, 180 - h, 16 + r() * 12, h); } // the city behind, in the haze
      g.fillStyle = 'rgba(246,197,138,.25)'; g.fillRect(0, 120, W + 80, 60);
      R(g, '#cfc6b2', 150, 92, 240, 96); R(g, '#e7dfcc', 140, 84, 260, 10); g.fillStyle = '#e7dfcc'; g.beginPath(); g.moveTo(140, 84); g.lineTo(270, 52); g.lineTo(400, 84); g.fill(); // the courthouse
      for (let i = 0; i < 8; i++) { R(g, '#f1ead8', 160 + i * 30, 96, 10, 84); R(g, '#b8ad95', 167 + i * 30, 96, 3, 84); } R(g, '#b8ad95', 140, 180, 260, 6); R(g, '#a79c84', 130, 186, 280, 6); R(g, '#968b74', 120, 192, 300, 6);
      g.font = '800 9px "Meridian",sans-serif'; g.fillStyle = '#6b6250'; g.fillText('PORT MERIDIAN HALL OF JUSTICE', 196, 80);
      const fl = g.createLinearGradient(0, 198, 0, H); fl.addColorStop(0, '#b9a98e'); fl.addColorStop(1, '#6f6352'); g.fillStyle = fl; g.fillRect(0, 198, W + 80, H - 198);
      g.strokeStyle = 'rgba(80,70,55,.35)'; for (let k = -12; k < 14; k++) { g.beginPath(); g.moveTo(270 + k * 18, 198); g.lineTo(270 + k * 60, H); g.stroke(); } for (let y = 204; y < H; y += 10 + (y - 198) * .3) R(g, 'rgba(80,70,55,.3)', 0, y, W + 80, 1);
      [70, 470].forEach((x) => R(g, '#d6d3cc', x, 60, 3, 140)); out.dawn = c; }
    { const [c, g] = C(W, H); g.drawImage(out.dawn, -40, -30); g.fillStyle = 'rgba(10,14,26,.25)'; g.fillRect(0, 0, W, H); // the ceremony, from the back of the rows
      R(g, '#2b3550', 100, 150, 280, 16); R(g, '#3a4666', 100, 146, 280, 5); R(g, '#1b2a4a', 130, 90, 220, 30); R(g, '#d4a537', 130, 90, 220, 2); R(g, '#d4a537', 130, 118, 220, 2);
      g.font = '800 10px "Meridian",sans-serif'; g.fillStyle = '#d4a537'; g.textAlign = 'center'; g.fillText('PORT MERIDIAN POLICE ACADEMY', 240, 104); g.font = '700 8px "Meridian Text",sans-serif'; g.fillStyle = '#e8edf5'; g.fillText('CLASS 26-10 · GRADUATION', 240, 114); g.textAlign = 'left';
      R(g, '#4a3626', 228, 128, 24, 22); R(g, '#5a4430', 224, 124, 32, 6); glow(g, 240, 136, 26, '212,165,55', .25); g.fillStyle = '#d4a537'; g.beginPath(); g.arc(240, 138, 4, 0, 7); g.fill(); // the podium and its seal
      for (let i = 0; i < 6; i++) { const s = folk(famL(i), 0, 'fam' + i); if (s) g.drawImage(s, 18 + (i % 3) * 22 - 24 * .9 + (i > 2 ? 400 : 0), 150 - 61 * .9, 48 * .9, 64 * .9); } // families at the sides
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = folk(cadetL(r * 9 + i), 4, 'cad' + (r * 9 + i)), sc = .7 + r * .18, x = 40 + i * 50 + (r % 2) * 20 - r * 6, y = 200 + r * 28; if (s) g.drawImage(s, x - 24 * sc, y - 61 * sc, 48 * sc, 64 * sc); } // the class, in dress blues
      out.wide = c; }
    { const [c, g] = C(W, H); g.fillStyle = '#0d1424'; g.fillRect(0, 0, W, H); R(g, '#1b2a4a', 0, 0, W, 170); for (let x = 0; x < W; x += 24) R(g, 'rgba(255,255,255,.04)', x, 0, 10, 170); // the stage: a curtain, the boards
      glow(g, 240, 60, 60, '212,165,55', .18); g.fillStyle = '#d4a537'; g.beginPath(); g.moveTo(240, 30); g.lineTo(262, 40); g.lineTo(262, 62); g.quadraticCurveTo(260, 84, 240, 94); g.quadraticCurveTo(220, 84, 218, 62); g.lineTo(218, 40); g.closePath(); g.fill(); g.fillStyle = '#1b2a4a'; g.beginPath(); g.arc(240, 60, 10, 0, 7); g.fill();
      const fl = g.createLinearGradient(0, 170, 0, 210); fl.addColorStop(0, '#5a4430'); fl.addColorStop(1, '#3a2a1e'); g.fillStyle = fl; g.fillRect(0, 170, W, 40); for (let x = 0; x < W; x += 30) R(g, 'rgba(0,0,0,.2)', x, 170, 1, 40); R(g, '#241a12', 0, 208, W, 4);
      out.stage = c; }
    { const [c, g] = C(W, H); try { g.filter = 'blur(4px)'; } catch (e) {} g.drawImage(out.stage, -120, -60, W * 1.5, H * 1.5); g.filter = 'none'; g.fillStyle = 'rgba(4,6,12,.35)'; g.fillRect(0, 0, W, H); const r = seeded('grcu');
      for (let k = 0; k < 14; k++) { const x = r() * W, y = 20 + r() * 150, rr = 6 + r() * 14; glow(g, x, y, rr, k % 3 ? '255,214,150' : '212,165,55', .22 + r() * .2); } glow(g, 240, 40, 220, '255,226,170', .12); out.cu = c; } // the stage out of focus: the lights become warm discs
    return (GR = out); }
  // the badge: a brass shield, the city's seal in the middle
  const badge = (g, x, y, s, shine) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8a6a1c'; g.beginPath(); g.moveTo(0, -22); g.lineTo(18, -14); g.lineTo(18, 4); g.quadraticCurveTo(16, 20, 0, 28); g.quadraticCurveTo(-16, 20, -18, 4); g.lineTo(-18, -14); g.closePath(); g.fill();
    g.fillStyle = '#d4a537'; g.beginPath(); g.moveTo(0, -19); g.lineTo(15, -12); g.lineTo(15, 3); g.quadraticCurveTo(13, 17, 0, 24); g.quadraticCurveTo(-13, 17, -15, 3); g.lineTo(-15, -12); g.closePath(); g.fill(); g.fillStyle = '#1b2a4a'; g.beginPath(); g.arc(0, 2, 7, 0, 7); g.fill(); g.fillStyle = '#d4a537'; g.fillRect(-1, -4, 2, 12); g.fillRect(-5, 1, 10, 2);
    g.fillStyle = 'rgba(255,248,220,.7)'; g.fillRect(-12, -10, 3, 14); if (shine > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,200,' + shine + ')'; g.beginPath(); g.moveTo(8, -16); g.lineTo(10, -8); g.lineTo(18, -6); g.lineTo(10, -4); g.lineTo(8, 4); g.lineTo(6, -4); g.lineTo(-2, -6); g.lineTo(6, -8); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; } g.restore(); };
  function graduation(o, done) {
    const key = 'grad'; if (mode() === 'off') { done(false); return; }
    const S2 = gradSets(), sv = { bg: S2.cu }, me = cast('@you:grad', 1), ok2 = cast('okonkwo', 7), cas = cast('castillo', 7), name = o.name || S.cs || 'Cadet';
    const flags = (g, t, dx) => [70, 470].forEach((x, i) => { for (let c = 0; c < 22; c++) { const y = 62 + Math.sin(t * 3 + c * .45 + i) * (c * .12); g.fillStyle = c < 9 ? '#1b2a4a' : c % 2 ? '#e8edf5' : '#b3243a'; g.fillRect(x + 3 + c + dx, y + (c < 9 ? 0 : 0), 1, 12); } });
    const birds = (g, t) => { g.fillStyle = '#2a2740'; for (let k = 0; k < 5; k++) { const x = (k * 97 + t * 26) % (W + 40) - 20, y = 40 + k * 9 + Math.sin(t * 2 + k) * 3, f = Math.sin(t * 9 + k) > 0 ? 2 : -1; g.fillRect(x, y, 3, 1); g.fillRect(x - 2, y + f, 2, 1); g.fillRect(x + 3, y + f, 2, 1); } };
    const reel = (o.reel || []).slice(0, 3); while (reel.length < 3) reel.push(['📻', 'Calls answered, by the book.']);
    const caps = Array.from({ length: 26 }, (_, i) => ({ x: 30 + (i * 37) % 420, v: 150 + (i * 53) % 90, s: (i % 5) * .6 - 1.2, d: (i % 7) * .06 }));
    const cut = [
      { d: 2 * GB, cap: ['', 'JUSTICE PLAZA · GRADUATION DAY · 0800 HOURS'], capAt: .8, draw: (g, t) => { const k = ease(Math.min(1, t / 6)); g.drawImage(S2.dawn, -k * 40, 0); flags(g, t, -k * 40); birds(g, t); if (t < 1) { g.fillStyle = 'rgba(2,4,9,' + (1 - t) + ')'; g.fillRect(0, 0, W, H); } } },
      { d: 2 * GB, cap: ['', 'Port Meridian Police Academy, Class 26-10. Families in folding chairs. One very curious cat.'], capAt: .6, draw: (g, t) => { const z = 1.16 - .12 * ease(Math.min(1, t / 6)); g.save(); g.translate(W / 2, H * .7); g.scale(z, z); g.translate(-W / 2, -H * .7); g.drawImage(S2.wide, 0, 0); g.restore(); grade(g, '255,214,150', .06); } },
      { d: 2 * GB, cap: ['Lt. Femi Okonkwo', 'Today you stop being cadets. This city trusted you with its streets. Now it trusts you with its people.'], draw: (g, t) => { const [s, bob] = acting(ok2, 'Today you stop being cadets.', t, .3); closeUp(g, sv, s, t, .05, 1, { bob }); R(g, '#1f2937', 300, 150, 3, 80); R(g, '#111827', 296, 146, 11, 8); grade(g, '255,214,150', .05); } },
      { d: GB, cap: ['Lt. Femi Okonkwo', 'Cadet ' + name + '.'], capAt: 99, draw: (g, t) => { g.fillStyle = '#04060c'; g.fillRect(0, 0, W, H); const txt = 'CADET ' + String(name).toUpperCase(), n = Math.min(txt.length, Math.floor(Math.max(0, t - .3) * 14)); g.font = '900 26px "Meridian",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#d4a537'; g.fillText(txt.slice(0, n), W / 2, H / 2 + 8); g.textAlign = 'left'; glow(g, W / 2, H / 2, 160, '212,165,55', .08 * Math.min(1, t)); } },
      { d: GB, think: 1, cap: ['You · thinking', 'Breathe. Stand up. Walk.'], draw: (g, t) => { closeUp(g, sv, me.rest, t, .12, -1, { bob: Math.sin(t * 1.4) * .15 }); grade(g, '255,214,150', .05); } },
      { d: 2 * GB, steps: 3.5, stepsTo: 5.3, draw: (g, t) => { g.drawImage(S2.stage, 0, 0); const k = Math.min(1, t / 5.4), x = 40 + 300 * k, step = k < .98 ? walkOf(me, Math.floor(t * 7)) : me.rest; glow(g, x, 150, 70, '255,240,210', .3); if (step) stand(g, step, x, 196, 1.9); if (cas.rest) stand(g, cas.rest, 380, 196, 1.9);
          g.fillStyle = '#070a12'; for (let i = 0; i < 12; i++) { const hx = ((i * 52 - t * 18) % 560 + 560) % 560 - 40; g.beginPath(); g.ellipse(hx, 262, 17, 22, 0, 0, 7); g.fill(); } } }, // you cross the stage; heads in the front row pass the lens
      { d: GB, fx: [[1.5, 'pin']], draw: (g, t) => { g.fillStyle = '#1b2a4a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 6) R(g, 'rgba(0,0,0,.08)', 0, y, W, 2); R(g, '#d4a537', 230, 0, 4, H); [60, 150, 240].forEach((y) => { g.fillStyle = '#c9a43a'; g.beginPath(); g.arc(232, y, 5, 0, 7); g.fill(); }); // the chest of your dress blues
          const pin = Math.min(1, t / 1.5), hx = 470 - 292 * ease(pin) + (t > 1.9 ? (t - 1.9) * 260 : 0); badge(g, 150 + (1 - ease(pin)) * 160, 120, 3.2, t > 1.5 && t < 2.3 ? (1 - Math.abs(t - 1.8) / .5) : 0); const hy = 112; g.fillStyle = '#22355e'; g.fillRect(hx + 70, hy - 8, 200, 50); R(g, '#d4a537', hx + 70, hy - 8, 3, 50); R(g, '#e8edf5', hx + 62, hy - 6, 9, 46); g.fillStyle = '#5a3620'; g.beginPath(); g.ellipse(hx + 40, hy + 16, 30, 20, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(hx + 8 - k * 2, hy + 2 + k * 9, 14, 4.5, 0, 0, 7); g.fill(); } g.fillStyle = '#6e4428'; g.beginPath(); g.ellipse(hx + 14, hy - 6, 16, 5, -.3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,180,.25)'; g.fillRect(hx + 20, hy + 2, 40, 3); /* Castillo's hand, sleeve and cuff */ } }, // the pin goes in on the score's impact
      { d: GB, draw: (g, t) => { const z = 1.25 + .06 * ease(Math.min(1, t / 3)); g.save(); g.translate(W / 2, 196); g.scale(z, z); g.translate(-W / 2, -196); g.drawImage(S2.stage, 0, 0); glow(g, 245, 150, 90, '255,240,210', .32); if (me.rest) stand(g, me.rest, 214, 196, 1.9); if (cas.rest) stand(g, cas.rest, 276, 196, 1.9); g.restore(); grade(g, '255,214,150', .05); } }, // the handshake, in the one light on the stage
      { d: 2 * GB, cap: [(X.who('castillo') || {}).name || 'Sgt. Castillo', o.line || 'You did it right when it was slow and when nobody was watching. Keep doing that.'], draw: (g, t) => { const [s, bob] = acting(cas, o.line || '', t, .3); closeUp(g, sv, s, t, .07, 1, { bob, ots: backOf(me, 5) }); grade(g, '255,214,150', .06); } },
      { d: 2 * GB, cap: ['', 'Class dismissed.'], capAt: .2, draw: (g, t) => { const tilt = Math.max(0, t - 1.6) * 26; g.save(); g.translate(0, tilt); g.drawImage(S2.dawn, -20, -60); g.fillStyle = 'rgba(10,14,26,.15)'; g.fillRect(0, -60, W, H + 60);
          for (let i = 0; i < 9; i++) { const s = folk(cadetL(i), 0, 'cadf' + i); if (s) g.drawImage(s, 30 + i * 50 - 24 * 1.4, 270 - 61 * 1.4, 48 * 1.4, 64 * 1.4); }
          caps.forEach((c) => { const tt = Math.max(0, t - .5 - c.d), y = 190 - c.v * tt + 60 * tt * tt, x = c.x + c.s * tt * 20; if (tt <= 0) return; g.save(); g.translate(x, y); g.rotate(tt * 3 + c.s); g.fillStyle = '#0f1830'; g.fillRect(-11, -6, 22, 7); g.fillStyle = '#e8edf5'; g.fillRect(-12, -7, 24, 2); g.fillStyle = '#05070c'; g.fillRect(-9, 1, 18, 3); g.fillStyle = '#d4a537'; g.fillRect(-2, -5, 4, 4); g.fillRect(-11, 0, 22, 1); g.restore(); });
          g.restore(); for (let k = 0; k < 40; k++) { const tt = (t * .35 + k * .07) % 1; g.fillStyle = k % 3 ? 'rgba(212,165,55,.9)' : 'rgba(255,255,255,.85)'; g.fillRect((k * 61) % W + Math.sin(t * 2 + k) * 6, tt * H, 2, 3); } } }, // caps up; the camera follows them into the sky
      ...reel.map(([ic, txt], i) => ({ d: GB, fx: [[.1, 'paper']], cap: ['Your reel', txt], capAt: .3, draw: (g, t) => { const sky = skyline(X.district(i % 5), true); g.fillStyle = '#0b1220'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2 - 10); g.rotate((i - 1) * .05 + Math.sin(t * .6) * .01); R(g, '#f4f1ea', -130, -84, 260, 168); g.drawImage(sky.c, 60, 40, 300, 160, -120, -76, 240, 128); g.fillStyle = 'rgba(255,220,160,.18)'; g.fillRect(-120, -76, 240, 128); try { paint(g, iconFor(ic) || 'sparkle', -14, 58, 28); } catch (e) {} g.restore(); } })), // three moments from your own save, as photographs
      { d: 4 * GB, title: ['Officer', String(o.cs || S.cs || ''), 'Port Meridian Police Department'], stamp: 'SWORN', stampAt: 6.8, draw: (g, t) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); const k = Math.min(1, t / 1.5); glow(g, W / 2, 60, 220, '212,165,55', .22 * k); badge(g, W / 2, 52, 1.2 + .15 * ease(k), t > 1.2 && t < 2.2 ? 1 - Math.abs(t - 1.7) * 2 : 0); if (t > 9.5) { g.fillStyle = 'rgba(5,8,15,' + Math.min(1, (t - 9.5) / 2.5) + ')'; g.fillRect(0, 0, W, H); } } }];
    BED = 'crowd'; run(key, '@grad_cue', cut, (shown) => { GR = null; GSPR = new Map(); done(shown); }); // played once a career: its sets and crowd (about 3 MB) are let go when it ends
  }
  const _poses = (id) => ['rest'].concat(Object.keys(GP)).map((k) => (k === 'rest' ? body(id, 7) : body(id, 7, GP[k]))); // for the pose gallery test
  // the car, held still behind a conversation (item 9): the first car talk's question is asked inside the cruiser, so the
  // interior stays on screen under the dialogue box until the talk ends. Returns a close function.
  function carHold(who, wet) { const sv = carSet(!!wet), me = cast('@you', 1), them = who ? cast(who, 7) : null, el = document.createElement('div'); el.className = 'brief sc carHold on'; el.style.zIndex = 17;
    el.innerHTML = '<div class="bfBars t"></div><canvas class="bfCv" width="' + W + '" height="' + H + '"></canvas><div class="bfBars b"></div>'; const g = el.querySelector('canvas').getContext('2d'); g.imageSmoothingEnabled = false;
    let raf = 0, t0 = performance.now(); const draw = (now) => { carWide(g, sv, 3.4 + (now - t0) / 1000, [[me.rest, 170, 1.6]].concat(them ? [[them.rest, 310, 1.6]] : [])); raf = requestAnimationFrame(draw); }; document.body.appendChild(el); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); el.classList.add('out'); setTimeout(() => el.remove(), 500); }; }
  // ---------- the scene stage (owner's call, 2026-12-19: "like Pokemon, the scene changes to better show characters") ----------
  // Starting a call or a conversation wipes from the street to a stage: a painted backdrop that fits the place (the sets
  // above, painted once per place and hour band and cached), the people drawn large in a two-shot (the speaker lit and a
  // little larger, you and your partner on the near side), the street's own looks, hour and weather. One wipe in (about
  // 0.4 s, quick talks 0.2 s) with a swish and a duck that lands on the beat, one wipe out (0.3 s). It draws at 15 fps
  // (breathing only) and covers the street, which keeps running underneath but isn't drawn (covered()).
  // o: { kind, at, who (the person you came for), pt (partner id), wet, day, quick }
  let STG = null; const LIFTMAX = 118, LIFTEASY = 80; // how far the stage camera may tilt above the dialogue card, and from where the cast steps back
  const upOf = (sv, kind) => (BDM && BDM.upOf ? BDM.upOf(sv, kind) : null); // above a hand-made set, on a tall phone (backdrop.js)
  // the floor below a tilted frame: the set's last rows drawn long, shaded; once per set and 8 px of lift
  const LOW = new WeakMap(); function lowOf(sv, L) { L = Math.ceil(L / 8) * 8; let m = LOW.get(sv); if (!m) LOW.set(sv, (m = {})); if (m[L]) return m[L]; const [c, g] = C(W, L); g.imageSmoothingEnabled = false; g.drawImage(sv.c, 0, H - 6, W, 6, 0, 0, W, L);
    const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, 'rgba(5,7,13,0)'); gr.addColorStop(1, 'rgba(5,7,13,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, L); return (m[L] = c); }
  function stageOpen(o) { KIDS.clear(); /* stand-in speakers ('caller') are someone new each scene */
    if (STG) STG.close(true); if (live) return null; const car = o.kind === 'car'; let sv0 = null; if (!car && o.place) { try { sv0 = backdrop(o.place); } catch (e) { try { console.error('backdrop', e); } catch (x) {} } if (sv0) { BED = o.kind || 'plaza'; BEDWET = !!o.wet; } } /* the real place at this hour and in this weather (backdrop.js) */
    const sv = car ? carSet(!!o.wet) : sv0 || set(o.kind || 'plaza', o.at || o.kind || 'stage', null, !!o.day);
    // who else is really there (incident.js): drawn once into the set, in the middle distance, in two poses that take turns
    // who else is really there (incident.js), in the middle distance at the edges of the set. Drawn live, so the one who
    // speaks acts the line like anyone else (a gesture, the mouth, a lift) and the rest take turns between two poses
    const XS = () => (innerHeight > innerWidth ? [262, 190, 240, 290, 176] : [430, 104, 400, 128, 456]), xs = (o.extra || []).slice(0, 5).map(([id, pz, as, gun], i) => ({ a: cast(id, i % 2 ? 1 : 7), id, pz, as: as || id, gun, x: XS()[i] })).filter((e) => e.a && e.a.rest);
    const me = cast('@you', 1), them = o.who ? cast(o.who, 7) : null, pt = o.pt ? cast(o.pt, 1) : null, el = document.createElement('div');
    el.className = 'brief sc stage' + (o.quick ? ' quick' : '') + ' k-' + (o.kind || 'plaza'); el.style.zIndex = 17;
    const up = car ? carUp() : sv.up || upOf(sv, o.kind || 'plaza'); /* what is above the frame on a tall phone: every set has one, never an empty band */
    el.innerHTML = (up ? '<canvas class="stgUp" width="' + W + '" height="120"></canvas>' : '') + '<div class="bfBars t"></div><canvas class="bfCv" width="' + W + '" height="' + H + '"></canvas><div class="bfBars b"></div><i class="stgEdge"></i>'; const g = el.querySelector('.bfCv').getContext('2d'); g.imageSmoothingEnabled = false; const ug = up ? el.querySelector('.stgUp').getContext('2d') : null; if (ug) { ug.drawImage(up, 0, 0); if (o.fog && !sv0) { ug.fillStyle = 'rgba(196,204,214,.3)'; ug.fillRect(0, 0, W, 120); } } /* above the frame on a tall phone: the same place */
    let raf = 0, last = 0, spk = o.who || null, front = o.who || null, prev = null, frT = -1e9, dead = false, ln = '', lnT = 0, rx = { id: null, k: '', t: 0 }; const t0 = performance.now(), acts = {};
    // optimization: while none of them is speaking or reacting, they are baked into the set (two copies, one per pose), one image a frame
    const xActs = () => front !== (o.who || null) || performance.now() - frT < 420 || xs.some((e) => e.as === spk || rx.id === e.as), XC = [], xComp = (f) => XC[f] || (XC[f] = (() => { const [cc, cg] = C(W, H); cg.imageSmoothingEnabled = false; cg.drawImage(sv.c, 0, 0); xs.forEach((e) => { const s2 = e.pz && f && GP[e.pz] ? poseOf(e.a, e.pz) : e.a.rest; stand(cg, s2, e.x, sv.fl - 4, 1.05, sv.L, 0, 0); if (e.gun) pistolAt(cg, e.x, sv.fl - 4, 1.05, e.gun); }); return Object.assign({}, sv, { c: cc }); })());
    const xOf = (id) => xs.find((e) => e.as === id || e.a.id === id), actor = (id) => (id === '@you' ? me : id === o.who ? them : id === o.pt ? pt : (xOf(id) || {}).a || null), act = (a, id, now) => { /* the speaker acts the line: a gesture on its beats, the mouth on its syllables, a lift while the words come; a listener reacts (a nod, hands up, a flinch) */
      if (still()) return [a.rest, 0, 0]; const T = (now - lnT) / 1000; if (rx.id === id && now >= rx.t && now - rx.t < 900) { const k = (now - rx.t) / 900; if (rx.k === 'nod') return [a.rest, -Math.sin(k * Math.PI * 2) * .9 * (1 - k), 0]; if (rx.k === 'flinch') return [a.rest, 0, Math.sin(k * 40) * 3 * (1 - k)]; if (rx.k === 'hands') return [poseOf(a, 'hands') || a.rest, 0, 0]; }
      if (id !== spk || !ln) return [a.rest, 0, 0]; const [s1, bob] = acting(a, ln, T, 0); return [s1 || a.rest, bob, 0]; };
    // opposite you: the one you came for until another who is there speaks; then they swap places (0.4 s slide)
    const people = (now) => { const tall = innerHeight > innerWidth, L = [], P1 = (a, id, x, sc, dy) => { if (!a) return; const [s1, eb, ex] = act(a, id, now); L.push([s1, x, sc, null, eb, ex, dy, undefined, id]); }, FX0 = car ? 310 : tall ? 304 : 330, fr = !car && front !== (o.who || null) ? xOf(front) : null, k = still() ? 1 : ease(Math.min(1, (now - frT) / 400)), mv = (a0, a1) => a0 + (a1 - a0) * k, big = (id) => (spk === id || !spk || spk === 'narr' ? (kidOf(id) ? 1.68 : 1.85) : 1.6) /* a child's lift is smaller, so they still stand a head below the adults */, gun = (g2) => { if (g2) L[L.length - 1][7] = g2; };
      if (!car && xActs()) { const f = Math.floor(Math.max(0, (now - t0) / 1000) * 1.6) & 1; xs.forEach((e) => { if (e === fr) return; const was = e.as === prev && k < 1; if (e.as === spk || rx.id === e.as || was) { P1(e.a, e.as, was ? mv(FX0, e.x) : e.x, was ? mv(1.85, 1.2) : 1.2, was ? mv(0, -24) : -24); gun(e.gun); return; } L.push([e.pz && f && GP[e.pz] ? poseOf(e.a, e.pz) : e.a.rest, e.x, 1.05, null, 0, 0, -24, e.gun]); });
        if (fr && them) { const was = prev === (o.who || null) && k < 1; P1(them, o.who, was ? mv(FX0, fr.x) : fr.x, was ? mv(1.6, 1.2) : 1.2, was ? mv(0, -24) : -24); } } /* behind the near people: drawn first */ /* a phone held upright shows the middle of the stage: the people stand closer */ if (pt) P1(pt, o.pt, car ? 0 : tall ? 162 : 74, spk === o.pt ? 1.75 : 1.5); P1(me, '@you', car ? 170 : tall ? 216 : 150, spk === '@you' ? 1.8 : 1.6);
      if (fr) { P1(fr.a7 || (fr.a7 = cast(fr.id, 7)), fr.as, mv(fr.x, FX0), mv(1.2, big(fr.as)), mv(-24, 0)); gun(fr.gun); } else if (them) { const e0 = prev && prev !== o.who && k < 1 ? xOf(prev) : null; P1(them, o.who, e0 ? mv(e0.x, FX0) : FX0, e0 ? mv(1.2, big(o.who)) : big(o.who), e0 ? mv(-24, 0) : 0); } return L.filter((x) => x[0] && x[1] > 0); };
    // a phone held upright: the stage reaches down to the top of the dialogue box (measured twice a second, not every frame)
    // sideways or desktop: the camera tilts down until feet stand above the box (owner: the card hid their legs)
    let fitT = 0, lift = 0, liftTo = 0; const FEET = { y: null, top: null }; const fit = (now) => { if (now - fitT < (document.querySelector('#dlg:not([hidden]) .dlgPanel.dlgChoice') ? 120 : 500)) return; fitT = now; /* choices coming up re-measure within 0.12 s */ const cv = el.querySelector('.bfCv'); if (innerHeight <= innerWidth) { if (cv.style.height) { cv.style.height = ''; el.style.removeProperty('--cvb'); } const r = cv.getBoundingClientRect(), p = !car && document.querySelector('#dlg:not([hidden]) .dlgPanel'), pr = p && p.getBoundingClientRect(), k = r.height / H, feet = r.top + (sv.fl + 24) * 1.06 * k - (1.06 - 1) * H / 2 * k; liftTo = pr && pr.height && pr.left < r.left + r.width * .8 && pr.right > r.left + r.width * .1 ? Math.max(0, Math.min(LIFTMAX, Math.ceil((feet - pr.top + 10) / k))) : 0; FEET.y = Math.round(feet - liftTo * k); FEET.top = pr ? Math.round(pr.top) : null; return; } const top = cv.getBoundingClientRect().top, p = document.querySelector('#dlg:not([hidden]) .dlgPanel'), bot = p ? p.getBoundingClientRect().top - 6 : innerHeight * .62, h = Math.round(Math.max(innerWidth * .75, Math.min(innerWidth * 1.7, bot - top))); if (cv.style.height !== h + 'px') { cv.style.height = h + 'px'; el.style.setProperty('--cvb', (top + h - 1) + 'px'); } };
    let errs = 0; const draw = (now) => { if (dead) return; raf = requestAnimationFrame(draw); if (now - last < (ctl.mo ? 32 : 66)) return; /* a moment on the stage (moment.js) plays at 30 fps */ last = now; try { draw1(now); errs = 0; } catch (e) { try { console.error('stage', e); } catch (x) {} if (++errs >= 3) ctl.close(true); } }; /* a stage that can't paint gives the street back instead of a black screen (owner's report, 2026-12-20) */
    const draw1 = (now) => { fit(now); const t = (now - t0) / 1000; if (lift !== liftTo) lift = still() || Math.abs(liftTo - lift) < 1.5 ? liftTo : Math.round(lift + (liftTo - lift) * .35);
      let moS = false; const MO = (pp) => { if (!ctl.mo) return pp; let m = null; try { m = ctl.mo(now, pp); } catch (e) {} g.save(); moS = true; if (m) { g.translate(W / 2, H / 2); g.scale(m.z, m.z); g.translate(-m.x, -m.y); } return pp; }; /* a moment's camera: a gentle push toward two people on the set (moment.js) */ if (car) { carWide(g, sv, 3.4 + t, MO(people(now))); if (moS) { if (ctl.moAfter) try { ctl.moAfter(g, now); } catch (e) {} g.restore(); } } else { if (lift) { g.save(); g.translate(0, -lift); } const ck = lift > LIFTEASY ? Math.max(.8, 1 - (lift - LIFTEASY) / 190) : 1, pp = people(now); if (ck < 1) pp.forEach((e) => { e[2] *= ck; }); MO(pp); /* a tall choice card (desktop, 1280x720 to 1366x768): the camera tilts further and the cast steps back a little, so feet clear the card and heads stay in the frame */ wide(g, xs.length && !xActs() ? xComp(Math.floor(Math.max(0, t) * 1.6) & 1) : sv, t, 1.06, 1.06, pp, 0, false); if (moS) { if (ctl.moAfter) try { g.translate(W / 2, H / 2); g.scale(1.06, 1.06); g.translate(-W / 2, -H / 2); ctl.moAfter(g, now); } catch (e) {} g.restore(); } if (lift) { g.restore(); g.drawImage(lowOf(sv, lift), 0, H - lift); } } if (o.wet && !car && !(o.place && o.place.inside)) { rainOn(g, t, !!o.storm, !!sv0); if (ug) { ug.drawImage(up, 0, 0); rainOn(ug, t, !!o.storm, !!sv0); } } /* from the top of the screen */ if (o.fog && !car && !sv0) { g.fillStyle = 'rgba(196,204,214,.3)'; g.fillRect(0, 0, W, H); } }; /* fog and the hour are painted into a real place's set */ // the stage reaches down to the box on a phone (fit); any sliver left takes the floor tone set in CSS // the street's own weather
    document.body.appendChild(el); document.body.classList.add('stageOn'); raf = requestAnimationFrame(draw); requestAnimationFrame(() => el.classList.add('on')); if (X.swish) X.swish(); if (X.duck) X.duck(true); gEvent('stage-in', o.kind || 'plaza');
    const ctl = { el, kind: o.kind || 'plaza', set: sv, mo: null, pt: o.pt || null, car, body: (id, d, pz) => body(id, d, pz || null), /* mo(now, cast): a moment edits the cast and returns a camera {z, x, y} (moment.js) */ get feet() { return Object.assign({ lift: liftTo, now: lift }, FEET); }, speak: (id, text) => { let xe = id && !car ? xOf(id) : null; if (!xe && !car && id && id !== o.who && xs.length < 5 && /^(cp_|caller$|inc_|fam_)/.test(id)) { const a = cast(id, 1); if (a && a.rest) { xe = { a, id, pz: null, as: id, gun: null, x: XS()[xs.length] }; xs.push(xe); XC.length = 0; } } /* a speaker not on the street walks in */ const fid = xe ? xe.as : id && id === o.who ? id : null; if (fid && fid !== front) { prev = front; front = fid; frT = performance.now(); } if (id && id !== spk) { if (spk && spk !== 'narr' && actor(spk) && id !== 'narr' && Math.random() < .6) rx = { id: spk, k: 'nod', t: performance.now() + 400 }; spk = id; } if (text != null) { ln = String(text); lnT = performance.now(); const tg = /^\(([^)]*)\)/.exec(ln); if (tg) { const k = /hands up|both hands/i.test(tg[1]) ? 'hands' : /flinch|jumps/i.test(tg[1]) ? 'flinch' : /nod/i.test(tg[1]) ? 'nod' : ''; if (k) rx = { id, k, t: performance.now() }; } } }, /* a gesture tag at the start of a line, acted */ /* the last speaker nods as the next one starts, now and then */
      react: (id, k) => { if (actor(id)) rx = { id, k, t: performance.now() }; },
      narr: (text) => { ln = ''; const t = String(text || ''); const k = /\b(hands up|both hands|raises? (his|her|their) hands)\b/i.test(t) ? 'hands' : /\b(flinch|jumps|startle|a bang|backfire)/i.test(t) ? 'flinch' : /\bnods?\b/i.test(t) ? 'nod' : ''; if (k && them) rx = { id: o.who, k, t: performance.now() }; }, /* what the narration says they do, they do */
      close: (fast) => { if (dead) return; dead = true; if (STG === ctl) { STG = null; document.body.classList.remove('stageOn'); } cancelAnimationFrame(raf); el.classList.add('out'); if (X.duck) X.duck(false); gEvent('stage-out', ctl.kind); setTimeout(() => el.remove(), fast ? 0 : o.quick ? 200 : 320); } };
    STG = ctl; return ctl; }
  // rain on the stage (optimization pass, 2026-12-20): four frames of streaks painted once and cycled, one copy a frame
  // instead of 140 strokes; plain rain gets no lightning (only a storm does), and a real place's set already carries
  // the wet light, so its wash is lighter
  let RAINF = null; const rainOn = (g, t, storm, real) => { if (!RAINF) RAINF = [0, 1, 2, 3].map((k) => { const [c, rg] = C(W + 40, H), r = seeded('rainf' + k); rg.strokeStyle = 'rgba(191,219,254,.38)'; rg.lineWidth = 1; rg.beginPath(); for (let n = 0; n < 140; n++) { const x = r() * (W + 80) - 20, y = r() * H; rg.moveTo(x, y); rg.lineTo(x - 9, y + 22); } rg.stroke(); return c; });
    g.fillStyle = real ? 'rgba(30,41,59,' + (storm ? .3 : .12) + ')' : 'rgba(30,41,59,.45)'; g.fillRect(0, 0, W, H); g.drawImage(RAINF[Math.floor(Math.max(0, t) * 12) & 3], -20 + ((Math.floor(t * 12) * 7) % 20), 0);
    if (storm || !real) { const f = (t * 1.3) % 2.6; if (f < .12 || (f > .22 && f < .3)) { g.fillStyle = 'rgba(226,232,255,' + (f < .12 ? .55 : .3) + ')'; g.fillRect(0, 0, W, H); } } };
  // the GPU let go of the painted sets (a phone backgrounded the tab): they repaint on next use (owner's report, 2026-12-20)
  const flush = () => { GLW.clear(); SETS.clear(); SKY.clear(); SPR.clear(); FGS.clear(); RAINF = null; try { backdropCache().clear(); } catch (e) {} };
  const warm = (k, at, day) => { const b = BED, w = BEDWET; try { set(k, at || k, null, !!day); } catch (e) {} BED = b; BEDWET = w; }; /* paint a set ahead, in idle time, without touching the sound bed of the scene about to play */
  let SD = null; const API = {
    flush, warm, kit: () => ({ set, cast, stage, wide, closeUp, acting, reactShot, thinkShot, narrShot, fit, kindOf, still, carSet, carWide }), get dir() { return SD; }, dirLoad: () => (SD ? Promise.resolve(SD) : import('./scenedir.js').then((m) => (SD = SD || m.installSceneDir(API, X)))), setOf: (k, at) => set(k, at || k), get XS() { return XS; }, _run: (...a) => run(...a), _poses, carHold, stage: stageOpen, kindOf, get stageOn() { return STG; }, graduation, ride, callEnd, beat, side, part, finale, event, climax, firstLine, openLines, get on() { return !!live; }, end: () => live && live.end() };
  globalThis.__pcScene = (id, done, map) => (mode() === 'off' || live ? done && done(false) : API.dirLoad().then((d) => d.sig(id, done, map)).catch(() => done && done(false))); /* a signature scene at a story beat (scenebook.js) */
  setTimeout(() => API.dirLoad().catch(() => {}), 3000); /* the scene director (scenedir.js) loads after boot */ return API;
}
