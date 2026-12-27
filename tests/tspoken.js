// a choice that acts and speaks shows the act with the line (Choices fit the call, Mech-S/coordinator 2026-12-26):
// game.js spokenT turns an option's label into the line you say; when the label also says what the officer does
// ('Pound on the door and shout "Police, open up"'), the button keeps the act: Pound on the door: "Police, open up".
// A pure line (a label that only names the words, or one that is just Say/Tell them/Ask + the quote) stays a quote.
// Also walks every scene option the callplay and patrolops pools can build and checks none loses its act.
// covers academy/game.js
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'academy', 'game.js'), 'utf8');
const i = src.indexOf('function spokenT'); const spokenT = new Function(src.slice(i, src.indexOf('\n', i)) + '; return spokenT;')(); const errs = [];
const y = (m) => [['@you', m]];
const cases = [['Pound on the door and shout "Police, open up"', 'Police, open up', 'Pound on the door: "Police, open up"'], ['Knock and announce', 'Police, open up!', '"Police, open up!"'],
  ['Kneel to her level and ask "Are you hurt?"', 'Are you hurt?', 'Kneel to her level: "Are you hurt?"'], ['Tell them "Step back, please"', 'Step back, please', '"Step back, please"'],
  ['🚪 Knock, then call "Anyone home?"', 'Anyone home?', '🚪 Knock: "Anyone home?"'], ['Ask the neighbor', '(Leaning on the rail) Did you hear anything?', '"Did you hear anything?"'], ['"Hands where I can see them"', 'Hands where I can see them', '"Hands where I can see them"']];
cases.forEach(([t, l, want]) => { const o = { t, reply: y(l) }; spokenT(o); if (o.t !== want) errs.push(JSON.stringify(t) + ' showed ' + JSON.stringify(o.t) + ', wanted ' + JSON.stringify(want)); });
// every quoted label in the scene pools: the act before the quote survives (unless it is only a speech verb)
const SPEECH = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?(?:say|shout|yell|call(?: out)?|ask|tell(?: them| him| her)?|answer|reply|add)\s*$/iu; let n = 0;
for (const f of ['callplay.js', 'patrolops.js', 'patrolfam.js']) { const s = fs.readFileSync(path.join(__dirname, '..', 'academy', f), 'utf8'); for (const m of s.matchAll(/t: '([^'\\]*(?:\\.[^'\\]*)*"([^"]{4,})"[^']*)'/g)) { const t = m[1].replace(/\\'/g, "'"), pre = t.slice(0, t.indexOf('"')).replace(/[\s,:;]+$/, '');
  if (!pre || /^\S*\s*$/.test(pre) && !/\s/.test(pre.trim())) continue; const o = { t, reply: y(m[2]) }; spokenT(o); n++; if (!SPEECH.test(pre) && o.t === '"' + m[2] + '"') errs.push(f + ': lost its act: ' + t); } }
console.log(n + ' quoted scene labels checked'); console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); process.exit(errs.length ? 1 : 0);
