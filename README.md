# EchoSteps — Complete Project Documentation

> **EchoSteps** is a browser-based, audio-first maze navigation game designed for visually impaired children. Players navigate mazes using only keyboard input and audio cues — music, speech synthesis, and synthesized sound effects — without needing to see the screen. Teachers can design custom mazes through a built-in Maze Builder.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [File Structure](#2-file-structure)
3. [Backend (Flask + Python)](#3-backend-flask--python)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Game Modes](#5-game-modes)
6. [Coordinate System](#6-coordinate-system)
7. [Audio System](#7-audio-system)
8. [Speech System (TTS)](#8-speech-system-tts)
9. [Spatial Cognition Features](#9-spatial-cognition-features)
10. [Treasure Hunt — Deep Dive](#10-treasure-hunt--deep-dive)
11. [Maze Builder — Deep Dive](#11-maze-builder--deep-dive)
12. [Scoring System](#12-scoring-system)
13. [Accessibility Features](#13-accessibility-features)
14. [Visual Modes](#14-visual-modes)
15. [Known Problems & Limitations](#15-known-problems--limitations)

---

## 1. Project Overview

EchoSteps runs as a **Flask web application** served locally at `http://127.0.0.1:5000`. The entire game runs inside one browser tab. There is no database, no login, and no internet dependency for gameplay (fonts load from Google CDN on first load only).

**Target users:**
- **Players:** Visually impaired children (ages 8–16) navigating mazes through audio
- **Teachers / Parents:** Adults who use the Maze Builder to create custom educational mazes

**How to run:**
```bash
pip install flask
python app.py
# Open http://127.0.0.1:5000 in Chrome or Edge
```

---

## 2. File Structure

```
Global_Maze_game/
├── app.py                    # Flask server — routes and API
├── generate.py               # Maze generation, BFS, treasure/trap placement
├── settings.py               # Pre-built level definitions (4x4 to 10x10)
├── requirements.txt          # Python dependencies (flask only)
│
├── templates/
│   └── index.html            # Single-page app — all views (menu, game, builder, etc.)
│
└── static/
    ├── audio.js              # All audio — original files + Web Audio API synth
    ├── demo.js               # Scripted tutorial engine (interactive guided steps)
    ├── game_core.js          # Game state, rendering, treasure/trap/landmark logic, win flow
    ├── game_input.js         # Keyboard handlers, builder logic, text commands, rules reader, demo input filter
    ├── style.css             # Full UI styling (dark theme, glows, animations, demo banner)
    └── sounds/
        ├── correct.mp3       # Looping music: moving toward goal
        ├── wrong.mp3         # Looping music: moving away from goal
        ├── intersection.wav  # Short chime at path intersections
        ├── thud.mp3          # Wall bump sound
        └── completion.wav    # Level complete fanfare
```

---

## 3. Backend (Flask + Python)

### `app.py` — Routes

| Route | Method | Description |
|---|---|---|
| `/` | GET | Serves `index.html` |
| `/api/levels` | GET | Returns all pre-built level definitions from `settings.py` |
| `/api/generate` | GET | Generates a random maze. Params: `size`, `difficulty`, `treasures`, `traps` |
| `/api/validate` | POST | Validates a teacher-built maze. Returns `{solvable, moves}` |

### `generate.py` — Maze Generation

**Algorithm:** Randomized Depth-First Search (recursive backtracker). Generates a perfect maze (exactly one path between any two cells), then modifies it based on difficulty:
- `easy` — extra random walls are opened to create multiple paths
- `medium` — pure DFS output
- `hard` — some non-critical path cells are randomly walled off

**BFS (`bfs_reachable`):** Used both for validating mazes and computing the shortest path distance for "Estimated Moves" in the builder export. Returns `(bool, distance)` tuple.

**Treasure/Trap Placement (`place_treasures_and_traps`):**
Shuffles all walkable cells (excluding start and goal), then assigns the first N as treasures with names and types from a rotating list:

| Index | Name | Audio Type |
|---|---|---|
| 0 | Gold coin | bell |
| 1 | Silver key | chime |
| 2 | Ruby | deep |
| 3 | Emerald | chime |
| 4 | Diamond | bell |

### `settings.py` — Pre-built Levels

Contains hand-crafted maze definitions for Classic Mode progression:

| Level | Size | Start | Goal |
|---|---|---|---|
| 4x4 | 4×4 | (0,0) = A,1 | (3,3) = D,4 |
| 5x5 | 5×5 | (0,0) = A,1 | (4,4) = E,5 |
| 6x6 | 6×6 | (0,0) = A,1 | (5,5) = F,6 |
| 7x7 | 7×7 | (0,0) = A,1 | (6,6) = G,7 |
| 8x8 | 8×8 | (0,0) = A,1 | (7,7) = H,8 |
| 9x9 | 9×9 | (0,0) = A,1 | (8,8) = I,9 |
| 10x10 | 10×10 | (0,0) = A,1 | (9,9) = J,10 |

All pre-built levels start at top-left (A,1) and end at bottom-right.

---

## 4. Frontend Architecture

The frontend is a single HTML page (`index.html`) with **7 view panels**, only one shown at a time:

| View ID | State | Description |
|---|---|---|
| `menu-view` | `MENU` | Main menu with options (Classic, Demo, Random, etc.) |
| `rules-view` | `RULES` | Rules text for all modes |
| `difficulty-view` | `DIFFICULTY` | Select Easy/Medium/Hard/Expert |
| `builder-view` | `BUILDER` | Teacher maze builder |
| `game-view` | `PLAYING` | Active gameplay + HUD |
| `quiz-view` | `QUIZ` | Post-win orientation quiz |
| `game-over-view` | `GAMEOVER` | Score, time, stats display |
| `demo-banner` | `(Overlay)` | Floating glassmorphism UI for tutorial instructions |

JavaScript is split into **4 files** loaded in order:
1. `audio.js` — all sound functions (no DOM access, pure audio)
2. `game_core.js` — state variables, rendering, game logic
3. `demo.js` — interactive tutorial step engine
4. `game_input.js` — keyboard events, builder, rules reader, boot

---

## 5. Game Modes

### 🎓 Demo Mode
- A 7-step interactive tutorial that guides new players through the core mechanics of EchoSteps.
- Teaches the correct vs. wrong direction sounds, wall bumps, and intersection chimes.
- Uses a fixed 5x5 maze specifically designed for learning.
- Features a visual "flash" animation and vocal feedback (e.g. "Wrong input! Please press the Down arrow.") if the player presses an incorrect key during a guided step.
- Controls are strictly filtered by the demo engine until the final "Free Play" step.

### 🎮 Classic Mode
- Plays through 7 pre-built levels in order: 4×4 → 10×10
- Auto-advances to the next level after 5 seconds on completion
- No treasures or traps
- Background music indicates direction relative to goal

**Controls during play:**

| Key | Action |
|---|---|
| Arrow Keys | Move player |
| `W` | Where Am I? (position + distance to goal) |
| `P` | Path replay (reads back all moves taken) |
| `V` | Toggle visual mode |
| `Esc` | Return to main menu |

### 🎲 Random Maze
- Generates a fresh maze via `/api/generate` every time
- Same size/difficulty options as Treasure Hunt
- No treasures or traps
- All spatial cognition features active

### 💎 Treasure Hunt
- Generates a random maze with named treasures and traps
- Player must collect all treasures before reaching the goal
- See [Section 10](#10-treasure-hunt--deep-dive) for full details

### 🛠️ Maze Builder
- Teacher tool to create custom mazes
- See [Section 11](#11-maze-builder--deep-dive) for full details

---

## 6. Coordinate System

EchoSteps uses an **alphabetic column + numeric row** system, 1-indexed, reading as "column letter, row number":

```
     A    B    C    D    E
  ┌────┬────┬────┬────┬────┐
1 │    │    │    │    │    │
  ├────┼────┼────┼────┼────┤
2 │    │    │    │    │    │
  ├────┼────┼────┼────┼────┤
3 │    │    │    │    │    │
  └────┴────┴────┴────┴────┘
```

- **Column** = letter (A=leftmost, B, C, D…)
- **Row** = number (1=topmost, 2, 3…)
- Example: `C, 3` means column C (3rd from left), row 3 (3rd from top)
- Internally stored as `[row, col]` zero-indexed arrays

**Direction vocabulary:**
- Arrow Up = **North** (row decreases)
- Arrow Down = **South** (row increases)
- Arrow Left = **West** (column decreases)
- Arrow Right = **East** (column increases)

**Manhattan distance** is used for all proximity calculations:
`dist = |row_a - row_b| + |col_a - col_b|`

---

## 7. Audio System

All audio is handled in `audio.js`. It is a **hybrid system**:

### File-Based Audio (original sounds)
Used for the most frequently heard sounds to preserve the original game feel:

| Sound | File | Trigger |
|---|---|---|
| Moving toward goal | `correct.mp3` (loop) | Any valid move that reduces BFS distance to goal |
| Moving away from goal | `wrong.mp3` (loop) | Any valid move that increases BFS distance |
| Wall bump | `thud.mp3` | Attempting to move into a wall or out-of-bounds |
| Path intersection | `intersection.wav` | Stepping onto a cell with 3+ open neighbors |
| Level complete | `completion.wav` | Reaching the goal (after all treasures in Treasure Hunt) |

### Web Audio API (synthesized — no files needed)
Used for all new features added in this version:

| Sound | Notes |
|---|---|
| **Gold coin chime** | Triple ascending sine tones: 1047Hz → 1319Hz → 1568Hz |
| **Silver key chime** | Two triangle-wave tones: 880Hz → 1175Hz |
| **Ruby chime** | Deep slow sine: 330Hz → 440Hz |
| **Emerald chime** | Triple triangle: 660 → 880 → 1047Hz |
| **Diamond chime** | Bright triple sine: 1175 → 1397 → 1760Hz |
| **Trap buzzer** | Dual oscillators: sawtooth 90Hz + square 113Hz, 0.5s |
| **Treasure proximity** | Volume = 0.35/dist, frequency by type, plays within 3 cells |
| **Trap proximity** | Sawtooth 95Hz, plays when 1 cell away |
| **Landmark chime** | Soft sine: 523Hz → 659Hz |

**Proximity audio logic:** On every move, all uncollected treasures within 3 Manhattan distance cells play a short proximity ping. Volume scales with `1/distance` — the closer the treasure, the louder the ping. Traps play a proximity buzz when exactly 1 cell away.

---

## 8. Speech System (TTS)

All speech uses the **Web Speech API** (`window.speechSynthesis`). Every spoken text is also written to a hidden `aria-live="assertive"` region so screen readers (NVDA, JAWS, Orca) receive it natively without relying on TTS.

**Language support:**

| Language | Code | Notes |
|---|---|---|
| English | `en-US` | Default, works in all modern browsers |
| Hindi | `hi-IN` | Requires a Hindi voice installed on the OS. Chrome on Windows typically includes one. If unavailable, falls back to English-voiced phonetic reading of text. |

Toggle language from the main menu with Arrow Left/Right on the Language option, or press Enter to cycle.

**Speech rate:** 0.95× (slightly slower than default for clarity).

---

## 9. Spatial Cognition Features

These features are designed to build a genuine mental map of the maze without visual reliance.

### Compass Direction (every move)
After every successful move, the game announces:
> *"Moved North. Now at C, 3."*

### Where Am I — `W` key
Press `W` at any time during gameplay to hear:
> *"You are at C, 3. Goal is at G, 7, 8 steps away."*
In Treasure Hunt, adds:
> *"Nearest treasure: Silver key at E, 5, 4 steps."*

### Path Replay — `P` key
Reads back the complete sequence of directions taken so far:
> *"Your path: North, North, East, South, East, East."*

Path history is capped at display-level (first 12 in the game-over stats) but the full list is spoken.

### Orientation Quiz (after reaching goal)
When the player reaches the goal, before showing the score:
1. The game pauses and shows the Quiz view
2. Speech: *"Orientation quiz! You reached the goal. Press the arrow key pointing back toward where you started."*
3. Player presses any arrow key
4. The game computes the general direction from goal back to start using `Math.sign(start - goal)` and checks if the player's answer matches either the row or column component
5. Feedback: *"Correct! Great spatial awareness!"* or *"Not quite — the start was at A,1. Keep practicing!"*
6. 2.5 seconds later, the score screen appears

### Distance to Goal (BFS-based)
The `computeDistances` function runs a full BFS from the goal outward, filling a distance grid. This grid is used to:
- Decide correct/wrong background music (BFS distance decreasing = correct)
- Report Manhattan distance in the `W` key readout (note: this is Manhattan, not BFS; see [Known Problems](#15-known-problems--limitations))

### Landmark Proximity
When a player moves to within 1 cell (Manhattan) of any landmark, a soft chime plays and the landmark is announced:
> *"Nearby: Fountain at C, 3."*

Landmarks are placed by teachers in the builder and are invisible to players in blind/pitch-black modes.

---

## 10. Treasure Hunt — Deep Dive

### How It Works

1. The server generates a random maze and places N treasures and M traps on walkable cells (never on start or goal)
2. Treasure count: `min(4, floor(size/2))` — e.g., 5×5 gives 2 treasures
3. Trap count: `max(1, floor(size/4))` — e.g., 5×5 gives 1 trap

### Treasure Objects
Each treasure is a dict with:
```json
{ "r": 2, "c": 4, "name": "Gold coin", "type": "bell" }
```
Types cycle: `bell → chime → deep → chime → bell…`

### Start Announcement
When the level begins, the game computes a **greedy nearest-neighbor recommended collection order** from the player's starting position:
> *"There are 3 treasures to find and 1 trap to avoid. Recommended order: Gold coin at E,3 first, then Silver key at B,5, then Ruby at D,2."*

This is a greedy heuristic (not true TSP), but gives a reasonable route hint.

### Proximity Audio
On every move, for each uncollected treasure within 3 Manhattan distance cells:
- A short tone plays at the treasure's characteristic frequency
- Volume = `0.35 / distance` (louder = closer)
- Gold coin: 880Hz sine | Silver key: 660Hz triangle | Ruby: 330Hz sine

For traps, when exactly 1 cell away:
- A harsh sawtooth buzz plays at 95Hz

### Collection
Stepping on a treasure cell triggers:
1. The treasure's distinct chime plays
2. Speech: *"Gold coin collected! 1 of 3 done. 2 remaining."*
3. The treasure disappears from the visual grid
4. The HUD updates: `💎 1/3`

### Reaching the Goal Early
If the player reaches the goal before collecting all treasures:
> *"You reached the goal, but 2 treasures remain. Keep looking!"*
The game does **not** end. The player must backtrack and find the remaining treasures.

### Win Condition
All treasures collected **AND** player steps on the goal cell → win flow begins.

---

## 11. Maze Builder — Deep Dive

### Accessing the Builder
From the main menu: Navigate to **Maze Builder**, press Enter.

### Visual Interface
A grid of cells with coordinate labels on each cell (e.g., `A,1`, `B,3`). Each cell is color-coded:

| Color | Meaning |
|---|---|
| Light grey | Path (walkable) |
| Near black | Wall |
| Cyan glow | Start position |
| Green glow | Goal position |
| Gold glow | Treasure |
| Red glow | Trap |
| Purple glow | Landmark |

### Mouse Controls
Select a tool from the toolbar, then click any cell to apply:
- **Path** — makes cell walkable
- **Wall** — blocks the cell
- **Start** — sets player spawn (can only have one)
- **Goal** — sets the exit (can only have one)
- **Treasure** — places a named treasure (auto-assigns name: Gold coin, Silver key, Ruby, Emerald cycling)
- **Trap** — places a trap
- **Landmark** — places a named landmark (browser prompts for a name)

### Keyboard Controls (fully accessible)
In the builder, arrow keys move a **white-outlined cursor** cell by cell. The cursor's current position and cell type are announced via TTS:
> *"B, 3. wall."*

Pressing **Space** cycles the current cell through: `path → wall → start → goal → treasure → trap → landmark → path…`

### Text Command Interface
Expand the "📝 Text Commands" section to type commands in a textarea:

```
WALL C4
WALL D4
TREASURE E7 gold-coin
TRAP B2
LANDMARK D3 fountain
START A1
GOAL E5
```

**Coordinate format:** Column letter + row number, e.g., `C4` = column C, row 4.
Commands are case-insensitive. Press **▶ Run Commands** to apply.

### Validation
Click **▶ Play This Maze** to:
1. POST the maze to `/api/validate`
2. Server runs BFS to check path from start to goal exists
3. If invalid: *"❌ Maze is not solvable! Connect start to goal with paths."*
4. If valid: Summary shown — *"Estimated moves: 12+ | Treasures: 2 | Traps: 1 | Landmarks: 0"*
5. Game launches immediately

### JSON Export / Import
- **📋 Copy JSON** — copies a JSON blob to clipboard. Format:
```json
{
  "size": 5,
  "maze": [[1,1,0,...], ...],
  "start": [0, 0],
  "goal": [4, 4],
  "treasures": [{"r": 2, "c": 3, "name": "Gold coin", "type": "bell"}],
  "traps": [[1, 2]],
  "landmarks": [{"r": 3, "c": 1, "name": "Fountain"}]
}
```
- **📥 Load JSON** — paste a previously exported JSON to restore a maze
- Teachers can share maze JSON strings via email, WhatsApp, etc.

### Preview Walk
**👁️ Preview Walk** launches the builder's maze in play mode without treasures/traps (so the teacher can walk through it to test the layout before sharing).

---

## 12. Scoring System

Score is calculated at level end:

```
score = max(0, 1000 - (seconds × 5) - (wall_bumps × 10) - move_count)
```

| Penalty | Amount |
|---|---|
| Each second elapsed | -5 points |
| Each wall bump | -10 points |
| Each move | -1 point |

The game-over screen shows:
- Final score
- Time elapsed (seconds)
- Total moves
- Total wall bumps
- First 12 directions of the path

### Move Limit (teacher-configurable in code)
Variables `moveLimitEnabled` and `moveLimit` in `game_core.js` can be toggled. When enabled:
- A HUD counter shows remaining moves
- Countdown announced at 10, 5, 3, and 1 remaining
- Game ends and returns to menu when limit is reached (no score)

Currently `moveLimitEnabled = false` by default. There is no in-game UI toggle for this yet.

---

## 13. Accessibility Features

| Feature | Implementation |
|---|---|
| Screen reader support | `<div aria-live="assertive" id="aria-announcer">` — all game events written here |
| Keyboard-only navigation | Every single action is reachable without a mouse |
| No color dependency | Game is fully functional in Pitch Black mode (grid invisible) |
| TTS for all text | Every UI state, menu option, move, event is spoken |
| Fonts | Google Fonts 'Outfit' — clean, high contrast |
| Focus management | `document.body.focus()` on boot ensures arrow keys work immediately |

---

## 14. Visual Modes

Cycle with `V` during gameplay or from the menu's Toggle Visuals option:

| Mode | Effect |
|---|---|
| **FULL** | Full color grid — player (cyan dot), goal (green pulsing dot), treasures (💎), traps (⚠️), landmarks (🏛️) |
| **WIREFRAME** | Walls become transparent, cells lose fill. Minimal visual footprint. |
| **PITCH BLACK** | Entire maze grid is `opacity: 0`. Completely hidden. Audio-only navigation. |

---

## 15. Known Problems & Limitations

### 🔴 Critical / Gameplay-Breaking

#### Treasure Hunt — Trap Reset Loses Progress (design flaw)
When a trap is triggered, the player is sent back to `currentLevel.start`. However, **all previously collected treasures are kept**. This is intentional design. But if the trap is located between the player and the last uncollected treasure, the player may get stuck in a loop near the trap repeatedly. There is no "trap immunity" cooldown.

#### Treasure Hunt — Traps Are Stored as Arrays, Treasures as Objects (data inconsistency)
In `game_input.js`, builder traps are stored as `[r, c]` arrays, but in `game_core.js`, trap checks use `t.r` / `t.c` object notation. When playing a **builder-created** maze, traps are converted: `builderTraps.map(t => ({r:t[0], c:t[1]}))` — this conversion only happens in the "Play" button handler. If a maze is loaded via JSON with traps as arrays and played, the trap check will silently fail (no traps will trigger).

#### Treasure Hunt — Manhattan Distance vs. BFS Distance for Nearest Treasure
The "nearest treasure" reported when pressing `W` uses **Manhattan distance**, not the actual walkable path distance. A treasure might be 2 Manhattan steps away but completely unreachable due to walls, and the game will still report it as closest. This can mislead the player.

#### Proximity Audio Overlap
When multiple treasures are within 3 cells simultaneously, all play their proximity tone at once. On a small maze (5×5) with 2 treasures close together, this creates an audio overlap that can be confusing.

### 🟡 Medium — Functional but Degraded Experience

#### Hindi TTS Quality
Hindi voice availability depends entirely on the OS. On Windows 10/11, Chrome typically includes a Hindi Neural voice. On older systems or Firefox, the Hindi utterance may be read by an English voice, producing unintelligible output. There is no fallback message to tell the user their language preference wasn't applied.

#### Path Replay on Long Games
`moveHistory` stores every single direction. On a 10×10 maze, this can be 50–100+ moves. The speech synthesizer will take 30–60 seconds to read it aloud, and there is no way to interrupt it (the `W` key cancels the current speech but also triggers a new announcement).

#### Orientation Quiz Logic
The quiz checks if the player's arrow key direction matches the **general cardinal direction** from goal to start (using `Math.sign`). On diagonal start/goal pairs (e.g., start at A,1 and goal at D,4), both North and West would be partially correct. The current logic accepts either axis independently, making the quiz easier than intended.

#### Builder `setupBuilder()` Called Only Once
`builderSetupDone` flag prevents re-attaching event listeners. This means if a teacher opens the builder, goes back to the menu, then opens it again, the size dropdown change event **will not fire** because listeners were already set up for the original size selector. Grid size changes after the first builder session are handled correctly only because the `change` event was attached on first open.

#### Move-Limit Feature Has No UI Toggle
`moveLimitEnabled = false` and `moveLimit = 0` are hardcoded in `game_core.js`. Teachers cannot enable this without editing the source code. A planned menu option was not yet implemented.

### 🟢 Minor / Cosmetic

#### Coordinate Labels in Builder Are Partially Cut Off
On small cell sizes (large grids like 10×10 in the builder), the `coord-label` span (e.g., `J,10`) may overflow the cell boundary. The label uses `font-size: 0.55rem` which is readable on large cells but invisible on small ones.

#### `builderActive` Variable Is Declared But Never Used
`let builderActive = false` in `game_core.js` is a leftover from an earlier design. It has no effect on any logic.

#### Completion Sound Plays Before Quiz
`playWin()` fires immediately when the player steps on the goal, but the quiz screen only shows 1.5 seconds later. The completion fanfare (`completion.wav`) will play while the game is still technically in `PLAYING` state. Minor but the audio/state timing is slightly off.

#### Recommended Treasure Order Is Greedy, Not Optimal
The start-of-game recommended collection order uses a greedy nearest-neighbor algorithm (always go to the closest uncollected treasure). For mazes where walls make the "nearest" treasure Manhattan-wise actually a long detour, this recommendation can be suboptimal or even misleading.

---

## Quick Reference — All Keyboard Shortcuts

### Main Menu
| Key | Action |
|---|---|
| `↑` / `↓` | Navigate menu options |
| `←` / `→` | Change Visual Mode or Language (when on those options) |
| `Enter` | Select option |
| `R` | Open Rules screen |

### In-Game (PLAYING state)
| Key | Action |
|---|---|
| `↑` `↓` `←` `→` | Move player North/South/West/East |
| `W` | Where Am I? (coordinates + distance + nearest treasure) |
| `P` | Path Replay (read back all moves taken) |
| `V` | Cycle visual mode (FULL → WIREFRAME → PITCH BLACK) |
| `Esc` | Return to main menu |

### Maze Builder
| Key | Action |
|---|---|
| `↑` `↓` `←` `→` | Move keyboard cursor cell by cell |
| `Space` | Cycle cell type (path → wall → start → goal → treasure → trap → landmark) |
| `Esc` | Back to main menu |

### Orientation Quiz
| Key | Action |
|---|---|
| `↑` `↓` `←` `→` | Submit direction answer |

### Game Over
| Key | Action |
|---|---|
| `Enter` | Return to main menu |