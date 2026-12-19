# Mini Arcade

34 short, sharp browser games in one static site. No installs, no ads, no sign-up, no dependencies.

**Play now:** https://soumildeopuria123.github.io/mini-arcade/

## Highlights

- 34 working games across 6 categories
- Works offline (service worker cache) and installs as a web app
- Best scores saved on your device with localStorage
- Light and dark themes, keyboard and touch controls, reduced-motion support
- Zero dependencies: plain HTML, CSS and JavaScript, no build step

## Games

| Category | Games |
| --- | --- |
| Classic (6) | Tic Tac Toe, Rock Paper Scissors, Connect Four, Guess the Number, Nim, Dots and Boxes |
| Arcade (6) | Snake, Breakout, Flappy, Pong, Space Invaders, Tower Stack |
| Puzzle (6) | 2048, Minesweeper, Maze Escape, Lights Out, Sliding Puzzle, Mini Sudoku |
| Reflex (6) | Reaction Time, Whack-a-Mole, Speed Clicker, Odd One Out, Color Match, Aim Trainer |
| Words (5) | Wordle, Hangman, Typing Speed, Word Scramble, Alphabet Rush |
| Cards (5) | Memory Match, Higher or Lower, Blackjack, War, Snap |

## Run locally

```bash
python -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/index.html
```

## Project layout

- `index.html` — hub with search, category filters, recently played and a featured game spotlight
- `app.html` — game host page (loads `games/_shell.js` and `games/<id>.js`)
- `styles.css` — design system and per-game styles
- `theme.js`, `ui.js` — theme controller, sound engine and header controls
- `games/manifest.js` — catalog of all 34 games
- `games/*.js` — one file per game
- `sw.js`, `manifest.webmanifest`, `icon.svg` — offline cache and PWA files

## Notes

- Best scores use localStorage keys `arcade-best-<game-id>`.
- Press `/` on the hub to search, `R` on a game page to restart.
