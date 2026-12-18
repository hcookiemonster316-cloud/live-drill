// The truth comes out in steps (cinematic rec 125, 2026-12-18). Each call type in the first two districts has a ladder:
// rung 0 is what dispatch said (partly wrong), rung 1 what the person says first (true, incomplete, a little
// self-serving), rung 2 what a good question or a look turns up, rung 3 the secret, which only comes out when you press
// on the gap you just found. Options only ever use what the player has heard (rec 127): the press appears after rung 2.
// Loop: take a call -> choose how to handle it (ask, look, or take it as it is) -> the city remembers how far you got
// (the watch log reads it back at End of Watch; the debrief line says it). Reads the call and its caller; feeds the
// dialogue, the watch log, the call's ending and the rung log.
// who: 'caller' (the person you came for), 'narr' (what you see). Facts here are story, never law or policy.
export const LADDERS = {
  'Range day at the academy': { r1: ['caller', 'Lane three. Qualification string. Your eyes and ears are in the bin by the door.'],
    open: [['ask', 'Ask if anything happened on the line before you got here', [['caller', 'Nothing. Well. The last shooter on three left early. Said his stomach.'], ['caller', 'He didn\'t clear his lane before he went.']]],
      ['look', 'Look down the line before you step up', [['narr', 'Lane three\'s bench has a pistol on it, slide forward, a magazine beside it.']]]],
    press: ['Ask why the lane wasn\'t cleared', [['caller', 'Because I let him go before I checked his pistol. That\'s on me.'], ['caller', 'We clear it together. Now. Nobody touches the line until we do.']]],
    sum: ['', 'Lane three was left with a pistol on the bench.', 'The instructor let a shooter leave without checking his pistol.'] },
  'Unsecured gun reported at a house': { r1: ['caller', 'There\'s no problem here. My nephew\'s visiting, that\'s all. Who called you?'],
    open: [['ask', 'Ask where the pistol is right now', [['caller', 'It\'s... in the kitchen. On the table.'], ['caller', 'I was cleaning it when the doorbell rang.']]],
      ['look', 'Look past them into the house', [['narr', 'Through the doorway: a kitchen table, a cleaning rag, a pistol. A boy\'s backpack on the chair beside it.']]]],
    press: ['Ask whether it\'s loaded', [['caller', 'I don\'t know. I never checked it after the range.'], ['caller', 'The magazine\'s still in it. Oh God. He\'s nine.']]],
    sum: ['', 'The pistol was out on the kitchen table with a child in the house.', 'The owner never checked whether it was loaded. It was.'] },
  'Cadet dropped a pistol on the line': { r1: ['caller', 'It slipped. I picked it right back up. It\'s fine.'],
    open: [['ask', 'Ask what they were doing when it slipped', [['caller', 'Reholstering. My shirt was in the way.'], ['caller', 'I was looking down at the holster, not the gun.']]],
      ['look', 'Look at how they stand with the pistol now', [['narr', 'Their trigger finger rests inside the guard while they talk to you.']]]],
    press: ['Ask where their finger was', [['caller', 'Inside the guard. I know.'], ['caller', 'I know it goes on the frame. I just... I was rushing.']]],
    sum: ['', 'The pistol came loose while the cadet was reholstering by feel.', 'The cadet had a finger inside the trigger guard.'] },
  'Use-of-force review': { r1: ['caller', 'He came at me. I did what I had to. It\'s all in my report.'],
    open: [['ask', 'Ask them to walk you through the second before', [['caller', 'He had something in his hand. I thought it was a blade.'], ['caller', 'It was his phone. I saw that after.']]],
      ['look', 'Read the report against the footage notes', [['narr', 'The report says knife. The footage log says phone, recovered at the scene.']]]],
    press: ['Ask if the report says what it was', [['caller', 'No. The report says knife. I wrote it before I saw the footage.'], ['caller', 'I\'ll fix it. I should have fixed it this morning.']]],
    sum: ['', 'The object in his hand was a phone.', 'The report still said knife, written before the footage was seen.'] },
  'Suspect resisting arrest': { r1: ['caller', 'He keeps yelling he\'ll fight. Hands in his pockets the whole time.'],
    open: [['look', 'Watch his hands before anyone moves', [['narr', 'His right hand keeps going to the same pocket. His left never leaves the doorframe.']]],
      ['ask', 'Ask him what he needs right now', [['subject', 'Air. I need air. Everybody\'s on top of me.']]]],
    press: ['Ask him what\'s in the right pocket', [['subject', 'My inhaler. I can\'t get air when everybody\'s yelling, man.'], ['subject', 'I\'ll take my hand out slow. Just tell them.']]],
    sum: ['', 'His right hand kept going to one pocket.', 'It was an inhaler. He was scared, not fighting.'] },
  'Shots fired at a fleeing car': { r1: ['caller', 'Somebody shot at that car! Right here in the lot!'],
    open: [['ask', 'Ask how many shots and from where', [['caller', 'Two. Maybe three. From the... it came from the car itself? Out the back.']]],
      ['look', 'Look at the ground where the car was', [['narr', 'No casings. A dark smear of exhaust soot on the curb.']]]],
    press: ['Ask what made them say someone shot at it', [['caller', 'Okay, it could have been backfire.'], ['caller', 'But the guy driving had a gun. I saw it on the dash.']]],
    sum: ['', 'The bangs came from the car itself.', 'It was backfire, but the caller saw a gun on the driver\'s dash.'] },
  'Ammo found in a patrol car': { r1: ['caller', 'Loose rounds in the radio holder. Not mine. I just got this car.'],
    open: [['look', 'Look at the rounds before you bag them', [['narr', 'Two of them have dented cases and a green crust at the rim.']]],
      ['ask', 'Ask who had the car before them', [['caller', 'The night unit. They come off the range and go straight out.']]]],
    press: ['Ask what the night unit does with leftover rounds', [['caller', 'Dumps them in the holder. Has for months.'], ['caller', 'Everybody knows. Nobody wanted to be the one to say it.']]],
    sum: ['', 'Some of the rounds were damaged.', 'The night unit has been leaving loose rounds in the car for months.'] },
  'Range ammunition count': { r1: ['caller', 'Case of duty ammo. Count it, sign it, done.'],
    open: [['look', 'Look at the case before you count', [['narr', 'The seal on the case is cut and taped back down.']]],
      ['ask', 'Ask when the case was last opened', [['caller', 'It wasn\'t. Well. It shouldn\'t have been.']]]],
    press: ['Ask who opened it', [['caller', 'I did. Last week. Pulled a box for a demo and didn\'t log it.'], ['caller', 'I\'ll log it now. With you watching.']]],
    sum: ['', 'The case had been opened and taped shut.', 'The range staffer took a box out without logging it.'] },
  'Armory check-out': { r1: ['caller', 'New model. Sign here, take it, you\'re set.'],
    open: [['ask', 'Ask if you train on this model before you carry it', [['caller', '...Yes. On this exact model. Not just the caliber.'], ['caller', 'I was trying to save you a trip.']]],
      ['look', 'Look over the pistol on the counter', [['narr', 'The controls aren\'t where yours are. The slide release sits farther back.']]]],
    press: ['Ask whether you should sign yet', [['caller', 'No. Sign after the familiarization.'], ['caller', 'I\'ll put you on Thursday\'s block. Sorry. Long day.']]],
    sum: ['', 'The new pistol\'s controls sit differently from yours.', 'The armorer was about to issue it before the training on that model.'] },
  'Partner needs a pistol handed over': { r1: ['caller', 'Hand it over. I just need to see the serial.'],
    open: [['ask', 'Ask if they want it cleared first', [['caller', 'Obviously. Lock the slide back. Show me the chamber.']]],
      ['look', 'Look at how they\'re holding out their hand', [['narr', 'Palm up, eyes on your hands, not the pistol. Watching what you do.']]]],
    press: ['Ask if this is a test', [['caller', 'It\'s a test. You\'d be amazed who forgets.'], ['caller', 'You didn\'t. Good.']]],
    sum: ['', 'They wanted it cleared before it changed hands.', 'It was a test of whether you clear it unasked.'] }
};
// the ladder's beats for a call: the person's first word (rung 1), then a choice that can open rung 2, then (only after
// rung 2) a press that can open rung 3. Every choice says what it reaches in c.rung, logged for the debrief.
export function ladderLines(c, cid, sid) {
  const L = LADDERS[c.title]; if (!L) return []; c.rung = 1; c.ladder = L; const who = (w) => (w === 'caller' ? cid : w === 'subject' ? sid || cid : w);
  const out = [[who(L.r1[0]), L.r1[1]]], log = (r) => { c.rung = Math.max(c.rung || 1, r); (globalThis.__rungLog = globalThis.__rungLog || []).push([c.title, c.rung]); };
  const press = ['choice', [{ t: L.press[0], fx: () => log(3), reply: L.press[1].map((l) => [who(l[0]), l[1]]) }, { t: 'Leave it there for now', fx: () => log(2), reply: [] }], 'Something doesn\'t fit'];
  out.push(['choice', L.open.map((o) => ({ t: o[1], fx: () => { log(2); c.rungAsk = 1; }, reply: o[2].map((l) => [who(l[0]), l[1]]) })).concat([{ t: 'Take it as it is', fx: () => log(1), reply: [] }]), 'How do you start?']);
  out.push(['fx', () => (c.rungAsk ? [press] : [])]);
  return out;
}
// how far you got, said at the end of the call and kept in the watch log
export const ladderSum = (c) => (c && c.ladder && c.rung >= 2 ? 'You found out: ' + c.ladder.sum[Math.min(3, c.rung) - 1].replace(/\.$/, '') + '.' : null);
