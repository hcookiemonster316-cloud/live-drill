// Small favors for the regulars, no quiz (satisfaction 258, Journey23, 2026-12-28). Lazy: loaded by mates.js.
// A regular who knows your name (one heart or more) sometimes has a small thing they can't do alone right now, the
// kind of thing their day is made of: a box off the curb for a shopkeeper, the small print on a letter for someone
// older, a ball off the bus-shelter roof for the kids' coach, a push to the corner for a driver whose car stalls,
// a door held for anyone with their hands full. They ask when you talk to them; you do it or you don't. Doing it is
// shown (what you did, said as you do it) and paid where you are already looking: a heart lights on their talk plate
// as they thank you, and 5 RP flies from them to the rank line. Next time you talk, a shift or more later, they bring
// it up once (the city remembers). Saying no costs nothing; they say so.
// Pacing: one favor a shift across all regulars, the same regular every five shifts at most, only inside a talk you
// started (no prompt of its own on the street).
// Loop: drive the city -> the people you know -> trust (S.npc hearts, which open their heart lines, coffee talks and
// their help on hard calls) -> the city remembers. Reads the weave's talk event and S.npc; feeds hearts, RP and the
// stat How to Play counts (favorDone).
// Save key: S.fav = { sh, k: { id: { sh, n (done), a (asked), v (the last asked), said } } }. Cheap: one lookup when a talk opens; nothing per frame.
const pc = () => globalThis.__pc || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const GAP = 5;
// the favor that fits who they are: the first match by role or name
export const FAVORS = [
  { k: 'boxes', re: /shop|store|market|bodega|grocer|owner|counter|clerk|vendor|cart|stand|baker|cafe|café|diner|cook|chef|barista|florist|pawn|deli|kiosk/i, v: [
    { ask: 'Delivery came early and my back says no. Grab the other end of this box?', did: 'You carry three boxes in from the curb. The last one rattles the whole way.', thanks: 'That one was the glasses. You carried it like you knew.', later: 'Every glass made it, by the way. I counted them twice.' },
    { ask: 'The awning crank sticks and the sun\'s on my window display. Can you lean on it with me?', did: 'You both lean on the crank. It gives with a bang and the awning rolls out over the glass.', thanks: 'There. Now the chocolate in the window stays chocolate.', later: 'I oiled that crank. Took me a week to admit it was the crank and not me.' },
    { ask: 'Somebody parked a cart across my door again. Help me roll it back to the lot?', did: 'You roll it back across the street to the others. One wheel fights you the whole way.', thanks: 'That wheel fights everybody. You won, though.', later: 'The lot put a sign up about the carts. I like to think it\'s because of you.' }] },
  { k: 'letter', re: /retired|grandm|grandp|granny|widow|elder|senior|veteran|pensioner|old man|old woman|abuela|abuelo|nana/i, v: [
    { ask: 'The print on these letters gets smaller every year. Read me the part under the date?', did: 'You read it out: the pharmacy moved the refill to Thursday. They write THURSDAY on the envelope, twice.', thanks: 'Thursday, good. I\'d have gone Tuesday and stood there like a fool.', later: 'Thursday worked. The pharmacist asked who read it to me, and I said a cop with good eyes.' },
    { ask: 'My phone says I have a message and won\'t say from who. Can you find it for me?', did: 'Two taps and it\'s there: a voicemail from a grandson, asking about Sunday.', thanks: 'He wants Sunday. I\'ll make the rice.', later: 'He came Sunday and ate three plates. I told him a police officer found his message.' },
    { ask: 'The bus schedule changed and the new one is all little boxes. Which one gets me to the clinic?', did: 'You find the line and the time and circle it with their pen: the 14, at quarter past.', thanks: 'Quarter past, circled. Now I can stop asking strangers.', later: 'The 14 at quarter past. I haven\'t missed it once.' }] },
  { k: 'ball', re: /coach|teacher|kid|teen|student|school|scout|youth|camp|parent|mom|dad|babysit|nanny/i, v: [
    { ask: 'The ball went up on the bus-shelter roof again. You\'ve got the reach, would you?', did: 'Second try, the ball drops into your hands. A cheer goes up from the bench.', thanks: 'They\'ll tell that one all week. The officer who got the ball.', later: 'They still call it the police ball. Nobody\'s allowed to kick it on the shelter side now.' },
    { ask: 'I promised them somebody would time their race and my watch died. Thirty seconds?', did: 'You count them off from the curb to the lamppost. The smallest one wins by a shoe.', thanks: 'A real officer timed it. That\'s going on the fridge.', later: 'The little one asks every day if the officer is coming to time another race.' },
    { ask: 'One of mine is too shy to ask where the library is. Point her the way, and make it sound official?', did: 'You point down the block and tell her it\'s the building with the green doors. She walks there like she\'s on a mission.', thanks: 'She\'ll go every day now. You made it an assignment.', later: 'She has a library card now. She showed it to me like a badge.' }] },
  { k: 'push', re: /mechanic|garage|driver|cab|taxi|truck|courier|delivery|tow|rideshare|bus/i, v: [
    { ask: 'She stalls when it\'s damp. Give me a push to the corner and she\'ll catch.', did: 'You push: twenty feet, a cough, and the engine catches. They wave out of the window.', thanks: 'Told you she\'d catch. She just likes to be asked nicely.', later: 'New battery. I took your push as a sign.' },
    { ask: 'I\'m backing into a spot with an inch to spare. Wave me in?', did: 'You wave them back, slow, slow, stop. An inch, exactly.', thanks: 'An inch. You\'ve done that before.', later: 'I park there every day now. I hear you saying slow every time.' }] },
  { k: 'door', re: /./, v: [
    { ask: 'Hands full, as usual. Get the door for me, and the next one too?', did: 'You get both doors. They make it through without dropping a thing.', thanks: 'Two doors. That\'s more than I get from most people all week.', later: 'I think of you every time that second door sticks. In a good way.' },
    { ask: 'Hold this for one minute while I find my keys? It\'s heavier than it looks.', did: 'You hold the bag, and it is heavier than it looks. The keys turn up in the last pocket.', thanks: 'Last pocket. Always the last pocket.', later: 'I have a hook for my keys now. You can stop holding my things.' },
    { ask: 'Stand here a second so I can see if this sign is straight from across the street?', did: 'You hold the sign against the wall: a little left, a little more. There.', thanks: 'Straight. It was never straight before you.', later: 'That sign\'s still straight. People think I hired somebody.' }] }];
export const kindFor = (n) => { const t = ((n && (n.role || '')) + ' ' + (n && n.name || '')); return FAVORS.find((f) => f.re.test(t)) || FAVORS[FAVORS.length - 1]; };
// spaced out: each regular goes through their kind's favors in turn (me.a counts the asks), so the same one never comes twice in a row
export const favorFor = (n, k) => { const K = kindFor(n); return K.v[(k || 0) % K.v.length]; };
// what this talk brings, if anything: a callback first (a favor done before, not yet mentioned), then a new favor
export function due(S, n, sh) { if (!n || n.cat || ((S.npc || {})[n.id] || 0) < 1) return null; const Z = S.fav || { sh: -99, k: {} }, me = (Z.k || {})[n.id];
  if (me && me.n && !me.said && sh > me.sh) return { k: 'later', f: favorFor(n, me.v || 0) };
  if (Z.sh === sh || (me && sh - me.sh < GAP)) return null; return { k: 'ask', f: favorFor(n, me ? me.a || 0 : 0) }; }
let H = null;
function regAt(id) { try { const r = (pc().regs || []).find((x) => x.n && x.n.id === id); return r ? { x: r.x, y: r.y } : null; } catch (e) { return null; } }
function talk(r, sid) { const S = H.S, n = r && r.n, sh = shNow(), d = due(S, n, sh); if (!d) return null; const Z = (S.fav = S.fav || { sh: -99, k: {} }); Z.k = Z.k || {}; const me = (Z.k[n.id] = Z.k[n.id] || { sh: -99, n: 0, a: 0, said: 1 }), id = sid || n.id;
  const mark = (f) => ['fx', () => { f(); H.saveS && H.saveS(); return null; }]; /* marked when it is shown, not when it is offered: another beat can take the talk */
  if (d.k === 'later') return [mark(() => { me.said = 1; }), [id, d.f.later, { ks: { topic: 'favor', place: n.where || '' } }]];
  if (Math.random() < .5 && !/[?&]favor\b/.test(location.search)) return null; /* not every talk: half the time they just talk */
  const at = regAt(n.id) || r, asked = mark(() => { Z.sh = sh; me.sh = sh; me.v = me.a || 0; me.a = (me.a || 0) + 1; }); /* asked, done or not: the next ask is the next favor */
  const pay = () => { S.npc = S.npc || {}; S.npc[n.id] = (S.npc[n.id] || 0) + 1; me.n++; me.said = 0; H.stat && H.stat('favorDone'); H.saveS && H.saveS(); /* the heart is on their plate as they thank you */
    setTimeout(() => { const SW = globalThis.__pcShown; try { if (SW && SW.flySpark && at) SW.flySpark(at); } catch (e) {} if (H.award) H.award(5, 'A favor for ' + n.name); try { pc().PREM.buzz('ok'); } catch (e) {} }, 300); };
  return [asked, [id, d.f.ask, { ks: { topic: 'favor', want: 'a hand with something small' } }], ['choice', [{ t: 'Sure. Show me.', keepT: 1, fx: pay, reply: [['narr', d.f.did], [id, d.f.thanks]] }, { t: 'I can\'t right now. Next time.', keepT: 1, reply: [[id, 'No trouble. Go on, somebody needs you more.']] }], 'A small favor', { noIdle: 1 }]]; }
export function install(h) { H = h; const t0 = setInterval(() => { const w = pc().WV && pc().WV(); if (w && w.on) { clearInterval(t0); w.on('talk', (r, sid) => { try { return talk(r, sid); } catch (e) { return null; } }); } }, 1000);
  globalThis.__pcFavors = { FAVORS, favorFor, kindFor, due, talk }; return globalThis.__pcFavors; }
