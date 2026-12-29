import { agrees } from './personsheet.js';
// One conversation state for every dialogue in the game (owner's call, 2026-12-20: "Any and all interactions with
// dialogue should track what's happening; it shouldn't just be a bunch of random lines thrown together. It can be
// randomly generated but it should still tell a story that makes sense.")
// A conversation opens a state: who is there and what each one wants, fears, hides and lies about; what is true about
// the situation; what the cadet knows so far; the mood; the place and the hour. Every line shown goes through it
// (game.js dialogue: begin, see, chose), so it knows what has been said and what was just chosen. Generated lines are
// picked with pick(): only lines that fit the state and follow the line before are candidates, and randomness chooses
// among those, never between a line that fits and one that doesn't.
// A line can carry ks meta (its third element, { ks: {...} }):
//   needs: keys the cadet must already know (a line that names something nobody told you is a leak)
//   learn: keys the cadet learns when the line is shown
//   is:    truths about the moment that must hold ('day', 'night', 'rain', 'dry', 'morning', 'evening', 'late', ...)
//   topic: what the line is about; a new topic without bridge: 1 right after another topic is a jump
//   reply: the key of the choice this line answers (a reply that doesn't follow its prompt is caught)
// Violations go to globalThis.__tsLog for the tests (tests/tdialog.js); nothing is shown to the player.
// Loop: every interaction in the loop. Reads the clock, the weather and the place (host); feeds every dialogue system
// (calls first: callplay.js) and the dialogue test. Cheap: a Set per conversation, a few string compares per line.
export function installTalkState(H) {
  const LOG = (globalThis.__tsLog = globalThis.__tsLog || []), MAXR = 6, RECENT = H.S ? (H.S.tsr = H.S.tsr && typeof H.S.tsr === 'object' ? H.S.tsr : {}) : {}; /* kept in the save, so a line rests across sessions too */
  { const ks0 = Object.keys(RECENT); if (ks0.length > 400) ks0.slice(0, ks0.length - 300).forEach((k) => delete RECENT[k]); }
  let cur = null, seq = 0;
  // noticed before talking (lookclose.js, owner 2026-12-20): what the cadet saw in Look closely waits here, and the
  // next conversation opens knowing it ('seen:<key>'), so its lines and choices can use it
  const SEEN = []; const notice = (k, info) => { SEEN.push(Object.assign({ k, t: Date.now() }, info || {})); if (SEEN.length > 16) SEEN.shift(); };
  const noticed = () => SEEN.filter((n) => Date.now() - n.t < 180000);
  const flag = (k, t, extra) => { LOG.push(Object.assign({ k, t: String(t || '').slice(0, 140), conv: cur ? cur.kind : '', at: cur ? cur.id : 0 }, extra || {})); if (LOG.length > 400) LOG.splice(0, 100); };
  const norm = (t) => String(t || '').replace(/<[^>]+>/g, '').replace(/^\(over the radio\)\s*/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
  // what is true about the moment, worked out once when a conversation opens
  function moment() { const h = H.hour ? H.hour() : 12, wx = (H.wx && H.wx()) || {}, out = new Set();
    out.add(h >= 6 && h < 19.5 ? 'day' : 'night'); out.add(h >= 4.5 && h < 11 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'late');
    if (h >= 22 || h < 4.5) out.add('late'); out.add(wx.rain || wx.storm ? 'rain' : 'dry'); if (wx.storm) out.add('storm'); if (wx.cold) out.add('cold'); if (wx.fog) out.add('fog');
    if (H.shift) out.add('shift:' + H.shift()); if (H.did) out.add('d' + H.did()); return out; }
  // open a conversation: meta = { kind, place, cast: { id: { name, want, fear, hides, lie } }, truth: [...], known: [...], mood }
  // the next conversation's people, set by whoever opens it without its own state (npcTalk: the person's sheet)
  let pend = null; const next = (m) => { pend = m ? Object.assign({ t: Date.now() }, m) : null; };
  function begin(meta, lines) {
    if (meta && cur && meta === cur.meta) return cur; seq++;
    if (pend && meta && !meta.cast && Date.now() - pend.t < 4000) { meta = Object.assign({}, meta, { kind: pend.kind || meta.kind, cast: pend.cast }); } pend = null;
    const m = meta || {}; cur = { id: seq, meta: m, kind: m.kind || 'talk', place: m.place || '', cast: m.cast || {}, mood: m.mood || 'calm', truth: moment(), known: new Set(m.known || []), said: new Map(), saidN: new Set(), topic: null, lastChoice: null, lastKind: null, n: 0, who: [], t0: Date.now() }; /* who: the speakers in order (the album's photo of the call draws them, watchlog.js) */
    (m.truth || []).forEach((t) => cur.truth.add(t)); if (m.state) m.state.ts = cur; noticed().forEach((n) => { cur.known.add('seen:' + n.k); if (n.tell) cur.known.add('tell:' + n.tell); }); /* what you saw before contact: 'seen:<key>', and a call scene's own tell as 'tell:<truth id>' (callplay.js), so its lines and choices can need it */
    void lines; return cur;
  }
  const is = (t) => !!cur && (t.charAt(0) === '!' ? !cur.truth.has(t.slice(1)) : cur.truth.has(t));
  const knows = (k) => !!cur && cur.known.has(k);
  const learn = (k) => { if (cur && k) [].concat(k).forEach((x) => cur.known.add(x)); };
  const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
  // every line on its way to the screen
  function see(ln) {
    if (!cur || !ln || typeof ln[0] !== 'string') return; const kind = ln[0];
    if (kind === 'choice') { cur.lastKind = 'choice'; return; }
    if (kind === 'q' || kind === 'fx' || kind === 'wait' || kind === 'look' || kind === 'gate' || kind === 'interrupt') { if (kind === 'q') cur.lastKind = 'q'; return; }
    const t = typeof ln[1] === 'string' ? ln[1] : '', ks = ln[2] && typeof ln[2] === 'object' ? ln[2].ks : null; cur.n++; if (kind.charAt(0) !== '@' && kind.indexOf('v_') !== 0 && kind !== 'dispatch' && cur.who.length < 6 && cur.who.indexOf(kind) < 0) cur.who.push(kind);
    const spoken = kind === '@you' && cur.lastKind === 'choice' && !(ln[2] && ln[2].think); /* the cadet saying the button's words is the choice itself: the answer to it still follows the choice */
    if (t && t.length > 18) { const k = kind + '|' + norm(t), c0 = cur.said.get(k) || 0; if (c0) flag('repeat', t, { who: kind }); cur.said.set(k, c0 + 1); cur.saidN.add(norm(t)); }
    if (ks) {
      for (const k of arr(ks.needs)) if (!cur.known.has(k)) flag('leak', t, { need: k });
      for (const k of arr(ks.is)) if (!is(k)) flag('contra', t, { is: k });
      if (ks.reply != null && cur.lastChoice !== ks.reply) flag('reply', t, { want: ks.reply, got: cur.lastChoice });
      if (ks.topic) { if (cur.topic && ks.topic !== cur.topic && !ks.bridge && cur.lastKind !== 'choice' && cur.lastKind !== 'q') flag('jump', t, { from: cur.topic, to: ks.topic }); cur.topic = ks.topic; }
      learn(ks.learn);
    }
    cur.lastKind = spoken ? 'choice' : 'line';
  }
  function chose(o) { if (!cur || !o) return; cur.lastChoice = o.ks != null ? o.ks : o.key != null ? o.key : null; cur.lastKind = 'choice'; if (o.learn) learn(o.learn); if (o.topic) cur.topic = o.topic; }
  // pick a line for this moment from a pool: entries are strings or { t, is, needs, not, mood, w }. Only entries that
  // fit the state and haven't been said in this conversation are candidates; the ones heard most recently (across
  // conversations, per pool key) wait their turn. Returns the text (or the entry when keep is set).
  function fits(e, ctx) { if (typeof e === 'string') return true; const st = ctx || {};
    if (e.is && !arr(e.is).every(is)) return false; if (e.needs && !arr(e.needs).every(knows)) return false; if (e.not && arr(e.not).some(knows)) return false;
    if (e.mood && !new RegExp(e.mood).test(st.mood || (cur && cur.mood) || '')) return false; if (e.when && !e.when(st, cur)) return false; return true; }
  function pick(key, pool, ctx, keep) {
    const P0 = (pool || []).filter((e) => e != null && fits(e, ctx)); if (!P0.length) return null; const P1 = P0.filter((e) => !unfit(typeof e === 'string' ? e : e.t)), P = P1.length ? P1 : P0;
    const txt = (e) => (typeof e === 'string' ? e : e.t), saidHere = (e) => !!cur && !!cur.saidN && cur.saidN.has(norm(txt(e))); /* a Set lookup, not a scan of every line said (the old scan spread the map for every candidate) */
    const R = (RECENT[key] = RECENT[key] || []), fresh = P.filter((e) => !saidHere(e) && R.indexOf(txt(e)) < 0), from = fresh.length ? fresh : P.filter((e) => !saidHere(e)).length ? P.filter((e) => !saidHere(e)) : P;
    const e = from[Math.floor(Math.random() * from.length)]; R.push(txt(e)); while (R.length > Math.min(MAXR, Math.max(1, P.length - 1))) R.shift();
    return keep ? e : txt(e);
  }
  const ks = (o) => ({ ks: o });
  // a line that names the moment has to be true of it: a greeting says the right time of day, a line about the rain
  // only comes in the rain, a line about the heat never on a cold night (used by every generic picker: freshLine,
  // variety's pick, talkfit). Conservative on purpose: only greetings and weather talk, never a story about earlier.
  const NOW = [[/^(good )?morning\b/i, (h) => h >= 4.5 && h < 11.5], [/^(good )?afternoon\b/i, (h) => h >= 11.5 && h < 17.5], [/^(good )?evening\b/i, (h) => h >= 16.5 || h < 1], [/^(good night|night,? officer)\b/i, (h) => h >= 21 || h < 5]];
  const WXW = [[/\b(stay out of the rain|you'?re soaked|get under here|some weather|umbrella|nice day for ducks)\b/i, (w) => w.rain || w.storm], [/\b(hot (one|enough)|this heat|too hot)\b/i, (w) => !w.cold && !w.rain], [/\b(cold (one|enough)|bundle up|freezing out)\b/i, (w) => !!w.cold]];
  function unfit(t) { if (!t || typeof t !== 'string') return false; const x = t.replace(/^["(]+/, ''), h = H.hour ? H.hour() : 12, w = (H.wx && H.wx()) || {};
    for (const [re, ok] of NOW) if (re.test(x) && !ok(h)) return true; for (const [re, ok] of WXW) if (re.test(x) && !ok(w)) return true;
    if (cur && cur.cast) for (const k in cur.cast) { const sh = cur.cast[k]; if (sh && sh.pet && !agrees(x, sh)) return true; } /* a line that gives them the wrong pet or family (alive #135) */
    return said(t); }
  // the ambient channels (the radio, street bubbles, car talk) have no conversation box, so each keeps a short
  // memory of its own: a line heard in the last dozen on that channel is a repeat, and a line that names the wrong
  // time of day or weather contradicts the moment. Logged for the dialogue test; callers may re-pick on false.
  const AMB = {};
  function amb(kind, t) { if (!t || typeof t !== 'string') return true; const k = norm(t), A = (AMB[kind] = AMB[kind] || []), was = cur; let ok = true;
    if (k.length > 24 && A.indexOf(k) >= 0) { cur = { kind: 'amb:' + kind, id: 0 }; flag('repeat', t); ok = false; }
    const x = t.replace(/^["(]+/, ''), h = H.hour ? H.hour() : 12, w = (H.wx && H.wx()) || {};
    if (NOW.some(([re, f]) => re.test(x) && !f(h)) || WXW.some(([re, f]) => re.test(x) && !f(w))) { cur = { kind: 'amb:' + kind, id: 0 }; flag('contra', t); ok = false; }
    cur = was; A.push(k); if (A.length > 12) A.shift(); return ok; }
  // has this text been said in this conversation (any speaker)?
  const said = (t) => !!cur && !!cur.saidN && cur.saidN.has(norm(t));
  const api = { notice, noticed, begin, next, see, chose, said, unfit, amb, pick, fits, is, knows, learn, ks, flag, get cur() { return cur; }, log: LOG }; globalThis.__pcTalk = api; return api;
}
