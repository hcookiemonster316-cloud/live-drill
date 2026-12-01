// The build's version, stamped by tools/build-site.sh. It lives in its own tiny file (optimization rec 65) so a deploy
// changes these few bytes instead of game.js: an unchanged game.js keeps its saved copy and the browser's compiled code.
export const PC_BUILD = '__BUILD__';
