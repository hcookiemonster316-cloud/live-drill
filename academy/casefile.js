import { played } from './nodes.js';
// The case file: everything you have seen and heard on duty, searchable. Field notes from the story, your radio log,
// your call reports, the ledger pages you found and the quest items you carry all go into one archive. You work the
// Lassiter file by searching it the way a detective searches old reports: type a word, read the first five hits,
// notice a new word, search that. Pin the entry that proves an answer. Some questions stay open on purpose.
import { CHAPTERS, VTALE } from './story.js';
import { CLUES } from './epicdata.js';

// [id, question, what proves it, the chapter that must be reached first, what the answer sounds like once pinned]
const QS0 = [
  ['pawn', 'Whose name was on the ID that pawned the stolen TV?', /V\. Lassiter/, 2, 'Victor Lassiter. The pawn log put his real name on a stolen TV.'],
  ['hide', 'Where did he keep the things he didn\'t want found?', /slip nine|unit 14/i, 2, 'A boat that never leaves the dock, and a storage unit under his company\'s name.'],
  ['runner', 'Who moved the cars for him, and what did he pay?', /fifty bucks a car/i, 3, 'Danny Ortega, fifty dollars a car. Boxes too.'],
  ['morning', 'Where could you find him every morning?', /first appearances|nine o'clock sharp/i, 3, 'The courthouse, nine sharp, filing bond paperwork.'],
  ['plan', 'What did he say that showed he was planning to run?', /after this week/i, 1, 'He told Rosa he wouldn\'t need the neighborhood after this week.'],
  ['tags', 'What fell out of the boxes on his boat?', /88-1142/, 2, 'Old evidence tags from the city\'s own property room.'],
  ['photo', 'Who did he go through the academy with?', /Dana Castillo and Victor Lassiter/, 3, 'Class 03-2. Front row, arm in arm with your training officer.'],
  // open on purpose: the archive never proves these. They carry the story past this chapter.
  ['wm', 'Who wrote "W.M." in the margin of the 1987 ledger?', null, 0, ''],
  ['money', 'Where did the 1987 relief money go?', null, 0, '']
];

// another main story brings its own file: its title and its questions (tale.js)
const QS = VTALE && VTALE.CASE ? VTALE.CASE.qs : QS0, CASE_T = VTALE && VTALE.CASE ? VTALE.CASE.title : 'VICTOR LASSITER';
export function installCasefile(H) {
  const S = H.S, esc = H.esc;
  const F = () => (S.cfile = S.cfile || { pin: {}, q: [], done: 0 });
  // the squad's shared board (PLAN100 item 68, owner's call 2026-12-05): squadmates pin entries from their own case
  // files to one board at mmo/sq/{code}/b; everyone in the squad sees them live and can pin a squadmate's entry to a
  // question of their own. One entry, one pin: if someone already put it up, the board says who. Diffs only: a pin
  // is one small record, written once; the list re-renders only when a key comes or goes.
  let bNote = '', BOARD = {}, RX = {}, rStop = null, bCode = null, bStop = null, bVer = 0, bLoaded = false, openNow = false;
  const RXS = [['hat', '🫡', 'Respect', 'saluted', 784], ['ha', '😄', 'Funny', 'laughed at', 988], ['eye', '👀', 'Good catch', 'flagged', 659], ['flex', '💪', 'Strong work', 'backed', 523]]; /* four reactions, each drawn from icons.js */
  function react(k, r) { const net = H.net(), code = H.squadCode(), p = BOARD[k], me = H.myUid(); if (!net || !code || !p || !net.sqReact || p.u === me) return; const cur = RX[k] && RX[k][me], same = cur && cur.split(':')[0] === r, v = same ? null : r + ':' + String(H.S.cs || 'Cadet').slice(0, 20);
    RX[k] = Object.assign({}, RX[k] || {}); if (v) RX[k][me] = v; else delete RX[k][me]; const R = RXS.find((x) => x[0] === r); if (v && R) { H.beep(R[4], .05, 'triangle', .03); H.buzz('tap'); H.stat('boardReact'); } Promise.resolve(net.sqReact(code, k, v)).catch(() => {}); if (isOpen()) open(); }
  const bKey = (id) => String(id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
  const isOpen = () => openNow && !!document.querySelector('#modal:not([hidden]) .cfBoard');
  function boardSync() { const net = H.net(), code = H.squadCode(); if (!net || !net.listen) { if (bStop) { bStop(); bStop = null; } return; } if (code === bCode) return;
    if (bStop) { bStop(); bStop = null; } if (rStop) { rStop(); rStop = null; } BOARD = {}; RX = {}; bVer++; bCode = code; bLoaded = false; if (!code) return;
    if (net.sqRxPath) { let rLoaded = false; rStop = net.listen(net.sqRxPath(code), (v) => { const me = H.myUid(), next = v || {}; /* a squadmate's reaction on one of your pins answers back (dialogue plan item 181) */
      if (rLoaded) Object.keys(next).forEach((k) => { const p = BOARD[k]; if (!p || p.u !== me) return; const was = RX[k] || {}; Object.keys(next[k] || {}).forEach((u) => { if (u === me || was[u] === next[k][u]) return; const [r, who] = String(next[k][u]).split(':'), R = RXS.find((x) => x[0] === r); if (!R) return; H.toast(R[1] + ' ' + (who || 'A squadmate') + ' ' + R[3] + ' your pin: "' + String(p.e || '').slice(0, 50) + (String(p.e || '').length > 50 ? '…' : '') + '"'); H.beep(R[4], .05, 'triangle', .03); H.beep(R[4] * 1.5, .07, 'triangle', .025, .06); H.buzz('tap'); H.stat('boardRx'); H.S.rxGot = (H.S.rxGot || 0) + 1; }); });
      RX = next; rLoaded = true; if (isOpen()) open(); }); }
    bStop = net.listen(net.sqBoardPath(code), (v) => { const me = H.myUid(), next = v || {}, fresh = Object.keys(next).filter((k) => !BOARD[k]), gone = Object.keys(BOARD).filter((k) => !next[k]);
      if (!fresh.length && !gone.length) { bLoaded = true; return; } const was = bLoaded; BOARD = next; bVer++; bLoaded = true;
      if (was) fresh.forEach((k) => { const p = next[k]; if (p && p.u !== me) { bNote = p.c + ': ' + String(p.e || '').slice(0, 40); H.toast('📌 ' + (p.c || 'A squadmate') + ' pinned to the squad board: "' + String(p.e || '').slice(0, 70) + (String(p.e || '').length > 70 ? '…' : '') + '"'); H.beep(990, .06, 'triangle', .03); H.buzz('tap'); } });
      if (isOpen()) open(); }); }
  function share(e) { const net = H.net(), code = H.squadCode(); if (!net || !code || !e) return; const k = bKey(e.id), have = BOARD[k];
    if (e.kind === 'Quote' && Object.keys(BOARD).filter((x) => BOARD[x] && BOARD[x].u === H.myUid() && /^Quote/.test(BOARD[x].s || '')).length >= 6) { H.toast('You have six quotes up already. Take one down first.'); return; } /* a cap per player (item 90) */
    if (have) { H.toast(have.u === H.myUid() ? 'That one\'s already on the squad board.' : 'Already on the squad board. ' + (have.c || 'A squadmate') + ' pinned it.'); return; }
    const rec = { u: H.myUid(), c: H.S.cs || 'Cadet', e: String(e.text).slice(0, 160), s: String(e.kind + ' · ' + e.src).slice(0, 40), t: net.TS };
    BOARD[k] = rec; bVer++; Promise.resolve(net.sqPin(code, k, rec)).then(() => { H.stat('squadPin'); H.beep(660, .06, 'triangle', .03); H.beep(880, .08, 'triangle', .03, .07); H.buzz('tap'); H.toast('📌 On the squad board. Everyone in your squad can see it now.'); }, () => { delete BOARD[k]; bVer++; H.toast('Someone put that up a moment before you. It\'s on the board.'); if (isOpen()) open(); });
    if (isOpen()) open(); }
  function unshare(k) { const net = H.net(), code = H.squadCode(), p = BOARD[k]; if (!net || !code || !p || (p.u !== H.myUid() && !(H.isLead && H.isLead()))) return; /* the squad leader can take anything down (dialogue plan item 90) */ delete BOARD[k]; delete RX[k]; bVer++; Promise.resolve(net.sqRxClear ? net.sqRxClear(code, k) : null).catch(() => {}).then(() => net.sqUnpin(code, k)).catch(() => {}); H.beep(440, .06, 'triangle', .03); if (isOpen()) open(); }
  // logs written as you play
  const log = (k, row) => { const L = (S[k] = S[k] || []); L.push(row); if (L.length > 200) L.splice(0, L.length - 200); };
  function radio(who, msg) { if (!who || !msg || /^(You|Training|Tip|Academy)$/.test(who)) return; log('rlog', [Date.now(), S.mem ? S.mem.shift : 0, String(who), String(msg).slice(0, 240)]); }
  function call(c, r, grade) { if (!c || !c.title) return; log('clog', [Date.now(), S.mem ? S.mem.shift : 0, c.title, c.where || '', r ? r.right + ' of ' + r.n : '', c.way || '', grade == null ? '' : grade, c.procOk != null ? 1 : 0]); } /* the last field: the call ended in an arrest (powers.js reads it) */
  // what you noticed on calls (The Observer writes these): searchable with everything else
  function note(text) { if (text) log('olog', [Date.now(), S.mem ? S.mem.shift : 0, String(text).slice(0, 240)]); }
  const ok = (w) => !w || [].concat(w.if || []).every((f) => S.flags[f]) && ![].concat(w.unless || []).some((f) => S.flags[f]);
  // the archive, built from what this player has actually seen; rebuilt only when it might have changed
  let memo = null, memoKey = '';
  function entries() {
    const key = JSON.stringify(S.story) + JSON.stringify(S.nodes || 0) + '|' + Object.keys(S.flags || {}).length + '|' + Object.keys(S.clues || {}).length + '|' + Object.keys(S.qitems || {}).length + '|' + (S.rlog || []).length + '|' + (S.clog || []).length + '|' + (S.olog || []).length + '|' + (S.evid || []).length + '|' + ((S.court && S.court.hist) || []).length + '|' + (S.journal || []).length + '|b' + bVer;
    if (memo && key === memoKey) return memo; memoKey = key; const out = [];
    CHAPTERS.forEach((ch, ci) => { for (const i of played(ch, S)) { const st = ch.steps[i], lines = [];
      const add = (L) => (L || []).forEach((x) => { if (!Array.isArray(x)) return; if (x[0] === 'choice') { (x[1] || []).forEach((o) => { if (o.set && S.flags[o.set]) add(o.reply); }); return; } if (typeof x[1] === 'string' && ok(x[2])) lines.push(x); });
      add(st.say); add(st.after);
      lines.forEach((x, j) => out.push({ id: 'st' + ch.d + '.' + i + '.' + j, ord: ci * 1e4 + i * 100 + j, kind: 'Field notes', when: ch.title, src: x[0] === 'narr' ? 'Your notes' : H.nameOf(x[0]), at: st.at, text: x[1] })); } });
    CLUES.forEach((c, i) => { if (S.clues && S.clues[c[0]]) out.push({ id: 'cl' + c[0], ord: 6e4 + i, kind: 'Ledger page', when: 'Found', src: c[2], at: c[2], text: c[3] }); });
    Object.keys(H.QITEMS).forEach((k, i) => { const it = H.QITEMS[k]; if ((S.qitems && S.qitems[k]) || (S.qkept && S.qkept[k])) out.push({ id: 'qi' + k, ord: 7e4 + i, kind: 'Evidence', when: 'Logged', src: it.name, at: '', text: it.text + (it.read ? ' ' + it.read : '') }); });
    (S.rlog || []).forEach((r, i) => out.push({ id: 'rl' + r[0] + '.' + i, ord: 1e5 + i, kind: 'Radio log', when: 'Shift ' + (r[1] + 1), src: r[2], at: '', text: r[3] }));
    (S.clog || []).forEach((r, i) => out.push({ id: 'cr' + r[0] + '.' + i, ord: 2e5 + i, kind: 'Call report', when: 'Shift ' + (r[1] + 1), src: 'Your report', at: r[3], text: r[2] + (r[3] ? ' at ' + r[3] : '') + '.' + (r[4] ? ' Knowledge checks: ' + r[4] + '.' : '') + (r[5] ? ' Handled by ' + (r[5] === 'talk' ? 'talking it through' : r[5] === 'enforce' ? 'enforcement' : 'watching first') + '.' : '') }));
    ((S.court && S.court.hist) || []).forEach((h, i) => out.push({ id: 'ct' + (h.t || i), ord: 3e5 + i, kind: 'Court transcript', when: 'Shift ' + (h.sh + 1), src: 'County Courthouse', at: 'Courtroom 3B', text: (h.how === 'arrest' ? 'The arrest at ' : 'The pursuit arrest near ') + h.where + '. ' + (h.words || '') }));
    (S.evid || []).forEach((r, i) => out.push({ id: 'ev' + r.t + '.' + i, ord: 2.6e5 + i, kind: 'Evidence', when: 'Shift ' + ((r.sh || 0) + 1), src: r.k + (r.src ? ' · ' + r.src : ''), at: r.at || '', text: r.text })); /* one evidence type: photos, quotes, statements and replays land the same way (PLANSYS 77) */
    (S.olog || []).forEach((r, i) => out.push({ id: 'ob' + r[0] + '.' + i, ord: 2.5e5 + i, kind: 'Your observations', when: 'Shift ' + (r[1] + 1), src: 'Your notebook', at: '', text: r[2] }));
    (S.journal || []).forEach((j, i) => out.push({ id: 'ew' + j.at, ord: 4e5 + i, kind: 'End of watch log', when: 'Shift ' + (j.sh + 1), src: j.shift + ' · ' + j.district + ' · grade ' + j.grade, at: j.district, text: j.lines.join(' ') + ' ' + j.why }));
    { const me = H.myUid(); Object.keys(BOARD).forEach((k, i) => { const p = BOARD[k]; if (!p || p.u === me) return; out.push({ id: 'sb' + k, ord: 5e5 + i, kind: 'Squad board', when: 'Pinned', src: (p.c || 'A squadmate') + (p.s ? ' · ' + p.s : ''), at: '', text: String(p.e || ''), squad: p.c || 'A squadmate' }); }); } /* a squadmate's pin is evidence you can use */
    return (memo = out);
  }
  // search: every word must appear; earliest first, like flipping through a file drawer; only five shown
  function search(q) { const words = String(q || '').toLowerCase().split(/[^a-z0-9.'-]+/).filter((w) => w.length >= 2); if (!words.length) return { n: 0, hits: [] };
    const hits = entries().filter((e) => { const t = (e.text + ' ' + e.src + ' ' + e.at).toLowerCase(); return words.every((w) => t.indexOf(w) >= 0); }).sort((a, b) => a.ord - b.ord); return { n: hits.length, hits: hits.slice(0, 5), words }; }
  const reached = (d) => (S.story[d] || 0) > 0 || d === 0;
  function pin(qid, eid) { const q = QS.find((x) => x[0] === qid), e = entries().find((x) => x.id === eid), f = F(); if (!q || !e || f.q.indexOf(qid) >= 0) return false;
    if (!q[2] || !q[2].test(e.text)) { H.beep(220, .12, 'sawtooth', .03); return false; }
    f.q.push(qid); f.pin[qid] = eid; if (e.squad) { H.stat('squadAssist'); H.toast('🤝 ' + e.squad + '\'s pin answered it. Partners first.'); } const all = QS.filter((x) => x[2]).every((x) => f.q.indexOf(x[0]) >= 0); H.award(40, 'Case file: ' + q[4].split('.')[0]); H.stat('casePin');
    if (all && !f.done) { f.done = Date.now(); H.toast('🗂️ Every question you can answer is answered. Two stay open. Some threads go further than one case.'); }
    H.saveS(); H.beep(660, .1, 'triangle', .05); setTimeout(() => H.beep(990, .14, 'triangle', .05), 110); return true; }
  const mark = (t, words) => { let s = esc(t); (words || []).forEach((w) => { if (w.length < 2) return; s = s.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return s; };
  let lastQ = '', picking = null;
  function open(q0) { openNow = true;
    if (q0 != null) lastQ = q0; const f = F(), res = search(lastQ), all = entries().length;
    const qcard = (q) => { const done = f.q.indexOf(q[0]) >= 0, locked = q[2] && !reached(q[3]), openP = !q[2];
      return '<li class="cfQ' + (done ? ' ok' : '') + (locked ? ' lock' : '') + (openP ? ' open' : '') + '"><b>' + esc(q[1]) + '</b>' + (done ? '<span>' + esc(q[4]) + '</span>' : locked ? '<span>Not yet. Keep working the story.</span>' : openP ? '<span>Still open.</span>' : '<span>Search for it, then pin the entry that proves it.</span>') + '</li>'; };
    H.openModal('<div class="sceneHead"><b>THE CASE FILE · ' + esc(CASE_T) + '</b><h2>' + f.q.length + ' of ' + QS.filter((x) => x[2]).length + ' answered</h2><p>Everything you\'ve seen and heard on duty is in here: ' + all + ' entries. Type a word. Only the first five hits show, earliest first, so narrow it down.</p></div>' +
      '<ol class="cfQs">' + QS.map(qcard).join('') + '</ol>' + boardHtml() + (H.fronts ? H.fronts() : '') + /* the districts' clocks (fronts.js) */
      '<form class="cfSearch" id="cfForm"><input id="cfIn" type="search" autocomplete="off" placeholder="Search your notes, radio log and reports" value="' + esc(lastQ) + '"><button type="submit">Search</button></form>' +
      (lastQ ? '<p class="cfCount">' + res.n + ' ' + (res.n === 1 ? 'entry' : 'entries') + (res.n > 5 ? ', showing the first five' : '') + '</p>' : '') +
      (globalThis.__pcDN ? globalThis.__pcDN(res) : '') + /* a name that keeps turning up (names.js) */ '<div class="cfHits">' + res.hits.map((e) => '<div class="cfHit"><small>' + esc(e.kind) + ' · ' + esc(e.when) + (e.at ? ' · ' + esc(e.at) : '') + '</small><b>' + esc(e.src) + '</b><p>' + mark(e.text, res.words) + '</p>' +
        (picking === e.id ? '<div class="cfPick">' + QS.filter((q) => q[2] && reached(q[3]) && f.q.indexOf(q[0]) < 0).map((q) => '<button type="button" data-pq="' + q[0] + '">' + esc(q[1]) + '</button>').join('') + '</div>' : '<button type="button" class="ghost" data-pin="' + e.id + '">Pin to a question</button>' + (bCode && !e.squad ? (BOARD[bKey(e.id)] ? '<span class="cfShared">On the squad board</span>' : '<button type="button" class="ghost" data-share="' + e.id + '">Share with squad</button>') : '')) + '</div>').join('') + '</div>' +
      '<div class="qAct"><button type="button" id="mClose">Close</button></div>');
    H.$('mClose').onclick = () => { openNow = false; H.closeModal(); };
    document.querySelectorAll('[data-share]').forEach((b) => b.onclick = () => share(res.hits.find((x) => x.id === b.dataset.share)));
    document.querySelectorAll('[data-unpin]').forEach((b) => b.onclick = () => unshare(b.dataset.unpin)); document.querySelectorAll('[data-rx]').forEach((b) => b.onclick = () => react(b.dataset.rx, b.dataset.r)); H.$('cfForm').onsubmit = (ev) => { ev.preventDefault(); picking = null; open(H.$('cfIn').value.trim()); H.stat('caseSearch'); };
    document.querySelectorAll('[data-pin]').forEach((b) => b.onclick = () => { picking = b.dataset.pin; open(); });
    document.querySelectorAll('[data-pq]').forEach((b) => b.onclick = () => { const okP = pin(b.dataset.pq, picking); if (!okP) H.toast('That entry doesn\'t prove it. Look for the one that says it plainly.'); picking = null; open(); });
  }
  function rxRow(k, mine) { const me = H.myUid(), rs = RX[k] || {}, n = {}; Object.keys(rs).forEach((u) => { const r = String(rs[u]).split(':')[0]; n[r] = (n[r] || 0) + 1; }); const my = rs[me] ? String(rs[me]).split(':')[0] : null;
    if (mine && !Object.keys(n).length) return ''; return '<div class="cfRx">' + RXS.filter((R) => !mine || n[R[0]]).map((R) => mine ? '<span class="cfRxN" title="' + R[2] + '">' + R[1] + ' ' + n[R[0]] + '</span>' : '<button type="button" class="cfRxB' + (my === R[0] ? ' on' : '') + '" data-rx="' + k + '" data-r="' + R[0] + '" aria-pressed="' + (my === R[0]) + '" aria-label="' + R[2] + '">' + R[1] + (n[R[0]] ? ' ' + n[R[0]] : '') + '</button>').join('') + '</div>'; }
  function boardHtml() { if (!bCode) return ''; const me = H.myUid(), ks = Object.keys(BOARD).sort((a, b) => (BOARD[b].t || 0) - (BOARD[a].t || 0)).slice(0, 12);
    return '<div class="cfBoard"><h4>📌 Squad board <small>' + Object.keys(BOARD).length + ' pinned</small></h4>' + (ks.length ? ks.map((k) => { const p = BOARD[k], mine = p.u === me; const qm = /^Quote/.test(p.s || '') && /\u2014 (.+)$/.exec(p.e || ''), av = qm ? '<span class="cfAv" aria-hidden="true" style="--h:' + (([...qm[1]].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 7) >>> 0) % 360) + '">' + esc(qm[1].replace(/^(Ms|Mrs|Mr|Dr|Sgt|Lt|Officer)\.? /, '').charAt(0)) + '</span>' : ''; /* a quote shows its speaker's badge (item 90) */ return '<div class="cfBp' + (mine ? ' mine' : '') + (qm ? ' quote' : '') + '">' + av + '<small>' + esc((mine ? 'You' : p.c || 'A squadmate') + (p.s ? ' · ' + p.s : '')) + '</small><p>' + esc(p.e || '') + '</p>' + rxRow(k, mine) + (mine || (H.isLead && H.isLead()) ? '<button type="button" class="ghost" data-unpin="' + k + '">' + (mine ? 'Take it down' : 'Remove (squad leader)') + '</button>' : '') + '</div>'; }).join('') : '<p class="cfBe">Nothing pinned yet. Search your file and share what matters.</p>') + '</div>'; }
  function evid(k, text, src, at) { const L = (S.evid = S.evid || []); L.push({ k, text: String(text).slice(0, 240), src: src || '', at: at || '', sh: H.shift ? H.shift() : 0, t: Date.now() }); if (L.length > 120) L.shift(); H.saveS && H.saveS(); }
  return { evid, radio, call, note, entries, search, pin, open, QS, boardSync, share, react, get RX() { return RX; }, get BOARD() { return BOARD; }, get boardCode() { return bCode; }, get boardNote() { return bNote; } };
}
