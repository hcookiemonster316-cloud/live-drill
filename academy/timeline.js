// The city's timeline (journey rec 3): Port Meridian's history as a strip at the top of the Field Journal's Lore tab,
// from the founding in 1887 to the class of 26-10. Every lore entry you've found that names a year drops a pin on it;
// the decades nobody has told you about yet stay dark, so the gaps are part of the picture. Tap a pin to open the entry
// it came from, with where you found it (a chapter, a case, a place, a friend). Truths you've heard at roll call that
// name a year (truths.js) pin there too.
// Loop: the city remembers. Reads the lore you've found (S.lore, story.js LORE, which every lore source shares) and the
// truths; feeds the journal. Lazy: truths.js loads it. Drawn only when the Lore tab opens (one MutationObserver on the
// modal that does nothing unless the tab is up and has no strip yet).
import { LORE } from './story.js';

const YEAR = /\b(18[89]\d|19\d\d|20[012]\d)\b/g, FROM = 1880, TO = 2030;
const SRC = (w) => (w === 'start' ? 'found on your first shift' : /^d\d$/.test(w) ? 'found working the district' : /^ch/.test(w) ? 'found in the main story' : /^visit:/.test(w) ? 'found at ' + w.slice(6) : /^side:/.test(w) ? 'found on a case' : /^friend:/.test(w) ? 'found in a friend\'s story' : /^note:/.test(w) ? 'found on a note or a sign' : 'found around the city'); /* when you found the page, never the year it tells */
// the pins: one per year, each with the entries that name it (an entry naming three years pins three times)
export function pins(S, extra) { const got = LORE.filter((e) => (S.lore || {})[e.id]), by = new Map();
  const put = (y, p) => { if (y < FROM || y >= TO) return; const a = by.get(y) || []; if (!a.some((x) => x.id === p.id)) a.push(p); by.set(y, a); };
  got.forEach((e) => { const ys = new Set([...String(e.title + ' ' + e.text).matchAll(YEAR)].map((m) => +m[1])); ys.forEach((y) => put(y, { id: e.id, t: e.title, src: SRC(e.when || '') })); });
  (extra || []).forEach((x) => [...String(x.text).matchAll(YEAR)].forEach((m) => put(+m[1], { id: x.id, t: x.title, src: x.src })));
  return [...by.entries()].sort((a, b) => a[0] - b[0]); }
export function stripHtml(S, esc, extra) { const e = esc || ((x) => x), P = pins(S, extra); if (!P.length) return '';
  const dec = []; for (let d = FROM; d < TO; d += 10) dec.push([d, P.some(([y]) => y >= d && y < d + 10)]);
  const lit = dec.filter((x) => x[1]).length;
  return '<div class="tlStrip"><b>THE CITY\'S TIMELINE</b><small>' + P.length + ' years pinned · ' + (dec.length - lit) + ' decades still dark</small><div class="tlBar">' +
    dec.map(([d, on]) => '<span class="tlDec' + (on ? ' on' : '') + '" title="' + d + 's"></span>').join('') +
    (() => { const last = [-99, -99]; let row = 0; return P.map(([y, a]) => { const x = (y - FROM) / (TO - FROM) * 100; let lab = ''; for (let k = 0; k < 2; k++) { const r = (row + k) % 2; if (x - last[r] >= 6) { last[r] = x; row = r + 1; lab = '<i class="' + (r ? 'dn' : '') + '">' + y + '</i>'; break; } } /* a year label only where it has room: above, then below, else just the pin */
      return '<button type="button" class="tlPin" data-y="' + y + '" style="left:' + x.toFixed(2) + '%" aria-label="' + y + ': ' + e(a.map((q) => q.t).join(', ')) + '">' + lab + '</button>'; }).join(''); })() +
    '</div><p class="tlNote" hidden></p></div>'; }

let css = 0;
function styles() { if (css++ || typeof document === 'undefined') return; const st = document.createElement('style');
  st.textContent = '.tlStrip{display:block;margin:6px 0 12px;padding:10px 12px 12px;border:1px solid #2a3350;border-radius:10px;background:#0f1526}.tlStrip b{letter-spacing:.12em;font-size:11px;color:var(--gold,#f5b800)}.tlStrip small{display:block;color:var(--soft,#a5b0c7);font-size:11px;margin:2px 0 8px}' +
    '.tlBar{position:relative;width:100%;height:44px;margin:4px 0 0;display:flex;gap:2px;align-items:flex-end}.tlDec{flex:1;height:8px;background:#1c2438;border-radius:2px}.tlDec.on{background:#3b4a72}' +
    '.tlPin{position:absolute;bottom:6px;transform:translateX(-50%);width:12px;height:12px;min-width:0;padding:0;border-radius:50%;border:2px solid #0f1526;background:var(--gold,#f5b800);cursor:pointer}.tlPin::before{content:"";position:absolute;inset:-9px}.tlPin i{position:absolute;bottom:13px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9px;color:#cbd5e1;white-space:nowrap;pointer-events:none}' +
    '.tlPin i.dn{bottom:-15px}.tlPin:focus-visible{outline:2px solid #fff}.tlNote{margin:16px 0 0;font-size:12px;color:#e2e8f0}';
  document.head.appendChild(st); }

export function installTimeline(H, extra) {
  const S = H.S, esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
  function fill(m) { const on = m.querySelector('.lkTabs [data-j="lore"].on'), sum = m.querySelector('.lkSum'); if (!on || !sum || m.querySelector('.tlStrip')) return;
    const h = stripHtml(S, esc, extra ? extra() : []); if (!h) return; styles(); sum.insertAdjacentHTML('afterend', h); if (H.stat) H.stat('timeline');
    const strip = m.querySelector('.tlStrip'), note = strip.querySelector('.tlNote');
    strip.addEventListener('click', (ev) => { const b = ev.target.closest('.tlPin'); if (!b) return; ev.stopPropagation(); const y = +b.dataset.y, P = pins(S, extra ? extra() : []).find((p) => p[0] === y); if (!P) return;
      note.hidden = false; note.innerHTML = '<b>' + y + '</b> · ' + P[1].map((x) => esc(x.t) + ' <small>(' + esc(x.src) + ')</small>').join(' · ');
      const d = [...m.querySelectorAll('details.jLore')].find((x) => (x.querySelector('summary') || {}).textContent === P[1][0].t); if (d) { d.open = true; const up = d.parentElement && d.parentElement.closest('details'); if (up) up.open = true; /* a page inside a group (the city's words) */ d.scrollIntoView({ block: 'nearest' }); } if (H.buzz) H.buzz('tap'); }); }
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') { const m = document.getElementById('modal'); if (m) new MutationObserver(() => fill(m)).observe(m, { childList: true, subtree: true }); }
  return { pins: (x) => pins(S, x), fill };
}
