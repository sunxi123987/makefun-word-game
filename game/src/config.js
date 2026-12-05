// SPELLFALL: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const COLS = 7;
export const ROWS = 8;
export const MIN_WORD = 3;

/** One tile's size on the board, and the gap between tiles. */
export const TILE = 62;
export const GAP = 8;

/** Board origin (top-left of the first tile) in field coordinates. */
export const BOARD_X = 399;
export const BOARD_Y = 100;

/** The rain: first drop after this long, then one letter per interval. */
export const RAIN_START_MS = 2400;
export const RAIN_MIN_MS = 600;
export const RAIN_STEP_MS = 250;
/** One level per this many banked words. */
export const WORDS_PER_LEVEL = 5;
/** A rained letter is gold this often (seeded, so screenshots repeat). */
export const GOLD_CHANCE = 0.08;

/** A gold tile triples its letter's value. */
export const GOLD_MULTIPLIER = 3;
/** Combo multiplier caps here: the 5th word in a row scores x5. */
export const COMBO_CAP = 5;
/** How many banked words the side panel remembers. */
export const BANKED_SHOWN = 6;
/** How many letters the NEXT RAIN preview shows. */
export const NEXT_SHOWN = 3;

export const PALETTE = {
  backdrop: '#0e1a24',
  backdropTop: '#16303f',
  panel: '#16242e',
  panelEdge: '#2e4a5c',
  tile: '#1d2f3c',
  tileEdge: '#46697f',
  tileText: '#eaf6ff',
  gold: '#f2c94c',
  goldEdge: '#b8860b',
  goldText: '#3a2a00',
  selected: '#2f7d4f',
  selectedEdge: '#4ade80',
  selectedText: '#dcfce7',
  pathLine: '#4ade80',
  accent: '#38bdf8',
  ember: '#fb923c',
  text: '#eaf6ff',
  muted: '#9db8c6',
  dim: '#6b8794',
  correct: '#4ade80',
  danger: '#f87171',
  button: '#0284c7',
  buttonText: '#ffffff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'spellfall.best';
