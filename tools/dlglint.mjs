// Dialogue linter (dialogue plan item 96). Imports the modules that hold the game's lines as data and walks every
// string in them: doubled words ("the the"), double spaces, a space before punctuation, unbalanced quotes, an emoji
// with no drawing of our own (icons.js MAP: CLAUDE.md, everything made from scratch), and lines too long for a phone
// dialogue box (dialogue plan item 66: 120 characters for a choice, 300 for a spoken line). Option sets in choices are
// checked for count (2 to 4, item 19) where they're plain data.
// Usage: node tools/dlglint.mjs [--json]   exits 1 when anything is found
import { iconFor } from '../academy/icons.js';
const MODS = ['talkvoice', 'talkmore', 'talkreply', 'calltone', 'heart', 'friends2', 'friends3', 'closeouts', 'lines', 'callx', 'dilemmas'];
const DOUBLE_OK = /^(that|had|is|bye|no|yes|very|so|knock|now|go|ha|okay|run|come|there|really|well|wait|hey|please|sorry|stop|easy|one|two|yeah|oh|ok|right|good|out|on|in|back|down|up|more|far|long|tap|beep|ring|tick|out|choo|boom|bang|la|do|blah|chop|breaker|cool|whoa|uh|hm|mm|shh|ho|hush|again)$/i;
const out = []; let nStr = 0, nOpt = 0, nLong = 0;
// items 92 and 94: lines over two sentences are counted (a report, not a finding: story beats may run long), and a
// scold aimed at the player ("you failed", "wrong!", "bad job") is a finding: bad outcomes are human, never a scold
const SCOLD = /\b(you failed|you fail\b|bad job|wrong!|you messed up|terrible job|pathetic|you idiot|that was stupid)/i;
const sentences = (s) => (s.replace(/\b(Mr|Mrs|Ms|Dr|Sgt|Lt|St|Ave|Det|Ofc)\./g, '$1').match(/[^.!?]+[.!?]+(\s|$)/g) || []).length;
const EMOJI = /\p{Extended_Pictographic}/u;
function check(mod, path, s) {
  nStr++; const where = mod + ':' + path.join('.');
  const d = /\b(\w+)\s+\1\b/i.exec(s); if (d && !DOUBLE_OK.test(d[1]) && !/^\d+$/.test(d[1])) out.push([where, 'doubled word "' + d[0] + '"', s]);
  if (SCOLD.test(s)) out.push([where, 'scold aimed at the player', s]); if (sentences(s) > 2) nLong++;
  if (/\S {2,}\S/.test(s)) out.push([where, 'double space', s]);
  if (/\s[,.;:!?](\s|$)/.test(s) && !/\.\.\./.test(s)) out.push([where, 'space before punctuation', s]);
  const q = (s.match(/"/g) || []).length; if (q % 2 && !/^"[^"]*$/.test(s) && !/^[^"]*"$/.test(s)) out.push([where, 'unbalanced quotes', s]);
  for (const ch of s.match(/\p{Extended_Pictographic}(‍\p{Extended_Pictographic}|️)*/gu) || []) { if (!/[←-⇿☀-➿]/.test(ch) && !iconFor(ch)) out.push([where, 'emoji with no icon of our own ' + ch, s]); }
  if (s.length > 300 && !(mod === 'heart' && path[path.length - 1] === 3)) /* a regular's confession (the last heart line) is a story beat: it may run long */ out.push([where, 'line over 300 characters (' + s.length + ')', s.slice(0, 80) + '...']);
}
function walk(mod, v, path, seen) {
  if (v == null) return; if (typeof v === 'string') return check(mod, path, v); if (typeof v !== 'object' || seen.has(v)) return; seen.add(v);
  if (Array.isArray(v)) {
    if (v[0] === 'choice' && Array.isArray(v[1]) && v[1].every((o) => o && typeof o === 'object' && typeof o.t === 'string')) { nOpt++; const n = v[1].length; if (n < 2 || n > 4) out.push([mod + ':' + path.join('.'), 'choice with ' + n + ' options', v[1].map((o) => o.t).join(' | ')]); v[1].forEach((o) => { if (o.t.length > 120) out.push([mod + ':' + path.join('.'), 'option over 120 characters', o.t]); }); }
    v.forEach((x, i) => walk(mod, x, path.concat(i), seen)); return; }
  for (const k of Object.keys(v)) walk(mod, v[k], path.concat(k), seen);
}
for (const m of MODS) { let M; try { M = await import('../academy/' + m + '.js'); } catch (e) { out.push([m, 'could not load: ' + e.message, '']); continue; } walk(m, M, [], new Set()); }
// every call-pool line declares what it reacts to (rec 123): each exported pool of callvoice.js (and the ladders) needs
// a cause in RE ('event:', 'feel:' or 'said:', or 'label' for buttons); a pool without one is a finding
{ const CV = await import('../academy/callvoice.js'), LD = await import('../academy/ladders.js'); let nPool = 0, nLines = 0;
  for (const k of Object.keys(CV)) { const v = CV[k]; if (k === 'RE' || typeof v !== 'object' || v == null) continue; nPool++; const n = JSON.stringify(v).match(/"(?:[^"\\]|\\.){12,}"/g); nLines += n ? n.length : 0; const re = (CV.RE || {})[k]; if (!re || !/^(event|feel|said):\w|^label$/.test(re)) out.push(['callvoice:' + k, 'call pool with no re: cause', k]); }
  for (const t of Object.keys(LD.LADDERS)) { const L = LD.LADDERS[t]; if (!L.r1 || !L.open || !L.press) out.push(['ladders:' + t, 'ladder missing a rung', t]); }
  if (process.argv.includes('--re')) console.log('call pools: ' + nPool + ' (' + nLines + ' lines), all with a cause unless listed'); }
if (process.argv.includes('--json')) console.log(JSON.stringify({ strings: nStr, choices: nOpt, over2: nLong, findings: out }));
else { const by = {}; out.forEach(([w, k]) => { const t = k.replace(/ ".*"| \(\d+\)|  *\S+$/, ''); by[t] = (by[t] || 0) + 1; }); console.log(nStr + ' strings (' + nLong + ' over two sentences, story beats included), ' + nOpt + ' plain choices, ' + out.length + ' findings'); Object.entries(by).forEach(([k, n]) => console.log('  ' + n + ' ' + k)); out.slice(0, 40).forEach((f) => console.log(' - ' + f[0] + ': ' + f[1] + ' :: ' + String(f[2]).slice(0, 110))); }
process.exit(out.length ? 1 : 0);
