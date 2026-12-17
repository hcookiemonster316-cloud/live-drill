// options can only use what the player heard (item 127, 2026-12-17): the de-escalation "say it back" option mirrors the
// last thing the person said, so every content word in it must come from that line; no fixed option states a fact
// ("you called twice") nobody told the player. Runs every encounter line through the mirror.
const path = require('path'), fs = require('fs'); const A = path.join(__dirname, '..', 'academy');
(async () => {
  const fail = []; const D = await import(path.join(A, 'deesc.js')); let n = 0, made = 0;
  const lines = []; const walk = (v) => { if (typeof v === 'string') lines.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  D.ENCOUNTERS.forEach((e) => walk([e.open, e.lines, e.worse, e.better, e.say, e.key]));
  const BACK = { you: ['i', 'me', 'you'], your: ['my', 'your'], yours: ['mine'], yourself: ['myself'], "you're": ["i'm"], "you've": ["i've"], "you'd": ["i'd"], "you'll": ["i'll"], were: ['was', 'were'], are: ['am', 'are'] };
  for (const l of lines) { n++; const m = D.deescMirror(l); if (!m) continue; made++;
    const src = l.toLowerCase(), core = m.replace(/^"So what I'm hearing is, /, '').replace(/\. Did I get that right\?"$/, '').replace(/\.\.\.$/, '');
    core.toLowerCase().split(/[^a-z']+/).filter(Boolean).forEach((w) => { const alts = BACK[w] || [w]; if (!alts.some((x) => new RegExp("\\b" + x.replace(/'/g, "'") + "\\b").test(src))) fail.push('"' + w + '" not heard in: ' + l.slice(0, 80)); }); }
  const src = fs.readFileSync(path.join(A, 'deesc.js'), 'utf8'), says = (src.match(/const SAYS = \{[^]*?\n\};/) || [''])[0];
  if (/called twice|nobody came|you said|you told me/i.test(says)) fail.push('a fixed option restates a fact the player may not have heard');
  console.log(n + ' lines, ' + made + ' mirrored'); if (!made) fail.push('mirror built nothing');
  console.log(fail.length ? 'ERRORS ' + fail.slice(0, 6).join(' | ') + ' (' + fail.length + ')' : 'no errors'); process.exit(fail.length ? 1 : 0);
})();
