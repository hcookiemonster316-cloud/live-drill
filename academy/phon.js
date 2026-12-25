// Spell it on the air (mechanics 500, item 230, Radio and dispatch). On a traffic stop, Run tag no longer just runs: you
// key up and spell the plate's letters in the phonetic alphabet, tapping the words in order. Clean and quick (no wrong
// word, under seven seconds) is "Sharp on the air": the return comes back at once and it counts as clean traffic in
// your radio discipline tally (safewins.js: backup rolls faster at 85%). A slip and dispatch asks you to say again, and
// the return takes longer. You can always read it plain instead. Reads the stop console's plate and the call sign
// alphabet (data.js PHONETIC); feeds radio discipline, the DOR Radio row (same tally) and the stop's pace.
// Loaded by stopconsole.js the first time Run tag is pressed once six calls are behind you.
import { PHONETIC } from './data.js';
let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.phSp{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:4px 0 2px}.phSp b{font:800 .62rem "Meridian Text",system-ui;letter-spacing:.14em;color:#94a3b8;width:100%}' +
  '.phSp .phL{font:800 .9rem "Meridian Text",system-ui;letter-spacing:.3em;color:#f5b800;margin-right:6px}.phSp button{padding:4px 9px;font-size:.74rem;border-radius:8px;border:1px solid #334155;background:#0f1b33;color:#e2e8f0;cursor:pointer}.phSp button:hover{border-color:#f5b800}.phSp button.ok{background:#14532d;color:#bbf7d0;border-color:#22c55e}' +
  '.phSp button.no{animation:phNo .3s}.phSp .ghost{margin-left:auto;opacity:.75;background:none;border-style:dashed}@keyframes phNo{30%{transform:translateX(-3px);background:#7f1d1d}70%{transform:translateX(3px)}}';
  document.head.appendChild(s); }
const pc = () => window.__pc;
// returns false when there is nothing to spell (the console runs the tag as before)
export function spell(tag, btn, H, done) {
  const letters = String(tag || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).split(''); if (letters.length < 2 || !btn || !btn.parentNode) return false; css();
  const want = letters.map((l) => PHONETIC[l.charCodeAt(0) - 65]), pool = PHONETIC.filter((w) => want.indexOf(w) < 0).sort(() => Math.random() - .5).slice(0, 6 - want.length), words = want.concat(pool).sort(() => Math.random() - .5);
  const box = document.createElement('div'); box.className = 'phSp'; box.innerHTML = '<b>KEY UP · SPELL THE TAG IN ORDER</b><span class="phL">' + letters.join(' ') + '</span>' + words.map((w) => '<button type="button" data-w="' + w + '">' + w + '</button>').join('') + '<button type="button" class="ghost" data-w="">Read it plain</button>';
  btn.parentNode.after(box); btn.disabled = true; const t0 = performance.now(); let at = 0, miss = 0, over = false; try { H.beep(1400, .03, 'square', .02); } catch (e) {}
  const end = (fast, plain) => { if (over) return; over = true; const S = pc().S; S.stat = S.stat || {}; const said = pc().S.cs + ', run a Florida tag: ' + want.join(', ') + '.';
    try { pc().late.radio(pc().S.cs, plain ? pc().S.cs + ', run a Florida tag, ' + letters.join(' ') + '.' : said); } catch (e) {}
    if (!plain) { try { pc().SW.st(fast ? 1 : 0, 'plate'); } catch (e) {} S.stat[fast ? 'phonSharp' : 'phonSlip'] = (S.stat[fast ? 'phonSharp' : 'phonSlip'] || 0) + 1; }
    if (fast) { try { H.beep(880, .05, 'triangle', .03); H.beep(1320, .07, 'triangle', .03, .07); H.buzz('ok'); } catch (e) {} box.innerHTML = '<b>SHARP ON THE AIR</b><span class="phL" style="color:#86efac">' + want.join(' · ') + '</span>'; }
    else { box.innerHTML = '<b>' + (plain ? 'READ PLAIN' : 'DISPATCH: SAY AGAIN?') + '</b>'; if (!plain) try { setTimeout(() => pc().late.radio('Dispatch', 'Say again the tag, ' + pc().S.cs + '? Copy now: ' + want.join(', ') + '.'), 500); } catch (e) {} }
    setTimeout(() => box.remove(), fast ? 2200 : 1400); done(fast, plain); };
  box.querySelectorAll('[data-w]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (over) return; const w = b.dataset.w; if (!w) return end(false, true);
    if (w === want[at]) { b.classList.add('ok'); b.disabled = true; at++; try { H.beep(700 + at * 160, .03, 'triangle', .02); } catch (er) {} if (at >= want.length) end(!miss && performance.now() - t0 < 7000, false); }
    else { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); try { H.buzz('tap'); H.beep(220, .06, 'square', .02); } catch (er) {} } }; });
  return true;
}
