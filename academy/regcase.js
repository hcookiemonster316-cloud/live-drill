// A regular's problem becomes a case (satisfaction 260, Journey24, 2026-12-28). Data for hooks2.js, like ptcase.js.
// The people you know have a fear on their sheet (personsheet.js: what talkstate reads). Once one of them trusts you
// (four hearts), the fear stops being talk: a man on the phone says he's their son in jail and needs gift cards; a man
// in a nice car says the county is taking the house unless they sign today; a kid tries the shop's back door three
// nights running. Two beats at the regular's own door (their home or their shop, inside), a shift or more apart: they
// ask, then it comes to a head with the other person there. Four answers each, two right, one a slip that goes in your
// file (conduct.js), one gray. A good answer is +1 heart with them and district trust; the good ending walks up to you
// in their own look (hooks2's helper); the city remembers.
// Which regular: the first in the district you're working who has four hearts, an indoor place and the fear this case
// is about; kept in the save (S.rc260) so their name, look and door stay the same across shifts and reloads.
// Loop: drive the city -> the people you know -> trust -> a case of their own -> the city remembers. Reads S.npc and
// the sheet; feeds hooks2 (the cue, the scene, conduct, trust, the helper, the Gazette) and their hearts.
import { sheetOf } from './personsheet.js';
import { ENTER } from './gametext.js';
import { sexOf } from './persona.js';
const pc = () => globalThis.__pc || {};
const S0 = () => pc().S || {};
const regsOf = () => { const P = pc(); return (typeof P.regs === 'function' ? P.regs() : P.regs) || []; };
const looks = (n) => { const k = n.kit || {}; return { sex: n.sex || sexOf(n.name, n.role, n.id), shirt: k.shirt || '#475569', pants: k.pants || '#1f2937', hair: n.hair || '#2b1d14', skin: n.skin || '#c68e63' }; };
const first = (nm) => String(nm || '').replace(/^((Mr|Mrs|Ms|Miss|Dr|Coach|Grandma|Grandpa|Big|Old)\.?\s+)+/i, '').split(' ')[0];
// the regular this case is about: kept, or found now (cheap: one pass over the district's regulars, at most twice a second)
const cache = {}; function pick(ch) { const S = S0(), Z = (S.rc260 = S.rc260 || {}); if (Z[ch.id]) return Z[ch.id]; const W = pc().W, t = Date.now(); if (!W || W.did == null || (cache[ch.id] || 0) > t) return null;
  const taken = new Set(Object.values(Z).map((p) => p.id)); for (const r of regsOf()) { const n = r && r.n; if (!n || n.cat || n.mv || taken.has(n.id) || ((S.npc || {})[n.id] || 0) < 4 || !r.lot || !r.lot.name || !r.lot.door || !ENTER[r.lot.kind]) continue; const sh = sheetOf(n); if (!sh || !ch.fits.test(sh.want + ' ' + sh.fear)) continue; return { id: n.id, name: n.name, look: looks(n), lot: r.lot.name, did: W.did, icon: n.icon || '🏠' }; } cache[ch.id] = t + 500; return null; } /* nobody yet: look again in half a second */
const busy = (S, id) => { const r = (S.j12 || {}).ch || {}; return REGCASE.some((c) => c.id !== id && r[c.id] && r[c.id].n > 0 && !r[c.id].end); }; /* one at a time */
const start = (ch) => (S) => { if (((S.stat || {}).shifts || 0) < 5 || busy(S, ch.id)) return false; const p = pick(ch); if (!p) return false; const Z = (S.rc260 = S.rc260 || {}); Z[ch.id] = p; return true; };
const at = (ch) => (d) => { const p = (S0().rc260 || {})[ch.id]; return p && p.did === d ? p.lot : '(their door)'; };
const heart = (ch) => (k) => { const S = S0(), p = (S.rc260 || {})[ch.id]; if (!p) return; S.npc = S.npc || {}; S.npc[p.id] = Math.max(0, (S.npc[p.id] || 0) + k); }; /* hooks2 finish: e.hr */
// the regular as a hooks2 person: their own name, role and look (read live, so it is whoever this save picked)
function mk(c) { const ch = Object.assign({ d: null, kind: 'regular', hr: null }, c); const pk = ch.pk, people = Object.assign({}, ch.others);
  Object.defineProperty(people, pk, { enumerable: true, get() { const p = (S0().rc260 || {})[ch.id] || { name: 'Your regular', look: { shirt: '#475569', pants: '#1f2937', hair: '#2b1d14', skin: '#c68e63' }, icon: '🏠' }; return { name: p.name, icon: p.icon, role: 'Someone you know', look: p.look }; } });
  ch.people = people; ch.hr = heart(ch); const nm = () => first(ch.people[pk].name); ch.beats = ch.beats.map((B, i) => { const b = Object.assign({}, B, { at: at(ch) }); if (i === 0) b.start = start(ch);
    Object.defineProperty(b, 'cue', { enumerable: true, get: () => B.cue(nm()) }); Object.defineProperty(b, 'kick', { enumerable: true, get: () => B.kick(nm()) }); if (B.end) b.end = { get good() { return B.end.good(nm()); }, get mixed() { return B.end.mixed(nm()); } }; return b; }); return ch; }
export const REGCASE = [
  mk({ id: 'rc_call', fits: /son to call|alone in the house/, pk: 'rcA', others: { rcVoice: { name: 'Voice on the phone', icon: '📞', role: 'Says he is family', look: { sex: 'm', shirt: '#1f2937', pants: '#111827', hair: '#1a1a1a', skin: '#c68e63' } } },
    beats: [
      { cue: (n) => n + ' asked you to come in. Something about a phone call', icon: '📞', kick: (n) => n.toUpperCase() + '\'S CASE · THE CALL', who: ['rcA'],
        set: () => [['narr', 'The phone sits on the kitchen table like it might ring again.'], ['rcA', 'A young man called, crying. He said he was my son, in a jail upstate.'], ['rcA', 'He needs two thousand in gift cards for bail by tonight.'], ['rcA', 'He said not to tell anyone. I already bought one card.']],
        opts: () => [['Call their son on the number they already have.', 'good', [['narr', 'You dial the number on the fridge. It rings twice.'], ['rcA', '(a sleepy voice on the speaker) Hello? What jail? I\'m at work. (they sit down hard)']], { trust: 1, hr: 1 }],
          ['Keep the card numbers and report the scam.', 'good', [['rcA', 'I scratched the silver off already. (they slide the card over) Is the money gone?']], { trust: 1, hr: 1, note: 'A phone scam on your beat: a caller posing as a son in jail, asking for gift cards.' }],
          ['Tell them to buy the rest so he gets home.', 'slip', [['narr', 'A hand goes to a wallet. The next card would go where the first one went.']], {}, { what: 'Told a fraud victim to keep paying a phone scammer.', out: 'Poor advice to a fraud victim, counseled.' }],
          ['Tell them it is a family matter, not ours.', 'mixed', [['rcA', '(a long look at the phone) Then who do I call?']], { hr: -1 }]] },
      { gap: 1, cue: (n) => n + ' says the caller called back. Go in', icon: '📞', kick: (n) => n.toUpperCase() + '\'S CASE · HE CALLED BACK', who: ['rcA', 'rcVoice'],
        set: () => [['rcA', 'He called again this morning. Three thousand now, and he says a courier will come to the door for it.'], ['narr', 'The phone buzzes on the table. The same number. They put it on speaker.'], ['rcVoice', '(on the speaker, fast) Ma, please, they\'re moving me tonight. The man is on his way.']],
        opts: () => [['Pass the courier plan on to the detectives.', 'good', [['rcA', '(hanging up) Detectives. For me. (a breath) All right.']], { trust: 1, hr: 1, note: 'The phone scam on your beat sends a courier to the door for cash. Passed to detectives.' }],
          ['Have them block the number and tell family.', 'good', [['rcA', 'Blocked. And I\'m calling my son tonight. For real this time.']], { trust: 1, hr: 1 }],
          ['Get on the phone and threaten the caller.', 'slip', [['narr', 'He hangs up mid-sentence. Nothing you said was evidence, and now he knows police are there.']], {}, { what: 'Threatened a suspect on a victim\'s phone, off any case.', out: 'Unprofessional conduct, counseled.' }],
          ['Tell them to hang up and never answer again.', 'mixed', [['rcA', 'Never answer. What if it really is him one day?']], {}]],
        end: { good: (n) => n + ' kept the scratched card as a reminder, and calls their son on Sundays now. He calls back.', mixed: (n) => n + ' lets the phone ring now, every time. Some of those calls were real.' } }] }),
  mk({ id: 'rc_house', fits: /house they|property taxes/, pk: 'rcB', others: { buyer: { name: 'Grant Vey', icon: '🧾', role: 'Says he buys houses', look: { sex: 'm', shirt: '#e5e7eb', pants: '#1f2937', hair: '#8a5a2b', skin: '#f1c9a5', tie: '#7f1d1d' } } },
    beats: [
      { cue: (n) => n + ' asked you in. A man keeps coming about the house', icon: '🏠', kick: (n) => n.toUpperCase() + '\'S CASE · THE HOUSE', who: ['rcB'],
        set: () => [['narr', 'A business card on the table: CASH FOR YOUR HOME. CLOSE IN SEVEN DAYS.'], ['rcB', 'A man in a nice car has come by three times. He says the county is about to take my house for taxes.'], ['rcB', 'He says he can save me if I sign today.'], ['rcB', 'I\'ve lived in this house since before you were born. I don\'t know what\'s true.']],
        opts: () => [['Call the tax office and check what is owed.', 'good', [['narr', 'Ten minutes on hold. Then a clerk: one year behind, and there is a payment plan. Nobody is taking anything this month.'], ['rcB', 'A payment plan. (sitting down) He said today.']], { trust: 1, hr: 1 }],
          ['Tell them to sign nothing before legal aid.', 'good', [['rcB', 'Legal aid. My nephew can drive me Thursday. (the pen goes down)']], { trust: 1, hr: 1 }],
          ['Run his plate and go find him at his office.', 'slip', [['narr', 'The plate comes back to a company with a post office box. Running it for a private dispute was not yours to do.']], {}, { what: 'Ran a license plate for a private matter with no crime reported.', out: 'Misuse of a records system, counseled.' }],
          ['Tell them selling might be the smart move.', 'mixed', [['rcB', '(quietly) My whole life is in this house. You think I should sell?']], { hr: -1 }]] },
      { gap: 1, cue: (n) => n + '\'s buyer is back with papers. Go in', icon: '🧾', kick: (n) => n.toUpperCase() + '\'S CASE · THE PAPERS', who: ['rcB', 'buyer'],
        set: () => [['rcB', 'He came back with papers and a notary. He says if I don\'t sign today, the offer is gone.'], ['buyer', '(smiling, a pen held out) Officer. Just helping a neighbor out of a tight spot.']],
        opts: () => [['Ask him to leave until they have a lawyer.', 'good', [['buyer', '(the smile goes) Fine. The offer won\'t be there next week.'], ['rcB', 'Good.']], { trust: 1, hr: 1 }],
          ['Note his name and notary for the fraud unit.', 'good', [['buyer', '(he watches you write) That\'s not necessary. (he leaves the papers and goes)']], { trust: 1, hr: 1, note: 'A cash house buyer pressuring an owner with a false tax deadline. Names passed to the fraud unit.' }],
          ['Take his papers and order him off the block.', 'slip', [['narr', 'His papers are his property. No crime, no warrant, and now his lawyer has your name.']], {}, { what: 'Took a private citizen\'s documents with no warrant or crime.', out: 'Unlawful seizure of property, counseled.' }],
          ['Read the papers with them and let them decide.', 'mixed', [['rcB', '(reading, slowly) I don\'t understand half of this. Do you?']], {}]],
        end: { good: (n) => n + ' is on a payment plan with the county. The man in the nice car hasn\'t been back.', mixed: (n) => n + ' still has the papers in a drawer, and takes them out some nights to read them again.' } }] }),
  mk({ id: 'rc_door', fits: /break-ins|casing the back door/, pk: 'rcC', others: { teddy: { name: 'Teddy', icon: '🎒', role: 'Twelve, in a gray hoodie', look: { sex: 'm', shirt: '#6b7280', pants: '#1e3a5f', hair: '#2b1d14', skin: '#a26a42', kid: true } } },
    beats: [
      { cue: (n) => n + ' asked you in. Someone keeps trying the back door', icon: '🚪', kick: (n) => n.toUpperCase() + '\'S CASE · THE BACK DOOR', who: ['rcC'],
        set: () => [['rcC', 'Same kid, three nights running. He tries my back door, then stands by the vent like he\'s waiting for something.'], ['rcC', 'I don\'t want him hurt. I want to know what he wants.']],
        opts: () => [['Look out back for what he is after, first.', 'good', [['narr', 'Behind the vent: a folded blanket, a school bag, a math book with a name inside. TEDDY.'], ['rcC', 'He\'s sleeping back here? He\'s a child.']], { trust: 1, hr: 1 }],
          ['Pull the camera footage and a description.', 'good', [['rcC', '(rewinding) There. Twelve, maybe. Gray hoodie. He never takes anything. He checks if the door is open.']], { trust: 1, hr: 1 }],
          ['Promise to rough him up if he comes back.', 'slip', [['rcC', '(stepping back) I said I don\'t want him hurt.']], {}, { what: 'Offered to use force on a juvenile as a favor.', out: 'Improper threat of force, counseled.' }],
          ['Tell the owner to put a bigger lock on it.', 'mixed', [['rcC', 'A lock. Fine. (it doesn\'t sound fine)']], {}]] },
      { gap: 1, cue: (n) => 'The kid is at ' + n + '\'s back door again. Go in', icon: '🎒', kick: (n) => n.toUpperCase() + '\'S CASE · TEDDY', who: ['rcC', 'teddy'],
        set: () => [['narr', 'The boy is at the back door again. He freezes when he sees the uniform.'], ['teddy', 'I wasn\'t stealing. The door used to be open. It was warm by the vent.']],
        opts: () => [['Ask where he sleeps and call a caseworker.', 'good', [['teddy', '(after a long time) My aunt\'s, sometimes. Not since her boyfriend.'], ['rcC', 'I\'ll put the coffee on.']], { trust: 1, hr: 1 }],
          ['Get him inside and call the youth crisis line.', 'good', [['rcC', '(holding the door) In. It\'s warm in here too.'], ['teddy', '(he comes in, and sits by the radiator)']], { trust: 1, hr: 1 }],
          ['Cuff him for trespass and drive him in.', 'slip', [['narr', 'A twelve-year-old looking for a warm wall goes into the back of a patrol car. The owner turns away.']], {}, { what: 'Arrested a child seeking shelter instead of a welfare referral.', out: 'Failure to follow juvenile welfare procedure, counseled.' }],
          ['Tell him to go find somewhere else to sleep.', 'mixed', [['teddy', '(he picks up the bag) Where?']], { hr: -1 }]],
        end: { good: (n) => n + ' leaves the back light on now. Teddy\'s caseworker found his aunt, and he comes by after school for day-old bread.', mixed: (n) => n + ' put a bigger lock on the back door. Nobody tries it now.' } }] })];
