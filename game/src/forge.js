// WORD FORGE: the game itself — rounds, guesses, scoring, combo and timer.
// No drawing here and no input here: this file only decides what is true
// about a game in progress, so the renderer and the screenshot scenes can
// share it without pretending to be a player.

import { GAME_SECONDS, MAX_GUESSES_SHOWN, ROUNDS_PER_GAME, SCORE } from './config.js';
import { GAME_SEED, seededShuffle } from './random.js';
import { WORDS } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const MARK_CORRECT = 'correct';
export const MARK_PRESENT = 'present';
export const MARK_ABSENT = 'absent';

/** The answer of a word entry: its two roots joined. */
export function answerOf(entry) {
  return entry.a + entry.b;
}

/**
 * Score one letter of a guess against the answer: green when the letter sits
 * in the right place, amber when the answer holds it elsewhere, grey when it
 * does not. Repeated letters are counted once each, left to right.
 */
export function markGuess(guess, answer) {
  const marks = new Array(guess.length).fill(MARK_ABSENT);
  const rest = {};
  for (let index = 0; index < answer.length; index += 1) {
    if (guess[index] === answer[index]) marks[index] = MARK_CORRECT;
    else rest[answer[index]] = (rest[answer[index]] ?? 0) + 1;
  }
  for (let index = 0; index < guess.length; index += 1) {
    if (marks[index] !== MARK_CORRECT && (rest[guess[index]] ?? 0) > 0) {
      marks[index] = MARK_PRESENT;
      rest[guess[index]] -= 1;
    }
  }
  return marks;
}

export class Forge {
  constructor() {
    this.reset();
  }

  reset() {
    this.screen = SCREEN_TITLE;
    this.deck = seededShuffle(WORDS, GAME_SEED).slice(0, ROUNDS_PER_GAME);
    this.round = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.forged = 0;
    this.bestForge = '';
    this.timeLeft = GAME_SECONDS;
    this.timeBonus = 0;
    this.input = '';
    this.guesses = [];
    this.message = '';
    this.messageKind = '';
    this.flash = 0;
    this.best = 0;
  }

  get entry() {
    return this.deck[this.round];
  }

  get answer() {
    return answerOf(this.entry);
  }

  get over() {
    return this.screen === SCREEN_OVER;
  }

  start() {
    this.reset();
    this.screen = SCREEN_PLAY;
    this.message = 'Forge the word from its two roots!';
    this.messageKind = '';
  }

  /** One letter typed: only letters, only up to the answer's length. */
  typeLetter(letter) {
    if (this.screen !== SCREEN_PLAY) return;
    if (this.input.length >= this.answer.length) return;
    this.input += letter.toUpperCase();
  }

  backspace() {
    if (this.screen !== SCREEN_PLAY) return;
    this.input = this.input.slice(0, -1);
  }

  /** The player commits a guess: full-length guesses only. */
  submitGuess() {
    if (this.screen !== SCREEN_PLAY) return false;
    if (this.input.length !== this.answer.length) {
      this.message = `The word is ${this.answer.length} letters long — keep typing.`;
      this.messageKind = 'hint';
      return false;
    }
    const guess = this.input;
    const marks = markGuess(guess, this.answer);
    this.guesses.push({ word: guess, marks });
    if (this.guesses.length > MAX_GUESSES_SHOWN) this.guesses.shift();
    this.input = '';
    if (guess === this.answer) {
      this.forged += 1;
      this.combo += 1;
      if (this.combo > this.bestCombo) this.bestCombo = this.combo;
      if (guess.length > this.bestForge.length) this.bestForge = guess;
      const points = SCORE.base + SCORE.comboStep * (this.combo - 1);
      this.score += points;
      this.flash = 1;
      this.message = `FORGED! ${guess}  +${points}${this.combo > 1 ? `  (combo x${this.combo})` : ''}`;
      this.messageKind = 'good';
      this.nextRound();
      return true;
    }
    this.combo = 0;
    const placed = marks.filter((mark) => mark === MARK_CORRECT).length;
    const present = marks.filter((mark) => mark === MARK_PRESENT).length;
    this.message = `Not yet — ${placed} letter${placed === 1 ? '' : 's'} in place, ${present} in the word but moved.`;
    this.messageKind = 'bad';
    return false;
  }

  /** Give up on this round: no points, combo lost, next roots. */
  skipRound() {
    if (this.screen !== SCREEN_PLAY) return;
    this.combo = 0;
    this.guesses = [];
    this.input = '';
    this.message = `Skipped — it was ${this.answer}.`;
    this.messageKind = 'hint';
    this.nextRound();
  }

  nextRound() {
    this.guesses = [];
    this.input = '';
    this.round += 1;
    if (this.round >= ROUNDS_PER_GAME) this.finish();
  }

  finish() {
    this.screen = SCREEN_OVER;
    if (this.forged === ROUNDS_PER_GAME) {
      this.timeBonus = Math.floor(this.timeLeft) * SCORE.timeBonusPerSecond;
      this.score += this.timeBonus;
    }
    if (this.score > this.best) this.best = this.score;
  }

  /** Advance the clock; the game ends when it runs out. */
  tick(seconds) {
    if (this.screen !== SCREEN_PLAY) return;
    this.timeLeft -= seconds;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - seconds * 2);
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finish();
    }
  }
}
