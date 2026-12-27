// Mobile 463: VoiceOver and TalkBack can play a call. The street is a canvas, so what happens on it is said out loud
// through one polite live region: a new call (its priority, what and where, and that Respond is the first button),
// going en route, the objective changing, and arriving on scene (the context choices around the address). The call
// card is a labelled region and the objective bar a status, so a screen reader can find both; the dialogue already
// speaks its lines and choices (game.js srSay). Loop: take a call, choose how to handle it. Reads the call card, the
// objective bar and the arrival ring; feeds the screen reader. Cheap: three DOM observers that fire only on change,
// loaded after boot.
export function installA11y() {
  const $ = (id) => document.getElementById(id);
  let live = $('srLive'); if (!live) { live = document.createElement('div'); live.id = 'srLive'; live.className = 'srOnly'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status'); document.body.appendChild(live); }
  let last = '', lastT = 0;
  const say = (t) => { t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t || t === last) return; last = t; lastT = performance.now(); live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); }; // emptied first so the same words twice still speak
  const txt = (el, q) => { const e = el && el.querySelector(q); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const cc = $('callCard'), ob = $('objBar'), ring = $('ring');
  if (cc) { cc.setAttribute('role', 'region'); cc.setAttribute('aria-label', 'Call'); let key = '';
    new MutationObserver(() => { if (cc.hidden) return; /* the incident number keeps one call one call, hidden and shown again */ const title = txt(cc, '.ccT'), where = txt(cc, '.ccW'), head = txt(cc, '.ccTop b'), go = $('ccGo'), gt = go && !go.hidden ? go.textContent.trim() : '';
      const inc = (/INC [\w-]+/.exec(head) || [title])[0], k = inc + '|' + gt; if (!title || k === key) return; const first = key.split('|')[0] !== inc; key = k;
      if (first) say('New call. ' + (/PRIORITY 1|\bP1\b|URGENT/i.test(head) ? 'Priority one. ' : /ROUTINE/i.test(head) ? 'Routine. ' : '') + title + (where ? ', ' + where : '') + '. ' + (gt ? gt + ' is the first button on the call card.' : ''));
      else if (gt && !/^Respond/i.test(gt) && !(ring && ring.classList.contains('on'))) say('En route to ' + (where || title) + '. ' + gt + ' is the first button on the call card.');
    }).observe(cc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); }
  if (ob) { ob.setAttribute('role', 'status'); ob.setAttribute('aria-live', 'off'); /* said through the one region, not twice */
    new MutationObserver(() => { if (ob.hidden) return; const t = ob.innerText.replace(/\s+/g, ' ').trim(); if (t) setTimeout(() => say('Objective: ' + t), performance.now() - lastT < 1200 ? 1200 : 0); }).observe(ob, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); }
  if (ring) new MutationObserver(() => { if (!ring.classList.contains('on')) return; const opts = [...ring.querySelectorAll('[data-r]')].map((b) => b.textContent.trim()).filter(Boolean); say('On scene: ' + txt(ring, '.rgHub b') + ', ' + txt(ring, '.rgHub small') + '. Choose how to start: ' + opts.join(', ') + '.'); }).observe(ring, { attributes: true, attributeFilter: ['class'] });
  return { say };
}
