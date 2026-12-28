// De-escalation fits the call (owner's bug, 2026-12-27, the smoky stairwell): every encounter has its own words for
// every act it can offer, and no option line is shared between encounters; Mrs. Grant's live options come from her
// own table (never "sit in the car or on the curb"); the end card uses her pronouns, says the verbal-judo order in
// plain words and only says she snapped at you when she did; and a seeded thirty-shift run never brings the same
// encounter back inside its growing gap (2 + 2n shifts).
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
const BASE_ACTS = ['space', 'angle', 'approach', 'calm', 'firm', 'name', 'open', 'reflect', 'options', 'echo', 'face', 'explain', 'confirm', 'chance', 'letgo', 'repair', 'silence', 'calmdown', 'command', 'joke', 'check', 'believe'];
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 844, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=83'));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=83');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    // every encounter's table covers its acts, and no line is shared
    const tab = await a.evaluate(async ({ base }) => { const { SAYX } = await import('./deescsay.js'), { ENCOUNTERS } = await import('./deesc.js'), out = [], seen = {};
      ENCOUNTERS.forEach((e) => { const T = SAYX[e.id]; if (!T) { out.push('no table for ' + e.id); return; } base.concat(e.acts || []).forEach((k) => { if (!T[k] || !T[k].length) out.push(e.id + ' has no words for ' + k); }); });
      Object.keys(SAYX).forEach((id) => Object.keys(SAYX[id]).forEach((k) => SAYX[id][k].forEach((l) => { if (seen[l] && seen[l] !== id) out.push('shared line ' + seen[l] + '/' + id + ': ' + l); seen[l] = id; })));
      const { VAR } = await import('./deescvar.js'); ENCOUNTERS.forEach((e) => { const vs = VAR[e.id] || []; if (!vs.length) out.push(e.id + ' has no second take'); vs.forEach((v) => { if (!v.who || v.who === e.who && !v.twist) out.push(e.id + ' take is the same person'); if (!v.sheet || !v.sheet.want || !v.sheet.fear || !v.sheet.hides) out.push(e.id + ' take has no want/fear/hides'); Object.keys(v.sayx || {}).forEach((k) => v.sayx[k].forEach((l) => { if (seen[l] && seen[l] !== e.id) out.push('shared take line ' + seen[l] + '/' + e.id + ': ' + l); seen[l] = e.id; })); }); });
      return out; }, { base: BASE_ACTS });
    tab.forEach((m) => errs.push(vp.tag + ': ' + m));
    // the smoky stairwell, live
    await a.waitForFunction(async () => { const pc = window.__pc; return !!pc.DE; }, null, { timeout: 15000 });
    const seen = new Set(); let tries = 0;
    for (let turn = 0; turn < 4; turn++) {
      if (turn === 0) await a.evaluate(() => { window.__deDone = null; const pc = window.__pc, L = pc.W.lots.find((l) => l.kind === 'apartments'), x = L ? L.door[0] + .5 : pc.P.x, y = L ? L.door[1] + 1.5 : pc.P.y; pc.P.x = x; pc.P.y = y + 1; pc.P.path = []; pc.DE.start({ deesc: 'smoke', title: 'Resident won\'t leave a smoky building', where: (L && L.name) || 'Harbor View Apartments', x, y }, (how) => { window.__deDone = how; }); }); /* staged at an apartment building, as a real call would be */
      await a.waitForTimeout(1200);
      await a.waitForSelector('#deLive .deOpts button', { timeout: 8000 }).catch(() => errs.push(vp.tag + ': no smoke options on turn ' + turn));
      const opts = await a.evaluate(() => [...document.querySelectorAll('#deLive .deOpts button .ot')].map((x) => (x.firstChild && x.firstChild.textContent) || x.textContent));
      opts.forEach((o) => seen.add(o)); if (turn === 0) { const hz = await a.evaluate(() => document.body.classList.contains('deHaze')); if (!hz) errs.push(vp.tag + ': the smoky stairwell has no haze'); await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechx_deesc_choices_' + vp.tag + '.png' }); }
      const ok = await a.evaluate(async (opts) => { const { SAYX } = await import('./deescsay.js'), { ENCOUNTERS } = await import('./deesc.js'), p = ENCOUNTERS.find((e) => e.id === 'smoke'), me = window.__pc.S.lname || '', all = [].concat(...Object.values(SAYX.smoke)).map((l) => l.replace(/I'm Officer \{me\}/g, me ? "I'm Officer " + me : "I'm a police officer").replace(/I'm \{me\}/g, me ? "I'm " + me : "I'm with the police").replace(/Officer \{me\}/g, me ? 'Officer ' + me : 'Officer').replace(/\{me\}/g, me || 'Officer'));
        return opts.filter((o) => all.indexOf(o) < 0 && o !== p.key[2] && !/^"So what I'm hearing is/.test(o) && !/She listens to you/.test(o)); }, opts);
      if (ok.length) errs.push(vp.tag + ': smoke options not from her table: ' + JSON.stringify(ok));
      if (opts.some((o) => /car or on the curb/.test(o))) errs.push(vp.tag + ': the stairwell still offers the car or the curb');
      if (await a.evaluate(() => !!window.__deDone)) break;
      await a.evaluate(() => { const b0 = document.querySelector('#deLive .deOpts button'); if (b0) b0.click(); }); tries++; await a.waitForTimeout(900);
      if (await a.evaluate(() => !!window.__deDone || !document.querySelector('#deLive .deOpts'))) break; }
    console.log(vp.tag, 'smoke options', JSON.stringify([...seen]));
    // the end card: her pronouns, plain order, no name-calling she never did
    await a.evaluate(async () => { const pc = window.__pc; if (!pc.DE.state) { pc.closeModal(); const L = pc.W.lots.find((l) => l.kind === 'apartments'); pc.DE.start({ deesc: 'smoke', where: (L && L.name) || 'Harbor View Apartments', x: L ? L.door[0] + .5 : pc.P.x, y: L ? L.door[1] + 1.5 : pc.P.y }, () => {}); await new Promise((r) => setTimeout(r, 600)); } /* the talk may already have ended on its own */ const E = pc.DE.state; if (!E) return; E.log = [E.log[0], { t: 1, a: 'confirm', T: 60, d: 2 }, { t: 2, a: 'explain', T: 50, d: -6 }]; E.used.letgo = 1; E.snapped = 0; E.T = 16; pc.DE.end('win'); /* a win means the tension came down */ });
    await a.waitForFunction(() => document.querySelectorAll('.vjLine').length > 0, null, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': no verbal judo line on the end card'));
    const endTxt = await a.evaluate(() => [...document.querySelectorAll('.vjLine')].map((x) => x.textContent).join(' | '));
    await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechx_deesc_end_' + vp.tag + '.png' });
    console.log(vp.tag, 'end', endTxt);
    if (/\b(he|him|his|He)\b/.test(endTxt)) errs.push(vp.tag + ': the end card calls Mrs. Grant he/him: ' + endTxt);
    if (/called you a name|snapped at you/.test(endTxt)) errs.push(vp.tag + ': the end card says she insulted you: ' + endTxt);
    if (/context, act|out of order:/.test(endTxt)) errs.push(vp.tag + ': the end card still uses step names: ' + endTxt);
    if (!/asked her to work with you before you told her why the building isn't safe/.test(endTxt)) errs.push(vp.tag + ': the order line is not in plain words: ' + endTxt);
    await a.evaluate(() => { window.__pc.closeModal(); });
    // the second take of the stairwell: another person, her own words
    const tk = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); const L = pc.W.lots.find((l) => l.kind === 'apartments'); pc.DE.start({ deesc: 'smoke', deV: 1, where: (L && L.name) || 'Harbor View Apartments', x: L ? L.door[0] + .5 : pc.P.x, y: L ? L.door[1] + 1.5 : pc.P.y }, () => {}); await new Promise((r) => setTimeout(r, 900));
      const out = { who: (document.querySelector('#deLive .deWho:not(.deThird) b') || {}).textContent, opts: [...document.querySelectorAll('#deLive .deOpts button .ot')].map((x) => (x.firstChild && x.firstChild.textContent) || x.textContent), line: (document.querySelector('#deLive .deLine') || {}).textContent }; return out; });
    await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechx_deesc_take2_' + vp.tag + '.png' });
    console.log(vp.tag, 'take 2', JSON.stringify(tk)); if (tk.who !== 'Mrs. Ines Moreno' || tk.opts.some((o) => /Pickles|cat\b|Mrs\. Grant/.test(o)) || !/Teo/.test(tk.line || '')) errs.push(vp.tag + ': the second take of the stairwell is wrong ' + JSON.stringify(tk));
    await a.evaluate(() => { const pc = window.__pc; if (pc.DE.state) pc.DE.end('walk'); pc.closeModal(); });
    // the third take, staged where players meet it (the apartment block, haze on), on a save with no last name: the super,
    // his words, and the officer never says a dangling "Officer." in any encounter or take (coordinator 2026-12-27)
    const t3 = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); const L = pc.W.lots.find((l) => l.kind === 'apartments'), x = L ? L.door[0] + .5 : pc.P.x, y = L ? L.door[1] + 1.5 : pc.P.y; pc.P.x = x; pc.P.y = y + 1; const ln = pc.S.lname; delete pc.S.lname;
      const V = await import('./deescvar.js'), said = []; pc.DE.ENCOUNTERS.forEach((e) => [null].concat(V.VAR[e.id] || []).forEach((t) => ['name', 'space', 'believe'].forEach((k) => { for (let r = 0; r < 4; r++) { const l = pc.DE.say(k, e.id, t); if (l) said.push(l); } })));
      pc.DE.start({ deesc: 'smoke', deV: 2, where: (L && L.name) || 'Harbor View Apartments', x, y }, () => {}); await new Promise((r) => setTimeout(r, 900));
      const out = { who: (document.querySelector('#deLive .deWho:not(.deThird) b') || {}).textContent, haze: document.body.classList.contains('deHaze'), said: said.concat([...document.querySelectorAll('#deLive .deOpts button')].map((b) => b.innerText)) }; if (ln) pc.S.lname = ln; return out; });
    await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmechy_deesc_take3_' + vp.tag + '.png' });
    if (t3.who !== 'Len Kowalczyk' || !t3.haze) errs.push(vp.tag + ': the third take of the stairwell is wrong ' + JSON.stringify({ who: t3.who, haze: t3.haze }));
    t3.said.forEach((o) => { if (/Officer\s*[.,!?"]|\{me\}|I'm\s*[.,]/.test(o)) errs.push(vp.tag + ': a line with no name filled: ' + o); });
    await a.evaluate(() => { const pc = window.__pc; if (pc.DE.state) pc.DE.end('walk'); pc.closeModal(); });
    // the fourth visit: every take has played, so Hector Ruiz is back weeks later and remembers you were fair with him
    const bk = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); const L = pc.W.lots.find((l) => l.kind === 'apartments'), x = L ? L.door[0] + .5 : pc.P.x, y = L ? L.door[1] + 1.5 : pc.P.y; pc.P.x = x; pc.P.y = y + 1;
      pc.S.deSeen = Object.assign(pc.S.deSeen || {}, { lockout: { n: 4, sh: 14, v: 1, t: [1, 2, 1], l: [3, 14, 9], o: { 1: 'win' }, bk: 1 } }); pc.DE.start({ deesc: 'lockout', where: (L && L.name) || 'Harbor View Apartments', x, y }, () => {}); await new Promise((r) => setTimeout(r, 900));
      const st = pc.DE.state; return { who: (document.querySelector('#deLive .deWho:not(.deThird) b') || {}).textContent, text: (document.querySelector('#deLive') || {}).innerText || '', T: st && st.T, t0: st && st.p.t0, back: st && st.p.back, later: !!(st && st.p.later), setup: st && st.p.setup, key: st && st.p.key && st.p.key[0], opts: [...document.querySelectorAll('#deLive .deOpts button')].map((b) => b.innerText), want: (st && st.sh || {}).want }; });
    await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmechz_deesc_back_' + vp.tag + '.png' });
    console.log(vp.tag, 'back', JSON.stringify({ who: bk.who, T: bk.T, back: bk.back }));
    if (bk.who !== 'Hector Ruiz' || bk.back !== 'win' || !/last time/i.test(bk.text) || !(bk.t0 < 75)) errs.push(vp.tag + ': the returning person does not remember you ' + JSON.stringify(bk).slice(0, 400));
    if (!bk.later || !/envelope/.test(bk.setup || '') || !/receipt/i.test(bk.key || '') || !/paid/.test(bk.want || '')) errs.push(vp.tag + ': the return after a win is not its own situation (Mech-AB): ' + JSON.stringify({ later: bk.later, setup: bk.setup, key: bk.key, want: bk.want }));
    if (bk.opts.some((o) => /tools the night before|six tomorrow|keys on the hook/i.test(o))) errs.push(vp.tag + ': a return button still talks about the first lockout: ' + bk.opts.join(' | '));
    await a.evaluate(() => { const pc = window.__pc; if (pc.DE.state) pc.DE.end('walk'); pc.closeModal(); });
    // spacing: thirty shifts, three talk-downs asked for each shift
    const sp = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.deSeen = {}; const last = {}, cnt = {}, bad = [], seq = [], lastV = {};
      for (let sh = 1; sh <= 30; sh++) for (let k = 0; k < 3; k++) { const hr = (sh * 5 + k * 7) % 24, e = pc.DE.pick(sh, hr); if (!e) continue; seq.push(sh + ':' + e.id); const v = S.deSeen[e.id].v; if (!pc.DE.fits(e.id, v, hr)) bad.push(e.id + ' take ' + v + ' at ' + hr + ':00 does not fit the clock'); if (lastV[e.id] != null && lastV[e.id] === v && !S.deSeen[e.id].bk) bad.push(e.id + ' came back as the same take ' + v + ' at shift ' + sh); lastV[e.id] = v; if (last[e.id] != null && sh - last[e.id] < pc.DE.gapOf(cnt[e.id] - 1)) bad.push(e.id + ' back at shift ' + sh + ' after ' + last[e.id]); last[e.id] = sh; cnt[e.id] = (cnt[e.id] || 0) + 1; }
      return { bad, n: seq.length, kinds: Object.keys(cnt).length }; });
    console.log(vp.tag, 'spacing', JSON.stringify(sp)); if (sp.bad.length || sp.kinds < 8 || sp.n < 15) errs.push(vp.tag + ': encounters repeat too soon or too rarely ' + JSON.stringify(sp));
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
