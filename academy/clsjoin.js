// Join a classmate's call in progress, solo (mechanics 289 for a cadet with no squad; Mech-Z 2026-12-27). Lazy:
// loaded by classmates.js, which coop2.js loads.
//
// coop3.js lets you join a real squadmate's call. A cadet who plays alone never had anyone to join, so once a shift
// (after your first cleared call, through the pacing director, never on a call) the classmate on a beat near you
// (classmates.js onShift) takes a call a few blocks away: they come up on the radio, and their cruiser sits on the
// street with its lights on. Drive or walk up and one chip offers to join as the second officer. Each classmate has
// calls of their own kind (Pike's stops, Navarro's reports, Mbeki's searches, Tremblay's scenes), two each, the one
// you've had longest ago first. On scene they tell you what they need, and the choices belong to that call: two
// right ways to help (each tagged with the way it uses) and one plausible mistake. A right role pays you (10 RP, the
// assist on your record) and them (+1 trust, and they mention it at the class night); the mistake gets their honest
// correction and nothing else. Not joined in two and a half minutes, they clear it on their own, no cost.
//
// Loop: drive the city -> take a call -> choose how to handle it -> your career grows, with the class. Reads the
// presence layer (their cruiser is drawn like any cadet's on a call), the pacing director and classmates.js; feeds RP,
// the assist stat, classmate trust (S.npc, the Friends board) and the class night (S.clsNight). Cheap: one 2 s tick.
import { T } from './world.js';
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
let H = null, CL = null, LIVE = null, TK = 0;
// [what they say on scene, [[option, way, right, their reply]...], the radio line, the call's name]
export const SCN = {
  pike: [
    { k: 'stop', name: 'a traffic stop', radio: 'Traffic stop, two occupants. Passenger\'s a little jumpy.', ask: 'Driver\'s fine. The passenger keeps reaching under the seat, and I can\'t write and watch him.',
      opts: [['Take the passenger side, a step behind the door, and watch his hands', 'book', 1, 'Good. He put both hands on the dash the second he saw you. I can write now.'],
        ['Light up the back seat through the rear window and tell Pike what you see', 'look', 1, 'A gym bag and a phone charger. That\'s all he was reaching for. Thanks.'],
        ['Open the passenger door and pull him out before he finds anything', 'fast', 0, 'Whoa. Reaching isn\'t a crime. Watch him, don\'t grab him. I nearly had a complaint.']] },
    { k: 'stair', name: 'a man asleep in a garage stairwell', radio: 'Checking on a man asleep in the garage stairwell. Says he works here.', ask: 'He says he works here. I\'m running his name, and I can\'t watch him and the stairs.',
      opts: [['Stand at the stairwell door where you can see him and both flights', 'book', 1, 'That\'s the spot. He sat up and waited. Name came back clean.'],
        ['Ask the garage office if he\'s on their night staff list', 'look', 1, 'Night shift, starts at four. He was early. Good call checking.'],
        ['Nudge him with your boot and tell him to move along', 'fast', 0, 'Hey. He might really work here, and now he thinks we\'re jerks. Talk first.']] }],
  navarro: [
    { k: 'burg', name: 'a burglary report', radio: 'On a burglary report. Back door pried. One witness on scene.', ask: 'I\'m with the owner. A neighbor saw a van, and he\'s about to walk off. And nobody\'s watching the back door.',
      opts: [['Catch the neighbor before he goes: name, number, and what he saw', 'talk', 1, 'White van, ladder rack, half a plate. I\'d have lost him. Thank you.'],
        ['Hold the back door so nobody walks through the pry marks', 'book', 1, 'The marks are clean. I can photograph them before anyone touches the frame.'],
        ['Start your own walkthrough of the house with the owner', 'talk', 0, 'Now we\'ve both got the owner, and nobody got the neighbor. He\'s gone.']] },
    { k: 'paint', name: 'fresh graffiti at the school', radio: 'Vandalism at the school gym. Fresh paint. Custodian on scene.', ask: 'The custodian has camera footage, but the office is locked. And the kids are walking up to look.',
      opts: [['Ask the custodian to unlock the office and start the footage when the wall was clean', 'look', 1, 'Two of them, 5:40 this morning. One took his hood off. That\'s our case.'],
        ['Keep the kids back so nobody smears the paint or the shoe prints', 'book', 1, 'Shoe prints in the mulch, still sharp. I\'d never have got those.'],
        ['Photograph it from across the lot and call it done', 'fast', 0, 'From over there you can\'t read the tag. Close-ups, with something for scale.']] }],
  mbeki: [
    { k: 'child', name: 'a lost child in the park', radio: 'Lost child at the park, six years old. Mom is with me.', ask: 'A six-year-old wandered off by the fountain. Mom\'s with me. I need the paths covered.',
      opts: [['Walk the east path and the playground, and call out what you\'ve checked', 'fast', 1, 'He was under the slide, hiding from a dog. Mom\'s crying the good kind now.'],
        ['Stay with the mother and get his clothes and a photo on the air', 'talk', 1, 'Red shirt, dinosaur shoes. A jogger called it in two minutes later. Found.'],
        ['Drive the perimeter road with your lights and siren on', 'fast', 0, 'A scared kid hides from sirens. We walk it, and we call his name.']] },
    { k: 'dog', name: 'a loose dog on a school bus route', radio: 'Loose dog on Birch. Owner at work. Bus is due in ten.', ask: 'Big dog, loose, the owner\'s at work, and the school bus comes in ten minutes.',
      opts: [['Take the bus stop side and keep the kids together on a porch', 'talk', 1, 'Kids stayed put, the bus came, nobody got near him. Perfect.'],
        ['Call animal control with the address and what the dog looks like', 'book', 1, 'Control\'s three minutes out. He\'s lying in the shade now. Easy.'],
        ['Corner the dog by the fence and grab its collar', 'fast', 0, 'Don\'t corner him. A cornered dog bites. Give him room and wait for control.']] }],
  tremblay: [
    { k: 'crash', name: 'a fender bender blocking a lane', radio: 'Two-car crash, no injuries, one lane blocked.', ask: 'Nobody\'s hurt, one lane\'s blocked, and the drivers keep yelling over my radio.',
      opts: [['Set a flare behind the blocked lane and wave traffic around', 'book', 1, 'Traffic\'s moving. I got my update out in one breath. Logged.'],
        ['Take one driver aside and get their side away from the other', 'talk', 1, 'Quiet enough to hear dispatch again. Two statements, no shouting.'],
        ['Radio dispatch the whole story while they\'re still yelling', 'fast', 0, 'Short on the air. Location, no injuries, lane blocked. The rest goes in the report.']] },
    { k: 'alarm', name: 'an alarm at a closed pharmacy', radio: 'Alarm at the pharmacy, closed since nine. Checking it.', ask: 'Closed since nine. Back door looks shut. I\'m logging, and I need the front covered.',
      opts: [['Cover the front from the corner where you can see the door and the side', 'book', 1, 'Front\'s covered, back\'s tight. Keyholder\'s coming. Clean log.'],
        ['Get the keyholder\'s number from the alarm company and ask them to come', 'look', 1, 'Keyholder says the cleaning crew set it off. Fifteen minutes and we\'re done.'],
        ['Try the front door and step inside to check the aisles', 'fast', 0, 'Wait. If somebody\'s in there, you just walked into them alone. We hold outside.']] }] };
// a road tile 8 to 14 tiles from you, so their lights are a short drive or walk away
function spot() { const p = pc(), W = p.W, P = p.P; if (!W || !P || !W.at) return null; for (let k = 0; k < 60; k++) { const a = Math.random() * 6.283, r = 8 + Math.random() * 6, x = Math.floor(P.x + Math.cos(a) * r), y = Math.floor(P.y + Math.sin(a) * r); if (W.at(x, y) === T.ROAD) return [x + .5, y + .5]; } return null; }
const others = () => { const c = pc().CMH; return c && c.others; };
function show() { const O = others(); if (!O || !LIVE) return; const o = O[LIVE.key] || (O[LIVE.key] = { skin: '#c68642' }); Object.assign(o, { rx: LIVE.x, ry: LIVE.y, tx: LIVE.x, ty: LIVE.y, x: LIVE.x, y: LIVE.y, c: LIVE.m.n, st: LIVE.done ? 'free' : 'call', v: 1, d: 1.2, u: 'patrol', cls: 1 }); }
function drop() { const O = others(); if (O && LIVE) delete O[LIVE.key]; LIVE = null; }
const radio = (who, t) => { try { pc().late.radio(who, t); } catch (e) {} };
// which of their calls: the one you've had longest ago (S.clsJ keeps when you had each)
export function pick(id, S) { const L = SCN[id] || SCN.pike, h = (S.clsJ = S.clsJ || {}); return L.slice().sort((a, b) => (h[id + ':' + a.k] || -1) - (h[id + ':' + b.k] || -1))[0]; }
// start one: their call, a few blocks away (returns false when there's nowhere to put it)
export function start(m, sc) { const S = H.S, at = spot(); if (!at || LIVE) return false; m = m || (CL && CL.onShift()); if (!m) return false; sc = sc || pick(m.id, S);
  LIVE = { key: 'cls_' + m.id, m, sc, x: at[0], y: at[1], t: Date.now(), asked: 0, sh: shNow() }; (S.clsJ = S.clsJ || {})[m.id + ':' + sc.k] = shNow(); S.clsJs = shNow(); H.saveS(); show(); radio(m.n, sc.radio); return true; }
function tick() { const p = pc(), S = H && H.S; if (!S) return; if (LIVE && LIVE.sh !== shNow()) drop(); /* a new shift: their call is long cleared */ if (LIVE) { show(); if (LIVE.pay) { const dl = document.getElementById('dlg'); if (!dl || dl.hidden) { const f = LIVE.pay; LIVE.pay = null; f(); } } /* paid as soon as the scene is closed */ const d = p.P ? Math.hypot(LIVE.x - p.P.x, LIVE.y - p.P.y) : 99;
    if (LIVE.done && Date.now() - LIVE.done > 20000) return drop();
    if (!LIVE.done && !LIVE.on && Date.now() - LIVE.t > 150000) { radio(LIVE.m.n, 'Code 4. Clearing ' + LIVE.sc.name + '.'); LIVE.done = Date.now(); return; }
    if (!LIVE.done && !LIVE.on && !LIVE.asked && d < 6 && !p.curCall && !p.inside) { LIVE.asked = 1; try { H.PACE.beat(() => { if (LIVE && !LIVE.done && !pc().curCall) H.ackChip('🚓 ' + LIVE.m.n + ' is on ' + LIVE.sc.name + '. Join as the second officer', () => join()); }, { key: 'clsjoin', after: 1, now: true }); } catch (e) {} }
    return; }
  /* once a shift, solo, after a cleared call, and never the first minutes */ if (!CL || !CL.solo() || S.clsJs === shNow() || p.curCall || p.inside || !(((pc().SS || {}).calls || 0) >= 1)) return;
  S.clsJs = shNow(); try { H.PACE.beat(() => { if (!pc().curCall) start(); }, { key: 'clsjstart', after: 30 }); } catch (e) {} }
export function join() { const p = pc(), L = LIVE; if (!L || L.done || L.on || p.curCall) { if (L && L.done) try { p.toast('🚓 ' + L.m.n + ' already cleared it.'); } catch (e) {} return false; } L.on = 1; const m = L.m, sc = L.sc;
  radio(H.S.cs, 'Show me on scene with ' + m.n + '.'); H.stat('clsJoin');
  const id = (() => { try { return p.sayAs('clsj_' + m.id, { name: m.n, icon: '🚓', role: 'Your classmate · on ' + sc.name }); } catch (e) { return 'narr'; } })();
  const fin = (o) => { L.done = Date.now(); L.role = o[1]; if (o[2]) { const N = (H.S.npc = H.S.npc || {}); N[m.id] = Math.min(6, (N[m.id] || 0) + 1); const Z = H.S.clsNight && H.S.clsNight.sh === shNow() ? H.S.clsNight : (H.S.clsNight = { sh: shNow(), n: 0, asked: 0 }); Z.n++; H.stat('assists'); H.stat('clsJoinOk'); { const T = (H.S.taught = H.S.taught || {}); T[m.id] = { t: o[0], way: o[1], sc: sc.name, n: m.n, sh: shNow(), seen: 0 }; } /* they keep what you showed them, and drill it on the academy grounds later (drill.js, 91) */ try { const M = globalThis.__pcMarks24; if (M && M.together) M.together(L.x, L.y, H.S.lname || H.S.cs || 'You', m.n); } catch (e) {} /* both names on this block's mural (83) */ H.saveS();
      L.pay = () => { H.award(10, 'joined ' + m.n + '\'s call in progress'); try { p.toast('🚓 Second officer on ' + m.n + '\'s call. The assist is on your record, and ' + m.n.replace(/^Cadet /, '') + ' owes you one.'); } catch (e) {} try { H.PREM.buzz('ok'); } catch (e) {} H.beep(587, .05, 'triangle', .03); setTimeout(() => H.beep(880, .08, 'triangle', .03), 90); }; }
    else H.saveS(); setTimeout(() => radio(m.n, 'Code 4. Clearing ' + sc.name + '.'), 6000); };
  p.dialogue([[id, sc.ask, { ks: { topic: sc.name, place: sc.name } }], ['choice', sc.opts.map((o) => ({ t: o[0], way: o[1], fx: () => fin(o), reply: [[id, o[3]]] })), 'Joining ' + m.n + '\'s call']], () => {},
    { kicker: 'CLASS · SECOND OFFICER', focus: [L.x, L.y], ts: { kind: 'street', place: sc.name, mood: 'tense', cast: { ['clsj_' + m.id]: { name: m.n, want: m.want || 'a second officer who covers without taking over', fear: m.fear || 'two officers talking over each other', hides: m.hides || 'that the call is harder than it looks' } } } }); return true; }
export const state = () => LIVE;
export function install(h, cl) { H = h; CL = cl; if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 2000); return { start, join, state, pick, SCN }; }
