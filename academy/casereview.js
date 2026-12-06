// Squad case review (interaction rec 87, Among Us's meetings). After a call you worked with another unit, thirty
// seconds to vote on what went right: cover positions, the radio, or the talk-down. Your partner votes too (a cadet
// online votes for real; a classmate votes from what they saw on the call). Agree and the squad banks it; disagree and
// you see what they saw, which is the point: two people on one call notice different things.
// Loop: your career grows. Reads the co-op call (who covered, how it went); feeds partner points and the squad shelf.
// Cheap: one card, one write and one read per vote.
const OPTS = [['cover', '🛡️', 'Cover positions'], ['radio', '📻', 'Radio discipline'], ['talk', '💬', 'Talking it down']];
export function installCaseReview(H) {
  function open(c, done) { const mate = c.coopName || 'your cover unit', uid = c.coopUid || null, key = c.inc || ('x' + Date.now());
    // what a classmate would say went right, from what they saw: a calm close reads as the talk, a fast one as the radio
    const aiVote = () => (c.eff2 === 'calm' || c.way === 'talk' || c.readRight ? 'talk' : c.fast ? 'radio' : 'cover');
    const el = document.createElement('div'); el.className = 'crCard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Squad case review');
    el.innerHTML = '<small>SQUAD CASE REVIEW · ' + H.esc(mate.toUpperCase()) + '</small><b>What went right on that one?</b><i class="crBar"><u></u></i><div class="crOpts">' + OPTS.map(([k, ic, t]) => '<button type="button" data-v="' + k + '">' + ic + ' ' + t + '</button>').join('') + '</div><p class="crOut"></p>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); const out = el.querySelector('.crOut');
    let mine = null, over = false; const tmr = setTimeout(() => settle(), 30000);
    el.querySelectorAll('[data-v]').forEach((b) => { b.onclick = async () => { if (mine) return; mine = b.dataset.v; if (H.evid) H.evid('Review', 'Squad case review with ' + mate + ': ' + b.textContent.trim(), mate); b.classList.add('on'); H.beep(660, .05, 'triangle', .03); H.buzz('tap'); out.textContent = 'Waiting on ' + mate + '...';
      const n = H.net(); if (n && uid) { try { n.gset('mmo/cr/' + key + '/' + H.uid(), { v: mine, t: n.TS }); } catch (e) {} } setTimeout(() => settle(), uid ? 6000 : 1400); }; });
    async function settle() { if (over) return; over = true; clearTimeout(tmr); let theirs = null; const n = H.net(); if (n && uid) { try { const v = await n.gget('mmo/cr/' + key + '/' + uid); if (v && v.v) theirs = v.v; } catch (e) {} } if (!theirs) theirs = aiVote();
      const agree = mine && mine === theirs, tn = OPTS.find((o) => o[0] === theirs); el.querySelectorAll('[data-v]').forEach((b) => { b.disabled = true; if (b.dataset.v === theirs) b.classList.add('theirs'); });
      out.textContent = !mine ? 'No vote. ' + mate + ' said: ' + tn[2].toLowerCase() + '.' : agree ? 'You both said ' + tn[2].toLowerCase() + '. The squad banks it.' : mate + ' saw it differently: ' + tn[2].toLowerCase() + '. Worth asking them what they saw.'; out.className = 'crOut ' + (agree ? 'ok' : '');
      if (agree) { H.award(15, 'squad agrees'); H.stat('reviewAgree'); if (uid && H.ptAdd) H.ptAdd(uid, 5); H.beep(784, .08, 'triangle', .04); H.beep(1175, .12, 'triangle', .04, .1); H.buzz('ok'); } else if (mine) H.stat('reviewSplit');
      setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); if (done) done({ mine, theirs, agree }); }, 3200); }
    return { el, vote: (v) => { const b = el.querySelector('[data-v="' + v + '"]'); if (b) b.click(); } };
  }
  return { open };
}
