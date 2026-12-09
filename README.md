# 🐱 Cat Game — Co-op Brain Game

A **Pico Park-style** cooperative brain game (inspired by the cat game in
[GOING SEVENTEEN] EP.144 "Let's Go Home #1"). Three little cats travel
right through each level, think together, and all have to reach the exit
door at the same time. It is an original game: all characters are drawn in
code, all seven levels are original, and there is no copied art, music, or
level layout.

Play it right in your browser — no install, no account, no internet needed
after the page loads. Progress (unlocked levels, stars, best times) is saved
in your browser with `localStorage` only. There is no Firebase and no server.

## How to play

### Run it
- **Easiest:** open `index.html` in any modern browser (double-click it).
- **GitHub Pages:** this repo has Pages turned on — open the site URL.
  The page uses only relative paths (`style.css`, `game.js`), so it works at
  any Pages URL.

### Goal
Travel right through the level and get **every** cat that is playing into
the **one exit door** at the far right, at the same time. Some exits are
locked — find the key first. Collect fish on the way — more fish and a
faster time earn more stars (★ up to 3 per level). Touch water or spikes
and the whole level restarts. Fall into a pit and the whole level restarts.
Cats hate water!

### Players (1, 2 or 3 — pick on the title screen or in the pause menu)
| Player | Cat | Controls |
|---|---|---|
| 1 | 🐱 **Milo** (orange) | ← / → to run, ↑ to jump |
| 2 | 🐱 **Mimi** (pink) | A / D to run, W to jump |
| 3 | 🐱 **Momo** (blue) | J / L to run, I to jump |

- **R** — restart the level · **P** or **Esc** — pause · **M** — mute sound
- Sounds are simple WebAudio beeps (jump / collect / death / win). No audio files.

### Mechanics — the brain parts, like the game in the video
- **The view scrolls right** as the cats travel through each long level.
  Start on the left, exit door on the far right.
- **Stacking / stairs:** jump on a friend's head and stand there. Two cats
  stacked can reach a ledge one cat never could — make stairs together.
- **Springs:** step on a spring and it launches the cat high up.
- **Buttons** open **gates** — once pressed, a gate stays open.
- **Key + locked exit:** some levels hide a key up high. Any cat can pick
  it up; the exit stays locked until someone does.
- **Rubber-band rope:** with **3 players** the cats are linked by a green
  elastic rope, like the rope level in the video. If one cat runs or jumps
  away, the band stretches and pulls the others toward it — so move one at
  a time, line up, and jump together.
- **Moving platforms** carry you across water (2-4 Home).
- No level needs a trick only a full team can do: every level can be
  finished with 1, 2 or 3 players. (The wall in 1-3 Stairs can be climbed
  by stacking — or by the spring next to it.)

## Levels (7 — numbered like the video: World-Level)
1. **1-1 First Steps** — tutorial. Easy jumps, fish, one spike patch, exit right.
2. **1-2 Springs** — springs launch cats up to high ledges; a button opens the gate.
3. **1-3 Stairs** — a 4-high wall. Stack two cats to climb it, or bounce on the spring.
   One cat over the wall presses the button that opens the gate for the rest.
4. **2-1 Street** — find the key up on the high ledge (spring), then unlock the exit.
5. **2-2 Maze** — a low corridor with a button inside that opens the gate.
6. **2-3 Rubber Band** — a pit with a little island. Cross one at a time,
   in order — in 3-player mode the rope pulls everyone together.
7. **2-4 Home** — the final test: spring + key, stacking wall + button gate,
   and a moving platform across the water to the exit.

Stars: ★★★ needs at least 90% of the fish **and** beating the par time.
★★ needs at least 70% of the fish. Otherwise ★.

## Files
- `index.html` — page, menus, HUD (loads `style.css` and `game.js`)
- `style.css` — all styling, no external fonts
- `game.js` — the whole game: physics, levels, drawing, sound, saves
- `README.md` — this file

## Level maps
Levels are ASCII tile maps inside `game.js` (`LEVELS`). Legend:

```
. empty        # solid green block
~ water puddle (kills everyone)   ^ spikes (kill everyone)
E exit door (one door for all cats; locked until the key is taken)
k key          f fish (shared: any cat can collect it)
S spring       P/Q/R spawns
o button       X gate (solid until a button opens it)
- horizontal platform track   | vertical platform track
```

Every map is 15 tiles tall and 40 tiles wide (48 for 2-4 Home); the camera
scrolls right as the cats travel (tile = 40 px, canvas 800×600).
All seven maps were checked with an automated reachability pass
(`validate.js`, kept out of this repo): every spawn can reach the exit,
every fish and key is reachable, and every button can be pressed — including
via stacking (2-cat tower) and spring launches.

## For developers
- `node --check game.js` — syntax check.
- Everything is plain HTML/CSS/JS with zero dependencies; there is nothing
  to build. Edit a level map in `game.js` and reload the page.
