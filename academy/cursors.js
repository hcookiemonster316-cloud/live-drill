// The game's own pointer shapes (desktop rec 94), drawn as small vector shapes in the HUD's ink and gold: crisp at any
// scaling (a 125% Windows screen included); hotspots sit where the shape points. Talk, Enter, Read and Respond over
// people, doors, plaques and the call; a boot where a click walks you, your car's key over the parked cruiser and a
// no-go sign over a wall or the water. Loaded on the first mouse hover (nearuse.js), never at boot: a phone never needs it.
// Loop: drive the city (the pointer says what a click will do). Reads nothing; feeds nearuse.js's hover.
const SV = (body, hx, hy, fb) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' + body + '</svg>') + '") ' + hx + ' ' + hy + ', ' + (fb || 'pointer');
const INK = 'stroke="#05070a" stroke-width="2" stroke-linejoin="round"';
export const CUR = {
    Talk: SV('<path d="M4 5h22a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H13l-7 6v-6H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#f4efe2" ' + INK + '/><circle cx="10" cy="13.5" r="2" fill="#0b1630"/><circle cx="15.5" cy="13.5" r="2" fill="#0b1630"/><circle cx="21" cy="13.5" r="2" fill="#0b1630"/>', 6, 28),
    Enter: SV('<path d="M7 29V4h16v25" fill="#7a4a24" ' + INK + '/><path d="M3 29h26" ' + INK + '/><circle cx="19" cy="17" r="1.8" fill="#f5b800"/><path d="M10 7h10v8H10z" fill="#f5c542" opacity=".55"/>', 15, 16),
    Read: SV('<circle cx="16" cy="16" r="12" fill="#f4efe2" ' + INK + '/><path d="M16 14v8" stroke="#0b1630" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="9.5" r="2" fill="#0b1630"/>', 16, 16),
    Respond: SV('<path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#f5b800" ' + INK + '/><path d="M16 9l2 4.3 4.6.5-3.5 3.1 1 4.6-4.1-2.4-4.1 2.4 1-4.6-3.5-3.1 4.6-.5z" fill="#0b1630"/>', 16, 16),
  walk: SV('<path d="M9 3h9v13l9 5c2 1 3 3 2 6H5c-1 0-2-1-2-2v-7c0-2 2-4 4-4h2z" fill="#3a2a1e" ' + INK + '/><path d="M5 27h24" stroke="#f5b800" stroke-width="2"/><path d="M9 3h9v4H9z" fill="#5a4632"/>', 5, 28, 'default'),
  key: SV('<circle cx="9" cy="9" r="6.5" fill="#f5b800" ' + INK + '/><circle cx="9" cy="9" r="2.2" fill="#0b1630"/><path d="M13.5 13.5L27 27M21 21l3-3M24.5 24.5l3-3" stroke="#05070a" stroke-width="4" stroke-linecap="round"/><path d="M13.5 13.5L27 27M21 21l3-3M24.5 24.5l3-3" stroke="#f5b800" stroke-width="2" stroke-linecap="round"/>', 6, 6, 'pointer'),
  nogo: SV('<circle cx="16" cy="16" r="11" fill="#f4efe2" ' + INK + '/><circle cx="16" cy="16" r="7.5" fill="none" stroke="#c2410c" stroke-width="3"/><path d="M10.7 21.3l10.6-10.6" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>', 16, 16, 'not-allowed') };
