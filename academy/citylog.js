// What the whole city did together (recs 117, 119, across players).
//  - The city's history: every cadet's calls this season add up on one page ("This season: 41,000 calls, the
//    barricade at Founders Plaza"). Each cadet writes one small record per season, at the end of a shift.
//  - Lost and found across players: an item you couldn't hand back gets logged as found property, with where its
//    owner was headed. Any cadet in that district who walks by that place meets the owner looking for it and can give
//    it back; the finder gets the credit too. Alone, your classmates log things for you to return.
// Loop: drive the city -> the city remembers. Reads your calls and the vignettes' dropped things; feeds the Field
// Journal and the street. Cheap: one read when the journal opens, one list per district every few minutes.
const ITEM = { keys: ['🔑', 'a set of keys'], wallet: ['👛', 'a wallet'], phone: ['📱', 'a phone'], glove: ['🧤', 'a knitted glove'] };
const OWNERS = ['an older man in a gray cap', 'a woman in a red jacket', 'a teenager with a skateboard', 'a nurse in blue scrubs', 'a man with a bakery bag', 'a woman walking a stroller'];
const CLASS = ['Pike', 'Navarro', 'Mbeki', 'Tremblay'];
export function installCityLog(H) {
  const S = H.S, esc = H.esc;
  // ---------- the season's history ----------
  function season() { const k = H.termKey(); if (S.histK !== k) { S.histK = k; S.histC = 0; S.histEv = []; } }
  function count(c) { season(); S.histC = (S.histC || 0) + 1; if (c && c.prio === 1 && c.title) { S.histEv = (S.histEv || []).concat([c.title + (c.where ? ' at ' + c.where : '')]).slice(-3); } }
  function push() { season(); const n = H.net(), me = H.uid(); if (!n || !me || !S.histC) return; try { n.gset('mmo/hs/' + S.histK + '/' + me, { c: Math.min(100000, S.histC), n: (S.cs || 'Cadet').slice(0, 20), e: (S.histEv || []).slice(-1).join('').slice(0, 80), t: n.TS }); } catch (e) {} }
  async function fill(el) { if (!el) return; season(); let rows = [], live = false; const n = H.net();
    if (n) { try { const v = await n.gget('mmo/hs/' + S.histK); rows = Object.values(v || {}).filter((r) => r && r.c > 0); live = rows.length > 0; } catch (e) {} }
    if (!live) { const mine = S.histC || 0; rows = [{ c: mine, n: S.cs, e: (S.histEv || []).slice(-1)[0] }].concat(CLASS.map((nm, i) => ({ c: Math.round(mine * (.6 + i * .15)) + 3 * i, n: nm, e: '' }))); } // alone: your class's season next to yours
    const tot = rows.reduce((a, r) => a + (r.c || 0), 0), ev = [...new Set(rows.map((r) => r.e).filter(Boolean))].slice(0, 3), top = rows.slice().sort((a, b) => b.c - a.c)[0];
    el.innerHTML = '<b>Port Meridian, this season</b><p class="chBig">' + tot.toLocaleString() + ' calls answered by ' + rows.length + (rows.length === 1 ? ' cadet' : ' cadets') + (live ? '' : ' in your class') + '.</p>' + (ev.length ? '<p>Remembered: ' + ev.map((x) => esc(x)).join('; ') + '.</p>' : '') + (top && top.c ? '<p class="chTop">Most calls: ' + esc(top.n || 'a cadet') + ', ' + top.c + '.</p>' : ''); }
  // ---------- lost and found across players ----------
  let list = {}, lt = 0, owner = null, rT = -1e9;
  const lfPath = () => 'mmo/lf/' + H.did();
  function log(k, nearLot) { const it = ITEM[k]; if (!it || !nearLot) return; const id = (H.uid() || 'me') .slice(0, 8) + Date.now().toString(36), o = OWNERS[Math.floor(Math.random() * OWNERS.length)], rec = { k, o, w: nearLot.slice(0, 40), c: (S.cs || 'Cadet').slice(0, 20) };
    S.lfMine = S.lfMine || {}; S.lfMine[id] = Object.assign({ d: H.did() }, rec); H.saveS(); list[id] = rec; const n = H.net(); if (n) { try { n.gset(lfPath() + '/' + id, Object.assign({ t: n.TS }, rec)); } catch (e) {} }
    H.toast(it[0] + ' You log ' + it[1] + ' as found property. The owner was headed toward ' + nearLot + '.'); H.stat('lfLogged'); }
  async function refresh() { const n = H.net(); let v = null; if (n) { try { v = await n.gget(lfPath()); } catch (e) {} } list = {}; Object.entries(v || {}).forEach(([id, r]) => { if (r && !r.r && ITEM[r.k]) list[id] = r; });
    Object.entries(S.lfMine || {}).forEach(([id, r]) => { if (r.d === H.did() && !r.r && !list[id]) list[id] = r; });
    if (!Object.keys(list).length) { const lots = H.lots(); if (lots.length) { const wk = H.termKey() + H.did(), seed = [...wk].reduce((a, ch) => a + ch.charCodeAt(0), 0), keys = Object.keys(ITEM); if (!(S.lfClass || {})[wk]) list['class' + wk] = { k: keys[seed % keys.length], o: OWNERS[seed % OWNERS.length], w: lots[seed % lots.length].name, c: CLASS[seed % CLASS.length], cls: wk }; } } } // alone: a classmate logged something
  function tick(dt) { if ((lt -= dt) > 0) return; lt = 2; if (H.inside() || H.P.inCar || !H.free()) return; if (performance.now() - rT > 180000) { rT = performance.now(); refresh(); return; }
    if (owner) { const p = owner.p; if (!p || !H.peds().includes(p)) { owner = null; return; } if (Math.hypot(p.x - H.P.x, p.y - H.P.y) < 1.7) give(); return; }
    for (const [id, r] of Object.entries(list)) { const lot = H.lots().find((l) => l.name === r.w); if (!lot || !lot.door || Math.hypot(lot.door[0] - H.P.x, lot.door[1] - H.P.y) > 6) continue;
      const p = H.spawnNear(lot.door[0] + .5, lot.door[1] + 1.2); if (!p) return; p.wait = 30; p.moving = false; owner = { id, r, p }; H.say(p, 'Excuse me, officer. Did anybody turn in ' + ITEM[r.k][1] + '?', 4.5); H.sig('lead'); return; } }
  function give() { const { id, r, p } = owner; owner = null; delete list[id]; const it = ITEM[r.k], mine = (S.lfMine || {})[id];
    H.say(p, 'That\'s it! That\'s mine. Where did you... thank you. Thank whoever found it, too.', 4.5); H.award(30, 'returned found property'); H.stat('returned'); H.stat('lfReturned'); H.sig('reg');
    H.toast(it[0] + ' You hand back ' + it[1] + (mine ? ' you logged yourself.' : ' that ' + r.c + ' logged as found.'));
    if (r.cls) { S.lfClass = S.lfClass || {}; S.lfClass[r.cls] = 1; } if (mine) mine.r = 1; H.saveS();
    const n = H.net(); if (n && !r.cls && !mine) { try { n.gupd(lfPath() + '/' + id, { r: (S.cs || 'Cadet').slice(0, 20) }); } catch (e) {} } }
  // PLANSYS 73: the city log reaches the street. Once a shift the season's totals are read (one net read, or your class
  // when you're alone), and a regular may bring them up: the whole city's calls and the biggest night everyone remembers
  let SEEN = null; async function streetCache() { season(); let rows = []; const n = H.net(); if (n) { try { const v = await n.gget('mmo/hs/' + S.histK); rows = Object.values(v || {}).filter((r) => r && r.c > 0); } catch (e) {} }
    if (!rows.length) { const mine = S.histC || 0; rows = [{ c: mine, e: (S.histEv || []).slice(-1)[0] }].concat(CLASS.map((nm, i) => ({ c: Math.round(mine * (.6 + i * .15)) + 3 * i, e: '' }))); }
    SEEN = { tot: rows.reduce((a, r) => a + (r.c || 0), 0), n: rows.length, ev: rows.map((r) => r.e).filter(Boolean)[0] || null }; return SEEN; }
  function streetLine() { const c = SEEN; if (!c || c.tot < 20) return null; const t = c.tot >= 1000 ? Math.round(c.tot / 100) / 10 + ' thousand' : String(c.tot);
    return c.ev && Math.random() < .5 ? 'Everybody\'s still talking about the ' + c.ev.replace(/^./, (x) => x.toLowerCase()) + '. You cadets were all over it.' : 'Paper says you cadets have answered ' + t + ' calls this season. Feels like it, too. In a good way.'; }
  return { streetCache, streetLine, count, push, fill, log, tick, refresh, get owner() { return owner; }, get list() { return list; } };
}
