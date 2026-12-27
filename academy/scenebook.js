// The signature scenes, written as scene data (scene recs 401-450, 2026-12-27). Each one is a beat the story already
// has (a content module calls __pcScene(id, then) at that beat), staged by the scene director (scenedir.js) with the
// shot grammar in STYLE.md "Cut scenes". A scene plays once (S.cutSeen), only when the player's own action brought
// them to the beat (walking in, asking the question), and is skippable, speedable and paused on its log like every
// scene. The talk that follows the beat still carries the choices: these scenes are the frame, not the decision.
// Loop: the city remembers (a story beat lands with weight); reads the save (who the cadet met, the district) through
// the content module's call; feeds the scene player and the case file's album.
// Made from scratch: the pictures a scene cuts to (the 1987 memo, the desk it was signed at, the county car) are
// painted here in code, once, at the stage's 480x270, with one light.
import { pixelSign } from './pixelsign.js';
const W = 480, H = 270;
const MK = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const CACHE = new Map(); const once = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
const lamp = (g, x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
const typed = (g, txt, x, y, size, col) => { g.font = size + 'px "Meridian Text",sans-serif'; g.fillStyle = col; g.fillText(txt, x, y); };
// the 1987 memo, close: letterhead, the typed request, and Walter Marsh's pencilled "No." in the margin (416, 3)
export const PIC = {
  memo87: () => once('memo87', () => { const [c, g] = MK(); R(g, '#2a1f16', 0, 0, W, H); for (let y = 0; y < H; y += 9) R(g, y % 18 ? '#2f2319' : '#271d14', 0, y, W, 9); // the counter's wood
    g.save(); g.translate(240, 140); g.rotate(-.035); R(g, '#0c101c', -152, -128, 304, 262); R(g, '#efe7d2', -150, -126, 300, 258); R(g, '#f7f1e1', -150, -126, 300, 3);
    typed(g, 'OFFICE OF THE MAYOR', -70, -96, 13, '#2b2b2b'); typed(g, 'CITY OF PORT MERIDIAN', -66, -80, 9, '#4a4a4a'); R(g, '#2b2b2b', -130, -72, 260, 1);
    typed(g, 'March 14, 1987', -130, -52, 10, '#333'); typed(g, 'To: W. Marsh, City Accountant', -130, -36, 10, '#333');
    typed(g, 'Move the storm relief fund to the', -130, -12, 11, '#222'); typed(g, 'general account, for flexibility.', -130, 4, 11, '#222');
    typed(g, 'H. Cobb', -10, 52, 16, '#1d2a55'); R(g, '#1d2a55', -20, 56, 90, 1);
    g.save(); g.translate(108, -18); g.rotate(-.18); typed(g, 'No.', 0, 0, 26, '#5b5b66'); typed(g, 'W.M.', 6, 20, 11, '#5b5b66'); g.restore();
    R(g, 'rgba(120,90,40,.10)', -150, 60, 300, 72); g.restore(); // a coffee-coloured age stain low on the page
    lamp(g, 120, 40, 260, '255,236,190', .22); const v = g.createRadialGradient(240, 140, 120, 240, 140, 300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return c; }),
  // city hall, March 1987: the desk, the lamp, a man's hand signing (the sepia does the rest) (416, 313)
  desk87: () => once('desk87', () => { const [c, g] = MK(); R(g, '#1a140e', 0, 0, W, H); R(g, '#3b2c1e', 0, 150, W, 120); R(g, '#4a3826', 0, 150, W, 5);
    R(g, '#0c101c', 300, 34, 128, 92); R(g, '#1c2840', 304, 38, 120, 84); for (let k = 0; k < 18; k++) { const x = 308 + (k * 37) % 112, y = 42 + (k * 23) % 70; R(g, 'rgba(160,190,230,.35)', x, y, 1, 8); } R(g, '#0c101c', 362, 38, 3, 84); R(g, '#0c101c', 304, 78, 120, 3); // the window, rain on it
    g.fillStyle = 'rgba(255,214,150,.16)'; g.beginPath(); g.moveTo(84, 78); g.lineTo(126, 78); g.lineTo(250, 210); g.lineTo(-20, 210); g.closePath(); g.fill(); lamp(g, 105, 150, 170, '255,214,150', .32); // the lamp's pool on the desk: the one light
    R(g, '#0c101c', 102, 80, 6, 72); R(g, '#0c101c', 88, 150, 34, 5); g.fillStyle = '#0c101c'; g.beginPath(); g.moveTo(80, 82); g.lineTo(130, 82); g.lineTo(120, 58); g.lineTo(90, 58); g.closePath(); g.fill(); g.fillStyle = '#2f6b3a'; g.beginPath(); g.moveTo(83, 80); g.lineTo(127, 80); g.lineTo(118, 60); g.lineTo(92, 60); g.closePath(); g.fill(); R(g, '#5fa36b', 93, 61, 24, 2); // a banker's lamp, green glass
    g.save(); g.translate(210, 190); g.rotate(-.06); R(g, '#0c101c', -66, -30, 132, 60); R(g, '#efe7d2', -64, -28, 128, 56); for (let y = -18; y < 14; y += 7) R(g, '#9a948a', -54, y, 90, 2); R(g, '#1d2a55', -10, 18, 44, 2); g.restore();
    g.save(); g.translate(262, 196); g.rotate(-.35); R(g, '#0c101c', 0, -9, 120, 20); R(g, '#2c2a30', 2, -7, 116, 16); R(g, '#e7e3dc', -2, -8, 6, 18); g.restore(); R(g, '#0c101c', 240, 196, 20, 14); R(g, '#d9a988', 242, 198, 16, 10); R(g, '#f0c9a8', 243, 198, 8, 3); R(g, '#1d2a55', 228, 203, 18, 2); // a sleeve, a hand, the pen
    R(g, '#0c101c', 392, 128, 46, 26); R(g, '#8b6b3e', 394, 130, 42, 22); typed(g, '1987', 400, 146, 10, '#2b1f12'); return c; }),
  // Maple Court at golden hour: three porches, warm windows, the WE CALL sign on Ruth's rail (412)
  wecall: () => once('wecall', () => { const [c, g] = MK(); const sky = g.createLinearGradient(0, 0, 0, 170); sky.addColorStop(0, '#f6b26b'); sky.addColorStop(1, '#ffd9a0'); g.fillStyle = sky; g.fillRect(0, 0, W, 170);
    lamp(g, 60, 40, 260, '255,226,150', .5); R(g, '#7a6a55', 0, 170, W, 100); R(g, '#8a7860', 0, 170, W, 4); // the low sun upper left; the street
    [[20, '#9c5b45'], [180, '#6d7f8c'], [340, '#a98a5a']].forEach(([x, col], i) => { R(g, '#0c101c', x - 2, 58, 144, 116); R(g, col, x, 60, 140, 112); g.fillStyle = '#0c101c'; g.beginPath(); g.moveTo(x - 12, 62); g.lineTo(x + 70, 18); g.lineTo(x + 152, 62); g.fill(); g.fillStyle = '#5b3f33'; g.beginPath(); g.moveTo(x - 8, 60); g.lineTo(x + 70, 22); g.lineTo(x + 148, 60); g.fill();
      R(g, '#ffe7a8', x + 18, 84, 26, 22); R(g, '#ffe7a8', x + 96, 84, 26, 22); R(g, '#3a2a20', x + 58, 110, 24, 62); R(g, '#e9dcc4', x - 4, 150, 148, 6); for (let k = 0; k < 7; k++) R(g, '#e9dcc4', x + k * 23, 150, 3, 22); R(g, 'rgba(255,255,255,.25)', x, 60, 140, 3); });
    const sg = pixelSign('WE CALL', false, true); if (sg) { g.drawImage(sg, 70, 128, sg.width * 3, sg.height * 3); } R(g, '#0c101c', 94, 166, 4, 18);
    const v = g.createLinearGradient(0, 0, W, 0); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,20,0,.25)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return c; })
};
// the cast id a content module uses for a person (sayAs returns its own id for a registered look)
export const BOOK = {
  // 414: Dekker's entrance. The first time the county sergeant comes for you: the lot at night, a county car's
  // headlights, his outline before his face, one line.
  'sig:dekker': (m) => ({ id: 'sig:dekker', kind: 'beat', scale: 'story', set: 'street', at: 'Patrol HQ', mood: 'tension', turn: 'the county walks into your case', hook: 'what he wants', cue: { start: 'tension', end: 'open' }, lights: 1,
    cast: { '@you': { mark: 'L' }, [m.dekker || 'dekker']: { mark: 'R' } },
    rows: [['', 'Patrol HQ, out front. A county car parks across two spaces, headlights still on.', { tr: 'dip', light: 'flare', d: 3.6 }],
      [m.dekker || 'dekker', 'County\'s got this one too, kid.', { sil: 'pre', silhouette: true, light: 'flare', cam: 'low', hold: .6 }],
      ['@think', 'Brown uniform. Sheriff\'s star. He already knows my name.', { light: 'cold' }]] }),
  // 416: the memo at the Annex. Ms. Ada slides the 1987 memo through her window; the signature, close; a sepia flash
  // of the night it was signed; back to the counter.
  'sig:memo87': (m) => ({ id: 'sig:memo87', kind: 'signature', scale: 'story', set: 'records', at: 'County Records Annex', mood: 'mystery', turn: 'the memo proves who said no', hook: 'who carried the blame', cue: { start: 'mystery', end: 'resolve' }, lights: 1,
    cast: { '@you': { mark: 'L' }, [m.ada || 'ada']: { mark: 'R' } },
    rows: [['', 'The Records Annex. Ms. Ada slides one sheet under the glass.', { tr: 'door', light: 'cold' }],
      [m.ada || 'ada', 'The mayor\'s letterhead. Read the margin first.', {}],
      ['', 'March 14, 1987. Move the relief fund, "for flexibility." In the margin, in pencil: No.', { pic: 'memo87', cam: 'push', d: 5.6, sil: 'pre' }],
      ['', 'City hall, the night it was signed.', { pic: 'desk87', tr: 'iris', light: 'sepia', d: 3.6 }],
      ['@think', 'Walter Marsh said no. Then he carried it for thirty years.', { tr: 'white', light: 'cold' }]] }),
  // 411: the bad night, told the morning after. Two seconds of black, then Maple Court at dawn; the beat's own opening
  // lines (porchwatch.js passes them, and the talk that follows leaves them out) play while the camera stays on the
  // cadet's face. It is never shown.
  'sig:porch:bad': (m) => { const L = (m.lines || []).slice(0, 3); return { id: 'sig:porch:bad', kind: 'beat', scale: 'story', set: 'street', at: 'Maple Court', mood: 'aftermath', turn: 'the watch went too far', hook: 'what Ruth does with the notebook', cue: { start: 'aftermath', end: 'open' }, lights: 1,
    cast: { '@you': { mark: 'L' }, ruth: { mark: 'R' } },
    rows: L.map((l, k) => [l[0] === 'narr' ? '' : l[0], l[1], k === 0 ? { tr: 'black', light: 'dawn', d: 4.4 } : k === L.length - 1 ? { on: '@you', light: 'desat', sil: 'post' } : { on: '@you', light: 'desat' }]) }; },
  // 412: the model watch. Ruth said put it on a sign; that evening the WE CALL sign goes up on her rail at golden hour.
  'sig:porch:model': () => ({ id: 'sig:porch:model', kind: 'beat', scale: 'story', set: 'street', at: 'Maple Court', mood: 'hope', turn: 'the watch keeps its rule', hook: 'who reads the notebooks now', cue: { start: 'hope', end: 'resolve' }, lights: 1,
    cast: { '@you': { mark: 'L' }, ruth: { mark: 'R' } },
    rows: [['', 'That evening, Dale screws a sign to Ruth\'s porch rail.', { pic: 'wecall', tr: 'dissolve', light: 'golden', d: 4.6 }],
      ['ruth', 'There. Now the whole street can read it.', { light: 'golden', cam: 'push' }]] }),
  // 437: the night patrol lull. Between two and five in the morning, the first breather of a night shift opens on the
  // cruiser alone under a streetlight, rain on the glass if it's raining, the radio quiet. A moment to breathe.
  'sig:lull': (m, X) => { const h = parseInt(String(X && X.hour ? X.hour() : '1200').slice(0, 2), 10); if (!(h >= 2 && h < 5)) return null;
    return { id: 'sig:lull', kind: 'beat', scale: 'beat', set: 'car', wet: !!m.wet, mood: 'resolve', turn: 'the shift lets you breathe', hook: 'the radio, eventually', cue: { start: 'resolve', end: 'open' }, lights: 1,
      cast: { '@you': { mark: 'L' }, [m.pt || 'partner']: { mark: 'R' } },
      rows: [['', 'UNIT ' + (m.cs || '') + ' \u00b7 ' + (X && X.hour ? X.hour() : ''), { d: 4.2, light: 'blue' }],
        ['@think', m.wet ? 'Rain on the glass. Nothing on the radio. Just breathe.' : 'Nothing on the radio. The whole city asleep but us.', { sil: 'post', light: 'blue' }]] }; },
  // 421: the mediation deal. The two representatives started on opposite sides of the table; the deal moves them to the
  // same side, with the cadet at the head of it (225).
  'sig:deal': (m) => { const a = m.a || 'med_0', b = m.b || 'med_1'; return { id: 'sig:deal', kind: 'beat', scale: 'side', set: 'shop', at: m.at || 'the caf\u00e9', mood: 'hope', turn: 'two sides at one table', hook: 'whether the deal holds', cue: { start: 'hope', end: 'resolve' }, lights: 1,
    cast: { [a]: { mark: 'FL' }, [b]: { mark: 'FR' }, '@you': { mark: 'BC' } },
    rows: [['', 'Three coffees gone cold. One napkin, both their handwriting on it.', { tr: 'dissolve', light: 'warm', d: 4.2 }],
      ['', 'One chair scrapes around the table. Then the other.', { marks: { [a]: 'L', [b]: 'C' }, d: 3.8 }],
      ['@think', 'Same side of the table. That\'s the deal, really.', { light: 'warm', sil: 'post' }]] }; }
};
// the gallery's names for the scenes (the case file's Signature scenes row)
export const TITLES = { 'sig:dekker': 'The county next door', 'sig:memo87': 'The memo at the Annex', 'sig:porch:bad': 'The morning after', 'sig:porch:model': 'We call', 'sig:lull': 'Four in the morning', 'sig:deal': 'The same side of the table' };
