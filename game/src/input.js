// WORD FORGE: keyboard and mouse. Letters type, Enter forges, Backspace
// erases, S skips a round, R restarts from the end screen. Buttons are the
// same rectangles the renderer draws, so a click lands where the eye expects.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './forge.js';
import { AGAIN_RECT, SKIP_RECT, START_RECT } from './render.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function bindInput(canvas, forge, onAction) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (forge.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      forge.start();
      onAction();
      return;
    }
    if (forge.screen === SCREEN_OVER && (key === 'r' || key === 'R' || key === 'Enter')) {
      event.preventDefault();
      forge.start();
      onAction();
      return;
    }
    if (forge.screen !== SCREEN_PLAY) return;
    if (/^[a-zA-Z]$/.test(key)) {
      forge.typeLetter(key);
      onAction();
    } else if (key === 'Backspace') {
      event.preventDefault();
      forge.backspace();
      onAction();
    } else if (key === 'Enter') {
      event.preventDefault();
      forge.submitGuess();
      onAction();
    } else if (key === 's' || key === 'S') {
      forge.skipRound();
      onAction();
    }
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    if (forge.screen === SCREEN_TITLE && inside(START_RECT, x, y)) {
      forge.start();
      onAction();
    } else if (forge.screen === SCREEN_OVER && inside(AGAIN_RECT, x, y)) {
      forge.start();
      onAction();
    } else if (forge.screen === SCREEN_PLAY && inside(SKIP_RECT, x, y)) {
      forge.skipRound();
      onAction();
    }
  });
}
