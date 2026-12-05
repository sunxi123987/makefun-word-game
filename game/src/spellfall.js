// SPELLFALL: the game itself — the raining tray, the word path, the bank.
// No drawing here and no input here: this file only decides what is true
// about a game in progress, so the renderer and the screenshot scenes can
// share it without pretending to be a player.
//
// The twist: letters rain into a tray one at a time, faster every level.
// The player does not type a word — they catch one: click touching letters
// (neighbours in any of the eight directions) to spell a real word from the
// wordbook, then bank it. Banked tiles clear, the tray breathes, and words
// in a row build a combo multiplier. A gold letter scores triple. When no
// empty cell is left anywhere, the tray overflows and the game ends.

import {
  BANKED_SHOWN, BOARD_X, BOARD_Y, COLS, COMBO_CAP, GAP, GOLD_CHANCE,
  GOLD_MULTIPLIER, MIN_WORD, NEXT_SHOWN, RAIN_MIN_MS,
  RAIN_START_MS, RAIN_STEP_MS, ROWS, TILE, WORDS_PER_LEVEL,
} from './config.js';
import { mulberry32 } from './random.js';
import { LETTER_VALUES, RAIN_BAG, WORD_SET } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Pixels per second a rained letter falls before it lands. */
const FALL_SPEED = 1500;

export class Spellfall {
  constructor(seed) {
    this.reset(seed);
  }

  reset(seed) {
    this.screen = SCREEN_TITLE;
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.rng = mulberry32(seed >>> 0);
    this.nextQueue = [];
    for (let index = 0; index < NEXT_SHOWN; index += 1) this.nextQueue.push(this.drawRainLetter());
    this.falling = null;
    this.rainTimer = RAIN_START_MS;
    this.selection = [];
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.banked = [];
    this.wordsBanked = 0;
    this.longestWord = '';
    this.lettersCleared = 0;
    this.level = 1;
    this.message = '';
    this.messageKind = '';
    this.shake = 0;
    this.best = 0;
    this.overReason = '';
  }

  /** One rained letter from the bag, gold sometimes. */
  drawRainLetter() {
    const letter = RAIN_BAG[Math.floor(this.rng() * RAIN_BAG.length)];
    return { letter, gold: this.rng() < GOLD_CHANCE };
  }

  /** How long between drops at the current level. */
  rainInterval() {
    return Math.max(RAIN_MIN_MS, RAIN_START_MS - RAIN_STEP_MS * (this.level - 1));
  }

  /** The combo multiplier the next banked word would earn. */
  nextMultiplier() {
    return Math.min(this.combo + 1, COMBO_CAP);
  }

  get over() {
    return this.screen === SCREEN_OVER;
  }

  get trayFull() {
    return this.board.every((row) => row.every((tile) => tile !== null));
  }

  /** Lowest empty row of a column, or -1 when the column is full. */
  lowestEmptyRow(col) {
    for (let row = ROWS - 1; row >= 0; row -= 1) {
      if (this.board[row][col] === null) return row;
    }
    return -1;
  }

  /** Columns with at least one empty cell. */
  openColumns() {
    const open = [];
    for (let col = 0; col < COLS; col += 1) {
      if (this.lowestEmptyRow(col) >= 0) open.push(col);
    }
    return open;
  }

  start(seed) {
    this.reset(seed);
    this.screen = SCREEN_PLAY;
    this.message = 'Letters are falling — catch a word before the tray fills!';
    this.messageKind = '';
  }

  /** Begin one falling letter in a column with room; false when the tray is full. */
  spawnRain() {
    const open = this.openColumns();
    if (open.length === 0) {
      this.overflow();
      return false;
    }
    const col = open[Math.floor(this.rng() * open.length)];
    const tile = this.nextQueue.shift();
    this.nextQueue.push(this.drawRainLetter());
    this.falling = { ...tile, col, row: this.lowestEmptyRow(col), y: BOARD_Y - TILE - GAP };
    return true;
  }

  /**
   * A falling letter whose column filled while it fell lands in another
   * open column instead; false when no column has room at all.
   */
  spawnRainReplacement() {
    const open = this.openColumns();
    if (open.length === 0) return false;
    const col = open[Math.floor(this.rng() * open.length)];
    this.falling = { ...this.falling, col, row: this.lowestEmptyRow(col), y: BOARD_Y - TILE - GAP };
    return true;
  }

  /** Drop one letter straight into the tray, no animation (staging and tests). */
  rainOnce() {
    const open = this.openColumns();
    if (open.length === 0) {
      this.overflow();
      return false;
    }
    const col = open[Math.floor(this.rng() * open.length)];
    const tile = this.nextQueue.shift();
    this.nextQueue.push(this.drawRainLetter());
    this.board[this.lowestEmptyRow(col)][col] = { letter: tile.letter, gold: tile.gold };
    return true;
  }

  /** Drop `count` letters at once, stopping early if the tray overflows. */
  rainMany(count) {
    for (let index = 0; index < count; index += 1) {
      if (!this.rainOnce()) return false;
    }
    return true;
  }

  tileAt(row, col) {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
    return this.board[row][col];
  }

  /** Where a tile sits in the current path, or -1 when it is not selected. */
  selectionIndex(row, col) {
    for (let index = 0; index < this.selection.length; index += 1) {
      if (this.selection[index].row === row && this.selection[index].col === col) return index;
    }
    return -1;
  }

  static touches(a, b) {
    return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1
      && !(a.row === b.row && a.col === b.col);
  }

  /**
   * Click a tile: start a path, extend it to a touching tile, or walk the
   * path back to a tile already on it. A tile that touches nothing on the
   * path is refused with a hint, so a stray click never wipes a long word.
   */
  selectTile(row, col) {
    if (this.screen !== SCREEN_PLAY) return;
    if (this.tileAt(row, col) === null) return;
    const at = this.selectionIndex(row, col);
    if (at >= 0) {
      this.selection.length = at + 1;
      return;
    }
    const last = this.selection[this.selection.length - 1];
    if (last !== undefined && !Spellfall.touches(last, { row, col })) {
      this.message = 'Letters must touch — pick a neighbour of the last letter.';
      this.messageKind = 'hint';
      return;
    }
    this.selection.push({ row, col });
  }

  clearSelection() {
    this.selection = [];
  }

  /** The word the current path spells, letter by letter. */
  selectedWord() {
    return this.selection.map(({ row, col }) => this.board[row][col].letter).join('');
  }

  /** The letter values of the current path, gold letters tripled. */
  selectedValue() {
    return this.selection.reduce((sum, { row, col }) => {
      const tile = this.board[row][col];
      const value = LETTER_VALUES[tile.letter] ?? 1;
      return sum + (tile.gold ? value * GOLD_MULTIPLIER : value);
    }, 0);
  }

  /** The points the current path would bank right now, combo included. */
  selectedPoints() {
    if (this.selection.length === 0) return 0;
    return this.selectedValue() * this.selection.length * this.nextMultiplier();
  }

  /** Bank the current path as a word, or refuse it with a readable reason. */
  submitWord() {
    if (this.screen !== SCREEN_PLAY) return false;
    const word = this.selectedWord();
    if (word.length < MIN_WORD) {
      this.message = `Too short — a word needs ${MIN_WORD} letters or more. Keep going!`;
      this.messageKind = 'hint';
      this.shake = 0.5;
      return false;
    }
    if (!WORD_SET.has(word)) {
      this.message = `${word} is not in the wordbook — try another path.`;
      this.messageKind = 'bad';
      this.shake = 1;
      this.combo = 0;
      this.clearSelection();
      return false;
    }
    const points = this.selectedPoints();
    for (const { row, col } of this.selection) this.board[row][col] = null;
    this.lettersCleared += this.selection.length;
    this.clearSelection();
    this.collapseTray();
    this.score += points;
    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.wordsBanked += 1;
    if (word.length > this.longestWord.length) this.longestWord = word;
    this.banked.unshift({ word, points });
    if (this.banked.length > BANKED_SHOWN) this.banked.pop();
    this.level = 1 + Math.floor(this.wordsBanked / WORDS_PER_LEVEL);
    this.message = `BANKED! ${word}  +${points}${this.combo > 1 ? `  (combo x${Math.min(this.combo, COMBO_CAP)})` : ''}`;
    this.messageKind = 'good';
    return true;
  }

  /** Let the tiles above a cleared cell fall straight down. */
  collapseTray() {
    for (let col = 0; col < COLS; col += 1) {
      let write = ROWS - 1;
      for (let row = ROWS - 1; row >= 0; row -= 1) {
        if (this.board[row][col] !== null) {
          this.board[write][col] = this.board[row][col];
          if (write !== row) this.board[row][col] = null;
          write -= 1;
        }
      }
    }
  }

  overflow() {
    this.screen = SCREEN_OVER;
    this.overReason = 'The tray overflowed — no room for one more letter.';
    if (this.score > this.best) this.best = this.score;
  }

  /** Advance the clock: rain on schedule, land the falling letter, fade the shake. */
  tick(seconds) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - seconds * 2.5);
    if (this.screen !== SCREEN_PLAY) return;
    if (this.falling !== null) {
      this.falling.y += FALL_SPEED * seconds;
      const targetY = BOARD_Y + this.falling.row * (TILE + GAP);
      if (this.falling.y >= targetY) {
        // The tray may have shifted while this letter fell (a banked word
        // collapses its column), so land in the column's lowest empty cell
        // now, not the one picked when the letter started falling.
        const row = this.lowestEmptyRow(this.falling.col);
        if (row >= 0) {
          this.board[row][this.falling.col] = { letter: this.falling.letter, gold: this.falling.gold };
          this.falling = null;
        } else if (!this.spawnRainReplacement()) {
          // No column has room: the letter has nowhere to land.
          this.falling = null;
          this.overflow();
        }
        // When spawnRainReplacement succeeds it re-aims this.falling at an
        // open column, so the letter keeps falling instead of vanishing.
      }
      return;
    }
    this.rainTimer -= seconds * 1000;
    if (this.rainTimer <= 0) {
      this.rainTimer += this.rainInterval();
      this.spawnRain();
    }
  }
}
