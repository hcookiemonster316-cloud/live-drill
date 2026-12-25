// calls holding (PLAN100 item 17, owner's call 2026-12-05: yes, up to three). While you work a call, dispatch keeps
// taking them: up to three wait for you, each with its priority and how long it has waited. Waiting does something:
// a routine call may sort itself out, a priority 2 can get worse and become a priority 1, and a priority 1 that sits
// too long goes to another unit who gets there late (the block remembers). When you clear, you choose which to take,
// and the choice says out loud what happens to the rest; the caller you pick mentions the wait, and the debrief
// grades the priority call you made.
// Loop: take a call, choose how to handle it, the city remembers. Reads dispatch (the next call is built by the same
// dispatcher, so it reuses every call source); feeds the debrief (a Priority row) and the block's trust (late arrivals).
import { MB } from './mechb.js';
const MAX = 3;
const HELD_R = ['{cs}, when you clear, one more holding: {p}, {t} at {w}.', '{cs}, you have one holding when you clear. {p}, {t}, {w}.', 'Copy your status, {cs}. Holding for you: {p}, {t} at {w}.', '{cs}, adding to your list. {p}, {t} at {w}.', 'Another one holding, {cs}. {p}, {t} at {w}.'];
const SORTED = ['Caller at {w} called back. They worked it out. Canceling the {t}.', 'Disregard the {t} at {w}. Caller says it settled down on its own.', 'The {t} at {w} is canceled. Caller called back, all good now.', 'Scratch {w}. Caller says never mind, it sorted itself out.', '{w} called back to cancel. They handled it themselves.'];
const WORSE = ['Caller at {w} called back. It\'s getting worse. Upgrading the {t} to priority 1.', 'Upgrading {w} to priority 1. Second caller, same address, things are escalating.', '{w} just called back screaming. That\'s a priority 1 now.', 'Priority change: the {t} at {w} is a priority 1. It\'s getting physical.', 'Bumping {w} to priority 1. The caller is scared now.'];
const TAKEN = ['{u} is taking the {t} at {w}. It couldn\'t wait any longer.', 'Sending {u} to {w}. That one couldn\'t hold.', '{u}, take the priority one at {w}. {cs} is still tied up.'];
// the caller mentions the wait (five lines each, short wait and long wait)
const WAIT_S = ['Oh good, you came. I know you guys are slammed.', 'Thanks for coming. I figured you were busy.', 'There you are. Wasn\'t sure anybody was coming.', 'Hey. Thanks. I saw two of you go flying by earlier.', 'Okay, good. I was about to call again.'];
const WAIT_L = ['Took a while. I called almost an hour ago.', 'I called a long time ago, you know that?', 'Finally. I was starting to think nobody was coming.', 'An hour. I waited an hour out here.', 'I called twice. The lady said you were on your way the first time.'];
export function installHolding(H) {
  const S = H.S; let lastHO = null, list = [], acc = 0, nextHold = 70 + Math.random() * 40, offering = false;
  const fill = (s, c, extra) => s.replace(/\{cs\}/g, S.cs || 'Unit').replace(/\{t\}/g, (c.title || 'call').toLowerCase()).replace(/\{w\}/g, c.where || 'that address').replace(/\{p\}/g, pl(c)).replace(/\{u\}/g, (extra && extra.u) || 'another unit');
  const pl = (c) => c.prio === 1 ? 'Priority 1' : c.prio === 2 ? 'Priority 2' : 'Routine';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const units = () => rnd(['1-Alpha-26', '2-Bravo-9', '1-Charlie-4', '2-Delta-11']);
  const on = () => !H.calm() && (!H.mock() || /[?&]stack\b/.test(location.search));
  function add(c) { if (!c || list.length >= MAX) return false; const cur = H.cur(); if (list.some((x) => x.title === c.title) || (cur && cur.title === c.title)) return false; /* never the same call twice */ c.held = H.clock(); c.holdEv = 0; list.push(c); H.radio(H.dispatcher(), fill(rnd(HELD_R), c)); H.chirp(); H.buzz('tap'); H.stat('heldCalls'); H.changed(); return true; }
  // waiting does something, once per call: checked once a second, never per frame
  function evolve() { const now = H.clock();
    for (const c of list.slice()) { const age = now - c.held; if (c.holdEv) continue;
      if (c.prio === 3 && age > 40) { c.holdEv = 1; if (Math.random() < .45) { list.splice(list.indexOf(c), 1); H.radio(H.dispatcher(), fill(rnd(SORTED), c)); H.chirp(); H.changed(); } }
      else if (c.prio === 2 && age > 50) { c.holdEv = 1; if (Math.random() < .4) { c.prio = 1; c.upgraded = 1; c.text = 'Upgraded while it held: the caller called back and it\'s getting worse. ' + (c.text || ''); H.radio(H.dispatcher(), fill(rnd(WORSE), c)); H.chirp(); H.buzz('p1'); H.changed(); } } }
    for (const c of list.slice()) if (c.prio === 1 && now - c.held > (c.upgraded ? 25 : 30)) { list.splice(list.indexOf(c), 1); const u = units(); H.radio(H.dispatcher(), fill(rnd(TAKEN), c, { u })); H.late(c, u); H.stat('heldLost'); H.changed(); } }
  function tick(dt) { if ((acc += dt) < 1) return; dt = acc; acc = 0; if (!H.ok()) return;
    if (list.length) evolve();
    if (H.busy() && on() && list.length < MAX) { if ((nextHold -= dt) <= 0) { nextHold = 60 + Math.random() * 60; const c = H.build(); if (c) add(c); } }
    if (!H.busy() && list.length && !offering && H.free()) offer(); }
  // you're clear: one holding call is simply yours; two or three, you choose, and the choice says what happens to the rest
  function offer() { offering = true; const all = list.slice(); list = []; H.changed(); const now = H.clock();
    if (all.length >= 2 && MB.owe) { const lo = all.filter((x) => x.prio === 3)[0], ow = lo && MB.owe(); if (ow) { all.splice(all.indexOf(lo), 1); H.radio(ow, fill('{cs}, I\'ve got your {t} at {w}. I owe you from earlier.', lo)); H.stat('owedTook'); } } /* the unit you took a call for pays it back (radio11.js, item 244) */
    const best = Math.min(...all.map((c) => c.prio));
    const take = (c) => { offering = false; c.waited = Math.round(now - c.held); const others = all.filter((x) => x !== c); const right = c.prio === best;
      c.prioRow = others.length ? (right ? ['🗂️', 'Priority', 10, 10, 'Took the ' + pl(c).toLowerCase() + ' first with ' + others.length + ' holding'] : ['🗂️', 'Priority', 3, 10, 'Took a ' + pl(c).toLowerCase() + ' while a ' + pl({ prio: best }).toLowerCase() + ' was holding']) : null;
      if (others.length) H.stat(right ? 'prioRight' : 'prioWrong');
      const u = units(); others.forEach((o) => H.other(o, u, c)); lastHO = others.length ? { others, u } : null; H.give(c); };
    if (all.length === 1) { H.radio(H.dispatcher(), (S.cs || 'Unit') + ', your holding call: ' + pl(all[0]).toLowerCase() + ', ' + all[0].title.toLowerCase() + ' at ' + all[0].where + '.'); take(all[0]); return; }
    const mins = (c) => { const m = Math.round(now - c.held); return m < 5 ? 'just came in' : 'waiting ' + m + ' min'; };
    H.dialogue([[H.dispatcherId(), '(over the radio) ' + (S.cs || 'Unit') + ', you\'re clear. ' + all.length + ' holding for you.'], ['choice', all.slice().sort((a, b) => a.prio - b.prio).map((c) => ({ t: pl(c) + ' · ' + c.title + ' at ' + c.where + ' (' + mins(c) + ')', fx: () => take(c), reply: [['fx', () => (lastHO && MB.handoff ? MB.handoff(lastHO.others, lastHO.u) || [] : [])]] /* a note for the unit taking the rest (core11.js, item 51) */ })), 'Take one. ' + (all.length === 2 ? 'Another unit takes the other.' : 'Other units split the rest.')]], null, { kicker: all.length + ' CALLS HOLDING', noLeave: true }); }
  // the caller you chose mentions the wait
  function waitLine(c) { if (!c || !(c.waited >= 20)) return null; return c.waited >= 45 ? rnd(WAIT_L) : rnd(WAIT_S); }
  function row(c) { return c && c.prioRow ? [c.prioRow] : []; }
  function html(esc) { if (!list.length) return ''; const now = H.clock(); return '<div class="ccRow ccHold"><i>HOLDING</i><div>' + list.map((c) => '<span class="hq p' + c.prio + '">' + esc(pl(c) + ' · ' + c.title) + ' <small>' + Math.round(now - c.held) + 'm</small></span>').join('') + '</div></div>'; }
  function reset() { list = []; offering = false; nextHold = 70 + Math.random() * 40; }
  return { tick, add, list: () => list, waitLine, row, html, reset, offer, MAX };
}
