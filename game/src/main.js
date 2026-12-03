// WORD FORGE: boot. Serves the canvas, scales it to the window, runs the
// clock at a fixed step, and stages a screenshot scene when the page opens
// with ?shot=start|play|end (the scene is what the screenshots are taken of).

import { BEST_KEY, FIELD } from './config.js';
import { Forge } from './forge.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const forge = new Forge();

try {
  forge.best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  forge.best = 0;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  forge.screen = stageShot(shot, forge);
} else {
  forge.screen = 'title';
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function announce() {
  if (forge.screen === 'title') status.textContent = 'WORD FORGE. Melt two roots, forge one word. Press Enter to start.';
  else if (forge.screen === 'play') status.textContent = `Round ${forge.round + 1} of 5. ${forge.entry.a} plus ${forge.entry.b}. ${forge.entry.clue}. Score ${forge.score}.`;
  else status.textContent = `Game over. Score ${forge.score}. ${forge.forged} of 5 words forged. Press R to play again.`;
}

function draw() {
  render(ctx, forge);
  announce();
}

bindInput(canvas, forge, draw);

window.addEventListener('resize', () => {
  fitCanvas();
  draw();
});

let last = performance.now();
function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  const wasPlaying = forge.screen === 'play';
  forge.tick(elapsed);
  if (wasPlaying && forge.screen === 'over') {
    try {
      if (forge.score > Number(localStorage.getItem(BEST_KEY) ?? 0)) {
        localStorage.setItem(BEST_KEY, String(forge.score));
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
