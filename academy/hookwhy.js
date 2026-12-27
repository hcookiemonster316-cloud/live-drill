// Every hook answers why the cadet cares (journey rec 65), and five hook types, mixed on purpose (rec 64). Each side
// case (story.js SIDE and sidequests.js SIDE2) gets its type (patron: a regular asks; faction: a group or the
// department; rumor: you heard it first; personal: through someone you know; happenstance: you stumbled on it; call: a
// call that turns into a case) and one line on why it's yours, said as your own thought right before you take it or
// leave it. Applied once when hooks2.js loads (lazy), by adding the line to each case's offer, so the boot files don't
// grow. The type is kept on the case (q.hookType) for the case board and the How to Play page. tsgtcivil checks that
// every case has both and that every district has all six types.
import { SIDE } from './story.js';
import { SIDE2 } from './sidequests.js';
export const TYPES = ['patron', 'faction', 'rumor', 'personal', 'happenstance', 'call'];
export const WHY = {
  wallet: ['patron', 'Dot pours your coffee every shift. She asked you first.'],
  clock: ['personal', 'The depot clock is the city\'s oldest record. Okafor picked you.'],
  ghostcar: ['rumor', 'Earl has told the whole counter about this car.'],
  ruth: ['patron', 'Ruth writes down your car number every time you pass.'],
  gameday: ['call', 'Every unit is at the stadium. Today that means you.'],
  garden: ['personal', 'Mrs. Benoit feeds half your beat. Somebody is scaring her.'],
  lunch: ['happenstance', 'The break room is on your walk-through. You saw the note.'],
  whistle: ['rumor', 'Half the midnight calls here are about that whistle.'],
  exhibit: ['patron', 'The trial starts at nine. The clerk asked for the beat officer.'],
  pike: ['personal', 'Pike is your classmate. A rejected report follows him.'],
  pigeons: ['patron', 'Pruitt retired from your squad. He still thinks he\'s on it.'],
  deadair: ['faction', 'That dead spot is on a block you walk at night.'],
  nightowl: ['patron', 'Hank drives your beat\'s night bus. He notices who\'s missing.'],
  spokes: ['call', 'The bike theft reports from Bayfront Tower keep landing on you.'],
  overdue: ['happenstance', 'A book from 1987, from the years the city lost.'],
  corner: ['faction', 'Both men work your beat, and both want you on their side.'],
  shoptalk: ['rumor', 'The rumor is about seniors on your beat.'],
  fakepage: ['faction', 'Someone is taking money in your department\'s name.'],
  gloves: ['rumor', 'If the grudge spills out, it spills onto your street.'],
  sockbandit: ['happenstance', 'Spin City is on your loop. The sock sign made you laugh.'],
  forgery: ['patron', 'Rosa\'s regulars are the ones getting the forged scripts.'],
  kickflip: ['personal', 'The skaters wave at your car. They asked for you.'],
  bubbles: ['faction', 'Somebody used a police league\'s name to scam kids.'],
  wallwords: ['call', 'The threats are on a shop you pass every shift.'],
  ring: ['happenstance', 'The wedding is on your beat, and you\'re the officer here.'],
  donutstake: ['patron', 'Tony keeps a box for the night shift. Someone tries his door.'],
  adrift: ['patron', 'Captain Hal radioed for you, not the harbor master.'],
  fenceline: ['faction', 'Both neighbors have called the police on each other, twice.'],
  smoke: ['call', 'Smoke on Cypress Lane, and you\'re first on scene.'],
  gator: ['call', 'A daycare is on the other end of the line.'],
  hardknock: ['personal', 'The chaplain asked for the officer who knows that street.'],
  signs: ['faction', 'The parents and the school both want an officer they trust.'],
  biscuit: ['happenstance', 'A wet dog followed you down the dock.'],
  marketday: ['rumor', 'The market vendors keep asking each other about Mrs. Lin.'],
  crywolf: ['patron', 'Every one of those alarms is a call in your district.'],
  noseknows: ['call', 'A teen is missing, and his backpack is on your beat.'],
  copper: ['faction', 'Stolen copper is turning the lights off on your streets.'],
  retire: ['personal', 'Big Mo waves at every cruiser on the mill road.'],
  keys: ['patron', 'The foreman asked for whoever patrols the gate.'],
  seals: ['faction', 'A broken evidence seal can sink a case your squad made.'],
  nighttrain: ['rumor', 'The yard crews say kids ride the night freight. Somebody will fall.'],
  fizz: ['call', 'The alarm is on your beat, and the door is open.'],
  walkin: ['happenstance', 'He walked up to you, of all the uniforms on the plaza.'],
  propbag: ['faction', 'Money missing from a property bag puts the department on trial.'],
  juryduty: ['rumor', 'The scam callers use an officer\'s name.'],
  otherside: ['personal', 'The arrest was on your shift. Your account is part of it.'],
  orderup: ['happenstance', 'You came in for lunch. So did two lawyers.'],
  secondchance: ['patron', 'His probation officer asked for the beat officer.'],
  exhibitb: ['happenstance', 'The courthouse cat picked you, out of everybody on the steps.'],
  transport: ['call', 'The deputies are short a car, and the sergeant offered you.'],
  odell: ['rumor', 'He says it to everyone. Today he says it to you.'] };
export const cases = () => SIDE.concat(SIDE2.filter((q) => !SIDE.includes(q)));
export function applyWhy() { let n = 0; for (const q of cases()) { const w = WHY[q.id]; if (!w || q._why || !Array.isArray(q.offer)) continue; q._why = 1; q.hookType = w[0]; q.offer.push(['@think', w[1]]); n++; } return n; }
