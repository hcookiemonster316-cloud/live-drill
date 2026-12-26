// History's villains have living families (journey rec 24). A case about the past has people in the present who will
// be hurt or healed by the answer, on both sides. Three wrongs, each with the family that paid for it and the family
// of the person really responsible, still living in Port Meridian:
// - 1987, the relief fund (the Ledger, epicdata.js and sidex.js): the city blamed Walter Marsh (Della Marsh is his
//   daughter); Mayor Harlan Cobb invented the theft. Once the Ledger closes, his granddaughter Claire Cobb, a fourth
//   grade teacher with Della's nephew in her class, is waiting on Magnolia Terrace.
// - 1974, the highway: Rosa and Grandma Ruth say nobody asked Maple Court. The Records Annex's highway file shows the
//   route moved in pencil, "per Comm. R. Larkin", off the commissioner's own grove and through the Ortegas'. His
//   granddaughter Laura Larkin runs the Eastside Community Center, whose hall still carries his name.
// - 1991, the paper mill: Lupe says the town still blames the strike. The Annex's Palmetto Paper file holds the bill of
//   sale for the machines, signed by owner Edwin Pembrook four months before anybody walked out. His granddaughter
//   Meredith Pembrook is at the empty mill with a FOR SALE sign; Sal Romano at the union hall is the strike captain's son.
// Each meeting is a gray choice with no wrong answer under policy (bring the families together, keep it private, or
// put it on the record), and each choice leaves its own city: a sign on the street, a Gazette brief, and what the
// wronged family's regular says about it later. The Annex finds open hooks (cliff.js hr_*), paid by the meeting.
// Works in any district order: each wrong opens from what the save has heard, not where it started.
// Loop: take a call -> choose -> the city remembers. Reads the Ledger (S.side), the regulars' talk (S.thDone) and the
// Ledger's flags; feeds hooks, street signs (S.ever.place, act2.js MARKS), the Gazette (S.gzB), regulars' talk
// (convo.js THREADS) and RP. Lazy: truths.js loads it; its check rides the truths' one-second tick and adds at most
// one cue.
import { MARKS } from './act2.js';
import { THREADS } from './convo.js';
import { MYSTERY } from './epicdata.js';
import { SEATS } from './rooms.js';
import { NPCS } from './data.js';
import { FACES, face } from './courts.js';

const ledgerDone = (S) => { const q = MYSTERY.find((m) => m.id === 'ledger5'); return !!q && ((S.side || {}).ledger5 || 0) >= q.steps.length; };
const T = (o) => o; /* a readable marker for a scene line list */
export const WRONGS = {
  cobb: { d: 4, at: 'Magnolia Terrace', room: 'cobbhome', seat: [[3, 7], [11, 7]], look: { sex: 'f', shirt: '#1d4ed8', pants: '#374151', hair: '#3b2414', skin: '#e0ac69', lanyard: '#15803d' },
    inNarr: 'The Cobb house. The front door is open a crack. In the front room, a woman with a school lanyard stands by the window, the newspaper folded small in her hand.', who: 'claire', name: 'Claire Cobb', year: 1987, open: (S) => ledgerDone(S), find: null, regular: null,
    label: 'A woman waiting on the Cobb steps', kicker: 'MAGNOLIA TERRACE · THE COBB HOUSE',
    meet: (S) => T([['narr', 'Magnolia Terrace. A woman with a school lanyard sits on the Cobb house steps, the newspaper folded small in her lap.'],
      ['claire', 'Claire Cobb. Harlan is my grandfather.'], ['claire', '(holds up the fold) "CORRECTION, 1987." I read it four times on my lunch break.'],
      (S.flags || {}).cobbSworn ? ['claire', 'He signed your statement. He told me that night. I made him tea and couldn\'t look at him.'] : ['claire', 'He told me you didn\'t make him swear to anything. Some of the Terrace thinks that\'s worse.'],
      ['claire', 'I teach fourth grade at Founders Elementary. Della Marsh\'s nephew sits in my second row.'], ['@think', 'She didn\'t come out here to defend him.']]),
    ch: [{ k: 'meet', t: '"You could tell Della that yourself."', reply: [['claire', 'And say what? Sorry my family took thirty years from yours?'], ['claire', '(a long breath) Yes. That, I suppose. Tomorrow, before I lose my nerve.']] },
      { k: 'quiet', t: '"His choices aren\'t yours. You don\'t owe anyone a speech."', reply: [['claire', 'That\'s kind. I\'d like to believe it.'], ['claire', 'His name is on the paper. Mine is on the classroom door.']] },
      { k: 'fund', t: '"Ask him to give the Marshes back what he can."', reply: [['claire', 'Money? He has a little. More than Walter Marsh ever did.'], ['claire', 'It won\'t fix a name. It might fix a few tuitions. I\'ll ask him.']] }],
    out: { meet: { sign: ['MARSH AND COBB', 'ONE BENCH'], at: 'Gavel Green', gz: ['Two Families, One Bench', 'Della Marsh and Claire Cobb gave a bench to Gavel Green together. Neither would say much. Both sat on it for an hour.'] },
      quiet: { sign: null, gz: ['The Cobbs Keep Quiet', 'A week after CORRECTION, 1987, nobody from the Cobb family has called the Gazette. The reporter who wrote it says she isn\'t waiting.'] },
      fund: { sign: ['MARSH FUND', 'FOR STUDENTS'], at: 'Founders Elementary', d: 0, gz: ['A Scholarship in Walter Marsh\'s Name', 'Harlan Cobb has paid for a scholarship at Founders Elementary in the name of the man he blamed. Della Marsh calls it "a start, from the wrong checkbook."'] } } },
  route: { d: 1, at: 'Eastside Community Center', room: 'larkin', seat: [[5, 6], [6, 6]], look: { sex: 'f', shirt: '#9a3412', pants: '#1f2937', hair: '#a16207', skin: '#f1c9a5' },
    inNarr: 'The gym at the Eastside Community Center. Over its doors, in brass: LARKIN HALL. A woman with a key ring is turning off the lights one bank at a time.', who: 'laura', name: 'Laura Larkin', year: 1974, open: (S) => { const D = S.thDone || {}; return D['rosa:stone'] != null || D['ruth:olddays'] != null; }, regular: 'rosa',
    find: { title: 'the 1974 highway file', lines: [['narr', 'The State Road file, 1974, rolled maps in a tube. The first survey runs the highway west of Maple Court, straight through a grove marked LARKIN.'],
      ['narr', 'The second map is the same, except for one line in soft pencil, bending east through the Ortega trees. In the margin: "Move per Comm. R. Larkin."'], ['@think', 'Nobody asked Maple Court because somebody had already asked the commissioner.']],
      hook: 'The 1974 highway was moved in pencil, "per Comm. R. Larkin," off his grove and through Maple Court. The Larkin name is still on a building in Eastside.' },
    label: 'Laura Larkin, closing up the center', kicker: 'EASTSIDE COMMUNITY CENTER · LARKIN HALL',
    meet: () => T([['narr', 'The Eastside Community Center. Over the gym doors, in brass: LARKIN HALL. A woman with a key ring is turning off the lights one bank at a time.'],
      ['laura', 'Laura Larkin. I run the center. You\'re the one who pulled the highway file, Ada says.'], ['laura', 'I grew up hearing he fought for this neighborhood. That\'s what the brass is for.'],
      ['laura', 'Rosa Ortega\'s grandkids play ball under that sign every Saturday.'], ['@think', 'She wants to be told it\'s not hers to carry. Or that it is.']]),
    ch: [{ k: 'meet', t: '"Rosa should hear it from you, not from a file."', reply: [['laura', 'From a Larkin. On Maple Court.'], ['laura', '(turns the key ring over) She deserves that. I\'ll bring the map.']] },
      { k: 'rename', t: '"The name on the hall is the board\'s call. Show them the map."', reply: [['laura', 'They\'ll take it down. They should.'], ['laura', 'My mother will never forgive me. Okay.']] },
      { k: 'record', t: '"The file is public. I\'m telling the Gazette where it is."', reply: [['laura', 'Thank you for telling me first. Most people wouldn\'t.'], ['laura', 'The phone\'s going to ring all week.']] }],
    out: { meet: { sign: ['ORTEGA ROW', 'NEW TREES'], at: 'Maple Court', gz: ['Orange Trees Along the Sound Wall', 'Laura Larkin and Rosa Ortega planted a row of orange trees where the highway cut Maple Court. Rosa named the row for her father-in-law.'], line: 'Laura Larkin came to my register with a map and a shovel. We planted Teodoro\'s row together. I didn\'t expect to like her.' },
      rename: { sign: ['MAPLE COURT', 'HALL'], at: 'Eastside Community Center', gz: ['Larkin Hall Renamed', 'The community center board voted to rename Larkin Hall after the street the 1974 highway split. Laura Larkin cast the deciding vote.'], line: 'They took the brass down. Maple Court Hall. It\'s good. Nobody from the family came to say anything to us, though.' },
      record: { sign: null, gz: ['The Pencil Line', 'A 1974 survey shows the highway was moved through Maple Court at the request of Commissioner R. Larkin, whose grove it spared.'], line: 'I read it in the Gazette with everybody else. Fifty years of "nobody asked," and now everybody knows who did the asking.' } } },
  mill: { d: 3, at: 'Palmetto Paper Co.', room: 'millofc', seat: [[4, 9], [5, 10]], look: { sex: 'f', shirt: '#57534e', pants: '#1f2937', hair: '#111827', skin: '#f1c9a5', top: 'jacket' },
    inNarr: 'The Palmetto Paper machine floor, empty to the walls. In the office over it, a woman in a good coat is reading the realtor\'s listing like she wrote it.', who: 'meredith', name: 'Meredith Pembrook', year: 1991, open: (S) => (S.thDone || {})['lupe:mill'] != null, regular: 'lupe',
    find: { title: 'the Palmetto Paper file', lines: [['narr', 'Palmetto Paper Co., 1991: payroll, the strike notice, the closing notice. Under them, a bill of sale on a Georgia mill\'s letterhead.'],
      ['narr', 'Two paper machines, sold and to be shipped in the fall. Signed Edwin Pembrook, owner. Dated four months before Local 12 walked out.'], ['@think', 'The strike didn\'t close the mill. The mill was already sold.']],
      hook: 'Edwin Pembrook sold Palmetto Paper\'s machines four months before the strike that everybody blames for the closing. The Pembrook family still owns the empty mill.' },
    label: 'A woman by the FOR SALE sign at the mill', kicker: 'PALMETTO PAPER CO. · THE MILL GATE',
    meet: () => T([['narr', 'The Palmetto Paper gate. A realtor\'s sign is zip-tied to the chain link. A woman in a good coat is reading it like she wrote it.'],
      ['meredith', 'Meredith Pembrook. It\'s my family\'s lot, for another month.'], ['meredith', 'You\'re the one Ada gave the file to. I knew there was a bill of sale. I didn\'t know anyone else would read it.'],
      ['meredith', 'The union hall made an offer. Sal Romano. His father led the strike. I priced the lot so he couldn\'t afford it.'], ['@think', 'She came here to decide something, not to confess.']]),
    ch: [{ k: 'meet', t: '"Show Sal Romano the bill of sale. Then sit down with him."', reply: [['meredith', 'He\'ll want to throw it at me. He\'d be right.'], ['meredith', 'Fine. I\'ll call the hall tonight.']] },
      { k: 'plaque', t: '"Put the truth on the gate, whoever buys it."', reply: [['meredith', 'A plaque. On my grandfather\'s mill. Saying what he did.'], ['meredith', '...I can pay for brass. That part I can do.']] },
      { k: 'record', t: '"It\'s a public file. The Gazette should know where to look."', reply: [['meredith', 'You could have just handed it back to me.'], ['meredith', 'No. It was never mine to keep. Go ahead.']] }],
    out: { meet: { sign: ['UNION TRAINING', 'LOCAL 12'], at: 'Millworker Row', gz: ['Union Hall Buys the Mill Lot', 'Meredith Pembrook sold the old Palmetto Paper lot to the union hall at its offer. Sal Romano says the first class there will learn to weld.'], line: 'Sal Romano ate here last night and cried into his eggs. Pembrook sold him the mill. My father would have walked the line for that.' },
      plaque: { sign: ['LOCAL 12', 'NOT THE STRIKE'], at: 'Millworker Row', gz: ['A Plaque at the Mill Gate', 'A new plaque at Palmetto Paper says the mill\'s machines were sold before the 1991 strike. Meredith Pembrook paid for it.'], line: 'There\'s brass on the gate now that says what my father always said. I read it on my way in every morning.' },
      record: { sign: null, gz: ['Machines Sold Before the Strike', 'A 1991 bill of sale shows Palmetto Paper\'s owner sold its machines four months before Local 12 walked out. The strikers\' families say they knew.'], line: 'Thirty-five years people said my father killed the mill. One article. I cut it out and taped it by the register.' } } } };
// the regulars the wrongs open from (the mill's: Lupe, whose father walked the line)
const LUPE = { k: 'mill', o: 'Who used to eat here before the mill closed?', a: 'The whole night shift. Then the strike in \'91, and the mill closed, and half of them never ate out again. People still say the strike killed it.',
  r: [['c:Was your father in the strike?', 'He walked the line every day. He died hearing he cost three hundred people their jobs.'], ['w:That\'s a heavy thing to carry.', 'He carried it. I just serve the eggs.'], ['s:Is that what really happened?', 'Ask the Records Annex. Ask anybody but a Pembrook.']] };
const ADA = (w) => ({ k: 'hr_' + w, o: w === 'route' ? 'Does the Annex keep the 1974 highway file?' : 'Does the Annex keep anything on the paper mill?', a: w === 'route' ? 'The State Road file. Rolled maps in a tube in the stacks. Come by the counter, I\'ll pull it.' : 'Palmetto Paper Co., three boxes, 1991. Nobody\'s asked for them in thirty years. Come by the counter.',
  r: [['c:What will I find?', 'Whatever was written down. That\'s the only kind of answer I keep.'], ['w:Thank you, Ms. Ada.', 'Thank me when you\'ve read it.'], ['f:Is it dusty?', 'Everything is dusty. That\'s how you know nobody changed it.']] });

// what she says if you stop by after (in the room, the same shift or later)
const AFTER = { cobb: { meet: 'I called Della. We\'re having coffee Thursday. I\'ve changed my shirt three times and it\'s Monday.', quiet: 'I keep reading the correction. It doesn\'t get shorter.', fund: 'He wrote the check. His hand shook. I don\'t know if it was age.' },
  route: { meet: 'Rosa says Saturday, nine, bring gloves. I own gloves now.', rename: 'The board meets Tuesday. I\'m bringing the map and a screwdriver.', record: 'The phone hasn\'t stopped. I\'m letting it ring.' },
  mill: { meet: 'Sal Romano called back. He didn\'t yell. That was worse.', plaque: 'The brass people need the words by Friday. I keep writing "sold" and crossing it out.', record: 'The Gazette called. I told them where the file is. That\'s all I told them.' } };
const CAST = { claire: { name: 'Claire Cobb', icon: '🍎', role: 'Fourth grade teacher · Harlan Cobb\'s granddaughter' }, laura: { name: 'Laura Larkin', icon: '🔑', role: 'Director, Eastside Community Center' }, meredith: { name: 'Meredith Pembrook', icon: '🧥', role: 'Owner of the old Palmetto Paper lot' } };
export function installHeirs(H) {
  const cast = () => { const P = globalThis.__pc; if (!P || !P.TEMP) return; for (const k in CAST) if (!P.TEMP[k]) P.TEMP[k] = CAST[k]; }; cast();
  const S = H.S, R = () => (S.heirs = S.heirs || {}), shifts = () => ((S.stat || {}).shifts || 0), HK = () => H.arcs && H.arcs.hooks;
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  if (THREADS.lupe) { gated(THREADS.lupe); if (!THREADS.lupe.some((x) => x.k === 'mill')) THREADS.lupe.push(LUPE); }
  if (THREADS.ada) { gated(THREADS.ada); ['route', 'mill'].forEach((w) => { if (!THREADS.ada.some((x) => x.k === 'hr_' + w)) THREADS.ada.push(Object.assign({ need: (S0) => WRONGS[w].open(S0) }, ADA(w))); }); }
  // the wronged family's regular, after the meeting: what came of it, in their own words
  for (const w in WRONGS) { const W0 = WRONGS[w], id = W0.regular; if (!id || !THREADS[id]) continue; gated(THREADS[id]); if (THREADS[id].some((x) => x.k === 'hr_' + w)) continue;
    THREADS[id].push({ k: 'hr_' + w, need: (S0) => !!(((S0.heirs || {})[w] || {}).k), o: w === 'route' ? 'Did you hear about the highway file?' : 'Did you hear about the mill file?', get a() { const S0 = THREADS[id]._S || S, k = ((S0.heirs || {})[w] || {}).k; return (W0.out[k] || {}).line || '...'; },
      r: [['w:I\'m glad it came out.', 'Me too. Mostly I\'m glad somebody went and looked.'], ['c:How is the other family taking it?', 'Ask them. I\'m not carrying their half.'], ['s:It doesn\'t change what happened.', 'No. It changes what people say happened. Out here that\'s most of it.']] }); }
  function cue(id, l, label, tag, act, dy) { const C = H.cues && H.cues(); if (!C || C.list.some((x) => x.id === id)) return; C.add({ id, x: l.door[0] + .5, y: l.door[1] + (dy || 1.1), icon: '🕯', label, tag, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act }); }
  const lot = (W, at) => W && W.lots.find((x) => x.name === at && x.door);
  function sign(o) { if (!o || !o.sign) return false; const d = o.d != null ? o.d : o._w.d, e = (S.ever = S.ever || {}); e.place = e.place || {}; const k = d + ':' + o.at; if (e.place[k]) return false; e.place[k] = { sign: o.sign[0], sub: o.sign[1], col: '#f5b800', why: 'Two families, one answer' };
    MARKS.push({ q: 'ever:' + k + ':' + o.sign[0], ever: 1, px: 1, d, at: o.at, text: o.sign[0], sub: o.sign[1], col: '#f5b800', ox: 0 }); return true; }
  // the Annex: the file that names the other family
  function find(w) { const W0 = WRONGS[w], SC = (globalThis.__pc || {}).SC, set = SC && SC.XS && SC.XS.PAINT.annex ? { kind: 'annex', at: 'County Records Annex', who: null, extra: [] } : null;
    H.dialogue(W0.find.lines, () => { const r = R(); r[w] = Object.assign(r[w] || {}, { f: shifts() }); const hk = HK(); const q = hk && hk.open ? hk.open('hr_' + w) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 3, key: 'hrq' + w });
      if (H.award) H.award(20, 'the file'); if (H.stat) H.stat('heirFile'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); }, { kicker: 'COUNTY RECORDS ANNEX · ' + W0.find.title.toUpperCase(), ts: { kind: 'look', place: 'County Records Annex', mood: 'quiet', cast: {} }, set }); }
  // the meeting: a gray choice, three cities
  function meet(w, at) { cast(); const W0 = WRONGS[w], lines = W0.meet(S).slice(); if (at && W0.inNarr) lines[0] = ['narr', W0.inNarr]; /* in the room itself */
    lines.push(['choice', W0.ch.map((c) => ({ t: c.t, fx: () => { const r = R(); r[w] = Object.assign(r[w] || {}, { k: c.k, m: shifts() }); }, reply: c.reply }))]);
    H.dialogue(lines, () => { const r = R(), k = (r[w] || {}).k; if (!k) return; const o = Object.assign({ _w: W0 }, W0.out[k]), signed = sign(o); if (o.gz) { const G = (S.gzB = S.gzB || []); G.push(o.gz); while (G.length > 3) G.shift(); }
      const hk = HK(); const out = hk && hk.event ? hk.event('heir:' + w) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 2, key: 'hra' + w }); });
      if (H.award) H.award(30, 'two families'); if (H.stat) H.stat('heirMet'); if (H.buzz) H.buzz('ok'); if (H.beat) H.beat(() => H.jot('🕯 ' + W0.name + (signed ? '. Something new on the street at ' + o.at + '.' : '. The Gazette has it next shift.')), { after: 6, key: 'hrm' + w }); if (H.saveS) H.saveS(); },
      { kicker: W0.kicker, focus: at || undefined, ts: { kind: 'talk', place: W0.at, mood: 'quiet', cast: { [W0.who]: { name: W0.name, want: 'to know what to do with the truth', fears: 'being the villain\'s family', hides: 'that she already suspected' } } } }); }
  function tick() { const r = R(), W = H.W && H.W(); if (!W || W.did == null) return;
    for (const w in WRONGS) { const W0 = WRONGS[w], st = r[w] || {}; if (st.k || !W0.open(S)) continue;
      if (W0.find && st.f == null) { const D = S.thDone || {}; if (W.did === 4 && D['ada:hr_' + w] != null) { const l = lot(W, 'County Records Annex'); if (l) cue('hr_f_' + w, l, 'Read ' + W0.find.title, 'County Records Annex', () => find(w), 1.6); } continue; }
      if (!W0.find && st.o == null) { st.o = shifts(); r[w] = st; const hk = HK(); if (hk && hk.open) hk.open('hr_' + w); if (H.saveS) H.saveS(); continue; } /* the Ledger closed: the Cobb hook opens now and pays next shift */
      if (!due(w) || W.did !== W0.d) continue; const l = lot(W, W0.at); if (!l) continue; const P = globalThis.__pc, shut = P && P.shopShut ? P.shopShut(l) != null : true;
      if (shut) cue('hr_m_' + w, l, W0.label, W0.at, () => meet(w)); /* after hours, the meeting is on the step */ else cue('hr_m_' + w, l, W0.label + ', inside', W0.at, () => { if (P && P.enterBuilding) P.enterBuilding(l); }); } }
  // the meeting waits in the room it's about (rooms.js): she stands there when you walk in
  function due(w) { const W0 = WRONGS[w], st = R()[w] || {}; if (st.k || !W0.open(S)) return false; const t = W0.find ? st.f : st.o; return t != null && shifts() > t; }
  // the other family comes back into the room once the meeting sent them (Della to Claire's, Sal Romano to the mill
  // office, Rosa to the gym): the payoff stands where the choice was made
  const OTHER = { cobb: { meet: 'Coffee was Thursday. She showed me the study. Her grandfather\'s boxes are full of my father\'s name, in his handwriting.', fund: 'A scholarship from the wrong checkbook. I came to say that to her face. Then she made tea, and I stayed.' },
    mill: { meet: 'She sold it to the hall. I\'m measuring this office for a welding class. My father\'s desk was right about here.', plaque: 'The brass goes on the gate Friday. She sent me the words first. I made her keep one: "sold."', record: 'Read it at Lupe\'s counter in the Gazette. Came to see where he signed it. It\'s a smaller room than I thought.' },
    route: { meet: 'Laura brought a map and a shovel. Saturday, nine. I came to check she meant it. She meant it.' } };
  const WHO2 = { cobb: { id: 'marsh', name: 'Della Marsh', icon: '📰', look: { sex: 'f', shirt: '#7f1d1d', pants: '#1f2937', hair: '#9ca3af', skin: '#8d5524', glasses: true } }, mill: { id: 'sal', name: 'Sal Romano', icon: '🔧', look: FACES['Sal Romano'] }, route: { id: 'rosa' } };
  const other = (w, k, W0) => { const t = (OTHER[w] || {})[k], o = WHO2[w]; if (!t || !o) return null; const n = o.look ? o : NPCS.find((x) => x.id === o.id); if (!n) return null; const at = W0.seat.map(([c, r]) => [c + 1, r + 1]);
    return { id: o.id, name: n.name, icon: n.icon, look: n.look, at, act() { const sp = o.look && H.sayAs ? H.sayAs(o.id, { name: n.name, icon: n.icon, role: o.id === 'sal' ? 'Millworkers Union Hall' : 'Reporter, the Port Meridian Ledger', look: face(o.look) }) : o.id; H.dialogue([[sp, t]], () => { const r = R()[w]; if (r && !r.o2) { r.o2 = 1; if (H.award) H.award(10, 'both families'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); } }, { kicker: W0.kicker, focus: [this.x, this.y], ts: { kind: 'talk', place: W0.at, mood: 'quiet', cast: {} } }); } }; };
  SEATS.push((I) => { for (const w in WRONGS) { const W0 = WRONGS[w]; if (I.key !== W0.room) continue; const st = R()[w] || {}; if (!due(w) && !(st.k && shifts() <= (st.m || 0) + 3)) continue; /* after the meeting she's still there that shift and the next three */
    return [{ id: W0.who, name: W0.name, icon: CAST[W0.who].icon, look: W0.look, at: W0.seat, act() { const k = (R()[w] || {}).k; if (!k) return meet(w, [this.x, this.y]); H.dialogue([[W0.who, AFTER[w][k] || AFTER[w].meet]], () => {}, { kicker: W0.kicker, focus: [this.x, this.y], ts: { kind: 'talk', place: W0.at, mood: 'quiet', cast: {} } }); } }].concat(st.k && shifts() > (st.m || 0) ? [other(w, st.k, W0)].filter(Boolean) : []); } return null; }); /* the other family: from the shift after the meeting */
  return { tick, find, meet };
}
