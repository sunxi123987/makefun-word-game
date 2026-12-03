// WORD FORGE: everything the player sees, drawn on one canvas.
// Three screens — title, play, over — plus the letter tiles that carry the
// game's feedback: green in place, amber in the word but moved, grey absent.

import { FIELD, GAME_SECONDS, PALETTE } from './config.js';
import { MARK_ABSENT, MARK_CORRECT, MARK_PRESENT, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './forge.js';

export const SKIP_RECT = { x: 1080, y: 636, w: 150, h: 44 };
export const START_RECT = { x: 480, y: 556, w: 320, h: 64 };
export const AGAIN_RECT = { x: 480, y: 576, w: 320, h: 64 };

function roundRect(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, weight = 600, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function tileColors(mark) {
  if (mark === MARK_CORRECT) return { fill: '#14532d', edge: PALETTE.correctEdge, text: '#dcfce7' };
  if (mark === MARK_PRESENT) return { fill: '#713f12', edge: PALETTE.presentEdge, text: '#fef3c7' };
  return { fill: '#2e2820', edge: PALETTE.absentEdge, text: '#a8a29a' };
}

function drawTile(ctx, x, y, size, letter, mark) {
  const colors = mark === undefined
    ? { fill: PALETTE.tile, edge: PALETTE.tileEdge, text: PALETTE.text }
    : tileColors(mark);
  roundRect(ctx, x, y, size, size, 8);
  ctx.fillStyle = colors.fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = colors.edge;
  ctx.stroke();
  if (letter) text(ctx, letter, x + size / 2, y + size / 2 + 1, Math.floor(size * 0.52), colors.text, 700);
}

function drawTileRow(ctx, word, marks, centerX, y, size, gap) {
  const total = word.length * size + (word.length - 1) * gap;
  let x = centerX - total / 2;
  for (let index = 0; index < word.length; index += 1) {
    drawTile(ctx, x, y, size, word[index], marks === undefined ? undefined : marks[index]);
    x += size + gap;
  }
}

function drawBackdrop(ctx, forge) {
  const glow = ctx.createRadialGradient(640, 260, 60, 640, 260, 700);
  glow.addColorStop(0, PALETTE.backdropTop);
  glow.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (forge.flash > 0) {
    ctx.fillStyle = `rgba(255, 159, 67, ${(forge.flash * 0.18).toFixed(3)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}

function drawTopBar(ctx, forge) {
  text(ctx, 'WORD FORGE', 40, 34, 26, PALETTE.gold, 800, 'left');
  text(ctx, `ROUND ${Math.min(forge.round + 1, 5)} / 5`, 640, 26, 18, PALETTE.muted, 700);
  const barW = 300;
  const barX = 640 - barW / 2;
  roundRect(ctx, barX, 40, barW, 10, 5);
  ctx.fillStyle = '#33291a';
  ctx.fill();
  const fraction = Math.max(0, forge.timeLeft / GAME_SECONDS);
  roundRect(ctx, barX, 40, Math.max(10, barW * fraction), 10, 5);
  ctx.fillStyle = fraction > 0.25 ? PALETTE.gold : PALETTE.danger;
  ctx.fill();
  text(ctx, `${Math.ceil(forge.timeLeft)}s`, 640, 66, 14, PALETTE.muted, 600);
  text(ctx, `SCORE ${forge.score}`, 1240, 26, 22, PALETTE.text, 800, 'right');
  text(ctx, forge.combo > 1 ? `COMBO x${forge.combo}` : 'COMBO —', 1240, 52, 15, forge.combo > 1 ? PALETTE.ember : PALETTE.dim, 700, 'right');
}

function drawIngots(ctx, forge) {
  const { a, b } = forge.entry;
  const y = 128;
  const boxH = 84;
  const aW = Math.max(150, a.length * 34 + 48);
  const bW = Math.max(150, b.length * 34 + 48);
  const qW = 96;
  const total = aW + bW + qW + 46 * 3;
  let x = 640 - total / 2;
  const ingot = (label, w) => {
    roundRect(ctx, x, y, w, boxH, 12);
    ctx.fillStyle = PALETTE.ingot;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.ingotEdge;
    ctx.stroke();
    text(ctx, label, x + w / 2, y + boxH / 2, 40, PALETTE.gold, 800);
    x += w + 46;
  };
  ingot(a, aW);
  text(ctx, '+', x - 23, y + boxH / 2, 44, PALETTE.ember, 800);
  ingot(b, bW);
  text(ctx, '→', x - 23, y + boxH / 2, 40, PALETTE.ember, 800);
  roundRect(ctx, x, y, qW, boxH, 12);
  ctx.fillStyle = '#1d150a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = PALETTE.ember;
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, '?', x + qW / 2, y + boxH / 2, 44, PALETTE.ember, 800);
}

function drawPlay(ctx, forge) {
  drawTopBar(ctx, forge);
  drawIngots(ctx, forge);
  text(ctx, `“${forge.entry.clue}”`, 640, 268, 24, PALETTE.text, 500);
  text(ctx, 'What one word do these two roots forge?', 640, 300, 16, PALETTE.muted, 500);
  const answer = forge.answer;
  const size = answer.length > 9 ? 46 : 54;
  const gap = 8;
  drawTileRow(ctx, forge.input.padEnd(answer.length, ' '), undefined, 640, 348, size, gap);
  text(ctx, `${forge.input.length} / ${answer.length} letters — ENTER to forge`, 640, 348 + size + 26, 15, PALETTE.dim, 500);
  let y = 452;
  for (const guess of forge.guesses) {
    drawTileRow(ctx, guess.word, guess.marks, 640, y, 34, 6);
    y += 46;
  }
  const color = forge.messageKind === 'good' ? PALETTE.correct : forge.messageKind === 'bad' ? PALETTE.danger : PALETTE.muted;
  text(ctx, forge.message, 640, 606, 22, color, 700);
  roundRect(ctx, SKIP_RECT.x, SKIP_RECT.y, SKIP_RECT.w, SKIP_RECT.h, 10);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'SKIP  (S)', SKIP_RECT.x + SKIP_RECT.w / 2, SKIP_RECT.y + SKIP_RECT.h / 2, 16, PALETTE.muted, 700);
  text(ctx, 'Type letters · ENTER forge · BACKSPACE erase', 40, 660, 15, PALETTE.dim, 500, 'left');
}

function drawTitle(ctx, forge) {
  text(ctx, 'WORD FORGE', 640, 118, 84, PALETTE.gold, 900);
  text(ctx, 'MELT TWO ROOTS · FORGE ONE WORD', 640, 176, 22, PALETTE.ember, 700);
  roundRect(ctx, 290, 214, 700, 210, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', 640, 244, 18, PALETTE.gold, 800);
  text(ctx, '1 · Each round shows two word-roots and a clue.', 640, 282, 20, PALETTE.text, 500);
  text(ctx, '2 · Type the one word the two roots forge — FIRE + FLY → FIREFLY.', 640, 314, 20, PALETTE.text, 500);
  text(ctx, '3 · Every guess lights up: green in place, amber moved, grey absent.', 640, 346, 20, PALETTE.text, 500);
  text(ctx, 'Forge all 5 words in 90 seconds. Streaks build your combo — each', 640, 378, 20, PALETTE.text, 500);
  text(ctx, 'correct word in a row is worth more than the last.', 640, 402, 20, PALETTE.text, 500);
  drawTileRow(ctx, 'GRASSHOPER', [MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_CORRECT, MARK_PRESENT, MARK_PRESENT], 640, 452, 40, 6);
  text(ctx, 'A near miss: GRASSHOPER is one letter short of GRASSHOPPER.', 640, 512, 16, PALETTE.muted, 500);
  text(ctx, 'Green = right letter, right place · Amber = in the word, wrong place · Grey = not in it', 640, 536, 16, PALETTE.muted, 500);
  roundRect(ctx, START_RECT.x, START_RECT.y, START_RECT.w, START_RECT.h, 12);
  ctx.fillStyle = PALETTE.ember;
  ctx.fill();
  text(ctx, 'START FORGING', START_RECT.x + START_RECT.w / 2, START_RECT.y + START_RECT.h / 2, 24, '#241203', 800);
  text(ctx, 'Click the button or press ENTER', 640, 644, 15, PALETTE.dim, 500);
  if (forge.best > 0) text(ctx, `Best score: ${forge.best}`, 640, 672, 15, PALETTE.muted, 600);
}

function drawOver(ctx, forge) {
  text(ctx, 'THE FORGE COOLS', 640, 108, 56, PALETTE.gold, 900);
  text(ctx, forge.forged === 5 ? 'Every word forged — a master smith!' : forge.forged >= 3 ? 'A fine haul from the furnace.' : 'The furnace still has secrets. Try again!', 640, 158, 20, PALETTE.muted, 500);
  text(ctx, `${forge.score}`, 640, 252, 96, PALETTE.gold, 900);
  text(ctx, 'TOTAL SCORE', 640, 312, 16, PALETTE.muted, 700);
  const stats = [
    [`WORDS FORGED`, `${forge.forged} / 5`],
    ['BEST COMBO', forge.bestCombo > 0 ? `x${forge.bestCombo}` : '—'],
    ['BEST FORGE', forge.bestForge || '—'],
    ['TIME BONUS', forge.timeBonus > 0 ? `+${forge.timeBonus}` : '—'],
  ];
  const cellW = 220;
  const total = stats.length * cellW + (stats.length - 1) * 16;
  let x = 640 - total / 2;
  for (const [label, value] of stats) {
    roundRect(ctx, x, 352, cellW, 96, 12);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    text(ctx, label, x + cellW / 2, 380, 14, PALETTE.muted, 700);
    text(ctx, value, x + cellW / 2, 416, 26, PALETTE.text, 800);
    x += cellW + 16;
  }
  roundRect(ctx, AGAIN_RECT.x, AGAIN_RECT.y, AGAIN_RECT.w, AGAIN_RECT.h, 12);
  ctx.fillStyle = PALETTE.ember;
  ctx.fill();
  text(ctx, 'FORGE AGAIN', AGAIN_RECT.x + AGAIN_RECT.w / 2, AGAIN_RECT.y + AGAIN_RECT.h / 2, 24, '#241203', 800);
  text(ctx, 'Click the button or press R', 640, 664, 15, PALETTE.dim, 500);
  if (forge.best > 0) text(ctx, `Best score: ${forge.best}`, 640, 692, 15, PALETTE.muted, 600);
}

/** Draw the whole game for the current screen. */
export function render(ctx, forge) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawBackdrop(ctx, forge);
  if (forge.screen === SCREEN_TITLE) drawTitle(ctx, forge);
  else if (forge.screen === SCREEN_PLAY) drawPlay(ctx, forge);
  else if (forge.screen === SCREEN_OVER) drawOver(ctx, forge);
}
