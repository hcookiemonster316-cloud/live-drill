// One more shift (Phase 7). The pull to come back should be honest: things you can actually finish next time, shown
// plainly, and a choice of what to go after.
//  - Within reach: the shift report ends with the three goals closest to done across the game (a case near its
//    ending, a friend's next chapter that's ready, the district Final Call, your next rank), each with a bar.
//  - Your call: after roll call you pick one of them as your focus for the shift. It becomes one of your shift orders,
//    the map marks it, and finishing it pays like any order.
//  - A good place to stop: after three shifts in one sitting, the report says so plainly. Everything is saved, and
//    the "within reach" list is waiting. Compelling, never compulsive.
// Loop: career grows -> the report shows what's nearly done -> you choose your next shift's focus -> drive, take the
// call, finish it. Reads the cases, friendship stories, facts and rank; writes into the shift orders.
import { FAMILY } from './friends.js';
import { weakest, factProgress, lessonName, setFocus as lessonFocus, focus as lessonFocusNow } from './learn.js';

export function installReach(H) {
  const S = H.S, esc = H.esc;
  let session = 0; // shifts finished since the page opened

  // every goal that's partly done, with how close it is (0..1) and a test that says when it's done
  function candidates() {
    const out = [], did = H.did(), dn = H.districtName(did);
    // side cases in progress: the fewer steps left, the closer
    H.SIDE.forEach((q) => { const i = S.side[q.id]; if (i == null || i <= 0 || H.sideClosed(q) || !q.steps) return; const n = q.steps.length, left = n - i;
      if (left > 3) return; out.push({ k: 'case:' + q.id, icon: '📁', title: q.title, sub: left === 1 ? 'One step from closing' : left + ' steps from closing', pct: i / n, here: q.d === did, test: () => H.sideClosed(q) }); });
    // the main story chapter in this district
    const c = H.chap(); if (c) { const i = S.story[c.d] || 0, n = c.steps.length; if (i > 0 && i < n) out.push({ k: 'main:' + c.d, icon: '⭐', title: c.title, sub: (n - i) + ' chapter step' + (n - i > 1 ? 's' : '') + ' to go', pct: i / n, here: true, test: () => (S.story[c.d] || 0) > i }); }
    // a friend whose next part is ready: one visit does it
    (H.regs() || []).forEach((r) => { const id = r.n.id; if (!H.arcReady(id)) return; const done = (S.arcs || {})[id] || 0, A = H.arc(id); if (!A) return;
      const F = done === 4 && !(S.fam || {})[id] && FAMILY[id]; /* meet the family first (mechanics item 122) */
      out.push({ k: 'arc:' + id, icon: F ? '🏠' : '💛', title: A.title, sub: (F ? 'Meet ' + F[0] + ', ' + F[1] + ', first. ' : 'Part ' + (done + 1) + ' is ready. ') + r.n.name + ' is on your beat', pct: done / 5 + .1, here: true, test: () => ((S.arcs || {})[id] || 0) > done || !!(F && (S.fam || {})[id]) }); });
    // the call card (mechanics items 48, 62): a kind of call you haven't cleared yet; as your call for the shift, dispatch
    // leans toward the kinds still blank on your card (patrolcalls.js reads S.focusK through mechb.js)
    { const n = Object.keys(S.ccard || {}).length; if ((S.calls || 0) >= 6 && n >= 1 && n < 16) out.push({ k: 'cc', icon: '🗂', title: 'Call cards', sub: 'Clear a kind of call you haven\'t yet (' + n + ' of 16). Dispatch leans that way', pct: n / 16 * .9, here: true, test: () => Object.keys(S.ccard || {}).length > n }); }
    // a weekly check-in that's due today (meche.js item 117; mech-e's note, mech-i): one knock does it, so it can be the shift's focus
    { const day = ((((S.cal && S.cal.day) || 1) - 1) % 7 + 7) % 7, sh = () => ((window.__pc || {}).MEM || {}).shiftNo; for (const id in S.welf || {}) { const w = S.welf[id], r = (H.regs() || []).find((x) => x.n.id === id); if (!w || w.off || w.day !== day || !r || w.last === sh()) continue;
      const s0 = sh(); out.push({ k: 'welf:' + id, icon: '🏠', title: 'Check in on ' + r.n.name, sub: 'It\'s their day. Their door is on your map', pct: .8, here: true, test: () => (S.welf[id] || {}).last === s0 }); } }
    // the district Final Call
    const m = H.mastery(did); if (m && m.facts && m.facts.total) { const left = m.facts.total - m.facts.done; if (left > 0 && left <= 12) out.push({ k: 'final:' + did, icon: '🎓', title: dn + ' Final Call', sub: left + ' fact' + (left > 1 ? 's' : '') + ' to go', pct: m.facts.done / m.facts.total, here: true, test: () => { const x = H.mastery(did); return x.facts.done >= x.facts.total; } }); }
    // the next rank
    const rk = H.rank(); if (rk.next) { const lo = rk.lo, hi = rk.next[0], left = hi - S.xp; if (left > 0 && left <= Math.max(150, (hi - lo) * .35)) out.push({ k: 'rank', icon: '🎖', title: rk.next[1], sub: left + ' RP to your next rank', pct: (S.xp - lo) / Math.max(1, hi - lo), here: true, test: () => S.xp >= hi }); }
    // after the story (PLAN100 item 21): quests stop paying near rank 70, so from Vice President up the late-career
    // work is listed too: the sergeant's board, cold cases, special nights and, after graduating, field training. When
    // no case or chapter is in progress these come first, so the last thirty ranks always have something to aim at.
    if ((S.xp || 0) >= 4200) { const st = S.stat || {}, story = out.some((g) => g.k.slice(0, 5) === 'case:' || g.k.slice(0, 5) === 'main:'), base = story ? 0 : .45;
      const sg = (S.sgt || {}).runs || 0, sgN = Math.ceil((sg + 1) / 5) * 5; out.push({ k: 'late:sgt', late: 1, icon: '📋', title: 'The sergeant\'s board', sub: 'Run the board at roll call: ' + sg + ' of ' + sgN + ' nights', pct: base + (sg % 5) / 5 * .5, here: true, test: () => ((S.sgt || {}).runs || 0) > sg });
      const cc = st.invCold || 0; out.push({ k: 'late:cold', late: 1, icon: '🧊', title: 'Cold cases', sub: cc ? cc + ' closed. Check the case board for another' : 'An old case on the board nobody closed. It pays 60 RP', pct: base + .1, here: true, test: () => ((S.stat || {}).invCold || 0) > cc });
      const sp = S.spec || { done: {} }, spD = Object.keys(sp.done || {}).length; if (spD < 4) out.push({ k: 'late:spec', late: 1, icon: '🌀', title: 'Nights that change the rules', sub: spD + ' of 4 special nights worked. They come every fifth shift', pct: base + spD / 4 * .4, here: false, test: () => Object.keys((S.spec || {}).done || {}).length > spD });
      if (S.fto) { const f = S.ftoCalls || 0; out.push({ k: 'late:fto', late: 1, icon: '🔰', title: 'Field training', sub: 'Teach Tran on the street: ' + f + ' calls together', pct: base + .15, here: true, test: () => (S.ftoCalls || 0) > f }); } }
    return out;
  }
  // the three closest, things in this district first when it's a tie
  // item 416: one of the picks is always your weakest lesson here. Dispatch leans toward calls that teach it while it's
  // your focus (learn.js setFocus), and one right answer from it this shift finishes the order, which pays like any
  function weakGoal() { try { const did = H.did(), les = weakest(S, did); if (les == null) return null; const p = factProgress(S, [les]); if (!p || !p.total) return null; const d0 = p.done, r0 = (S.rvfix || 0), nm = lessonName(les).replace(/^[\d.]+:?\s*/, '');
    return { k: 'weak:' + les, les, icon: '🎯', title: 'Work on ' + nm, sub: 'Your weakest lesson here (' + p.done + ' of ' + p.total + '). Calls lean toward it', pct: p.done / p.total, here: true, test: () => factProgress(S, [les]).done > d0 || (S.rvfix || 0) > r0 }; } catch (e) { return null; } }
  function top(n) { return candidates().sort((a, b) => (b.pct + (b.here ? .05 : 0)) - (a.pct + (a.here ? .05 : 0))).slice(0, n || 3); }

  function bar(g) { const p = Math.max(4, Math.min(100, Math.round(g.pct * 100))); return '<div class="rchRow"><span class="rchI">' + g.icon + '</span><div><b>' + esc(g.title) + '</b><small>' + esc(g.sub) + '</small><i class="rchBar"><i style="width:' + p + '%"></i></i></div></div>'; }
  // the end of the shift report
  function reportHtml() {
    session++; const t = top(3);
    const stop = session >= 3 ? '<p class="rchStop">That\'s ' + session + ' shifts tonight. This is a good place to stop: everything is saved, and all of this will be right here.</p>' : '';
    if (!t.length) return stop;
    return '<div class="rch"><h4>' + (t.every((g) => g.late) ? 'After the story: ranks 71 to 100' : 'Within reach') + '</h4>' + t.map(bar).join('') + '</div>' + stop;
  }

  // your call: after roll call, pick what this shift is for
  function offer(done) {
    const t = top(3).filter((g) => g.here); { const w = t.length && (S.stat || {}).shifts >= 2 ? weakGoal() : null; /* only on a card that was coming anyway: the weak spot never brings the card up on its own (tnopop) */ if (w && !t.some((g) => g.k === w.k)) { if (t.length >= 3) t[2] = w; else t.push(w); } } /* item 416 */ if (!t.length || S.tutDone == null) { if (done) done(); return; }
    if (H.want && !offer.q) { offer.q = 1; H.want('orders', () => { offer(done); offer.q = 0; }, { key: 'orders', expires: 120000 }); return; } // waits its turn (item 53)
    H.openModal('<div class="sceneHead"><b>YOUR CALL</b><h2>What\'s this shift for?</h2><p>Pick one to go after. It becomes one of your shift orders. You can always do something else.</p></div>' +
      '<div class="rchPick">' + t.map((g, i) => '<button type="button" data-rf="' + i + '">' + bar(g) + '</button>').join('') + '</div><div class="qAct"><button type="button" class="ghost" id="rchSkip">Just patrol</button></div>');
    const pick = (g) => { H.closeModal(); if (g) setFocus(g); if (done) done(); };
    document.querySelectorAll('[data-rf]').forEach((b) => b.onclick = () => pick(t[+b.dataset.rf]));
    const sk = document.getElementById('rchSkip'); if (sk) sk.onclick = () => pick(null);
  }
  let focus = null;
  let prevLes = null; function setFocus(g) { focus = g; if (g.les != null) { prevLes = lessonFocusNow(); lessonFocus(g.les); } S.focusK = g.k; if (g.k.slice(0, 5) === 'case:') S.track = g.k.slice(5); else if (g.k.slice(0, 5) === 'main:') S.track = 'main'; /* the gold arrow points at it */ H.focusOrder('Your call: ' + g.title); H.saveS(); }
  // checked every couple of seconds while you play: finishing your focus completes its order
  let acc = 0;
  function tick(dt) { if (!focus) return; acc += dt; if (acc < 2) return; acc = 0; let ok = false; try { ok = focus.test(); } catch (e) {} if (ok) { if (focus.les != null) lessonFocus(prevLes); focus = null; S.focusK = null; H.ord('focus'); H.saveS(); } }
  // personal bests that reward doing it right: a streak of right answers, calls cleared in one shift, accuracy over a
  // full shift (ten answers or more). Never speed on a police call.
  function records(ss, streak) {
    const pb = S.pb = S.pb || {}, out = [], acc = ss.answered >= 10 ? Math.round(ss.right / ss.answered * 100) : null;
    const chk = (k, v, label) => { if (v == null || v <= 0) return; const was = pb[k]; if (was == null) { pb[k] = v; return; } if (v > was) { out.push(label(v, was)); pb[k] = v; } };
    chk('streak', streak, (v, w) => v + ' right in a row (best was ' + w + ')');
    chk('calls', ss.calls, (v, w) => v + ' calls cleared in one shift (best was ' + w + ')');
    chk('acc', acc, (v, w) => v + '% accuracy over a full shift (best was ' + w + '%)');
    H.saveS(); return out.length ? '<div class="rchPb"><b>New personal best</b>' + out.map((t) => '<span>' + esc(t) + '</span>').join('') + '</div>' : '';
  }
  // the next three goals on screen (PLAN100 item 24, owner's call 2026-12-05: a small collapsible HUD panel): the same
  // three the report ends on, with bars, your focus marked; tap one to make it your focus for the shift
  function panelHtml(prev) { const t = top(3); if (!t.length) return null;
    return { n: t.length, keys: t.map((g) => g.k + ':' + Math.round(g.pct * 100)).join('|'), html: t.map((g, i) => { const p = Math.max(4, Math.min(100, Math.round(g.pct * 100))), was = prev && prev[g.k], up = was != null && p > was;
      return '<button type="button" class="gRow' + (focus && focus.k === g.k ? ' on' : '') + (up ? ' up' : '') + '" data-gk="' + i + '"><span class="rchI">' + g.icon + '</span><span class="gTx"><b>' + esc(g.title) + '</b><small>' + esc(g.sub) + '</small><i class="rchBar"><i style="width:' + (up ? was : p) + '%" data-to="' + p + '"></i></i></span></button>'; }).join(''), list: t }; }
  return { records, top, reportHtml, offer, tick, candidates, panelHtml, setFocus: (g) => setFocus(g), get focus() { return focus; }, get session() { return session; } };
}
