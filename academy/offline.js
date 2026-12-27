// Mobile 394: a cadet can open the game in an academy classroom with no signal and still play a full shift. The code is
// already precached by the service worker's manifest; after the first full shift this fetches, one file at a time in
// idle time, what a shift needs beyond the code: the chapter's facts and question bank and the music a shift plays (the
// shift openers, day and night beds, call, scene, debrief and urgent cues, the moods, the district themes). The service
// worker keeps each one as it passes. When every file is in the cache, the pause menu's header says "Ready offline".
// Loop: drive the city and take a call (a shift that works anywhere). Reads the chapter (its facts and bank) and the
// soundtrack list (score.js); feeds the service worker's cache and the pause header. Cheap: loaded at the end of a shift,
// one low-priority fetch at a time with a breath between, skipped on Data Saver and while the tab is hidden.
const SHIFT = /^(title_1|brief_cue|shift_|day_|night_|call_|scene_|debrief_|urgent_|mood_|dist_|inside_)/;
export function installOffline(H) {
  const S = H.S; let busy = false;
  const urls = () => { const out = []; try { for (const f of [H.chapter.facts, H.chapter.bank]) if (f) out.push(new URL(f, location.href).href); } catch (e) {} for (const u of H.soundtrack()) { const id = (/music\/([a-z0-9_]+)\./.exec(u) || [])[1]; if (id && SHIFT.test(id)) out.push(u); } return out; };
  const left = async () => { if (!window.caches) return null; const all = urls(), l = []; for (const u of all) if (!(await caches.match(u, { ignoreSearch: !new URL(u).search }))) l.push(u); return { all: all.length, left: l }; };
  async function warm() { if (busy || !navigator.serviceWorker || !navigator.serviceWorker.controller) return false; const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return false; /* Data Saver or a 2G line: not now */
    busy = true; try { const m = await left(); if (!m) return false;
      for (const u of m.left) { while (document.hidden) await new Promise((ok) => setTimeout(ok, 2000)); try { const r = await fetch(u, { priority: 'low' }); if (!r.ok) return false; await r.arrayBuffer(); } catch (e) { return false; } await new Promise((ok) => setTimeout(ok, 300)); }
      const n = await left(); if (n && !n.left.length) { S.offReady = H.build; H.saveS(); return true; } return false; } finally { busy = false; } }
  const ready = () => !!S.offReady && S.offReady === H.build;
  return { warm, ready, left, urls };
}
