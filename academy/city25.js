// A pull toward everything (owner's call, 2026-12-26; mech-q). Lazy: loaded by city24.js.
// Once in a while, in the quiet after a call, the person riding with you (or Sgt. Castillo on the radio when you ride
// alone) names one thing you have never done, or hardly ever do: run the address on the way, call the caller back,
// look a scene over before you talk, talk one through, do it by the book, take a photo, use Look closely, go inside a
// building on your beat you've never entered, or work a shift on the bike. One at a time, never on a call, through the
// pacing director (pacing.js). It is optional: ignore it and it fades in three shifts without a word. Follow it and it
// pays: 20 RP, the partner's trust (+2) and their word on it. The pick reads what the save already counts (How to Play's
// use stats, the three ways, the buildings you've entered) and the style reader (career19.js: an observer is pulled
// toward talking, a talker toward looking first), so every style gets nudged toward the others.
// Loop: drive the city -> take a call -> your career grows. Reads the use counts, the style reader, the partner;
// feeds RP, partner trust and the car's talk. Cheap: a check after each call and a 2 s compare of a few counters while
// a pull is open; nothing per frame.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
let H = null, TK = null;
const X = () => (H.S.c25 = H.S.c25 || { cur: null, done: {}, last: -9, n: 0 });
const st = (k) => ((H.S.stat || {})[k] || 0);
const ways = (k) => ((H.S.ways || {})[k] || 0);
const waysAll = () => ways('talk') + ways('observe') + ways('enforce');
const rare = (k) => waysAll() >= 8 && ways(k) / waysAll() < .15;
let STYM = null; const styles = () => { try { return STYM ? STYM.mine(H.S) : []; } catch (e) { return []; } };
// each pull: how it's counted, when it fits, and what the person says (Walsh low, Park whispering, Castillo on the radio)
const PULLS = [
  { k: 'talk', n: () => ways('talk'), fit: () => rare('talk') || (styles().indexOf('observer') >= 0 && ways('talk') < 3), name: 'talking one through',
    say: { walsh: '(low) You size everybody up before you say a word. Good. Next one, try just talking. Let them tell you.', park: '(whispering) Can I say something? You never talk them through first. I bet you\'d be good at it.', castillo: 'You look before you talk, every time. Next call, talk it through first. See what it gets you.' } },
  { k: 'observe', n: () => ways('observe'), fit: () => rare('observe') || (styles().indexOf('talker') >= 0 && ways('observe') < 3), name: 'looking it over first',
    say: { walsh: '(low) You\'re talking before you\'ve looked at the room. Next one, look it over first. Hands, exits, who\'s watching.', park: '(whispering) You\'re so good with people. But try looking first, once? I always miss stuff when I don\'t.', castillo: 'Next call, look it over before you open your mouth. You\'ll hear things differently.' } },
  { k: 'enforce', n: () => ways('enforce'), fit: () => rare('enforce'), name: 'doing it by the book',
    say: { walsh: '(low) You never go by the book. Sometimes the book is the kind thing. Try it on the next one.', park: '(whispering) The book way is in my flashcards, if you want. It\'s weirdly calming.', castillo: 'You haven\'t gone by the book in a while. The next call that needs it, do it.' } },
  { k: 'prem', n: () => st('premRun'), fit: () => (H.S.calls || 0) >= 8 && st('premRun') === 0, name: 'running the address',
    say: { walsh: '(low) You never run the address on the way. Card\'s got a button. Thirty years, it saved me twice.', park: '(whispering) You can run the address from the call card, on the way. I do it every time. Is that weird?', castillo: 'Run the address on the way to your next call. The call card has the button.' } },
  { k: 'prep', n: () => st('prep_ask') + st('prep_plan'), fit: () => (H.S.calls || 0) >= 10 && st('prep_ask') + st('prep_plan') === 0, name: 'prepping a call',
    say: { walsh: '(low) Have dispatch ring the caller back sometime. You learn a lot from how somebody sounds.', park: '(whispering) We could plan the next one on the way. Like, who does what. If you want.', castillo: 'Next call, prep it. Have dispatch call them back, or plan it with your partner.' } },
  { k: 'look', n: () => st('lookUsed') + st('lookClose'), fit: () => (H.S.calls || 0) >= 6 && st('lookUsed') + st('lookClose') === 0, name: 'Look closely',
    say: { walsh: '(low) Use your eyes before the scene starts. Look closely. The little things are the case.', park: '(whispering) The Look button, before you walk up? It shows you stuff. I found a knife once. A butter knife. Still.', castillo: 'Use Look closely on your next scene. Before contact.' } },
  { k: 'photo', n: () => st('photos'), fit: () => (H.S.calls || 0) >= 12 && st('photos') === 0, name: 'photographing a scene',
    say: { walsh: '(low) Take a picture. Memory lies in court. Pictures don\'t.', park: '(whispering) You never take photos at scenes. The case board loves photos. I love the case board.', castillo: 'Photograph your next scene. A defense attorney will ask where the pictures are.' } },
  { k: 'inside', n: () => st('inside'), fit: () => !!pickLot(), name: 'going inside', lot: 1,
    say: { walsh: (l) => '(low) Ever been inside ' + l + '? Folks in there see the whole block. Stop in sometime.', park: (l) => '(whispering) Have you been inside ' + l + '? I hear it\'s nice. I mean, for a building.', castillo: (l) => 'You\'ve driven past ' + l + ' a hundred times. Go inside. Meet whoever works there.' } },
  { k: 'bike', n: () => st('ride_bike'), fit: () => (H.S.stat || {}).shifts >= 6 && !st('ride_bike') && styles().indexOf('driver') >= 0, name: 'a shift on the bike',
    say: { walsh: '(low) You live in the car. Check out a bike one day. You hear the city on a bike.', park: '(whispering) The bikes in the motor pool are really nice. Alleys! You can do alleys!', castillo: 'Take a bike out of the motor pool one shift. Alleys and the boardwalk are your beat too.' } }];
// a building on this beat you've never been in (and that has rooms to see), the nearest first
function pickLot() { const P = pc(), W = P.W, me = P.P; if (!W || !W.lots || P.inside || !me) return null; const ins = H.S.inside || {}, EN = ENT();
  return W.lots.filter((l) => l.door && l.name && EN[l.kind] && !ins[W.did + ':' + l.name] && !/hq|substation|dispatch|jail|sallyport/.test(l.kind)).sort((a, b) => Math.hypot(a.door[0] - me.x, a.door[1] - me.y) - Math.hypot(b.door[0] - me.x, b.door[1] - me.y))[0] || null; }
let ENTM = null; const ENT = () => ENTM || {};
const who = () => { const p = pc().VAR && pc().VAR.partner ? pc().VAR.partner() : null; return p && p.k && p.k !== 'solo' ? p : null; };
const pname = (p) => (p && p.p && p.p.name) || (p && p.k === 'castillo' ? 'Sgt. Castillo' : p && p.k === 'walsh' ? 'Ofc. Bernie Walsh' : p && p.k === 'park' ? 'Ofc. Park' : 'Sgt. Castillo');
function speak(p, t) { globalThis.__c25last = t; const CT = globalThis.__ct; if (p && CT && CT.note && !CT.cur && CT.note(t, 5200)) return; try { pc().radio(p ? pname(p) : 'Sgt. Castillo', t); } catch (e) {} }

// after a call, if nothing is open and it's been a while: pick one and let it land in the next breath
function offer() { const Z = X(), sh = shNow(); if (Z.cur || sh - Z.last < 2 || ((H.S.stat || {}).shifts || 0) < 3) return;
  const pool = PULLS.filter((q) => !(Z.done[q.k] && sh - Z.done[q.k] < 12) && q.fit()); if (!pool.length) return;
  pool.sort((a, b) => (Z.done[a.k] || -99) - (Z.done[b.k] || -99)); const q = pool[0], p = who(), k = p ? p.k : 'castillo', l = q.lot ? pickLot() : null; if (q.lot && !l) return;
  const raw = q.say[k] || q.say.castillo, t = typeof raw === 'function' ? raw(l.name) : raw;
  Z.cur = { k: q.k, base: q.n(), sh, lot: l ? l.name : null, pk: p ? p.k : null }; Z.last = sh; Z.n++; H.stat('pullSaid'); H.saveS();
  H.PACE.beat(() => { speak(p, t); if (l) { try { pc().PINGS.push({ x: l.door[0] + .5, y: l.door[1] + .5, t: performance.now(), c: '#a855f7' }); } catch (e) {} } }, { after: 10, key: 'c25o' });
  watch(); }
// followed: the count moved (or you walked into that building)
function check() { const Z = X(), c = Z.cur; if (!c) { clearInterval(TK); TK = null; return; } const q = PULLS.find((x) => x.k === c.k); if (!q) { Z.cur = null; return; }
  const ins = H.S.inside || {}, W = pc().W || {}, did = q.lot ? (ins[(W.did != null ? W.did : '') + ':' + c.lot] || Object.keys(ins).some((x) => x.endsWith(':' + c.lot))) : q.n() > c.base;
  if (did) { pay(q, c); return; } if (shNow() - c.sh >= 3) { Z.cur = null; Z.done[c.k] = shNow(); H.saveS(); } /* faded, without a word */ }
function pay(q, c) { const Z = X(); Z.cur = null; Z.done[q.k] = shNow(); H.stat('pullTook'); H.saveS(); const p = who(), k = (p && p.k) || c.pk;
  if (k && k !== 'castillo') { const S = H.S; S.pmem = S.pmem || {}; const m = (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); m.t = Math.min(100, m.t + 2); }
  try { pc().PART.remember(null, null, { tone: 'tried ' + q.name + ' when I said' }); } catch (e) {}
  const line = { walsh: '(low) There it is. Told you.', park: '(whispering) You did it! Okay. I\'m writing that down.', castillo: 'Saw that. Good. Keep it in the toolbox.' }[k] || 'Saw that. Good. Keep it in the toolbox.';
  H.PACE.beat(() => { H.award(20, 'tried something new: ' + q.name); if (H.PREM) H.PREM.buzz('ok'); speak(p, line); }, { pay: true, any: q.lot ? true : false, after: 3, key: 'c25p' }); }
function watch() { if (!TK) TK = setInterval(() => { try { check(); } catch (e) {} }, 2000); }

export function install(h) { H = h; const P = pc(); import('./city26.js').then((m) => m.install(h)).catch(() => {}); /* balanced patrol, prevention, hot spots */
  import('./career19.js').then((m) => { STYM = m; }).catch(() => {});
  import('./gametext.js').then((m) => { ENTM = m.ENTER; }).catch(() => {});
  const w = P.WV && P.WV(); if (w && w.on) w.on('call', () => { try { check(); offer(); } catch (e) {} });
  if (X().cur) watch();
  Object.assign(MB, { pullNow: () => { X().last = -9; offer(); return X().cur; } });
  return { offer, check, PULLS, get cur() { return X().cur; } }; }
