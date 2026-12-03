# Word Tower

![Word Tower](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jempola/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)
![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jempola/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)

A word game people want to play — built for [make.fun](https://make.fun)'s
**Build a Word Game People Want to Play** bounty
([u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)).

## The game

Every word you spell becomes a floor of a tower. The twist: **each new word
must share a letter with the floor below it**, so words chain like a ladder —
the shared letters glow gold. A 7-letter word lays a golden floor (+100).
Three wobbles and the top floor crumbles. Reach 12 floors in 2:30 and the
tower wears its crown (+500).

- 10-letter rack, drawn fresh every round, always holding playable words
- 2,527-word dictionary of common English words (3–7 letters)
- Chain bonus for unbroken runs of good words
- Reshuffle (×3) and Hint (×2) per round
- Best tower kept between visits

## Play it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or open `game/index.html` straight from the folder — every file it loads
lives under `game/`.

Controls: click tiles or type letters · **Enter** lays the floor ·
**Backspace** takes a letter back · **Esc** clears the word.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: tower, rack, HUD, how-to-play and end screens |
| `game/style.css` | All of the look: dusk sky, brick floors, cream tiles |
| `game/src/config.js` | Every tuning number and colour |
| `game/src/random.js` | Seeded RNG, so screenshot scenes repeat |
| `game/src/words.js` | The 2,527-word dictionary, by length |
| `game/src/tower.js` | The rules: rack, chains, scoring, wobbles, crown |
| `game/src/render.js` | Draws the tower's state into the DOM |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/shots.js` | The screenshot scenes (`?shot=start\|play\|crown\|end`) |
| `game/src/main.js` | Boot: a real round, or one frozen scene |
| `main.ts` | The hand-in: copies `game/` + `screenshots/` and writes `dossier.json` |
| `vendor/makefun-game.ts` | The dossier house library, unchanged from the kit |
| `screenshots/` | Four real renders of the game in a browser |

## Screenshots

`1-start.jpg` is the cover: the how-to-play screen. `2-play.jpg` is a round
in progress, `3-crown.jpg` the crowned tower, `4-end.jpg` the end of a round.
Each was rendered from this code in headless Chrome
(`?shot=<scene>&seed=7`, crown with `seed=11`).

## License

MIT — see [LICENSE](LICENSE).
