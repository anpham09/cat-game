# 🐱 Cat Game — Help the Cats Go Home

A **simple** cooperative platformer. Three little cats have to get home.
It is an original game: all characters are drawn in code, all seven levels
are original, and there is no copied art, music, or level layout.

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
Every cat that is playing must stand in **its own numbered home door at the
same time**. Collect your own colour of fish on the way — more fish and a
faster time earn more stars (★ up to 3 per level). Touch water or spikes and
the whole level restarts. Cats hate water!

### Players (1, 2 or 3 — pick on the title screen or in the pause menu)
| Player | Cat | Fish | Controls |
|---|---|---|---|
| 1 | 🐱 **Milo** (orange) | orange fish | ← / → to run, ↑ to jump |
| 2 | 🐱 **Mimi** (white) | pink fish | A / D to run, W to jump |
| 3 | 🐱 **Momo** (grey) | purple fish | J / L to run, I to jump |

- **R** — restart the level · **P** or **Esc** — pause · **M** — mute sound
- Sounds are simple WebAudio beeps (jump / collect / death / win). No audio files.

### Mechanics — kept simple on purpose
- Run, jump, gravity, coyote time + jump buffer (jumps feel forgiving).
- **Water puddles and spikes hurt EVERYONE.** Jump over them.
- **Buttons** open **gates** — once pressed, a gate stays open.
- **Moving platforms** carry you (horizontal in the Park, vertical on Night Street).
- No co-op tricks are ever required: every level can be finished with 1, 2
  or 3 players, because each cat can reach its own home alone.

## Levels (7 — get harder as you go)
1. **Home Yard** — tutorial. Easy jumps, fish, homes, one puddle to jump over.
2. **Garden** — spikes to jump over, stepped platforms up to the fish.
3. **Kitchen** — water and spikes together, platforms on both sides.
4. **Rooftop** — a button opens the gate to Mimi and Momo's homes.
5. **Park** — a moving platform, spikes and water.
6. **Night Street** — ride the lift (vertical moving platform) up to the top fish.
7. **Dream Home** — the final test: button + gate, moving platform, water and spikes.

Stars: ★★★ needs at least 90% of your team's fish **and** beating the par
time. ★★ needs at least 70% of the fish. Otherwise ★.

## Files
- `index.html` — page, menus, HUD (loads `style.css` and `game.js`)
- `style.css` — all styling, no external fonts
- `game.js` — the whole game: physics, levels, drawing, sound, saves
- `README.md` — this file

## Level maps
Levels are ASCII tile maps inside `game.js` (`LEVELS`). Legend:

```
. empty        # solid
~ water puddle (kills everyone)   ^ spikes (kill everyone)
A/B/C homes for Milo/Mimi/Momo
r/b/g fish     P/Q/R spawns
o button       X gate (solid until a button opens it)
- horizontal platform track   | vertical platform track
```

Every map is 20 tiles wide × 15 tiles tall (tile = 40 px, canvas 800×600).
All seven maps were checked with an automated reachability pass
(`validate.js`, kept out of this repo): every spawn can reach its own home
and every fish is reachable.

## For developers
- `node --check game.js` — syntax check.
- Everything is plain HTML/CSS/JS with zero dependencies; there is nothing
  to build. Edit a level map in `game.js` and reload the page.
