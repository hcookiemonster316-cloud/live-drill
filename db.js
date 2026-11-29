// Small database layer: Firebase (anonymous sign-in + Realtime Database), or an in-browser mock for testing (?mock=1).
// Every caller uses: init, get, set, update, remove, on, TS (server timestamp marker), now().
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

export async function connect(cfg, useMock) {
  if (/[?&]mock=net\b/.test(location.search)) return netMock(); // load tests: one shared database for many browsers (tools/mockserver.js)
  return useMock ? mock() : firebase(cfg);
}

// A shared stand-in for Firebase when the page is opened with ?mock=net, served by tools/mockserver.js. Same API as the
// mock below, but the tree lives on the server and every browser (and every load-test bot) sees the same one, with
// live updates over Server-Sent Events. Only for load tests on a local machine.
function netMock() {
  let uid = sessionStorage.getItem('liveNetUid'); if (!uid) { uid = 'n' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('liveNetUid', uid); }
  const TS = { '.sv': 'timestamp' }, enc = encodeURIComponent;
  const w = (op, p, v) => fetch('/__db/w', { method: 'POST', body: JSON.stringify({ op, p, v }) }).then(() => {});
  const listen = (p, cb) => { const es = new EventSource('/__db/on?p=' + enc(p)); es.onmessage = (e) => { let v = null; try { v = JSON.parse(e.data); } catch (x) {} cb(v); }; return () => es.close(); };
  const leave = new Map(); addEventListener('pagehide', () => leave.forEach((v, p) => { try { navigator.sendBeacon('/__db/w', JSON.stringify({ op: 'set', p, v })); } catch (e) {} }));
  return {
    uid, TS, now: () => Date.now(),
    get: async (p) => (await fetch('/__db/get?p=' + enc(p))).json(),
    set: (p, v) => w('set', p, v), update: (p, v) => w('update', p, v), remove: (p) => w('remove', p),
    on: (p, cb) => listen(p, cb),
    onLeave: (p, v) => { leave.set(p, v); },
    onLast: (p, n, cb) => listen(p, (v) => { if (!v) return cb(null); const o = {}; Object.keys(v).sort().slice(-n).forEach((k) => { o[k] = v[k]; }); cb(o); }),
    onKids: (p, h) => { let prev = {}; return listen(p, (v) => { v = v || {}; Object.keys(v).forEach((k) => { if (JSON.stringify(v[k]) !== JSON.stringify(prev[k])) h.put(k, v[k]); }); Object.keys(prev).forEach((k) => { if (!(k in v)) h.del(k); }); prev = v; }); },
    last: async (p, n) => { const v = (await (await fetch('/__db/get?p=' + enc(p))).json()) || {}; return Object.keys(v).sort().slice(-n).reverse().map((k) => Object.assign({ k }, v[k])); },
    top: async (p, n, low) => { const v = (await (await fetch('/__db/get?p=' + enc(p))).json()) || {}; return Object.entries(v).map(([k, x]) => Object.assign({ k }, x)).sort((a, b) => (low ? a.s - b.s : b.s - a.s)).slice(0, n); }
  };
}

async function firebase(cfg) {
  const [{ initializeApp }, A, D] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-database.js')
  ]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  const db = D.getDatabase(app);
  const user = await new Promise((res, rej) => {
    const stop = A.onAuthStateChanged(auth, (u) => { if (u) { stop(); res(u); } });
    A.signInAnonymously(auth).catch(rej);
  });
  let offset = 0;
  D.onValue(D.ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  return {
    uid: user.uid,
    TS: D.serverTimestamp(),
    now: () => Date.now() + offset,
    get: async (p) => (await D.get(D.ref(db, p))).val(),
    set: (p, v) => D.set(D.ref(db, p), v),
    update: (p, v) => D.update(D.ref(db, p), v),
    remove: (p) => D.remove(D.ref(db, p)),
    on: (p, cb) => D.onValue(D.ref(db, p), (s) => cb(s.val()), (e) => console.warn('listen failed', p, e && e.message)),
    onLeave: (p, v) => D.onDisconnect(D.ref(db, p)).set(v),
    // only the newest n children (chat): the download stays small however busy the channel gets
    onLast: (p, n, cb) => D.onValue(D.query(D.ref(db, p), D.orderByKey(), D.limitToLast(n)), (s) => cb(s.val()), (e) => console.warn('listen failed', p, e && e.message)),
    // child events (presence): each player's update arrives on its own instead of re-sending the whole list
    onKids: (p, h) => { const r = D.ref(db, p), err = (e) => console.warn('listen failed', p, e && e.message); const st = [D.onChildAdded(r, (s) => h.put(s.key, s.val()), err), D.onChildChanged(r, (s) => h.put(s.key, s.val()), err), D.onChildRemoved(r, (s) => h.del(s.key), err)]; return () => st.forEach((f) => f()); },
    last: async (p, n) => { const out = []; (await D.get(D.query(D.ref(db, p), D.orderByKey(), D.limitToLast(n)))).forEach((c) => { out.push(Object.assign({ k: c.key }, c.val())); }); return out.reverse(); },
    top: async (p, n, low) => {
      const q = D.query(D.ref(db, p), D.orderByChild('s'), low ? D.limitToFirst(n) : D.limitToLast(n));
      const out = []; (await D.get(q)).forEach((c) => { out.push(Object.assign({ k: c.key }, c.val())); });
      return low ? out : out.reverse();
    }
  };
}

// The mock keeps one tree in localStorage and tells other tabs of the same browser about changes.
function mock() {
  const KEY = 'liveMockDB';
  const ch = new BroadcastChannel('liveMock');
  let uid = sessionStorage.getItem('liveMockUid');
  if (!uid) { uid = 'u' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('liveMockUid', uid); }
  const TS = { '.sv': 'timestamp' };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const parts = (p) => p.split('/').filter(Boolean);
  const at = (tree, p) => parts(p).reduce((n, k) => (n == null ? null : n[k] == null ? null : n[k]), tree);
  const fill = (v) => (Array.isArray(v) ? v.map(fill) : v && typeof v === 'object' ? (v['.sv'] ? Date.now() : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]))) : v);
  const put = (tree, p, v) => {
    const ks = parts(p); let n = tree;
    for (let i = 0; i < ks.length - 1; i++) { if (n[ks[i]] == null || typeof n[ks[i]] !== 'object') n[ks[i]] = {}; n = n[ks[i]]; }
    if (v == null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = fill(v);
  };
  const subs = new Set();
  const fire = () => { const t = read(); subs.forEach((s) => { const v = at(t, s.p), j = JSON.stringify(v); if (j !== s.last) { s.last = j; s.cb(v == null ? null : JSON.parse(j)); } }); };
  const write = (fn) => { const t = read(); fn(t); localStorage.setItem(KEY, JSON.stringify(t)); ch.postMessage(1); setTimeout(fire, 0); return Promise.resolve(); };
  ch.onmessage = () => setTimeout(fire, 30);
  return {
    uid, TS, now: () => Date.now(),
    get: async (p) => at(read(), p),
    set: (p, v) => write((t) => put(t, p, v)),
    update: (p, v) => write((t) => Object.entries(v).forEach(([k, x]) => put(t, p + '/' + k, x))),
    remove: (p) => write((t) => put(t, p, null)),
    on: (p, cb) => { const s = { p, cb, last: undefined }; subs.add(s); setTimeout(fire, 0); return () => subs.delete(s); },
    onLeave: () => {},
    onLast: (p, n, cb) => { const s = { p, cb: (v) => { if (!v) return cb(null); const ks = Object.keys(v).sort().slice(-n), o = {}; ks.forEach((k) => { o[k] = v[k]; }); cb(o); }, last: undefined }; subs.add(s); setTimeout(fire, 0); return () => subs.delete(s); },
    onKids: (p, h) => { let prev = {}; const s = { p, cb: (v) => { v = v || {}; Object.keys(v).forEach((k) => { if (JSON.stringify(v[k]) !== JSON.stringify(prev[k])) h.put(k, v[k]); }); Object.keys(prev).forEach((k) => { if (!(k in v)) h.del(k); }); prev = v; }, last: undefined }; subs.add(s); setTimeout(fire, 0); return () => subs.delete(s); },
    last: async (p, n) => { const v = at(read(), p) || {}; return Object.keys(v).sort().slice(-n).reverse().map((k) => Object.assign({ k }, v[k])); },
    top: async (p, n, low) => { const v = at(read(), p) || {}; return Object.entries(v).map(([k, x]) => Object.assign({ k }, x)).sort((a, b) => (low ? a.s - b.s : b.s - a.s)).slice(0, n); }
  };
}
