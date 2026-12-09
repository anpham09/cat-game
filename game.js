'use strict';
/* =====================================================================
   CAT GAME — a simple cooperative platformer: help the cats go home
   Original art (everything is drawn in code), original levels.
   No external files, no network, no Firebase. Progress is saved
   in localStorage only (unlocked levels, stars, best times).
   ===================================================================== */

// ---------- Board ----------
const TILE = 40, COLS = 20, ROWS = 15, W = 800, H = 600;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// ---------- Tile legend (each level map is 15 rows of 20 characters) ----------
//  '.' empty        '#' solid ground / wall
//  '~' water puddle (kills EVERYONE — cats hate water!)
//  '^' spikes       (kill EVERYONE)
//  'A' Milo home    'B' Mimi home    'C' Momo home
//  'r' orange fish  'b' pink fish    'g' purple fish (one colour per cat)
//  'P' Milo spawn   'Q' Mimi spawn   'R' Momo spawn
//  'o' floor button (opens gates, latches open)  'X' gate (solid until a button opens it)
//  '-' horizontal moving-platform track   '|' vertical moving-platform track

const LEVELS = [
  {
    name: 'Level 1 — Home Yard', par: 60, ice: false, timedGate: false,
    bg: ['#fff3d6', '#ffcf8f'], ground: '#a5713d', plat: '#7d4f24', accent: '#ff9d4d',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "..........g.........",
      ".........###........",
      "......b.............",
      ".....###............",
      "..r.................",
      "..###...............",
      "P..Q..R......A..B..C",
      "########~~##########",
      "####################",
    ],
  },
  {
    name: 'Level 2 — Garden', par: 75, ice: false, timedGate: false,
    bg: ['#d8f3c0', '#7ec850'], ground: '#6b8f3e', plat: '#4a6b2a', accent: '#ff8c42',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      ".........g..........",
      "........###.........",
      "......###...........",
      "....b...............",
      "...###..............",
      ".............r......",
      "..###.......###.....",
      "P..Q..R......A..B..C",
      "####^^########^^####",
      "####################",
    ],
  },
  {
    name: 'Level 3 — Kitchen', par: 90, ice: false, timedGate: false,
    bg: ['#ffe9f0', '#ffb3c8'], ground: '#b06a7a', plat: '#8a4a5a', accent: '#ff6fa5',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....g...............",
      "...###..............",
      ".....###............",
      ".............b......",
      "...###......###.....",
      ".......r............",
      "..###.......###.....",
      "P..Q..R......A..B..C",
      "#########~~######^^#",
      "####################",
    ],
  },
  {
    name: 'Level 4 — Rooftop', par: 90, ice: false, timedGate: false,
    bg: ['#ffe9b8', '#ff9d4d'], ground: '#8a5a2b', plat: '#5f3d1c', accent: '#ffd76a',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      ".........g..........",
      "........###.........",
      ".......###..........",
      "......o.............",
      ".....###............",
      "....b........r..X...",
      "..###.......###X....",
      "P..Q..R......A.XB..C",
      "####################",
      "####################",
    ],
  },
  {
    name: 'Level 5 — Park', par: 105, ice: false, timedGate: false,
    bg: ['#cfe8ff', '#7fb2e0'], ground: '#5a7d4a', plat: '#3e5c33', accent: '#7ee081',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "......g.............",
      ".....###............",
      "....###.............",
      "............b.......",
      "...###......###.....",
      "..r.....----........",
      "..###...............",
      "P..Q..R......A..B..C",
      "####^^########~~####",
      "####################",
    ],
  },
  {
    name: 'Level 6 — Night Street', par: 120, ice: false, timedGate: false,
    bg: ['#1d2340', '#4a3a7a'], ground: '#4a4a6b', plat: '#33334f', accent: '#ffd76a',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      ".........g..........",
      "........###.........",
      "....................",
      ".......###..........",
      ".........|..........",
      ".........|..........",
      "....b....|...r......",
      "..###....|..###.....",
      "P..Q..R......A..B..C",
      "#########~~######^^#",
      "####################",
    ],
  },
  {
    name: 'Level 7 — Dream Home', par: 120, ice: false, timedGate: false,
    bg: ['#ffe9f5', '#c9a7ff'], ground: '#9a6bc0', plat: '#6e4390', accent: '#ff8c42',
    map: [
      "....................",
      "....................",
      "....................",
      "....................",
      "......g.............",
      ".....###............",
      "......###...........",
      "........o...........",
      ".......###..........",
      "....###.............",
      "....b....----..rX...",
      "..###.......###.X...",
      "P..Q..R......A..XB.C",
      "####^^########~~####",
      "####################",
    ],
  },
];

// ---------- Players ----------
// P1 Milo: arrows. P2 Mimi: A/D/W. P3 Momo: J/L/I.
const PLAYER_DEFS = [
  { name: 'Milo',  color: '#ff8c42', dark: '#b35c12', element: 'cat',
    spawn: 'P', door: 'A', gem: 'r', gemName: 'orange', fishColor: '#ff7a1a', doorLabel: '1',
    keys: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp' },
    ctrl: '← → to run, ↑ to jump' },
  { name: 'Mimi', color: '#ffffff', dark: '#8a8a8a', element: 'cat',
    spawn: 'Q', door: 'B', gem: 'b', gemName: 'pink', fishColor: '#ff6fa5', doorLabel: '2',
    keys: { left: 'KeyA', right: 'KeyD', jump: 'KeyW' },
    ctrl: 'A / D to run, W to jump' },
  { name: 'Momo',  color: '#9aa0b0', dark: '#565b6b', element: 'cat',
    spawn: 'R', door: 'C', gem: 'g', gemName: 'purple', fishColor: '#9b7bff', doorLabel: '3',
    keys: { left: 'KeyJ', right: 'KeyL', jump: 'KeyI' },
    ctrl: 'J / L to run, I to jump' },
];
const HAZARD_SAFE = {}; // no safe pools: water (~) and spikes (^) hurt every cat

// ---------- Save (localStorage only) ----------
const SAVE_KEY = 'catgame_save_v1';
let save = { unlocked: 1, stars: {}, best: {} };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) save = Object.assign(save, JSON.parse(raw));
} catch (e) { /* fresh save */ }
function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
}

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const hudEl = $('hud'), hudLevel = $('hud-level'), hudTimer = $('hud-timer'),
      hudDeaths = $('hud-deaths'), hudGems = $('hud-gems'),
      flashEl = $('flash'), bannerEl = $('controls-banner');

// ---------- Game state ----------
let state = 'title';            // title | playing | paused | dying | complete | win
let levelIndex = 0, level = LEVELS[0];
let playerCount = 1;
let grid = [];                  // 15 x 20 chars, '.' after entities are removed
let players = [], gems = [], doors = [], crates = [], platforms = [],
    buttons = [], gateTiles = [];
let gateOpen = false, gateTimer = 0;
let timerFrames = 0, deaths = 0, deathTimer = 0;
let muted = false;
let particles = [];
let bannerTimer = null;

// ---------- Input ----------
const keys = new Set();
const PREVENT = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
window.addEventListener('keydown', (e) => {
  if (PREVENT.includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'KeyR' && (state === 'playing' || state === 'paused')) loadLevel(levelIndex);
  if ((e.code === 'KeyP' || e.code === 'Escape') && (state === 'playing' || state === 'paused')) togglePause();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

// ---------- Sound (WebAudio beeps only, no files) ----------
let audioCtx = null;
function ac() {
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function beep(f0, f1, dur, type, vol) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f0, c.currentTime);
  if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), c.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}
const sfxJump = () => beep(280, 540, 0.12, 'square', 0.06);
const sfxCollect = () => beep(880, 1320, 0.15, 'sine', 0.12);
const sfxDeath = () => beep(300, 55, 0.45, 'sawtooth', 0.14);
const sfxClick = () => beep(600, 500, 0.06, 'square', 0.07);
function sfxWin() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, f, 0.22, 'sine', 0.12), i * 130)); }
function toggleMute() {
  muted = !muted;
  $('btn-mute').textContent = muted ? '🔇 Muted' : '🔊 Sound on';
}

// ---------- Helpers ----------
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function tileAt(tx, ty) {
  if (tx < 0 || tx >= COLS) return '#';
  if (ty < 0) return '.';
  if (ty >= ROWS) return '#';
  return grid[ty][tx];
}
function isSolidTile(tx, ty) {
  const c = tileAt(tx, ty);
  if (c === '#') return true;
  if (c === 'X') return !gateOpen;   // a closed gate is a wall
  return false;
}
function rectHitsSolid(x, y, w, h) {
  const x0 = Math.floor(x / TILE), x1 = Math.floor((x + w - 0.01) / TILE);
  const y0 = Math.floor(y / TILE), y1 = Math.floor((y + h - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++)
      if (isSolidTile(tx, ty)) return true;
  return false;
}
function fmtTime(frames) {
  const s = Math.floor(frames / 60);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

// ---------- Level setup ----------
function parseLevel(idx) {
  const L = LEVELS[idx];
  grid = L.map.map((row) => {
    const r = row.split('');
    while (r.length < COLS) r.push('.');   // pad short rows, never crash
    return r.slice(0, COLS);
  });
  players = []; gems = []; doors = []; crates = []; platforms = [];
  buttons = []; gateTiles = [];
  gateOpen = false; gateTimer = 0;

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const c = grid[y][x];
      if (c === 'X') { gateTiles.push({ tx: x, ty: y }); continue; }
      if (c === 'o') { buttons.push({ tx: x, ty: y, latched: false, pressed: false }); grid[y][x] = '.'; continue; }
      if (c === '+') { crates.push({ x: x * TILE + 2, y: y * TILE + 4, w: 36, h: 36, vx: 0, vy: 0, onGround: false }); grid[y][x] = '.'; continue; }
      if ('rbgy'.includes(c)) { gems.push({ x: x * TILE + 20, y: y * TILE + 20, color: c, taken: false }); grid[y][x] = '.'; continue; }
      if ('ABCD'.includes(c)) {
        const pi = PLAYER_DEFS.findIndex((d) => d.door === c);
        doors.push({ tx: x, ty: y, pi, color: PLAYER_DEFS[pi].color });
        grid[y][x] = '.'; continue;
      }
      if ('PQRS'.includes(c)) {
        const pi = PLAYER_DEFS.findIndex((d) => d.spawn === c);
        players[pi] = makePlayer(pi, x, y);
        grid[y][x] = '.'; continue;
      }
    }
  }
  // Moving platforms: each run of '-' (horizontal) or '|' (vertical) is one platform.
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x] === '-') {
        let x1 = x; while (x1 + 1 < COLS && grid[y][x1 + 1] === '-') x1++;
        platforms.push({ axis: 'h', w: 80, h: 16, y: y * TILE + 12,
          min: x * TILE, max: (x1 + 1) * TILE - 80, x: x * TILE, dir: 1, speed: 1.1, dx: 0, dy: 0 });
        for (let i = x; i <= x1; i++) grid[y][i] = '.';
        x = x1;
      } else if (grid[y][x] === '|') {
        let y1 = y; while (y1 + 1 < ROWS && grid[y1 + 1][x] === '|') y1++;
        platforms.push({ axis: 'v', w: 80, h: 16, x: x * TILE - 20,
          min: y * TILE, max: (y1 + 1) * TILE - 16, y: y * TILE, dir: 1, speed: 1.0, dx: 0, dy: 0 });
        for (let i = y; i <= y1; i++) grid[i][x] = '.';
        y = y1;
      }
    }
  }
  // Safety net: a player with no spawn in the map starts at the left edge.
  for (let i = 0; i < PLAYER_DEFS.length; i++)
    if (!players[i]) players[i] = makePlayer(i, 1 + i, 12);
  players.forEach((p, i) => { p.active = i < playerCount; });
  initParticles();
}

function makePlayer(pi, tx, ty) {
  const def = PLAYER_DEFS[pi];
  return {
    pi, def, active: true,
    x: tx * TILE + 6, y: ty * TILE + 4, w: 28, h: 36,
    vx: 0, vy: 0, face: 1, onGround: false, standing: null,
    coyote: 6, jumpBuf: 0, jumpHeld: false,   // coyote starts full: players spawn standing on the ground
    gems: 0, inDoor: false, dead: false,
  };
}

function initParticles() {
  particles = [];
  for (let i = 0; i < 42; i++) {
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      r: 1 + Math.random() * 2.5,
      vy: -(0.2 + Math.random() * 0.6), vx: (Math.random() - 0.5) * 0.3,
      a: 0.15 + Math.random() * 0.35,
    });
  }
}

// ---------- Physics ----------
function collideTiles(p, axis) {
  const x0 = Math.floor(p.x / TILE), x1 = Math.floor((p.x + p.w - 0.01) / TILE);
  const y0 = Math.floor(p.y / TILE), y1 = Math.floor((p.y + p.h - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (!isSolidTile(tx, ty)) continue;
      if (axis === 'x') {
        if (p.vx > 0) p.x = tx * TILE - p.w;
        else if (p.vx < 0) p.x = (tx + 1) * TILE;
        p.vx = 0;
      } else {
        if (p.vy > 0) { p.y = ty * TILE - p.h; p.vy = 0; p.onGround = true; }
        else if (p.vy < 0) { p.y = (ty + 1) * TILE; p.vy = 0; }
      }
    }
  }
}

function tryMoveCrate(c, dx) {
  const nx = c.x + dx;
  if (rectHitsSolid(nx, c.y, c.w, c.h)) return false;
  for (const o of crates) {
    if (o !== c && rectsOverlap({ x: nx, y: c.y, w: c.w, h: c.h }, o)) return false;
  }
  c.x = nx;
  return true;
}

function pushCrates(p) {
  for (const c of crates) {
    if (!rectsOverlap(p, c)) continue;
    if (p.y + p.h - c.y < 12) continue;      // standing on top: not a push
    const dir = (p.x + p.w / 2 < c.x + c.w / 2) ? 1 : -1;
    const push = Math.abs(p.vx) > 0.2 ? Math.abs(p.vx) : 1.5;
    if (!tryMoveCrate(c, dir * push)) {      // crate is stuck: the player stops
      if (dir > 0) p.x = c.x - p.w; else p.x = c.x + c.w;
      p.vx = 0;
    }
  }
}

function landOnTop(p, surf, prevBottom) {
  // Did the player fall onto this surface this frame?
  if (p.vy < 0) return false;
  if (prevBottom > surf.y + 1) return false;
  if (p.y + p.h < surf.y) return false;
  if (p.x + p.w <= surf.x + 2 || p.x >= surf.x + surf.w - 2) return false;
  p.y = surf.y - p.h;
  p.vy = 0;
  p.onGround = true;
  p.standing = surf;
  return true;
}

function updatePlayer(p) {
  const k = p.def.keys;
  const left = keys.has(k.left) || (k.altLeft && keys.has(k.altLeft));
  const right = keys.has(k.right) || (k.altRight && keys.has(k.altRight));
  const jump = keys.has(k.jump) || (k.altJump && keys.has(k.altJump));

  const accel = p.onGround ? (level.ice ? 0.22 : 0.6) : 0.4;
  if (left) { p.vx -= accel; p.face = -1; }
  if (right) { p.vx += accel; p.face = 1; }
  if (!left && !right) {
    if (p.onGround) p.vx *= (level.ice ? 0.965 : 0.72); // ice is slippery!
    else p.vx *= 0.995;
  }
  p.vx = Math.max(-3.4, Math.min(3.4, p.vx));
  if (!left && !right && Math.abs(p.vx) < 0.05) p.vx = 0;

  // Jump: coyote time + jump buffer, so jumps feel good.
  if (jump && !p.jumpHeld) p.jumpBuf = 6;
  p.jumpHeld = jump;
  if (p.jumpBuf > 0) p.jumpBuf--;
  if (p.coyote > 0) p.coyote--;
  if (p.jumpBuf > 0 && (p.onGround || p.coyote > 0)) {
    p.vy = -11.8; p.onGround = false; p.standing = null;
    p.coyote = 0; p.jumpBuf = 0;
    sfxJump();
  }

  p.vy = Math.min(p.vy + 0.5, 14);

  p.x += p.vx;
  collideTiles(p, 'x');
  pushCrates(p);

  const prevBottom = p.y + p.h;
  p.y += p.vy;
  p.onGround = false; p.standing = null;
  collideTiles(p, 'y');
  for (const pl of platforms) landOnTop(p, pl, prevBottom);
  for (const c of crates) landOnTop(p, c, prevBottom);
  if (p.onGround) p.coyote = 6;

  // Ride a moving platform.
  if (p.standing && p.standing.dx !== undefined) {
    p.x += p.standing.dx;
    p.y += p.standing.dy;
    if (rectHitsSolid(p.x, p.y, p.w, p.h)) { p.x -= p.standing.dx; p.y -= p.standing.dy; }
  }
}

function updateCrates() {
  for (const c of crates) {
    c.vy = Math.min(c.vy + 0.5, 14);
    c.y += c.vy;
    c.onGround = false;
    const before = c.y;
    collideTiles(c, 'y');
    if (c.y !== before && c.vy === 0) c.onGround = true;
    c.x += c.vx;
    c.vx = 0;
    collideTiles(c, 'x');
  }
}

function updatePlatforms() {
  for (const pl of platforms) {
    pl.dx = 0; pl.dy = 0;
    if (pl.axis === 'h') {
      pl.x += pl.speed * pl.dir;
      pl.dx = pl.speed * pl.dir;
      if (pl.x <= pl.min) { pl.x = pl.min; pl.dir = 1; }
      if (pl.x >= pl.max) { pl.x = pl.max; pl.dir = -1; }
    } else {
      pl.y += pl.speed * pl.dir;
      pl.dy = pl.speed * pl.dir;
      if (pl.y <= pl.min) { pl.y = pl.min; pl.dir = 1; }
      if (pl.y >= pl.max) { pl.y = pl.max; pl.dir = -1; }
    }
  }
}

function checkHazards(p) {
  const x0 = Math.floor((p.x + 5) / TILE), x1 = Math.floor((p.x + p.w - 5) / TILE);
  const y0 = Math.floor((p.y + 5) / TILE), y1 = Math.floor((p.y + p.h - 2) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const c = tileAt(tx, ty);
      if (c === '^' || c === '~') return true;                    // spikes & water: every cat
      if (HAZARD_SAFE[c] && HAZARD_SAFE[c] !== p.def.element) return true; // unused: no safe pools
    }
  }
  return false;
}

function checkGems(p) {
  for (const g of gems) {
    if (g.taken || g.color !== p.def.gem) continue;
    if (rectsOverlap(p, { x: g.x - 11, y: g.y - 11, w: 22, h: 22 })) {
      g.taken = true;
      p.gems++;
      sfxCollect();
    }
  }
}

function updateButtonsAndGates() {
  for (const b of buttons) {
    const r = { x: b.tx * TILE + 2, y: b.ty * TILE + 20, w: 36, h: 20 };
    b.pressed = false;
    for (const p of players) if (p.active && rectsOverlap(p, r)) b.pressed = true;
    for (const c of crates) if (rectsOverlap(c, r)) b.pressed = true;
    if (b.pressed) {
      if (level.timedGate) gateTimer = 300;             // 5 seconds, refreshed while held
      else if (!b.latched) { b.latched = true; sfxClick(); }
    }
  }
  // A timed gate must not close on top of a player standing in it.
  const someoneInGate = players.some((p) => p.active &&
    gateTiles.some((g) => rectsOverlap(p, { x: g.tx * TILE, y: g.ty * TILE, w: TILE, h: TILE })));
  gateOpen = buttons.some((b) => b.latched) || gateTimer > 0 || someoneInGate;
  if (gateTimer > 0) gateTimer--;
}

function updateDoors() {
  for (const p of players) {
    if (!p.active) { p.inDoor = false; continue; }
    const d = doors.find((dd) => dd.pi === p.pi);
    p.inDoor = !!d && rectsOverlap(p, { x: d.tx * TILE, y: d.ty * TILE - TILE, w: TILE, h: TILE * 2 });
  }
}

function die() {
  if (state !== 'playing') return;
  state = 'dying';
  deaths++;
  deathTimer = 50;
  flashEl.classList.add('on');
  sfxDeath();
}

function update() {
  timerFrames++;
  updatePlatforms();
  updateCrates();
  for (const p of players) {
    if (!p.active) continue;
    updatePlayer(p);
    if (checkHazards(p)) { die(); return; }
    checkGems(p);
  }
  updateButtonsAndGates();
  updateDoors();
  if (players.filter((p) => p.active).every((p) => p.inDoor)) completeLevel();
  updateHud();
}

function completeLevel() {
  state = 'complete';
  const secs = Math.floor(timerFrames / 60);
  const activeGems = gems.filter((g) => PLAYER_DEFS.find((d) => d.gem === g.color && players[PLAYER_DEFS.indexOf(d)].active));
  const total = activeGems.length;
  const got = activeGems.filter((g) => g.taken).length;
  const pct = total ? got / total : 1;
  let stars = 1;
  if (pct >= 0.9 && secs <= level.par) stars = 3;
  else if (pct >= 0.7) stars = 2;
  save.stars[levelIndex + 1] = Math.max(save.stars[levelIndex + 1] || 0, stars);
  if (!save.best[levelIndex + 1] || secs < save.best[levelIndex + 1]) save.best[levelIndex + 1] = secs;
  if (levelIndex + 2 <= LEVELS.length) save.unlocked = Math.max(save.unlocked, levelIndex + 2);
  persistSave();
  sfxWin();
  $('complete-title').textContent = levelIndex === LEVELS.length - 1 ? 'All cats are home!' : 'Level Complete!';
  $('complete-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('complete-stats').innerHTML =
    '⏱ Time: <b>' + fmtTime(timerFrames) + '</b> (par ' + fmtTime(level.par * 60) + ')<br>' +
    '🐟 Fish: <b>' + got + ' / ' + total + '</b><br>' +
    '💀 Deaths: <b>' + deaths + '</b>';
  $('btn-next').style.display = levelIndex === LEVELS.length - 1 ? 'none' : '';
  $('btn-next').textContent = levelIndex === LEVELS.length - 1 ? 'Finish ▶' : 'Next level ▶';
  showOnly('complete-screen');
  if (levelIndex === LEVELS.length - 1) {
    const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
    $('win-stats').innerHTML = '⭐ Total stars: <b>' + totalStars + ' / 21</b><br>' +
      '💀 Total deaths this run: <b>' + deaths + '</b>';
    setTimeout(() => { if (state === 'complete') { showOnly('win-screen'); state = 'win'; } }, 2500);
  }
}

// ---------- Flow ----------
function loadLevel(idx) {
  levelIndex = idx;
  level = LEVELS[idx];
  parseLevel(idx);
  timerFrames = 0;
  deaths = 0;
  state = 'playing';
  flashEl.classList.remove('on');
  showOnly(null);
  hudEl.classList.remove('hidden');
  hudLevel.textContent = level.name;
  $('btn-next').style.display = '';
  showControlsBanner();
  updateHud();
}

function showControlsBanner() {
  const act = players.filter((p) => p.active);
  bannerEl.innerHTML = '<b>' + level.name + '</b> — get every cat into its own home door! &nbsp; ' +
    act.map((p) => '<span style="color:' + p.def.color + '"><b>' + p.def.name + ':</b> ' + p.def.ctrl + '</span>').join(' &nbsp;·&nbsp; ') +
    ' &nbsp;·&nbsp; <b>R</b> restart · <b>P</b> pause';
  bannerEl.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => bannerEl.classList.add('hidden'), 7000);
}

function showOnly(id) {
  ['title-screen', 'pause-screen', 'complete-screen', 'win-screen'].forEach((x) => {
    $(x).classList.toggle('hidden', x !== id);
  });
}

function showTitle() {
  state = 'title';
  hudEl.classList.add('hidden');
  bannerEl.classList.add('hidden');
  parseLevel(0);            // pretty background behind the menu
  renderLevelSelect();
  renderPlayerList();
  showOnly('title-screen');
}

function togglePause() {
  if (state === 'playing') {
    state = 'paused';
    renderPauseControls();
    showOnly('pause-screen');
  } else if (state === 'paused') {
    state = 'playing';
    showOnly(null);
  }
}

function setPlayerCount(n, restart) {
  playerCount = n;
  document.querySelectorAll('.count-btn').forEach((b) => {
    b.classList.toggle('selected', +b.dataset.count === n);
  });
  renderPlayerList();
  if (restart) loadLevel(levelIndex);
}

// ---------- HUD / menus ----------
function updateHud() {
  hudTimer.textContent = '⏱ ' + fmtTime(timerFrames);
  hudDeaths.textContent = '💀 ' + deaths;
  hudGems.innerHTML = players.filter((p) => p.active).map((p) => {
    const total = gems.filter((g) => g.color === p.def.gem).length;
    const col = p.inDoor ? '✅ ' : '';
    return '<span style="color:' + p.def.fishColor + '">' + col + '🐟 ' + p.gems + '/' + total + '</span>';
  }).join(' ');
}

function renderPlayerList() {
  $('player-list').innerHTML = PLAYER_DEFS.map((d, i) => {
    const on = i < playerCount;
    const style = on ? 'color:' + d.color : 'color:#777;text-decoration:line-through';
    return '<div style="' + style + '">● <b>' + d.name + '</b> — ' + d.ctrl +
      (on ? '' : ' (off in ' + playerCount + '-player mode)') + '</div>';
  }).join('');
}

function renderLevelSelect() {
  $('level-select').innerHTML = LEVELS.map((L, i) => {
    const locked = i + 1 > save.unlocked;
    const st = save.stars[i + 1] || 0;
    return '<button type="button" class="level-btn' + (locked ? ' locked' : '') + '" data-level="' + i + '"' +
      (locked ? ' disabled' : '') + '>' + L.name.replace('Level ', 'Lv ') +
      '<span class="stars-line">' + (locked ? '🔒 locked' : '★'.repeat(st) + '☆'.repeat(3 - st)) + '</span></button>';
  }).join('');
  document.querySelectorAll('.level-btn').forEach((b) => {
    b.addEventListener('click', () => { ac(); loadLevel(+b.dataset.level); });
  });
}

function renderPauseControls() {
  const act = players.filter((p) => p.active);
  $('pause-controls').innerHTML = '<p class="panel-title">Controls</p>' +
    act.map((p) => '<div style="color:' + p.def.color + '">● <b>' + p.def.name + ':</b> ' + p.def.ctrl + '</div>').join('') +
    '<div style="margin-top:6px">R — restart level · P / Esc — resume · M — mute</div>';
}

// ---------- Drawing ----------
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, level.bg[0]);
  g.addColorStop(1, level.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // soft sun / moon
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = level.accent;
  ctx.beginPath(); ctx.arc(680, 90, 60, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // drifting particles
  ctx.fillStyle = level.accent;
  for (const pt of particles) {
    pt.y += pt.vy; pt.x += pt.vx;
    if (pt.y < -4) { pt.y = H + 4; pt.x = Math.random() * W; }
    if (pt.x < -4) pt.x = W + 4;
    if (pt.x > W + 4) pt.x = -4;
    ctx.globalAlpha = pt.a;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTiles() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const c = grid[y][x];
      const px = x * TILE, py = y * TILE;
      if (c === '#') {
        ctx.fillStyle = level.ground;
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(px, py, TILE, 5);
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.fillRect(px, py + TILE - 4, TILE, 4);
      } else if (c === '~') {
        ctx.fillStyle = '#1f7fd0';
        ctx.fillRect(px, py + 14, TILE, TILE - 14);
        ctx.fillStyle = '#8fd4ff';
        ctx.fillRect(px, py + 16 + Math.sin(Date.now() / 400 + x) * 2, TILE, 3);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px + 12, py + 28, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 28, py + 30, 2, 0, Math.PI * 2); ctx.fill();
      } else if (c === '^') {
        ctx.fillStyle = '#c9ccd4';
        for (let i = 0; i < 3; i++) {
          const sx = px + i * 13 + 2;
          ctx.beginPath();
          ctx.moveTo(sx, py + TILE);
          ctx.lineTo(sx + 6, py + 14);
          ctx.lineTo(sx + 12, py + TILE);
          ctx.closePath(); ctx.fill();
        }
      } else if (c === 'X' && !gateOpen) {
        ctx.fillStyle = '#8f8578';
        for (let i = 0; i < 4; i++) ctx.fillRect(px + 4 + i * 9, py, 5, TILE);
        ctx.fillStyle = '#d8b25c';
        ctx.fillRect(px, py + 4, TILE, 4);
        ctx.fillRect(px, py + TILE - 8, TILE, 4);
      } else if (c === 'X' && gateOpen) {
        ctx.strokeStyle = '#d8b25c';
        ctx.lineWidth = 3;
        ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
      }
    }
  }
}

function drawDoors() {
  for (const d of doors) {
    const def = PLAYER_DEFS[d.pi];
    if (d.pi >= playerCount) continue;      // inactive players' doors stay hidden
    const px = d.tx * TILE, py = d.ty * TILE;
    const p = players[d.pi];
    const inside = p && p.inDoor;
    ctx.fillStyle = inside ? '#fff' : def.color;
    ctx.globalAlpha = inside ? 0.9 : 1;
    ctx.beginPath();
    ctx.moveTo(px + 3, py + TILE);
    ctx.lineTo(px + 3, py - 14);
    ctx.arc(px + TILE / 2, py - 14, TILE / 2 - 3, Math.PI, 0);
    ctx.lineTo(px + TILE - 3, py + TILE);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.moveTo(px + 9, py + TILE);
    ctx.lineTo(px + 9, py - 8);
    ctx.arc(px + TILE / 2, py - 8, TILE / 2 - 9, Math.PI, 0);
    ctx.lineTo(px + TILE - 9, py + TILE);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.doorLabel, px + TILE / 2, py + TILE - 10);
  }
}

function drawGems() {
  for (const g of gems) {
    if (g.taken) continue;
    const pi = PLAYER_DEFS.findIndex((d) => d.gem === g.color);
    if (pi >= playerCount) continue;        // inactive players' fish stay hidden
    const def = PLAYER_DEFS[pi];
    const bob = Math.sin(Date.now() / 300 + g.x) * 2;
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.fillStyle = def.fishColor;
    // fish body
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // tail
    ctx.beginPath();
    ctx.moveTo(-10, 0); ctx.lineTo(-18, -6); ctx.lineTo(-18, 6); ctx.closePath();
    ctx.fill();
    // eye
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(5, -2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}


function drawButtons() {
  for (const b of buttons) {
    const px = b.tx * TILE, py = b.ty * TILE;
    ctx.fillStyle = '#5a5148';
    ctx.fillRect(px + 3, py + TILE - 10, TILE - 6, 10);
    ctx.fillStyle = b.pressed || b.latched ? '#37d67a' : '#e4572e';
    ctx.beginPath();
    ctx.arc(px + TILE / 2, py + TILE - (b.pressed || b.latched ? 12 : 16), 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(px + TILE / 2 - 3, py + TILE - (b.pressed || b.latched ? 15 : 19), 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCrates() {
  for (const c of crates) {
    ctx.fillStyle = '#a5713d';
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = '#6e4517';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
    ctx.beginPath();
    ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y + c.h);
    ctx.moveTo(c.x + c.w, c.y); ctx.lineTo(c.x, c.y + c.h);
    ctx.stroke();
  }
}

function drawPlatforms() {
  for (const pl of platforms) {
    ctx.fillStyle = level.plat;
    roundRect(pl.x, pl.y, pl.w, pl.h, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(pl.x + 4, pl.y + 2, pl.w - 8, 3);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pl.axis === 'h' ? '◀ ▶' : '▲ ▼', pl.x + pl.w / 2, pl.y + 12);
  }
}

function drawPlayer(p) {
  if (!p.active) return;
  const d = p.def;
  const bob = (Math.abs(p.vx) > 0.3 && p.onGround) ? Math.sin(Date.now() / 90) * 1.5 : 0;
  const x = p.x, y = p.y + bob;
  // body
  ctx.fillStyle = d.color;
  roundRect(x, y, p.w, p.h, 10);
  ctx.fill();
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = 2;
  roundRect(x, y, p.w, p.h, 10);
  ctx.stroke();
  // cat ears
  ctx.fillStyle = d.color;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 6); ctx.lineTo(x + 6, y - 8); ctx.lineTo(x + 12, y + 3);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + p.w - 3, y + 6); ctx.lineTo(x + p.w - 6, y - 8); ctx.lineTo(x + p.w - 12, y + 3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff9ebb';
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + 7, y - 3); ctx.lineTo(x + 10, y + 2);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + p.w - 6, y + 4); ctx.lineTo(x + p.w - 7, y - 3); ctx.lineTo(x + p.w - 10, y + 2);
  ctx.closePath(); ctx.fill();
  // tail (behind, wags with movement)
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  const wag = Math.sin(Date.now() / 200 + p.pi * 2) * 4;
  ctx.moveTo(x + (p.face > 0 ? 2 : p.w - 2), y + p.h - 8);
  ctx.quadraticCurveTo(x + (p.face > 0 ? -12 : p.w + 12), y + p.h - 14 + wag,
                       x + (p.face > 0 ? -14 : p.w + 14), y + p.h - 26 + wag);
  ctx.stroke();
  // eyes (look where the player faces)
  const look = p.face * 2;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 10 + look, y + 15, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 19 + look, y + 15, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x + 11 + look, y + 15, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20 + look, y + 15, 2, 0, Math.PI * 2); ctx.fill();
  // smile
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x + 14, y + 23, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // name tag + door glow
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(d.name, x + p.w / 2, y - 12);
  if (p.inDoor) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + p.w / 2, y + p.h / 2, 26, 0, Math.PI * 2); ctx.stroke();
  }
}

function draw() {
  drawBackground();
  drawTiles();
  drawDoors();
  drawGems();
  drawButtons();
  drawCrates();
  drawPlatforms();
  for (const p of players) drawPlayer(p);
  if (state === 'dying') {
    ctx.fillStyle = 'rgba(255,0,0,0.25)';
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------- Main loop ----------
function loop() {
  requestAnimationFrame(loop);
  if (state === 'playing') update();
  else if (state === 'dying') {
    deathTimer--;
    if (deathTimer <= 0) { flashEl.classList.remove('on'); loadLevel(levelIndex); }
  }
  draw();
}

// ---------- Wire up the UI ----------
document.querySelectorAll('#count-row .count-btn, #count-row-pause .count-btn').forEach((b) => {
  b.addEventListener('click', () => {
    ac();
    const restart = state === 'playing' || state === 'paused';
    setPlayerCount(+b.dataset.count, restart);
    if (state === 'paused') { state = 'playing'; showOnly(null); }
  });
});
$('btn-start').addEventListener('click', () => { ac(); loadLevel(0); });
$('btn-pause').addEventListener('click', togglePause);
$('btn-resume').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => loadLevel(levelIndex));
$('btn-quit').addEventListener('click', showTitle);
$('btn-menu').addEventListener('click', showTitle);
$('btn-complete-menu').addEventListener('click', showTitle);
$('btn-win-menu').addEventListener('click', showTitle);
$('btn-mute').addEventListener('click', toggleMute);
$('btn-replay').addEventListener('click', () => loadLevel(levelIndex));
$('btn-next').addEventListener('click', () => loadLevel(Math.min(levelIndex + 1, LEVELS.length - 1)));
$('btn-play-again').addEventListener('click', () => loadLevel(0));
bannerEl.addEventListener('click', () => bannerEl.classList.add('hidden'));

// ---------- Go ----------
document.querySelectorAll('#count-row .count-btn').forEach((b) => {
  b.classList.toggle('selected', +b.dataset.count === playerCount);
});
showTitle();
requestAnimationFrame(loop);
