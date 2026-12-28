// show, don't tell (satisfaction items 99 and 100): every payoff in the game's code, tagged by how the player gets it.
// A payoff is a reward call (award, H.award, PREM.award) or a toast/jot that names a gain (RP, trust, a heart, standing).
// Within the statement around it (the code a payoff sits in, about two lines either way) we look for what the player
// sees in the world (something drawn, flown, marked, staged, walked in) or hears (a sting, a cue, a voice on the radio):
//   seen  - the payoff comes with a world change (a mark, a spark flying to its meter, a person arriving, a light)
//   heard - only sound or a radio/voice line goes with it
//   read  - only text: a toast, a floating "+N RP", a ledger line
// node tools/told.js            prints the counts per file and the read-only payoffs (the audit, item 100)
// node tools/told.js --json     the same as JSON (tests/ttold.js reads it)
const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..', 'academy') + '/';
const SKIP = /^(howto|onboard|guide|minigames|vodata|fadata|ch5data|scoredata|icons|.*data)\.js$|\.b\.js$|^(sprw|groundw|folkw)\.js$/;
const PAY = /(?:\bH\.award|\bPREM\.award|[^.\w]award)\(\s*[^)\s'"`]/g; /* a quoted first argument is a title (an honor roll), not RP */
const TOLD = /\b(?:toast|jot)\(\s*['"`][^'"`]*(?:\+\s?\d+\s?RP|\bRP\b|trust|heart|standing)/g;
const SEEN = /fly(?:Spark)?\(|pulse\(|pingAt\(|\.ping\(|UC\.mark|markMap|mapMark|\bstamp|Stamp|spawn|arrive|walkTo|walkIn|costume\(|S\.fixes|insert\(|closeUp\(|drawFace|portrait|classList\.add\('(?:in|pop|lift|glow|win)'|FLOATS\.push\(\{[^}]*icon|\.anim|confetti|burst|sparkle|glow\(|light(?:On|Up)|lamp|banner\(|cine|stage\(|scene\(|openScene|dialogue\(|H\.dlg\(|regs\.|peds\.push|traffic\.|seal|badge|keepsake|photo/;
const HEARD = /sting\(|cue\(|music\.|chirp|tone\(|radio\(|\.say\(|voice|sfx|sound\(|buzz\(/;
function scan() { const out = {}; for (const f of fs.readdirSync(root).filter((x) => x.endsWith('.js') && !SKIP.test(x)).sort()) { const s = fs.readFileSync(root + f, 'utf8'), rows = [];
    const add = (i, kind) => { const ln = s.slice(0, i).split('\n').length, a = Math.max(0, i - 260), b = Math.min(s.length, i + 260), win = s.slice(a, b);
      if (/^\s*(\/\/|\*)/.test(s.slice(s.lastIndexOf('\n', i) + 1, i))) return; /* a comment */
      if (/function award\(|award:\s*\(|award = /.test(s.slice(Math.max(0, i - 20), i + 20))) return; /* the definition or a host hook, not a payoff */
      const tag = SEEN.test(win) ? 'seen' : HEARD.test(win) ? 'heard' : 'read'; rows.push({ ln, kind, tag, code: s.slice(i, Math.min(s.length, i + 110)).replace(/\s+/g, ' ').trim() }); };
    for (const m of s.matchAll(PAY)) add(m.index + (m[0][0] === 'H' || m[0][0] === 'P' ? 0 : 1), 'reward');
    for (const m of s.matchAll(TOLD)) add(m.index, 'text');
    if (rows.length) out[f] = rows; }
  return out; }
module.exports = { scan };
if (require.main === module) { const r = scan(), sum = { seen: 0, heard: 0, read: 0 }, per = [];
  for (const [f, rows] of Object.entries(r)) { const c = { seen: 0, heard: 0, read: 0 }; rows.forEach((x) => { c[x.tag]++; sum[x.tag]++; }); per.push([f, c]); }
  if (process.argv.includes('--json')) { console.log(JSON.stringify({ sum, per: Object.fromEntries(per), rows: r })); process.exit(0); }
  console.log('payoffs: ' + (sum.seen + sum.heard + sum.read) + ' (seen ' + sum.seen + ', heard ' + sum.heard + ', read ' + sum.read + ')');
  per.sort((a, b) => b[1].read - a[1].read).forEach(([f, c]) => console.log(f.padEnd(18) + ' seen ' + String(c.seen).padStart(3) + '  heard ' + String(c.heard).padStart(3) + '  read ' + String(c.read).padStart(3)));
  if (process.argv.includes('--read')) for (const [f, rows] of Object.entries(r)) rows.filter((x) => x.tag === 'read').forEach((x) => console.log(f + ':' + x.ln + '  ' + x.code)); }
