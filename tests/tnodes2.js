// item 2: The Gray Sedan's chapter 5 needs only two of its three leads before the arrest. Plays it with two leads, then
// the arrest, and checks the chapter finishes, the third lead never plays, and the deduction at the door can be given.
// The same runner as tnodes (EARLY=1), on chapter 5.
process.env.EARLY = '1'; process.argv[2] = '4'; require('./tnodes.js');
