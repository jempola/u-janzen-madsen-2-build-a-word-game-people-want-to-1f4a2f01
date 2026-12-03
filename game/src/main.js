// Word Tower's boot: a normal round, or one frozen screenshot scene behind
// ?shot=start|play|crown|end&seed=N. The board scales to the window; the
// timer only runs in a real round, never in a screenshot.
import { BEST_KEY } from './config.js';
import { WordTower } from './tower.js';
import { renderAll } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const shot = params.get('shot');

const board = document.getElementById('board');

function fitBoard() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800, 1);
  board.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitBoard);
fitBoard();

let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) ?? '0') || 0;
} catch {
  best = 0;
}

const tower = new WordTower(seed);

if (shot) {
  stageShot(shot, tower);
  renderAll(tower, best);
} else {
  attachInput(tower, best);
  renderAll(tower, best);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    const before = tower.status;
    tower.tick(dt);
    if (tower.status !== before) {
      if (tower.floors.length > best) {
        best = tower.floors.length;
        try {
          window.localStorage.setItem(BEST_KEY, String(best));
        } catch {
          // A browser that blocks storage still plays fine.
        }
      }
    }
    renderAll(tower, best);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
