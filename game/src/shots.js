// WORD FORGE: the screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh game for a fixed
// script, so the frame is what a short game really looks like and the same
// seed always gives the same frame. No screenshot is staged by hand: the
// autopilot types real guesses through the same methods a player uses.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './forge.js';

/** Type a whole word through the forge, letter by letter, then commit it. */
function typeWord(forge, word) {
  for (const letter of word) forge.typeLetter(letter);
  forge.submitGuess();
}

/**
 * Set `forge` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, forge) {
  forge.reset();
  if (name !== 'play' && name !== 'end') {
    return SCREEN_TITLE;
  }
  forge.start();
  if (name === 'play') {
    // Round 1: one wrong guess first (its letter feedback stays visible),
    // then the first three letters of the right word typed but not yet forged.
    const wrong = forge.answer.slice(0, 3) + 'X'.repeat(forge.answer.length - 3);
    typeWord(forge, wrong);
    for (const letter of forge.answer.slice(0, 3)) forge.typeLetter(letter);
    forge.timeLeft = 71;
    return SCREEN_PLAY;
  }
  // End: forge every round correctly, with one streak broken by a wrong guess
  // on round 3, so the end screen shows a real score, combo and best forge.
  for (let round = 0; round < 5; round += 1) {
    if (round === 2) {
      const wrong = 'Z'.repeat(forge.answer.length);
      typeWord(forge, wrong);
    }
    typeWord(forge, forge.answer);
    forge.tick(7);
  }
  forge.best = forge.score;
  return SCREEN_OVER;
}
