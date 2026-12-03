// Every tuning number and colour in one place. The board is a fixed 1280x800
// logical area; the page scales it to the window, so no rule below depends on
// the screen size.
export const BOARD = { width: 1280, height: 800 };

/** Seconds of play in one round. */
export const ROUND_SECONDS = 150;

/** Letters on the rack. */
export const RACK_SIZE = 10;

/** Shortest and longest word the dictionary holds. */
export const MIN_WORD = 3;
export const MAX_WORD = 7;

/** How many wobbles the tower survives before its top floor crumbles. */
export const HEARTS = 3;

/** Floors that crown the tower and end the round in triumph. */
export const CROWN_FLOORS = 12;

/** A word this long or longer lays a golden floor. */
export const GOLDEN_MIN = 7;

/** Reshuffles and hints per round. */
export const SHUFFLES = 3;
export const HINTS = 2;

/** Points: a word scores its length squared times ten, plus five per step of
 * the current chain; a golden floor adds a hundred, crowning adds five hundred. */
export const SCORE = { perLengthSquared: 10, perChain: 5, golden: 100, crown: 500 };

/** A new rack must hold at least this many playable words, or it is redrawn. */
export const MIN_PLAYABLE_WORDS = 6;

/** How often a letter appears in a fresh rack, by rough English frequency. */
export const LETTER_WEIGHTS = {
  E: 12, A: 9, I: 9, O: 8, N: 6, R: 6, T: 6, L: 4, S: 4, U: 4, D: 4, G: 3,
  B: 2, C: 2, M: 2, P: 2, F: 2, H: 2, V: 2, W: 2, Y: 2, K: 1, J: 1, X: 1, Q: 1, Z: 1,
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Letters that are hard to link with, shown as a hint in the how-to panel. */
export const RARE_LETTERS = ['J', 'Q', 'X', 'Z'];

export const PALETTE = {
  skyTop: '#2b3a67',
  skyBottom: '#141a33',
  ground: '#0e1226',
  cream: '#f7f3e8',
  ink: '#232946',
  muted: '#9aa3c0',
  gold: '#f2c94c',
  goldDeep: '#d9a441',
  brick: ['#e0655a', '#e8833a', '#e8a13a', '#7fb069', '#4fa8a0', '#5b8dd9', '#9b7ede'],
  tile: '#fdf6e3',
  tileUsed: '#3a4266',
  tileEdge: '#d9a441',
  good: '#7ee787',
  bad: '#ff7b72',
  panel: '#1e2547',
  panelEdge: '#39418a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Where the best tower is kept between visits (this browser only). */
export const BEST_KEY = 'word-tower.best';
