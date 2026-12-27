// The grapevine (owner's call, 2026-11-28: "breadcrumb the player, hope they take the bait, and reward them for it or
// make them pay for it"; the radiant-rumor method of Skyrim's innkeepers and Fallout's settlers). People on the street
// pass on what they've heard: somebody who needs a cop (an open side case), a place worth a look (somewhere you haven't
// been, the best view in the district, a note somebody left), where the main case is heading, and now and then a
// story that's nonsense. Each one becomes a lead: a mark on the map and a line in your notes. Walk up to it and it pays
// off: the person really is there, the view really is good, or it was an inflatable alligator and you lost ten minutes.
//
// Who says it matters: a rumor comes out in the voice of whoever's passing (an old-timer hedges, a kid exaggerates, a
// worker is blunt), so the street sounds like people, not a quest log.
//
// Loop: drive the city (the streets talk to you) and take the case; reads the side cases, the places you've found, the
// rewards' overlooks and notes, and the main story's next stop; feeds the case file (every lead is a note), the map
// marks and the end-of-shift recap. Cheap: one check every few seconds, the candidates worked out once per district.
import { styleOf } from './pixelfolk.js';
import { LORE } from './story.js';
import { nicknameOf } from './paper.js';
const rnd = (a) => a[(Math.random() * a.length) | 0];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const OPEN = { old: ['Don\'t quote me, but ', 'Back in my day nobody talked about it, but ', 'I\'ll tell you what I told my sister. ', 'Mm. '], kid: ['Okay so, ', 'No cap, ', 'Yo. ', 'Bro, '],
  work: ['Look, ', 'Not my business, but ', 'Heard it on break. ', ''], book: ['Technically, ', 'I read somewhere, well, heard, that ', 'Interesting thing. '], pro: ['Quick one. ', 'For what it\'s worth, ', 'Between us, '], plain: ['Hey. ', 'You didn\'t hear it from me, but ', 'So, ', 'I mean, '] };
const CLOSE = { old: [' That\'s what they say.', ' What do I know.', ''], kid: [' For real.', ' Swear.', ''], work: [' Anyway.', '', ''], book: ['', ' Fascinating, really.'], pro: ['', ' I have a meeting.'], plain: ['', ' Just saying.', ''] };
// the kinds of things people pass on, worded for what they're about
// a hidden regular in each district (rec 85): only found by following three leads there. Then someone finally says
// where to find the person everybody on the block knows and nobody mentions.
const HIDDEN = [
  ['Rosalind Pettigrew', 'Runs the night switchboard at the old hotel. Knows every call before Dispatch does.', [['Three leads, and you followed every one. They told me you would.'], ['I answered phones in this building for forty years. Every secret in Central came through my headset first.'], ['Here. My card. When something doesn\'t add up, call me before you call anybody.']]],
  ['Pops Delveccio', 'Fixes radios on a card table behind the bodega.', [['You\'re the one who listens. Sit.'], ['I fix radios. People talk while I work. Thirty years, I\'ve heard everything twice.'], ['Next time you hear something on the street that doesn\'t make sense, bring it here. I\'ll tell you which half is true.']]],
  ['Captain Mae Halvorsen', 'Retired harbor pilot. Watches the river from a lawn chair.', [['Took you three tips to find me. That\'s about right.'], ['Forty years on that water. The river tells you who\'s coming before the cars do.'], ['Come by at dawn sometime. I\'ll show you where the boats that don\'t want to be seen tie up.']]],
  ['Brother Amos', 'Feeds whoever shows up at the back door of the mission.', [['You came the long way. Good.'], ['Everybody on this side of town eats at my door sooner or later. The scared ones and the dangerous ones. Sometimes the same one.'], ['If you ever need somebody found, ask me first. I won\'t tell you where. I\'ll tell them you\'re looking, and that you\'re fair.']]],
  ['Lucy Marchand', 'Runs the bait shop at the end of the road, open since 1971.', [['Three people sent you to me. That\'s a record.'], ['Folks out here don\'t call police. They call me. Then sometimes I call you.'], ['You keep being who they said you are, and I\'ll keep calling.']]]];
const SAY = {
  front: ['Something\'s off by {where}. {look}. Nobody wants to say it out loud.', 'You see what\'s going on at {where}? {look}.', 'Go look at {where}. {look}. That\'s not nothing.', 'Folks are whispering about {where}. {look}.', 'Nobody called it in. {where}. {look}.'],
  hidden: ['You want to really know this district? Find {who}. {where}. Don\'t tell her I sent you.', 'Nobody talks about {who}. Everybody knows {who}. Try {where}.'],
  quest: ['{who} has been asking for a cop. Try {where}.', '{who}, by {where}? Something\'s eating at {them}.', 'Word is {who} needs somebody official. {where}.', '{who} keeps looking for a uniform. Over by {where}.'],
  place: ['Ever been inside {where}? Everybody has a story about it.', 'Swing by {where} sometime. You\'d be surprised.', 'Half this district runs through {where}. Ever stopped?'],
  deed: ['You were at {where} the other day, right? People there are still talking about it.', 'Somebody at {where} asked if the officer from last time would come by.', 'Go see how {where} is doing. They\'d like that.'],
  view: ['Spot near {where}? You can see the whole district.', 'Walk up past {where}. Best view on this side of town.'],
  note: ['Somebody pinned a letter up by {where}. Weeks now.', 'There\'s a note by {where}. People read it and go quiet.'],
  main: ['Something\'s going on at {where}. People talking low.', 'Heard your sergeant was asking about {where}.', 'If I were you, I\'d go look at {where}.'],
  tall: ['There\'s an alligator in the lot behind {where}. A big one.', 'Guy\'s doing real magic for money by {where}. Real magic.', 'Saw a man in a full suit of armor at {where}. Armor.'] };
// what you find when a tall tale turns out to be nothing (it costs you a little time, and sometimes a little face)
const TALL = [[['narr', 'Behind {where}: a six-foot inflatable alligator from a pool store, slowly deflating against a dumpster.'], ['@think', 'I drove across the district for this.']],
  [['narr', 'At {where}: a man pulling coins out of a teenager\'s ear for a dollar a pull. The teenager has paid him eleven dollars.'], ['@think', 'Not a crime. Just a bad investment.']],
  [['narr', 'At {where}: a renaissance-fair knight waiting for his ride, sweating through his chainmail.'], ['@think', 'Ten minutes I won\'t get back. Still. Armor.']]];

// one true thing in every tall tale (journey rec 29): each wasted trip turns up a real piece of the city's history, kept
// as a page in the journal (and a pin on the timeline)
export const TALL_TRUE = [
  { line: 'Taped inside the pool store\'s window: an old Ledger photo of a real alligator crossing Bay Street in 1988, traffic stopped both ways. The owner says that\'s why he stocks them.', page: { id: 'tall_gator', title: 'The Bay Street Gator, 1988', text: 'A Ledger photo taped in a pool store window: an eight-foot alligator crossing Bay Street in 1988 while two patrol cars hold traffic both ways. The caption says it took forty minutes and nobody honked once. Every alligator rumor in the city since has been some version of that afternoon.' } },
  { line: 'His card says "The Great Ferrante, third generation." His grandfather did the same trick at the Founders Day fair in 1926. He shows you the photo.', page: { id: 'tall_magic', title: 'The Great Ferrante, 1926', text: 'A photo in a street magician\'s wallet: Founders Day, 1926, a man in a straw hat pulling a coin out of a farm boy\'s ear while half the plaza watches. "My grandfather," the magician says. "Same coin. Same ear, practically."' } },
  { line: 'His banner says Kite Day, since 1988. The knight was the kids\' idea that first year, he says, and nobody has had the heart to retire him.', page: { id: 'tall_knight', title: 'The Kite Day Knight, 1988', text: 'The Kite Day knight has walked the Eastside field every spring since 1988, when the kids who painted the school mural voted for "a knight, for no reason." The armor is on its third owner. The reason is still no reason.' } }];
// side cases you can only find by listening (Morrowind's journal-only quests): no marker until a passer-by tells you
export const LEAD_ONLY = new Set(['overdue', 'donutstake', 'marketday', 'fizz', 'orderup']);
export function installRumors(H) {
  TALL_TRUE.forEach((t) => { if ((H.S.lore || {})['chr:' + t.page.id] && !LORE.some((e) => e.id === t.page.id)) LORE.push({ id: t.page.id, title: t.page.title, when: 'chr:' + t.page.id, text: t.page.text }); }); /* pages already found stay in the journal */
  const S = H.S; S.leads = S.leads || []; const L = () => S.leads;
  let t = 20, CAND = null, CT = 0, saidAt = 0, lastTall = false;
  // who's passing: a quick read of the person for how they talk
  const VOICE = { prep: 'plain', sporty: 'kid', bookish: 'book', artsy: 'plain', worker: 'work', classic: 'old', street: 'kid', pro: 'pro' }; // how they dress is how they talk (pixelfolk.js styles)
  const voiceOf = (p) => { const o = p || {}; if (o.old || o.age === 'senior' || o.age === 'elder') return 'old'; if (o.kid || o.age === 'teen') return 'kid'; if (o.kit || o.vest) return 'work'; let st = null; try { st = styleOf(o); } catch (e) {} return VOICE[st] || 'plain'; };
  // everything worth a lead in this district right now (worked out at most every twenty seconds)
  function candidates() { const W = H.W(); if (!W) return []; const now = performance.now(); if (CAND && CAND.w === W && now - CT < 20000) return CAND.list; const list = [], open = new Set(L().filter((l) => !l.done).map((l) => l.id));
    H.SIDE().forEach((q) => { if (!H.sideAvail(q)) return; const g = H.giverPos(q); if (!g) return; const id = 'q:' + q.id; if (open.has(id) || (S.leadDone || {})[id]) return; list.push({ id, k: 'quest', x: g.x, y: g.y, where: H.nearName(g.x, g.y), who: H.nm(q.giver), them: H.them(q.giver), blurb: q.blurb || '', w: 5, hidden: LEAD_ONLY.has(q.id) }); });
    W.lots.forEach((l) => { if (!l.name || !l.door || S.disc[W.did + ':' + l.name] || !/Diner|Pawn|Marina|Church|Bodega|Scrap|Salvage|Bail|Espresso|Motel|Café|Cafe|Stadium|Library|Yard|Truck Stop|Lunch|Bakery|Gym|Barbershop|Market|Plaza|Park/.test(l.name)) return; const id = 'p:' + W.did + ':' + l.name; if (open.has(id) || (S.leadDone || {})[id]) return; list.push({ id, k: 'place', x: l.door[0] + .5, y: l.door[1] + .8, where: l.name, w: 1 }); });
    (H.overlooks() || []).forEach((o) => { if ((S.overlooks || {})[o.id]) return; const id = 'v:' + o.id; if (open.has(id) || (S.leadDone || {})[id]) return; list.push({ id, k: 'view', x: o.x, y: o.y, where: o.name, w: 2 }); });
    (H.notes() || []).forEach((o) => { if ((S.notes || {})[o.n.id]) return; const id = 'n:' + o.n.id; if (open.has(id) || (S.leadDone || {})[id]) return; list.push({ id, k: 'note', x: o.x, y: o.y, where: H.nearName(o.x, o.y), w: 2 }); });
    /* rumors grow from memory (PLANSYS 55, dialogue plan 136): what you did a shift or two ago is talked about, and the
       lead takes you back for a follow-up visit */
    (H.deeds ? H.deeds() : []).forEach((d) => { if (d.did !== W.did || d.x == null || !/help|kept|deeswin|solved|quick/.test(d.k) || H.shiftNo() - (d.sh || 0) < 1 || H.shiftNo() - (d.sh || 0) > 4) return; const id = 'd:' + W.did + ':' + Math.round(d.x) + ',' + Math.round(d.y); if (open.has(id) || (S.leadDone || {})[id]) return; list.push({ id, k: 'deed', x: d.x, y: d.y, where: d.where || H.nearName(d.x, d.y), who: d.who, w: 3 }); });
    { const fc = H.CUES && H.CUES.list.find((x) => x.id === 'front'); if (fc) { const id = 'f:' + W.did + ':' + Math.round(fc.x) + ',' + Math.round(fc.y); if (!open.has(id) && !(S.leadDone || {})[id]) list.push({ id, k: 'front', x: fc.x, y: fc.y, where: H.nearName(fc.x, fc.y) || fc.tag, look: fc.label.replace(/^Look: /, '').replace(/^./, (c) => c.toUpperCase()), w: 3 }); } } /* a front's warning sign is on the street's lips (2026-12-21) */
    const m = H.mainStop(); if (m && !/HQ|Substation|Dispatch|Records/.test(m.where)) { /* nobody gossips that there are cop cars at the police station */ const id = 'm:' + m.key; if (!open.has(id) && !(S.leadDone || {})[id]) list.push({ id, k: 'main', x: m.x, y: m.y, where: m.where, w: 3 }); }
    CAND = { w: W, list }; CT = now; return list; }
  // pick the kind of lead first (a person who needs you most often), then one of that kind: a district full of shops
  // shouldn't drown out the one person asking for a cop
  const KW = { quest: 5, front: 3.5, main: 3, deed: 2.5, note: 2, view: 1.5, place: 1.5 };
  const pick = (list) => { const kinds = [...new Set(list.map((c) => c.k))], tot = kinds.reduce((n, k) => n + (KW[k] || 1), 0); let r = Math.random() * tot, k0 = kinds[0]; for (const k of kinds) { r -= KW[k] || 1; if (r <= 0) { k0 = k; break; } } const of = list.filter((c) => c.k === k0), hid = of.filter((c) => c.hidden), from = hid.length && Math.random() < .7 ? hid : of; return from[(Math.random() * from.length) | 0]; }; // a case only the street knows about comes up first
  const fill = (s, c) => s.replace(/\{(\w+)\}/g, (m, k) => (k === 'them' ? c.them || 'them' : c[k] != null ? c[k] : ''));
  // a passer-by tells you something: their voice, the lead, the mark on the map
  function hear(force, ped0) { const W = H.W(); if (!W || H.inside()) return false; const P = H.P, did = W.did;
    { const nick = nicknameOf(S), bk0 = H.barks() || [], pd = (H.peds() || []).find((p) => Math.hypot(p.x - P.x, p.y - P.y) < 3.6 && !bk0.some((b) => b.e === p)); if (nick && pd && S.nickShift !== (H.shiftNo ? H.shiftNo() : 0) && Math.random() < .25) { S.nickShift = H.shiftNo ? H.shiftNo() : 0; bk0.push({ e: pd, text: rnd(['Hey, that\'s ', 'Look, it\'s ', 'Oh, it\'s ']) + nick + '.', t: 4.5, t0: 4.5 }); saidAt = performance.now(); return true; } } // now and then the street just calls you by your nickname (paper.js)
    // a second source (interaction rec 39, Heaven's Vault): a lead you heard once is unconfirmed; now and then another
    // person on the street backs it up, and it firms up in your notes and on the map. Tall tales never get a second source.
    { const open = L().filter((l) => !l.done && l.did === did && !l.conf && l.k !== 'tall' && l.sh !== (H.shiftNo ? H.shiftNo() : 0) || (force === 2 && !l.done && l.did === did && !l.conf && l.k !== 'tall')), bk1 = H.barks() || [], p2 = (H.peds() || []).find((p) => Math.hypot(p.x - P.x, p.y - P.y) < 3.6 && !p.busy && !bk1.some((b) => b.e === p));
      if (open.length && (p2 || force === 2) && (force === 2 || Math.random() < .3)) { const l = open[0], v2 = p2 ? voiceOf(p2) : 'plain', tx = rnd(OPEN[v2]) + rnd(['You heard about ' + l.where + ' too? It\'s true, I saw it myself.', 'Whatever they told you about ' + l.where + ', it\'s real.', l.where + '? Yeah. Ask anyone on this block.']); l.conf = 1; H.saveS(); if (p2) bk1.push({ e: p2, text: tx, t: 6, t0: 6 }); H.note('Lead confirmed by a second source: ' + l.where + '.'); setTimeout(() => H.toast('\u{1f442} Second source: ' + l.where + ' is confirmed.'), 1200); H.buzz && H.buzz('tap'); return true; } }
    if (L().filter((l) => !l.done && l.did === did).length >= 3) return false; // three open leads per district at most: a few threads, not a checklist
    const bk = H.barks() || [], ped = ped0 || (H.peds() || []).find((p) => Math.hypot(p.x - P.x, p.y - P.y) < 3.6 && !p.busy && !bk.some((b) => b.e === p)); if (!ped && !force) return false;
    let c = null; const list = candidates();
    if (Math.random() < .12 && !lastTall) { const l = W.lots.filter((x) => x.name && x.door); if (l.length) { const lt = rnd(l); c = { id: 't:' + did + ':' + Date.now(), k: 'tall', x: lt.door[0] + .5, y: lt.door[1] + .8, where: lt.name, tall: (Math.random() * TALL.length) | 0 }; } } // now and then, nonsense
    { const hd = S.hidden = S.hidden || {}, done3 = L().filter((l) => l.did === did && l.done && !l.cold && l.k !== 'tall').length >= 3; if (!c && done3 && !hd[did] && !L().some((l) => l.k === 'hidden' && l.did === did && !l.done)) { const lots = W.lots.filter((x) => x.name && x.door); if (lots.length) { const lt = lots[(did * 7 + 3) % lots.length], h = HIDDEN[did % HIDDEN.length]; c = { id: 'h:' + did, k: 'hidden', x: lt.door[0] + .5, y: lt.door[1] + .8, where: lt.name, who: h[0], them: 'her' }; } } }
    if (!c) { if (!list.length) return false; c = pick(list); } lastTall = c.k === 'tall'; // never two tall tales in a row
    // half right (rec 4): one place tip in five names the wrong door. The real spot is a lot or two over; walking up and
    // noticing the mismatch pays a little more than a clean tip
    let real = null; if (/^(place|view|note)$/.test(c.k) && Math.random() < .2) { const nb = W.lots.filter((x) => x.name && x.door && x.name !== c.where && Math.hypot(x.door[0] - c.x, x.door[1] - c.y) < 12); if (nb.length) { const o = rnd(nb); real = { x: c.x, y: c.y, where: c.where }; c = Object.assign({}, c, { x: o.door[0] + .5, y: o.door[1] + .8, where: o.name }); } }
    const v = voiceOf(ped), op = rnd(OPEN[v]), body = fill(rnd(SAY[c.k]), c); let text = op + (!op || /[.?!]\s$/.test(op) ? cap(body) : (/^(Ever|You|Somebody|Something|There|Word|Half|Walk|Heard|If|Best|Go|I|Big|Next)\b/.test(body) && !/^I\b/.test(body) ? body.charAt(0).toLowerCase() + body.slice(1) : body)) + rnd(CLOSE[v]); // after "Look, " the sentence runs on in lower case
    { const src = H.metHere ? H.metHere() : null; if (src && !c.tall && Math.random() < .4 && !/^[A-Z][a-z]+ (says|told)/.test(text)) { text = src + ' says ' + text.charAt(0).toLowerCase() + text.slice(1); c.by = src; } } /* who it came from (dialogue plan item 31): a regular you know, by name */
    { const sl = !c.tall && typeof self !== 'undefined' && self.__pcSlant ? self.__pcSlant(did, c) : null; if (sl) { text += ' ' + sl[1]; c.slant = sl[0]; } } /* a group's slant on it (journey 43, neutral.js) */
    const lead = { slant: c.slant || null, by: c.by || null, id: c.id, k: c.k, did, x: c.x, y: c.y, hx: Math.round(P.x * 2) / 2, hy: Math.round(P.y * 2) / 2, where: c.where, /* hx, hy: where you heard it, for the thread on the map */ said: text.slice(0, 220), t: Date.now(), tall: c.tall, sh: H.shiftNo ? H.shiftNo() : 0, real };
    if (!S.leadIntro) { S.leadIntro = 1; setTimeout(() => H.radio && H.radio('Sgt. Castillo', 'People talk to a uniform. Most of it\'s nothing. Some of it is the whole case. Follow the good ones.'), 4200); } // the first lead introduces itself, once
    L().push(lead); if (L().length > 30) L().splice(0, L().length - 30); CAND = null; H.saveS();
    const barks = H.barks(); if (barks && ped) barks.push({ e: ped, text, t: 6.5, t0: 6.5 });
    if (H.sig) H.sig('lead'); /* the buzz goes through the one gateway below (mobile rec 298: this one ignored the setting) */
    H.note('Lead (street, unconfirmed): "' + text + '"' + (c.blurb ? ' ' + c.blurb : '') + (c.by && reliable(c.by) ? ' ' + c.by + ' has been right before.' : '')); setTimeout(() => H.toast('\u{1f442} New lead: ' + (c.k === 'quest' ? c.who + ', ' : '') + c.where + '. Marked on your map.'), 1400); H.buzz && H.buzz('tap'); saidAt = performance.now(); return true; }
  // a lead's sand clock (mechanics item 99, mech-k): warm the shift you heard it, cooling the next, cold after that.
  // The map label says which; following one while it's warm pays a little extra. A cold lead still counts, just less.
  function warm(sh) { for (const l of L()) { if (l.done || !l.where || (l.text && !l.tk)) continue; const t = (l.conf ? 'Confirmed: ' : 'Unconfirmed: ') + l.where + (sh === l.sh ? ' · ⏳ warm' : ' · ⌛ cooling'); if (l.text !== t) { l.text = t; l.tk = 1; } } }
  // who gave it (mechanics item 98, mech-k): a regular who passes a tip gets a record you keep, right or half right.
  // A source with three right and few misses is reliable: their tips pay more and say so in your notes.
  const rec = (by) => ((S.tipRec = S.tipRec || {})[by] = S.tipRec[by] || { r: 0, w: 0 });
  const reliable = (by) => { const R = by && (S.tipRec || {})[by]; return !!R && R.r >= 3 && R.r >= R.w * 3; };
  function paid(l) { if (l.k === 'tall') return; const sh = H.shiftNo ? H.shiftNo() : 0; if (l.sh === sh && !l.cold) { H.award(5, 'followed it while it was warm'); H.stat('leadWarm'); }
    if (l.by) { const R = rec(l.by); if (l.half) R.w++; else R.r++; if (reliable(l.by) && !l.half) { H.award(5, l.by + ', a reliable source'); H.stat('tipReliable'); } H.note('Source record: ' + l.by + ', ' + R.r + ' right' + (R.w ? ', ' + R.w + ' half right' : '') + (reliable(l.by) ? '. Reliable.' : '.')); H.saveS(); } }
  // you went: did it pan out?
  function follow(l) { if (l.real) { const r = l.real, said = l.where; l.real = null; l.half = 1; l.x = r.x; l.y = r.y; l.where = r.where; H.saveS(); H.award(5, 'noticed the tip was off'); H.dialogue([['@think', 'Nothing here. They said ' + said + '. ...No. They meant ' + r.where + '. Next door over.']], () => {}); return; } /* half right: the pin moves to where it really was */
  l.done = Date.now(); S.leadDone = S.leadDone || {}; S.leadDone[l.id] = 1; H.saveS(); H.stat('leads'); paid(l);
    if (l.k === 'hidden') { const did = H.W().did, h = HIDDEN[did % HIDDEN.length], id = H.sayAs ? H.sayAs('hid' + did, { name: h[0], icon: '\u{1f50d}', role: h[1] }) : 'narr'; S.hidden = S.hidden || {}; S.hidden[did] = Date.now(); H.saveS(); H.award(60, 'found ' + h[0]); H.dialogue(h[2].map((x) => [id, x[0]]).concat([['@think', 'Three tips to get here. Worth it.']]), () => {}, { kicker: 'SOMEONE NOBODY MENTIONS' }); return; }
    if (l.k === 'front') { const fc = H.CUES && H.CUES.list.find((x) => x.id === 'front'); H.award(15, 'followed a lead'); if (fc) H.CUES.act(fc); return; } /* the tip was the warning sign: walking up is looking into it */
    if (l.k === 'tall') { const tt = TALL_TRUE[l.tall || 0]; H.dialogue(TALL[l.tall || 0].map((x) => [x[0], fill(x[1], l)]).concat(tt ? [['narr', tt.line]] : []), () => { if (!tt) return; const S0 = H.S; S0.lore = S0.lore || {}; if (!LORE.some((e) => e.id === tt.page.id)) LORE.push({ id: tt.page.id, title: tt.page.title, when: 'chr:' + tt.page.id, text: tt.page.text }); if (!S0.lore['chr:' + tt.page.id]) { S0.lore['chr:' + tt.page.id] = 1; if (H.saveS) H.saveS(); } }, { kicker: 'A LEAD THAT WENT NOWHERE' }); /* rec 29: the true thing becomes a page */ H.wasteTime(10); return; } // the cost: ten minutes off the shift clock and a little pride
    if (l.k === 'deed') { /* the follow-up visit: the person is doing better, because of what you did */ const who = l.who || 'They'; H.award(25, 'follow-up visit'); H.stat('followUp'); H.dialogue([['narr', 'You stop by ' + l.where + '.'], ['@think', who + (who === 'They' ? ' look' : ' looks') + ' better than the last time you saw them. The porch light is fixed. Someone is laughing inside.'], ['narr', who + ': "You came back. Nobody comes back."']], () => {}, { kicker: 'A FOLLOW-UP VISIT' }); if (H.blockAt) H.blockAt(l.x, l.y, 1); return; }
    const pay = { quest: 30, place: 15, view: 20, note: 20, main: 25 }[l.k] || 15;
    H.award(pay, 'followed a lead'); H.sting && H.sting('card');
    H.banner('\u{1f442}', 'The tip was good', l.k === 'quest' ? 'They\'re right here, and they have something for you.' : l.k === 'main' ? 'This is where the case goes next.' : l.k === 'view' ? 'Somebody knew what they were talking about.' : l.k === 'note' ? 'There it is. Go read it.' : 'Now you know where ' + l.where + ' is.');
  }
  function tick(dt) { t -= dt; if (t > 0) return; t = 2.5; if (H.shiftNo) warm(H.shiftNo()); /* the labels keep time even while the street is busy */ if (!H.free()) return; const P = H.P, W = H.W(); if (!W) return;
    if (H.shiftNo) { const sh = H.shiftNo(); for (const l of L()) if (!l.done && l.k !== 'quest' && l.k !== 'main' && l.k !== 'hidden' && sh - (l.sh || sh) >= 2) { l.done = Date.now(); l.cold = 1; } } // a tip goes cold after two shifts: the man with the van moved on
    for (const l of L()) { if (l.done || l.did !== W.did) continue; if (Math.hypot(l.x - P.x, l.y - P.y) < 2.8) { if (H.cue && H.cue({ id: 'lead:' + l.id, x: l.x, y: l.y, icon: '\u{1f442}', label: 'Check the tip: ' + l.where, w: 1, ttl: 120000, kind: 'lead', remember: false, nodraw: 1, act: () => { if (!l.done) follow(l); } })) continue; follow(l); return; } }
    if (performance.now() - saidAt > (P.inCar ? 150000 : 70000) && !P.inCar && Math.random() < .35) { if (!offer()) hear(); } }
  // cues on: the walker who has heard something stops and watches you (an ear over them); ask, and they tell you
  function offer() { if (!H.cue) return false; const P = H.P, bk = H.barks() || [], ped = (H.peds() || []).find((p) => !p.bike && !p.dog && Math.hypot(p.x - P.x, p.y - P.y) < 6 && !p.busy && !p.flag && !bk.some((b) => b.e === p)); if (!ped) return true; saidAt = performance.now();
    ped.wait = 30; ped.path = []; ped.moving = false; ped.face = Math.sign((P.x - P.y) - (ped.x - ped.y)) || 1; const c = H.cue({ id: 'rumor', ent: ped, icon: '\u{1f442}', label: 'Ask what they heard', tag: 'Heard something', w: 1, ttl: 30000, kind: 'rumor', act: () => { ped.wait = 4; hear(false, ped); }, gone: (c2, seen) => { ped.wait = 0; return seen ? '\u{1f442} They had something to tell you. They\'ve moved on.' : null; } }); return !!c; } // on foot, among people, every minute or two
  // the marks: a soft ear over each open lead in this district, brighter as you get near
  function draw(list, vis, now) { if (H.inside()) return; const W = H.W(), P = H.P; for (const l of L()) { if (l.done || l.did !== W.did) continue; const d = Math.abs(l.x - P.x) + Math.abs(l.y - P.y); if (d > 46) continue; const [sx, sy] = H.iso(l.x, l.y); if (!vis(sx, sy)) continue;
      list.push({ d: l.x + l.y + .8, f: () => { H.ring(sx, sy, '#c4b5fd', now); H.bubble(sx, sy - 52, '\u{1f442}', '#c4b5fd', now); } }); } }
  function miniDots(dot) { const W = H.W(); if (!W) return; for (const l of L()) if (!l.done && l.did === W.did) dot(l.x, l.y, '#c4b5fd', 3); }
  const open = () => L().filter((l) => !l.done);
  // the rumor web (interaction rec 17): each lead you're still chasing, as a thread from where you heard it to where it
  // points, like a ship's log of who told you what. Read by the full map only when it's open.
  function threads() { const W = H.W(); if (!W) return []; const out = []; for (const l of L()) if (!l.done && l.did === W.did && l.hx != null && l.x != null) out.push([l.hx, l.hy, l.x, l.y, l.tall ? 'rgba(248,180,90,.6)' : l.conf ? 'rgba(134,239,172,.8)' : 'rgba(196,181,253,.6)']); /* a confirmed lead's thread turns green */ return out; }
  return { tick, draw, miniDots, hear, follow, offer, open, candidates, threads };
}
