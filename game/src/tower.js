// Word Tower's rules, with no DOM in them: the same code runs the game in the
// browser and the playtests in Node. A round lasts ROUND_SECONDS. The player
// gets a rack of ten letters and spells words from it; every word becomes a
// floor of the tower. The twist: each new word must share a letter with the
// floor below it, so words chain like a ladder. A word that breaks a rule
// wobbles the tower; three wobbles and the top floor crumbles.
import {
  CROWN_FLOORS, GOLDEN_MIN, HEARTS, LETTER_WEIGHTS, MAX_WORD, MIN_PLAYABLE_WORDS,
  MIN_WORD, RACK_SIZE, ROUND_SECONDS, SCORE, SHUFFLES, HINTS, VOWELS,
} from './config.js';
import { createRandom, pickWeighted } from './random.js';
import { WORDS, WORD_SET } from './words.js';

/** How many of each letter a word needs. */
export function letterCounts(word) {
  const counts = {};
  for (const letter of word) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
}

/** True when the rack holds every letter of `word`, each as often as needed.
 * The rack holds capitals and the dictionary lower case; compare lower case. */
export function rackCanSpell(rack, word) {
  const have = letterCounts(rack.join('').toLowerCase());
  const need = letterCounts(word.toLowerCase());
  for (const letter of Object.keys(need)) {
    if ((have[letter] ?? 0) < need[letter]) return false;
  }
  return true;
}

/** Every dictionary word the rack can spell, longest first. */
export function playableWords(rack) {
  const found = [];
  for (const word of WORDS) {
    if (rackCanSpell(rack, word)) found.push(word);
  }
  found.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  return found;
}

/** The letters a word shares with the floor below it (the word's link). */
export function linkLetters(word, below) {
  if (!below) return [];
  const shared = [];
  for (const letter of new Set(word)) {
    if (below.includes(letter)) shared.push(letter);
  }
  return shared.sort();
}

export class WordTower {
  constructor(seed = 1) {
    this.seed = seed;
    this.random = createRandom(seed);
    this.reset();
  }

  /** Start over with a fresh seed (the Play Again button's path). */
  reseed(seed) {
    this.seed = seed;
    this.random = createRandom(seed);
    this.reset();
  }

  reset() {
    this.status = 'title'; // title | play | over | crowned
    this.score = 0;
    this.chain = 0;
    this.hearts = HEARTS;
    this.timeLeft = ROUND_SECONDS;
    this.floors = []; // { word, link, golden, points }
    this.used = new Set();
    this.current = '';
    this.shufflesLeft = SHUFFLES;
    this.hintsLeft = HINTS;
    this.hint = null;
    this.message = { kind: 'info', text: 'Spell a word from the rack to lay the first floor.' };
    this.stats = { words: 0, invalid: 0, longest: '', bestWord: '', bestPoints: 0 };
    this.rack = this.dealRack();
  }

  /** A fresh rack: three vowels and seven weighted letters, redrawn until it
   * holds enough playable words that the round can start. */
  dealRack() {
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const rack = [];
      for (let i = 0; i < 3; i += 1) rack.push(VOWELS[Math.floor(this.random() * VOWELS.length)]);
      while (rack.length < RACK_SIZE) rack.push(pickWeighted(this.random, LETTER_WEIGHTS));
      // Shuffle the rack so the vowels are not always first.
      for (let i = rack.length - 1; i > 0; i -= 1) {
        const j = Math.floor(this.random() * (i + 1));
        [rack[i], rack[j]] = [rack[j], rack[i]];
      }
      if (playableWords(rack).length >= MIN_PLAYABLE_WORDS) return rack;
    }
    return ['A', 'E', 'T', 'O', 'R', 'S', 'L', 'N', 'I', 'D'];
  }

  /** The word on top of the tower, or null while the ground is bare. */
  topWord() {
    return this.floors.length === 0 ? null : this.floors[this.floors.length - 1].word;
  }

  /** Which rack letters the current word has already used up. */
  usedCounts() {
    return letterCounts(this.current);
  }

  /** A letter tile is spent when the current word uses it as often as the
   * rack holds it. */
  isTileSpent(index) {
    const letter = this.rack[index];
    const used = this.usedCounts()[letter] ?? 0;
    const held = this.rack.filter((l) => l === letter).length;
    return used >= held;
  }

  addLetter(letter) {
    if (this.status !== 'play') return false;
    if (this.current.length >= MAX_WORD) return false;
    if (!rackCanSpell(this.rack, this.current + letter)) return false;
    this.current += letter;
    this.message = { kind: 'info', text: '' };
    return true;
  }

  removeLetter() {
    if (this.current.length === 0) return false;
    this.current = this.current.slice(0, -1);
    return true;
  }

  clearWord() {
    this.current = '';
  }

  /** Points for a word of this length on this chain step. */
  pointsFor(word) {
    const base = word.length * word.length * SCORE.perLengthSquared;
    const chainBonus = this.chain * SCORE.perChain;
    const golden = word.length >= GOLDEN_MIN ? SCORE.golden : 0;
    return base + chainBonus + golden;
  }

  /** Why a word cannot be laid, or null when it can. */
  refusal(word) {
    if (word.length < MIN_WORD) return `Too short — words need at least ${MIN_WORD} letters.`;
    if (!rackCanSpell(this.rack, word)) return 'Those letters are not all on the rack.';
    if (!WORD_SET.has(word.toLowerCase())) return `"${word.toUpperCase()}" is not in the tower's dictionary.`;
    if (this.used.has(word)) return `"${word.toUpperCase()}" already holds up a floor.`;
    const below = this.topWord();
    if (below && linkLetters(word, below).length === 0) {
      return `No link — share a letter with "${below.toUpperCase()}" below.`;
    }
    return null;
  }

  /** Lay the current word as a floor, or wobble the tower when it breaks a rule. */
  submit() {
    if (this.status !== 'play') return { ok: false, reason: 'not playing' };
    const word = this.current.toLowerCase();
    const why = this.refusal(word);
    if (why) {
      this.current = '';
      this.chain = 0;
      this.hearts -= 1;
      this.stats.invalid += 1;
      if (this.hearts <= 0) {
        const lost = this.floors.pop();
        if (lost) this.score = Math.max(0, this.score - lost.points);
        this.hearts = 2;
        this.message = { kind: 'bad', text: `The tower wobbled too much — the "${lost ? lost.word.toUpperCase() : ''}" floor crumbled!` };
        return { ok: false, reason: 'crumbled', message: this.message.text };
      }
      this.message = { kind: 'bad', text: `${why} The tower wobbles — ${this.hearts} ${this.hearts === 1 ? 'heart' : 'hearts'} left.` };
      return { ok: false, reason: 'wobble', message: this.message.text };
    }
    const points = this.pointsFor(word);
    const below = this.topWord();
    const link = linkLetters(word, below);
    const golden = word.length >= GOLDEN_MIN;
    this.floors.push({ word, link, golden, points });
    this.used.add(word);
    this.score += points;
    this.chain += 1;
    this.stats.words += 1;
    if (word.length > this.stats.longest.length) this.stats.longest = word;
    if (points > this.stats.bestPoints) { this.stats.bestPoints = points; this.stats.bestWord = word; }
    this.current = '';
    this.hint = null;
    if (this.floors.length >= CROWN_FLOORS) {
      this.score += SCORE.crown;
      this.status = 'crowned';
      this.message = { kind: 'good', text: `CROWNED! ${CROWN_FLOORS} floors — the tower wears its golden crown. +${SCORE.crown} points.` };
      return { ok: true, crowned: true, points, message: this.message.text };
    }
    const linkText = link.length > 0 ? ` Linked by ${link.map((l) => l.toUpperCase()).join(', ')}.` : '';
    this.message = {
      kind: 'good',
      text: golden
        ? `Golden floor! "${word.toUpperCase()}" is ${word.length} letters — +${points} points.${linkText}`
        : `"${word.toUpperCase()}" holds — +${points} points.${linkText}`,
    };
    return { ok: true, points, message: this.message.text };
  }

  /** Reshuffle the rack into new letters (limited per round). */
  shuffle() {
    if (this.status !== 'play' || this.shufflesLeft <= 0) return false;
    this.shufflesLeft -= 1;
    this.current = '';
    this.rack = this.dealRack();
    this.message = { kind: 'info', text: `Fresh letters! ${this.shufflesLeft} reshuffle${this.shufflesLeft === 1 ? '' : 's'} left.` };
    return true;
  }

  /** Reveal one word the rack can spell that links to the floor below. */
  hintWord() {
    if (this.status !== 'play' || this.hintsLeft <= 0) return null;
    const below = this.topWord();
    const options = playableWords(this.rack).filter((w) => {
      if (this.used.has(w)) return false;
      return !below || linkLetters(w, below).length > 0;
    });
    if (options.length === 0) return null;
    this.hintsLeft -= 1;
    this.hint = options[0];
    this.message = { kind: 'info', text: `Hint: "${options[0].toUpperCase()}" fits${below ? ` — it links by ${linkLetters(options[0], below).map((l) => l.toUpperCase()).join(', ')}` : ''}.` };
    return options[0];
  }

  /** Advance the clock; the round ends when it runs out. */
  tick(seconds) {
    if (this.status !== 'play') return;
    this.timeLeft = Math.max(0, this.timeLeft - seconds);
    if (this.timeLeft <= 0) {
      this.status = 'over';
      this.message = { kind: 'info', text: 'Time! The tower stands as you built it.' };
    }
  }

  start() {
    if (this.status === 'title') {
      this.status = 'play';
      this.message = { kind: 'info', text: 'Spell a word from the rack to lay the first floor.' };
    }
  }

  /** The best word a player could lay right now (the autopilot's choice). */
  bestMove() {
    const below = this.topWord();
    const options = playableWords(this.rack).filter((w) => {
      if (this.used.has(w)) return false;
      return !below || linkLetters(w, below).length > 0;
    });
    return options.length === 0 ? null : options[0];
  }
}
