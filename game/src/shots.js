// SPELLFALL: the screenshot scenes behind ?shot=title|play|late|over.
// Each scene plays the real rules forward from a fresh game with the fixed
// seed, so the frame is what a short game really looks like and the same
// seed always gives the same frame. No screenshot is staged by hand: a
// solver reads the real tray, finds a real word on it through the real
// adjacency rule, and the autopilot clicks that path and banks it through
// the same methods a player uses.

import { COLS, ROWS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './spellfall.js';
import { WORDS } from './words.js';

const NEIGHBOURS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

/**
 * Find a path spelling `word` on the tray: each next letter must sit on a
 * tile touching the last one, and no tile is used twice. Returns the path
 * as [{row, col}] or null when the word is not on the tray.
 */
export function findWordPath(game, word) {
  const path = [];
  const used = new Set();
  const key = (row, col) => `${row},${col}`;
  function walk(row, col, index) {
    const tile = game.tileAt(row, col);
    if (tile === null || tile.letter !== word[index] || used.has(key(row, col))) return null;
    used.add(key(row, col));
    path.push({ row, col });
    if (index === word.length - 1) return path.slice();
    for (const [dr, dc] of NEIGHBOURS) {
      const found = walk(row + dr, col + dc, index + 1);
      if (found !== null) return found;
    }
    path.pop();
    used.delete(key(row, col));
    return null;
  }
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const found = walk(row, col, 0);
      if (found !== null) return found;
    }
  }
  return null;
}

/** The longest word on the tray right now, preferring 5 letters or more. */
function findBestWord(game, minLength) {
  const byLength = WORDS.slice().sort((a, b) => b.length - a.length);
  for (const word of byLength) {
    if (word.length < minLength) break;
    const path = findWordPath(game, word);
    if (path !== null) return { word, path };
  }
  return null;
}

/** Click a whole path through the real selection rule, then bank it. */
function bankPath(game, path) {
  for (const { row, col } of path) game.selectTile(row, col);
  return game.submitWord();
}

/**
 * Rain letters until a word of at least `minLength` is on the tray, then
 * bank it. Rains a few more letters first when the tray is too empty to
 * hold a word at all. Returns the banked word, or null when the tray filled.
 */
function bankOneWord(game, minLength) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const found = findBestWord(game, minLength);
    if (found !== null) {
      if (bankPath(game, found.path)) return found.word;
      return null;
    }
    if (!game.rainOnce()) return null;
  }
  return null;
}

/**
 * Set `game` to the named scene (title, play, late or over; any other name
 * is title) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  game.reset(20261205);
  if (name !== 'play' && name !== 'late' && name !== 'over') {
    return SCREEN_TITLE;
  }
  game.start(20261205);
  if (name === 'play') {
    // Early game: rain a tray, bank two words for real, then leave a third
    // word's path selected so the shot shows the word, its worth and the
    // glowing path a player is about to bank.
    game.rainMany(24);
    bankOneWord(game, 3);
    bankOneWord(game, 3);
    game.rainMany(6);
    const found = findBestWord(game, 5) ?? findBestWord(game, 3);
    if (found !== null) {
      for (const { row, col } of found.path) game.selectTile(row, col);
    }
    game.rainTimer = game.rainInterval() * 0.4;
    return SCREEN_PLAY;
  }
  if (name === 'late') {
    // Deep game: bank eight words (level 2, a real combo), fill the tray
    // further, then leave a long word selected with a full banked list.
    game.rainMany(26);
    for (let index = 0; index < 8; index += 1) {
      if (bankOneWord(game, 3) === null) break;
      game.rainMany(4);
    }
    game.rainMany(10);
    const found = findBestWord(game, 6) ?? findBestWord(game, 5) ?? findBestWord(game, 3);
    if (found !== null) {
      for (const { row, col } of found.path) game.selectTile(row, col);
    }
    game.rainTimer = game.rainInterval() * 0.7;
    return SCREEN_PLAY;
  }
  // End: bank a few words for a real score, then let the rain fill the
  // tray until it overflows, so the end screen shows a real game.
  game.rainMany(24);
  for (let index = 0; index < 5; index += 1) {
    if (bankOneWord(game, 3) === null) break;
    game.rainMany(3);
  }
  while (game.screen === SCREEN_PLAY) {
    if (!game.rainOnce()) break;
  }
  game.best = game.score;
  return SCREEN_OVER;
}
