// Chapters as node maps (journey 98). A chapter can name a run of its steps as leads ({ nodes: { leads: [2, 3, 4],
// need: 2 } }): the cadet follows them in any order, and the step right after the run (the funnel, the chapter's
// turn) opens once `need` of them are done. The rest of the game still reads S.story[d] as "how far along": while the
// leads are open it is the first lead plus how many are done, after an early funnel it jumps past the funnel, so
// saves, unlocks and every "S.story[d] >= n" keep their meaning. S.nodes[d] keeps the order the leads were walked.
// Pure functions, no DOM: game.js, the case file and the recap read the same answers.

const L = (c) => (c && c.nodes && c.nodes.leads) || null;
// the leads done, in the order you did them (a save from before node maps walked them in list order)
export function leadsDone(c, S) { const ls = L(c); if (!ls) return []; const got = S.nodes && S.nodes[c.d]; if (Array.isArray(got)) return got.slice(); const i = (S.story && S.story[c.d]) || 0; return ls.slice(0, Math.max(0, Math.min(ls.length, i - ls[0]))); }
// the leads are open: past the start node, before the funnel's played
export function inLeads(c, S) { const ls = L(c); if (!ls) return false; const i = (S.story && S.story[c.d]) || 0; return i >= ls[0] && i <= ls[ls.length - 1]; } // at the funnel's index every lead is done: the chapter runs on as a list
export const funnelOf = (c) => { const ls = L(c); return ls ? ls[ls.length - 1] + 1 : -1; };
export const needOf = (c) => { const ls = L(c); return ls ? Math.min(ls.length, c.nodes.need || 2) : 0; };
// what you can do next: the leads not done (a lead an earlier choice closed is left out) and the funnel once enough point to it
export function openSteps(c, S, on) { if (!inLeads(c, S)) return null; const done = leadsDone(c, S), ls = L(c), out = ls.filter((k) => done.indexOf(k) < 0 && (!on || on(c.steps[k]))); if (done.length >= needOf(c)) out.push(funnelOf(c)); return out; }
// a step finished: the new S.story value, and the lead list to keep (funnel early: past it; the last lead: the funnel)
export function after(c, S, k) { const ls = L(c), done = leadsDone(c, S), f = funnelOf(c); if (ls.indexOf(k) >= 0) { if (done.indexOf(k) < 0) done.push(k); return { story: ls[0] + done.length, nodes: done }; } if (k === f) return { story: f + 1, nodes: done }; return null; }
// the steps played so far, in the order played (the case file, the recap, the cast list)
export function played(c, S) { const i = (S.story && S.story[c.d]) || 0, ls = L(c), out = []; if (!ls) { for (let k = 0; k < Math.min(i, c.steps.length); k++) out.push(k); return out; }
  const a = ls[0], f = funnelOf(c); for (let k = 0; k < Math.min(i, a); k++) out.push(k); if (i <= a) return out; leadsDone(c, S).forEach((k) => out.push(k)); const from = inLeads(c, S) ? c.steps.length : f; for (let k = from; k < Math.min(i, c.steps.length); k++) out.push(k); return out; }
export const isDone = (c, S, k) => played(c, S).indexOf(k) >= 0;
// the node map, drawn in SVG from code: the start, the leads (gold when done, ringed when open, the one you follow
// brighter), and the funnel (dim and counting until enough leads point to it). Same navy and gold as every panel.
export function mapSVG(c, S, pick, opts) { const ls = L(c); if (!ls) return ''; const o = opts || {}, w = o.w || 260, h = o.h || 116, done = leadsDone(c, S), f = funnelOf(c), need = needOf(c), i = (S.story && S.story[c.d]) || 0, fDone = i > f, fOpen = !fDone && done.length >= need, esc = o.esc || ((x) => x);
  const n = ls.length, x0 = 18, x1 = w / 2, x2 = w - 18, ys = ls.map((_, k) => Math.round(24 + (h - 34) * (n === 1 ? .5 : k / (n - 1))));
  const lab = (k) => esc(String((c.steps[k] && (c.steps[k].node || c.steps[k].at)) || '').replace(/^The /, '').slice(0, 18));
  let s = '<svg class="nodeMap" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(c.title) + ': ' + done.length + ' of ' + n + ' leads">';
  ls.forEach((k, j) => { const ok = done.indexOf(k) >= 0; s += '<path d="M' + x0 + ' ' + h / 2 + 'C' + (x0 + 40) + ' ' + h / 2 + ' ' + (x1 - 50) + ' ' + ys[j] + ' ' + (x1 - 9) + ' ' + ys[j] + '" stroke="' + (ok ? '#f5b800' : '#2b3f6b') + '" stroke-width="2" fill="none"/><path d="M' + (x1 + 9) + ' ' + ys[j] + 'C' + (x1 + 50) + ' ' + ys[j] + ' ' + (x2 - 40) + ' ' + h / 2 + ' ' + (x2 - 9) + ' ' + h / 2 + '" stroke="' + (ok ? '#f5b800' : '#2b3f6b') + '" stroke-width="2" stroke-dasharray="' + (ok ? '0' : '3 3') + '" fill="none"/>'; });
  s += '<circle cx="' + x0 + '" cy="' + h / 2 + '" r="7" fill="#f5b800" stroke="rgba(12,16,28,.5)"/>';
  ls.forEach((k, j) => { const ok = done.indexOf(k) >= 0, on = !ok && k === pick, y = ys[j]; s += '<g class="nmLead' + (ok ? ' ok' : on ? ' on' : '') + '" data-nl="' + k + '"><circle cx="' + x1 + '" cy="' + y + '" r="' + (on ? 9 : 8) + '" fill="' + (ok ? '#f5b800' : '#13244a') + '" stroke="' + (ok || on ? '#f5b800' : '#5b6b8f') + '" stroke-width="' + (on ? 3 : 2) + '"/>' + (ok ? '<path d="M' + (x1 - 4) + ' ' + y + 'l3 3 5-6" stroke="#0b1630" stroke-width="2" fill="none"/>' : '') + '<text x="' + x1 + '" y="' + (y - 12) + '" font-size="11" text-anchor="middle" paint-order="stroke" stroke="#0b1630" stroke-width="4" stroke-linejoin="round" fill="' + (ok ? '#f5b800' : on ? '#eef2fa' : '#a5b0c7') + '">' + lab(k) + '</text></g>'; });
  const lf = lab(f), labF = lf.length > 11 ? lf.split(' ')[0] : lf; // the turn's label sits on the bottom lead's row: kept short so they never overlap
  s += '<g class="nmFun' + (fOpen ? ' open' : fDone ? ' ok' : '') + '" data-nl="' + f + '"><rect x="' + (x2 - 9) + '" y="' + (h / 2 - 9) + '" width="18" height="18" rx="3" transform="rotate(45 ' + x2 + ' ' + h / 2 + ')" fill="' + (fDone ? '#f5b800' : fOpen ? '#13244a' : '#0b1630') + '" stroke="' + (fOpen || fDone ? '#f5b800' : '#2b3f6b') + '" stroke-width="2"/>' + (fDone ? '' : '<text x="' + x2 + '" y="' + (h / 2 + 4) + '" font-size="10" text-anchor="middle" fill="' + (fOpen ? '#f5b800' : '#5b6b8f') + '">' + Math.min(done.length, need) + '/' + need + '</text>') + '<text x="' + x2 + '" y="' + (h / 2 + 24) + '" font-size="10" text-anchor="end" paint-order="stroke" stroke="#0b1630" stroke-width="4" fill="' + (fOpen || fDone ? '#f5b800' : '#5b6b8f') + '">' + labF + '</text></g>';
  return s + '</svg>'; }
