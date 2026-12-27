import { ORIG } from './scoreorig.js';
// The Patrol City soundtrack, volume three: a cop-show jazz-funk band (Rhodes, clavinet, wah guitar, finger bass,
// horns, tenor sax, muted trumpet, vibes, a breakbeat kit) playing one theme, "Port Meridian". Every situation has two
// arrangements; there are three themes: "Port Meridian" (the main theme), "End of Watch" (the heart) and "All Units"
// (the action riff), each simple enough to hum. Arrangements of these themes (day patrol, night, indoors, story, side cases, en route, priority one, on scene,
// debrief, neighbors, marine), and every signal in the game (call accepted, case closed, promotion) is a piece of its
// hook, so players learn one tune and hear it everywhere. Each track has a form (intro, A, B, A again with a
// countermelody, outro) and is rendered ahead of time to a small MP3 (music/<id>.mp3) by tools/render-score.js.

// Catchy without wearing out: on the calm tracks the first A section only hints at the hook (its opening phrase with
// room around it, themeA1) and the full tune arrives in the second A, so the hook lands as a payoff, not a loop.
// melodies: "scale degree:beats", r = rest. Eight bars (32 beats) each.
const T = {
  hope: '0:1 2:1 4:2 5:1 4:1 2:2 1:1 2:1 4:4 r:2 4:1 5:1 7:2 6:1 5:1 4:2 2:1 4:1 5:4 4:2',
  sigh: '4:2 3:1 2:1 1:2 2:2 4:3 r:1 2:2 1:1 0:1 -1:2 0:2 1:2 2:1 4:1 2:4 r:4',
  strut: '0:.5 2:.5 4:.5 5:.5 4:1 2:1 r:1 0:.5 2:.5 4:1 5:1 7:2 6:.5 5:.5 4:1 2:1 r:1 4:.5 5:.5 7:1 9:1 7:2 5:1 4:1 2:2 0:4 r:5',
  march: '0:1.5 0:.5 4:2 4:1.5 5:.5 4:2 2:1.5 4:.5 7:3 r:1 7:1.5 6:.5 5:2 4:1.5 2:.5 4:2 5:1 4:1 2:1 1:1 0:4 r:2',
  cradle: '4:3 2:1 4:2 7:2 6:3 5:1 4:4 2:3 1:1 2:2 4:2 1:6 r:2',
  moon: '7:2 r:1 6:1 4:3 r:1 2:2 4:2 5:4 4:2 r:2 7:2 9:1 7:1 6:2 4:2 2:4',
  alarm: '0:.5 0:.5 3:.5 0:.5 4:.5 0:.5 3:.5 2:.5 0:.5 0:.5 3:.5 0:.5 5:1 4:1 0:.5 0:.5 3:.5 0:.5 4:.5 0:.5 3:.5 2:.5 7:2 6:1 5:1 4:2 3:1 2:1 4:4 5:2 4:2 3:1 2:1 0:2',
  answer: '2:1 2:1 4:2 r:4 4:1 4:1 5:2 r:4 7:1 6:1 5:1 4:1 2:2 4:2 5:2 4:1 2:1 1:4',
  soul: '4:1 5:1 7:1.5 5:.5 4:1 2:1 4:2 r:1 2:1 4:1 5:1.5 4:.5 2:1 0:1 2:3 r:1 4:1 7:1 9:2 7:1 5:1 4:2 2:1 4:1 0:3',
  shanty: '0:1 4:1 4:1 4:2 2:1 4:1 5:1 7:3 r:1 7:1 5:1 4:1 2:2 0:1 1:1 2:3 r:1 0:1 4:1 4:1 4:2 7:1 6:1 5:1 4:1',
  creep: '0:2 -1:1 0:1 2:2 1:2 0:2 -2:2 -1:4 4:2 3:1 4:1 5:2 4:2 3:2 2:2 1:4',
  skip: '4:.5 4:.5 5:.5 4:.5 2:1 0:1 2:.5 2:.5 4:.5 2:.5 1:2 r:1 1:.5 2:.5 4:1 5:1 7:1 5:1 4:2 2:1 4:1 5:.5 4:.5 2:.5 1:.5 0:3 r:1 4:.5 5:.5 7:1 5:1 4:1 2:1 0:3',
  porch: '2:2 4:1 2:1 0:2 r:2 2:1 4:1 5:2 4:4 5:2 7:1 5:1 4:2 2:2 4:1 2:1 1:2 0:4',
  tide: '0:3 4:1 7:4 6:2 4:2 5:4 4:3 2:1 4:4 0:2 1:2 2:4'
};

// the main theme, "Port Meridian": a hook that climbs the minor pentatonic and falls back, then a bridge that reaches up
const JT = {
  // the hook, "Port Meridian": a long A that leaps up to D and spins a quick C-D-C triplet turn, then a dotted G-A that
  // drops to E and settles on D. The call comes back and climbs (C-D, F, E-D) to the peak, a held high A that tumbles
  // down; a B-C lean, a chromatic G# that pulls into A; a low run up from C with a triplet fall (G-F-E), and home through
  // a low B to D. Dotted rhythms, triplets, long holds and quick pickups across an octave and a half: still hummable in
  // two-bar breaths, but nothing else in the game sounds like it.
  main: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 3:3/4 4:1/4 1:1 0:2 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1/2 5:1/2 6:3/4 7:1/4 9:3/2 8:1/2 7:1 11:3/2 10:1/2 9:1/2 8:1/2 7:1 5:3/4 6:1/4 4:1 3#:1/2 4:3/2 -1:1/2 0:1/2 2:1/2 4:1/2 3:1/3 2:1/3 1:1/3 2:1 1:3/2 -2:1/2 0:2',
  // the bridge reaches up in long notes, then falls back to the hook's last note
  bridge: '7:3 6:1 4:4 3:3 4:1 6:4 7:3 9:1 7:2 6:2 4:4 r:4',
  // the hook at half speed, for quiet scenes
  calm: '4:3 7:1 6:2/3 7:2/3 6:2/3 4:2 3:3/2 4:1/2 1:2 0:4 4:3 7:1 6:2/3 7:2/3 6:2/3 4:1 5:1 6:3/2 7:1/2 9:3 8:1 7:2',
  // theme two, "End of Watch": the heart. It starts high and sighs down, then reaches back up (night, story, debrief)
  heart: '7:1.5 6:.5 4:2 2:2 3:2 7:1.5 6:.5 4:2 6:1 7:1 9:2 9:1.5 7:.5 6:2 4:2 3:2 2:1 3:1 4:2 0:4',
  // theme three, "All Units": the action riff, low and punchy, that kicks up at the end (calls and pursuits)
  units: '0:.5 0:.5 3:.5 0:.5 4:1 r:.5 3:.5 6:.5 4:.5 3:.5 0:.5 r:2 0:.5 0:.5 3:.5 0:.5 4:1 r:.5 6:.5 7:1 6:.5 4:.5 r:2 7:.5 7:.5 6:.5 4:.5 6:1 r:.5 4:.5 3:.5 2:.5 3:.5 4:.5 r:2 0:.5 0:.5 3:.5 0:.5 4:1 r:.5 3:.5 0:2 r:2',
  // altered versions for what's happening: just the opening idea with space around it (tension, waiting), the heart
  // theme broken off the same way, and the action riff slowed to half speed (a standoff)
  frag: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 3:3/4 4:1/4 1:1 0:2 r:8 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1/2 5:1/2 6:3/4 7:1/4 9:3/2 8:1/2 7:1 r:8',
  heartFrag: '7:1.5 6:.5 4:2 2:2 3:2 r:8 7:1.5 6:.5 4:2 6:1 7:1 9:2 r:8',
  unitsHalf: '0:1 0:1 3:1 0:1 4:2 r:1 3:1 6:1 4:1 3:1 0:1 r:4 0:1 0:1 3:1 0:1 4:2 r:1 3:1 0:4 r:4',
  // the hook in a hurry, for pursuits. At speed the ornaments would smear, so this is the tune's skeleton: the same
  // shape and the same peak without the triplet turns and dotted pickups (the main version carries those at walking
  // tempo, and the half-speed version lets them breathe), so the melody sounds right fast, slow and in between
  chaseB: '4:3/4 7:1/4 6:1/2 4:1/2 3:1/2 1:1/2 0:1 4:3/4 7:1/4 6:1/2 5:1/2 6:1/2 9:3/4 8:1/4 7:1/2 11:1 9:1/2 7:1/2 5:1/2 4:1/2 3#:1/2 4:1/2 -1:1/2 2:1/2 4:1/2 2:1/2 1:1 0:1 4:3/4 7:1/4 6:1/2 4:1/2 3:1/2 1:1/2 0:1 4:3/4 7:1/4 6:1/2 5:1/2 6:1/2 9:3/4 8:1/4 7:1/2 r:8'
};
// themes born from the hook (each opens with the hook's leap and turn, or the heart theme), for the districts, units and shifts
const SUB = {
  square: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 5:1 4:1 2:1 4:1 6:3/2 9:1/2 8:1/3 9:1/3 8:1/3 6:1 7:2 9:1 7:1 8:1 7:1 6:1 4:1 5:1/2 4:1/2 2:1 4:2 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 1:1 2:1 0:2',
  corner: 'r:1/2 4:1 7:1/2 6:1/2 4:1/2 3:1 2:1/2 0:1 r:1/2 2:1/2 3:1/2 4:1 r:1/2 4:1 7:1/2 6:1/2 4:1/2 3:1 7:1/2 9:1 7:1/2 6:1/2 4:1/2 6:1 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 3:1/2 2:1/2 0:1 2:1/2 3:1/2 4:1 -1:1/2 0:1/2 2:1/2 4:1/2 3:1 2:1/2 1:1/2 0:4',
  rail: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 3:1 2:1 0:2 3:3/2 6:1/2 5:1/3 6:1/3 5:1/3 3:1 2:1 0:1 -1:2 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 6:1 4:1 3:2 2:1 3:1 2:1 0:1 0:4',
  longroad: '4:3 7:1 6:2/3 7:2/3 6:2/3 4:2 3:3 2:1 0:4 r:2 4:1 7:1 6:2 4:2 3:1 2:1 1:1 -1:1 0:4',
  bounce: '4:1/2 4:1/2 7:1/2 6:1/2 4:1 2:1 3:1/2 4:1/2 1:1 0:2 4:1/2 4:1/2 7:1/2 6:1/2 4:1 5:1 6:1/2 7:1/2 9:1 7:2 9:1/2 9:1/2 8:1/2 7:1/2 6:1 4:1 5:1/2 6:1/2 4:1 3#:1/2 4:3/2 2:1/2 3:1/2 4:1/2 2:1/2 1:1 2:1 0:4',
  tideline: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 4:1 5:1 7:2 2:3/2 5:1/2 4:1/3 5:1/3 4:1/3 2:1 2:1 3:1 4:2 7:2 6:1 5:1 4:2 2:1 1:1 0:1 2:1 4:1 2:1 0:4',
  inM: 'r:16 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 r:4 4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1 1:4',
  outM: '4:3 7:1 6:2/3 7:2/3 6:2/3 4:2 0:8 r:16',
  inH: 'r:16 7:3/2 6:1/2 4:2 r:4 7:3/2 6:1/2 4:1 6:1 7:4',
  outH: '7:3 6:1 4:4 3:4 0:4 r:16'
};
// more melodies: every district, unit and shift, and the second arrangement of several situations, has a tune of its own.
// The hook still opens or closes most of them (intros, outros, B sections), so the score stays one family.
const MEL = {
  // the block party: a horn call answered by the street, then the call again an octave up, and it lands home
  party: '4:1/2 4:1/2 5:1/2 7:1 5:1/2 4:1 2:1 4:1/2 2:1/2 0:2 0:1/2 2:1/2 4:1 5:1/2 4:1/2 2:1 r:1/2 4:1/2 5:1 4:2 7:1/2 7:1/2 9:1/2 11:1 9:1/2 7:1 5:1 7:1/2 6:1/2 4:2 5:1/2 4:1/2 2:1 4:1/2 5:1/2 4:1 2:1/2 1:1/2 0:3',
  founders: '0:1 4:1 7:3/2 6:1/2 5:1 4:1 2:2 3:1 5:1 8:3/2 7:1/2 6:3 r:1 7:1/2 8:1/2 9:1 7:1 5:1 6:1/2 7:1/2 8:1 6:1 4:1 5:1 3:1 4:1/2 2:1/2 1:1 0:3 r:1',
  cornerstore: 'r:1/2 2:1/2 3:1/2 4:1 2:1/2 0:1 2:1/2 3:1/2 2:1/2 0:1/2 -1:1 0:1 r:1/2 2:1/2 3:1/2 4:1 6:1/2 7:1 6:1/2 4:1/2 3:1 4:2 7:1 6:1/2 4:1/2 6:1 4:1 3:1/2 4:1/2 3:1/2 2:1/2 0:2 2:1 3:1 4:1/2 6:1/2 4:1 2:1/2 0:1/2 0:3',
  riverpark: '2:1 4:1 9:2 8:1 7:1 4:2 5:1 6:1 7:3/2 4:1/2 5:4 2:1 4:1 9:3/2 11:1/2 10:1 9:1 7:2 8:1/2 7:1/2 6:1 5:1 3:1 4:4',
  railyard: '0:3/4 0:1/4 3:1 2:1/2 0:1/2 -1:1 0:3/4 0:1/4 3:1 5:1 4:1 0:3/4 0:1/4 3:1 2:1/2 0:1/2 -2:1 -1:2 r:2 7:1 6:1 5:1/2 4:1/2 3:1 4:1 2:1 3:2 5:1/2 4:1/2 3:1/2 2:1/2 1:1 2:1 0:4',
  darkroad: '4:2 3:1 2:1 1:3 r:1 4:3/2 5:1/2 6:1 4:1 7:4 6:1 5#:1 6:2 4:2 2:2 3:1 2:1/2 1:1/2 -1:2 0:4',
  stackup: '0:1/2 0:1/2 0:1/2 3:1/2 4:2 3:1/2 3:1/2 3:1/2 2:1/2 0:2 0:1/2 0:1/2 0:1/2 3:1/2 4:1 6:1 7:3 r:1 7:1/2 6:1/2 4:1 6:1/2 4:1/2 3:1 4:1/2 3:1/2 2:1 3:2 2:1/2 3:1/2 4:1/2 6:1/2 7:1 6:1 7:4',
  gooddog: '4:1/2 6:1/2 7:1/2 6:1/2 4:1 2:1 3:1/2 4:1/2 2:1/2 1:1/2 0:2 4:1/2 6:1/2 7:1/2 9:1/2 8:1 7:1 6:2 r:2 7:1/2 7:1/2 6:1/2 4:1/2 6:1/2 6:1/2 4:1/2 2:1/2 3:1/2 3:1/2 2:1/2 0:1/2 2:2 4:1/2 2:1/2 4:1/2 6:1/2 7:1 9:1 7:4',
  talkdown: '7:3 6:1 4:2 5:2 6:3 4:1 2:4 3:2 4:1 5:1 6:2 7:2 5:3/2 4:1/2 3:1 1:1 0:4',
  channel: '0:3/2 2:1/2 4:1 7:1 6:3/2 4:1/2 5:2 4:3/2 2:1/2 0:1 2:1 1:3 r:1 0:3/2 2:1/2 4:1 7:1 9:3/2 8:1/2 7:2 6:1 4:1 5:1 1:1 0:4',
  checkin: '2:1 3:1 4:2 4:1 5:1 4:2 7:1 6:1 5:1 4:1 3:3 r:1 2:1 3:1 4:3/2 2:1/2 1:1 2:1 0:2 4:1 5:1 6:1 5:1 4:4',
  overpass: '4:1 4:1/2 5:1/2 7:1 4:1 6:1 5:1 4:2 2:1 2:1/2 3:1/2 4:1 2:1 1:2 0:2 7:1 7:1/2 8:1/2 9:1 7:1 6:1 5:1 4:2 5:1/2 4:1/2 2:1 3:1 1:1 0:4',
  coldcase: 'r:1 0:1/2 2:1/2 3:2 r:1 2:1/2 3:1/2 5:2 4:1 3:1 2:1 1:1 2:3 r:1 7:3/2 6:1/2 5:1 4:1 3:3/2 2:1/2 1:2 0:1 1:1 2:1 -1:1 0:4',
  hallpass: '0:1/2 2:1/2 4:1/2 2:1/2 4:1 7:1 5:1/2 4:1/2 2:1 0:2 1:1/2 3:1/2 5:1/2 3:1/2 5:1 8:1 7:2 r:2 7:1/2 5:1/2 7:1/2 9:1/2 8:1 7:1 5:1/2 4:1/2 2:1/2 4:1/2 5:2 4:1/2 2:1/2 1:1/2 2:1/2 4:1 1:1 0:4',
  firstlight: '0:2 4:2 7:3 6:1 5:1 4:1 3:1 4:1 2:4 0:1 2:1 4:1 7:1 9:2 8:1 7:1 5:1 6:1 4:1 2:1 0:4',
  swingshift: '4:1/2 3:1/2 2:1/2 0:1/2 2:1 4:1 6:3/2 4:1/2 3:2 2:1/2 3:1/2 4:1/2 6:1/2 7:1 6:1 4:3 r:1 7:1/2 6:1/2 4:1/2 3:1/2 4:1 6:1 7:3/2 9:1/2 7:2 6:1/2 4:1/2 3:1/2 2:1/2 1:1 2:1 0:4',
  graveyard: '4:3 2:1 3:2 1:2 0:3/2 1:1/2 2:1 4:1 3:4 6:3 5:1 4:2 2:2 3:1 2:1 1:1 -1:1 0:4',
  coffee: '7:1/2 6:1/2 4:1 2:1/2 4:1/2 6:1 7:1 9:1 7:2 6:1/2 4:1/2 2:1 1:1/2 2:1/2 4:1 2:2 r:2 0:1/2 2:1/2 4:1/2 6:1/2 7:1 6:1 4:1/2 6:1/2 4:1/2 2:1/2 4:2 6:1/2 7:1/2 6:1/2 4:1/2 2:1 1:1 0:4',
  streetlamps: '2:3/2 4:1/2 5:2 4:1 2:1 0:2 2:3/2 4:1/2 7:2 6:3 r:1 5:1 6:1 7:1 9:1 8:2 7:2 6:1 5:1 4:1 2:1 0:4',
  records: 'r:2 4:1 3:1 2:2 r:2 r:2 5:1 4:1 3:2 r:2 2:1 3:1 4:1 6:1 5:3 r:1 4:1 3:1 2:1 1:1 0:4',
  legwork: '0:1/2 r:1/2 2:1/2 r:1/2 3:1/2 4:3/2 3:1/2 2:1/2 0:1 -1:2 0:1/2 r:1/2 2:1/2 r:1/2 3:1/2 6:3/2 4:3 r:1 7:1/2 6:1/2 4:1/2 3:1/2 4:1/2 6:1/2 7:1 6:2 4:2 3:1/2 2:1/2 0:1/2 2:1/2 3:1 1:1 0:4',
  porch: '4:1 5:1 7:3/2 5:1/2 4:1 2:1 4:2 5:1 7:1 9:3/2 7:1/2 7:4 9:1 8:1 7:1 5:1 6:1 5:1 4:2 2:1 4:1 5:1 1:1 0:4',
  harbor: '0:1 4:1 2:1/2 4:1/2 7:1 6:2 4:2 5:1 7:1 4:1/2 2:1/2 4:1 3:4 4:1 7:1 9:1/2 7:1/2 11:1 9:2 7:2 8:1 7:1 6:1 4:1 7:4'
};
const JF = { vamp: [0, 3, 0, 3, 0, 3, 6, 4], bridge: [2, 3, 6, 0, 2, 3, 4, 4], lift: [3, 4, 2, 5, 3, 4, 6, 4], night: [0, 3, 1, 4, 0, 3, 6, 4], dark: [0, 5, 3, 4, 0, 5, 6, 4], porch: [0, 3, 6, 3, 0, 3, 4, 4], chase: [0, 0, 5, 6, 0, 0, 3, 4], chaseB: [5, 6, 0, 0, 5, 6, 4, 4] };
const P = { // a few chord progressions, as scale degrees, one per bar
  pop: [0, 4, 5, 3, 0, 4, 3, 4], lift: [3, 4, 0, 5, 3, 4, 1, 4], doo: [0, 5, 3, 4, 0, 5, 3, 4], minor: [0, 5, 2, 6, 0, 5, 3, 4], mdrive: [0, 6, 5, 6, 0, 6, 3, 4],
  blues: [0, 0, 3, 0, 4, 3, 0, 4], dorian: [0, 3, 0, 3, 6, 3, 0, 4], soul: [1, 4, 0, 5, 1, 4, 0, 0], tense: [0, 0, 5, 5, 6, 6, 4, 4], walk: [0, 1, 2, 3, 4, 3, 1, 4], hold: [0, 3, 0, 4, 5, 3, 1, 4]
};

export const TRACKS = {
  // ---- title ----
  // the first thing a player hears: a film-style main title. A low drone, strings and a choir rise over a growing
  // timpani roll while low horns state the hook; then the hook on horns over a full string section and big drums,
  // a choir-and-strings bridge, the hook again on bright brass with the choir at full voice, and one last chord.
  title_1: { name: 'Port Meridian (Main Title)', bpm: 74, root: 62, scale: 'min', form: true, swing: 0, intro: 'swell', outro: 'final', prog: [0, 5, 2, 6, 0, 5, 3, 4], progB: [5, 6, 0, 4, 5, 6, 3, 4], theme: JT.main, themeB: JT.bridge,
    strings: { v: .03 }, strings2: { v: .056 }, choir: { v: .016 }, drone: { v: .016 }, bass: { pat: 'whole', v: .08 }, drums: { pat: 'epic', v: .6 }, drumsA2: { pat: 'epic', v: 1.15 }, lead: { voice: 'horns', v: .034, oct: 0 }, leadB: { voice: 'strings', v: .04, oct: 12 }, leadA2: { voice: 'brass', v: .048, oct: 12 }, choir2: { v: .04 }, counter: { voice: 'strings', v: .022, oct: 0 } },
  // the menu: the same story told quieter, piano and strings, then the choir and brass carry it home
  title_2: { name: 'Port Meridian (Overture)', bpm: 68, root: 62, scale: 'min', form: true, swing: 0, intro: 'motif', introTheme: SUB.inM, outro: 'final', prog: [0, 5, 2, 6, 0, 5, 3, 4], progB: [5, 6, 0, 4, 5, 6, 3, 4], theme: JT.calm, themeB: JT.heart,
    keys: { voice: 'piano', pat: 'arp8', v: .034 }, strings: { v: .03 }, strings2: { v: .04 }, choir: { v: .016 }, bass: { pat: 'whole', v: .07 }, drumsB: { pat: 'epic', v: .55 }, lead: { voice: 'piano', v: .05, oct: 12 }, leadB: { voice: 'brass', v: .034, oct: 0 }, leadA2: { voice: 'horns', v: .036, oct: 0 }, choir2: { v: .026 }, drumsA2: { pat: 'epic', v: .75 }, counter: { voice: 'strings', v: .02, oct: 0 } },
  // ---- day patrol ----
  day_1: { name: 'Day Watch', bpm: 96, root: 62, scale: 'dor', form: true, themeA1: JT.frag, intro: 'hits', outro: 'motif', outroTheme: SUB.outM, swing: .14, prog: JF.vamp, progB: JF.bridge, theme: JT.main, themeB: JT.bridge,
    band: { rhodes: { pat: 'funk', v: .032 }, wah: { v: .02, busy: true }, clav: { v: .016 }, bass: { pat: 'funk', v: .1 } }, drums: { pat: 'funk', v: .85 }, lead: { voice: 'mute', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 }, counter: { voice: 'vibes', v: .02, oct: 12 } },
  day_2: { name: 'Coffee and a Cruiser', bpm: 104, root: 64, scale: 'dor', form: true, intro: 'bass', outro: 'drums', swing: .1, prog: JF.vamp, progB: JF.lift, theme: MEL.coffee, themeB: JT.main,
    band: { clav: { v: .02 }, rhodes: { pat: 'push', v: .026 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'lowride', v: .8 }, lead: { voice: 'flute', v: .04, oct: 12 }, leadB: { voice: 'mute', v: .034, oct: 12 }, counter: { voice: 'sax', v: .022, oct: 0 } },
  // ---- night patrol ----
  night_1: { name: 'Night Shift', bpm: 74, root: 62, scale: 'dor', form: true, intro: 'motif', introTheme: SUB.inH, outro: 'band', swing: .2, prog: JF.night, progB: JF.bridge, theme: JT.heart, themeB: JT.calm,
    band: { rhodes: { pat: 'ballad', v: .034 }, vamp: { v: .012 }, bass: { pat: 'walk', v: .095 } }, drums: { pat: 'jazz', v: .75 }, drumsB: { pat: 'lowride', v: .6 }, lead: { voice: 'sax', v: .042, oct: 0 }, leadB: { voice: 'vibes', v: .03, oct: 12 }, counter: { voice: 'mute', v: .018, oct: 12 } },
  night_2: { name: 'Streetlamps', bpm: 82, root: 60, scale: 'dor', form: true, intro: 'drums', outro: 'motif', outroTheme: SUB.outM, swing: .16, prog: JF.night, progB: JF.lift, theme: MEL.streetlamps, themeB: JT.heart,
    band: { rhodes: { pat: 'push', v: .028 }, wah: { v: .014 }, bass: { pat: 'funk', v: .085 } }, drums: { pat: 'lowride', v: .7 }, lead: { voice: 'mute', v: .034, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 } },
  // ---- indoors ----
  inside_1: { name: 'Front Desk', bpm: 80, root: 65, scale: 'dor', form: true, themeA1: JT.frag, intro: 'band', outro: 'motif', outroTheme: SUB.outM, swing: .14, prog: JF.night, progB: JF.lift, theme: JT.main, themeB: JT.calm,
    band: { rhodes: { pat: 'push', v: .026 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'brush', v: .45 }, lead: { voice: 'vibes', v: .028, oct: 12, sparse: true }, leadB: { voice: 'vibes', v: .028, oct: 12 } },
  inside_2: { name: 'Records Room', bpm: 70, root: 62, scale: 'dor', form: true, intro: 'motif', introTheme: SUB.inM, outro: 'band', swing: .2, prog: JF.night, progB: JF.bridge, theme: MEL.records, themeB: JT.frag,
    band: { rhodes: { pat: 'ballad', v: .03 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'jazz', v: .4 }, lead: { voice: 'mute', v: .026, oct: 12, sparse: true } },
  // ---- story ----
  story_1: { name: 'The Gray Sedan', bpm: 66, root: 62, scale: 'min', form: true, intro: 'motif', introTheme: SUB.inH, outro: 'band', swing: .18, prog: JF.dark, progB: JF.chaseB, theme: JT.heart, themeB: JT.calm,
    band: { rhodes: { pat: 'ballad', v: .032 }, vamp: { v: .016 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'jazz', v: .45 }, drone: { v: .02 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'mute', v: .03, oct: 12 } },
  story_2: { name: 'The Ledger', bpm: 60, root: 57, scale: 'min', form: true, intro: 'band', outro: 'motif', outroTheme: SUB.outH, swing: .2, prog: JF.dark, progB: JF.dark, theme: JT.heart, themeB: JT.frag,
    band: { rhodes: { pat: 'ballad', v: .03 }, vamp: { v: .02 } }, drone: { v: .025 }, lead: { voice: 'vibes', v: .03, oct: 12, sparse: true }, leadB: { voice: 'sax', v: .036, oct: 0 } },
  // ---- side cases ----
  side_1: { name: 'Legwork', bpm: 100, root: 62, scale: 'dor', form: true, themeA1: JT.frag, intro: 'bass', outro: 'hits', swing: .12, prog: JF.vamp, progB: JF.lift, theme: JT.main, themeB: JT.bridge,
    band: { clav: { v: .018 }, wah: { v: .016 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'breaks', v: .75 }, lead: { voice: 'mute', v: .032, oct: 12 }, leadB: { voice: 'flute', v: .036, oct: 12 } },
  side_2: { name: 'Asking Around', bpm: 108, root: 67, scale: 'dor', form: true, intro: 'drums', outro: 'motif', outroTheme: SUB.outM, swing: .1, prog: JF.vamp, progB: JF.bridge, theme: MEL.legwork, themeB: JT.main,
    band: { rhodes: { pat: 'funk', v: .028 }, clav: { v: .014 }, bass: { pat: 'funk', v: .09 } }, drums: { pat: 'funk', v: .7 }, lead: { voice: 'sax', v: .038, oct: -12 }, leadB: { voice: 'vibes', v: .028, oct: 12 } },
  // ---- en route ----
  call_1: { name: 'Code 2', bpm: 116, root: 62, scale: 'min', form: true, intro: 'drums', outro: 'hits', swing: .06, prog: JF.chase, progB: JF.chaseB, theme: JT.units, themeB: JT.chaseB,
    band: { rhodes: { pat: 'push', v: .022 }, wah: { v: .022, busy: true }, bass: { pat: 'octaves', v: .095 } }, drums: { pat: 'funk', v: .85 }, lead: { voice: 'mute', v: .034, oct: 12 }, leadB: { voice: 'horns', v: .026, oct: 12 } },
  call_2: { name: 'Crosstown', bpm: 120, root: 64, scale: 'min', form: true, intro: 'bass', outro: 'drums', swing: .06, prog: JF.chase, progB: JF.chaseB, theme: JT.main, themeB: JT.chaseB,
    band: { clav: { v: .018 }, wah: { v: .018, busy: true }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'breaks', v: .85 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'sax', v: .04, oct: 0 } },
  // ---- priority one ----
  urgent_1: { name: 'All Units', bpm: 128, root: 62, scale: 'min', form: true, intro: 'hits', outro: 'drums', swing: .06, prog: JF.chase, progB: JF.chaseB, theme: JT.units, themeB: JT.chaseB,
    band: { rhodes: { pat: 'push', v: .024 }, wah: { v: .024, busy: true }, horns: { v: .026 }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'pursuit', v: .95 }, lead: { voice: 'horns', v: .03, oct: 12 }, leadB: { voice: 'horns', v: .03, oct: 12 } },
  urgent_2: { name: 'Lights and Sirens', bpm: 136, root: 65, scale: 'min', form: true, intro: 'drums', outro: 'hits', swing: .04, prog: JF.chase, progB: JF.chaseB, theme: JT.chaseB, themeB: JT.units,
    band: { wah: { v: .024, busy: true }, horns: { v: .028 }, clav: { v: .016 }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'pursuit', v: 1 }, lead: { voice: 'horns', v: .03, oct: 12 }, leadB: { voice: 'sax', v: .042, oct: 0 } },
  // ---- on scene ----
  scene_1: { name: 'Contact', bpm: 84, root: 62, scale: 'min', form: true, intro: 'band', outro: 'band', swing: .1, prog: JF.dark, progB: JF.dark, theme: JT.heartFrag, themeB: JT.heart,
    band: { rhodes: { pat: 'ballad', v: .026 }, bass: { pat: 'walk', v: .07 } }, drone: { v: .025 }, lead: { voice: 'mute', v: .026, oct: 12, sparse: true } },
  scene_2: { name: 'Hands Where I Can See Them', bpm: 90, root: 60, scale: 'min', form: true, intro: 'bass', outro: 'band', swing: .1, prog: JF.dark, progB: JF.chaseB, theme: JT.unitsHalf, themeB: JT.frag,
    band: { wah: { v: .012 }, bass: { pat: 'funk', v: .08 } }, drums: { pat: 'lowride', v: .5 }, drone: { v: .02 }, lead: { voice: 'vibes', v: .026, oct: 12, sparse: true }, leadB: { voice: 'sax', v: .034, oct: 0 } },
  // ---- debrief ----
  debrief_1: { name: 'End of Watch', bpm: 72, root: 62, scale: 'dor', form: true, intro: 'motif', introTheme: SUB.inH, outro: 'motif', outroTheme: SUB.outH, swing: .2, prog: JF.night, progB: JF.lift, theme: JT.heart, themeB: JT.calm,
    band: { rhodes: { pat: 'ballad', v: .032 }, vamp: { v: .012 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'jazz', v: .5 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'vibes', v: .028, oct: 12 } },
  debrief_2: { name: 'Report Written', bpm: 86, root: 65, scale: 'maj', form: true, themeA1: JT.frag, intro: 'hits', outro: 'motif', outroTheme: SUB.outM, swing: .14, prog: JF.vamp, progB: JF.lift, theme: JT.main, themeB: JT.bridge,
    band: { rhodes: { pat: 'funk', v: .026 }, bass: { pat: 'funk', v: .085 } }, drums: { pat: 'lowride', v: .6 }, lead: { voice: 'vibes', v: .03, oct: 12 }, leadB: { voice: 'mute', v: .03, oct: 12 } },
  // ---- neighbors and friends ----
  friend_1: { name: 'Porch Light', bpm: 84, root: 65, scale: 'mix', form: true, intro: 'motif', introTheme: SUB.inM, outro: 'band', swing: .16, prog: JF.porch, progB: JF.lift, theme: MEL.porch, themeB: JT.heart,
    band: { rhodes: { pat: 'push', v: .028 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'brush', v: .5 }, lead: { voice: 'flute', v: .038, oct: 12 }, leadB: { voice: 'vibes', v: .028, oct: 12 } },
  friend_2: { name: 'Saturday at the Plaza', bpm: 102, root: 67, scale: 'mix', form: true, themeA1: JT.frag, intro: 'bass', outro: 'motif', outroTheme: SUB.outM, swing: .12, prog: JF.porch, progB: JF.lift, theme: JT.main, themeB: JT.bridge,
    band: { clav: { v: .016 }, rhodes: { pat: 'funk', v: .024 }, horns: { v: .016 }, bass: { pat: 'funk', v: .09 } }, drums: { pat: 'lowride', v: .75 }, lead: { voice: 'mute', v: .034, oct: 12 }, leadB: { voice: 'flute', v: .036, oct: 12 } },
  // ---- a block that turned around throws a party ----
  party_1: { name: 'Block Party', bpm: 108, root: 67, scale: 'mix', form: true, intro: 'drums', outro: 'motif', outroTheme: SUB.outM, swing: .1, prog: JF.porch, progB: JF.lift, theme: MEL.party, themeB: JT.main,
    band: { clav: { v: .018 }, rhodes: { pat: 'funk', v: .024 }, horns: { v: .018 }, wah: { v: .012 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'lowride', v: .8 }, lead: { voice: 'horns', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 } },
  // ---- marine patrol ----
  water_1: { name: 'Marine Patrol', bpm: 86, root: 62, scale: 'mix', form: true, intro: 'drums', outro: 'motif', outroTheme: SUB.outM, swing: .14, prog: JF.porch, progB: JF.lift, theme: MEL.harbor, themeB: JT.main,
    band: { rhodes: { pat: 'push', v: .024 }, bass: { pat: 'funk', v: .08 } }, drums: { pat: 'lowride', v: .6 }, lead: { voice: 'vibes', v: .032, oct: 12 }, leadB: { voice: 'flute', v: .036, oct: 12 } },
  water_2: { name: 'Slow Wake', bpm: 74, root: 60, scale: 'dor', form: true, intro: 'band', outro: 'motif', outroTheme: SUB.outH, swing: .2, prog: JF.night, progB: JF.porch, theme: JT.heart, themeB: JT.main,
    band: { rhodes: { pat: 'ballad', v: .028 }, vamp: { v: .012 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'jazz', v: .45 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .034, oct: 0 } },
  // ---- the third arrangement of every situation, so a long session hears a wide rotation ----
  title_3: { name: 'Port Meridian (Strings)', bpm: 64, root: 62, scale: 'min', form: true, swing: .1, prog: JF.dark, progB: JF.lift, theme: JT.main, themeB: JT.heart, intro: 'motif', introTheme: SUB.inH, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .02 }, bass: { pat: 'whole', v: .06 } }, drums: { pat: 'brush', v: .3 }, lead: { voice: 'strings', v: .036, oct: 12 }, leadB: { voice: 'piano', v: .034, oct: 12 } },
  day_3: { name: 'Main Street Strut', bpm: 100, root: 67, scale: 'mix', form: true, swing: .18, prog: JF.porch, progB: JF.vamp, theme: JT.main, themeB: MEL.coffee, intro: 'bass', outro: 'motif', outroTheme: SUB.outM,
    band: { clav: { v: .016 }, rhodes: { pat: 'push', v: .022 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'shuffle', v: .7 }, lead: { voice: 'vibes', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .038, oct: 0 } },
  night_3: { name: 'Streetlamps After Midnight', bpm: 70, root: 60, scale: 'min', form: true, swing: .2, prog: JF.night, progB: JF.dark, theme: MEL.streetlamps, themeB: JT.heart, intro: 'motif', introTheme: SUB.inH, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .026 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'brush', v: .45 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'vibes', v: .03, oct: 12 } },
  inside_3: { name: 'Quiet Room', bpm: 76, root: 65, scale: 'maj', form: true, swing: .14, prog: JF.porch, progB: JF.lift, theme: JT.calm, themeB: JT.heart, intro: 'motif', introTheme: SUB.inM, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .024 }, bass: { pat: 'whole', v: .06 } }, drums: { pat: 'brush', v: .35 }, lead: { voice: 'piano', v: .036, oct: 12 }, leadB: { voice: 'flute', v: .034, oct: 12 } },
  story_3: { name: 'Loose Ends', bpm: 62, root: 62, scale: 'min', form: true, swing: .16, prog: JF.dark, progB: JF.night, theme: JT.heart, themeB: JT.frag, intro: 'motif', introTheme: SUB.inH, outro: 'band',
    band: { vamp: { v: .014 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'jazz', v: .35 }, drone: { v: .016 }, lead: { voice: 'strings', v: .034, oct: 12 }, leadB: { voice: 'mute', v: .034, oct: 12 } },
  side_3: { name: 'Legwork, Second Shift', bpm: 104, root: 62, scale: 'dor', form: true, swing: .1, prog: JF.vamp, progB: JF.chase, theme: MEL.legwork, themeB: JT.main, intro: 'drums', outro: 'hits',
    band: { clav: { v: .018 }, wah: { v: .016 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'funk', v: .75 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'vibes', v: .032, oct: 12 } },
  call_3: { name: 'Rolling Code Two', bpm: 118, root: 64, scale: 'min', form: true, swing: .04, prog: JF.chase, progB: JF.chaseB, theme: JT.units, themeB: JT.main, intro: 'hits', outro: 'drums',
    band: { horns: { v: .02 }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'lowride', v: .8 }, lead: { voice: 'horns', v: .032, oct: 12 }, leadB: { voice: 'flute', v: .034, oct: 12 } },
  urgent_3: { name: 'All Units, All Channels', bpm: 132, root: 62, scale: 'min', form: true, swing: .02, prog: JF.chase, progB: JF.chaseB, theme: JT.units, themeB: JT.chaseB, intro: 'drums', outro: 'hits',
    band: { horns: { v: .022 }, wah: { v: .016, busy: true }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'pursuit', v: .9 }, drone: { v: .016 }, lead: { voice: 'brass', v: .034, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 } },
  scene_3: { name: 'Hold the Line', bpm: 88, root: 62, scale: 'dor', form: true, swing: .08, prog: JF.dark, progB: JF.night, theme: MEL.talkdown, themeB: JT.heartFrag, intro: 'bass', outro: 'motif', outroTheme: SUB.outM,
    band: { rhodes: { pat: 'push', v: .022 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'half', v: .6 }, drone: { v: .014 }, lead: { voice: 'vibes', v: .034, oct: 12 }, leadB: { voice: 'mute', v: .034, oct: 12 } },
  debrief_3: { name: 'Paperwork', bpm: 80, root: 65, scale: 'mix', form: true, swing: .16, prog: JF.porch, progB: JF.lift, theme: MEL.records, themeB: JT.calm, intro: 'motif', introTheme: SUB.inM, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .024 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'brush', v: .45 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'vibes', v: .032, oct: 12 } },
  friend_3: { name: 'Porch Light', bpm: 92, root: 67, scale: 'maj', form: true, swing: .12, prog: JF.porch, progB: JF.lift, theme: MEL.porch, themeB: JT.heart, intro: 'band', outro: 'motif', outroTheme: SUB.outM,
    band: { rhodes: { pat: 'push', v: .024 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'bossa', v: .6 }, lead: { voice: 'vibes', v: .036, oct: 12 }, leadB: { voice: 'flute', v: .034, oct: 12 } },
  water_3: { name: 'Harbor Lights', bpm: 78, root: 65, scale: 'mix', form: true, swing: .14, prog: JF.lift, progB: JF.porch, theme: MEL.harbor, themeB: JT.main, intro: 'motif', introTheme: SUB.inM, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .026 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'bossa', v: .5 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .036, oct: 0 } },
  // ---- seasons: each chapter of the year has its own arrangement of the hook (it joins patrol and plays at the chapter's beats) ----
  season_fog: { name: 'Fog Line (January)', bpm: 70, root: 60, scale: 'dor', form: true, swing: .14, prog: JF.night, progB: JF.porch, theme: JT.main, themeB: JT.calm, intro: 'motif', introTheme: SUB.inM, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .026 }, vamp: { v: .012 }, bass: { pat: 'whole', v: .07 } }, drums: { pat: 'brush', v: .4 }, drone: { v: .016 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'vibes', v: .03, oct: 12 } },
  season_spring: { name: 'Causeway Traffic (Spring Break)', bpm: 112, root: 67, scale: 'mix', form: true, swing: .08, prog: JF.vamp, progB: JF.lift, theme: JT.main, themeB: MEL.party, intro: 'drums', outro: 'hits',
    band: { clav: { v: .018 }, horns: { v: .018 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'bossa', v: .7 }, lead: { voice: 'vibes', v: .034, oct: 12 }, leadB: { voice: 'horns', v: .03, oct: 12 } },
  season_grad: { name: 'Tassels (Graduation)', bpm: 86, root: 65, scale: 'maj', form: true, swing: .12, prog: JF.porch, progB: JF.lift, theme: JT.heart, themeB: JT.main, intro: 'motif', introTheme: SUB.inH, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'push', v: .026 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'brush', v: .5 }, lead: { voice: 'piano', v: .036, oct: 12 }, leadB: { voice: 'sax', v: .036, oct: 0 } },
  season_fourth: { name: 'The Long Fourth', bpm: 120, root: 62, scale: 'maj', form: true, swing: .04, prog: JF.lift, progB: JF.vamp, theme: JT.main, themeB: JT.units, intro: 'hits', outro: 'hits',
    band: { horns: { v: .022 }, clav: { v: .012 }, bass: { pat: 'octaves', v: .09 } }, drums: { pat: 'march', v: .8 }, lead: { voice: 'brass', v: .032, oct: 12 }, leadB: { voice: 'horns', v: .03, oct: 12 } },
  season_school: { name: 'First Bell (Back to School)', bpm: 100, root: 67, scale: 'maj', form: true, swing: .14, prog: JF.porch, progB: JF.vamp, theme: MEL.hallpass, themeB: JT.main, intro: 'bass', outro: 'motif', outroTheme: SUB.outM,
    band: { clav: { v: .016 }, rhodes: { pat: 'funk', v: .022 }, bass: { pat: 'funk', v: .085 } }, drums: { pat: 'shuffle', v: .7 }, lead: { voice: 'flute', v: .036, oct: 12 }, leadB: { voice: 'vibes', v: .032, oct: 12 } },
  season_storm: { name: 'Landfall (The Storm)', bpm: 76, root: 60, scale: 'min', form: true, swing: .06, prog: JF.dark, progB: JF.chaseB, theme: JT.main, themeB: JT.heartFrag, intro: 'drums', outro: 'band',
    band: { wah: { v: .014 }, vamp: { v: .014 }, bass: { pat: 'octaves', v: .09 } }, drums: { pat: 'half', v: .8 }, drone: { v: .02 }, lead: { voice: 'strings', v: .034, oct: 12 }, leadB: { voice: 'mute', v: .034, oct: 12 } },
  season_holiday: { name: 'Holiday Rush', bpm: 108, root: 65, scale: 'maj', form: true, swing: .24, prog: JF.porch, progB: JF.lift, theme: JT.main, themeB: JT.heart, intro: 'band', outro: 'motif', outroTheme: SUB.outM,
    band: { rhodes: { pat: 'push', v: .024 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'jazz', v: .6 }, lead: { voice: 'vibes', v: .038, oct: 12 }, leadB: { voice: 'sax', v: .038, oct: 0 } },
  // ---- districts: each place has its own arrangement of the hook (heard first when you arrive) ----
  dist_0: { name: 'Founders Square (Central)', bpm: 104, root: 65, scale: 'mix', form: true, swing: .1, prog: JF.vamp, progB: JF.lift, theme: MEL.founders, themeB: JT.main, intro: 'hits', outro: 'motif',
    band: { rhodes: { pat: 'funk', v: .026 }, horns: { v: .02 }, clav: { v: .014 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'funk', v: .8 }, lead: { voice: 'horns', v: .03, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 }, counter: { voice: 'vibes', v: .018, oct: 12 } },
  dist_1: { name: 'Corner Store Shuffle (Eastside)', bpm: 96, root: 62, scale: 'dor', form: true, swing: .22, prog: JF.night, progB: JF.vamp, theme: MEL.cornerstore, themeB: JT.main, intro: 'bass', outro: 'drums',
    band: { clav: { v: .02 }, wah: { v: .018, busy: true }, bass: { pat: 'funk', v: .1 } }, drums: { pat: 'shuffle', v: .8 }, lead: { voice: 'sax', v: .042, oct: 0 }, leadB: { voice: 'mute', v: .034, oct: 12 } },
  dist_2: { name: 'River Park (Riverside)', bpm: 84, root: 67, scale: 'mix', form: true, swing: .16, prog: JF.porch, progB: JF.lift, theme: MEL.riverpark, themeB: JT.heart, intro: 'motif', introTheme: SUB.inM, outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'push', v: .026 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'brush', v: .5 }, lead: { voice: 'flute', v: .04, oct: 12 }, leadB: { voice: 'vibes', v: .03, oct: 12 } },
  dist_3: { name: 'Rail Yard (Industrial Park)', bpm: 92, root: 62, scale: 'min', form: true, swing: .06, prog: JF.chase, progB: JF.dark, theme: MEL.railyard, themeB: JT.units, intro: 'drums', outro: 'bass',
    band: { wah: { v: .016 }, horns: { v: .016 }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'half', v: .85 }, drone: { v: .016 }, lead: { voice: 'horns', v: .03, oct: 12 }, leadB: { voice: 'sax', v: .04, oct: 0 } },
  dist_4: { name: 'Long Dark Road (Justice Row)', bpm: 68, root: 60, scale: 'min', form: true, swing: .2, prog: JF.dark, progB: JF.night, theme: MEL.darkroad, themeB: JT.heartFrag, intro: 'motif', introTheme: SUB.inM, outro: 'band',
    band: { rhodes: { pat: 'ballad', v: .03 }, vamp: { v: .014 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'jazz', v: .5 }, drone: { v: .018 }, lead: { voice: 'mute', v: .034, oct: 12 }, leadB: { voice: 'sax', v: .038, oct: 0 } },
  // ---- units: your unit's arrangement joins the patrol, call and side-case rotation ----
  unit_swat: { name: 'Stack Up (SWAT)', bpm: 124, root: 62, scale: 'min', form: true, swing: .04, prog: JF.chase, progB: JF.chaseB, theme: MEL.stackup, themeB: JT.units, intro: 'drums', outro: 'hits',
    band: { horns: { v: .024 }, wah: { v: .016 }, bass: { pat: 'octaves', v: .1 } }, drums: { pat: 'march', v: .9 }, lead: { voice: 'horns', v: .03, oct: 12 }, leadB: { voice: 'horns', v: .03, oct: 12 } },
  unit_k9: { name: 'Good Dog (K9)', bpm: 112, root: 64, scale: 'dor', form: true, swing: .12, prog: JF.vamp, progB: JF.lift, theme: MEL.gooddog, themeB: JT.main, intro: 'bass', outro: 'motif',
    band: { clav: { v: .018 }, rhodes: { pat: 'push', v: .022 }, bass: { pat: 'funk', v: .095 } }, drums: { pat: 'breaks', v: .8 }, lead: { voice: 'flute', v: .04, oct: 12 }, leadB: { voice: 'mute', v: .032, oct: 12 } },
  unit_neg: { name: 'Talk Me Through It (Negotiator)', bpm: 64, root: 62, scale: 'dor', form: true, swing: .2, prog: JF.night, progB: JF.porch, theme: MEL.talkdown, themeB: JT.heart, intro: 'motif', introTheme: SUB.inH, outro: 'motif', outroTheme: SUB.outM,
    band: { rhodes: { pat: 'ballad', v: .03 }, bass: { pat: 'walk', v: .065 } }, drums: { pat: 'brush', v: .35 }, lead: { voice: 'vibes', v: .032, oct: 12 }, leadB: { voice: 'sax', v: .034, oct: 0 } },
  unit_marine: { name: 'Channel Markers (Marine)', bpm: 88, root: 62, scale: 'mix', form: true, swing: .24, prog: JF.porch, progB: JF.lift, theme: MEL.channel, themeB: JT.main, intro: 'bass', outro: 'motif',
    band: { rhodes: { pat: 'push', v: .024 }, bass: { pat: 'funk', v: .085 } }, drums: { pat: 'bossa', v: .6 }, lead: { voice: 'flute', v: .038, oct: 12 }, leadB: { voice: 'vibes', v: .03, oct: 12 } },
  unit_brt: { name: 'Check-In (Behavioral Resource)', bpm: 76, root: 65, scale: 'maj', form: true, swing: .16, prog: JF.porch, progB: JF.lift, theme: MEL.checkin, themeB: JT.heart, intro: 'band', outro: 'motif',
    band: { rhodes: { pat: 'push', v: .028 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'brush', v: .45 }, lead: { voice: 'vibes', v: .032, oct: 12 }, leadB: { voice: 'flute', v: .036, oct: 12 } },
  unit_hoi: { name: 'Under the Overpass (Homeless Initiative)', bpm: 80, root: 67, scale: 'mix', form: true, swing: .18, prog: JF.porch, progB: JF.night, theme: MEL.overpass, themeB: JT.calm, intro: 'motif', introTheme: SUB.inH, outro: 'band',
    band: { rhodes: { pat: 'ballad', v: .028 }, bass: { pat: 'walk', v: .07 } }, drums: { pat: 'brush', v: .4 }, lead: { voice: 'flute', v: .038, oct: 12 }, leadB: { voice: 'sax', v: .034, oct: 0 } },
  unit_det: { name: 'Cold Case (Detective)', bpm: 66, root: 57, scale: 'min', form: true, swing: .2, prog: JF.dark, progB: JF.dark, theme: MEL.coldcase, themeB: JT.frag, intro: 'bass', outro: 'motif', outroTheme: SUB.outM,
    band: { rhodes: { pat: 'ballad', v: .028 }, vamp: { v: .016 }, bass: { pat: 'walk', v: .075 } }, drums: { pat: 'jazz', v: .45 }, drone: { v: .02 }, lead: { voice: 'mute', v: .034, oct: 12 }, leadB: { voice: 'sax', v: .036, oct: 0 } },
  unit_sro: { name: 'Hall Pass (School Resource)', bpm: 108, root: 67, scale: 'maj', form: true, swing: .1, prog: JF.vamp, progB: JF.lift, theme: MEL.hallpass, themeB: JT.main, intro: 'hits', outro: 'motif',
    band: { clav: { v: .016 }, rhodes: { pat: 'funk', v: .024 }, horns: { v: .014 }, bass: { pat: 'funk', v: .09 } }, drums: { pat: 'lowride', v: .75 }, lead: { voice: 'vibes', v: .034, oct: 12 }, leadB: { voice: 'flute', v: .036, oct: 12 } },
  // ---- shifts: the time you work has its own color ----
  shift_day: { name: 'First Light (Day Shift)', bpm: 98, root: 62, scale: 'maj', form: true, swing: .1, prog: JF.vamp, progB: JF.lift, theme: MEL.firstlight, themeB: JT.main, intro: 'motif', introTheme: SUB.inM, outro: 'hits',
    band: { rhodes: { pat: 'push', v: .026 }, horns: { v: .014 }, bass: { pat: 'funk', v: .09 } }, drums: { pat: 'lowride', v: .75 }, lead: { voice: 'flute', v: .04, oct: 12 }, leadB: { voice: 'horns', v: .028, oct: 12 } },
  shift_mid: { name: 'Swing Shift (Midshift)', bpm: 90, root: 64, scale: 'dor', form: true, swing: .24, prog: JF.night, progB: JF.vamp, theme: MEL.swingshift, themeB: JT.main, intro: 'drums', outro: 'band',
    band: { rhodes: { pat: 'push', v: .026 }, wah: { v: .014 }, bass: { pat: 'walk', v: .085 } }, drums: { pat: 'shuffle', v: .7 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'vibes', v: .03, oct: 12 } },
  shift_night: { name: 'Graveyard (Night Shift)', bpm: 70, root: 62, scale: 'min', form: true, swing: .2, prog: JF.dark, progB: JF.night, theme: MEL.graveyard, themeB: JT.heart, intro: 'bass', outro: 'motif', outroTheme: SUB.outH,
    band: { rhodes: { pat: 'ballad', v: .03 }, vamp: { v: .014 }, bass: { pat: 'walk', v: .08 } }, drums: { pat: 'jazz', v: .5 }, drone: { v: .016 }, lead: { voice: 'sax', v: .04, oct: 0 }, leadB: { voice: 'mute', v: .03, oct: 12 } }
};

// the original Patrol City themes (the live synth score), rendered to files as the first track of each mood
const BASE = { title: ['Port Meridian', 72], day: ['Day Watch', 100], night: ['Night Watch', 78], inside: ['Indoors', 70], story: ['The Gray Sedan', 64], side: ['Side Case', 104],
  call: ['En Route', 112], urgent: ['Priority One', 136], scene: ['On Scene', 84], debrief: ['Debrief', 76], friend: ['Neighbors', 80], water: ['Marine Patrol', 84] };
// each main character has a short phrase taken from one of the three melodies; it plays when they enter a scene, so you
// hear who is coming: Castillo the brisk opening of "All Units", Walsh the first sigh of "End of Watch", Park the
// Port Meridian hook up high and quick, and Lassiter the same hook turned minor, low and slow
// stings for the investigation (item 4): each is the Port Meridian hook, so a closed lead sounds like the same tune you
// hear everywhere, scaled to how much it matters, and each one resolves. [midi, start s, length s]; every note plays on
// each voice, the first voice loudest. Played live by music.sting over the score (they must land on the moment, with no
// file to wait for); check their levels with tools/render-sting.js.
export const STINGS = {
  // the safe call (mechanics item 6): ending a risky pursuit resolves. End of Watch's first sigh (G, F#, down to D) on
  // strings, slow, settling on a G major chord with a soft bell: the chase lets go, and that is the win
  stand: { voices: ['strings', 'rhodes'], v: .055, bell: [[79, 1.15, 1.6]], notes: [[67, 0, .55], [66, .42, .3], [62, .72, .8], [55, 1.1, 1.8], [59, 1.1, 1.8], [62, 1.1, 1.8], [67, 1.1, 1.6]] },
  // a lead closes: the hook's first bar, quick and high (A, up to D, the C-D-C turn, back to A) over a low D so it lands
  lead: { voices: ['vibes', 'rhodes'], v: .065, notes: [[69, 0, .3], [74, .11, .22], [72, .2, .1], [74, .25, .1], [72, .3, .16], [69, .4, .8], [62, .4, 1]] },
  // enough leads point somewhere: the same bar, then the hook's answer (G-A, down to E) settles on D, a D minor chord rings
  leadOpen: { voices: ['vibes', 'rhodes', 'strings'], v: .06, notes: [[69, 0, .3], [74, .11, .22], [72, .2, .1], [74, .25, .1], [72, .3, .16], [69, .4, .22], [67, .6, .14], [69, .7, .2], [64, .84, .2], [62, 1, 1.4], [65, 1, 1.4], [69, 1, 1.4], [74, 1, 1.2]] },
  // a cold case closes: the hook's whole first phrase on brass, then the minor tune lands on D major, strings and a bell on top
  cold: { voices: ['brass', 'rhodes', 'strings'], v: .062, bell: [[86, 1.62, 1.6], [81, 1.62, 1.6]], notes: [[69, 0, .5], [74, .18, .3], [72, .3, .12], [74, .36, .12], [72, .42, .2], [69, .54, .32], [67, .8, .16], [69, .9, .3], [64, 1.04, .3], [62, 1.22, .36], [50, 1.62, 2.2], [62, 1.62, 2.2], [66, 1.62, 2.2], [69, 1.62, 2.2], [74, 1.62, 2]] },
  // a turning point lands (arcs.js): the hook's whole first phrase on brass, broad, then its answer climbs (G-A-B) and
  // the band lands on a D major chord with a bell on top: the arc is over and something changed for good
  climax: { voices: ['brass', 'strings', 'rhodes'], v: .064, bell: [[86, 2.05, 2], [78, 2.05, 2]], notes: [[69, 0, .6], [74, .22, .36], [72, .38, .14], [74, .46, .14], [72, .54, .24], [69, .7, .4], [67, 1.02, .2], [69, 1.16, .2], [71, 1.3, .2], [74, 1.48, .5], [50, 2.05, 2.6], [62, 2.05, 2.6], [66, 2.05, 2.6], [69, 2.05, 2.6], [74, 2.05, 2.4]] },
  // the Hornets' final whistle (mechf.js, mech-i): a win is the hook turned major (A, up to D, the C#-D-C# turn, A),
  // then its answer climbs (F#-A, up to D) and the gym lands on a D major chord, brass over marimba with a bell on top
  hornets: { voices: ['brass', 'marimba'], v: .058, bell: [[86, 1.2, 1.3]], notes: [[69, 0, .18], [74, .12, .18], [73, .24, .1], [74, .3, .12], [73, .36, .14], [69, .46, .3], [66, .8, .14], [69, .92, .14], [74, 1.04, .5], [50, 1.2, 1.4], [62, 1.2, 1.4], [66, 1.2, 1.4], [69, 1.2, 1.3]] },
  // a landmark reopens (city32.js, mech-u): a town band's fanfare on the hook (D, F#, A, up to D, the C#-D turn), then
  // the answer steps down to A and the whole street lands on D major, brass and strings, two bells like the ribbon falling
  reopen: { voices: ['brass', 'strings', 'marimba'], v: .06, bell: [[86, 1.5, 1.8], [81, 1.62, 1.6]], notes: [[62, 0, .16], [66, .14, .16], [69, .28, .16], [74, .42, .36], [73, .78, .12], [74, .9, .3], [71, 1.1, .16], [69, 1.24, .26], [50, 1.5, 2.2], [62, 1.5, 2.2], [66, 1.5, 2.2], [69, 1.5, 2.2], [74, 1.5, 2]] },
  // season playback (city28.js, item 195): the year turns over: a slow rise on vibes and Rhodes (A, D, E, F#) settling on a D major
  // chord with one soft bell, so a season's work lands as a moment and resolves
  seasonTurn: { voices: ['vibes', 'rhodes'], v: .055, bell: [[81, 1.1, 1.6]], notes: [[57, 0, .4], [62, .28, .4], [64, .56, .4], [66, .84, .7], [50, 1.1, 1.8], [62, 1.1, 1.8], [66, 1.1, 1.8], [69, 1.1, 1.8]] },
  // a loss the kids played well: the same opening, minor and unhurried on Rhodes and vibes, settling on D minor; it still resolves
  hornetsLoss: { voices: ['rhodes', 'vibes'], v: .06, notes: [[69, 0, .3], [74, .2, .3], [72, .4, .2], [69, .6, .5], [62, .95, 1.4], [65, .95, 1.4], [69, .95, 1.4]] },
  // Coffee with a Cop: the table opens on the coffee tune's lilt (E dorian, as in "Coffee and a Cruiser"), warm on Rhodes
  // and vibes, coming home to an E minor chord
  coffee: { voices: ['rhodes', 'vibes'], v: .05, notes: [[64, 0, .3], [67, .22, .2], [69, .4, .3], [71, .62, .24], [69, .84, .2], [67, 1, .3], [66, 1.2, .2], [64, 1.36, .9], [52, 1.36, 1.6], [59, 1.36, 1.6], [67, 1.36, 1.5]] },
  // a turning point lost: the same hook turned minor and slow (Lassiter's motif: A, D, C-D-C, back to A, low), then it
  // settles on an open fifth with no third, so it resolves without comfort
  // the Meridian Star's bell (turns.js, the bell saga): rung at shift start in the Industrial Park, three pairs, six strokes, a
  // brass ship's bell with a long ring and its low hum under it
  shiftBell: { voices: ['bell'], v: .11, bell: [[64, 0, 3.2], [64, 1.2, 3.2], [64, 2.4, 4.2]], notes: [[76, 0, 2.2], [76, .34, 2.6], [76, 1.2, 2.2], [76, 1.54, 2.6], [76, 2.4, 2.2], [76, 2.74, 3.6]] },
  climaxLost: { voices: ['strings', 'rhodes'], v: .058, notes: [[57, 0, .7], [62, .36, .4], [60, .62, .2], [62, .76, .2], [60, .9, .3], [57, 1.12, 1], [38, 1.9, 2.6], [45, 1.9, 2.6], [50, 1.9, 2.6], [57, 1.9, 2.2]] }
};

export const CHAR_MOTIFS = {
  castillo: { from: 'units', theme: '0:.5 0:.5 3:.5 0:.5 4:1', root: 62, scale: 'dor', bpm: 132, voice: 'mute' },
  walsh: { from: 'heart', theme: '7:1.5 6:.5 4:2', root: 55, scale: 'maj', bpm: 84, voice: 'sax' },
  park: { from: 'main', theme: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1', root: 69, scale: 'mix', bpm: 126, voice: 'vibes' },
  lassiter: { from: 'main', theme: '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:2', root: 50, scale: 'min', bpm: 70, voice: 'strings' }
};
// which arrangements belong to a place, a unit and a shift (the score player adds them to the rotation)
export const CONTEXT = { district: (d) => 'dist_' + d, unit: (u) => (u && u !== 'patrol' ? 'unit_' + u : null), shift: (s) => 'shift_' + (s || 'day'), season: (n) => (n ? 'season_' + n : null) };
// the cinematic layer, on every track (owner's call): the band plays as before, and an orchestra plays with it. Strings
// hold the chords from the first A, a choir joins for the bridge and the last A, timpani mark every new section and
// roll into the last A, and the openings and endings are film-like (a swell from near silence, a last chord that
// rings). How much orchestra depends on the mood: fuller for story, title and urgent tracks, lighter for patrol and
// indoors, so the city still sounds like a cop show and every scene sounds like a film.
const WEIGHT = (id) => /^(title|story|urgent|scene|debrief|unit_neg|shift_night|dist_4|unit_det)/.test(id) ? 1 : /^(call|side|dist|unit|shift|season)/.test(id) ? .8 : .6;
for (const id in TRACKS) { const t = TRACKS[id], w = WEIGHT(id); if (/^title_/.test(id)) { t.cinema = 1; continue; }
  t.cinema = w; if (!t.strings) t.strings = { v: .02 * w + .006 }; if (!t.strings2) t.strings2 = { v: t.strings.v * 1.45 };
  if (!t.choir) t.choirB = { v: .009 * w + .004 }; if (!t.choir2) t.choir2 = { v: .013 * w + .005 };
  if (!t.drone && w >= .8) t.drone = { v: .012 };
  if (t.intro === 'band' || !t.intro) t.intro = 'swell'; if (t.outro === 'band' || !t.outro) t.outro = 'final'; }
// every track but the main title sings its own original melody (scoreorig.js); the Port Meridian hook is snuck into
// some intros and bridges, and the main title keeps it whole
for (const id in ORIG) if (TRACKS[id]) Object.assign(TRACKS[id], ORIG[id]);
// every score plays the main motif at least once (owner's call, 2026-11-29). The original melodies above gave every track
// its own tune and took the hook out of some; those now open their B section with it: the motif replaces the B
// section's first bar (two bars at half speed on fast tracks, where the triplet turn would smear), so the tune keeps its
// length and its bar lines, and the hook comes back the way the score's B sections always meant it to.
{ const SIG = [3, -1, 1, -1, -2], MOT = '4:3/2 7:1/2 6:1/3 7:1/3 6:1/3 4:1', MOT2 = '4:3 7:1 6:2/3 7:2/3 6:2/3 4:2';
  const len = (s) => { const [a, b] = s.split('/'); return b ? +a / +b : +a; };
  const motifIn = (str) => { const d = String(str).trim().split(/\s+/).map((tk) => tk.split(':')[0]).map((x) => (x === 'r' ? null : parseFloat(x.replace('#', '.5').replace('b', '-.5')))); for (let i = 0; i + 5 < d.length; i++) { let ok = true; for (let k = 0; k < 5 && ok; k++) ok = d[i + k] != null && d[i + k + 1] != null && d[i + k + 1] - d[i + k] === SIG[k]; if (ok) return true; } return false; };
  const strings = (o, out = []) => { if (typeof o === 'string' && /\d:/.test(o)) out.push(o); else if (o && typeof o === 'object' && !Array.isArray(o)) for (const k in o) if (!/^prog/.test(k)) strings(o[k], out); return out; };
  const splice = (theme, mot, beats) => { let acc = 0; const out = []; for (const tk of String(theme).trim().split(/\s+/)) { const [dg, l] = tk.split(':'), d = len(l); if (acc >= beats) out.push(tk); else if (acc + d <= beats + 1e-9) acc += d; else { const rest = +(acc + d - beats).toFixed(4); out.push(dg + ':' + rest); acc = beats; } } return mot + ' ' + out.join(' '); };
  for (const id in TRACKS) { const m = TRACKS[id]; if (strings(m).some(motifIn)) continue; const fast = m.bpm >= 118, base = m.themeB || m.theme; if (!base) continue; m.themeB = splice(base, fast ? MOT2 : MOT, fast ? 8 : 4); } }
// bright instruments (bells, vibes, marimba, plucks) put their overtones in the mids, so these tracks trim notes above E4
// further to keep the pyramid: each step up the spectrum quieter than the one below (measured on the rendered files)
Object.assign(TRACKS.inside_3, { hiK: .5 }); Object.assign(TRACKS.title_3, { hiK: .62 });
// the two ballads: the melody up an octave on the lead lane (which has its own presence lift) and soft brushes carry the mids
[TRACKS.inside_3, TRACKS.title_3].forEach((t) => { ['lead', 'leadB'].forEach((k) => { if (t[k]) t[k] = Object.assign({}, t[k], { v: t[k].v * .6 }); }); if (t.drums) t.drums = Object.assign({}, t.drums, { v: t.drums.v * .55 }); if (t.band && t.band.rhodes) t.band = Object.assign({}, t.band, { rhodes: Object.assign({}, t.band.rhodes, { v: t.band.rhodes.v * .55 }) }); t.pad = { v: .03 }; }); // the bell-like Rhodes down, and a low pad for body under it [TRACKS.debrief_2, TRACKS.friend_3, TRACKS.unit_sro].forEach((t) => { t.hiK = .72; });
export const META = {}; for (const k in TRACKS) META[k] = { name: TRACKS[k].name, bpm: TRACKS[k].bpm };
// which tracks play for each situation, in rotation
export const ROTATION = {};
for (const k in BASE) ROTATION[k] = Object.keys(TRACKS).filter((t) => t.indexOf(k + '_') === 0);
ROTATION.party = ['party_1']; // its own mood: only at a block party
// what each situation can play: its own arrangements first, plus related ones that fit the same feeling, so a long patrol
// hears a wide rotation instead of two tracks back and forth (each kept to its mood: no pursuit music on a quiet street)
const KIN = { title: [], day: ['side_1', 'friend_2', 'debrief_2', 'title_1'], night: ['water_2', 'title_2', 'story_1'], inside: ['friend_1', 'debrief_1'],
  story: ['night_1', 'inside_2'], side: ['day_2', 'friend_2', 'day_1'], call: ['urgent_1'], urgent: ['call_1'], scene: ['inside_2'], debrief: ['title_2', 'friend_1'],
  friend: ['day_2', 'water_1', 'debrief_2'], water: ['friend_1', 'night_2', 'day_2'] };
export const POOLS = {}; for (const k in ROTATION) POOLS[k] = ROTATION[k].concat((KIN[k] || []).filter((id) => TRACKS[id] && ROTATION[k].indexOf(id) < 0));
// how long each composed track runs before the next one: 32 bars, plus a short reverb tail
export const trackLen = (m) => 32 * 4 * 60 / m.bpm;

// ---------- the turning point (STORYARCS.md section 6, Music): a full arrangement, not a sting ----------
// The climax cue plays over the turning point's card (arcs.js -> score.js sting 'climax' / 'climaxLost'), rendered once
// to music/climax_win and music/climax_loss by tools/render-score.js (live on the synth until the file has loaded).
// 84 bpm, D minor, the Port Meridian hook (A, up to D, the C-D-C turn, A, then G-A, E, D).
//   win (14 s):  a timpani roll and low strings swell out of nothing, a crash, and the hook in full on the brass over the
//                whole band (strings in chords, choir, bass, drums on the downbeats); the last D turns the chord to D
//                major, the choir and bells ring it, and it lands on the tonic
//   loss (14 s): the same hook turned minor and slowed, on low strings and a muted horn, over a darker walk-down (D minor,
//                G minor, B flat, A with no third); no drums but one soft timpani; it settles on a low open fifth, D and A
export const CLIMAX_CUES = { climax: { file: 'climax_win', len: 14 }, climaxLost: { file: 'climax_loss', len: 14 } };
export function climaxScore(kind) {
  const E = [], bt = 60 / 84, n = (k, m, t, d, v, p) => E.push({ k, m, t, d, v, p: p || 0 }), dr = (k, t, v) => E.push({ k, t, v });
  const HOOK = [[69, 1.5], [74, .5], [72, 1 / 3], [74, 1 / 3], [72, 1 / 3], [69, 1], [67, .75], [69, .25], [64, 1], [62, 2]];
  const line = (k, notes, t0, v, oct, stretch) => { let t = t0; for (const [m, d] of notes) { const len = d * bt * (stretch || 1); n(k, m + (oct || 0), t, len * .96, v); t += len; } return t; };
  const chord = (t, ms, d, v, k) => ms.forEach((m, i) => n(k || 'strings', m, t, d, v, (i - (ms.length - 1) / 2) * .2));
  if (kind === 'climaxLost') {
    const s = 1.6; n('drone', 38, 0, 14, .018); chord(0, [50, 57, 62], 3.2, .016); /* a low D minor, out of nothing */
    const end = line('strings', HOOK.map(([m, d], i) => [i === 8 ? 63 : m - 12, d]), 1.2, .03, 12, s); /* the hook, slowed; its E falls to E flat: turned minor */
    line('mute', HOOK.slice(0, 6), 1.2 + bt * s * .5, .016, -12, s); /* the muted horn a beat behind, an octave down */
    [[50, 53, 57], [43, 50, 55, 58], [46, 53, 58, 62], [45, 52, 57]].forEach((c, i) => chord(1.2 + i * 2.4, c, 2.5, .014)); /* D minor, G minor, B flat, A with no third */
    n('bass', 38, 1.2, 2.3, .03); n('bass', 31, 3.6, 2.3, .03); n('bass', 34, 6, 2.3, .03); n('bass', 33, 8.4, 2.3, .03);
    dr('timp', end - .1, .22); chord(end, [38, 45], 14 - end, .026, 'strings'); n('bass', 26, end, 14 - end, .03); n('choir', 50, end + .3, 14 - end - .4, .007); n('choir', 57, end + .3, 14 - end - .4, .006); /* the low open fifth, and nothing above it resolves */
    return E; }
  // the win: the swell
  n('drone', 38, 0, 3, .014); chord(0, [38, 50, 57], 3, .018); for (let t = 0; t < 2.85; t += bt / 6) dr('timp', t, .05 + t * .07); for (let t = 1.4; t < 2.85; t += bt / 4) dr('snare', t, .03 + (t - 1.4) * .05);
  const t0 = 2.86; dr('crash', t0, .4); dr('impact', t0, .5); dr('timp', t0, .5);
  // the hook in full on the brass, the horns in thirds under it, over the band
  const end = line('brass', HOOK, t0, .05, 0); line('horns', HOOK.map(([m, d]) => [m - (m === 74 || m === 69 ? 3 : 4), d]), t0, .028, 0);
  const bar = bt * 2; [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]].forEach((c, i) => { const t = t0 + i * bar; chord(t, c, bar, .022); c.forEach((m) => n('choir', m + 12, t, bar, .008)); n('bass', c[0] - 12, t, bar * .9, .04); dr('kick', t, .45); dr('timp', t, .3); dr('snare', t + bt, .22); });
  // the landing: the last D is D major, the choir and the bells ring it out on the tonic
  dr('crash', end - bt * 2, .35); dr('timp', end - bt * 2, .55); chord(end - bt * 2, [38, 50, 57, 62, 66, 69, 74], 14 - end + bt * 2, .024); [62, 66, 69, 74].forEach((m) => n('choir', m, end - bt * 2, 14 - end + bt * 2 - .3, .014));
  n('brass', 74, end - bt * 2, 14 - end + bt * 2 - .6, .03); n('bass', 26, end - bt * 2, 14 - end + bt * 2, .045); n('bell', 86, end - bt * 2 + .05, 4, .03); n('bell', 78, end - bt * 2 + .4, 4, .024); n('bell', 74, end - bt * 2 + .8, 5, .02);
  return E;
}
