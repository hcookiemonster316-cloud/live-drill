// The weave (PLANSYS.md, owner's call 2026-12-06: "make the systems feel like one system"). Small joins between systems
// that already exist, kept in one place so each one reads and feeds the same state:
//   1  one award ledger: every award() writes a cause line; the Service Record and season views read it
//   18 one "what's next" brain: court dates, promises, friends' stories, holding calls and missed facts, weighed together
//   94 every system can write the end-of-shift hook
//   97 one notification queue: a card waits while another one is up
// Everything here is event-driven (an award, a shift change, a panel opening); nothing runs per frame.
export function installWeave(H) {
  const S = H.S, esc = H.esc;
  // 1: the ledger. One line per award: [shift, rp, cash, why, system]. Capped at 240 lines; per-system totals kept
  // forever in S.ledSum so the summary never forgets what scrolled off
  const SYS = [['calls', /call|stop|pursuit|arrest|report|s-rank|backup|dispatch/i], ['learning', /fact|lesson|quiz|drill|study|exam|recall|course|review/i], ['people', /friend|regular|talk|kept|promise|thank|help|story|visit/i], ['cases', /case|side|clue|evidence|tale|saga|closed/i], ['city', /district|block|cause|event|find|lore|overlook|place/i], ['squad', /squad|co-op|coop|backup|together|sim|arena/i]];
  const sysOf = (why) => { for (const [k, re] of SYS) if (re.test(why || '')) return k; return 'other'; };
  function award(xp, why, cash) { if (!xp) return; const L = (S.ledger = S.ledger || []), k = sysOf(why); L.push([H.shiftNo(), xp, cash || 0, String(why || '').slice(0, 60), k]); if (L.length > 240) L.splice(0, L.length - 240); const T = (S.ledSum = S.ledSum || {}); T[k] = (T[k] || 0) + xp; }
  // 17: season points go on the same ledger (no RP, their own system), so the season track is a view of it too
  function season(p, why) { if (!p) return; const L = (S.ledger = S.ledger || []); L.push([H.shiftNo(), 0, 0, '+' + p + ' season: ' + (why || 'by the book'), 'season']); if (L.length > 240) L.splice(0, L.length - 240); }
  function ledgerHTML(n) { const L = (S.ledger || []).slice(-(n || 8)).reverse(), T = S.ledSum || {}, tot = Object.values(T).reduce((a, b) => a + b, 0) || 1;
    const bars = Object.keys(T).sort((a, b) => T[b] - T[a]).map((k) => '<span class="lgB" style="flex:' + T[k] + '" title="' + esc(k) + ': ' + T[k] + ' RP"><i>' + esc(k) + '</i></span>').join('');
    return '<div class="lgBox"><b>Where your RP came from</b><div class="lgBar">' + bars + '</div><ul class="lgL">' + L.map((r) => '<li><em>' + (r[1] ? '+' + r[1] : '★') + '</em> ' + esc(r[3] || 'Work') + (r[2] ? ' <small>$' + r[2] + '</small>' : '') + '</li>').join('') + '</ul><small>' + Math.round(tot) + ' RP in all</small></div>'; }
  // 18: what needs you most, across systems. Returns the same shape as path.nextStep, or null when nothing outranks
  // learning. Weights: a court date tomorrow beats a promise due this shift beats a friend waiting beats a call holding
  function urgent() { const out = [], next = H.shiftNo() + 1;
    const ct = ((S.court && S.court.pend) || []).find((p) => p.due <= next); if (ct) out.push({ w: 9, icon: '⚖️', t: 'Court next shift: ' + (ct.title || 'your arrest'), s: 'Your report is what the jury hears. Reread it in the case file.' });
    const pr = (H.promises() || [])[0]; if (pr) out.push({ w: 8, icon: '🏠', t: 'Check back on ' + (pr.who || 'the caller'), s: 'You said you would, this shift. ' + (pr.where ? 'It\'s marked on your map at ' + pr.where + '.' : 'It\'s marked on your map.') });
    const hq = (H.holding() || []).length; if (hq) out.push({ w: 6, icon: '📟', t: hq + ' call' + (hq === 1 ? '' : 's') + ' holding', s: 'Dispatch is waiting on a unit. Clear what you have and take the next.' });
    const fr = H.friendReady && H.friendReady(); if (fr) out.push({ w: 5, icon: '🤝', t: fr.name + ' has something to tell you', s: 'Their story moves on when you stop by' + (fr.where ? ' at ' + fr.where : '') + '.' });
    const mf = H.missed ? H.missed() : 0; if (mf >= 3) out.push({ w: 4, icon: '📻', t: mf + ' missed facts to fix', s: 'Review calls bring them back. Answer them right and they stick.' });
    out.sort((a, b) => b.w - a.w); return out[0] || null; }
  // 94: more hooks for the end of the shift, from the same sources
  function hooks() { const out = [], pr = (H.promises() || [])[0]; if (pr) out.push({ k: 'promise', w: 6, icon: '🏠', t: (pr.who || 'Someone') + ' is still waiting for you to check back.' });
    const fr = H.friendReady && H.friendReady(); if (fr) out.push({ k: 'friend', w: 4, icon: '🤝', t: fr.name + ' has news, and wants you to hear it first.' });
    const mf = H.missed ? H.missed() : 0; if (mf >= 5) out.push({ k: 'study', w: 2, icon: '📻', t: mf + ' facts you missed will come back over the radio.' }); return out; }
  // 97: one queue. A card asks busy() before it shows; while another card is up it waits its turn
  const CARDS = ['#trToast:not([hidden])', '.lorePop', '#toast.on', '.tCard', '#modal:not([hidden])'];
  function busy(except) { for (const q of CARDS) { if (q === except) continue; const e = document.querySelector(q); if (e && e.offsetParent !== null) return true; } return false; }
  // 19 and 3: the end of watch as one sheet. A snapshot at shift start; at the end, what moved: RP, pay (with where it
  // came from: the payslip), facts, district trust, partner trust
  function shiftStart() { S.wv0 = { sh: H.shiftNo(), xp: S.xp || 0, cash: S.cash || 0, facts: Object.keys(S.facts || {}).length, trust: H.trust(), pt: H.ptTrust() }; }
  function sheetHTML() { const o = S.wv0; if (!o) return ''; const d = (a, b) => (a - b > 0 ? '+' : '') + (a - b), pay = {}, L = S.ledger || [];
    L.filter((r) => r[0] === o.sh && r[2]).forEach((r) => { pay[r[4]] = (pay[r[4]] || 0) + r[2]; });
    const cells = [['RP', d(S.xp || 0, o.xp)], ['Pay', '$' + Math.max(0, (S.cash || 0) - o.cash)], ['Facts', d(Object.keys(S.facts || {}).length, o.facts)], ['Trust here', d(H.trust(), o.trust)], ['Partner', d(H.ptTrust(), o.pt)]];
    const slip = Object.keys(pay).sort((a, b) => pay[b] - pay[a]).map((k) => esc(k) + ' $' + pay[k]).join(' · ');
    return '<div class="wvSheet">' + cells.map(([k, v]) => '<div><b>' + esc(String(v)) + '</b><small>' + k + '</small></div>').join('') + (slip ? '<p class="wvSlip">Payslip: ' + slip + '</p>' : '') + (S.rwOn && S.rwOn[0] === o.sh ? '<p class="wvSlip wvRw">⏪ Rewound in training: ' + esc(S.rwOn[1]) + (S.rwOn[2] ? '. Got it the second time.' : '. Missed it twice; it\'s on your review list.') + '</p>' : '') + '</div>'; }
  // 51: one relationship chain, shown: the people who trust you most, the blocks, the district, the community groups
  function chainHTML() { const top = Object.keys(S.npc || {}).filter((id) => S.npc[id] > 0).sort((a, b) => S.npc[b] - S.npc[a]).slice(0, 3).map((id) => { const n = H.npc(id); return n ? esc(n.name) + ' ' + '●'.repeat(Math.min(6, S.npc[id])) : ''; }).filter(Boolean);
    const bt = Object.values((S.btrust || {})[H.did()] || {}), good = bt.filter((v) => v >= 3).length, bad = bt.filter((v) => v <= -3).length, g = H.groups ? H.groups() : '';
    return '<div class="wvChain"><b>Who trusts you here</b><p><span>People</span>' + (top.join(' · ') || 'Nobody yet: talk to the regulars') + '</p><p><span>Blocks</span>' + good + ' with you, ' + bad + ' against you</p><p><span>District</span>' + Math.round(H.trust()) + ' of 100</p>' + (g ? '<p><span>Groups</span>' + esc(g) + '</p>' : '') + '<small>People make the blocks; the blocks make the district.</small></div>'; }
  // the bus: systems announce what happened (a shift starts or ends, a call closes, a talk opens, a radio ack, a choice)
  // and any system listens. emit returns what the listeners hand back (end-of-shift cards, extra lines)
  const BUS = {}; function on(ev, fn) { (BUS[ev] = BUS[ev] || []).push(fn); } function emit(ev, ...a) { const out = []; (BUS[ev] || []).forEach((fn) => { try { const r = fn(...a); if (r != null && r !== '') out.push(r); } catch (e) { console.warn('weave', ev, e); } }); return out; }
  // 79: one director. The shift's arc (calm, rise, peak, cool), the pacing cooldown after a heavy call and the
  // storyteller's mood make one plan; the variety director scales its chance by it, and the music reads the same plan
  const ARCM = { calm: .7, rise: 1, peak: 1.3, cool: .5 };
  function plan() { const ph = H.arc ? H.arc() : 'rise', heavy = H.paceCool ? H.paceCool() : false; let m = (ARCM[ph] || 1) * (heavy ? .5 : 1) * (S.hardBeat ? 1.2 : 1); /* the harder beat after a strong practice exam (PLANSYS 34) */ return { phase: ph, heavy, mood: heavy ? 'somber' : ph === 'peak' ? 'tense' : ph === 'cool' || ph === 'calm' ? 'calm' : 'drive', mult: Math.round(m * 100) / 100 }; }
  // one moment queue for everything that wants the screen (item 53, 2026-12-17). Story scenes, side-case openings, lore
  // cards, district incidents, shift orders, roll call and the rest each used to check for a clear screen their own way
  // and could open on top of each other. Now each asks here: want(kind, run, { key, expires }). Kinds rank
  // scene > call > story > case > incident > orders > lore > toast; one runs at a time, a lower kind never jumps a
  // higher one, there is 1.5 s of plain play between two (a call's debrief follows its call at once), and an item that
  // waits past its expiry is dropped and logged. "Running" lasts until the screen is clear again (the overlays close).
  // Event-driven: one timer while something waits, nothing per frame.
  const MQK = ['scene', 'call', 'debrief', 'story', 'case', 'incident', 'orders', 'lore', 'toast'], GAP = 1500;
  const MQO = ['#modal:not([hidden])', '#dlg:not([hidden])', '.brief', '.tCard', '.lorePop', '#chCard:not([hidden])', '.cn', '.deBox', '.fmap.in']; /* the full map too: nothing opens over the map (a chapter card landed on it, over its Undo bar) */
  const MQ = { list: [], on: null, end: 0, last: null, t: 0, log: [] };
  const shown = () => { for (const q of MQO) { const e = document.querySelector(q); if (e && (e.offsetParent !== null || (getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'))) return q; } return null; };
  function want(kind, run, o) { o = o || {}; const r = MQK.indexOf(kind); const it = { kind, r: r < 0 ? MQK.length : r, run, key: o.key || null, exp: Date.now() + (o.expires || 90000), at: Date.now(), drop: o.drop || null };
    if (it.key) { const i = MQ.list.findIndex((x) => x.key === it.key); if (i >= 0) { const old = MQ.list.splice(i, 1)[0]; if (old.drop) try { old.drop(); } catch (e) {} } }
    MQ.list.push(it); pump(); return it; }
  function pump() {
    clearTimeout(MQ.t); MQ.t = 0; const now = Date.now();
    MQ.list = MQ.list.filter((x) => { if (x.exp > now) return true; MQ.log.push(['dropped', x.kind, x.key, now]); if (x.drop) try { x.drop(); } catch (e) {} return false; }); // whoever waited hears it was dropped
    if (MQ.on) { if (shown() || H.busy2 && H.busy2() || now - MQ.on.t0 < 600) { MQ.t = setTimeout(pump, 250); return; } MQ.last = MQ.on.kind; MQ.on = null; MQ.end = now; }
    if (!MQ.list.length) return;
    const blocker = shown() || (H.busy2 && H.busy2() ? 'busy' : null); if (blocker) { if (!MQ.endSeen) MQ.endSeen = 0; MQ.t = setTimeout(pump, 250); MQ.wasBusy = 1; return; }
    if (MQ.wasBusy) { MQ.wasBusy = 0; MQ.end = now; } // the screen just cleared on its own: the gap counts from now
    MQ.list.sort((a, b) => a.r - b.r || a.at - b.at); const it = MQ.list[0];
    const gap = it.kind === 'debrief' && MQ.last === 'call' ? 0 : GAP; if (now - MQ.end < gap) { MQ.t = setTimeout(pump, gap - (now - MQ.end) + 20); return; }
    MQ.list.shift(); MQ.on = Object.assign(it, { t0: now }); MQ.log.push(['run', it.kind, it.key, now]); if (MQ.log.length > 80) MQ.log.splice(0, 20);
    try { it.run(); } catch (e) { console.warn('moment', it.kind, e); }
    MQ.t = setTimeout(pump, 250);
  }
  const mq = () => ({ waiting: MQ.list.map((x) => x.kind + (x.key ? ':' + x.key : '')), on: MQ.on && MQ.on.kind, log: MQ.log.slice(-20) });
  return { season, plan, on, emit, shiftStart, sheetHTML, chainHTML, award, ledgerHTML, sysOf, urgent, hooks, busy, want, mq, pump };
}
