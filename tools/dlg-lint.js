// Rewrite lint (PLANREWRITE 87): the voice rules from STYLE.md, checked against every line in scene format. tools/
// dlglint.mjs checks mechanics (doubled words, emoji, option counts); this checks voice: each speaker's longest
// sentence, exclamation marks where a voice bans them, pet names borrowed from their owner, feelings said outright,
// lecture openers, boxes over the length budget, stock lines repeated across files, game words in a character's mouth
// (XP, quests, unlocks, buttons, the Final Call) and stock praise ("Good job.").
// Run: node tools/dlg-lint.js [--layer 1|2|3|4] [--strict] [--list rule]   --strict exits 1 on any finding in the layer.
const { read } = require('./dlg-inventory.js');
const MAXS = { castillo: 28, lassiter: 24, walsh: 22, park: 18, velvet: 26, vance: 22, okafor: 22, pruitt: 22, dot: 22, ruth: 22, navarro: 24, earl: 24, pike: 24, delgado: 20, whitfield: 12, duarte: 15, saito: 16, carrasco: 16, wells: 18, '@you': 22, '@opt': 22, '@think': 22 };
const CALM = new Set(['castillo', 'walsh', 'park', 'lassiter', 'vance', 'okafor', 'velvet', 'whitfield', 'duarte', 'saito', 'carrasco', 'wells', 'moreau', '@you', '@opt', '@think']);
const PET = [[/\bdear\b/i, ['ruth']], [/\bhon\b/i, ['dot', 'velvet']], [/\b(sugar|honey|baby)\b/i, ['velvet']]];
const NOSE = /\bI(?:'m| am| feel)(?: so| really| just)? (?:sad|angry|happy|scared|afraid|hurt|upset|lonely|grateful|proud of you)(?: too)?(?:, [a-z]+)?[.!]/i; /* a bare feeling; "scared it'll sink" names the thing and passes */
const GAMEY = /\b(?:XP|[Qq]uests?|[Ll]evel(?:ed)? up|[Tt]utorial|[Tt]ap (?:the|a|on)|[Cc]lick (?:the|on)|HUD|[Mm]inimap|[Aa]chievements?|[Ll]oot|Final Call|final call)\b/;
const TAIL = /(?:^|[.!?] )(?:Just keep that in mind|Keep that in mind|Think about that|Remember that|Don't forget (?:it|that)|Never forget (?:it|that)|Learn from (?:it|this)|Let that be a lesson[^.]*)\.\s*$/i; /* the line ends by telling you to take the lesson */
const BANNED = [/Something from class/i, /The book in my head/i, /Lesson kicks in/i, /From class:/, /does the course say/i, /\bLesson:/, /That's the job\b/i, /\bNobody ever\b/i, /first person (who|to)\b/i, /Nobody asks/i, /nobody'?s ever/i, /Remember this:/]; /* tests/tnatural.js's list, caught while writing */
const PRAISE = /^(?:Good|Great|Nice) (?:job|work)[.!]|^Well done[.!]/i;
const LECTURE = /^(Remember(,| this| that)|Lesson:|The (rule|law) (is|says)|As you know|Always remember|Never forget)/i;
const LAYER = { 1: /^(castillo|walsh|park|velvet|vance|drummond|coleman|sloane|benavides|lassiter|pike|navarro|@you|@opt|@think)$/, 2: null, 3: null, 4: null };
const FILES = { 2: /^(tale_|mainx|story|sidequests|sidex|act2|sagas)/, 3: /^(callvoice|talkvoice|talkreply|talkmore|convo|closings|closeouts|callx|variety|deesc|patrolops)/, 4: /^(friends|lives|seasons|rumors|lines|rarefinds|vignettes|offmoments|offtime)/ };
const VOC = (re) => new RegExp('(?:^|, )' + re.source.replace(/\\b/g, '') + '(?=[.,!?]|$)', 'i'); /* said to someone ("Go on, honey."), not the noun ("a baby", "no sugar"); only the main cast is held to who owns which name */
const sents = (t) => t.replace(/\b(Mr|Mrs|Ms|Dr|Sgt|Lt|St|Ave|Det|Ofc|Cpl)\./g, '$1').split(/(?<=[.!?…])\s+/).filter(Boolean);
function lint(rows) {
  const F = []; const seen = {};
  rows.forEach((x) => { const t = x.t.replace(/^\(.*?\)\s*/, ''), sp = x.sp, w = (s) => s.split(/\s+/).filter(Boolean).length;
    const mx = MAXS[sp]; if (mx) { const long = sents(t).find((s) => w(s) > mx); if (long) F.push(['long sentence', x, w(long) + ' words, limit ' + mx]); }
    if (CALM.has(sp) && /!/.test(sp === '@opt' ? t.replace(/"[^"]*"/g, '') : t)) /* a shout in quotes inside a choice is the line, not the voice */ F.push(['exclamation', x, 'this voice never exclaims']);
    PET.forEach(([re, own]) => { if (LAYER[1].test(sp) && VOC(re).test(t) && !own.includes(sp) && !sp.startsWith('@')) F.push(['borrowed pet name', x, t.match(re)[0] + ' belongs to ' + own.join(' and ')]); });
    if (sp !== 'narr' && NOSE.test(t)) F.push(['on the nose', x, t.match(NOSE)[0]]);
    if (sp !== 'narr' && LECTURE.test(t)) F.push(['lecture', x, t.slice(0, 30)]);
    if (sp !== 'narr' && !sp.startsWith('@') && GAMEY.test(t)) F.push(['game talk', x, t.match(GAMEY)[0]]);
    if (sp !== 'narr' && !sp.startsWith('@') && TAIL.test(t)) F.push(['lecture tail', x, t.slice(-30)]);
    if (sp !== 'narr') { const b = BANNED.find((re) => re.test(t)); if (b) F.push(['banned phrase', x, t.match(b)[0]]); }
    if (sp !== 'narr' && PRAISE.test(t)) F.push(['stock praise', x, t.match(PRAISE)[0]]);
    if (sp !== 'narr' && w(t) > 40) F.push(['box over budget', x, w(t) + ' words in one box']);
    const k = t.toLowerCase().replace(/[^a-z ]/g, ''); if (w(t) >= 5 && sp !== '@opt') /* the same choice in alternate tales is one beat */ (seen[k] = seen[k] || []).push(x); });
  Object.values(seen).forEach((xs) => { const fs = new Set(xs.map((x) => x.f)); if (fs.size >= 3) F.push(['repeated stock line', xs[0], 'in ' + fs.size + ' files']); });
  return F;
}
module.exports = { lint, LAYER, FILES };
if (require.main === module) {
  const a = process.argv, ly = a.includes('--layer') ? +a[a.indexOf('--layer') + 1] : 0, list = a.includes('--list') ? a[a.indexOf('--list') + 1] : null;
  let rows = read(); if (ly === 1) rows = rows.filter((x) => LAYER[1].test(x.sp)); else if (ly) rows = rows.filter((x) => FILES[ly].test(x.f) && !LAYER[1].test(x.sp));
  const F = lint(rows), by = {}; F.forEach(([r]) => { by[r] = (by[r] || 0) + 1; });
  console.log((ly ? 'Layer ' + ly + ': ' : 'All: ') + rows.length + ' lines, ' + F.length + ' findings'); Object.entries(by).sort((p, q) => q[1] - p[1]).forEach(([r, n]) => console.log('  ' + r.padEnd(20) + n));
  if (list) F.filter(([r]) => r === list).slice(0, 60).forEach(([, x, why]) => console.log('  ' + x.f + ':' + x.ln + ' ' + x.sp + ' (' + why + '): ' + x.t.slice(0, 110)));
  if (a.includes('--strict') && F.length) process.exit(1);
}
