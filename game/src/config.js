// WORD FORGE: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const ROUNDS_PER_GAME = 5;
export const GAME_SECONDS = 90;
export const MAX_GUESSES_SHOWN = 3;

export const SCORE = {
  base: 100,
  comboStep: 50,
  timeBonusPerSecond: 2,
};

export const PALETTE = {
  backdrop: '#161009',
  backdropTop: '#241708',
  panel: '#2a1e10',
  panelEdge: '#4a3418',
  ingot: '#3a2a16',
  ingotEdge: '#c98a2e',
  ember: '#ff6b35',
  flame: '#ff9f43',
  gold: '#f2c94c',
  text: '#f7ecd7',
  muted: '#b09a78',
  dim: '#7d6c52',
  correct: '#4ade80',
  correctEdge: '#22c55e',
  present: '#fbbf24',
  presentEdge: '#d97706',
  absent: '#57503f',
  absentEdge: '#3f382c',
  tile: '#241a0e',
  tileEdge: '#6b532f',
  danger: '#ef4444',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-forge.best';
