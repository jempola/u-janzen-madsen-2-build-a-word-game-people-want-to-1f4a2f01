// The screenshot scenes behind ?shot=start|play|crown|end. Each one plays the
// real rules forward from a fresh tower for a fixed number of moves, steered
// by the same best-move choice a sharp player would make (longest chainable
// word first), so the frame is what a real round looks like and the same seed
// always gives the same frame.
import { CROWN_FLOORS } from './config.js';

const PLAY_FLOORS = 8;
const END_FLOORS = 6;

/** Lay the best word on the tower; false when no word links. */
function playBest(tower) {
  const word = tower.bestMove();
  if (!word) return false;
  tower.current = word;
  return tower.submit().ok;
}

/**
 * Set `tower` to the named scene (start, play, crown or end; any other name
 * is start) and return the frame's state for the renderer.
 */
export function stageShot(name, tower) {
  tower.reset();
  if (name !== 'play' && name !== 'crown' && name !== 'end') {
    return { status: 'title' };
  }
  tower.start();
  if (name === 'crown') {
    let guard = 0;
    while (tower.status === 'play' && guard < 40) {
      if (!playBest(tower)) break;
      guard += 1;
    }
    // The crown came with time to spare: the tagline reads the elapsed time.
    if (tower.status === 'crowned') tower.timeLeft = 63;
    return { status: tower.status };
  }
  const target = name === 'end' ? END_FLOORS : PLAY_FLOORS;
  let laid = 0;
  while (laid < target && tower.status === 'play') {
    if (!playBest(tower)) break;
    laid += 1;
  }
  if (name === 'end') {
    // A hurried player wobbles twice, then the clock runs out.
    tower.current = 'zzzz';
    tower.submit();
    tower.current = 'zzzz';
    tower.submit();
    tower.timeLeft = 0;
    tower.status = 'over';
    tower.message = { kind: 'info', text: 'Time! The tower stands as you built it.' };
    return { status: 'over' };
  }
  // Mid-round: the clock is half spent and the next word is half typed.
  tower.timeLeft = 87;
  const next = tower.bestMove();
  if (next) tower.current = next.slice(0, 3).toUpperCase();
  tower.message = {
    kind: 'good',
    text: `"${tower.floors[tower.floors.length - 1].word.toUpperCase()}" holds — the tower keeps growing.`,
  };
  return { status: 'play' };
}

export { CROWN_FLOORS };
