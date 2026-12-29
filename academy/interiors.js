import { persona } from './persona.js';
import { ENTER } from './gametext.js';
export { ENTER }; // tests and tools still read it here
// Interiors: every enterable building has its own floor plan, drawn as a tiny map.
// Legend:  # wall   . floor   D exit door (bottom wall)   W wall with a board/screen
//   L locker  k computer desk  d desk  h chair  T table  c counter  s shelf  F cooler  X display case
//   v vault wall  B bed  p pew  r rack  x crate  C cell bars  S stool  b booth seat  P plant  u couch  V tv
//   J judge's bench  R railing  a altar  M mailboxes  K forklift  E fire engine  A car on a lift  U storage door  Z stairs
//   @ staff  ? citizen with a question  i study point  * secret spot  $ lost & found  o something's off
import { N, TW, TH, T, iso, person, personFast, drawProp, vehicle, hiCanvas, GRES, pixArt, RES, trimSprite } from './world.js';

export const BYNAME = {}; // a building with a plan of its own, by its name (annex.js: the County Records Annex)
export const BUILT = []; // (I, lot) => void, run once a room is built: a story module places its people in it (rooms.js)
export const PLANS = {
  hq: { name: 'Patrol HQ', floor: 'tile', floor2: 'carpet', rug: '#1f3a6b', wall: '#3d4f7a', blurb: 'Locker room, the roll call briefing room, the watch commander\'s office and the front desk.', plan: [
    '##6###3##9999##1##',
    '#LLLLL#zhhhhh#dd&#',
    '#.....#.hhhhh#.@.#',
    '#==.*.#......#H.H#',
    '#.....#..i...#...#',
    '###_#####_####_###',
    '#................#',
    '#P.ccc@ccc....NQO#',
    '#........:::::..y#',
    '#.==.."..:::::...#',
    '#.......?:::::..$#',
    '#P.............P.#',
    '########D#########'] },
  substation: { name: 'District Substation', floor: 'tile', floor2: 'carpet', rug: '#1f3a6b', wall: '#3d4f7a', blurb: 'Locker room, the report room and a break room coffee maker with a long history.', plan: [
    '###1##6##9999###',
    '#LLLL#kk.kk#QO.#',
    '#....#.....#...#',
    '#=*..#..@..#t..#',
    '#....#.i...#N..#',
    '##_###_#####_###',
    '#..............#',
    '#P..cc@cc....=.#',
    '#.......?....=P#',
    '#..."......$...#',
    '#######D########'] },
  dispatch: { name: 'Dispatch Center', floor: 'carpet', floor2: 'lino', rug: '#334155', wall: '#5b6b80', blurb: 'The console floor under the big screens, plus a break room for the calm voices that send you everywhere.', plan: [
    '##555555555555####',
    '#k.k.k.k.k.k.k.k.#',
    '#................#',
    '#k.k.k.@.k.k.k.k.#',
    '#................#',
    '#######_##########',
    '#,,,,,,,,#QNO..*.#',
    '#,tt,,tt,#.......#',
    '#,,,,i,,,#..T....#',
    '#,,?,,,,,_..h....#',
    '#P,,,,,,,#P...."P#',
    '####D#############'] },
  records: { name: 'Records · FCIC Terminal', floor: 'lino', rug: '#475569', wall: '#7b8794', blurb: 'Rows of files, the records counter and the terminal everyone fights over.', plan: [
    '###1###6####1###',
    '#HHHH.HHHH.ssss#',
    '#..............#',
    '#ssss.ssss.ssss#',
    '#.......*......#',
    '#ssss.ssss.ssss#',
    '#..@......@....#',
    '#cccc..ccck..Y.#',
    '#....?.....i...#',
    '#.::::::..=="..#',
    '#P.::::::.....P#',
    '#######D########'] },
  bank: { name: 'Bank', floor: 'marble', floor2: 'carpet', rug: '#7f1d1d', wall: '#b5a98f', blurb: 'Teller line, private offices, the ATMs and a vault door someone left open.', plan: [
    '##2###6####2###3##',
    '#vvvvvv#.d.....d.#',
    '#v,,,$v#.h..&..h.#',
    '#v,*,,v#.........#',
    '#vvv_vv#..@...@..#',
    '#.......cccccccc.#',
    '#................#',
    '#.%%%%%%...I.I...#',
    '#..."......::::..#',
    '#.==...?...::::.P#',
    '#P.....i........P#',
    '########D#########'] },
  diner: { name: 'Diner', floor: 'checker', floor2: 'tile', rug: '#b91c1c', wall: '#c2410c', blurb: 'Booths, a long counter, a jukebox and coffee that has seen things.', plan: [
    '##777###1###1###1#',
    '#Fgg.wF#Q...@...~#',
    '#,,,@,,_.........#',
    '#,,,*,,#cccccccc.#',
    '########SSSSSSSS.#',
    '#................#',
    '#bTb..bTb..tSS...#',
    '#................#',
    '#bTb..bTb..t.."..#',
    '#.....?....i.....#',
    '#P..............P#',
    '########D#########'] },
  store: { name: 'Store', floor: 'lino', rug: '#334155', wall: '#8a7f6a', blurb: 'Aisles, coolers, the register and a clerk who has heard every excuse.', plan: [
    '##1##8888##1##3#',
    '#FFFFFF.FFFFF.*#',
    '#..............#',
    '#.ss.ss.ss.ss..#',
    '#.ss.ss.ss.ss..#',
    '#..............#',
    '#.ss.ss.ss.ss.N#',
    '#.ss.ss.ss.ss.N#',
    '#....".....?...#',
    '#qq@q...i....yP#',
    '#..............#',
    '#######D########'] },
  gas: { name: 'Gas Station', floor: 'lino', rug: '#334155', wall: '#b91c1c', blurb: 'Hot dogs of uncertain age, the coffee bar, coolers and the lottery line.', plan: [
    '##1##7777##1##3#',
    '#FFFFFFFFF.QQ.*#',
    '#..............#',
    '#.ss.ss.ss..N..#',
    '#.ss.ss.ss..N..#',
    '#..........."..#',
    '#qqgq.....?....#',
    '#.@.........i.P#',
    '#..............#',
    '#P............P#',
    '#######D########'] },
  pawn: { name: 'Pawn Shop', floor: 'wood', rug: '#7c2d12', wall: '#5b4a3a', blurb: 'Guitars on the wall, glass cases of everything and the pawn log by the register.', plan: [
    '##2##8888##2##3#',
    '#rrrrr.rrrrr.*.#',
    '#..............#',
    '#.XXX..XXX..XX.#',
    '#..............#',
    '#.XXX..XXX..XX.#',
    '#..............#',
    '#XXcc.@cccXX.H.#',
    '#..?.....i.....#',
    '#.::::::..."...#',
    '#P....y.......P#',
    '#######D########'] },
  motel: { name: 'Motel', floor: 'carpet', floor2: 'tile', rug: '#9a3412', wall: '#c08a5e', blurb: 'Front desk, a hallway and three rooms with very loud air conditioners.', plan: [
    '#1#2##1#2##1#2####',
    '#Bn.V#Bn.V#Bn.V*.#',
    '#B..e#B..e#B.....#',
    '#:::w#:::w#:::w..#',
    '##_####_####_#####',
    '#................#',
    '#.@.....?..N.O...#',
    '#qqqq.......==..P#',
    '#...i..:::::.."..#',
    '#P...$.:::::....P#',
    '########D#########'] },
  autoshop: { name: 'Auto Shop', floor: 'concrete', floor2: 'lino', rug: '#334155', wall: '#7f8a94', blurb: 'Two lifts, a wall of tools, the parts counter and a waiting room with terrible coffee.', plan: [
    '##1###1###4###3###',
    '#rrrrrr..rrrrrr.*#',
    '#................#',
    '#..A......A......#',
    '#................#',
    '#..xx.....@......#',
    '#................#',
    '####_#############',
    '#,,,,,,qq@q,NQO,P#',
    '#,==,,,i,,,",,,,?#',
    '#P,,,,,,,,,,,,,,P#',
    '########D#########'] },
  firestation: { name: 'Fire Station', floor: 'concrete', floor2: 'tile', rug: '#7f1d1d', wall: '#b5302b', blurb: 'The engine bay, turnout gear, the bunk room and a kitchen that out-cooks yours.', plan: [
    '#1##6##3###4##1##1##',
    '#GGGGGG........LLLL#',
    '#..................#',
    '#..E.......E.......#',
    '#..................#',
    '#..................#',
    '#........@.........#',
    '#####_#######_######',
    '#,,,,,,,,,#uu.uu.uu#',
    '#gwwF,,tt,#........#',
    '#,,,,,?,,,#..*..ee.#',
    '#P,i,,,,,,_.......P#',
    '####D###############'] },
  church: { name: 'Church', floor: 'wood', floor2: 'tile', rug: '#7f1d1d', wall: '#d8d0bf', blurb: 'The sanctuary, an organ, quiet pews and a food pantry by the side door.', plan: [
    '##1##1#2#1##1###',
    '#^..&.aaa.&...P#',
    '#.....z.@......#',
    '#..............#',
    '#pppppp.pppppp.#',
    '#..............#',
    '#pppppp.pppppp.#',
    '#......:.......#',
    '#pppppp:pppppp.#',
    '#......:.."....#',
    '##_####:###_####',
    '#x.s.#.i.:#.s*s#',
    '#xx..#?..:#...P#',
    '#########D######'] },
  school: { name: 'School', floor: 'lino', floor2: 'carpet', rug: '#1e3a8a', wall: '#a65a42', blurb: 'A classroom, the library corner, the front office and a hallway of lockers.', plan: [
    '#1#99999999#1#3##1##',
    '#..d.......#[[[[.*.#',
    '#..........#.......#',
    '#hd.hd.hd..#..t.t..#',
    '#..........#.......#',
    '#hd.hd.hd..#.ee..P.#',
    '#..........#.......#',
    '#hd.hd.hd..#H.cc@cc#',
    '#####_#######_######',
    '#..................#',
    '#LLLLLL..i..?..LLLL#',
    '#P....."..........P#',
    '#########D##########'] },
  apartments: { name: 'Apartments', floor: 'carpet', floor2: 'tile', rug: '#78350f', wall: '#8f7c68', blurb: 'The lobby, mailboxes, stairs and a hallway of doors with stories behind them.', plan: [
    '##U##U##U##U####',
    '#..............#',
    '#.P....*....P..#',
    '#######..#######',
    '#MMMM....:::.ZZ#',
    '#.......@:::...#',
    '#.==....?:::.i.#',
    '#P...."......yP#',
    '#######D########'] },
  houses: { name: 'Residence', floor: 'wood', floor2: 'tile', rug: '#9a3412', wall: '#c9b48f', blurb: 'Living room, kitchen, den and a bedroom down the hall.', plan: [
    '##1##2###1##1###',
    '#Bn.#gwwF.#.V..#',
    '#B..#.....#.e..#',
    '#:*:#tt...#.e..#',
    '##_####_###_####',
    '#..............#',
    '#.eee..:::::.V.#',
    '#......:::::...#',
    '#.l..i.:::::.?.#',
    '#P....@.......P#',
    '########D#######'] },
  warehouse: { name: 'Warehouse', floor: 'concrete', floor2: 'lino', rug: '#334155', wall: '#8f9aa4', blurb: 'Tall racks, blind corners, a forklift named Gerald and a small office. Search it like the book says.', plan: [
    '#1###4####3####1####',
    '#rrrr.rrrr.rrrr.*..#',
    '#..................#',
    '#rrrr.rrrr.rrrr.xx.#',
    '#........!.........#',
    '#rrrr.rrrr.rrrr.x..#',
    '#..................#',
    '#rrrr.rrrr.rrrr..K.#',
    '#..................#',
    '#xxx..xx......$....#',
    '###########_########',
    '#H.d...@...,i,.....#',
    '#H.h......?......QO#',
    '#####D##############'] },
  storage: { name: 'Storage Office', floor: 'concrete', floor2: 'lino', rug: '#334155', wall: '#c56a2b', blurb: 'The rental counter and a corridor of roll-up doors.', plan: [
    '##UUUU##UUUU##3#',
    '#..............#',
    '#UUUU.!..UUUU*.#',
    '#..............#',
    '#UUUU....UUUU..#',
    '#..............#',
    '######_#########',
    '#qq@q,,,,,,N,O,#',
    '#,,,,,,i,,,?,,P#',
    '#P,,,,,,,,,,,,,#',
    '#####D##########'] },
  courthouse: { name: 'Courthouse', floor: 'marble', floor2: 'carpet', rug: '#7f1d1d', wall: '#cfc6b2', blurb: 'Courtroom 2A: the bench, the jury box, counsel tables and the gallery.', plan: [
    '#6###2###6666###2#3#',
    '#...&..JJJJJJ..&...#',
    '#........@.........#',
    '#jjj.....z.....H.*.#',
    '#jjj...............#',
    '#jjj..TTT....TTT...#',
    '#.....hhh....hhh...#',
    '#RRRRRRRR..RRRRRRRR#',
    '#..................#',
    '#pppppppp..pppppppp#',
    '#........::........#',
    '#pppppppp::pppppppp#',
    '#...."...::..i..?..#',
    '#########D##########'] },
  jail: { name: 'County Jail · Booking', floor: 'concrete', floor2: 'lino', rug: '#334155', wall: '#9a958a', blurb: 'Holding cells, the property room and the booking counter.', plan: [
    '#3###4####6####8####',
    '#C.=C#C.=C#C.=C#H*H#',
    '#C..C#C..C#C..C#...#',
    '#CC_C#CC_C#CC_C#...#',
    '#..................#',
    '#...!.........."...#',
    '#ccccccc.@cc.Y..k..#',
    '#........,,,,,,,,,,#',
    '#..==....,,,,i,,?,,#',
    '#P.......,,,,,,,,,P#',
    '#########D##########'] },
  office: { name: 'Office', floor: 'carpet', floor2: 'tile', rug: '#1e3a8a', wall: '#7b8794', blurb: 'A private office, an open office and a waiting area with very old magazines.', plan: [
    '##1##2##4##1##3#',
    '#HH.d.#..d.HH*.#',
    '#...h.#..h.....#',
    '#.....#..@.....#',
    '###_###........#',
    '#..............#',
    '#.Y..dk...dk...#',
    '#....h....h..O.#',
    '#===..?..i...".#',
    '#P.:::::......P#',
    '#######D########'] },
  tower: { name: 'Office Tower Lobby', floor: 'marble', rug: '#1e293b', wall: '#6f8299', blurb: 'Elevators, the security desk and a lobby with a fake ficus.', plan: [
    '##U##U##U####6##3#',
    '#................#',
    '#.P....&..&....P.#',
    '#................#',
    '#.....qqqqqq...*.#',
    '#......@..@......#',
    '#.%%%%......%%%%.#',
    '#................#',
    '#.==..:::::...==.#',
    '#..i..:::::..?.".#',
    '#P..............P#',
    '########D#########'] },
  cafe: { name: 'Café', floor: 'wood', floor2: 'tile', rug: '#78350f', wall: '#6b4226', blurb: 'Espresso machines, a pastry case, comfy couches and a bar along the window.', plan: [
    '##7777##2##1##1#',
    '#QQgFw.#.e..e.*#',
    '#..@...#.:::...#',
    '#ccccc.#.:::.l.#',
    '#..............#',
    '#.t.t.t..SSSS..#',
    '#..............#',
    '#.t.t."..i..?..#',
    '#P............P#',
    '#######D########'] },
  barber: { name: 'Barbershop', floor: 'checker', rug: '#1f2937', wall: '#1e3a8a', blurb: 'Four chairs, a wall of mirrors and the best gossip in the district.', plan: [
    '##2##2##8##3##',
    '#w.w.w.w..H*.#',
    '#m.m.m.m.....#',
    '#..@...@.....#',
    '#............#',
    '#.====..qq...#',
    '#......"...i.#',
    '#.ee..?......#',
    '#P..........P#',
    '######D#######'] },
  books: { name: 'Bookstore', floor: 'wood', rug: '#14532d', wall: '#5b4a3a', blurb: 'Shelves to the ceiling, a reading nook and a cat who judges your choices.', plan: [
    '##2##1###1##2###',
    '#[[[[.[[[[.[[*.#',
    '#..............#',
    '#.[[.[[.[[.[[..#',
    '#.[[.[[.[[.[[..#',
    '#..............#',
    '#.ee..:::.tS...#',
    '#.l...:::.."...#',
    '#qq@...i....?.P#',
    '#P.............#',
    '#######D########'] },
  pizza: { name: 'Pizzeria', floor: 'checker', floor2: 'tile', rug: '#991b1b', wall: '#166534', blurb: 'Brick ovens, red booths and a jukebox stuck on one song.', plan: [
    '##7777##1##2##1#',
    '#gggF.ww#..~..*#',
    '#..@....#......#',
    '#cccq.@.#bTb.N.#',
    '#..............#',
    '#.t..t..bTb.bTb#',
    '#..............#',
    '#.t..t."..i..?.#',
    '#P............P#',
    '#######D########'] },
  library: { name: 'Library', floor: 'carpet', floor2: 'wood', rug: '#7f1d1d', wall: '#8b7355', blurb: 'Stacks, study tables, public computers and a circulation desk ruled with quiet authority.', plan: [
    '#1##1##6##3##1##1###',
    '#[[[[[.[[[[[.[[[[[.#',
    '#..................#',
    '#[[[[[.[[[[[.[[[[[.#',
    '#..................#',
    '#[[[[[.[[[[[.....*.#',
    '#..................#',
    '#.TTT.TTT...kk.kk..#',
    '#.hhh.hhh..........#',
    '#.......i.......l..#',
    '#qqqq@qq...::::..".#',
    '#.......?..::::....#',
    '#P.ee............P.#',
    '#########D##########'] },
  transit: { name: 'Transit Center', floor: 'tile', rug: '#1e293b', wall: '#64748b', blurb: 'Departure boards, rows of benches and a ticket window with a long line.', plan: [
    '#55555##3##8888##1##',
    '#..................#',
    '#.====..====..====.#',
    '#..................#',
    '#.====..====..====.#',
    '#..................#',
    '#.NN.O..qq@qq...*..#',
    '#........!.........#',
    '#..i....."....?....#',
    '#P..y..........y..P#',
    '#########D##########'] },
  clinic: { name: 'Clinic', floor: 'tile', floor2: 'lino', rug: '#0e7490', wall: '#94a3b8', blurb: 'Two exam rooms, the doctor\'s office, the front desk and a very quiet waiting room.', plan: [
    '##3##2##6##2##1###',
    '#B.w#B.w#H.k.d.*.#',
    '#B..#B..#...h....#',
    '#.:.#.:.#........#',
    '##_###_###_#######',
    '#................#',
    '#qqqq@qq....O.Q..#',
    '#................#',
    '#.===.===...e.e..#',
    '#.."...?...i.....#',
    '#P...:::::.....P.#',
    '########D#########'] },
  laundromat: { name: 'Laundromat', floor: 'lino', rug: '#334155', wall: '#0e7490', blurb: 'Rows of washers and dryers, a folding table and machine seven, the quarter-eater.', plan: [
    '##1##4##1##3##1#',
    '#ffffffffff.N.*#',
    '#..............#',
    '#.ffff..ffff...#',
    '#.ffff..ffff...#',
    '#..............#',
    '#.TTT..====..O.#',
    '#.."..?....i...#',
    '#qq@.........yP#',
    '#######D########'] },
  salon: { name: 'Nail Salon', floor: 'tile', rug: '#9d174d', wall: '#db2777', blurb: 'Manicure tables, pedicure chairs and a wall of a thousand polish colors.', plan: [
    '##2##8##2##1##',
    '#T.T.T.T..H*.#',
    '#h@h.h.h.....#',
    '#............#',
    '#m.m.m...ww..#',
    '#............#',
    '#.eee..qq....#',
    '#..."..?..i..#',
    '#P..........P#',
    '######D#######'] },
  gym: { name: 'Boxing Gym', floor: 'concrete', rug: '#c9c3b4', wall: '#7a2e2e', blurb: 'The ring, heavy bags, a weight rack and a coach who sees everything.', plan: [
    '#4##2##8888##3##2###',
    '#WWWW..o.o.o..LLLL.#',
    '#..................#',
    '#..RRRRRRRRR.......#',
    '#..R:::::::R...*...#',
    '#..R:::@:::R.......#',
    '#..R:::::::R.......#',
    '#..RRRR_RRRR.......#',
    '#..................#',
    '#.o.o.o....=====...#',
    '#.."..i....?...O.N.#',
    '#P................P#',
    '#########D##########'] },
  center: { name: 'Community Center', floor: 'wood', floor2: 'lino', rug: '#166534', wall: '#b0703f', blurb: 'The game room, a big hall with folding tables and a kitchen that runs on volunteers.', plan: [
    '#1##4##2##9999##1###',
    '#{..{..#.T.T.T.T.*.#',
    '#......#.h.h.h.h...#',
    '#......_...........#',
    '#..V...#.T.T.T.T...#',
    '#.ee...#.h.h.h.h...#',
    '####_###...........#',
    '#..................#',
    '#gwwF..@...::::....#',
    '#cccc......::::..N.#',
    '#..i..?..."........#',
    '#P................P#',
    '#########D##########'] },
  marina: { name: 'Marina & Bait', floor: 'wood', rug: '#0369a1', wall: '#0e7490', blurb: 'Tackle on the walls, live bait tanks, coolers and fishing stories of questionable accuracy.', plan: [
    '##1##8##1##2##1#',
    '#rrrr.FFFF..ss*#',
    '#..............#',
    '#.ss.ss.xx.xx..#',
    '#..............#',
    '#.XXX.......e..#',
    '#..............#',
    '#qq@q...."..?..#',
    '#P....i.......P#',
    '#######D########'] },
  truckstop: { name: 'Truck Stop', floor: 'lino', floor2: 'checker', rug: '#1e3a8a', wall: '#2563eb', blurb: 'A grill counter, booths, a convenience store and coffee strong enough to drive on.', plan: [
    '#7777##1##1##888##3#',
    '#gggww.F#FFFFFF.QQ.#',
    '#..@...._........*.#',
    '#cccccc.#.ss.ss.ss.#',
    '#SSSSSS..........N.#',
    '#..................#',
    '#bTb.bTb...ss.ss...#',
    '#..................#',
    '#bTb.bTb..qq@qq..y.#',
    '#..."...i.....?....#',
    '#P................P#',
    '#########D##########'] }
};
// building kinds that can be entered and which plan they use: ENTER lives in gametext.js (the street needs it at boot; this module loads later)

// staff: what they look like and what they say when you talk to them
const K = (shirt, pants, hat, extra) => Object.assign({ shirt, pants, hat: hat || 'none' }, extra || {});
export const STAFF = {
  hq: [[K('#22355e', '#1b2a4a', 'cap', { hatCol: '#16213d', patch: '#f5b800' })], ['"Roll call is at 0545. That means 0530."', '"You call that a gig line? Fix it before the sergeant sees it."', '"Grab a radio, check your batteries, then check them again."', '"Shirt stays on? Boot bands on? Then why does your uniform look like that?"']],
  substation: [[K('#22355e', '#1b2a4a', 'cap', { hatCol: '#16213d', patch: '#f5b800' })], ['"The coffee maker was here before the building. Respect it."', '"Paperwork is due before end of watch. Ask me how I know."']],
  dispatch: [[K('#334155', '#1f2937', 'headset', { patch: '#9ca3af' })], ['"I hear everything. Yes, even that."', '"Clear and concise on the radio, cadet. Nobody needs the director\'s cut."', '"If you key up and say \'umm\' one more time..."']],
  records: [[K('#7c3aed', '#1f2937', 'none', { patch: '#ddd6fe', lanyard: '#7c3aed' })], ['"Confirm the hit before you act on it. Always."', '"The terminal is not for checking your ex. We log everything."', '"Forgot your RSA token? Then you forgot how to log in. Congratulations."']],
  bank: [[K('#e5e7eb', '#374151', 'none', { tie: '#1e3a8a', plain: true })], ['"Can I help you, officer? Oh, in training. Can I help you, almost-officer?"', '"The vault is on a time lock. So is my lunch break."']],
  diner: [[K('#f2f2f2', '#111', 'none', { patch: '#d22d3d', apron: '#ffffff' })], ['"Coffee? Of course coffee. Sit anywhere, hon."', '"The pie is fresh. The coffee is... present."', '"Third shift always tips the best. Don\'t ask me why."']],
  store: [[K('#1f7a5a', '#1f2937', 'cap', { hatCol: '#1f7a5a' })], ['"Restroom is for customers. You are a customer now. Buy gum."', '"That guy? He comes in every day and buys one banana."']],
  gas: [[K('#d22d3d', '#1f2937', 'cap', { hatCol: '#d22d3d' })], ['"Hot dogs are two for three. Their age is a mystery to us all."', '"Pump four only takes cash. It has opinions."']],
  pawn: [[K('#5b4a3a', '#1f2937')], ['"Everything we take in goes in the log. Serial numbers, photos, ID. All of it."', '"That guitar was Elvis\'s. Probably. Possibly. No."']],
  motel: [[K('#1f7a5a', '#1f2937')], ['"Room 12 again? I\'ll get the key."', '"The ice machine works. It just makes very small ice."']],
  autoshop: [[K('#3b5b7a', '#2a3a4a', 'cap', { hatCol: '#d22d3d' })], ['"Your patrol car makes a noise? They all make a noise."', '"Check your tire pressure before shift. Seriously."']],
  firestation: [[K('#1f2937', '#1f2937', 'none', { patch: '#d22d3d' })], ['"You hungry? We made chili. We always made chili."', '"Stage until we tell you it\'s safe. Then come get your report."']],
  church: [[K('#1f2937', '#1f2937', 'none', { patch: '#fff' })], ['"Our pantry is open Tuesdays. Send anyone who needs it."', '"You look tired, young one. There are cookies in the back."']],
  school: [[K('#7c3aed', '#374151', 'none', { lanyard: '#7c3aed' })], ['"Sign in at the front office, please. Yes, even you."', '"The kids want to know if you have a dog. The K9 cadets are very popular here."']],
  apartments: [[K('#4b5563', '#1f2937', 'cap', { hatCol: '#374151' })], ['"Building manager. I have a key for everything except my own office."', '"Mrs. Alvarez in 3C makes the best flan. That is not police business. Still true."']],
  houses: [[K('#c0392b', '#2c3e50')], ['"Thanks for stopping by, officer. Want some lemonade?"', '"The neighbor\'s dog is the real problem around here."']],
  warehouse: [[K('#f97316', '#1f2937', 'helmet', { hatCol: '#f5d000', vest: '#d4ff3a', vestText: '' })], ['"Key holder here. Alarm went off at the back door again."', '"Watch the forklift. It has the right of way and it knows it."']],
  storage: [[K('#c56a2b', '#1f2937', 'cap', { hatCol: '#c56a2b' })], ['"Unit 14 is paid up. Unit 15 smells weird. Not my business."']],
  courthouse: [[K('#111827', '#111827', 'none', { patch: '#f5b800' })], ['"All rise. Just kidding. Sit. Court\'s in recess."', '"Write your reports like a defense attorney will read them. Because one will."']],
  jail: [[K('#4b5563', '#1f2937', 'none', { patch: '#f5b800' })], ['"Search them before they come through my door. Every time."', '"Property bag sealed and inventoried, or I send you back out."']],
  office: [[K('#e5e7eb', '#374151', 'none', { tie: '#7f1d1d', plain: true })], ['"Take a number. We are currently serving number 3. Your number is 74."', '"Have a seat. The magazines are from 2009. Very vintage."']],
  tower: [[K('#111827', '#111827', 'cap', { hatCol: '#111827', patch: '#9ca3af' })], ['"Elevator three is haunted. Take two."', '"You need to sign in. Everyone signs in. Even the pizza guy."']],
  cafe: [[K('#6b4226', '#1f2937', 'none', { apron: '#1f2937' })], ['"One cop discount coffee, coming up. Cadets get the cadet discount: a smile."', '"Oat milk? Almond? Regular? Okay, regular. You look like a regular."']],
  barber: [[K('#111827', '#374151', 'none', { apron: '#e5e7eb' })], ['"High and tight? Academy cut? Say less."', '"Sit still. Last cadet flinched and now he has a part he did not ask for."', '"I hear everything in this chair. Everything."']],
  books: [[K('#14532d', '#374151', 'none', { lanyard: '#14532d' })], ['"Police procedurals are in the back. They get everything wrong. People love them."', '"Yes, the cat is for sale. No, not really. The cat owns the store."']],
  pizza: [[K('#f2f2f2', '#111', 'none', { apron: '#d22d3d' })], ['"Slice of Justice special: pepperoni, sausage and a side of due process."', '"We deliver to the substation. They tip in donuts. It is a fair trade."']],
  library: [[K('#7c3aed', '#374151', 'none', { lanyard: '#7c3aed' })], ['"Shh. Including your radio."', '"Your textbooks are due. Both of them. Do not make me come to the academy."']],
  transit: [[K('#1e3a8a', '#1f2937', 'cap', { hatCol: '#1e3a8a' })], ['"The 14 is late. The 14 is always late. The 14 has been late since 1997."', '"Lost and found has three umbrellas and one very confused parrot."']],
  clinic: [[K('#7dd3fc', '#7dd3fc', 'none', { lanyard: '#0e7490' })], ['"Sign in, please. Insurance card, ID, and a list of every way you hurt yourself at PT."', '"Hydrate, cadet. Your CamelBak should be full, not decorative."']],
  laundromat: [[K('#e5e7eb', '#374151', 'none')], ['"Machine seven eats quarters. Machine seven has always eaten quarters."', '"Somebody left a whole PT uniform in dryer three. Shirt, shorts, black ankle socks. Yours?"']],
  salon: [[K('#f9a8d4', '#374151', 'none', { apron: '#fff' })], ['"Short and clean for the academy, right? Regulation nails. I know the rules."', '"You need to relax, hon. Your shoulders are up by your ears."']],
  gym: [[K('#111827', '#d22d3d', 'none')], ['"Hands up! Chin down! Oh, you just came in to talk. Still: hands up."', '"Best fights are the ones you never have to throw a punch in."']],
  center: [[K('#166534', '#374151', 'cap', { hatCol: '#166534' })], ['"Free pizza Thursdays. Bring your class. Bring the K9."', '"We teach kids to play chess here. Some of them could teach your sergeant."']],
  marina: [[K('#556b2f', '#5d4037', 'cap', { hatCol: '#556b2f' })], ['"Live shrimp, cold drinks and the best fishing gossip on the river."', '"Biggest fish I ever caught? Still in the river. Out of respect."']],
  truckstop: [[K('#2563eb', '#1f2937', 'cap', { hatCol: '#f5b800' })], ['"Coffee is fresh every four hours whether it needs it or not."', '"Eleven states, one shower. Shower shoes required. Trust me."']]
};
// one detail in every interior that tells you about the people who use it: a small thing by the plant, noticed when you
// walk past (art guide: interiors as rich as the streets). [what it is, the line you notice]
export const DETAILS = {
  hq: ['board', 'A whiteboard by the lockers: DAYS SINCE A BACKING CRASH, 3. Somebody crossed out 41.'],
  substation: ['rack', 'A rain jacket on the hook, two sizes too big. The name tape says WALSH.'],
  dispatch: ['stack', 'A stack of thank-you cards, every one addressed to "the voice on the radio."'],
  records: ['box', 'A box marked RETURN TO OWNER. Inside, a kid\'s bike lock and a wedding ring.'],
  bank: ['board', 'A framed first dollar from 1961, signed by a teller who still works the morning shift.'],
  diner: ['rack', 'A row of mugs on hooks. Three have badge numbers painted on them in nail polish.'],
  store: ['box', 'A coffee can by the register: "For the Nguyens\' new roof." It\'s half full of ones.'],
  gas: ['stack', 'A taped-up list behind the counter of drivers who still owe for gas. Most are crossed off.'],
  pawn: ['board', 'A trumpet on a stand, tagged NOT FOR SALE. Pawned in 1994. Never picked up, never sold.'],
  motel: ['bucket', 'A bucket under a ceiling drip. Someone has drawn a smiley face on it.'],
  autoshop: ['board', 'Polaroids of every car they ever brought back, pinned in rows. One of them is a cruiser.'],
  firestation: ['box', 'A box of donated stuffed animals for kids at fire scenes, from Riverside Elementary.'],
  church: ['stack', 'Handwritten prayer cards in a basket. The top one asks for the officers on nights.'],
  school: ['board', 'A second-grade poster: OUR HELPERS. A crayon police officer with a very large hat.'],
  apartments: ['box', 'A package kept downstairs for the neighbor in 3B, who works doubles.'],
  houses: ['board', 'School pictures up the stairs. They stop at about twelve, then start again with a baby.'],
  warehouse: ['board', 'A safety sign: 212 DAYS WITHOUT AN INJURY. The 2 has been repainted.'],
  storage: ['box', 'A box of tax returns from 1987, labeled DO NOT THROW OUT, MOM.'],
  courthouse: ['stack', 'Coloring books at the clerk\'s window, for kids waiting on their parents.'],
  jail: ['stack', 'A chess game on the booking counter, halfway through. The deputy is losing.'],
  office: ['rack', 'A suit jacket on the back of a chair. It\'s been there since Friday.'],
  tower: ['board', 'A lobby sign: ELEVATOR 2 OUT OF ORDER. Under it, in pen: "since March."'],
  cafe: ['board', 'A chalkboard: SUSPENDED COFFEES, 14. Paid ahead for whoever needs one.'],
  barber: ['board', 'Photos of the same boy\'s haircut, every first day of school for nine years.'],
  books: ['stack', 'A shelf of staff picks. Every card is in the same handwriting.'],
  pizza: ['board', 'A signed photo of the team that won state in 2011. Half of them work here now.'],
  library: ['stack', 'A sign-up sheet for free GED tutoring. Every slot is filled.'],
  transit: ['board', 'A lost-and-found board covered in mittens nobody came back for.'],
  clinic: ['box', 'A basket of reading glasses by the sign-in sheet: "Take a pair."'],
  laundromat: ['board', 'A corkboard of babysitting flyers, every tab with the same phone number torn off.'],
  salon: ['board', 'A photo wall of brides, and in the corner one groom who came in for his nails.'],
  gym: ['board', 'Old fight posters. The oldest is the owner, fifty years and fifty pounds ago.'],
  center: ['box', 'A crate of donated school supplies, sorted by grade, with sticky notes on each pile.'],
  marina: ['board', 'A tide chart, with the 2017 storm\'s water line drawn on the wall above it.'],
  truckstop: ['stack', 'A board of postcards from drivers, from every state but Hawaii.']
};
export const SECRETS = {
  hq: ['The Sergeant\'s Snack Drawer', 'Full of beef jerky and a note that says "I counted these."'],
  substation: ['The Lost Pen Graveyard', 'Under the report-room desk. Forty-one issued pens. None of them work.'],
  dispatch: ['The Calm Chair', 'Ergonomic, heated and legendary. Nobody else is allowed to sit in it.'],
  records: ['The Misfiled Box from 1998', 'Labeled "MISC (DO NOT OPEN)". You do not open it.'],
  bank: ['The Pen Chained to the Desk', 'Chained up for its own protection. It has escaped twice.'],
  diner: ['The Walk-In Cooler Mystery', 'A single pie labeled "SARGE. TOUCH IT AND DIE."'],
  store: ['The Expired Snack Shelf', 'Discounted for a reason. That reason is time.'],
  gas: ['The Roller Grill of Destiny', 'The hot dog in slot 3 has been turning since Tuesday.'],
  pawn: ['The Cursed Accordion', 'Nobody pawned it. It was just here one morning.'],
  motel: ['The Ice Machine Shrine', 'Someone left a thank-you note for the ice machine.'],
  autoshop: ['The Calendar from 2003', 'Still on February. Nobody will turn the page.'],
  firestation: ['The Chili Recipe Vault', 'A locked recipe box with a sign: "CAPTAIN ONLY".'],
  church: ['The Choir\'s Secret Kazoo', 'Used once, at Easter. Never spoken of again.'],
  school: ['The Lost & Found Mountain', 'Two hundred hoodies and one trombone.'],
  apartments: ['The Package Pile', 'Every package for apartment 4B. There is no apartment 4B.'],
  houses: ['The Junk Drawer', 'Batteries, rubber bands, a single key to nothing. Every house has one.'],
  warehouse: ['The Forklift Name Tag', 'Its name is Gerald. Gerald has seen things.'],
  storage: ['The Unit Nobody Rents', 'Unit 13. Discounted 90%. Still nobody rents it.'],
  courthouse: ['The Judge\'s Candy Jar', 'Peppermints only. A strong legal precedent.'],
  jail: ['The Booking Photo Wall of Fame', 'Not the arrestees. The staff\'s worst ID photos.'],
  office: ['The Ancient Fax Machine', 'It still beeps every morning at 0900. Nobody knows who it is calling.'],
  tower: ['The Fake Ficus', 'Watered daily by the night guard. Out of respect.'],
  cafe: ['The Tip Jar Manifesto', 'A three-page essay taped to the tip jar about the meaning of foam.'],
  barber: ['The Wall of Bad Haircuts', 'Polaroids of every cadet who said "just a little off the top."'],
  books: ['The Cat\'s Throne', 'A cushion on top of the true crime shelf. Do not sit there.'],
  pizza: ['The Secret Menu', '"The Rookie": cheese, extra cheese, and a pep talk.'],
  library: ['The Highlighted Vehicle Operations Chapter', 'Every single line is yellow. A previous cadet was here.'],
  transit: ['The Lost Umbrella Pile', 'Forty-three umbrellas. It has never once rained in here.'],
  clinic: ['The Sticker Drawer', 'For brave patients. Every cadet who comes in leaves with a dinosaur sticker.'],
  laundromat: ['Machine Seven\'s Quarter Stash', 'Forty dollars in quarters behind the panel. Machine seven has been saving.'],
  salon: ['The Polish Wall', 'Nine hundred colors. Three of them are named after cops.'],
  gym: ['The Mouthguard Graveyard', 'A bucket labeled "LOST". You do not reach in.'],
  center: ['The Chess Trophy Case', 'A ten-year-old has beaten every officer in the district.'],
  marina: ['The Wall of Fish Lies', 'Photos of enormous fish. Several are clearly the same fish.'],
  truckstop: ['The Shower Shoe Hall of Fame', 'A shelf of abandoned shower shoes from all fifty states.']
};
export const STAFF_LINES = (k) => (STAFF[k] || STAFF.office)[1];

// furniture that blocks walking; anything else listed here can be walked over
const FURN = 'LkdhjTcsFXBprxCSbPeuVJRaMKEAZGHINOQYgltqwyz=%^&~fmWo[{n';
const ORIENT = new Set('LkdhjcsFXBprbeuVJRaMKGHINQYgqwz=^mW[{'); // pieces with a long side or a front
// static pieces become cached pixel art (drawn once); the animated ones (screens, a TV, lights, a steaming pot) stay live
const LIVE = new Set('kVQg~fEAq');
const SOFT = 'hjS';
const WALLS = '#123456789vU';
// ---------- building an interior as a small map ----------
// five variations of every interior, in the style of its district: the layout mirrored on half of them, the walls,
// floor and rug from the district's palette, and a few pieces along the back wall in the district's taste
const ISTYLE = { civic: { wall: ['#3d4f7a', '#6b5b4e', '#4b5d73'], floor: ['marble', 'tile', 'carpet'], rug: ['#1f3a6b', '#7f1d1d', '#14532d'], extra: 'Pnh' },
  commercial: { wall: ['#9a3412', '#0e7490', '#7c3aed'], floor: ['checker', 'lino', 'tile'], rug: ['#be185d', '#0e7490', '#b45309'], extra: 'PhP' },
  downtown: { wall: ['#334155', '#475569', '#1e293b'], floor: ['marble', 'tile', 'carpet'], rug: ['#1e3a8a', '#334155', '#7f1d1d'], extra: 'Pnh' },
  industrial: { wall: ['#57534e', '#78716c', '#44403c'], floor: ['concrete', 'lino', 'wood'], rug: ['#a16207', '#3f3f46', '#7c2d12'], extra: 'xHx' },
  residential: { wall: ['#b0703f', '#8a8a5c', '#7b8794'], floor: ['wood', 'carpet', 'lino'], rug: ['#166534', '#9a3412', '#1d4ed8'], extra: 'PnP' } };
const SWAPFLOOR = new Set(['tile', 'lino', 'carpet', 'marble', 'wood']); // a gym keeps its concrete and a diner its checkerboard
// walls in the art guide's register: the colour stays, the shout goes (pulled about halfway to a warm grey of the same brightness)
const muteWall = (h) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), L = .299 * p[0] + .587 * p[1] + .114 * p[2], gr = [L * 1.04, L, L * .93]; return '#' + p.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (gr[i] - v) * .48))).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export function variantOf(lot, outW) { return Math.abs(((lot.ox || lot.x || 0) * 7 + (lot.oy || lot.y || 0) * 13 + ((outW && outW.did) || 0) * 3)) % 5; }
export function buildInterior(lot, outW, idx) {
  const key = (lot.name && BYNAME[lot.name]) || ENTER[lot.kind], pl = PLANS[key], vi = lot.variant != null ? lot.variant : variantOf(lot, outW), st = ISTYLE[(outW && outW.D && outW.D.theme) || 'civic'] || ISTYLE.civic, sv = vi - 2;
  const rows = vi === 1 || vi === 3 ? pl.plan.map((r) => [...r].reverse().join('')) : pl.plan, h = rows.length, w = rows[0].length; // mirrored on variations 1 and 3
  const ox = Math.floor((N - w) / 2), oy = Math.floor((N - h) / 2);
  const g = new Uint8Array(N * N), at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : g[y * N + x]), set = (x, y, v) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = v; };
  const I = { inside: true, key, kind: lot.kind, name: lot.name || pl.name, blurb: pl.blurb, did: outW.did, D: outW.D, g, at, set, buildings: [], props: [], lots: [], lights: [], parking: [], walk: [], quiet: [], gates: [], secrets: [], staff: [], visitors: [], citz: [], infos: [], obs: [], caches: [], river: false, blocked: new Set(), floor: sv >= 0 && SWAPFLOOR.has(pl.floor) ? st.floor[sv] : pl.floor, floor2: pl.floor2 || pl.floor, rug: sv >= 0 && key !== 'gym' ? st.rug[sv] : pl.rug || '#334155', /* the ring's canvas keeps its own colour (a teal one read as a pool) */ wallCol: muteWall(sv >= 0 ? mixHex(pl.wall, st.wall[sv], .55) : pl.wall), variant: vi, w, h, ox, oy, mat: {} };
  const ch = (c, r) => (r < 0 || c < 0 || r >= h || c >= w ? ' ' : rows[r][c]);
  const isWall = (c, r) => WALLS.indexOf(ch(c, r)) >= 0;
  const kits = (STAFF[key] || STAFF.office)[0];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const k = ch(c, r), x = ox + c, y = oy + r;
    if (k === ' ') continue;
    if (WALLS.indexOf(k) >= 0) {
      set(x, y, T.BLDG);
      const front = r === h - 1 || c === w - 1, border = r === 0 || c === 0 || front;
      const face = !isWall(c, r + 1) && ch(c, r + 1) !== ' ' ? 'y' : !isWall(c + 1, r) && ch(c + 1, r) !== ' ' ? 'x' : null;
      I.props.push({ t: 'furn', k: k === '#' || /\d/.test(k) ? 'wall' : k, deco: /\d/.test(k) ? +k : 0, face, x: x + .5, y: y + .5, front, h: front ? 8 : border ? 64 : 34, wall: true, block: true }); // inner partitions stand lower than the outer walls, so a room reads at a glance
      continue;
    }
    set(x, y, T.PLAZA);
    I.mat[y * N + x] = k === ',' ? 2 : k === ':' || (key === 'gym' && (k === 'R' || k === '_')) ? 3 : 1; /* the ring's canvas runs under its ropes */
    if (k === 'D') { I.door = [x + .5, y + .5]; I.props.push({ t: 'furn', k: 'door', x: x + .5, y: y + .5 }); continue; }
    if (FURN.indexOf(k) >= 0) { I.props.push({ t: 'furn', k, x: x + .5, y: y + .5, block: SOFT.indexOf(k) < 0, seed: (c * 7 + r * 13) % 10 }); if (SOFT.indexOf(k) < 0) I.blocked.add(y * N + x); else I.walk.push([x, y]); continue; }
    I.walk.push([x, y]);
    if (k === '@') { I.staff.push({ x: x + .5, y: y + .5, kit: kits[I.staff.length % kits.length] }); I.blocked.add(y * N + x); }
    if (k === '"') { I.visitors.push({ x: x + .5, y: y + .5, seed: c * 31 + r * 17 }); I.blocked.add(y * N + x); }
    if (k === '?') I.citz.push([x + .5, y + .5]);
    if (k === 'i') I.infos.push([x + .5, y + .5]);
    if (k === '!') I.obs.push([x + .5, y + .5]);
    if (k === '$') I.caches.push({ x: x + .5, y: y + .5 });
    if (k === '*') { let s2 = SECRETS[key] || SECRETS.office; const many = Array.isArray(s2[0]), n2 = I.secrets.length; if (many) s2 = s2[n2 % s2.length]; /* a plan with several search spots lists one each, in plan order */ I.secrets.push({ id: 'in:' + outW.did + ':' + key + ':' + idx + (many ? ':' + n2 : ''), name: s2[0], text: s2[1], x: x + .5, y: y + .5 }); }
  }
  // the district's extras along the back wall (variations 2 to 4): only where nothing is in the way
  if (sv >= 0) { const busy = new Set(); [I.citz, I.infos, I.obs].forEach((L) => L.forEach(([x, y]) => busy.add(Math.floor(y) * N + Math.floor(x)))); I.caches.concat(I.secrets).forEach((q) => busy.add(Math.floor(q.y) * N + Math.floor(q.x)));
    const free = (x, y) => at(x, y) === T.PLAZA && !I.blocked.has(y * N + x) && !busy.has(y * N + x), spots = I.walk.filter(([x, y]) => at(x, y - 1) === T.BLDG && free(x, y) && free(x - 1, y) && free(x + 1, y) && free(x, y + 1) && free(x - 1, y + 1) && free(x + 1, y + 1) && !(I.door && Math.abs(x + .5 - I.door[0]) + Math.abs(y + .5 - I.door[1]) < 4));
    let n = 0; for (let i = (vi * 3) % Math.max(1, spots.length); n < 3 && spots.length && i < spots.length * 2; i += Math.max(2, Math.floor(spots.length / 3))) { const [x, y] = spots[i % spots.length]; if (!free(x, y) || !free(x - 1, y) || !free(x + 1, y)) continue; const k = st.extra[n % st.extra.length];
      I.props.push({ t: 'furn', k, x: x + .5, y: y + .5, block: SOFT.indexOf(k) < 0, seed: (x * 7 + y * 13) % 10 }); if (SOFT.indexOf(k) < 0) I.blocked.add(y * N + x); I.walk = I.walk.filter(([a, b]) => a !== x || b !== y); n++; } }
  // set dressing (interior overhaul, pass 3): long bare walls and empty corners made rooms read unfinished. A plain
  // back-wall face now and then gets what that kind of place hangs on its walls (a clock and a notice board in civic
  // buildings, a fire extinguisher by code everywhere, posters and art in shops and homes), and a free back corner
  // gets a bin. Fixed by the building and its variation, so the same room looks the same every visit.
  { const CIVIC = new Set(['hq', 'substation', 'dispatch', 'records', 'courthouse', 'jail', 'school', 'transit', 'library', 'clinic', 'tower', 'office', 'firestation', 'center', 'church']), HOME = new Set(['houses', 'apartments', 'motel']);
    const pool = CIVIC.has(key) ? [3, 4, 6, 10, 11, 10] : HOME.has(key) ? [2, 11, 2] : [2, 8, 11, 10]; let clock = I.props.some((q) => q.deco === 3), ext = 0, put = 0;
    const plain = I.props.filter((q) => q.wall && !q.deco && q.face && !q.front && q.h === 64);
    plain.forEach((q, i) => { if (put >= 6) return; const hsh = (Math.floor(q.x) * 73 + Math.floor(q.y) * 31 + vi * 11) % 13; if (hsh > 2) return;
      const nearDeco = I.props.some((o) => o !== q && o.wall && o.deco && Math.abs(o.x - q.x) + Math.abs(o.y - q.y) < 2.1); if (nearDeco) return;
      let d = pool[(hsh + i) % pool.length]; if (d === 3 && clock) d = 11; if (d === 10 && ext >= 2) d = 11; if (d === 3) clock = true; if (d === 10) ext++; q.deco = d; put++; });
    const busy = new Set(); [I.citz, I.infos, I.obs].forEach((L) => L.forEach(([x, y]) => busy.add(Math.floor(y) * N + Math.floor(x)))); I.caches.concat(I.secrets, I.staff, I.visitors).forEach((q) => busy.add(Math.floor(q.y) * N + Math.floor(q.x)));
    const freeT = (x, y) => at(x, y) === T.PLAZA && !I.blocked.has(y * N + x) && !busy.has(y * N + x) && !(I.door && Math.abs(x + .5 - I.door[0]) + Math.abs(y + .5 - I.door[1]) < 3.5);
    let bins = 0; I.walk.filter(([x, y]) => freeT(x, y) && at(x, y - 1) === T.BLDG && (at(x - 1, y) === T.BLDG || at(x + 1, y) === T.BLDG)).forEach(([x, y]) => { if (bins >= 2 || ((x * 5 + y * 3 + vi) % 3)) return; I.props.push({ t: 'furn', k: 'bin', x: x + .5, y: y + .5, block: true, seed: (x * 7 + y) % 10 }); I.blocked.add(y * N + x); bins++; });
    I.walk = I.walk.filter(([x, y]) => !I.blocked.has(y * N + x)); }
  // orientation: every piece follows the line it's part of (a rail, a row of counters, pews, lockers), or runs along the
  // wall it stands against; a rail corner runs both ways
  { const at0 = (c, r) => ch(c - ox + 0, r), kindAt = (x, y) => ch(x - ox, y - oy);
    I.props.forEach((q) => { if (q.t !== 'furn' || q.wall || !ORIENT.has(q.k)) return; const x = Math.floor(q.x), y = Math.floor(q.y), same = (dx, dy) => { const k2 = kindAt(x + dx, y + dy); return k2 === q.k || (q.k === 'R' && k2 === '_'); };
      const ax = same(-1, 0) || same(1, 0), ay = same(0, -1) || same(0, 1), wallX = WALLS.indexOf(kindAt(x - 1, y)) >= 0 || WALLS.indexOf(kindAt(x + 1, y)) >= 0, wallY = WALLS.indexOf(kindAt(x, y - 1)) >= 0 || WALLS.indexOf(kindAt(x, y + 1)) >= 0;
      const tbl = (dx, dy) => /[TdktJ]/.test(kindAt(x + dx, y + dy));
      q.ax = ax && ay ? (q.k === 'R' ? 'xy' : 'x') : ay ? 'y' : ax ? 'x' : (q.k === 'h' || q.k === 'j') ? (tbl(-1, 0) || tbl(1, 0) ? 'y' : 'x') : wallX && !wallY ? 'y' : 'x';
      if ('bphje'.indexOf(q.k) >= 0 && ((q.ax === 'x' && tbl(0, -1)) || (q.ax === 'y' && tbl(-1, 0)))) q.fl = 1; /* a seat faces its table: its back goes to the other side */ }); }
  // pieces that depend on the room: a shelf in a shop sells things, a shelf anywhere else holds supplies; the tower's doors are elevators
  { const SHOP = new Set(['store', 'gas', 'truckstop', 'pawn', 'marina', 'pizza', 'cafe', 'salon', 'barber']); I.props.forEach((q) => { if (q.t !== 'furn') return; if (q.k === 's' && !SHOP.has(key)) q.v = key === 'books' || key === 'library' ? 'books' : 'supply'; if (q.k === 'U' && (key === 'tower' || key === 'office')) q.v = 'elev'; if (q.k === 'R' && key === 'gym') q.v = 'ring'; }); }
  // the runs (interior overhaul): bits 1 +x, 2 +y, 4 -x, 8 -y for neighbours of the same run; walls join walls, cell bars join bars and walls, and know where their doorway is
  { const kindAt = (x, y) => ch(x - ox, y - oy), isW = (c) => WALLS.indexOf(c) >= 0, DIRS = [[1, 0, 1], [0, 1, 2], [-1, 0, 4], [0, -1, 8]];
    I.props.forEach((q) => { if (q.t !== 'furn' || q.k === 'door' || q.k === 'beam' || q.k === 'detail') return; const x = Math.floor(q.x), y = Math.floor(q.y), k0 = kindAt(x, y); let nb = 0, dr = 0;
      DIRS.forEach(([dx, dy, bit]) => { const c = kindAt(x + dx, y + dy); if (q.wall ? isW(c) : q.k === 'C' ? (c === 'C' || isW(c)) : c === k0) nb |= bit; if (q.k === 'C' && c === '_') dr |= bit; }); q.nb = nb; q.dr = dr; }); }
  // small life: a coffee maker steaming on the first counter, and light through the doorway with dust drifting in it
  { const cn = I.props.find((q) => q.k === 'c' || q.k === 'q'); if (cn) cn.life = 'coffee';
    if (I.door) I.props.push({ t: 'furn', k: 'beam', x: I.door[0], y: I.door[1] - 1.2, block: false }); }
  // the telling detail, on a free floor tile beside the room's plant
  { const dt = DETAILS[key]; const pl0 = dt && (I.props.find((q) => q.k === 'P') || I.props.find((q) => /^[dTcskJxr]$/.test(q.k))); /* the plant, or other furniture where there's none */ if (pl0) { const px0 = Math.floor(pl0.x), py0 = Math.floor(pl0.y);
      const spot = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]].map(([dx, dy]) => [px0 + dx, py0 + dy]).find(([x, y]) => at(x, y) === T.PLAZA && !I.blocked.has(y * N + x) && !(I.door && x === Math.floor(I.door[0]) && Math.abs(y - I.door[1]) < 2.5))
        || I.walk.filter(([x, y]) => !I.blocked.has(y * N + x) && !(I.door && Math.abs(x + .5 - I.door[0]) + Math.abs(y + .5 - I.door[1]) < 3)).sort((u, v) => Math.hypot(u[0] - px0, u[1] - py0) - Math.hypot(v[0] - px0, v[1] - py0))[0]; /* a full corner: the nearest free floor */
      if (spot) { I.props.push({ t: 'furn', k: 'detail', obj: dt[0], x: spot[0] + .5, y: spot[1] + .5, block: true }); I.blocked.add(spot[1] * N + spot[0]); I.walk = I.walk.filter(([x, y]) => x !== spot[0] || y !== spot[1]); I.details = [{ x: spot[0] + .5, y: spot[1] + .5, text: dt[1], id: key }]; } } }
  // nothing walls a room off: every bit of floor must be reachable from the door. Where furniture closes a room or a
  // corner, the piece in the gap comes out (a gap in the counter, a missing chair); where an inner wall does, it gets a
  // doorway. Staff and the things you look for stay put.
  if (I.door) for (let pass = 0; pass < 40; pass++) {
    const s0 = (Math.floor(I.door[1]) - 1) * N + Math.floor(I.door[0]), reach = new Set([s0]), q = [s0], free = (k) => g[k] === T.PLAZA && !I.blocked.has(k);
    while (q.length) { const k = q.pop(); for (const d of [1, -1, N, -N]) { const k2 = k + d; if (!reach.has(k2) && free(k2)) { reach.add(k2); q.push(k2); } } }
    const lost = new Set(); for (let y = oy; y < oy + h; y++) for (let x = ox; x < ox + w; x++) { const k = y * N + x; if (free(k) && !reach.has(k)) lost.add(k); }
    if (!lost.size) break;
    const nb = (k, S) => [1, -1, N, -N].some((d) => S.has(k + d)), keyOf = (pp) => Math.floor(pp.y) * N + Math.floor(pp.x);
    const furn = I.props.filter((pp) => pp.t === 'furn' && pp.block && !pp.wall && pp.k !== 'detail' && I.blocked.has(keyOf(pp)));
    let pick = furn.find((pp) => nb(keyOf(pp), lost) && nb(keyOf(pp), reach)), wallGap = false;
    if (!pick) { pick = I.props.find((pp) => pp.wall && pp.h === 34 && (() => { const k = keyOf(pp); return (lost.has(k - 1) || lost.has(k + 1)) && (reach.has(k - 1) || reach.has(k + 1)) || (lost.has(k - N) || lost.has(k + N)) && (reach.has(k - N) || reach.has(k + N)); })()); wallGap = !!pick; }
    if (!pick) pick = furn.find((pp) => nb(keyOf(pp), lost)) || furn.find((pp) => nb(keyOf(pp), reach) && [1, -1, N, -N].some((d) => !free(keyOf(pp) + d) && nb(keyOf(pp) + d, lost)));
    if (!pick) break;
    const k = keyOf(pick); I.props.splice(I.props.indexOf(pick), 1); I.blocked.delete(k); if (wallGap) { g[k] = T.PLAZA; I.mat[k] = 1; } I.walk.push([k % N, Math.floor(k / N)]); (I.opened = I.opened || []).push(pick.k);
  }
  for (const f of BUILT) { try { f(I, lot); } catch (e) { /* a story's seat never breaks the room */ } }
  I.quiet = I.walk.slice();
  I.spawn = [I.door[0], I.door[1] - 1];
  I.walkable = (x, y) => at(x, y) === T.PLAZA && !I.blocked.has(y * N + x);
  I.drivable = () => false;
  I.ground = drawFloor(I);
  return I;
}

// ---------- art ----------
const FLOORS = { tile: ['#d9dde3', '#cfd4db'], carpet: ['#4b5d7a', '#46577a'], lino: ['#e4ddcf', '#d9d1c1'], marble: ['#efece6', '#e2ddd4'], wood: ['#b98a5e', '#ad7f55'], concrete: ['#a3a8ad', '#9ba0a5'], checker: ['#f2f2f2', '#2b2b2b'] };
// k: the scale to paint at (the ground's resolution by default; the room repaints at the camera's exact scale once it
// settles, so it goes down 1:1: pass 17)
export function drawFloor(I, k) {
  const pad = 80, x0 = I.ox - 1, y0 = I.oy - 1, x1 = I.ox + I.w, y1 = I.oy + I.h;
  const [c, g] = hiCanvas((x1 - x0 + y1 - y0 + 2) * TW / 2 + pad * 2, (x1 - x0 + y1 - y0 + 2) * TH / 2 + pad * 2, k || GRES), ox = -(x0 - y1 - 1) * TW / 2 + pad, oy = -(x0 + y0) * TH / 2 + pad;
  const RB = [], RT = []; // rug border segments (the outer edges) and the rug's tiles
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const v = I.at(x, y); if (!v) continue;
    const [sx, sy] = iso(x, y); const X = sx + ox, Y = sy + oy, m = I.mat[y * N + x] || 1;
    const tile = () => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + TW / 2, Y + TH / 2); g.lineTo(X, Y + TH); g.lineTo(X - TW / 2, Y + TH / 2); g.closePath(); };
    tile();
    if (v === T.BLDG) { g.fillStyle = '#2a2f38'; g.fill(); continue; }
    const kind = m === 2 ? I.floor2 : I.floor, F = FLOORS[kind] || FLOORS.tile;
    g.fillStyle = kind === 'wood' ? (y % 2 ? F[0] : F[1]) : F[(x + y) % 2]; g.fill();
    if (kind === 'wood') { g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; g.stroke(); }
    if (kind === 'carpet' && (x * 7 + y * 3) % 5 === 0) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fill(); }
    if (m === 3) { // rug: one connected piece, with its border only around the outside
      g.save(); g.translate(X, Y + TH / 2); g.scale(1.04, 1.04); g.beginPath(); g.moveTo(0, -TH / 2); g.lineTo(TW / 2, 0); g.lineTo(0, TH / 2); g.lineTo(-TW / 2, 0); g.closePath(); g.fillStyle = I.rug; g.fill(); g.restore(); /* full squares that overlap a hair: a rug is one piece, no floor showing between its tiles */
      const edge = (dx, dy) => (I.mat[(y + dy) * N + x + dx] !== 3);
      // the border: full-length lines set a few units in from the rug's outer edge, so neighbouring tiles join into one line
      RT.push([X, Y]); /* the rug's own outline: the border is set in from it by clipping, so its corners meet exactly */
      if (edge(0, -1)) RB.push([X, Y, X + TW / 2, Y + TH / 2]); if (edge(1, 0)) RB.push([X + TW / 2, Y + TH / 2, X, Y + TH]);
      if (edge(0, 1)) RB.push([X, Y + TH, X - TW / 2, Y + TH / 2]); if (edge(-1, 0)) RB.push([X - TW / 2, Y + TH / 2, X, Y]);
    }
    // soft contact shadow along walls
    if (I.at(x, y - 1) === T.BLDG) { g.fillStyle = 'rgba(0,0,0,.10)'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + TW / 2, Y + TH / 2); g.lineTo(X + TW / 2 - 8, Y + TH / 2 + 4); g.lineTo(X - 8, Y + 4); g.closePath(); g.fill(); }
    if (I.at(x - 1, y) === T.BLDG) { g.fillStyle = 'rgba(0,0,0,.10)'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - TW / 2, Y + TH / 2); g.lineTo(X - TW / 2 + 8, Y + TH / 2 + 4); g.lineTo(X + 8, Y + 4); g.closePath(); g.fill(); }
  }
  if (RB.length) { g.save(); g.beginPath(); RT.forEach(([X, Y]) => { g.moveTo(X, Y); g.lineTo(X + TW / 2, Y + TH / 2); g.lineTo(X, Y + TH); g.lineTo(X - TW / 2, Y + TH / 2); g.closePath(); }); g.clip(); g.lineCap = 'square';
    const edges = () => { g.beginPath(); RB.forEach(([a, b, c2, d]) => { g.moveTo(a, b); g.lineTo(c2, d); }); }; edges(); g.strokeStyle = 'rgba(212,165,55,.75)'; g.lineWidth = 11; g.stroke(); edges(); g.strokeStyle = I.rug; g.lineWidth = 8; g.stroke(); g.restore(); } // a gold line set evenly inside the rug's edge
  { const win = I.props.filter((q) => q.wall && q.deco === 1 && q.face); let kx = I.ox + I.w / 2, ky = I.oy + I.h / 2; if (win.length) { kx = win.reduce((a, q) => a + q.x, 0) / win.length + (win[0].face === 'x' ? 2.5 : 0); ky = win.reduce((a, q) => a + q.y, 0) / win.length + (win[0].face === 'y' ? 2.5 : 0); }
    const [kx0, ky0] = iso(kx, ky), R = Math.max(I.w, I.h) * TW * .42, cx = kx0 + ox, cy = ky0 + oy + TH / 2; // the one light (art guide): the windows, else the middle of the room
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, 'rgba(255,238,205,.2)'); gr.addColorStop(.55, 'rgba(255,238,205,.05)'); gr.addColorStop(1, 'rgba(255,238,205,0)'); g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const vg = g.createRadialGradient(cx, cy, R * .35, cx, cy, R * 1.25); vg.addColorStop(0, 'rgba(8,10,18,0)'); vg.addColorStop(1, 'rgba(8,10,18,.26)'); g.fillStyle = vg; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }
  c.k = k || GRES; return { canvas: c, ox, oy };
}
const sh = (hex, f) => { if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16); const r = Math.min(255, Math.round((n >> 16) * f)), gg = Math.min(255, Math.round(((n >> 8) & 255) * f)), b = Math.min(255, Math.round((n & 255) * f)); return 'rgb(' + r + ',' + gg + ',' + b + ')'; };
// an iso box on a tile: a and b are half-sizes in tiles along x and y, h is height in pixels; ox/oy shift it in tiles
// a round piece (stool, pot, barrel, round table): a cylinder seen from the iso angle, r in tiles, h in pixels; lit on
// the left like every prism, the right third in shade, a thin rim on top. taper < 1 narrows the bottom (a flower pot)
function cyl(g, sx, sy, r, h, col, lift, taper) {
  const rx = r * TW * .7071, ry = r * TH * .7071, up = lift || 0, tp = taper || 1, top = sy - up - h, bot = sy - up, bx = rx * tp, by = ry * tp;
  g.beginPath(); g.ellipse(sx, bot, bx, by, 0, 0, Math.PI); g.lineTo(sx - rx, top); g.ellipse(sx, top, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = sh(col, .8); g.fill();
  g.save(); g.clip(); g.fillStyle = sh(col, .64); g.fillRect(sx + rx * .3, top - ry, rx, h + ry * 2 + 2); g.fillStyle = sh(col, .92); g.fillRect(sx - rx, top - ry, rx * .35, h + ry * 2 + 2); g.restore();
  g.beginPath(); g.ellipse(sx, top, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.strokeStyle = sh(col, 1.25); g.lineWidth = 1; g.beginPath(); g.ellipse(sx, top, rx - .5, ry - .5, 0, Math.PI, Math.PI * 2); g.stroke();
}
let MIR = false; // drawing a piece turned to the other axis (mirrored): its two visible sides swap shades so the light stays upper left
function prism(g, sx, sy, a, b, h, col, lift, ox, oy) {
  const X = [TW / 2, TH / 2], Y = [-TW / 2, TH / 2], up = lift || 0, u0 = ox || 0, v0 = oy || 0, pt = (u, v, z) => [sx + X[0] * (u + u0) + Y[0] * (v + v0), sy + X[1] * (u + u0) + Y[1] * (v + v0) - z - up];
  const poly = (ps, f) => { g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = f; g.fill(); };
  poly([pt(-a, b, 0), pt(a, b, 0), pt(a, b, h), pt(-a, b, h)], sh(col, MIR ? .64 : .78));
  poly([pt(a, -b, 0), pt(a, b, 0), pt(a, b, h), pt(a, -b, h)], sh(col, MIR ? .78 : .64));
  poly([pt(-a, -b, h), pt(a, -b, h), pt(a, b, h), pt(-a, b, h)], col);
  return pt;
}
// a flat picture on a wall face ('y' faces south-west, 'x' faces south-east); u runs along the wall, z is height
function onFace(g, sx, sy, face, u0, u1, z0, z1, fill) {
  const pt = face === 'y' ? (u, z) => [sx + TW / 2 * u - TW / 2 * .5, sy + TH / 2 * u + TH / 2 * .5 - z] : (u, z) => [sx + TW / 2 * .5 - TW / 2 * u, sy + TH / 2 * .5 + TH / 2 * u - z];
  g.beginPath(); [pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill();
}
const shadow = (g, sx, sy, r) => { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(sx + 2, sy + 2, r, r / 2, 0, 0, Math.PI * 2); g.fill(); };
const ART = ['#b45309', '#1d4ed8', '#047857', '#9d174d', '#7c3aed', '#0e7490'];
function deco(g, sx, sy, p, t) {
  const f = p.face; if (!f || p.front) return;
  switch (p.deco) {
    case 1: onFace(g, sx, sy, f, -.36, .36, 20, 50, '#cfe7f7'); onFace(g, sx, sy, f, -.36, .36, 33, 36, 'rgba(255,255,255,.6)'); onFace(g, sx, sy, f, -.02, .02, 20, 50, '#e5e7eb'); break;
    case 2: onFace(g, sx, sy, f, -.26, .26, 24, 46, '#6b4226'); onFace(g, sx, sy, f, -.21, .21, 27, 43, ART[(Math.round(sx) >> 3) % ART.length]); onFace(g, sx, sy, f, -.1, .14, 29, 37, 'rgba(255,255,255,.35)'); break;
    case 3: onFace(g, sx, sy, f, -.12, .12, 40, 52, '#f8fafc'); onFace(g, sx, sy, f, -.01, .01, 45, 51, '#111'); onFace(g, sx, sy, f, -.01, .08, 45, 46.5, '#111'); break;
    case 4: onFace(g, sx, sy, f, -.38, .38, 22, 48, '#b07a45'); [[-.3, -.1, 38, 46, '#fef3c7'], [-.05, .2, 34, 45, '#bfdbfe'], [.1, .32, 25, 33, '#fecaca'], [-.3, -.05, 25, 34, '#fff']].forEach((q) => onFace(g, sx, sy, f, q[0], q[1], q[2], q[3], q[4])); break;
    case 5: onFace(g, sx, sy, f, -.48, .48, 26, 54, '#0f172a'); onFace(g, sx, sy, f, -.44, .44, 28, 52, Math.floor(t / 2000 + sx) % 2 ? '#1e3a8a' : '#065f46'); onFace(g, sx, sy, f, -.36, .1, 44, 47, 'rgba(255,255,255,.55)'); onFace(g, sx, sy, f, -.36, .26, 36, 38, 'rgba(255,255,255,.35)'); break;
    case 6: onFace(g, sx, sy, f, -.2, .2, 30, 54, '#1e3a8a'); onFace(g, sx, sy, f, -.12, .12, 36, 48, '#f5b800'); break;
    case 7: onFace(g, sx, sy, f, -.48, .48, 34, 56, '#111827'); [38, 42, 46, 50].forEach((z) => onFace(g, sx, sy, f, -.4, .25, z, z + 1.6, '#fbbf24')); break;
    case 8: onFace(g, sx, sy, f, -.42, .42, 38, 50, '#f5b800'); onFace(g, sx, sy, f, -.36, .36, 40, 48, '#111827'); break;
    case 10: onFace(g, sx, sy, f, -.09, .09, 35, 41, '#dc2626'); onFace(g, sx, sy, f, -.035, .035, 36.5, 39.5, '#f8fafc'); onFace(g, sx, sy, f, -.08, .08, 26, 28, '#374151'); onFace(g, sx, sy, f, -.06, .06, 12, 30, '#b91c1c'); onFace(g, sx, sy, f, -.06, -.025, 13, 29, '#ef4444'); onFace(g, sx, sy, f, -.02, .03, 30, 33, '#111827'); onFace(g, sx, sy, f, .05, .09, 18, 30, '#1f2937'); break; // a fire extinguisher on its bracket, its sign above
    case 11: onFace(g, sx, sy, f, -.19, .19, 25, 51, '#e8e4da'); onFace(g, sx, sy, f, -.16, .16, 38, 49, ART[(Math.round(sx + sy) >> 3) % ART.length]); onFace(g, sx, sy, f, -.13, .1, 33, 34.4, '#334155'); onFace(g, sx, sy, f, -.13, .03, 29.5, 30.9, '#334155'); onFace(g, sx, sy, f, -.17, -.15, 25, 51, 'rgba(0,0,0,.12)'); break; // a poster, a picture over two lines of type
    case 12: { const gd = p.gold; onFace(g, sx, sy, f, -.3, .3, 30, 56, 'rgba(255,226,160,.16)'); /* the picture lamp's wash */ onFace(g, sx, sy, f, -.24, .24, 24, 52, gd ? '#d4a017' : '#3f2a1c'); onFace(g, sx, sy, f, -.19, .19, 27, 49, '#93a3b8'); onFace(g, sx, sy, f, -.15, .15, 27, 36, '#1e3a8a'); /* your shoulders, in uniform */ onFace(g, sx, sy, f, -.02, .03, 31, 33, '#f5b800'); /* the badge */ onFace(g, sx, sy, f, -.07, .07, 36, 43, '#c68e63'); onFace(g, sx, sy, f, -.09, .09, 43, 46, '#16213d'); onFace(g, sx, sy, f, -.04, .04, 44, 45, '#f5b800'); /* the cap and its badge */ onFace(g, sx, sy, f, -.12, .12, 20, 22.5, gd ? '#fde68a' : '#b08d57'); /* the name plate */ onFace(g, sx, sy, f, -.14, .14, 54, 56, '#a16207'); onFace(g, sx, sy, f, -.14, .14, 53.4, 54, '#fde68a'); break; } /* precinct.js: your photo beside the trophy case, in your uniform, under a brass picture lamp; a gold frame once you graduate */
    case 13: { const n = p.n || 1; for (let i = 0; i < n; i++) { const u = -.36 + i * .19; onFace(g, sx, sy, f, u, u + .15, 30, 46, '#3f2a1c'); onFace(g, sx, sy, f, u + .02, u + .13, 32, 44, '#f8f5ec'); onFace(g, sx, sy, f, u + .04, u + .11, 41, 42, '#334155'); onFace(g, sx, sy, f, u + .04, u + .09, 38.5, 39.5, '#94a3b8'); onFace(g, sx, sy, f, u + .06, u + .1, 33, 36, '#d4a017'); } break; } /* precinct.js: your commendations, framed, one for each (up to four)*/
    case 9: onFace(g, sx, sy, f, -.5, .5, 22, 50, '#f8fafc'); onFace(g, sx, sy, f, -.4, .1, 42, 43.5, '#1d4ed8'); onFace(g, sx, sy, f, -.4, .3, 36, 37.5, '#dc2626'); onFace(g, sx, sy, f, -.4, -.05, 30, 31.5, '#1d4ed8'); break;
  }
}
// a coffee maker on a counter, steam curling up from the pot
function coffee(g, sx, sy, t, top) { prism(g, sx + 5, sy - 1, .1, .08, 9, '#1f2937', top); g.fillStyle = '#7c2d12'; g.fillRect(sx + 2.5, sy - top - 5, 4, 3);
  for (let i = 0; i < 3; i++) { const k = ((t / 1400 + i / 3) % 1), y = sy - top - 9 - k * 14, x = sx + 4.5 + Math.sin(k * 6 + i * 2) * 2.2; const ga = g.globalAlpha; g.fillStyle = '#fff'; g.globalAlpha = ga * .34 * (1 - k); g.beginPath(); g.ellipse(x, y, 1.6 + k * 1.6, 1.1 + k, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = ga; } } /* pass 42: the steam's fade as alpha */
// the telling detail: a board on an easel, a box, a paper stack, a coat rack or a bucket under a drip
function detailObj(g, p, sx, sy, t) { shadow(g, sx, sy, 9);
  if (p.obj === 'board') { prism(g, sx, sy, .05, .05, 18, '#5b4636'); prism(g, sx, sy, .3, .03, 14, '#7c5c3e', 14); prism(g, sx, sy, .26, .035, 11, '#e9e2d0', 15.5); g.fillStyle = '#334155'; for (let i = 0; i < 3; i++) g.fillRect(sx - 6 + i * 4, sy - 27 + (i % 2) * 2, 3, 2); }
  else if (p.obj === 'box') { prism(g, sx, sy, .22, .18, 9, '#b98a52'); prism(g, sx, sy, .2, .16, 2, '#d9a066', 9); g.fillStyle = '#f472b6'; g.fillRect(sx - 3, sy - 13, 3, 3); g.fillStyle = '#60a5fa'; g.fillRect(sx + 1, sy - 12, 3, 3); }
  else if (p.obj === 'stack') { prism(g, sx, sy, .2, .16, 8, '#6b5a48'); [0, 1, 2].forEach((i) => prism(g, sx, sy, .15, .12, 1.4, ['#f8fafc', '#fde68a', '#e2e8f0'][i], 8 + i * 1.5)); }
  else if (p.obj === 'rack') { prism(g, sx, sy, .03, .03, 30, '#3f3f46'); prism(g, sx, sy, .14, .12, 1, '#3f3f46'); g.fillStyle = '#1e3a8a'; g.beginPath(); g.moveTo(sx - 5, sy - 28); g.lineTo(sx + 5, sy - 28); g.lineTo(sx + 6, sy - 12); g.lineTo(sx - 6, sy - 12); g.closePath(); g.fill(); g.fillStyle = '#f5b800'; g.fillRect(sx - 1, sy - 24, 3, 1.5); }
  else { prism(g, sx, sy, .14, .14, 7, '#9ca3af'); g.fillStyle = '#93c5fd'; g.beginPath(); g.ellipse(sx, sy - 7, 4, 2, 0, 0, Math.PI * 2); g.fill(); const k = (t / 900) % 1; g.fillStyle = 'rgba(147,197,253,' + (1 - k).toFixed(2) + ')'; g.fillRect(sx - .5, sy - 40 + k * 31, 1.2, 2.2); } }
// light through the doorway with dust drifting in it
// passes 15, 16 (2026-12-02): the window beam is painted once (at 4x, it is soft) and the dust in it is one color with its
// fade as alpha, instead of a new gradient and seven color strings per beam per frame
let BEAMI = null; function beam(g, sx, sy, t) { g.save(); g.globalCompositeOperation = 'lighter'; if (typeof document !== 'undefined') { if (!BEAMI) { BEAMI = document.createElement('canvas'); BEAMI.width = 34 * 4; BEAMI.height = 50 * 4; const b = BEAMI.getContext('2d'); b.scale(4, 4); b.translate(17, 36); const gr = b.createLinearGradient(0, 14, 0, -34); gr.addColorStop(0, 'rgba(255,240,200,.10)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); b.fillStyle = gr; b.beginPath(); b.moveTo(-16, 12); b.lineTo(16, 12); b.lineTo(9, -34); b.lineTo(-9, -34); b.closePath(); b.fill(); } const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(BEAMI, sx - 17, sy - 36, 34, 50); g.imageSmoothingEnabled = sm; }
  else { const gr = g.createLinearGradient(sx, sy + 14, sx, sy - 34); gr.addColorStop(0, 'rgba(255,240,200,.10)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(sx - 16, sy + 12); g.lineTo(sx + 16, sy + 12); g.lineTo(sx + 9, sy - 34); g.lineTo(sx - 9, sy - 34); g.closePath(); g.fill(); }
  g.fillStyle = 'rgb(255,246,220)'; for (let i = 0; i < 7; i++) { const k = ((t / 6000 + i * .143) % 1), x = sx + Math.sin(i * 2.3 + t / 2400) * 9 * (1 - k * .4), y = sy + 8 - k * 40; g.globalAlpha = .5 * Math.sin(k * Math.PI); g.fillRect(x, y, 1, 1); } g.restore(); }
const FPX = new Map(), WPX = new Map(), LPX = new Map(), DETC = new Map();
// an animated piece as pixel art each step: drawn at one world unit a pixel, then the deep-ink outline around its shape
// (the same outline the cached furniture gets), on a small canvas kept on the CPU so reading it back is cheap
const PXSOLID = new Uint8Array(120 * 150);
function pixLive(paint, reuse, noInk) {
  const W = 120, H = 150, c = reuse || Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true });
  c.lw = W; c.lh = H; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.translate(0, 0); paint(g); g.restore();
  const im = g.getImageData(0, 0, W, H), d = im.data, solid = PXSOLID; solid.fill(0); /* pass 26: one mask buffer for every live piece (a new one per piece ten times a second before) */
  for (let i = 0; i < W * H; i++) { const a = d[i * 4 + 3]; if (a >= 110) { solid[i] = 1; d[i * 4 + 3] = 255; } else if (a) d[i * 4 + 3] = 0; }
  if (!noInk) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (solid[i]) continue;
    if ((x > 0 && solid[i - 1]) || (x < W - 1 && solid[i + 1]) || (y > 0 && solid[i - W]) || (y < H - 1 && solid[i + W])) { const o = i * 4; d[o] = 11; d[o + 1] = 15; d[o + 2] = 28; d[o + 3] = 255; } }
  g.putImageData(im, 0, 0); return c;
}
export function drawFurn(g, p, sx, sy, t, wallCol) {
  if (p.k === 'detail') { if (typeof document === 'undefined') return detailObj(g, p, sx, sy, t); /* pass 41: the telling detail never moves, so it is painted once (at 4x, it is drawn in soft shapes) and copied, instead of eight to ten solids a frame */
    let c = DETC.get(p.obj); if (!c) { c = document.createElement('canvas'); c.width = 48 * 4; c.height = 48 * 4; const dg = c.getContext('2d'); dg.scale(4, 4); detailObj(dg, p, 24, 40, t); DETC.set(p.obj, c); } const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(c, sx - 24, sy - 40, 48, 48); g.imageSmoothingEnabled = sm; return; }
  if (p.k === 'beam') return beam(g, sx, sy, t);
  if (p.k === 'albump') { const f = .5 + .5 * Math.sin(performance.now() / 420); g.fillStyle = 'rgba(255,226,160,' + (.18 + .14 * f).toFixed(3) + ')'; g.beginPath(); g.ellipse(sx - 1, sy - 32, 9, 9, 0, 0, 7); g.fill(); g.fillStyle = '#0f172a'; g.fillRect(sx - 5.6, sy - 39.6, 9.2, 10.4); g.fillStyle = '#f5f1e6'; g.fillRect(sx - 5, sy - 39, 8, 9.4); g.fillStyle = '#7aa2c9'; g.fillRect(sx - 4, sy - 38, 6, 5); g.fillStyle = '#e9c46a'; g.fillRect(sx - 2, sy - 36, 2, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(sx - 3, sy - 40.6, 4, 1.6); return; } /* albm.js (92): a fresh photo taped to your locker door: a page has gone into your album since you last looked */
  if (p.k === 'badgep') { g.fillStyle = '#3f2a1c'; g.fillRect(sx - 6, sy - 21, 9, 5); g.fillStyle = '#5b3a24'; g.fillRect(sx - 6, sy - 21, 9, 1); g.fillStyle = '#0f172a'; g.beginPath(); g.moveTo(sx - 2, sy - 28.5); g.lineTo(sx + 2.6, sy - 26.8); g.lineTo(sx + 2, sy - 21); g.lineTo(sx - 2, sy - 18.6); g.lineTo(sx - 6, sy - 21); g.lineTo(sx - 6.6, sy - 26.8); g.closePath(); g.fill(); g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(sx - 2, sy - 27.6); g.lineTo(sx + 1.8, sy - 26.2); g.lineTo(sx + 1.3, sy - 21.5); g.lineTo(sx - 2, sy - 19.6); g.lineTo(sx - 5.3, sy - 21.5); g.lineTo(sx - 5.8, sy - 26.2); g.closePath(); g.fill(); g.fillStyle = '#fff3b0'; g.fillRect(sx - 4.6, sy - 26, 1.2, 3); g.fillStyle = '#b7791f'; g.fillRect(sx - 2.8, sy - 24.6, 1.6, 1.6); return; } /* precinct.js (76): your badge on the sergeant's desk, on its wallet, while you're suspended */
  if (p.k === 'duty') { g.fillStyle = '#0f172a'; g.fillRect(sx + 2, sy - 31, 11, 10); g.fillStyle = '#f8fafc'; g.fillRect(sx + 3, sy - 30, 9, 8); g.fillStyle = '#1d4ed8'; g.fillRect(sx + 3, sy - 30, 9, 2.4); g.fillStyle = '#334155'; g.fillRect(sx + 4, sy - 26.4, 7, 1); g.fillRect(sx + 4, sy - 24.4, 5, 1); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#e2e8f0' : '#f8fafc'; g.fillRect(sx - 9 + (i % 2), sy - 22 - i * 2, 8, 2); } g.fillStyle = '#94a3b8'; g.fillRect(sx - 9, sy - 22, 8, .8); return; } /* precinct.js (76): desk duty, a DESK DUTY placard and a stack of your reports */
  if (p.k === 'spot') { const e = (performance.now() - p.t0) / 1000, d = p.ms / 1000, a = Math.max(0, Math.min(1, e / .35, (d - e) / .5)); if (a <= 0) return; const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(sx, sy - 22, 2, sx, sy - 18, 34); gr.addColorStop(0, 'rgba(255,214,150,' + (.34 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(sx, sy - 18, 30, 40, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,160,' + (.08 * a).toFixed(3) + ')'; g.beginPath(); g.moveTo(sx - 5, sy - 120); g.lineTo(sx + 5, sy - 120); g.lineTo(sx + 24, sy + 4); g.lineTo(sx - 24, sy + 4); g.closePath(); g.fill(); g.globalCompositeOperation = o; return; } /* precinct.js: the reveal's spot, the one light on what's new; it comes up and goes with the line */
  const smoothOff = (c, x, y) => { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, x, y, c.lw, c.lh); g.imageSmoothingEnabled = sm; };
  if ((p.k === 'wall' || p.k === 'v' || p.k === 'U') && p.deco !== 5 && typeof document !== 'undefined') { // walls on the same pixel grid as the furniture (one world unit a pixel), drawn once per kind;
    // no ink outline, so a run of wall tiles still reads as one wall with no seams
    const wk = p.k + '|' + (p.h || 58) + '|' + p.deco + '|' + (p.face || '') + '|' + (wallCol || '') + '|' + (p.h === 34 && !p.deco ? p.nb || 0 : '') + (p.v || ''); let c = WPX.get(wk);
    if (!c) { if (WPX.size > 400) WPX.clear(); const [cv, cg] = hiCanvas(80, 120, 1); furnShape(cg, p, 40, 108, 0, wallCol); c = trimSprite(cv); c.lw = c.width; c.lh = c.height; WPX.set(wk, c); }
    smoothOff(c, sx - 40 + c.ox, sy - 108 + c.oy); return; }
  if ((LIVE.has(p.k) || p.life || p.k === 'wall') && typeof document !== 'undefined') { /* (a wall here has animated decor: no outline, so it stays seamless) */ // animated pieces: pixel art too, redrawn at most ten times a second (their animations step slower than that)
    const key = p.k + '|' + (p.seed || 0) + '|' + (p.ax || 'x') + (p.fl ? 'f' : '') + '|' + (p.life || '') + '|' + (wallCol || '') + (p.v || ''), fr = Math.floor(t / 100); let e = LPX.get(key);
    if (!e || e.fr !== fr) { e = { fr, c: pixLive((bg) => furnTurned(bg, p, 60, 130, t, wallCol, true), e && e.c, p.k === 'wall') }; { const jo = joinOf(p); if (jo) { const lg = e.c.getContext('2d'); lg.save(); lg.globalCompositeOperation = 'destination-in'; lg.fillStyle = '#000'; clipRun(lg, 60, 130, jo, true); lg.restore(); } } /* a run that animates is trimmed in place too */ if (LPX.size > 200) LPX.clear(); LPX.set(key, e); }
    smoothOff(e.c, sx - 60, sy - 130); return; }
  if (p.k === 'wall' || p.k === 'v' || p.k === 'U' || p.k === 'door' || LIVE.has(p.k) || p.life || typeof document === 'undefined') return furnTurned(g, p, sx, sy, t, wallCol);
  // pixel art, drawn once per piece, seed and direction (it was every frame as shapes)
  const key = p.k + '|' + (p.seed || 0) + '|' + (p.ax || 'x') + (p.fl ? 'f' : '') + '|' + (p.nb || 0) + '.' + (p.dr || 0) + (p.v || ''); let c = FPX.get(key);
  if (!c) { if (FPX.size > 600) FPX.clear(); c = trimRun(pixArt((bg) => furnTurned(bg, p, 60, 130, 0, wallCol, true)), p); FPX.set(key, c); }
  if (c.width > 1) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, sx - 60 + c.x0, sy - 130 + c.y0, c.lw, c.lh); g.imageSmoothingEnabled = sm; }
}
// a piece in its direction: along x as drawn, along y mirrored (light kept upper left), a rail corner both ways
const JOIN = { c: [.42, 22], q: [.42, 22], p: [.2, 24], '=': [.18, 10], L: [.32, 46], R: [.09, 18], s: [.3, 36], b: [.24, 28], r: [.34, 56], e: [.32, 24], '[': [.28, 48], X: [.37, 24], u: [.32, 32], M: [.22, 32], F: [.37, 44], N: [.32, 48], J: [.47, 34], '^': [.32, 26], a: [.32, 16] };
function joinClip(g, sx, sy, b, h, plus, minus, fill) { const X = (u, v, z) => [sx + TW / 2 * (u - v), sy + TH / 2 * (u + v) - z], F = 2000; g.beginPath(); g.rect(sx - F, sy - F, 2 * F, 2 * F);
  if (plus) { const p1 = X(.5, -b - .02, h + 2), p2 = X(.5, b + .02, h + 2), p3 = X(.5, b + .02, -2), p0 = [p1[0] + 640, p1[1] - 320]; g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.lineTo(p3[0], sy + F); g.lineTo(sx + F, sy + F); g.lineTo(sx + F, p0[1]); g.closePath(); }
  if (minus) { const p1 = X(-.5, -b - .02, h + 2), p2 = X(-.5, b + .02, h + 2), p3 = X(-.5, b + .02, -2), p0 = [p1[0] + 640, p1[1] - 320]; g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.lineTo(p3[0], sy + F); g.lineTo(sx - F, sy + F); g.lineTo(sx - F, sy - F); g.lineTo(p0[0], sy - F); g.closePath(); }
  if (fill) g.fill('evenodd'); else g.clip('evenodd'); }
// which ends of a run this tile joins (in the drawing frame, where a run along y is drawn mirrored as one along x)
const joinOf = (p) => { const J = JOIN[p.k]; if (!J || !p.nb || p.v === 'ring') return null; const yAx = p.ax === 'y', plus = !!(yAx ? p.nb & 2 : p.nb & 1), minus = !!(yAx ? p.nb & 8 : p.nb & 4); return plus || minus ? { J, yAx, plus, minus } : null; };
function clipRun(g, sx, sy, jo, fill) { if (jo.yAx) { g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); } joinClip(g, sx, sy, jo.J[0], jo.J[1], jo.plus, jo.minus, fill); if (jo.yAx) { g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); } }
// raw: paint the tile with its neighbours' halves and no trim (the pixel pass trims afterwards, so no edge is toned at a joint)
function furnTurned(g, p, sx, sy, t, wallCol, raw) { const jo = joinOf(p); if (!jo) { furnTurned0(g, p, sx, sy, t, wallCol); return; }
  const d = jo.yAx ? [-TW / 2, TH / 2] : [TW / 2, TH / 2]; g.save(); if (!raw) clipRun(g, sx, sy, jo);
  if (jo.minus) furnTurned0(g, p, sx - d[0], sy - d[1], t, wallCol); furnTurned0(g, p, sx, sy, t, wallCol); if (jo.plus) furnTurned0(g, p, sx + d[0], sy + d[1], t, wallCol); g.restore(); }
// the trim, on the finished pixel sprite: cut exactly at the shared edges along the piece's own shape
function trimRun(c, p) { const jo = joinOf(p); if (!jo || c.width < 2) return c; const k = c.width / c.lw, o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d');
  g.save(); g.scale(k, k); g.translate(-c.x0, -c.y0); clipRun(g, 60, 130, jo); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); o.x0 = c.x0; o.y0 = c.y0; o.lw = c.lw; o.lh = c.lh; return o; }
function furnTurned0(g, p, sx, sy, t, wallCol) {
  if (p.v === 'ring') { furnShape(g, p, sx, sy, t, wallCol); return; } // the ring draws its own directions
  if (p.ax === 'y' || p.ax === 'xy') { g.save(); g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); MIR = true; try { furnShape(g, p, sx, sy, t, wallCol); } finally { MIR = false; g.restore(); } if (p.ax === 'y') return; }
  furnShape(g, p, sx, sy, t, wallCol);
}
// ---------- pieces that join their neighbours (interior overhaul) ----------
// p.nb: which neighbours of the same run it has, as bits: 1 = +x, 2 = +y, 4 = -x, 8 = -y. A run is drawn through tile
// centres, half a segment toward each neighbour, so two tiles meet in the middle of their shared edge and a run of
// bars or a rope line never floats or stops short.
const HALF = [[1, TW / 4, TH / 4], [2, -TW / 4, TH / 4], [4, -TW / 4, -TH / 4], [8, TW / 4, -TH / 4]];
// holding-cell bars: a steel post at the centre, bars every few pixels toward each neighbour, rails top, middle and
// bottom; a cell door left standing open into the cell where the run meets a doorway
// a boxing ring's edge: the apron, three ropes (red, white, blue) run post to post; padded posts at the corners
function ringSide(g, p, sx, sy) { const nb = p.nb || 0, corner = (nb & 5) && (nb & 10), H0 = 30;
  // the canvas under the ropes is the floor's (mat 3), one piece with the middle
  HALF.forEach(([bit, dx, dy]) => { if (!(nb & bit)) return; [[12, '#2b4c9b'], [20, '#e7e5df'], [28, '#b3243a']].forEach(([z, c]) => { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(sx, sy - z + 1); g.lineTo(sx + dx, sy + dy - z + 1); g.stroke(); g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx, sy - z); g.lineTo(sx + dx, sy + dy - z); g.stroke(); }); });
  if (corner || !nb) { g.fillStyle = '#1f2937'; g.fillRect(sx - 2, sy - H0, 4, H0); g.fillStyle = '#4b5563'; g.fillRect(sx - 2, sy - H0, 1.4, H0); g.fillStyle = '#b3243a'; g.fillRect(sx - 3, sy - H0 + 2, 6, 18); g.fillStyle = '#d9505f'; g.fillRect(sx - 3, sy - H0 + 2, 2, 18); } }
function cellBars(g, p, sx, sy) { const H0 = 54, nb = p.nb || 0, door = p.dr || 0;
  const seg = (dx, dy, open) => { const n = 4; for (let i = 1; i <= n; i++) { const k = i / n, x = sx + dx * k, y = sy + dy * k; g.fillStyle = '#5b6573'; g.fillRect(x - .6, y - H0, 1.2, H0); g.fillStyle = '#9aa4b2'; g.fillRect(x - .6, y - H0, .5, H0); }
    [[0, 2.2, '#3f4752'], [H0 * .56, 1.6, '#4b5563'], [H0, 2.4, '#6b7280']].forEach(([z, w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy - z); g.lineTo(sx + dx, sy + dy - z); g.stroke(); });
    if (open) { const ox = sx + dx, oy = sy + dy; g.strokeStyle = '#6b7280'; g.lineWidth = 1.4; for (let i = 0; i <= 3; i++) { const qx = ox - dy * .55 * (i / 3) * 1.6, qy = oy + dx * .55 * (i / 3) * .4; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx, qy - H0 + 4); g.stroke(); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(ox, oy - H0 + 4); g.lineTo(ox - dy * .88, oy + dx * .22 - H0 + 4); g.moveTo(ox, oy - 2); g.lineTo(ox - dy * .88, oy + dx * .22 - 2); g.stroke(); g.fillStyle = '#d4a537'; g.fillRect(ox - dy * .8 - 1.5, oy - H0 * .5, 3, 4); } }; // the door, swung open, its lock plate catching the light
  HALF.forEach(([bit, dx, dy]) => { if (nb & bit) seg(dx, dy, false); else if (door & bit) seg(dx, dy, true); });
  g.fillStyle = '#4b5563'; g.fillRect(sx - 1.6, sy - H0 - 2, 3.2, H0 + 2); g.fillStyle = '#a3acb9'; g.fillRect(sx - 1.6, sy - H0 - 2, 1, H0 + 2); g.fillStyle = '#374151'; g.fillRect(sx - 2.4, sy - H0 - 4, 4.8, 2.4); }
// a velvet rope line: brass posts on weighted bases, the rope hooked to the next post and sagging between them; a post
// with no neighbour stands alone (no rope trailing into the air)
function stanchion(g, p, sx, sy) { const nb = p.nb || 0, top = 26;
  [[1, TW / 2, TH / 2], [2, -TW / 2, TH / 2]].forEach(([bit, dx, dy]) => { if (!(nb & bit)) return; // each rope is drawn once, by the post on its upper end
    const x0 = sx, y0 = sy - top + 3, x1 = sx + dx, y1 = sy + dy - top + 3, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 9;
    g.strokeStyle = '#5c0f1a'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
    g.strokeStyle = '#b3243a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0 - .8); g.quadraticCurveTo(mx, my - .8, x1, y1 - .8); g.stroke(); });
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(sx + 1, sy + 1, 7, 3.2, 0, 0, Math.PI * 2); g.fill();
  cyl(g, sx, sy, .1, 3, '#a8862c'); g.fillStyle = '#8a6a1c'; g.fillRect(sx - 1.4, sy - top, 2.8, top - 3); g.fillStyle = '#e9c76a'; g.fillRect(sx - 1.4, sy - top, 1, top - 3);
  g.fillStyle = '#d4a537'; g.beginPath(); g.arc(sx, sy - top - 1.5, 2.6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff3c4'; g.fillRect(sx - 1.4, sy - top - 3, 1.2, 1.2); }
// a flag on an indoor stand: a pole with a gold eagle-less ball finial and a cross-bar, the cloth hanging in soft folds
// with the light catching every other fold, a gold fringe along the edge, a tassel on its cord
function flagStand(g, p, sx, sy) { const H = 58, w = 20, h = 30, top = sy - H + 6, x0 = sx + 1.6, stars = (p.seed || 0) % 2 === 0;
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(sx + 1, sy + 1, 7, 3.2, 0, 0, Math.PI * 2); g.fill();
  cyl(g, sx, sy, .11, 3, '#6b4a2a'); g.fillStyle = '#6b4a2a'; g.fillRect(sx - 1.2, sy - H, 2.4, H - 2); g.fillStyle = '#9a7048'; g.fillRect(sx - 1.2, sy - H, .9, H - 2); // the pole
  g.fillStyle = '#d4a537'; g.beginPath(); g.arc(sx, sy - H - 2.5, 2.8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff3c4'; g.fillRect(sx - 1.6, sy - H - 4.2, 1.2, 1.2);
  // the cloth: columns across, each pushed down a little by its fold, shaded by the fold's slope (the light from upper left)
  for (let c = 0; c < w; c++) { const u = c / w, fold = Math.sin(u * Math.PI * 3.2), droop = u * u * 7 + fold * 1.4, lit = Math.cos(u * Math.PI * 3.2), shade = .82 + lit * .16 - u * .1, x = x0 + c, y = top + droop;
    for (let r = 0; r < h - u * 3; r++) { let col; const v = r / h;
      if (stars && u < .45 && v < .52) col = (c % 3 === 1 && r % 3 === 1) ? [240, 240, 235] : [32, 52, 118];
      else col = Math.floor(v * 13) % 2 === 0 ? [178, 34, 52] : [244, 242, 236];
      if (!stars) col = v < .5 ? [30, 64, 140] : [212, 165, 55]; // the department's own flag: blue over brass
      g.fillStyle = 'rgb(' + col.map((q) => Math.round(q * shade)).join(',') + ')'; g.fillRect(x, y + r, 1, 1); }
    g.fillStyle = '#d4a537'; g.fillRect(x, y + h - u * 3, 1, 1.6); } // the fringe
  g.strokeStyle = '#d4a537'; g.lineWidth = .8; g.beginPath(); g.moveTo(sx + 1, top + 2); g.quadraticCurveTo(sx - 4, top + 12, sx - 3, top + 18); g.stroke(); g.fillStyle = '#d4a537'; g.fillRect(sx - 4.2, top + 18, 2.4, 3.4); }
// an inner partition as a real wall: a thin run through the tile centres, half a segment toward each wall it meets,
// with a baseboard, a cut top a shade darker (the cutaway view), and a lit edge; a lone tile is a short pillar
function partition(g, p, sx, sy, wc) { const h = p.h || 34, nb = p.nb || 0, t = .13, cut = sh(wc, 1.22), edge = sh(wc, 1.35);
  const part = (a, b, ox, oy) => { prism(g, sx, sy, a + .01, b + .01, 3, sh(wc, .62), 0, ox, oy); prism(g, sx, sy, a, b, h, wc, 0, ox, oy); prism(g, sx, sy, a, b, 1.4, cut, h, ox, oy); };
  // the far halves first, so the near ones overlap them (iso painter's order inside the tile)
  if (nb & 8) part(t, .25, 0, -.25); if (nb & 4) part(.25, t, -.25, 0);
  part(nb ? t : .2, nb ? t : .2, 0, 0);
  if (nb & 1) part(.25, t, .25, 0); if (nb & 2) part(t, .25, 0, .25);
  g.strokeStyle = edge; g.lineWidth = .8; }

function furnShape(g, p, sx, sy, t, wallCol) {
  const k = p.k, wc = wallCol || '#7b8794';
  switch (k) {
    case 'wall': if (p.h === 34 && !p.deco && !p.front) { partition(g, p, sx, sy, wc); return; } prism(g, sx, sy, .5, .5, p.h || 58, wc); if (p.h > 8) { prism(g, sx, sy, .51, .51, 4, sh(wc, .62)); /* a baseboard */ prism(g, sx, sy, .5, .5, 3, sh(wc, 1.25), p.h); prism(g, sx, sy, .52, .52, 1.2, sh(wc, 1.45), p.h + 3); /* a lit top edge */ deco(g, sx, sy, p, t); } return;
    case 'v': prism(g, sx, sy, .5, .5, p.h || 58, '#8e979f'); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(sx, sy - 30, 6, 0, Math.PI * 2); g.fill(); return;
    case 'U': if (p.v === 'elev') { prism(g, sx, sy, .5, .5, p.h || 58, wc); if (p.face) { onFace(g, sx, sy, p.face, -.34, .34, 0, 42, '#3f4a57'); onFace(g, sx, sy, p.face, -.3, .3, 0, 40, '#a7b1bd'); onFace(g, sx, sy, p.face, -.3, -.12, 0, 40, '#c4ccd6'); onFace(g, sx, sy, p.face, -.012, .012, 0, 40, '#3f4a57'); onFace(g, sx, sy, p.face, -.1, .1, 45, 49, '#111827'); onFace(g, sx, sy, p.face, -.06, -.01, 46, 48, '#d4a537'); } return; } /* brushed steel doors, the floor numbers above */
    prism(g, sx, sy, .5, .5, p.h || 58, wc); if (p.face) { onFace(g, sx, sy, p.face, -.38, .38, 0, 36, '#e2742b'); for (let z = 6; z < 34; z += 5) onFace(g, sx, sy, p.face, -.38, .38, z, z + 1, 'rgba(0,0,0,.18)'); } return;
    case 'door': g.fillStyle = 'rgba(245,184,0,.25)'; g.beginPath(); g.ellipse(sx, sy + TH / 2, 22, 10, 0, 0, Math.PI * 2); g.fill(); return;
    case 'L': shadow(g, sx, sy, 14); prism(g, sx, sy, .42, .3, 44, ['#5d6d7e', '#4b5d73', '#64748b'][p.seed % 3]); g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(sx, sy - 4); g.lineTo(sx, sy - 42); g.stroke(); g.fillStyle = '#cbd5e1'; g.fillRect(sx - 4, sy - 26, 2, 4); g.fillRect(sx + 3, sy - 22, 2, 4); return;
    case 'k': shadow(g, sx, sy, 14); prism(g, sx, sy, .45, .32, 15, '#6b5a48'); { const pt = prism(g, sx, sy, .16, .05, 13, '#1f2937', 15); const s0 = pt(-.13, .06, 3), s1 = pt(.13, .06, 11); g.fillStyle = Math.floor(t / 1500 + sx) % 3 ? '#38bdf8' : '#22c55e'; g.fillRect(s0[0], s1[1], s1[0] - s0[0], s0[1] - s1[1]); { const W0 = s1[0] - s0[0], H0 = s0[1] - s1[1], k0 = Math.floor(t / 420 + sx) % 4; g.fillStyle = 'rgba(8,20,40,.55)'; for (let i = 0; i < 3; i++) { const w = W0 * (.35 + ((i + k0) * 37 % 50) / 100); g.fillRect(s0[0] + 1, s1[1] + 1.5 + i * (H0 / 3.2), Math.max(1, w - 2), .9); } } /* lines of text scroll on the screen */ prism(g, sx, sy, .14, .06, 1, '#374151', 15, .2, .18); } return;
    case 'd': shadow(g, sx, sy, 14); prism(g, sx, sy, .45, .32, 15, '#8b6b4a'); g.fillStyle = '#f2f2f2'; g.fillRect(sx - 5, sy - 19, 8, 4); g.fillStyle = '#d97706'; g.fillRect(sx + 5, sy - 21, 3, 4); return;
    case 'h': case 'j': prism(g, sx, sy, .16, .16, 8, k === 'j' ? '#7a4a2a' : '#374151'); prism(g, sx, sy, .16, .04, 18, k === 'j' ? '#7a4a2a' : '#374151', 0, 0, p.fl ? .14 : -.14); return;
    case 'T': shadow(g, sx, sy, 16); if (p.seed % 3 === 1) { cyl(g, sx, sy, .07, 12, '#4b3826'); cyl(g, sx, sy, .44, 3, '#9a7552', 11); } /* a round table */ else prism(g, sx, sy, .42, .42, 14, '#9a7552'); if (p.seed % 2) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx - 4, sy - 16, 4, 2, 0, 0, Math.PI * 2); g.fill(); } return;
    case 't': shadow(g, sx, sy, 12); g.fillStyle = '#4b5563'; g.fillRect(sx - 1.5, sy - 13, 3, 13); g.fillStyle = '#c9a77a'; g.beginPath(); g.ellipse(sx, sy - 14, 14, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8d5b5'; g.beginPath(); g.ellipse(sx, sy - 15, 12, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx + 3, sy - 16, 3, 1.6, 0, 0, Math.PI * 2); g.fill(); return;
    case 'c': if (p.up) { prism(g, sx, sy, .5, .4, 18, '#64748b'); prism(g, sx, sy, .5, .42, 2, '#cbd5e1', 18); prism(g, sx - 2, sy - 1, .16, .05, 9, '#111827', 20); g.fillStyle = (p.seed || 0) % 2 ? '#38bdf8' : '#22c55e'; g.fillRect(sx - 6, sy - 33, 6, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(sx - 6, sy - 33, 6, 1); { const sd = p.seed || 0; g.fillStyle = '#f8fafc'; g.fillRect(sx + 4, sy - 22 - (sd % 3), 6, 2 + (sd % 3)); g.fillStyle = '#cbd5e1'; g.fillRect(sx + 4, sy - 20, 6, 1); if (sd % 3 !== 1) { g.fillStyle = ['#b91c1c', '#1d4ed8', '#f8fafc'][sd % 3]; g.fillRect(sx + 1, sy - 24, 3, 3); g.fillStyle = '#3f2a1c'; g.fillRect(sx + 1, sy - 24, 3, 1); } } /* a stack of reports and someone's mug: people work here */ if (p.life === 'coffee') coffee(g, sx, sy, t, 20); return; } /* precinct.js: the new desks, a monitor on each (satisfaction 70) */ prism(g, sx, sy, .5, .4, 18, '#a8916f'); prism(g, sx, sy, .5, .42, 2, '#e8dcc6', 18); if (p.life === 'coffee') coffee(g, sx, sy, t, 20); return;
    case 'tcase': { shadow(g, sx, sy, 18); prism(g, sx, sy, .46, .32, 12, '#5b3a24'); prism(g, sx, sy, .46, .32, 36, 'rgba(254,243,199,.30)', 12); prism(g, sx, sy, .46, .32, 3, '#5b3a24', 48); g.fillStyle = '#fde68a'; g.fillRect(sx - 12, sy - 47, 24, 1.5); /* the case light under its lid: it lights the cups from above */ prism(g, sx, sy, .44, .3, 1, '#7c5a3a', 30); /* the middle shelf */ const n = p.n || 0; for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : 1, c = i % 4, x = sx - 11 + c * 6, yy = row ? sy - 16 : sy - 34; g.fillStyle = '#b45309'; g.fillRect(x, yy - 6, 5, 4); g.fillStyle = '#f59e0b'; g.fillRect(x, yy - 6, 5, 3); g.fillRect(x + 1.5, yy - 2, 2, 2); g.fillStyle = '#78350f'; g.fillRect(x, yy, 5, 1.5); g.fillStyle = '#fef3c7'; g.fillRect(x, yy - 6, 1.2, 2); } g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(sx - 13, sy - 46, 2, 30); g.fillStyle = '#d4a017'; g.fillRect(sx - 4, sy - 9, 8, 2); /* the brass plate */ return; } /* precinct.js: a trophy case, a cup for each trophy you've earned, lit from inside */
    case 'q': prism(g, sx, sy, .5, .4, 18, '#57534e'); prism(g, sx, sy, .5, .42, 2, '#d6d3d1', 18); if (p.seed % 3 === 0) { prism(g, sx, sy, .16, .12, 8, '#1f2937', 20); g.fillStyle = '#22c55e'; g.fillRect(sx - 3, sy - 29, 5, 2); } if (p.life === 'coffee') coffee(g, sx, sy, t, 20); return;
    case 's': if (p.v) { shadow(g, sx, sy, 14); prism(g, sx, sy, .45, .28, 36, p.v === 'books' ? '#6b4a2e' : '#7b828c'); for (let z = 5; z < 36; z += 10) { prism(g, sx, sy, .45, .3, 1.5, p.v === 'books' ? '#8a6240' : '#a3aab4', z);
        const BK = p.v === 'books' ? ['#7f1d1d', '#1e3a8a', '#14532d', '#78350f', '#4c1d95', '#334155', '#a16207'] : ['#c9b48f', '#e5e7eb', '#9ca3af', '#c9b48f', '#d6c7a1', '#f3f4f6'];
        for (let i = 0; i < 6; i++) { const c = BK[(i + z + (p.seed || 0)) % BK.length]; g.fillStyle = c; if (p.v === 'books') g.fillRect(sx - 13 + i * 4, sy - z - 9 + i * 2, 3, 8); else { g.fillRect(sx - 13 + i * 4.5, sy - z - 7 + i * 2.2, 4, 6); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(sx - 13 + i * 4.5, sy - z - 2 + i * 2.2, 4, 1); } } } return; } /* no v: the snack shelf (it sat in a second case 's' that could never run; found by esbuild) */ shadow(g, sx, sy, 14); prism(g, sx, sy, .45, .28, 34, '#8a8f96'); for (let z = 6; z < 34; z += 9) { prism(g, sx, sy, .45, .3, 1.5, '#cbd5e1', z); ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#f97316'].forEach((cc, i) => { g.fillStyle = cc; g.fillRect(sx - 13 + i * 4.6, sy - z - 6 + i * 1.2 - 2, 3, 5); }); } return; // supplies in boxes and binders, or books, never snacks in a church
    case '[': shadow(g, sx, sy, 14); prism(g, sx, sy, .46, .26, 46, '#5b3a1e'); for (let z = 4; z < 44; z += 10) { ['#7f1d1d', '#1e3a8a', '#14532d', '#78350f', '#4c1d95', '#b45309', '#334155'].forEach((cc, i) => { g.fillStyle = cc; g.fillRect(sx - 14 + i * 4, sy - z - 8 + i * 1.6 - 1, 3, 7 + (i % 2)); }); } return;
    case 'F': prism(g, sx, sy, .45, .35, 42, '#dfe7ee'); onFace(g, sx, sy - 0, 'y', -.4, .4, 4, 38, 'rgba(125,211,252,.5)'); ['#ef4444', '#22c55e', '#f59e0b', '#3b82f6'].forEach((c, i) => { g.fillStyle = c; g.fillRect(sx - 12 + i * 6, sy - 14 - (i % 2) * 10, 3, 6); }); return;
    case 'X': prism(g, sx, sy, .45, .35, 14, '#5b4a3a'); prism(g, sx, sy, .42, .32, 8, '#bcd7e8', 14); g.fillStyle = '#f5b800'; g.fillRect(sx - 3, sy - 24, 3, 2); g.fillStyle = '#e5e7eb'; g.fillRect(sx + 4, sy - 22, 4, 2); g.fillStyle = '#111'; g.fillRect(sx - 9, sy - 22, 4, 2); return;
    case 'B': shadow(g, sx, sy, 16); prism(g, sx, sy, .45, .48, 10, '#e8e8f0'); prism(g, sx, sy, .4, .14, 4, '#ffffff', 10, -.04, -.3); prism(g, sx, sy, .46, .32, 3, ['#5b7fbf', '#b45309', '#047857'][p.seed % 3], 10, 0, .14); return;
    case 'u': prism(g, sx, sy, .45, .3, 6, '#9ca3af'); prism(g, sx, sy, .45, .3, 4, '#1e3a8a', 6); prism(g, sx, sy, .45, .3, 4, '#1e3a8a', 26); g.fillStyle = '#6b7280'; g.fillRect(sx - 15, sy - 32, 2, 32); g.fillRect(sx + 13, sy - 28, 2, 28); return;
    case 'n': cyl(g, sx, sy, .2, 12, '#7a5a3a'); cyl(g, sx, sy, .04, 6, '#d6c3a0', 12); g.fillStyle = '#fde68a'; g.beginPath(); g.arc(sx, sy - 20, 4, 0, Math.PI * 2); g.fill(); return;
    case 'p': prism(g, sx, sy, .5, .18, 10, '#7a4a2a'); prism(g, sx, sy, .5, .04, 22, '#6a3e22', 0, 0, p.fl ? .16 : -.16); return;
    case 'r': shadow(g, sx, sy, 16); prism(g, sx, sy, .48, .32, 54, '#3d5a80'); [12, 28, 44].forEach((z, i) => prism(g, sx, sy, .4, .26, 9, ['#b08850', '#c19a6b', '#a07a48'][(i + p.seed) % 3], z - 9)); return;
    case 'x': shadow(g, sx, sy, 12); if (p.seed % 4 === 3) { cyl(g, sx, sy, .3, 24, '#3f6f8f'); [5, 17].forEach((z) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(sx - 13, sy - z, 26, 1.5); }); return; } /* a drum among the crates */ prism(g, sx, sy, .36, .36, 22, '#b08850'); g.strokeStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(sx - 10, sy - 6); g.lineTo(sx + 10, sy - 18); g.stroke(); if (p.seed % 2) prism(g, sx, sy, .22, .22, 12, '#c19a6b', 22); return;
    case 'C': cellBars(g, p, sx, sy); return;
    case 'C_old': g.strokeStyle = '#4b5563'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { const a = [sx + i * 4.5, sy + i * 2.2 + 8]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 46); g.stroke(); } g.fillStyle = '#4b5563'; g.fillRect(sx - 15, sy - 44, 30, 3); return;
    case 'S': g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(sx, sy - 10, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9ca3af'; g.fillRect(sx - 1, sy - 10, 2, 10); return;
    case 'b': prism(g, sx, sy, .45, .22, 10, '#b52a35'); prism(g, sx, sy, .45, .06, 26, '#9e2430', 0, 0, p.fl ? .18 : -.18); return;
    case 'bin': shadow(g, sx, sy, 7); cyl(g, sx, sy, .13, 13, ['#4b5563', '#1f4e8c', '#2f6b3a'][p.seed % 3], 0, .9); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(sx, sy - 13, 5.2, 2.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f8fafc'; g.fillRect(sx - 2, sy - 15, 3, 2); return; // a bin in the corner, a crumpled sheet on top
    case 'P': cyl(g, sx, sy, .19, 11, ['#b4532a', '#e5e7eb', '#1f2937'][p.seed % 3], 0, .72); /* a tapered pot */ g.fillStyle = '#2f7a35'; [[-6, -16, 7], [5, -18, 7], [0, -24, 8], [-2, -30, 5]].forEach(([a, b, r]) => { g.beginPath(); g.arc(sx + a, sy + b, r, 0, Math.PI * 2); g.fill(); }); g.fillStyle = '#3f9142'; g.beginPath(); g.arc(sx + 2, sy - 22, 4, 0, Math.PI * 2); g.fill(); return;
    case 'e': shadow(g, sx, sy, 16); prism(g, sx, sy, .45, .3, 10, ['#5b6b8a', '#7c2d12', '#365314'][p.seed % 3]); prism(g, sx, sy, .45, .07, 20, ['#4b5a78', '#6b2510', '#2d4410'][p.seed % 3], 0, 0, p.fl ? .22 : -.22); prism(g, sx, sy, .08, .3, 15, ['#4b5a78', '#6b2510', '#2d4410'][p.seed % 3], 0, .4, 0); return;
    case 'V': prism(g, sx, sy, .3, .12, 10, '#3a2a1a'); prism(g, sx, sy, .34, .03, 22, '#111827', 10); g.fillStyle = Math.floor(t / 900) % 2 ? '#2563eb' : '#7c3aed'; g.fillRect(sx - 9, sy - 28, 16, 9); return;
    case 'J': prism(g, sx, sy, .5, .45, 30, '#6b4226'); prism(g, sx, sy, .52, .47, 3, '#8b5a2b', 30); return;
    case 'R': if (p.v === 'ring') { ringSide(g, p, sx, sy); return; } prism(g, sx, sy, .5, .07, 12, '#8b5a2b'); prism(g, sx, sy, .06, .06, 16, '#6b4226', 0, .44, 0); return;
    case 'a': prism(g, sx, sy, .48, .3, 14, '#efe8da'); prism(g, sx, sy, .5, .32, 2, '#7f1d1d', 14); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(sx - 6, sy - 22, 2.5, 0, Math.PI * 2); g.arc(sx + 6, sy - 22, 2.5, 0, Math.PI * 2); g.fill(); return;
    case 'M': prism(g, sx, sy, .45, .2, 30, '#9aa3ad'); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.fillRect(sx - 12 + i * 8, sy - 26 + j * 7 + i * 4, 5, 3); return;
    case 'K': shadow(g, sx, sy, 14); prism(g, sx, sy, .3, .22, 14, '#f5b800'); prism(g, sx, sy, .05, .2, 40, '#374151', 0, .32, 0); prism(g, sx, sy, .18, .14, 12, '#222', 14); return;
    case 'E': drawProp(g, { t: 'firetruck' }, sx, sy, t, false); return;
    case 'A': prism(g, sx, sy, .1, .5, 18, '#6b7280'); vehicle(g, sx, sy - 18, 0, { kind: 'sedan', body: ['#c0392b', '#2980b9', '#7f8c8d'][p.seed % 3], side: '#555', scale: 1 }, t, false, false); return;
    case 'Z': for (let i = 0; i < 4; i++) prism(g, sx, sy, .45 - i * .08, .45, 8 + i * 8, '#8f7c68', 0, i * .08, 0); return;
    case 'G': prism(g, sx, sy, .45, .1, 40, '#4b5563'); ['#a16207', '#a16207', '#a16207'].forEach((c, i) => prism(g, sx, sy, .12, .1, 26, c, 8, -.3 + i * .3, .14)); g.fillStyle = '#d4ff3a'; g.fillRect(sx - 10, sy - 22, 20, 2); return;
    case 'H': shadow(g, sx, sy, 10); prism(g, sx, sy, .3, .28, 34, '#94a3b8'); for (let z = 6; z < 34; z += 9) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(sx - 6, sy - z - 2, 8, 1.5); } return;
    case 'I': prism(g, sx, sy, .3, .26, 36, '#1e3a8a'); g.fillStyle = '#7dd3fc'; g.fillRect(sx - 6, sy - 30, 9, 7); g.fillStyle = '#f5b800'; g.fillRect(sx - 6, sy - 20, 9, 2); return;
    case 'N': prism(g, sx, sy, .38, .3, 46, ['#b91c1c', '#1d4ed8', '#047857'][p.seed % 3]); g.fillStyle = 'rgba(190,227,255,.7)'; g.fillRect(sx - 10, sy - 40, 12, 22); ['#f59e0b', '#ef4444', '#22c55e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(sx - 8 + i * 3, sy - 36 + i * 6, 2, 3); }); return;
    case 'O': prism(g, sx, sy, .18, .18, 22, '#e5e7eb'); cyl(g, sx, sy, .13, 13, '#93c5fd', 22); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(sx - 4, sy - 33, 2, 8); return; /* the water bottle */
    case 'Q': prism(g, sx, sy, .4, .3, 18, '#57534e'); prism(g, sx, sy, .16, .12, 14, '#111827', 18); g.fillStyle = '#7c2d12'; g.fillRect(sx + 4, sy - 22, 4, 4); if (Math.floor(t / 1600) % 3 === 0) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(sx - 2, sy - 40 - (t % 1600) / 80, 2.5, 0, Math.PI * 2); g.fill(); } return;
    case 'Y': prism(g, sx, sy, .34, .28, 22, '#d1d5db'); prism(g, sx, sy, .3, .24, 3, '#6b7280', 22); g.fillStyle = '#22c55e'; g.fillRect(sx + 6, sy - 22, 2, 2); return;
    case 'g': prism(g, sx, sy, .45, .35, 20, '#9ca3af'); prism(g, sx, sy, .45, .37, 2, '#374151', 20); g.fillStyle = Math.floor(t / 400) % 2 ? '#f97316' : '#ef4444'; g.beginPath(); g.arc(sx - 5, sy - 24, 2.4, 0, Math.PI * 2); g.arc(sx + 5, sy - 22, 2.4, 0, Math.PI * 2); g.fill(); return;
    case 'w': prism(g, sx, sy, .45, .35, 18, '#e5e7eb'); g.fillStyle = '#93c5fd'; g.beginPath(); g.ellipse(sx, sy - 20, 7, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9ca3af'; g.fillRect(sx - 1, sy - 30, 2, 9); return;
    case 'l': g.fillStyle = '#374151'; g.fillRect(sx - 1, sy - 34, 2, 34); g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(sx - 7, sy - 34); g.lineTo(sx + 7, sy - 34); g.lineTo(sx + 4, sy - 42); g.lineTo(sx - 4, sy - 42); g.closePath(); g.fill(); return;
    case 'y': cyl(g, sx, sy, .04, 12, '#6b7280'); cyl(g, sx, sy, .17, 3, ['#374151', '#b91c1c', '#1e3a8a'][p.seed % 3], 12); return; /* a round stool */
    case 'z': prism(g, sx, sy, .2, .16, 26, '#6b4226'); prism(g, sx, sy, .26, .2, 3, '#8b5a2b', 26); return;
    case '=': prism(g, sx, sy, .48, .16, 8, '#7a5a3a'); prism(g, sx, sy, .06, .14, 8, '#374151', -8, .4, 0); return;
    case '%': stanchion(g, p, sx, sy); return;
    case '%_old': g.fillStyle = '#d4a017'; g.fillRect(sx - 1.5, sy - 18, 3, 18); g.strokeStyle = '#991b1b'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy - 16); g.quadraticCurveTo(sx + 16, sy - 6, sx + 32, sy); g.stroke(); return;
    case '^': prism(g, sx, sy, .45, .3, 24, '#1f2937'); prism(g, sx, sy, .45, .1, 2, '#f8fafc', 18, 0, .2); return;
    case '&': flagStand(g, p, sx, sy); return;
    case '&_old': g.fillStyle = '#9ca3af'; g.fillRect(sx - 1, sy - 46, 2, 46); g.fillStyle = '#1e3a8a'; g.fillRect(sx + 1, sy - 46, 14, 9); g.fillStyle = '#b91c1c'; for (let i = 0; i < 3; i++) g.fillRect(sx + 1, sy - 37 + i * 3, 18, 1.5); g.fillStyle = '#f5b800'; g.beginPath(); g.arc(sx, sy - 47, 2, 0, Math.PI * 2); g.fill(); return;
    case '~': prism(g, sx, sy, .34, .26, 34, '#7c2d12'); g.fillStyle = Math.floor(t / 250) % 3 === 0 ? '#f472b6' : Math.floor(t / 250) % 3 === 1 ? '#facc15' : '#38bdf8'; g.beginPath(); g.arc(sx - 2, sy - 32, 7, Math.PI, 0); g.fill(); return;
    case 'f': prism(g, sx, sy, .42, .38, 30, '#f8fafc'); g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(sx - 4, sy - 14, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = (p.seed + Math.floor(t / 300)) % 4 ? '#bfdbfe' : '#e0f2fe'; g.beginPath(); g.arc(sx - 4, sy - 14, 5, 0, Math.PI * 2); g.fill(); return;
    case 'm': cyl(g, sx, sy, .06, 10, '#9ca3af'); prism(g, sx, sy, .3, .3, 8, '#111827', 10); prism(g, sx, sy, .3, .06, 22, '#111827', 10, 0, -.24); return;
    case 'W': prism(g, sx, sy, .45, .14, 8, '#374151'); g.fillStyle = '#111'; g.fillRect(sx - 16, sy - 24, 32, 2); g.beginPath(); g.arc(sx - 14, sy - 23, 6, 0, Math.PI * 2); g.arc(sx + 14, sy - 23, 6, 0, Math.PI * 2); g.fill(); return;
    case 'o': g.strokeStyle = '#6b7280'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy - 56); g.lineTo(sx, sy - 40); g.stroke(); g.fillStyle = '#991b1b'; g.beginPath(); g.roundRect(sx - 6, sy - 40, 12, 30, 5); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(sx + 1, sy, 6, 3, 0, 0, Math.PI * 2); g.fill(); return;
    case '{': shadow(g, sx, sy, 18); prism(g, sx, sy, .46, .36, 14, '#5b3a1e'); prism(g, sx, sy, .4, .3, 1, '#15803d', 14); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 4, sy - 16, 1.8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#dc2626'; g.beginPath(); g.arc(sx - 4, sy - 17, 1.8, 0, Math.PI * 2); g.fill(); return;
  }
}
export function staffLook(s) { return s._look || (s._look = { kit: s.kit, skin: s.skin || '#c68e63', sex: persona(s.name || '', s.role || '', s.name || 'staff' + s.x + ',' + s.y).sex, moving: false, face: -1 }); } // the same look on the floor and in the portrait
export function staffDraw(g, s, t) { if (s.thing) return; /* a stand-in for something you use (your locker, albm.js): the piece itself is drawn */ const [sx, sy] = iso(s.x, s.y); personFast(g, sx, sy, staffLook(s), t, 'st' + s._look.sex + JSON.stringify(s.kit) + (s.skin || '')); }
const VSHIRT = ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#16a085', '#d35400'], VSKIN = ['#f1c9a5', '#e0b48f', '#c68e63', '#a26a42', '#7a4b2a', '#5a3620'], VHAIR = ['#2b1d14', '#4a3020', '#8a5a2b', '#d8b46a', '#1a1a1a', '#9a9a9a'];
export function visitorDraw(g, v, t) { const [sx, sy] = iso(v.x, v.y); personFast(g, sx, sy, { shirt: VSHIRT[v.seed % 8], pants: ['#3b4a5c', '#2c3e50', '#5d4037'][v.seed % 3], skin: VSKIN[v.seed % 6], hair: VHAIR[(v.seed >> 2) % 6], moving: false, ph: v.seed, face: v.seed % 2 ? 1 : -1 }, t, 'vi' + v.seed); }
