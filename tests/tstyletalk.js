// The city notices how you work (styletalk.js, the playstyle audit's Journey share): one regular a district for each
// of the six styles, each a real regular with a talk only that style is offered (three tone replies), paid once after
// the talk (a friend, insight, RP, a page with a year); a hybrid's beat comes only to that pair, after the regular's own
// talk; your partner has one word for your style in the car, after their first story, once a shift. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const ST = await mod('styletalk.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'), { NPCS: REGULARS } = await mod('data.js');
  const STY = ['talker', 'observer', 'book', 'driver', 'community', 'explorer'], D = {}; const dOf = {}; (REGULARS || []).forEach((r) => { dOf[r.id] = r.d; });
  ST.REG.forEach(([id, st, th, p]) => { if (!THREADS[id]) errs.push(id + ' is not a regular'); if (STY.indexOf(st) < 0) errs.push(id + ': unknown style ' + st);
    const d = dOf[id]; if (d != null) { (D[st] = D[st] || new Set()).add(d); }
    if (!th.o || !th.a || th.r.length !== 3) errs.push(id + ':' + st + ' needs an opener, an answer and three replies'); th.r.forEach((r) => { if (!/^[wcfs]:/.test(r[0])) errs.push(id + ':' + st + ' a reply with no tone: ' + r[0]); });
    if (st === 'explorer' && (!p || !/\b(18|19|20)\d\d\b/.test(p[1]))) errs.push(id + ': an explorer page with no year'); });
  if (Object.keys(dOf).length) STY.forEach((st) => { if (!D[st] || D[st].size !== 5) errs.push(st + ' is not heard in all five districts: ' + (D[st] ? [...D[st]] : [])); });
  ['walsh', 'park', 'castillo'].forEach((k) => STY.forEach((st) => { const c = ST.CAR[k] && ST.CAR[k][st]; if (!c || !c.hook || !c.lines.some((l) => /^> /.test(l))) errs.push(k + ' has no word for ' + st); }));
  // played: an observer, then the Detective hybrid
  const S = { stat: { shifts: 3 }, thDone: {}, build: 'observer', npc: {}, ever: {} }, out = { award: 0 }; const H = { S, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {} };
  const I = ST.installStyleTalk(H), offered = (id) => THREADS[id].filter(() => true).map((x) => x.k + (x.hy ? ':' + x.hy : ''));
  if (offered('okafor').indexOf('sty_observer') < 0) errs.push('Okafor does not notice an observer'); if (offered('dot').indexOf('sty_talker') >= 0) errs.push('Dot confides in an observer');
  if (offered('gus').indexOf('sty_book') >= 0) errs.push('a firearms rule before its page');
  S.build = 'book'; if (offered('gus').indexOf('sty_book') >= 0) errs.push('Gus asks before the storage page is yours'); S.ever = { kn: { or: { nightstand: 3 } } }; if (offered('gus').indexOf('sty_book') < 0) errs.push('Gus does not ask once the page is yours'); S.build = 'observer';
  S.thDone['okafor:sty_observer'] = 3; const ins = S.insight || 0; I.tick(); I.tick(); if ((S.insight || 0) - ins !== 2 || out.award !== 15) errs.push('the observer\'s pay: insight ' + S.insight + ', RP ' + out.award);
  if (offered('okafor').indexOf('sty_observer') >= 0) errs.push('Okafor asks again'); if (offered('okafor').some((x) => /sty_hy/.test(x))) errs.push('a hybrid beat for a plain observer');
  S.buildHy = 'observer+talker'; if (offered('okafor').indexOf('sty_hy:observer+talker') < 0) errs.push('the Detective does not hear Okafor\'s end of it'); if (offered('hal').some((x) => /sty_hy/.test(x))) errs.push('another pair\'s beat');
  if (offered('dot').indexOf('sty_talker') < 0) errs.push('a hybrid talker is not confided in');
  S.thDone['okafor:sty_hy'] = 4; const a0 = out.award; I.tick(); const pid = ST.pageId('okafor', 'hy'); if (out.award - a0 !== 35 || !S.lore['chr:' + pid] || !LORE.some((e) => e.id === pid)) errs.push('the hybrid beat paid nothing');
  // an explorer's page
  S.build = 'explorer'; S.thDone['sam:sty_explorer'] = 4; I.tick(); if (!S.lore['chr:' + ST.pageId('sam', 'explorer')]) errs.push('the explorer got no page');
  // inside: the library's directory table, found, gives the page (and Okafor's observer more)
  const ins1 = S.insight; S.found = { 'in:0:cenlib:77:1': 1 }; I.tick(); if (!S.lore['chr:sty_lib_dir'] || S.insight !== ins1 + 1) errs.push('the directory table inside paid nothing');
  const { PLANS, BYNAME } = await mod('interiors.js'); if (BYNAME['Central Library'] !== 'cenlib' || (PLANS.cenlib.plan.join('').match(/\*/g) || []).length !== 3 || PLANS.cenlib.plan.some((r) => r.length !== 20)) errs.push('the library plan');
  // the car
  const C = { build: 'driver', ctHeard: {} }; if (ST.carStory(C, 'walsh', 2)) errs.push('a style word before the partner\'s first story'); C.ctHeard.walsh0 = 1; const cs = ST.carStory(C, 'walsh', 2);
  if (!cs || cs.sty !== 'walsh:driver') errs.push('Walsh has no word for a driver'); else { ST.carTold(C, cs.sty, 2); if (ST.carStory(C, 'walsh', 2) || ST.carStory(C, 'park', 2)) errs.push('two style words in a shift'); C.build = 'talker'; if (!ST.carStory(C, 'walsh', 3) || ST.carStory(C, 'walsh', 3).sty !== 'walsh:talker') errs.push('the next style next shift'); C.build = 'driver'; if (ST.carStory(C, 'walsh', 3)) errs.push('Walsh repeats the driver word'); }
  if (errs.length) { console.log('FAIL tstyletalk\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tstyletalk: six styles in five districts, hybrids, partners'); console.log('no errors');
})().catch((e) => { console.log('FAIL tstyletalk', e); process.exit(1); });
