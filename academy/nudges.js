// Discovery nudges (balancing pass 3). A mechanic nobody finds might as well not exist. Each one gets a single, quiet
// mention the first time the moment is right for it (parked with nothing to do: the stakeout; a long body cam log:
// search it; a lead you haven't followed: ask a regular), then never again. One nudge every few minutes at most, only
// on a free street. Loop: drive the city. Reads your stats and the street; feeds the features people miss.
// Cheap: a check every 10 seconds over a short table.
const NUDGE = [
  ['watch', (H, S) => H.parked() > 15 && !(S.stat || {}).stakeouts, '👀 Parked with nothing coming in? Tap WATCH in the car to stake out the corner.'],
  ['search', (H, S) => (S.camLog || []).length > 80 && !(S.stat || {}).camSearch, '📜 Everything said on camera is kept. Open the log in any conversation and search it.'],
  ['replay', (H, S) => (S.replays || []).length >= 2 && !(S.stat || {}).academyReplay, '🎓 You can replay a past call\'s conversation from the log, knowing what you know now.'],
  ['topics', (H, S) => (S.leads || []).some((l) => !l.done && !l.conf) && !(S.stat || {}).topicAsked && (S.calls || 0) > 5, '👂 Heard a lead? Ask a regular about it. They might know.'],
  ['premise', (H, S) => H.onWay() && (S.calls || 0) > 4 && !(S.stat || {}).premRun, '🗂 On the way to a call? Run the address from the CAD card first.'],
  ['layers', (H, S) => (S.calls || 0) > 8 && !(S.stat || {}).mapLayer, '🗺 The full map has layers: block trust and recent calls. Open it and try them.']];
export function installNudges(H) {
  const S = H.S; let t = 10, last = -1e9;
  function tick(dt) { t -= dt; if (t > 0) return; t = 10; if (!H.ready()) return; const now = performance.now(); if (now - last < 240000) return; S.nudged = S.nudged || {};
    for (const [k, ok, msg] of NUDGE) { if (S.nudged[k]) continue; let go = false; try { go = ok(H, S); } catch (e) {} if (!go) continue; S.nudged[k] = 1; last = now; { const pn = H.partnerName ? H.partnerName() : null, say = () => H.toast(pn ? '💬 ' + pn + ': "' + msg.replace(/^\S+\s/, '') + '"' : msg); if (!(H.ask && H.ask(pn ? 'Hear ' + pn + ' out' : 'A tip from the desk', say))) say(); } /* with cues on, you ask for it (a chip under the radio) */ /* nudges in character: your partner suggests it when you have one (PLANSYS 95) */ H.saveS(); H.stat('nudge_' + k); return; } }
  return { tick, NUDGE };
}
