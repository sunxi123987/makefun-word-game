// SPELLFALL: keyboard and mouse. Clicking tiles spells the word, Enter
// banks it, Escape clears the path, R restarts from the end screen.
// Buttons are the same rectangles the renderer draws, so a click lands
// where the eye expects.

import { BOARD_X, BOARD_Y, COLS, FIELD, GAP, ROWS, TILE } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './spellfall.js';
import { AGAIN_RECT, CLEAR_RECT, START_RECT, SUBMIT_RECT } from './render.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function tileAtPoint(x, y) {
  const col = Math.floor((x - BOARD_X) / (TILE + GAP));
  const row = Math.floor((y - BOARD_Y) / (TILE + GAP));
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  const withinX = x - (BOARD_X + col * (TILE + GAP));
  const withinY = y - (BOARD_Y + row * (TILE + GAP));
  if (withinX > TILE || withinY > TILE) return null;
  return { row, col };
}

export function bindInput(canvas, game, onAction) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      game.start(Date.now() % 2147483647);
      onAction();
      return;
    }
    if (game.screen === SCREEN_OVER && (key === 'r' || key === 'R' || key === 'Enter')) {
      event.preventDefault();
      game.start(Date.now() % 2147483647);
      onAction();
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (key === 'Enter') {
      event.preventDefault();
      game.submitWord();
      onAction();
    } else if (key === 'Escape') {
      game.clearSelection();
      game.message = '';
      onAction();
    } else if (key === 'r' || key === 'R') {
      game.start(Date.now() % 2147483647);
      onAction();
    }
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    if (game.screen === SCREEN_TITLE && inside(START_RECT, x, y)) {
      game.start(Date.now() % 2147483647);
      onAction();
    } else if (game.screen === SCREEN_OVER && inside(AGAIN_RECT, x, y)) {
      game.start(Date.now() % 2147483647);
      onAction();
    } else if (game.screen === SCREEN_PLAY) {
      if (inside(SUBMIT_RECT, x, y)) {
        game.submitWord();
        onAction();
      } else if (inside(CLEAR_RECT, x, y)) {
        game.clearSelection();
        game.message = '';
        onAction();
      } else {
        const at = tileAtPoint(x, y);
        if (at !== null) {
          game.selectTile(at.row, at.col);
          onAction();
        }
      }
    }
  });
}
