// The canon sheet (journey list #1, after Failbetter's living lore document): the dates, ages, years on the job and
// family ties the whole game agrees on. Lore, cases, partners and the Gazette say these the same way everywhere, and
// tests/tcanon.js reads every module and fails on a line that says otherwise. Add a row before writing a new date.
// Loop: the city that remembers. Read by the tests and by anyone writing a line; feeds lore (story.js), side cases
// (sidequests.js, sidex.js), partners (variety.js, partners.js) and the timeline the journal will draw (journey #3).
export const CANON = {
  founded: 1887, rail: 1902, judgeHorse: 1911, foundersDay: 1926, courthouse: 1932, highway: 1974, ledger: 1987, kiteDay: 1988, moreno: 1994, riverFest: 1961, nightMarket: 1975, toyDrive: 2004,
  vicWashout: 2003, storm: 2004, academyRebuilt: 2019, streetcar: { opened: 1913, last: 1959 },
  // the depot clock: both stories are true on purpose. The hand-winding key went missing in 1932; in 1951 the
  // electrician who wired the clock set it five minutes slow so the last train would wait for the late shift.
  depotClock: { keyLost: 1932, wired: 1951, slowBy: 5 },
  highWater: [1926, 1950, 1985, 2004, 2017], /* the flood lines on Riverside's gauge posts (tales.js n_marina, highwater.js) */
  walshYears: 24, parkMonths: 6,
  // the partners' families (home.js, ptcase.js, partners.js): Walsh's granddaughter Nell is seven and calls on test days (his
  // wife, her grandma, is the one who listens to Sloane); Castillo's brother Marco died eleven years ago, when his
  // daughter Lucia was eight; she is nineteen now. Park's cousin Mina runs the shop; her son Jun draws.
  family: { nell: 7, marcoYearsAgo: 11, luciaAge: 19, luciaAtLoss: 8 }
};
// the checks: [what, pattern over a line of text, the value the pattern's first group must equal]
export const CANON_CHECKS = [
  ['the streetcar\'s last car ran in 1959', /\blast (?:car|streetcar)\b[^.]{0,40}?\b(19\d\d)\b/i, String(CANON.streetcar.last)],
  ['the depot clock has been slow since 1951', /(?:clock|it)[^.]{0,60}\bslow since (\d{4})/i, String(CANON.depotClock.wired)],
  ['the clock is on time for the first time since 1951', /on time[^.]{0,40}first time since (\d{4})|first time since (\d{4})[^.]{0,40}on time/i, String(CANON.depotClock.wired)],
  ['the winding key went missing in 1932', /(?:winding )?key (?:went missing|vanished|was lost|disappeared)[^.]{0,20}?\b(?:in|that same year,? )?\s*(\d{4})/i, String(CANON.depotClock.keyLost)],
  ['the clock runs five minutes slow', /clock[^.]{0,40}\b(\w+) minutes slow/i, 'five'],
  ['Port Meridian was founded in 1887', /\b(?:Port Meridian|the town|the city)[^.]{0,30}\bfounded in (\d{4})|\bFounded in (\d{4}) at the bend/i, String(CANON.founded)],
  ['Walsh has 24 years on the job (said in words)', /\b(Twenty-\w+) years of this job\b/i, 'Twenty-four'],
  ['Marco died eleven years ago', /\b(\w+) years ago a wrong-way driver\b/i, 'Eleven'],
  ['Lucia was eight when Marco died', /\bShe was (\w+) when he died\. She's nineteen/i, 'eight'],
  ['Nell is seven', /\bNell\. (\w+)\. She calls on test days/i, 'Seven'],
  ['Walsh has 24 years on', /\bWalsh\b[^.]{0,40}\b(\d+) years on\b|\b(\d+) years on\b[^.]{0,30}\bWalsh\b/i, String(CANON.walshYears)],
  ['the storm Velvet talked the city through was 2004', /\b(?:the )?(\d{4}) (?:storm|hurricane)\b[^.]{0,60}\bVelvet\b|\bVelvet\b[^.]{0,60}\b(?:the )?(\d{4}) (?:storm|hurricane)\b/i, String(CANON.storm)]
];
