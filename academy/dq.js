// One dramatic question per case (journey rec 100), shown as the case's header in the tracker (game.js asks
// globalThis.__pcDQ, one line) and the journal (journal.js), so the player always knows what is at stake, not only where
// to walk. Loop: take a call or a case -> the question you're answering -> the city remembers the answer. Reads the
// case (its title or id) and dqdata.js; feeds the tracker and the journal. Loaded with the journal in idle time after
// boot; one lookup per row drawn, nothing per frame. A case with no written question shows nothing extra.
import { DQ_MAIN, DQ_SIDE, DQ_CHAIN } from './dqdata.js';
export const chainDQ = (id) => DQ_CHAIN[id] || '';
export function dqOf(q) { if (!q) return ''; return q.dq || (q.steps && q.id && DQ_SIDE[q.id]) || DQ_MAIN[q.title] || ''; }
const esc0 = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function dqHtml(q, cls, esc) { const t = dqOf(q); return t ? '<em class="' + (cls || 'qtQ') + '">' + (esc || esc0)(t) + '</em>' : ''; }
if (typeof document !== 'undefined' && !document.getElementById('dqCss')) { const st = document.createElement('style'); st.id = 'dqCss';
  st.textContent = '.qtQ,.jDQ{display:block;font-style:italic;font-weight:400;opacity:.86;line-height:1.25}.qtQ{font-size:12px;margin:1px 0 2px}.jDQ{font-size:13px;margin:2px 0 3px;color:#fde68a}';
  document.head.appendChild(st); }
globalThis.__pcDQ = (q, esc) => dqHtml(q, 'qtQ', esc);
