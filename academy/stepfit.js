// A story step's question fits the step (owner's screenshot, 2026-12-20: asking Dot about the fire behind the Night Owl,
// the "Your call" card in her name asked for the steps of backing up a patrol car). A step is tagged from its own words
// (the goal, the place, who is there and what they say); a fact is tagged from its stem, answer and explanation. A fact
// is asked in the scene, in the speaker's voice, only when it shares a topic with the step. Facts that don't fit are not
// put in a witness's mouth: they are gone over afterwards, from class, by the sergeant over the radio. The course can be
// about driving or firearms while the story is about a fire; the story never pretends otherwise.
// Loop: the story (take the case, choose) and the fact gates that open it (learn.js). Reads the step and the facts;
// feeds playStepQ in game.js and tests/tstepfit.js. Cheap: a few regex tests per step.
export const TOPICS = [
  ['fire', /\b(fires?|smoke|smoky|burn\w*|flames?|arson|extinguish\w*|lawnmower|gasoline|accelerant|sprinkler|hydrant)\b/i],
  ['scene', /\b(scene|evidence|photograph\w*|witness\w*|statements?|interview\w*|canvass\w*|notes?|notebook|observ\w*|describ\w*|report\w*)\b/i],
  ['vehicle', /\b(vehicles?|cars?|driv\w*|brak\w*|steer\w*|reverse|backing|back up|traffic|crash\w*|collision|roads?|lanes?|speed\w*|turn signal|intersection|patrol car|cornering|skid\w*|tires?)\b/i],
  ['firearm', /\b(guns?|pistols?|firearms?|handguns?|rifles?|holster\w*|trigger|muzzle|ammunition|ammo|rounds?|range|sights?|reload\w*|malfunction\w*|squib|magazine|cartridge\w*|chamber\w*)\b/i],
  ['force', /\b(force|arrest\w*|resist\w*|776\.\d+|deadly|handcuff\w*|custody|detain\w*|restrain\w*)\b/i],
  ['radio', /\b(radio|dispatch\w*|transmi\w*|call sign|key up)\b/i],
  ['medical', /\b(injur\w*|medical|ems|first aid|bleed\w*|cpr|paramedic\w*|hospital|breath\w*|unconscious)\b/i],
  ['law', /\b(statutes?|warrants?|probable cause|search\w*|seiz\w*|miranda|rights|lawful\w*|illegal\w*|charge[sd]?|court)\b/i],
  ['night', /\b(dark|night|flashlight|light|lights|illuminat\w*|shadow\w*|glare)\b/i],
  ['storage', /\b(stor(e|age|ed)|lock\w*|safe|minor|child\w*|kids?)\b/i]
];
const text = (x) => [].concat(x).filter((v) => typeof v === 'string').join(' ');
export const tagsOf = (t) => new Set(TOPICS.filter(([, re]) => re.test(t || '')).map(([k]) => k));
// a step's words: its goal, its place and what is said in it (not the choices' button text, which can name anything)
export const stepText = (st) => text([st.goal, st.at, st.title].concat((st.say || []).filter((l) => Array.isArray(l) && l[0] !== 'choice' && l[0] !== 'q').map((l) => l[1])));
export const factText = (q) => text([q && q.stem, q && q.fact, q && q.ex, q && q.text]);
// 'scene' is what every witness talk is about, so a fact needs a sharper match than that alone when the step has one
export function fits(stTags, q) { const ft = tagsOf(factText(q)); for (const k of ft) if (stTags.has(k) && (k !== 'scene' || ft.size === 1 || stTags.size === 1)) return true; return false; }
// split a step's facts: the ones asked in the scene (they fit), and the ones gone over afterwards from class
export function splitFacts(st, qs) { const tg = tagsOf(stepText(st)), mid = [], after = []; for (const q of qs) (q && fits(tg, q) ? mid : after).push(q); return { mid, after, tags: [...tg] }; }
