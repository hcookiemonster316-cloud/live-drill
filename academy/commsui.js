// The comms panel (district, city, squad, direct and people tabs), direct messages and a cadet's profile card, moved
// out of game.js (its size cap) and loaded right after boot. Everything it reads from the game comes through H, the
// same names game.js uses, so the panel behaves exactly as it did inline.
export function installCommsUI(H) {
const fmtT = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); };
function msgRows(rows, empty) {
  return rows.length ? rows.map((m) => { const me = m.u === H.myUid; return '<div class="chMsg' + (me ? ' me' : '') + '"><b>' + (me ? H.esc(m.c) : '<button type="button" class="chWho" data-u="' + H.esc(m.u) + '" data-c="' + H.esc(m.c) + '">' + H.esc(m.c) + '</button>') + (m.s && m.s !== H.S.shift ? ' <i>' + ({ day: 'Day', mid: 'Mid', night: 'Night' }[m.s] || '') + '</i>' : '') + (m.d != null && H.COMMS.tab === 'c' ? ' <i>' + H.esc((H.DISTRICTS[m.d] || {}).name || '') + '</i>' : '') + ' <time>' + fmtT(m.t) + '</time></b><span>' + H.esc(H.clean(m.m)) + '</span></div>'; }).join('') : '<p class="chEmpty">' + empty + '</p>';
}
function commsPanel() {
  const keep = H.$('chIn') && document.activeElement === H.$('chIn') ? H.$('chIn').value : (H.$('chIn') ? H.$('chIn').value : null), hadFocus = H.$('chIn') && document.activeElement === H.$('chIn'), keepId = ['sqName', 'sqCodeIn'].map((id) => H.$(id) ? [id, H.$(id).value] : null).filter(Boolean);
  const q = H.$('quick'), T = H.COMMS.tab, inv = Object.keys(H.COMMS.invites).filter((u) => H.COMMS.invites[u]).length;
  if (T === 'c') H.COMMS.unread.c = 0; if (T === 's') H.COMMS.unread.s = 0; H.badge();
  const tabs = [['d', '📻 District'], ['c', '🏙️ City'], ['s', '🛡️ Squad' + (H.S.squad ? ' [' + H.esc(H.S.squad.tag) + ']' : '')], ['m', '✉️ Direct'], ['p', '👥 People']];
  const cnt = { c: H.COMMS.unread.c, s: H.COMMS.unread.s + (H.S.squad ? 0 : inv), m: H.COMMS.unread.m };
  let body = '', form = '';
  const sendForm = (ph) => '<form class="chForm" id="chForm"><input id="chIn" maxlength="140" autocomplete="off" placeholder="' + H.esc(ph) + '" aria-label="Message"><button type="submit">Send</button></form>';
  if (T === 'd') { body = '<div class="chList" id="chList">' + msgRows(H.CHAT.list.filter((m) => !H.CHAT.muted.has(m.u)).slice(-40), 'Quiet channel. Say hi to the cadets on shift in ' + H.esc(H.W.D.name) + '.') + '</div><div class="chQuick">' + H.QUICK.map((t, k) => '<button type="button" data-q="' + k + '">' + H.esc(t) + '</button>').join('') + '</div>'; form = sendForm('Message ' + H.W.D.name + '…'); }
  if (T === 'c') { body = '<div class="chList" id="chList">' + msgRows(H.COMMS.city.list.filter((m) => !H.CHAT.muted.has(m.u)).slice(-40), 'The city-wide channel reaches every district and every shift.') + '</div>'; form = sendForm('Message all of Port Meridian…'); }
  if (T === 's') {
    if (!H.S.squad) {
      body = '<div class="sqNone">' + (inv ? '<div class="sqInv"><b>Invitations</b>' + Object.keys(H.COMMS.invites).filter((u) => H.COMMS.invites[u]).map((u) => { const v = H.COMMS.invites[u]; return '<div class="sqRow"><span>📨 <b>' + H.esc(v.n) + (v.g ? ' [' + H.esc(v.g) + ']' : '') + '</b><small>from ' + H.esc(v.c) + '</small></span><button type="button" data-ij="' + H.esc(u) + '">Join</button><button type="button" class="ghost" data-in="' + H.esc(u) + '">Decline</button></div>'; }).join('') + '</div>' : '') +
        '<h3>Start a squad</h3><p>Up to ' + H.MAXSQ + ' cadets. Squadmates share a private channel, see where everyone is from any district, and earn <b>+10% RP</b> when they work close together.</p><form class="chForm" id="sqMake"><input id="sqName" maxlength="24" placeholder="Squad name, e.g. Night Owls" autocomplete="off"><button type="submit">Create</button></form>' +
        '<h3>Join with a code</h3><form class="chForm" id="sqJoinF"><input id="sqCodeIn" maxlength="6" placeholder="6-character code" autocomplete="off" style="text-transform:uppercase"><button type="submit">Join</button></form></div>';
    } else {
      const sq = H.COMMS.squad, mem = sq ? sq.m : {}, lead = sq && sq.i.l === H.myUid;
      body = '<div class="sqHead"><div><b>' + H.esc(H.S.squad.name) + ' <em>[' + H.esc(H.S.squad.tag) + ']</em></b><small>Code <code id="sqCode">' + H.esc(H.S.squad.code) + '</code> <button type="button" class="ghost tiny" id="sqCopy">Copy</button></small></div><button type="button" class="ghost tiny" id="sqLeave">Leave</button></div>' +
        '<div class="sqMem">' + Object.keys(mem).map((u) => { const m = mem[u], on = H.N0() - (m.t || 0) < 90000, here = H.others[u], isLead = sq.i.l === u; return '<div class="sqRow' + (u === H.myUid ? ' me' : '') + '"><span><i class="dot' + (on ? ' on' : '') + '"></i><b>' + (isLead ? '⭐ ' : '') + H.esc(m.c) + '</b>' + (m.k ? '<em class="sqNick">"' + H.esc(m.k) + '"</em>' : '') + '<small>' + H.esc(H.unitName(H.UNITS.find((x) => x.id === m.u) || H.UNITS[0])) + ' · ' + H.esc(m.r || '') + ' · ' + (on ? H.esc((H.DISTRICTS[m.d] || {}).name || '') + (m.st === 'call' ? ' · on a call' : '') : 'offline') + '</small></span>' +
          (u === H.myUid ? '' : '<button type="button" class="ghost tiny" data-dm="' + H.esc(u) + '" data-c="' + H.esc(m.c) + '">✉️</button>' + (here ? '<button type="button" class="ghost tiny" data-loc="' + H.esc(u) + '">📍</button>' : on && m.d !== H.W.did && H.S.unlocked.includes(m.d) ? '<button type="button" class="ghost tiny" data-go="' + m.d + '">Go</button>' : '') + (lead ? '<button type="button" class="ghost tiny" data-kick="' + H.esc(u) + '">✕</button>' : '')) + '</div>'; }).join('') + (Object.keys(mem).length < H.MAXSQ ? '<p class="sqHint">' + (H.MAXSQ - Object.keys(mem).length) + ' open spot' + (H.MAXSQ - Object.keys(mem).length === 1 ? '' : 's') + '. Invite cadets from People, or share the code.</p>' : '') + '</div>' +
        H.TG.panel() + '<div class="chList short" id="chList">' + msgRows(H.COMMS.sq.list.slice(-40), 'Squad channel. Only your squad can see this.') + '</div><div class="chQuick"><button type="button" id="sqPing">📍 Share my location</button><button type="button" id="sqRally">🚓 Rally on me</button></div>';
      form = sendForm('Message your squad…');
    }
  }
  if (T === 'm') {
    if (H.COMMS.dmOpen) { const u = H.COMMS.dmOpen, c = H.S.contacts[u] || (H.others[u] || {}).c || 'Cadet', th = H.COMMS.dm[u] || { list: [] };
      body = '<div class="dmHead"><button type="button" class="ghost tiny" id="dmBack">‹ Back</button><b>' + H.esc(c) + '</b>' + (H.others[u] ? '<small>on shift here</small>' : '') + '</div><div class="chList" id="chList">' + msgRows(th.list.slice(-50), 'Direct messages are private between you and ' + H.esc(c) + '.') + '</div>'; form = sendForm('Message ' + c + '…');
    } else { const us = [...new Set(Object.keys(H.COMMS.inbox).concat(Object.keys(H.COMMS.dm)))].filter((u) => u !== H.myUid);
      body = '<div class="dmList">' + (us.length ? us.sort((a, b) => ((H.COMMS.inbox[b] || {}).t || 0) - ((H.COMMS.inbox[a] || {}).t || 0)).map((u) => { const ib = H.COMMS.inbox[u], un = ib && ib.t > (H.S.dmRead[u] || 0); return '<button type="button" class="dmRow' + (un ? ' un' : '') + '" data-dm="' + H.esc(u) + '" data-c="' + H.esc(H.S.contacts[u] || (ib || {}).c || 'Cadet') + '"><b>' + H.esc(H.S.contacts[u] || (ib || {}).c || 'Cadet') + '</b><small>' + (ib ? H.esc(H.clean(ib.m)) : 'Open conversation') + '</small>' + (un ? '<i></i>' : '') + '</button>'; }).join('') : '<p class="chEmpty">No messages yet. ' + H.tapw('Tap') + ' any cadet\'s name in a channel or in People to message them directly.</p>') + '</div>';
    }
  }
  if (T === 'p') {
    const ks = Object.keys(H.others).filter((k) => !H.others[k].cls).sort((a, b) => Math.hypot(H.others[a].rx - H.P.x, H.others[a].ry - H.P.y) - Math.hypot(H.others[b].rx - H.P.x, H.others[b].ry - H.P.y));
    body = '<div class="pplList"><p class="pplNote">' + (ks.length ? ks.length + ' cadet' + (ks.length === 1 ? '' : 's') + ' on shift in ' + H.esc(H.W.D.name) + (H.S.shift === 'mid' ? ' (Day and Night can see you too)' : '') : 'Nobody else is on shift in ' + H.esc(H.W.D.name) + ' right now. Try the City channel to find squadmates.') + '</p>' +
      ks.map((k) => { const o = H.others[k], u = H.UNITS.find((x) => x.id === o.u) || H.UNITS[0], d = Math.hypot(o.rx - H.P.x, o.ry - H.P.y); return '<button type="button" class="pplRow" data-pp="' + H.esc(k) + '"><span class="pplIco">' + u.icon + '</span><span><b>' + (o.k ? '<em>[' + H.esc(o.k) + ']</em> ' : '') + H.esc(o.c) + '</b><small>' + H.esc(H.unitName(u)) + ' · ' + H.esc(o.r || 'Cadet') + ' · ' + ({ day: 'Day', mid: 'Mid', night: 'Night' }[o.sh] || '') + (o.st === 'call' ? ' · on a call' : '') + '</small></span><em>' + Math.round(d * 4) * 5 + ' ft</em></button>'; }).join('') + '</div>';
  }
  q.innerHTML = '<div class="chHead"><b>Comms</b><span>' + (Object.keys(H.others).length + 1) + ' on shift · ' + H.esc(H.W.D.name) + '</span><button type="button" id="chX" aria-label="Close">×</button></div><div class="chTabs">' + tabs.map(([k, t]) => '<button type="button" data-t="' + k + '" class="' + (T === k ? 'on' : '') + '">' + t + (cnt[k] ? '<i>' + cnt[k] + '</i>' : '') + '</button>').join('') + '</div>' + body + form + '<p class="chRule">Keep it professional. Everyone here is a cadet in training.</p>';
  const L2 = H.$('chList'); if (L2) L2.scrollTop = L2.scrollHeight;
  if (keep && H.$('chIn')) { H.$('chIn').value = keep; } if (hadFocus && H.$('chIn')) H.$('chIn').focus(); keepId.forEach(([id, v]) => { if (H.$(id)) H.$(id).value = v; });
  H.$('chX').onclick = () => { q.hidden = true; };
  q.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { H.COMMS.tab = b.dataset.t; H.COMMS.dmOpen = null; H.feSound('move'); commsPanel(); }); { const on = q.querySelector('.chTabs .on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} } /* the open tab is in view on a phone's strip (mobile rec 13) */
  q.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { H.radio(H.S.cs, H.QUICK[+b.dataset.q]); if (H.net) H.net.quick(+b.dataset.q); H.SELF_SAY.text = H.QUICK[+b.dataset.q]; H.SELF_SAY.at = performance.now(); H.chirp(); q.hidden = true; });
  q.querySelectorAll('.chWho').forEach((b) => b.onclick = () => profileCard(b.dataset.u, b.dataset.c));
  q.querySelectorAll('[data-pp]').forEach((b) => b.onclick = () => profileCard(b.dataset.pp, H.others[b.dataset.pp].c));
  q.querySelectorAll('[data-dm]').forEach((b) => b.onclick = () => openDM(b.dataset.dm, b.dataset.c));
  q.querySelectorAll('[data-ij]').forEach((b) => b.onclick = () => H.squadJoin(H.COMMS.invites[b.dataset.ij].s, b.dataset.ij));
  q.querySelectorAll('[data-in]').forEach((b) => b.onclick = () => { H.net.invClear(b.dataset.in); delete H.COMMS.invites[b.dataset.in]; commsPanel(); });
  q.querySelectorAll('[data-kick]').forEach((b) => b.onclick = () => { if (!H.confirmLite(b, 'Remove?')) return; H.net.sqLeave(H.S.squad.code, b.dataset.kick); });
  q.querySelectorAll('[data-loc]').forEach((b) => b.onclick = () => { const o = H.others[b.dataset.loc]; if (o) { const [sx, sy] = H.iso(o.rx, o.ry); H.cam.free = true; H.cam.x = sx; H.cam.y = sy; H.PINGS.push({ x: o.rx, y: o.ry, t: performance.now(), c: '#34d399' }); q.hidden = true; } });
  q.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { q.hidden = true; H.travel(+b.dataset.go); });
  if (H.$('sqMake')) H.$('sqMake').onsubmit = (e) => { e.preventDefault(); H.squadCreate(H.$('sqName').value); };
  if (H.$('sqJoinF')) H.$('sqJoinF').onsubmit = (e) => { e.preventDefault(); H.squadJoin(H.$('sqCodeIn').value); };
  H.TG.bind(q);
  if (H.$('sqLeave')) H.$('sqLeave').onclick = (e) => { if (!H.confirmLite(e.target, 'Leave squad?')) return; H.squadLeave(); };
  if (H.$('sqCopy')) H.$('sqCopy').onclick = () => { try { navigator.clipboard.writeText(H.S.squad.code); H.toast('Squad code copied: ' + H.S.squad.code); } catch (e) { H.toast('Squad code: ' + H.S.squad.code); } };
  if (H.$('sqPing')) H.$('sqPing').onclick = () => { const lot = H.nearestLot(); H.net.post(H.net.sqChatPath(H.S.squad.code), { c: H.S.cs, m: '📍 ' + (lot ? 'near ' + lot : 'here') + ', ' + H.W.D.name + '.', d: H.W.did }); H.stat('sqPing'); };
  if (H.$('sqRally')) H.$('sqRally').onclick = () => { H.net.backup({ x: H.P.x, y: H.P.y, l: 'Squad rally: ' + H.S.squad.tag }); H.net.post(H.net.sqChatPath(H.S.squad.code), { c: H.S.cs, m: '🚓 Rally on me in ' + H.W.D.name + '. Look for the blue marker.', d: H.W.did }); H.stat('sqRally'); H.jot('Rally point set. Your squad can see your marker.'); };
  if (H.$('dmBack')) H.$('dmBack').onclick = () => { H.COMMS.dmOpen = null; commsPanel(); };
  if (H.$('chForm')) H.$('chForm').onsubmit = (e) => { e.preventDefault(); const v = H.$('chIn').value; H.$('chIn').value = ''; commsSend(v); };
}
function commsSend(text) {
  const T = H.COMMS.tab; text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!text) return;
  if (T === 'd') return H.chatSend(text);
  if (Date.now() - H.CHAT.last < 2000) { H.toast('Easy on the radio. One message every few seconds.'); return; } H.CHAT.last = Date.now();
  const m = H.clean(text); if (!H.net) { H.toast('Comms need a connection.'); return; }
  if (T === 'c') { H.net.post(H.net.cityPath(), { c: H.S.cs, m, s: H.S.shift, d: H.W.did }); H.stat('city'); }
  if (T === 's' && H.S.squad) { H.net.post(H.net.sqChatPath(H.S.squad.code), { c: H.S.cs, m, s: H.S.shift, d: H.W.did }); H.stat('sqMsg'); }
  if (T === 'm' && H.COMMS.dmOpen) { H.net.dmSend(H.COMMS.dmOpen, m, H.S.cs); H.stat('dm'); }
  H.chirp();
}
function openDM(u, c) {
  if (u === H.myUid) return; if (c) H.S.contacts[u] = c; H.COMMS.tab = 'm'; H.COMMS.dmOpen = u; H.$('quick').hidden = false; H.closeModal();
  if (!H.COMMS.dm[u]) { H.COMMS.dm[u] = { list: [], seen: new Set() }; H.COMMS.dm[u].stop = H.net ? H.net.listen(H.net.dmPath(u), (all) => { const th = H.COMMS.dm[u]; Object.keys(all).map((k) => Object.assign({ k }, all[k])).sort((a, b) => a.t - b.t).forEach((m) => { if (th.seen.has(m.k)) return; th.seen.add(m.k); th.list.push(m); }); if (H.COMMS.dmOpen === u) { H.S.dmRead[u] = Date.now() + 1; H.badge(); if (!H.$('quick').hidden) commsPanel(); } }, 60) : null; }
  H.S.dmRead[u] = Date.now() + 1; H.saveS(); H.badge(); commsPanel();
}
function profileCard(u, c) {
  if (u === H.myUid) return; const o = H.others[u], un = o && (H.UNITS.find((x) => x.id === o.u) || H.UNITS[0]), mem = H.COMMS.squad && H.COMMS.squad.m[u], muted = H.CHAT.muted.has(u);
  H.openModal('<div class="ppCard"><div class="ppIco">' + (un ? un.icon : '👤') + '</div><h2>' + (o && o.k ? '<em>[' + H.esc(o.k) + ']</em> ' : '') + H.esc(c || (o && o.c) || 'Cadet') + '</h2><p>' + (o ? H.esc(H.unitName(un)) + ' · ' + H.esc(o.r || 'Cadet') + '<br>' + H.esc(H.W.D.name) + ' · ' + ({ day: 'Day', mid: 'Midshift', night: 'Night' }[o.sh] || '') + ' · ' + Math.round(Math.hypot(o.rx - H.P.x, o.ry - H.P.y) * 4) * 5 + ' ft away' : 'Not on shift in your district right now') + '</p>' + (mem ? '<p class="ppSq">🛡️ Your squadmate</p>' : '') + '</div>' +
    '<div class="ppAct"><button type="button" id="ppDm">✉️ Message</button>' + (H.S.squad && !mem && Object.keys((H.COMMS.squad || {}).m || {}).length < H.MAXSQ ? '<button type="button" id="ppInv">🛡️ Invite to ' + H.esc(H.S.squad.tag) + '</button>' : !H.S.squad ? '<button type="button" id="ppNew">🛡️ Start a squad together</button>' : '') + (o ? '<button type="button" id="ppLoc">📍 Show on map</button><button type="button" id="ppWave">👋 Wave</button>' + (H.COOP.partnerOf(u) ? '' : '<button type="button" id="ppPt">🤝 Partner this week</button>') + (!H.COOP.riding ? '<button type="button" id="ppRide">🚓 Invite to ride along</button>' : '') + '<button type="button" id="ppCm">🎖️ Commend</button>' : '') + '<button type="button" class="ghost" id="ppMute">' + (muted ? 'Unmute' : '🔇 Mute') + '</button></div><div class="qAct"><button type="button" class="ghost" id="mClose">Close</button></div>');
  H.$('mClose').onclick = H.closeModal; H.$('ppDm').onclick = () => openDM(u, c || o.c);
  if (H.$('ppInv')) H.$('ppInv').onclick = () => { H.net.invite(u, { s: H.S.squad.code, n: H.S.squad.name, g: H.S.squad.tag, c: H.S.cs }); H.stat('invites'); H.toast('Invite sent to ' + (c || o.c) + '.'); H.closeModal(); };
  if (H.$('ppNew')) H.$('ppNew').onclick = () => { H.closeModal(); H.COMMS.tab = 's'; H.$('quick').hidden = false; commsPanel(); setTimeout(() => { const i = H.$('sqName'); if (i) i.focus(); }, 50); H.toast('Name your squad, then invite ' + (c || o.c) + ' from People.'); };
  if (H.$('ppLoc')) H.$('ppLoc').onclick = () => { const [sx, sy] = H.iso(o.rx, o.ry); H.cam.free = true; H.cam.x = sx; H.cam.y = sy; H.PINGS.push({ x: o.rx, y: o.ry, t: performance.now(), c: '#60a5fa' }); H.closeModal(); };
  if (H.$('ppPt')) H.$('ppPt').onclick = () => { H.COOP.partnerAsk(u, c || o.c, false); H.closeModal(); };
  if (H.$('ppRide')) H.$('ppRide').onclick = () => { H.COOP.partnerAsk(u, c || o.c, true); H.closeModal(); };
  if (H.$('ppCm')) H.$('ppCm').onclick = () => { H.closeModal(); H.COOP.commendPrompt(u, c || o.c, ''); };
  if (H.$('ppWave')) H.$('ppWave').onclick = () => { if (H.net) H.net.quick(8); H.SELF_SAY.text = '👋'; H.SELF_SAY.at = performance.now(); H.stat('waves'); H.closeModal(); };
  H.$('ppMute').onclick = () => { if (muted) H.CHAT.muted.delete(u); else H.CHAT.muted.add(u); try { localStorage.setItem('patrolcity:muted', JSON.stringify([...H.CHAT.muted])); } catch (e) {} H.toast(muted ? 'Unmuted.' : 'Muted. You won\'t see their messages.'); H.closeModal(); };
}
return { commsPanel, commsSend, openDM, profileCard, msgRows };
}
