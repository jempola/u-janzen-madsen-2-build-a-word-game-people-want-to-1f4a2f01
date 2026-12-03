// Keyboard and mouse for Word Tower: click a tile or type a letter, Enter
// lays the floor, Backspace takes a letter back, Esc clears the word.
import { renderAll, shakeCurrent } from './render.js';

export function attachInput(tower, best) {
  const rerender = () => renderAll(tower, best);

  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || tile.disabled) return;
    tower.addLetter(tile.dataset.letter);
    rerender();
  });

  document.getElementById('btn-submit').addEventListener('click', () => {
    const result = tower.submit();
    if (!result.ok) shakeCurrent();
    rerender();
  });

  document.getElementById('btn-clear').addEventListener('click', () => {
    tower.clearWord();
    rerender();
  });

  document.getElementById('btn-shuffle').addEventListener('click', () => {
    tower.shuffle();
    rerender();
  });

  document.getElementById('btn-hint').addEventListener('click', () => {
    tower.hintWord();
    rerender();
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    tower.start();
    rerender();
  });

  document.getElementById('btn-again').addEventListener('click', () => {
    tower.reseed((Date.now() % 100000) | 0);
    tower.start();
    rerender();
  });

  document.addEventListener('keydown', (event) => {
    if (tower.status !== 'play') {
      if (event.key === 'Enter' && tower.status === 'title') {
        tower.start();
        rerender();
      }
      return;
    }
    if (event.key === 'Enter') {
      const result = tower.submit();
      if (!result.ok) shakeCurrent();
      rerender();
    } else if (event.key === 'Backspace') {
      tower.removeLetter();
      rerender();
    } else if (event.key === 'Escape') {
      tower.clearWord();
      rerender();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      tower.addLetter(event.key.toUpperCase());
      rerender();
    }
  });
}
