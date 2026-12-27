// Builds tests/map.json: for each game module, the regression tests that exercise it.
// A test exercises a module when it reaches that module's object through window.__pc (pc.TG, __pc.FIN, ...), imports
// or names the module's file, or is listed for it in EXTRA below. `tests/run.sh changed` uses the map to pick tests.
// Run it again after adding a test: node tests/mkmap.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = path.join(ROOT, 'academy');
const game = fs.readFileSync(path.join(A, 'game.js'), 'utf8');
// install function -> file, from game.js's imports
const fnFile = {}; for (const m of game.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\/([^']+)'/g)) m[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()).forEach((n) => { if (n) fnFile[n] = m[2]; });
// host object name -> file (const TG = installTogether(...))
const objFile = {}; for (const m of game.matchAll(/\b([A-Z][A-Za-z0-9_]*)\s*=\s*(install[A-Za-z0-9]+)\(/g)) if (fnFile[m[2]]) objFile[m[1]] = fnFile[m[2]];
// a few things a test reaches without a host object, or by what it does
const EXTRA = {
  'tmates': ['mates.js'], 'tmates2': ['mates2.js', 'mates.js'], 'tmates3': ['mates3.js', 'mates.js'], 'tmates4': ['mates4.js'], 'tmates5': ['mates5.js'], /* mech-v: node imports by bare name */
  'ttalearc': ['tales4.js', 'tales4h.js', 'arcs.js', 'cliff.js'], 'tfacfolk': ['facfolk.js', 'rewards.js', 'factions.js', 'arcs.js'], 'tclimaxcue': ['scoredata.js', 'score.js', 'music.js'], 'tdistorder': ['cliff.js', 'arcs.js', 'story.js', 'sagas.js'], 'tchorder': ['story.js', 'mainx.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js', 'arcs.js'], 'tarcsets': ['arcsets.js', 'storycine.js', 'arcs.js', 'tales4.js'], 'tcrewtalk': ['crewtalk.js', 'facfolk.js', 'fronts.js', 'cliff.js', 'factions.js'], 'ttalearcs': ['tales4.js', 'tales4h.js', 'arcs.js', 'cliff.js'],
  'tmechk2': ['desk.js', 'mechb.js', 'casechain.js', 'rumors.js', 'mechk.js'], 'tmechk': ['mechk.js', 'skid.js', 'hitrun.js', 'casings.js', 'investigate.js', 'epic.js', 'builds.js'],
  'tqual': ['qual.js', 'mechb.js'], 'trebind': ['keymap.js', 'polish.js', 'fullmap.js'], 'tkbplay': ['keymap.js', 'splash.js', 'lorecard.js', 'items.js', 'epic.js', 'offtime.js'], 'tmechb': ['mechb.js', 'patrolcalls.js', 'witness.js', 'callplay.js', 'footchase.js', 'deesc.js', 'path.js', 'court.js', 'recall.js', 'learn.js', 'fronts.js', 'judge.js'], 'trecon': ['epic.js', 'mechb.js', 'skid.js', 'hitrun.js'],
  'trewrite': ['story.js', 'mainx.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js', 'sidequests.js', 'sidex.js', 'act2.js', 'sagas.js', 'friends.js', 'friends2.js', 'friends3.js', 'friendsx.js', 'variety.js', 'callvoice.js', 'talkvoice.js', 'lassiter.js'], 'tcerts': ['certs.js'], 'tfallout': ['fallout.js'], 'tflags': ['fallout.js'], 'trecap': ['recap.js'], 'tcallvoice': ['callvoice.js'], 'tdcast': ['districts.js'], 't58': ['ngplus.js'],
  't91': ['decide.js', 'vodata.js'], 't93': ['decide.js', 'ch5data.js'], 'tvo': ['vodata.js', 'learn.js'], 'tsq': ['together.js', 'learn.js'],
  'tpart': ['partners.js', 'variety.js'], 'tmood': ['mood.js', 'music.js', 'score.js'], 'tdecor': ['rewards.js', 'interiors.js'], 'tbike': ['world.js'],
  'thands': ['handson.js'], 'treport': ['handson.js', 'polish.js'], 'techo': ['echoes.js'], 'tways': ['ways.js', 'sidequests.js'], 'tspecial': ['special.js'],
  'tunitcalls': ['unitcalls.js', 'fronts.js', 'radiolife.js'], 'ttruths': ['truths.js', 'arcs.js', 'story.js', 'cityhist.js', 'origins.js', 'timeline.js', 'cliff.js', 'rumors.js'], 'tfronts': ['fronts.js', 'casefile.js', 'patrolcalls.js'], 'tnodes': ['nodes.js', 'story.js', 'mainx.js', 'recap.js', 'casefile.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js'], 'ttale': ['tale_fire.js', 'tale_hour.js', 'tale_staged.js', 'tale.js'], 'tcold': ['coldcases.js', 'unitcalls.js', 'casefile.js'], 'tnodes2': ['nodes.js', 'story.js', 'lassiter.js', 'lives.js'], 'tunitcalls2': ['unitcalls.js'], 'trecall': ['recall.js', 'cues.js'], 'tradio': ['radiolife.js', 'radioafter.js'], 
  'tcoalition': ['coalition.js', 'groups.js', 'truths.js', 'fronts.js'], 'tfriction': ['powers.js', 'partners.js'], 'tmediate': ['mediate.js', 'mediated.js', 'cliff.js', 'truths.js', 'rooms.js', 'groups.js', 'neutral.js'], 'tporch': ['porchwatch.js', 'cliff.js', 'truths.js', 'rooms.js'], 'tstakes': ['stakes.js', 'fronts.js', 'truths.js'],
  'tneutral': ['neutral.js', 'neutrald.js', 'cliff.js', 'truths.js', 'rooms.js', 'contest.js', 'powers.js'], 'telection': ['election.js', 'cliff.js', 'truths.js', 'rooms.js', 'fronts.js', 'neutral.js'], 'tcontest': ['contest.js', 'cliff.js', 'rooms.js', 'powers.js', 'truths.js'], 'tsheriff': ['sheriff.js', 'powers.js', 'cliff.js', 'rooms.js', 'truths.js', 'tale.js', 'powerline.js'], 'tstreetpay': ['porchwatch.js', 'mediate.js', 'election.js', 'act2.js', 'data.js', 'contest.js'], 'taround': ['aroundtown.js', 'lives.js', 'cliff.js', 'rooms.js', 'truths.js', 'data.js'], 'tpowerline': ['powerline.js', 'powerlined.js', 'powers.js', 'powerturn.js', 'cliff.js', 'rooms.js', 'truths.js', 'neutral.js', 'contest.js', 'mediate.js', 'election.js'],
  'taftertalk': ['aftertalk.js', 'styletalk.js', 'truths.js'], 'tpowers': ['powers.js', 'powerturn.js', 'cliff.js', 'truths.js', 'rooms.js', 'courts.js', 'casefile.js'], 'tcrewcourt': ['crewcourt.js', 'crewcourtd.js', 'cliff.js', 'truths.js', 'rooms.js', 'courts.js', 'playstyle.js', 'powers.js'], 'tevenings': ['evenings.js', 'styletalk.js', 'truths.js', 'cliff.js', 'rooms.js', 'interiors.js'], 'trooms': ['rooms.js', 'heirs.js', 'redeem.js', 'interiors.js', 'truths.js'], 'tredeem': ['redeem.js', 'rooms.js'], 'theirs': ['heirs.js', 'rooms.js'],
  'topus': ['score.js', 'brief.js', 'sw.js'], 'tcalltone': ['calltone.js'], 'tthink': ['thinkcall.js', 'cadet.js'], 'tcallx': ['callx.js', 'citizens.js'], 'tclose': ['closeouts.js', 'ways.js'], 'tclosing': ['closings.js', 'storycine.js'], 'tnightlayers': ['nightlayers.js', 'game.js'], 'tres': ['game.js'], 'tgradefuse': ['game.js'], 'tgpucity': ['gpu2d.js', 'glpost.js', 'game.js'], 'tquestrp': ['game.js', 'story.js', 'sidequests.js', 'learn.js'], 'tunitfind': ['units.js', 'game.js'], 'tpass3': ['game.js', 'world.js', 'echoes.js', 'rewards.js', 'epic.js'], 'tconvo': ['convo.js', 'talkvoice.js', 'cartalk.js'], 'tspeedcard': ['playtest.js', 'game.js'], 'tbudget': ['index.html', 'game.js', 'world.js', 'mood.js', 'storycine.js', 'interiors.js'], 'ttalkvoice': ['talkvoice.js', 'data.js', 'people2.js'], 'tarc': ['shiftarc.js'], 'tready': ['path.js', 'learn.js'], 'tunlock': ['vodata.js', 'learn.js'], 'tdrill': ['drills.js', 'world.js', 'feel.js'], 't77': ['score.js', 'scoredata.js'], 'tglpost': ['glpost.js', 'game.js']
};
const files = fs.readdirSync(__dirname).filter((f) => /^t[0-9a-z]+\.js$/.test(f) && f !== 'mkmap.js');
const map = {};
for (const f of files) {
  const t = f.replace(/\.js$/, ''), src = fs.readFileSync(path.join(__dirname, f), 'utf8'), hit = new Set(EXTRA[t] || []);
  for (const m of src.matchAll(/\.([A-Z][A-Za-z0-9_]*)\b/g)) if (objFile[m[1]]) hit.add(objFile[m[1]]);
  for (const m of src.matchAll(/academy\/([a-z0-9]+\.js)(?![a-z])/g)) hit.add(m[1]);
  for (const h of hit) (map[h] = map[h] || []).push(t);
}
for (const k of Object.keys(map)) map[k].sort();
const out = { note: 'Built by tests/mkmap.js. Module -> regression tests that exercise it. Core files (see run.sh) always add the quick set.', map: Object.fromEntries(Object.keys(map).sort().map((k) => [k, map[k]])) };
fs.writeFileSync(path.join(__dirname, 'map.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(map).length + ' modules mapped from ' + files.length + ' tests');
