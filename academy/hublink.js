// The study hub link (LINK_CONTRACT.md in the hub's source): the Firearms hub and Patrol City share one origin, so they
// share localStorage. The game writes what you answered (famastery:pc:inbox) and how your career stands
// (famastery:pc:summary); it reads what you memorized in the hub (famastery:l12:f), the lessons you finished there
// (famastery:l13:check, :done, :active) and your exam date (famastery:examDate). Either side works when the other was
// never opened: every read falls back to "nothing known" and nothing here throws.
// Loop: your career grows. Reads the hub's memorize record and lesson checks; feeds the fact picker (learn.js: the city
// drills what you haven't memorized), roll call (Castillo knows your module), the exam countdown, district openings
// (a lesson finished in the hub opens its district) and the debrief (a rough call offers the lesson page).
// Cost: each hub key is parsed at most once every 20 seconds; inbox writes are batched to one write a second.
const P = 'famastery:';
const read = (k, d) => { try { const v = localStorage.getItem(P + k); if (v == null) return d; const o = JSON.parse(v); return o == null ? d : o; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const CACHE = new Map(), TTL = 20000;
function cached(k, d, check) { const c = CACHE.get(k), now = Date.now(); if (c && now - c.t < TTL) return c.v; let v = read(k, d); if (check && !check(v)) v = d; CACHE.set(k, { t: now, v }); return v; }
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
export const forget = () => CACHE.clear(); // tests and a storage event from the hub's tab

// ---- what the game writes ----
let PEND = [], FLUSH_T = 0, LAST = new Map();
// one entry per first answer to a chapter question. src: call | court | recall | season | quiz
export function answered(hi, fid, ok, src) {
  if (!(hi >= 0) && !fid) return; const key = (hi >= 0 ? hi : '') + '|' + (fid || ''), now = Date.now();
  if (now - (LAST.get(key) || 0) < 60000) return; LAST.set(key, now); if (LAST.size > 300) LAST = new Map([...LAST].slice(-150)); // the same question twice in a minute is a retry, not a new answer
  PEND.push({ hi: hi >= 0 ? hi : -1, fid: fid || '', ok: !!ok, t: now, src: src || 'call' });
  if (!FLUSH_T) FLUSH_T = setTimeout(flush, 1000);
}
export function flush() { FLUSH_T = 0; if (!PEND.length) return; const box = read('pc:inbox', null), a = isObj(box) && Array.isArray(box.a) ? box.a : [];
  let t = a.length ? a[a.length - 1].t || 0 : 0; PEND.forEach((e) => { if (e.t <= t) e.t = t + 1; t = e.t; a.push(e); }); PEND = []; // t only grows: the hub ingests t > seen
  write('pc:inbox', { v: 1, a: a.slice(-400) }); }
try { addEventListener('pagehide', flush); } catch (e) {}
export function summary(o) { write('pc:summary', { v: 1, calls: o.calls | 0, facts: o.facts | 0, rank: String(o.rank || ''), day: new Date().toISOString().slice(0, 10), lastCall: String(o.lastCall || '') }); }

// ---- what the game reads ----
// the hub's memorize record by hub fact id: 0 = missed there and not yet memorized, 1 = not memorized, 2 = memorized (c >= 3)
export function memo(hid) { const R = cached('l12:f', {}, isObj), r = hid && R[hid]; if (!isObj(r)) return 1; const c = +r.c || 0; return c >= 3 ? 2 : (+r.w || 0) > 0 ? 0 : 1; }
export const hubUsed = () => Object.keys(cached('l12:f', {}, isObj)).length > 0 || Object.keys(cached('l13:check', {}, isObj)).length > 0;
// lessons whose lesson check you passed in the hub
export function passed() { const c = cached('l13:check', {}, isObj), out = []; for (const k in c) if (isObj(c[k]) && c[k].pass === true && +k >= 0) out.push(+k); return out.sort((a, b) => a - b); }
// the module you are on in the hub: the one you opened in the last six hours, else the first one started and not passed
export function current() { const a = cached('l13:active', null, isObj); if (a && +a.li >= 0 && Date.now() - (+a.at || 0) < 6 * 36e5) return +a.li;
  const d = cached('l13:done', {}, isObj), ok = new Set(passed()), ks = Object.keys(d).map(Number).filter((k) => k >= 0 && !ok.has(k)).sort((x, y) => x - y); return ks.length ? ks[0] : null; }
// the exam date the hub keeps, "YYYY-MM-DD", or ''
export function examDate() { const d = cached('examDate', '', (v) => typeof v === 'string'); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : ''; }
// ?lesson=<li> from the hub's "Take calls on this lesson"
export function linkLesson(n) { const m = /[?&]lesson=(\d+)/.exec(typeof location !== 'undefined' ? location.search : ''); const li = m ? +m[1] : -1; return li >= 0 && li < (n || 99) ? li : null; }
// the hub's lesson page (game to hub)
export const studyUrl = (li) => '../hub/firearms/#lesson=' + li;
