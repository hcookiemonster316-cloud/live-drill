// Roll call's projector screen, by rule rather than by load order. Briefing Room B has one screen and one radio:
//   1. a resident's letter (mechb.js MB.rcScr's own queue) always keeps the screen;
//   2. then what this city knows (truths.js: the district's founding myth, or one truth), because it goes in the case
//      file and is meant to be read;
//   3. then today's condition (shift14.js), because it is what the shift plays to.
// Whatever doesn't get the screen is said on the air by the sergeant after roll call (through PACE.beat): the condition
// by shift13.js onShift (it checks condSaid), a truth by truths.js. Each slot is asked in order with free = whether the
// screen is still open (false once a higher slot took it, or on the roll call card, whose letter slot is for letters).
// The second argument says why the screen is shut: 'letter', 'card' or 'slot'. A slot returns [title, text, line] to take the screen, or null.
// Loop: roll call -> the shift. Reads mechb.js MB.rcScr; feeds game.js rcScene and mechb.js MB.roll.
export function rcSlot(MB, prio, name, fn) {
  if (!MB) return;
  if (!MB.rcSlots) {
    MB.rcSlots = [];
    const base = MB.rcScr;
    MB.rcScr = () => {
      let got = base ? base() : null;
      const m = typeof document !== 'undefined' && document.getElementById('modal'), card = !!(m && !m.hidden);
      const why0 = got ? 'letter' : card ? 'card' : '';
      for (const s of MB.rcSlots) { const why = why0 || (got ? 'slot' : ''); let r = null; try { r = s.fn(!why, why); } catch (e) {} if (r && !why) got = r; }
      return got;
    };
  }
  if (MB.rcSlots.some((s) => s.name === name)) return;
  MB.rcSlots.push({ prio, name, fn });
  MB.rcSlots.sort((a, b) => a.prio - b.prio);
}
