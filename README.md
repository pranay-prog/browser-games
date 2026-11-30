# Browser Games

Two small original games that run in the browser. Nothing to install: open the HTML file in any modern browser.

- [Orbit Runner](#orbit-runner): `index.html`
- [Doubler](#doubler): `doubler.html`

## Orbit Runner

Your ship circles a planet on one of three orbits. Asteroids drift along the orbits toward you. Switch orbits to dodge them and fly through the gold orbs for bonus points. The ship speeds up the longer you survive.

| Action | Keyboard | Touch |
|---|---|---|
| Move to outer orbit | ↑ or W | Tap the top half |
| Move to inner orbit | ↓ or S | Tap the bottom half |
| Start / restart | Space or Enter | Tap **Play** |

- You get 10 points per second survived.
- Each orb is worth 25 points.
- Your best score is saved in the browser.

Files: `index.html` (layout and menu), `style.css` (styling), `game.js` (game logic and canvas drawing).

## Doubler

A sliding-tile number puzzle on a 4×4 board. Slide all tiles in one direction; equal tiles that touch merge into their sum. After each move a new 2 or 4 appears. Reach the 2048 tile to win, then keep going if you like.

| Action | Keyboard | Touch |
|---|---|---|
| Slide tiles | Arrow keys or W A S D | Swipe on the board |
| Undo last move | U | **Undo** button |
| New game | N | **New game** button |

- Your best score is saved in the browser.
- Works in light and dark mode.

Everything is in the single file `doubler.html`.
