// Chapters open in motion (journey 67): in all four main stories, no chapter after the first opens with a trip to the
// substation for a briefing. A chapter opens at the place where it starts: Castillo either briefs you over the radio as
// you pull up (a radio step: narration first, Castillo's first line on the radio, nobody standing in the picture, never
// played by phone from somewhere else) or meets you there in person. A radio opening at a lead follows that lead
// (pick), and the substation stays where each chapter ends. No browser.
const url = require('url'), path = require('path');
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  for (const f of ['story.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js']) { const M = await mod(f), C = M.CHAPTERS || Object.values(M).find((v) => Array.isArray(v) && v[0] && v[0].steps);
    C.filter((c) => c.d > 0).forEach((c) => { const s = c.steps[0], id = f + ':' + c.d, last = c.steps[c.steps.length - 1];
      if (/^(Substation|Patrol HQ)$/.test(s.at) && /^Meet\b/.test(s.goal) && (s.who === 'castillo')) errs.push(id + ' opens with a briefing at the substation');
      if (c.d < 4 && f === 'story.js' && !/^(Substation|Patrol HQ)$/.test(last.at)) errs.push(id + ' no longer ends at the substation');
      if (s.who === 'castillo' && !s.open) errs.push(id + ' opens with Castillo but can be played by phone from anywhere');
      if (s.radio) { const say = s.say || []; if (!say[0] || say[0][0] !== 'narr' || !/radio/.test(say[0][1])) errs.push(id + ' radio opening does not say so first');
        const c0 = say.find((l) => Array.isArray(l) && l[0] === 'castillo' && !(l[2] && (l[2].if || l[2].unless))); if (!c0 || !/^\(over the radio\)/.test(say.find((l) => Array.isArray(l) && l[0] === 'castillo')[1])) errs.push(id + ' the first Castillo line is not on the radio'); }
      if (s.pick != null) { const p = c.steps[s.pick]; if (!p || !p.node || p.at !== s.at) errs.push(id + ' pick is not a lead at the same place'); if (!c.nodes || c.nodes.leads.indexOf(s.pick) < 0) errs.push(id + ' pick is not one of the leads'); }
      if (s.radio && c.nodes && s.pick == null && c.steps.some((x, k) => x.node && x.at === s.at)) errs.push(id + ' opens at a lead without following it'); }); }
  // Eastside's sergeant welcomes you before the first lead you take after the opening, whichever it is, once (mainx.js
  // once: 'vargasHi'), and each copy sends you to the lead it plays before
  { const MX = await mod('mainx.js'), ST = await mod('story.js'), c = ST.CHAPTERS.find((x) => x.d === 1), pick = c.steps[0].pick;
    c.nodes.leads.filter((j) => j !== pick).forEach((j) => { const st = c.steps[j], v = (MX.MAIN_PRE['1|' + st.goal] || []).find((p) => p.once === 'vargasHi'); if (!v) { errs.push('Vargas does not welcome you before ' + st.goal); return; }
      const t = v.say.map((l) => (typeof l[1] === 'string' ? l[1] : '')).join(' '), name = st.at.split(/['\s]/)[st.at.indexOf('Big') === 0 ? 1 : 0]; if (t.indexOf('Go see ' + name) < 0) errs.push('Vargas before ' + st.goal + ' sends you somewhere else'); }); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
