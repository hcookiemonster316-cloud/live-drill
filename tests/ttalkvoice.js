// every regular talks like themselves (owner's call, 2026-11-30): each one has every everyday slot in talkvoice.js, no
// two regulars share a line word for word, the {place} and {when} blanks are where the game fills them, and no line
// names another regular by first name alone (a name you haven't been told needs who they are). Runs without a browser.
(async () => { const errs = [];
  const { TALK } = await import('../academy/talkvoice.js'), { NPCS } = await import('../academy/data.js'), { NPCS2 } = await import('../academy/people2.js');
  const regs = [...NPCS, ...NPCS2].filter((n) => !n.cat), ids = new Set(regs.map((n) => n.id));
  for (const id of ids) { const t = TALK[id]; if (!t) { errs.push('no voice for ' + id); continue; }
    for (const k of ['joke', 'deflect', 'help', 'tip', 'bday', 'ask', 'today', 'story', 'wx']) if (!t[k]) errs.push(id + ' has no ' + k);
    for (const l of (t.tip || [])[0] || []) if (!/\{place\}/.test(l)) errs.push(id + ' tip has no {place}: ' + l); for (const l of (t.bday || [])[0] || []) if (!/\{when\}/.test(l)) errs.push(id + ' birthday has no {when}: ' + l); }
  const lines = (t) => [t.joke, t.deflect, t.help, t.tip, t.bday, t.today, t.story, t.wx, t.hi, ...(t.ask || []).map((a) => [a[0], ...a[1].map((x) => x[1])])].flat(3).filter((x) => typeof x === 'string');
  // 5 to 10 variations for every kind of response (owner's call, 2026-11-30): a regular with extra variants (talkmore.js)
  // must have at least five in every slot; the rest are counted toward the goal
  const { MORE } = await import('../academy/talkmore.js'), { VOICES } = await import('../academy/voices.js');
  const leaves = (t) => [['deflect', t.deflect], ['help', t.help], ['story', t.story], ['hi', [].concat((VOICES[t._id] || {}).hi || [], t.hi || [])], ['ask', t.ask], ...['joke', 'tip', 'bday', 'today', 'wx'].flatMap((k) => (t[k] || []).map((v, i) => [k + i, v]))];
  let full = 0; for (const id of ids) { const t = TALK[id]; if (!t) continue; t._id = id; const thin = leaves(t).filter(([, v]) => !v || v.length < 5).map(([k]) => k); if (!thin.length) full++; else errs.push(id + ' has fewer than 5 variants in: ' + thin.join(' ')); }
  console.log(full + ' of ' + ids.size + ' regulars have 5+ variants in every slot');
  const seen = new Map(); for (const id in TALK) for (const l of lines(TALK[id])) { const k = l.toLowerCase().replace(/[^a-z ]/g, ''); if (k.length < 12) continue; if (seen.has(k) && seen.get(k) !== id) errs.push('"' + l + '" is said by both ' + seen.get(k) + ' and ' + id); seen.set(k, id); }
  // a first name of another regular, said bare: needs who they are ("Hattie from the clerk's office")
  const first = new Map(); for (const n of regs) { const f = n.name.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Sgt\.|Coach|Captain|Father|Grandma|Old|Miss|Doña|Tía|Bait Shop|Trucker|Night Guard|Firefighter|Attorney|Bondsman|Clerk|Bailiff|Officer|Judge|DJ|Big)\s+/, '').split(' ')[0]; if (f.length >= 3) first.set(f, n.id); }
  const ok = /(from|of|at|in|up|down|the|old|our|my)\b[^.]{0,30}$/i;
  for (const id in TALK) for (const l of lines(TALK[id])) for (const [f, who] of first) { if (who === id) continue; const m = new RegExp('\\b' + f + '\\b').exec(l); if (!m) continue; const after = l.slice(m.index + f.length, m.index + f.length + 40); if (!/^,? (from|at|in|up|down|the|over|who|on)\b|^ ?\(|^, the /i.test(after) && !ok.test(l.slice(0, m.index).replace(/(Mr|Ms|Mrs|Dr|Sgt)\.\s*$/, ''))) errs.push(id + ' names ' + f + ' with no who: "' + l + '"'); }
  // your replies by tone (owner's call, 2026-11-30: situational choices that let the player play their own personality):
  // five of each tone for each kind of moment, and every regular reacts in their own words, five per tone
  const { PLAY, REACT, LIKE } = await import('../academy/talkreply.js'); let reacts = 0;
  for (const k in PLAY) for (const t of ['warm', 'curious', 'funny', 'straight']) if (!PLAY[k][t] || PLAY[k][t].length < 5) errs.push('your ' + t + ' replies to ' + k + ' have fewer than 5');
  for (const id of ids) { if (!LIKE[id]) errs.push(id + ' has no liked tones'); const r = REACT[id]; if (!r) { errs.push(id + ' has no tone reactions'); continue; } reacts++; for (const t of ['warm', 'funny', 'straight']) { if (!r[t] || r[t].length < 5) errs.push(id + ' reacts to ' + t + ' with fewer than 5'); for (const l of r[t] || []) { const k = l.toLowerCase().replace(/[^a-z ]/g, ''); if (k.length >= 12 && seen.has(k) && seen.get(k) !== id) errs.push('"' + l + '" is said by both ' + seen.get(k) + ' and ' + id); seen.set(k, id); } } }
  console.log(reacts + ' of ' + ids.size + ' regulars react to your tone in their own words');
  console.log(ids.size + ' regulars, ' + [...seen.keys()].length + ' lines checked');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
