// The academy's own week (PLANWORLD 25, 28, 35, 37, 39). Every academy day has a weekday, so the term has a rhythm
// inside it: the first day of the term is a Monday; weekdays bring the morning rush and school buses, weekends bring the
// market and fewer commuters; the 1st and the 15th are payday and rent day; day 10 is the midterm, when something
// big hits the whole city; Fridays end with a look back at the week; and the last two days before the exam go quiet.
// Loop: the city's rhythm. Reads the calendar day; feeds the traffic and street counts, the dispatcher's pace, roll
// call's radio and the calendar panel. Cheap: worked out from one number, once a shift or when asked.
export const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function installTermTime(H) {
  const S = H.S, day = () => H.day(), TERM = H.term();
  const dow = (d) => (((d || day()) - 1) % 7 + 7) % 7, weekend = (d) => dow(d) >= 5, wd = (d) => WEEK[dow(d)];
  const payday = (d) => { const x = d || day(); return x === 1 || x === 15; }, midterm = (d) => (d || day()) === 10, lastDays = (d) => (d || day()) >= TERM - 1;
  // how the street changes: weekends have fewer cars early and more people out; payday has more of both
  const traffic = () => (weekend() ? .82 : 1) * (payday() ? 1.08 : 1), people = () => (weekend() ? 1.3 : 1) * (payday() ? 1.15 : 1);
  // the dispatcher's pace: the last two days give you room to say goodbye
  const pace = () => (lastDays() ? 1.6 : 1);
  // a rhythm that belongs to a kind of day (clockwork.js rhythms ask before they start)
  const allow = (id) => (weekend() ? !/^(rush|school|motor)$/.test(id) : id !== 'market');
  // what roll call says: the day of the week, and anything special about it
  function rollLine() { const d = day(); if (d > TERM) return null; const bits = []; /* the weekday itself goes in the calendar's own roll call line */
    if (midterm(d)) bits.push('Midterm. Whatever happens in this city today, it happens to all of us at once.');
    else if (lastDays(d)) bits.push(d >= TERM ? 'Exam day.' : 'Last full day before the exam. Go say your goodbyes.');
    else if (payday(d)) bits.push(d === 1 ? 'First of the month. Rent is due and payday hit; the stores will be busy.' : 'The fifteenth. Paychecks cleared this morning.');
    else if (weekend(d)) bits.push(dow(d) === 5 ? 'Saturday. The market is up on Founders Plaza; the commute is light.' : 'Sunday. Church traffic in the morning, then it\'s quiet.');
    else if (dow(d) === 4) bits.push('Friday. End of the week; we\'ll look back at it tonight.');
    return bits.length ? bits.join(' ') : null; }
  // the end of a week: the shift report gets a short look back at the last seven days
  function weekHTML(rows) { if (dow() !== 4 && dow() !== 6) return ''; const R = rows || []; return '<div class="ttWeek"><b>The week, Monday to ' + wd() + '</b>' + (R.length ? '<ul>' + R.map((r) => '<li>' + H.esc(r) + '</li>').join('') + '</ul>' : '<p>A quiet week. Next one won\'t be.</p>') + '</div>'; }
  return { dow, wd, weekend, payday, midterm, lastDays, traffic, people, pace, allow, rollLine, weekHTML };
}
