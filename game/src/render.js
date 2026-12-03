// Draws a WordTower state into the page's DOM. Pure view code: it never
// changes the rules, it only shows them.
import { CROWN_FLOORS, HEARTS, PALETTE } from './config.js';
import { linkLetters } from './tower.js';

const $ = (id) => document.getElementById(id);

function formatTime(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

export function renderAll(tower, best) {
  renderHud(tower, best);
  renderTower(tower);
  renderCurrent(tower);
  renderRack(tower);
  renderFound(tower);
  renderMessage(tower);
  renderOverlays(tower, best);
}

export function renderHud(tower, best) {
  $('hud-time').textContent = formatTime(tower.timeLeft);
  $('hud-time').classList.toggle('low', tower.status === 'play' && tower.timeLeft <= 30);
  $('hud-score').textContent = String(tower.score);
  $('hud-floors').textContent = `${tower.floors.length} / ${CROWN_FLOORS}`;
  $('hud-hearts').textContent = '♥'.repeat(tower.hearts) + '♡'.repeat(Math.max(0, HEARTS - tower.hearts));
  $('hud-best').textContent = String(best);
}

export function renderTower(tower) {
  const el = $('tower');
  el.innerHTML = '';
  for (const floor of tower.floors) {
    const div = document.createElement('div');
    div.className = 'floor' + (floor.golden ? ' golden' : '');
    div.style.background = floor.golden
      ? ''
      : PALETTE.brick[tower.floors.indexOf(floor) % PALETTE.brick.length];
    const below = tower.floors[tower.floors.indexOf(floor) - 1];
    const links = below ? linkLetters(floor.word, below.word) : [];
    for (const letter of floor.word.toUpperCase()) {
      const span = document.createElement('span');
      span.textContent = letter;
      if (links.includes(letter.toLowerCase())) span.className = 'link';
      div.appendChild(span);
    }
    const points = document.createElement('span');
    points.className = 'floor-points';
    points.textContent = `+${floor.points}`;
    div.appendChild(points);
    el.appendChild(div);
  }
  $('crown').hidden = tower.status !== 'crowned';
}

export function renderCurrent(tower) {
  const el = $('current-word');
  el.innerHTML = '';
  if (tower.current.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'empty';
    empty.textContent = tower.status === 'play' ? 'CLICK TILES OR TYPE A WORD' : '—';
    el.appendChild(empty);
    $('link-hint').textContent = '';
    return;
  }
  const below = tower.topWord();
  const links = below ? linkLetters(tower.current.toLowerCase(), below) : [];
  for (const letter of tower.current) {
    const slot = document.createElement('span');
    slot.className = 'slot' + (links.includes(letter.toLowerCase()) ? ' link' : '');
    slot.textContent = letter;
    el.appendChild(slot);
  }
  if (below && links.length > 0) {
    $('link-hint').textContent = `Links to "${below.toUpperCase()}" by ${links.map((l) => l.toUpperCase()).join(', ')} — nice chain!`;
  } else if (below) {
    $('link-hint').textContent = `Needs a letter from "${below.toUpperCase()}" to link.`;
  } else {
    $('link-hint').textContent = 'First floor — any word from the rack will do.';
  }
}

export function renderRack(tower) {
  const el = $('rack');
  el.innerHTML = '';
  tower.rack.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (tower.isTileSpent(index) ? ' spent' : '');
    tile.textContent = letter;
    tile.dataset.index = String(index);
    tile.dataset.letter = letter;
    tile.disabled = tower.status !== 'play' || tower.isTileSpent(index);
    el.appendChild(tile);
  });
  $('btn-submit').disabled = tower.status !== 'play' || tower.current.length === 0;
  $('btn-clear').disabled = tower.status !== 'play' || tower.current.length === 0;
  $('btn-shuffle').disabled = tower.status !== 'play' || tower.shufflesLeft <= 0;
  $('btn-shuffle').textContent = `RESHUFFLE ×${tower.shufflesLeft}`;
  $('btn-hint').disabled = tower.status !== 'play' || tower.hintsLeft <= 0;
  $('btn-hint').textContent = `HINT ×${tower.hintsLeft}`;
}

export function renderFound(tower) {
  const el = $('found-list');
  el.innerHTML = '';
  for (const floor of [...tower.floors].reverse()) {
    const li = document.createElement('li');
    li.innerHTML = '';
    const word = document.createElement('b');
    word.textContent = floor.word.toUpperCase();
    li.appendChild(word);
    const star = document.createElement('span');
    star.className = 'gold-star';
    star.textContent = floor.golden ? ' ★' : '';
    li.appendChild(star);
    const points = document.createElement('span');
    points.className = 'pts';
    points.textContent = ` +${floor.points}`;
    li.appendChild(points);
    el.appendChild(li);
  }
}

export function renderMessage(tower) {
  const el = $('message');
  el.textContent = tower.message.text;
  el.className = tower.message.kind;
  el.id = 'message';
  $('status').textContent = tower.message.text;
}

export function renderOverlays(tower, best) {
  const title = $('title-overlay');
  const end = $('end-overlay');
  title.hidden = tower.status !== 'title';
  $('best-line').textContent = `Best tower yet: ${best} floors`;
  if (tower.status === 'over' || tower.status === 'crowned') {
    end.hidden = false;
    $('end-title').textContent = tower.status === 'crowned' ? 'CROWNED!' : "TIME'S UP!";
    $('end-tagline').textContent = tower.status === 'crowned'
      ? `Twelve floors in ${formatTime(150 - tower.timeLeft)} — a tower fit for a crown.`
      : 'The tower stands as you built it.';
    const stats = $('end-stats');
    stats.innerHTML = '';
    const rows = [
      ['Score', String(tower.score)],
      ['Floors', `${tower.floors.length} / ${CROWN_FLOORS}`],
      ['Words found', String(tower.stats.words)],
      ['Longest word', tower.stats.longest ? tower.stats.longest.toUpperCase() : '—'],
      ['Best word', tower.stats.bestWord ? `${tower.stats.bestWord.toUpperCase()} (+${tower.stats.bestPoints})` : '—'],
      ['Wobbles', String(tower.stats.invalid)],
    ];
    for (const [label, value] of rows) {
      const div = document.createElement('div');
      div.className = 'stat';
      div.textContent = label;
      const valueEl = document.createElement('b');
      valueEl.textContent = value;
      div.appendChild(valueEl);
      stats.appendChild(div);
    }
  } else {
    end.hidden = true;
  }
}

/** Flash the current-word box when a word wobbles. */
export function shakeCurrent() {
  const el = $('current-word');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
