# EchoSteps — Corrected Presentation Content (15 Slides, ~25 min)

> **Corrections applied based on Pratham's feedback:**
> - Orientation Quiz removed as dedicated slide (it exists in code but de-emphasized)
> - Hindi = Indian accent placeholder, NOT full multilingual support
> - Treasure Hunt fully rewritten — sequential targeting, hidden goal, traps disappear
> - All 7 sound files + Web Audio synth sounds properly listed
> - Maze Builder refocused on accessibility for visually impaired users
> - Iterative Design restructured: Ma'am → Sir → Ma'am with specific changes
> - Future Work backed by research papers (AltCanvas, ARIA grid, Blockly, MIT)
> - Start/end audio announcements now mentioned

---

## Slide 1 — Title

### Content
```
EchoSteps
A Sound-Based Maze Navigation Game

Pre-Mobility Orientation & Mobility Training Through Ludic Game Design

Team:
  Krish Dave (IMT2022043)
  Pratham Chawdhry (IMT2022068)
  Aaditya Joshi (IMT2022092)
  Rahul Mukundhan (IMT2022518)

Course: An Introduction to Accessibility in the Global South
```

### 📸 Image: Screenshot of EchoSteps main menu (dark theme, all 7 menu options visible)

---

## Slide 2 — Motivation: The Problem

### Content
```
Why This Project?

In many Global South communities:
  • Limited access to O&M (Orientation & Mobility) instructors
  • WHO: fewer than 1 trained instructor per 10,000 visually 
    impaired people in developing nations
  • O&M training is expensive, urban-centric, not scalable

Visually impaired children struggle with:
  • Building mental maps of spaces without seeing them
  • Navigating independently without a sighted guide
  • Understanding spatial relationships
    ("the bathroom is east of the classroom")

Existing digital solutions fall short:
  • Screen readers → passive, not spatial
  • GPS apps → give turn-by-turn, don't build mental maps
  • Audio games → fixed layouts, no teacher control, anonymous grids,
    no awareness of surroundings
```

### 📸 Image: Statistics infographic — "2.2B global, 12M India, 85% in Global South" (WHO, 2019)

---

## Slide 3 — Understanding Visual Impairment & O&M

### Content
```
Understanding the Challenge

Orientation & Mobility (O&M):
  Teaches blind people WHERE they are (orientation)
  and HOW to get where they want to go (mobility)

Two Levels of Spatial Knowledge:

  Route-Level (fragile):
    "Turn left at the fountain, go straight, turn right at the door"
    → Sequential memory. Breaks if one landmark changes.

  Survey-Level (robust):                         ← OUR GOAL
    "The cafeteria is north, the bathroom is east"
    → Mental bird's-eye map. Allows novel route planning.

The Core Problem:
  Sighted children passively absorb survey-level maps through vision.
  Blind children must ACTIVELY construct them through sequential
  exploration — a process that is cognitively expensive and
  rarely trained digitally.

  → EchoSteps trains the transition from route-level to survey-level
```

### 📸 Image: Side-by-side diagram — Route-Level (linear arrows) vs. Survey-Level (overhead grid with labeled landmarks). Arrow: "EchoSteps trains this →"

---

## Slide 4 — Real-World Challenges & How EchoSteps Simulates Them

### Content
```
Challenges Faced by Visually Impaired People
& How EchoSteps Addresses Each One

┌──────────────────────────────┬────────────────────────────────┬──────────────────────────┐
│ Real-World Challenge         │ How EchoSteps Simulates It     │ Skill Learned            │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "Where am I right now?"      │ Named coordinates announced    │ Absolute spatial          │
│ No visual landmarks to       │ after every move:              │ anchoring — knowing       │
│ orient from                  │ "Column C, row 3"              │ your position in space    │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "Which direction am I        │ Compass direction on every     │ Cardinal orientation      │
│ facing / moving?"            │ move: "Moved North"            │ — building a mental       │
│                              │                                │ compass                  │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "How do I get to a place     │ Music changes: calm when       │ Active audio-based        │
│ I can't see?"                │ approaching target, tense      │ wayfinding — using        │
│                              │ when moving away               │ sound to navigate         │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "I need to visit multiple    │ Treasure Hunt: sequential      │ Multi-target spatial      │
│ places (classroom, canteen,  │ named targets, each with a     │ memory — tracking         │
│ bathroom)"                   │ distinct sound to follow       │ multiple destinations     │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "There are dangers I can't   │ Traps with proximity warning   │ Hazard awareness —        │
│ see (stairs, roads,          │ buzz. Stepping on trap resets   │ stop, listen, then        │
│ obstacles)"                  │ you to start                   │ move cautiously           │
├──────────────────────────────┼────────────────────────────────┼──────────────────────────┤
│ "I'm in a new place I've     │ Randomized mazes — layout      │ Re-orientation —          │
│ never been to before"        │ changes every session, start   │ adapting to unfamiliar    │
│                              │ and goal are never the same    │ environments              │
└──────────────────────────────┴────────────────────────────────┴──────────────────────────┘

Every game mechanic maps directly to a real mobility challenge.
EchoSteps is pre-mobility training disguised as play.
```

### 📸 Image: None needed — the table IS the visual

---

## Slide 5 — Target Audience

### Content
```
Who Is This For?

Players:
  • Visually impaired children, ages 8–16
  • Critical developmental window for spatial cognition
  • Both totally blind and low-vision children

Teachers / Caregivers:
  • O&M instructors designing custom training mazes
  • Parents and NGO workers — no special training needed
  • Visually impaired teachers — builder is fully keyboard-accessible
    with TTS announcements on every cell

Prevalence:
  • ~2.2 billion globally with vision impairment (WHO, 2019)
  • ~12 million in India alone
  • 85% of visually impaired people live in the Global South
  • O&M training available primarily in urban centers

Zero Added Cost:
  • Runs in any browser (Chrome/Edge recommended)
  • Only requires headphones — no special hardware
  • No internet needed for gameplay after first load

Source: WHO World Report on Vision, 2019
```

### 📸 Image: None needed — text-only slide

---

## Slide 6 — Objectives

### Content
```
Objectives of EchoSteps

1. Teach spatial awareness
   → Named coordinate grid (A,1 – J,10) + compass directions
   → Start and goal positions announced through audio at game start

2. Train survey-level cognitive mapping
   → Randomized start/goal — no memorization possible
   → Music dynamically points toward the current target

3. Build multi-target spatial memory
   → Treasure Hunt: sequential targets with proximity audio cues
   → Each treasure has a distinct sound identity

4. Enable teacher-driven curriculum design
   → Maze Builder: fully accessible to blind users via keyboard + TTS
   → JSON sharing for curriculum exchange

5. Provide built-in assessment
   → Move count + wall bump tracking + path replay
   → Score formula rewards efficiency and obstacle awareness

Design Philosophy:
  🎮  Ludic-first — a game, not a test
  💰  Zero added cost — browser + headphones only
  👶  Children-first — encouraging TTS, fun sounds, named treasures
```

### 📸 Image: None needed — text-only slide

---

## Slide 7 — Our Solution: EchoSteps at a Glance

### Content
```
EchoSteps: The Solution

A browser-based, audio-first maze game that doubles
as a pre-mobility O&M training platform.

4 Game Modes:
  🎮 Classic Mode   — 7 progressive levels (4×4 → 10×10)
                       Directional music guides toward goal
  🎲 Random Maze    — New maze every play, randomized start/goal
                       Start + goal announced via TTS
  💎 Treasure Hunt  — Sequential named treasures with proximity audio
                       Traps that reset you, hidden goal
  🛠️ Maze Builder   — Teachers create custom mazes
                       Fully keyboard-accessible for blind users
                       Share via JSON

Audio System (Hybrid):
  7 pre-recorded sound files:
    correct.mp3, wrong.mp3, thud.mp3, intersection.wav,
    completion.wav, falling.mp3, received.mp3
  + Web Audio API synthesized sounds:
    5 distinct treasure chimes, trap buzzer, proximity tones,
    landmark chime

Tech: Python/Flask + Vanilla JS + Web Audio API + Speech Synthesis
Zero cost. No database. No internet for gameplay.
```

### 📸 Image: Screenshot of main menu (7 options: Classic, Random, Treasure Hunt, Builder, Visuals, Language, Move Limit)

---

## Slide 8 — How the Game Works

### Content
```
How It Works

Audio Announcements at Game Start:
  "You start at column C, row 4. The goal is at column G, row 8.
   Go find it!"
  → Both positions announced through TTS before play begins

The Coordinate System:
  Every cell = Column Letter (A–J) + Row Number (1–10)
  Position + compass direction spoken after EVERY move:
  → "Moved North. Now at column C, row 3."

Audio Feedback (7 sound files + synthesis):
  ✅ Moving toward target  → correct.mp3 (calm loop)
  ❌ Moving away from target → wrong.mp3 (tense loop)
  🧱 Hitting a wall         → thud.mp3
  🔀 At intersection        → intersection.wav (3+ open paths)
  🎉 Level complete         → completion.wav
  📦 Treasure collected     → received.mp3 + type-specific chime
  ⬇️ Trap triggered         → falling.mp3 + synthesized buzz

Spatial Awareness Keys:
  [W] Where Am I? — position + current target + treasures collected
  [P] Path Replay — full compass move history read aloud
  [R] Remaining Treasures — names of uncollected treasures
```

### 📸 Image: None needed — text-only slide. Speaker demonstrates audio live.

---

## Slide 9 — Treasure Hunt: Sequential Target Tracking

### Content
```
💎 Treasure Hunt Mode

How It Actually Works:
  • Treasures are given to player ONE AT A TIME in sequence
  • BFS-computed optimal order: nearest first from current position
  • Music dynamically re-targets to the current active treasure
  • Goal is HIDDEN until ALL treasures are collected
  • After last treasure: "All treasures found! The exit is now at
    column G, row 7. Follow the music to escape!"

Named Treasures (each with a distinct sound):
  Gold coin  → received.mp3 + synthesized bell chime
  Silver key → received.mp3 + synthesized triangle chime
  Ruby       → received.mp3 + deep sine hum
  Emerald    → received.mp3 + triple triangle chime

Proximity Audio:
  When within 3 cells of active treasure → its tone pulses
  Volume scales with 1/distance — closer = louder

Traps:
  • falling.mp3 plays + synthesized dual-oscillator buzz
  • Player reset to start
  • Trap DISAPPEARS after triggering (one-time hazard)
  • Proximity warning buzz when 1 cell away
  • "You fell through a trap hole! Landed back at start.
     The trap is now gone."

What This Trains:
  → Active listening and sound-based distance estimation
  → Sequential spatial memory (remembering where you've been)
  → Hazard awareness — stop and listen before moving
```

### 📸 Image: Screenshot of Treasure Hunt in play — HUD showing "💎 1/3", player dot, active treasure cell glowing

---

## Slide 10 — Maze Builder: Accessible to Visually Impaired Users

### Content
```
🛠️ Maze Builder — Designed for Blind Users Too

The key question: Can a visually impaired teacher build a maze?

3 Fully Accessible Input Modes:

  ⌨️ Keyboard Navigation (primary accessibility mode):
    • Arrow keys move a cursor cell-by-cell through the grid
    • On EVERY cursor move, TTS announces:
      "Column B, row 3. wall." / "Column C, row 4. treasure."
    • Space bar cycles cell type:
      path → wall → start → goal → treasure → trap → landmark
    • No mouse needed at all

  📝 Text Commands (screen-reader friendly):
    Type commands in a text area:
    "WALL C4"    "TREASURE E7 GOLD-COIN"
    "TRAP B2"    "LANDMARK D3 FOUNTAIN"
    "START A1"   "GOAL E5"

  🖱️ Mouse Click (for sighted teachers):
    Select tool from toolbar, click cells

Accessibility Features:
  • ARIA live region — all cell changes announced to screen readers
  • Validation result spoken via TTS:
    "Maze is valid. Estimated 12+ moves to complete."
  • Grid summary shown after validation:
    "Treasures: 2 | Traps: 1 | Landmarks: 1"
  • Copy/Load JSON — share mazes via WhatsApp/email

Research backing:
  "Blind spatial cognition works through relational context,
   not absolute position" — AltCanvas (Stanford, ASSETS '24)
```

### 📸 Image: Screenshot of Maze Builder — showing keyboard cursor (white outline), coordinate labels, toolbar, action buttons

---

## Slide 11 — Iterative Design: 3 Feedback Cycles

### Content
```
How Feedback Changed Our Project

━━━ Iteration 1: Ma'am's Feedback ━━━
  Problem: Original concept had a "sonar" button, fixed start/goal,
           no coordinate system
  Feedback: "The game needs to be more than just audio.
             Think about how blind children actually learn spatial awareness."
  → Changed: Added named coordinate grid (A,1 – J,10)
  → Changed: Added compass direction announcements (North/South/East/West)

━━━ Iteration 2: Sir's Feedback ━━━
  Problem: Game was a maze but didn't connect to O&M theory
  Feedback: "Before ludic game design, understand day-to-day mobility.
             What is spatial awareness? How do they navigate?
             Why should children play this?"
  → Changed: Grounded design in O&M literature (route vs survey level)
  → Changed: Added randomized start/goal to prevent memorization
  → Changed: Designed Maze Builder as a teacher platform, not just a game
  → Changed: Added Treasure Hunt with sequential targets and hazard awareness

━━━ Iteration 3: Ma'am's Feedback + Blind User Testing ━━━
  Blind user feedback:
    "Make it children-friendly"
    "Certain sounds should promote, certain should reset"
    "Need awareness of surrounding audio cues"
  → Changed: Named treasures (Gold coin, Silver key, Ruby)
             instead of anonymous items
  → Changed: Distinct sounds per treasure type for sound discrimination
  → Changed: Traps disappear after triggering (fairness)
  → Changed: Proximity audio for both treasures and traps
  → Changed: Made Maze Builder keyboard-accessible with TTS on every cell

Final Product: 3 game modes + accessible builder + 7 sound files
               + synthesized audio + coordinate system + path replay
```

### 📸 Image: None needed — text-only slide. The structure tells the story.

---

## Slide 12 — What Makes Us Different

### Content
```
How EchoSteps Differs from Existing Audio Games for the Blind

┌─────────────────────┬────────────────────┬──────────────────────┐
│ Feature             │ Existing Games     │ EchoSteps            │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Position Awareness  │ "You moved right"  │ "Column C, row 3"    │
│                     │ (relative only)    │ (absolute + compass) │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Maze Layout         │ Fixed, memorizable │ Randomized every     │
│                     │                    │ session              │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Audio Feedback      │ Generic beeps      │ 7 files + 10 synth   │
│                     │                    │ sounds, each distinct │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Game Objective      │ Reach the exit     │ Sequential treasure  │
│                     │                    │ hunt + traps          │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Teacher Control     │ None               │ Full maze builder    │
│                     │                    │ with JSON sharing     │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Accessibility of    │ N/A                │ Keyboard + TTS +     │
│ the builder itself  │                    │ text commands         │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Spatial Training    │ Route-level only   │ Route → Survey level │
│                     │                    │ transition            │
├─────────────────────┼────────────────────┼──────────────────────┤
│ Cost                │ Often paid apps    │ Zero — browser only  │
└─────────────────────┴────────────────────┴──────────────────────┘
```

### 📸 Image: None needed — the comparison table IS the visual

---

## Slide 13 — Live Demo

### Content
```
🎮 Live Demo
```

### Demo Script (5 minutes):

| # | What to Do | Time |
|---|---|---|
| 1 | Show main menu. Navigate with arrows. Show Language toggle. | 30s |
| 2 | Classic Mode (4×4). Move steps. Listen to start announcement, compass, coordinates. Press W. Press P. | 1.5 min |
| 3 | Treasure Hunt (5×5). Hear sequential target announcement. Walk toward active treasure — hear proximity audio. Collect it. Hear next target. Step on trap — hear falling sound + reset. | 2 min |
| 4 | Maze Builder. Show keyboard cursor + TTS. Place walls with Space. Show text commands. Validate. Copy JSON. | 1 min |

> **Engagement:** Ask a volunteer to try with headphones and eyes closed.

### 📸 Image: None — live browser demo

---

## Slide 14 — Limitations, Learnings & Future Work

### Content
```
Honest Assessment

Known Limitations:
  • Proximity audio uses Manhattan distance, not walkable path
    — can mislead when walls block the direct route
  • Indian accent TTS depends on OS voice availability
  • Multiple nearby treasures can overlap audio on small mazes
  • Builder grid has 25+ cells = many tab stops for screen readers
    (needs ARIA grid pattern — see Future Work)

What We Learned:
  • Children respond far more to NAMED treasures ("Gold coin!")
    than anonymous beeps
  • Sequential targeting (one at a time) is less overwhelming
    than showing all treasures at once
  • The teacher as co-designer changes the product paradigm
  • Pre-mobility spatial awareness must come BEFORE ludic design

Future Work (Research-Backed):
  1. ARIA Grid Pattern (WAI-ARIA) — single tabindex="0" container
     with internal arrow-key navigation. Eliminates 25+ tab stops.
     Currently the most urgent accessibility fix.
     → Ref: Meta ARIA Grid Pattern

  2. Navigate vs Edit Mode — prevent accidental cell changes while
     exploring the grid. Separate exploration from editing.
     → Ref: Blockly Accessibility (arXiv 2025)

  3. Grid Summary + Region Jumps — announce grid overview on open
     ("5×5, 3 walls, 1 treasure"). Jump to goal/treasure by hotkey.
     → Ref: Rich Screen Reader Experiences (MIT, EuroVis '22)

  4. Neighbour Context Announcements — each cell focus announces
     its 4 neighbours: "North: wall, East: path, South: treasure"
     → Ref: AltCanvas (Stanford, ASSETS '24)

  5. Haptic feedback via navigator.vibrate() for mobile devices
```

### 📸 Image: None needed — text-only slide

---

## Slide 15 — Thank You

### Content
```
Thank You

Special Thanks:
  • [Professor name] — for grounding us in O&M theory
  • [TA name] — for "why should children play this?"
  • [Blind testers] — for "make it children-friendly" and
    "certain sounds should promote, certain should reset"

GitHub: github.com/aadityajoshi205/Global_Maze_game

"EchoSteps is not just a game — it is a pre-mobility
 orientation and mobility training tool disguised
 as a children's adventure."
```

### 📸 Image: None needed — clean closing slide

---

## Visual Asset Summary

Only **6 slides** need images:

| Slide | What Image | How to Get |
|---|---|---|
| 1 (Title) | Main menu screenshot | Run app → screenshot |
| 2 (Motivation) | Statistics infographic (2.2B / 12M / 85%) | Create in Canva/PPT |
| 3 (Understanding O&M) | Route vs Survey diagram | Create in PPT — arrows vs grid |
| 7 (Solution) | Main menu showing all 7 options | Run app → screenshot |
| 9 (Treasure Hunt) | Treasure Hunt gameplay with HUD | Play game → screenshot |
| 10 (Maze Builder) | Builder with keyboard cursor visible | Open builder → screenshot |

Slides 4, 5, 6, 8, 11, 12, 13, 14, 15 = **NO images** (text-only, cleaner)