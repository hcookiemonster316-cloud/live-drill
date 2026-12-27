// The judgment simulator (mechanics item 276). In the academy's sim room a scenario plays on the big screen and you
// decide, beat by beat, under the deadly force law in Lesson 1.2: talk, wait, take cover, act. Sim rounds only; it is a
// training screen, never the street. Restraint scores highest when it was right, and deadly force scores only when the
// threat was imminent; the debrief quotes the rule each beat turned on. Two beats per scenario, so never more than the
// three-question limit, and each beat counts as an answer on its fact (spaced review and mastery, learn.js).
// Loop: learning as play -> your career grows. Reads the Deadly Force facts (learn.js); feeds RP, mastery and spaced
// review. Loaded only when the sim room invites you (mechb.js). Cheap: static markup, no animation loop.
import { factQ, record } from './learn.js';
// a scenario: title, the screen (svg figures: [x, kind]), and beats: [what you see, [option, points 0-2, fact id, why]]
export const SIMS = [
  { id: 'run', title: 'Shoplifter on foot', scene: [[70, 'you'], [230, 'run']], beats: [
    ['A man grabs a phone off the counter and runs for the door. Nothing in his hands but the phone.', [
      ['Draw and fire before he reaches the street', 0, 'F45', 'He is fleeing, but nothing says he threatens death or serious harm. Firing at him is deadly force with no lawful basis.'],
      ['Chase him and put his description on the radio', 2, 'F45', 'No threat of death or serious harm: you pursue and broadcast. That is the lawful, proportionate answer.'],
      ['Draw and order him to stop where he stands', 1, 'F45', 'Ordering him to stop is fine, but a drawn pistol on a phone thief raises the stakes for nothing.'],
      ['Let him go and take the clerk\'s statement first', 1, 'F45', 'Lawful, but you could have kept him in sight and broadcast. The clerk will still be there.']]],
    ['He cuts down an alley and stops at a fence, out of breath, hands empty and up.', [
      ['Hold your distance and talk him into cuffs', 2, 'F46', 'Hands empty and up. Words and cuffs. Nothing here comes near deadly force.'],
      ['Close fast and take him to the ground', 1, 'F46', 'Lawful force to arrest, but more than this moment needed.'],
      ['Draw and keep him at gunpoint until backup comes', 0, 'F53', 'A firearm is the top of the force scale. An empty-handed, surrendering man is not a deadly force encounter.'],
      ['Tell him to climb back over and walk to you', 1, 'F46', 'He might do it, or run again. Close in and cuff him while he is calm.']]]] },
  { id: 'car', title: 'A car rolls toward you', scene: [[90, 'you'], [240, 'car']], beats: [
    ['A driver you stopped in a lot starts backing up slowly, straight at where you stand.', [
      ['Step out of the car\'s path and shout to stop', 2, 'F48', 'Moving out of the way ends the danger. Firing at a vehicle is deadly force under the statute.'],
      ['Fire at the driver through the rear window', 0, 'F48', 'Shooting at a vehicle the person is riding in is deadly force. You could step aside.'],
      ['Stand your ground and slap the trunk hard', 0, 'F52', 'Staying in the path of a car to make a point puts you in danger you could have avoided.'],
      ['Fire at the tires to stop it from moving', 0, 'F48', 'Firing at the vehicle is still deadly force, whatever you aim at.']]],
    ['He stops, jumps out and runs between the parked cars. Nobody else is near.', [
      ['Broadcast the plate and his direction, then follow', 2, 'F45', 'Fleeing, no threat of death or serious harm to anyone: broadcast and follow.'],
      ['Fire a warning shot into the air', 0, 'F53', 'Never fire unless you face a deadly force encounter. A fleeing driver is not one.'],
      ['Draw and fire before he reaches the street', 0, 'F45', 'Flight alone never justifies deadly force.'],
      ['Search his car first, then go after him', 1, 'F45', 'The car keeps. Keep him in sight and put it out on the radio.']]]] },
  { id: 'knife', title: 'Knife to a hostage', scene: [[70, 'you'], [210, 'knife'], [235, 'hostage']], beats: [
    ['A man holds a knife to a woman\'s throat across a parking lot and screams that he will kill her.', [
      ['Take cover behind the car and start talking', 2, 'F52', 'Time and distance: cover first, then words. Nothing has moved yet.'],
      ['Fire right away while you have a clear shot', 1, 'F52', 'The threat may already be imminent, but he has not moved and you had a moment to try.'],
      ['Walk straight at him with your hands up', 0, 'F52', 'Closing the distance with no cover takes away your options and hers.'],
      ['Wait out of sight for the negotiator to arrive', 0, 'F52', 'She is in danger now. Out of sight, you cannot act if he moves.']]],
    ['He drags the blade and she screams. Blood at her collar. You have a clear line from cover.', [
      ['Keep talking and hope he lowers the knife', 0, 'F52', 'The danger of death is right now. Restraint is no longer the right answer.'],
      ['Fire: she faces death or great bodily harm now', 2, 'F52', 'A clear, reasonable belief of impending death or great bodily harm to another: deadly force can be the first and only right response.'],
      ['Order him one more time to drop the knife', 1, 'F52', 'He is already cutting. One more order may cost her life.'],
      ['Leave cover and try to pull her away from him', 0, 'F52', 'You would be in reach of the knife and in your own line of fire.']]]] }];
const FIG = { you: '#1e3a8a', run: '#7f1d1d', car: '#4b5563', knife: '#7f1d1d', hostage: '#a78bfa' };
const screen = (sc) => '<svg viewBox="0 0 320 110" aria-hidden="true" style="display:block;width:100%;border-radius:10px;background:linear-gradient(#18243f,#0b1324)"><rect y="88" width="320" height="22" fill="#20293f"/>' +
  sc.map(([x, k]) => k === 'car' ? '<g stroke="rgba(12,16,28,.5)"><rect x="' + (x - 30) + '" y="58" width="60" height="26" rx="6" fill="' + FIG.car + '"/><rect x="' + (x - 18) + '" y="48" width="34" height="14" rx="4" fill="#6b7280"/><circle cx="' + (x - 18) + '" cy="86" r="6" fill="#111827"/><circle cx="' + (x + 18) + '" cy="86" r="6" fill="#111827"/></g>'
    : '<g stroke="rgba(12,16,28,.5)"><circle cx="' + x + '" cy="44" r="8" fill="#e0b48f"/><rect x="' + (x - 9) + '" y="53" width="18" height="34" rx="6" fill="' + FIG[k] + '"/><path d="M' + (x - 6) + ' 54h6" stroke="rgba(255,255,255,.35)"/></g>').join('') +
  '<text x="10" y="16" fill="#f5b800" font-size="8" font-family="Meridian Text,sans-serif" letter-spacing="1.5">SIM · TRAINING SCREEN</text></svg>';
export function openJudge(H, sim, done) {
  const S = H.S, el = document.createElement('div'); el.className = 'gunG judgeG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Judgment simulator');
  el.innerHTML = '<div class="ggBox"><small>JUDGMENT SIMULATOR · ' + H.esc(sim.title.toUpperCase()) + '</small>' + screen(sim.scene) + '<h3></h3><div class="qBody"></div><div class="ggAct"><button type="button" class="ghost ggLeave">Step away</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const q = (s) => el.querySelector(s), body = q('.qBody'), log = []; let k = 0, live = true;
  const close = (r) => { if (!live) return; live = false; document.removeEventListener('keydown', key); el.classList.remove('in'); setTimeout(() => el.remove(), 220); if (done) done(r); };
  const key = (e) => { if (e.key === 'Escape') close(null); }; document.addEventListener('keydown', key); q('.ggLeave').onclick = () => close(null);
  function beat() { const [see, opts] = sim.beats[k], ord = opts.map((_, i) => i).sort(() => Math.random() - .5); q('h3').textContent = see;
    body.innerHTML = '<div class="ggOpts">' + ord.map((i) => '<button type="button" data-j="' + i + '">' + H.esc(opts[i][0]) + '</button>').join('') + '</div><div class="ggOut" aria-live="polite"></div>';
    body.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => { if (body.dataset.lock) return; body.dataset.lock = 1; const o = opts[+b.dataset.j]; log.push(o); const fq = factQ(o[2]); if (fq) { try { record(S, fq, o[1] === 2); } catch (e) {} }
      b.style.borderColor = o[1] === 2 ? '#22c55e' : o[1] ? '#f5b800' : '#ef4444'; H.beep(o[1] === 2 ? 880 : o[1] ? 520 : 220, .1, 'triangle', .04); H.PREM.buzz(o[1] === 2 ? 'confirm' : 'touch');
      body.querySelector('.ggOut').textContent = o[3]; setTimeout(() => { delete body.dataset.lock; k++; if (k < sim.beats.length) beat(); else end(); }, 2600); }); }
  function end() { const pts = log.reduce((a, o) => a + o[1], 0), max = sim.beats.length * 2, J = (S.jsim = S.jsim || { best: {} }); J.best[sim.id] = Math.max(J.best[sim.id] || 0, pts); J.n = (J.n || 0) + 1; if (SIMS.every((x) => (J.best[x.id] || 0) >= x.beats.length * 2)) J.all = 1; /* every scenario at full marks: the certification (certs.js) */ H.saveS();
    q('h3').textContent = pts === max ? 'Lawful and proportionate, start to finish' : pts >= max / 2 ? 'Lawful, with room to do better' : 'The review board would have questions';
    body.innerHTML = '<p><span class="ggStamp">' + pts + ' OF ' + max + '</span></p>' + log.map((o) => { const f = factQ(o[2]); return '<p style="font-size:.84rem"><b>' + H.esc(o[0]) + '.</b> ' + H.esc(o[3]) + (f && f.fact ? '<br><i style="color:#a5b0c7">' + H.esc(f.fact) + '</i>' : '') + '</p>'; }).join('');
    q('.ggLeave').textContent = 'Back to patrol'; q('.ggLeave').onclick = () => { close({ pts, max }); if (pts) H.award(pts * 8, 'study: judgment simulator'); };
    import('./simvs.js').then((m) => { if (live) m.endCard(H, sim, log, el, pts, max); }).catch(() => {}); /* the class ran it too (items 277, 293, 296) */
    H.stat('judgeSim'); if (pts === max) H.stat('judgeClean'); try { H.PREM.buzz(pts === max ? 'moment' : 'confirm'); } catch (e) {} }
  beat();
}
