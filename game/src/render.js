// SPELLFALL: everything the player sees, drawn on one canvas.
// Three screens — title, play, over — plus the letter tiles that carry the
// game: the raining tray, the glowing word path with its step numbers, and
// the gold tiles worth triple.

import {
  BANKED_SHOWN, BOARD_X, BOARD_Y, COLS, FIELD, GAP, MIN_WORD, NEXT_SHOWN,
  PALETTE, ROWS, TILE,
} from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './spellfall.js';

export const START_RECT = { x: 480, y: 540, w: 320, h: 64 };
export const AGAIN_RECT = { x: 480, y: 576, w: 320, h: 64 };
export const SUBMIT_RECT = { x: 920, y: 316, w: 324, h: 56 };
export const CLEAR_RECT = { x: 920, y: 384, w: 324, h: 44 };

/** The title screen's example tray: RAIN runs across the middle row. */
const EXAMPLE_GRID = [
  ['S', 'U', 'N', 'T'],
  ['R', 'A', 'I', 'N'],
  ['C', 'A', 'R', 'E'],
];
const EXAMPLE_PATH = [[1, 0], [1, 1], [1, 2], [1, 3]];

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

/** A small four-point star, the mark of a gold (triple-value) tile. */
function drawStar(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - radius, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.fill();
}

function tileCenter(row, col) {
  return {
    x: BOARD_X + col * (TILE + GAP) + TILE / 2,
    y: BOARD_Y + row * (TILE + GAP) + TILE / 2,
  };
}

function drawTile(ctx, x, y, size, letter, gold, selected, order) {
  roundRect(ctx, x, y, size, size, 9);
  if (selected) {
    ctx.fillStyle = PALETTE.selected;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.selectedEdge;
    ctx.stroke();
  } else if (gold) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.goldEdge;
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.tile;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.tileEdge;
    ctx.stroke();
  }
  if (letter) {
    const color = selected ? PALETTE.selectedText : gold ? PALETTE.goldText : PALETTE.tileText;
    text(ctx, letter, x + size / 2, y + size / 2 + 1, Math.floor(size * 0.52), color, 800);
  }
  if (gold && !selected) drawStar(ctx, x + size - 12, y + 12, 7, '#8a6d00');
  if (selected && order > 0) {
    text(ctx, String(order), x + size - 13, y + size - 13, 13, PALETTE.selectedText, 800);
  }
}

function drawBackdrop(ctx) {
  const glow = ctx.createRadialGradient(640, 240, 60, 640, 240, 760);
  glow.addColorStop(0, PALETTE.backdropTop);
  glow.addColorStop(1, PALETTE.backdrop);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawPanel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
}

function drawTopBar(ctx, game) {
  text(ctx, 'SPELLFALL', 40, 34, 28, PALETTE.gold, 800, 'left');
  text(ctx, `LEVEL ${game.level}`, 640, 24, 18, PALETTE.muted, 700);
  const barW = 240;
  const barX = 640 - barW / 2;
  roundRect(ctx, barX, 38, barW, 10, 5);
  ctx.fillStyle = '#1a2f3d';
  ctx.fill();
  const fraction = Math.max(0, Math.min(1, 1 - game.rainTimer / game.rainInterval()));
  roundRect(ctx, barX, 38, Math.max(10, barW * fraction), 10, 5);
  ctx.fillStyle = PALETTE.accent;
  ctx.fill();
  text(ctx, 'NEXT LETTER', 640, 64, 13, PALETTE.dim, 600);
  text(ctx, `SCORE ${game.score}`, 1240, 26, 22, PALETTE.text, 800, 'right');
  text(ctx, game.combo > 1 ? `COMBO x${Math.min(game.combo, 5)}` : 'COMBO —', 1240, 52, 15, game.combo > 1 ? PALETTE.ember : PALETTE.dim, 700, 'right');
}

function drawLeftPanel(ctx, game) {
  drawPanel(ctx, 36, 100, 324, 552);
  text(ctx, 'NEXT RAIN', 198, 128, 15, PALETTE.muted, 700);
  const size = 44;
  const total = NEXT_SHOWN * size + (NEXT_SHOWN - 1) * 10;
  let x = 198 - total / 2;
  for (const tile of game.nextQueue) {
    drawTile(ctx, x, 148, size, tile.letter, tile.gold, false, 0);
    x += size + 10;
  }
  text(ctx, 'HOW TO PLAY', 198, 236, 15, PALETTE.gold, 800);
  const rules = [
    '1 · Letters rain into the tray,',
    'one at a time, faster each level.',
    '2 · Click touching letters to spell',
    'a real word — 3 letters or more.',
    '3 · ENTER banks it: tiles clear,',
    'words in a row raise your combo.',
    '4 · Gold letters score triple.',
    'Tray full, game over.',
  ];
  let y = 268;
  for (const line of rules) {
    text(ctx, line, 198, y, 16, PALETTE.text, 500);
    y += 26;
  }
  text(ctx, `WORDS BANKED  ${game.wordsBanked}`, 198, 500, 16, PALETTE.muted, 600);
  text(ctx, `LONGEST WORD  ${game.longestWord || '—'}`, 198, 530, 16, PALETTE.muted, 600);
  text(ctx, `LETTERS CLEARED  ${game.lettersCleared}`, 198, 560, 16, PALETTE.muted, 600);
  text(ctx, `BEST  ${Math.max(game.best, game.score)}`, 198, 606, 16, PALETTE.gold, 700);
}

function drawRightPanel(ctx, game) {
  drawPanel(ctx, 920, 100, 324, 552);
  text(ctx, 'YOUR WORD', 1082, 128, 15, PALETTE.muted, 700);
  const word = game.selectedWord();
  text(ctx, word || '—', 1082, 168, word.length > 6 ? 30 : 38, PALETTE.text, 800);
  const points = game.selectedPoints();
  text(
    ctx,
    word.length === 0 ? 'Click letters on the tray' : word.length < MIN_WORD ? 'Keep going — 3 letters or more' : `WORTH ${points} PTS  (combo x${game.nextMultiplier()})`,
    1082, 208, 15, word.length >= MIN_WORD ? PALETTE.correct : PALETTE.dim, 600,
  );
  roundRect(ctx, SUBMIT_RECT.x, SUBMIT_RECT.y, SUBMIT_RECT.w, SUBMIT_RECT.h, 12);
  ctx.fillStyle = word.length >= MIN_WORD ? PALETTE.button : '#1d2f3c';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = word.length >= MIN_WORD ? PALETTE.button : PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'BANK WORD  (ENTER)', SUBMIT_RECT.x + SUBMIT_RECT.w / 2, SUBMIT_RECT.y + SUBMIT_RECT.h / 2, 20, word.length >= MIN_WORD ? PALETTE.buttonText : PALETTE.dim, 800);
  roundRect(ctx, CLEAR_RECT.x, CLEAR_RECT.y, CLEAR_RECT.w, CLEAR_RECT.h, 10);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'CLEAR  (ESC)', CLEAR_RECT.x + CLEAR_RECT.w / 2, CLEAR_RECT.y + CLEAR_RECT.h / 2, 15, PALETTE.muted, 700);
  text(ctx, 'BANKED', 1082, 472, 15, PALETTE.gold, 800);
  if (game.banked.length === 0) {
    text(ctx, 'No words yet — catch your first!', 1082, 506, 15, PALETTE.dim, 500);
  } else {
    let y = 500;
    for (const entry of game.banked) {
      text(ctx, entry.word, 952, y, 18, PALETTE.text, 700, 'left');
      text(ctx, `+${entry.points}`, 1212, y, 18, PALETTE.correct, 700, 'right');
      y += 26;
    }
  }
}

function drawBoard(ctx, game) {
  const shakeX = game.shake > 0 ? Math.sin(game.shake * 34) * 6 * game.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  // The word path, drawn under the tiles so the letters stay on top.
  if (game.selection.length > 1) {
    ctx.strokeStyle = PALETTE.pathLine;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    game.selection.forEach(({ row, col }, index) => {
      const at = tileCenter(row, col);
      if (index === 0) ctx.moveTo(at.x, at.y);
      else ctx.lineTo(at.x, at.y);
    });
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const tile = game.tileAt(row, col);
      const at = tileCenter(row, col);
      const order = game.selectionIndex(row, col) + 1;
      if (tile !== null) {
        drawTile(ctx, at.x - TILE / 2, at.y - TILE / 2, TILE, tile.letter, tile.gold, order > 0, order);
      } else {
        roundRect(ctx, at.x - TILE / 2, at.y - TILE / 2, TILE, TILE, 9);
        ctx.fillStyle = '#12202b';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#22384a';
        ctx.stroke();
      }
    }
  }
  if (game.falling !== null) {
    const at = tileCenter(game.falling.row, game.falling.col);
    drawTile(ctx, at.x - TILE / 2, game.falling.y, TILE, game.falling.letter, game.falling.gold, false, 0);
  }
  ctx.restore();
}

function drawPlay(ctx, game) {
  drawTopBar(ctx, game);
  drawLeftPanel(ctx, game);
  drawBoard(ctx, game);
  drawRightPanel(ctx, game);
  const color = game.messageKind === 'good' ? PALETTE.correct : game.messageKind === 'bad' ? PALETTE.danger : PALETTE.muted;
  text(ctx, game.message, 640, 682, 20, color, 700);
  text(ctx, 'Click letters · ENTER bank · ESC clear · R restart', 40, 692, 14, PALETTE.dim, 500, 'left');
}

function drawExampleBoard(ctx) {
  const size = 46;
  const gap = 8;
  const cols = 4;
  const rows = 3;
  const totalW = cols * size + (cols - 1) * gap;
  const totalH = rows * size + (rows - 1) * gap;
  const originX = 640 - totalW / 2;
  const originY = 348;
  ctx.strokeStyle = PALETTE.pathLine;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  EXAMPLE_PATH.forEach(([row, col], index) => {
    const x = originX + col * (size + gap) + size / 2;
    const y = originY + row * (size + gap) + size / 2;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const selected = EXAMPLE_PATH.some(([r, c]) => r === row && c === col);
      const order = selected ? EXAMPLE_PATH.findIndex(([r, c]) => r === row && c === col) + 1 : 0;
      drawTile(ctx, originX + col * (size + gap), originY + row * (size + gap), size, EXAMPLE_GRID[row][col], false, selected, order);
    }
  }
  return originY + totalH;
}

function drawTitle(ctx, game) {
  text(ctx, 'SPELLFALL', 640, 88, 80, PALETTE.gold, 900);
  text(ctx, 'CATCH THE RAIN · SPELL THE WORDS', 640, 142, 22, PALETTE.accent, 700);
  drawPanel(ctx, 290, 168, 700, 158);
  text(ctx, 'HOW TO PLAY', 640, 194, 18, PALETTE.gold, 800);
  text(ctx, '1 · Letters rain into the tray — one at a time, faster every level.', 640, 226, 19, PALETTE.text, 500);
  text(ctx, '2 · Click touching letters to spell a real word (3 letters or more).', 640, 254, 19, PALETTE.text, 500);
  text(ctx, '3 · ENTER banks it: the tiles clear, the tray breathes, your combo grows.', 640, 282, 19, PALETTE.text, 500);
  text(ctx, 'Gold letters score triple. If the tray fills up, the game is over.', 640, 310, 19, PALETTE.text, 500);
  const boardBottom = drawExampleBoard(ctx);
  text(ctx, 'R-A-I-N: four touching letters, one real word — banked for points.', 640, boardBottom + 26, 16, PALETTE.muted, 500);
  roundRect(ctx, START_RECT.x, START_RECT.y, START_RECT.w, START_RECT.h, 12);
  ctx.fillStyle = PALETTE.button;
  ctx.fill();
  text(ctx, 'START PLAYING', START_RECT.x + START_RECT.w / 2, START_RECT.y + START_RECT.h / 2, 24, PALETTE.buttonText, 800);
  text(ctx, 'Click the button or press ENTER', 640, 628, 15, PALETTE.dim, 500);
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, 640, 656, 15, PALETTE.muted, 600);
}

function drawOver(ctx, game) {
  text(ctx, 'THE TRAY OVERFLOWS', 640, 104, 54, PALETTE.gold, 900);
  text(ctx, game.overReason, 640, 152, 20, PALETTE.muted, 500);
  text(ctx, `${game.score}`, 640, 246, 96, PALETTE.gold, 900);
  text(ctx, 'TOTAL SCORE', 640, 306, 16, PALETTE.muted, 700);
  const stats = [
    ['WORDS BANKED', `${game.wordsBanked}`],
    ['LONGEST WORD', game.longestWord || '—'],
    ['BEST COMBO', game.bestCombo > 0 ? `x${Math.min(game.bestCombo, 5)}` : '—'],
    ['LEVEL REACHED', `${game.level}`],
    ['LETTERS CLEARED', `${game.lettersCleared}`],
  ];
  const cellW = 200;
  const total = stats.length * cellW + (stats.length - 1) * 14;
  let x = 640 - total / 2;
  for (const [label, value] of stats) {
    roundRect(ctx, x, 344, cellW, 92, 12);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    text(ctx, label, x + cellW / 2, 372, 13, PALETTE.muted, 700);
    text(ctx, value, x + cellW / 2, 406, 24, PALETTE.text, 800);
    x += cellW + 14;
  }
  if (game.banked.length > 0) {
    const words = game.banked.map((entry) => entry.word).join('  ·  ');
    text(ctx, words, 640, 482, 18, PALETTE.muted, 600);
  }
  roundRect(ctx, AGAIN_RECT.x, AGAIN_RECT.y, AGAIN_RECT.w, AGAIN_RECT.h, 12);
  ctx.fillStyle = PALETTE.button;
  ctx.fill();
  text(ctx, 'PLAY AGAIN', AGAIN_RECT.x + AGAIN_RECT.w / 2, AGAIN_RECT.y + AGAIN_RECT.h / 2, 24, PALETTE.buttonText, 800);
  text(ctx, 'Click the button or press R', 640, 664, 15, PALETTE.dim, 500);
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, 640, 692, 15, PALETTE.muted, 600);
}

/** Draw the whole game for the current screen. */
export function render(ctx, game) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawBackdrop(ctx);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  else if (game.screen === SCREEN_PLAY) drawPlay(ctx, game);
  else if (game.screen === SCREEN_OVER) drawOver(ctx, game);
}
