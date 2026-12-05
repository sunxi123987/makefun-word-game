// SPELLFALL: boot. Serves the canvas, scales it to the window, runs the
// clock at a fixed step, and stages a screenshot scene when the page opens
// with ?shot=title|play|late|over (the scene is what the screenshots are
// taken of).

import { BEST_KEY, FIELD } from './config.js';
import { Spellfall } from './spellfall.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = new Spellfall(20261205);

// Test hook only: lets an automated playthrough read the live game state
// and drive real clicks. It changes nothing the player sees or does.
window.__spellfall = game;

try {
  game.best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  game.best = 0;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  game.screen = stageShot(shot, game);
} else {
  game.screen = 'title';
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function announce() {
  if (game.screen === 'title') status.textContent = 'SPELLFALL. Catch the rain, spell the words. Press Enter to start.';
  else if (game.screen === 'play') status.textContent = `Level ${game.level}. Score ${game.score}. ${game.wordsBanked} words banked. ${game.selectedWord() || 'No word selected yet.'}`;
  else status.textContent = `Game over. Score ${game.score}. ${game.wordsBanked} words banked. Press R to play again.`;
}

function draw() {
  render(ctx, game);
  announce();
}

bindInput(canvas, game, draw);

window.addEventListener('resize', () => {
  fitCanvas();
  draw();
});

let last = performance.now();
function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  const wasPlaying = game.screen === 'play';
  game.tick(elapsed);
  if (wasPlaying && game.screen === 'over') {
    try {
      if (game.score > Number(localStorage.getItem(BEST_KEY) ?? 0)) {
        localStorage.setItem(BEST_KEY, String(game.score));
      }
    } catch {
      // Best score is a nicety; the game plays on without it.
    }
  }
  draw();
  requestAnimationFrame(frame);
}

fitCanvas();
draw();
requestAnimationFrame(frame);
