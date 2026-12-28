// show, don't tell (satisfaction item 99): every payoff in the code is tagged seen, heard or read (tools/told.js). A
// payoff the player only reads (a toast, a floating "+N RP", a ledger line, with nothing in the world changing and no
// sound) may not be added: each file's count of read-only payoffs stays at or under tests/told_base.json. Converting
// one to seen or heard lowers the count; lower the baseline with it (node tools/told.js --read lists them).
// Runs without a browser.
const { scan } = require('../tools/told.js'), base = require('./told_base.json'); const errs = [];
const r = scan(); let tot = 0, bt = 0; for (const v of Object.values(base)) bt += v;
for (const [f, rows] of Object.entries(r)) { const read = rows.filter((x) => x.tag === 'read'); tot += read.length; const cap = base[f] || 0;
  if (read.length > cap) errs.push(f + ' has ' + read.length + ' read-only payoffs (baseline ' + cap + '): show it in the world (a mark, a spark to its meter, a person arriving) or let it be heard; newest: line ' + read[read.length - 1].ln + ' ' + read[read.length - 1].code.slice(0, 70)); }
console.log('read-only payoffs ' + tot + ' (baseline ' + bt + ')'); if (tot < bt - 5) console.log('note: ' + (bt - tot) + ' fewer than the baseline; lower tests/told_base.json');
console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
