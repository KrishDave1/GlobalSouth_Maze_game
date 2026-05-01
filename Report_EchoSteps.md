Report: Ludic Design Project
An Introduction to Accessibility in the Global South
Krish Dave - IMT2022043
Pratham Chawdhry - IMT2022068
Aaditya Joshi - IMT2022092
Rahul Mukundhan - IMT2022518

Motivation

In many Global South communities, visually impaired individuals—particularly children—face compounded and systemic challenges. There is a severe and persistent lack of access to Orientation & Mobility (O&M) instructors, an urban-centric and cost-prohibitive training infrastructure, and a lack of scalable, accessible solutions. According to the World Health Organization's World Report on Vision (2019), approximately 2.2 billion people globally live with vision impairment. In India alone, this number is estimated at 12 million. Crucially, 85% of visually impaired individuals reside in the Global South, yet there is fewer than 1 trained O&M instructor per 10,000 visually impaired people in developing nations.

This scarcity creates a developmental bottleneck. Visually impaired children struggle significantly with building mental maps of spaces without seeing them, navigating independently without a sighted guide, and understanding abstract spatial relationships (e.g., conceptualizing that "the bathroom is east of the classroom"). Without early spatial cognition training, these children often develop an over-reliance on caregivers, leading to reduced independence, lower self-confidence, and restricted participation in social and educational activities.

Existing digital solutions fall critically short in addressing these developmental needs. Screen readers are inherently passive and linear, offering no spatial context. GPS applications provide turn-by-turn navigation ("route-level" instructions) but fail to help users build a mental map of their surroundings. Furthermore, commercially available audio games often feature fixed layouts, generic beeps, anonymous grid coordinates, and zero teacher control. They do not simulate the real-world cognitive load of spatial mapping. 

This profound gap motivated the development of **EchoSteps**, a low-cost, browser-based, audio-first maze game that doubles as a pre-mobility O&M training platform. The game was conceived with three driving values:
1. **Zero Cost and High Accessibility**: EchoSteps runs in any standard browser (like Chrome or Edge), requires only basic headphones, and functions entirely offline after the first load. This ensures it is economically and technologically viable in low-resource settings.
2. **Ludic-First Learning**: Instead of a dry, clinical test, EchoSteps is designed as an engaging game. It utilises encouraging Text-to-Speech (TTS), fun and distinct sound effects, and named treasures to ensure intrinsic motivation and sustained engagement from children.
3. **Cognitive Independence**: The ultimate goal is to create a system where spatial awareness training happens naturally through play, encouraging independence and transitioning players from fragile, step-by-step memory to robust, survey-level cognitive mapping.

Understanding Visual Impairment & O&M

Orientation & Mobility (O&M)
Orientation & Mobility is a foundational discipline for the visually impaired. It teaches individuals where they are in space (Orientation) and how to safely and efficiently move to their desired destination (Mobility).

Two Levels of Spatial Knowledge
Spatial knowledge acquisition can be categorised into two distinct levels:
- **Route-Level (Fragile):** This relies heavily on sequential, rote memory (e.g., "Walk 10 steps, turn left at the fountain, go straight, turn right at the door"). While useful for familiar paths, this knowledge is extremely fragile. If one landmark changes or is missed, the entire sequence breaks, leaving the individual lost.
- **Survey-Level (Robust):** This involves constructing a mental bird's-eye map of an environment (e.g., "The cafeteria is north of the library, and the bathroom is to the east"). This robust mapping allows for novel route planning, detours, and an absolute understanding of spatial relationships. Facilitating this transition is the primary cognitive goal of EchoSteps.

The Core Problem
Sighted children passively absorb survey-level maps through ambient vision. In stark contrast, blind children must actively construct these maps through sequential, tactile, and auditory exploration. This process is cognitively expensive, exhausting, and rarely trained effectively through digital means. EchoSteps simulates this active exploration, specifically training the transition from route-level to survey-level spatial understanding.

Target Audience
EchoSteps is optimally designed for two primary user groups:
- **Visually Impaired Children (Ages 8–16):** This represents a critical developmental window for spatial cognition and neuroplasticity. The game is suitable for both totally blind and low-vision children.
- **Teachers, Caregivers, and O&M Instructors:** The platform allows educators (including those who are visually impaired themselves) to design custom training mazes tailored to specific students' needs. It is also accessible for parents and NGO workers with no special technical training.

Core Features & Functionality

EchoSteps is built on a robust, accessible technical foundation, featuring a variety of systems designed to simulate real-world mobility challenges:

1. **Hybrid Audio System:** The game utilises a combination of 7 pre-recorded sound files and dynamic Web Audio API synthesized sounds. The pre-recorded files provide immediate, intuitive feedback: `correct.mp3` confirms the player is moving toward the target, `wrong.mp3` indicates moving away, `thud.mp3` plays upon hitting a wall, `intersection.wav` signals three or more open paths at the current cell, `completion.wav` announces level completion, `received.mp3` signifies a treasure has been collected, and `falling.mp3` indicates a trap has been triggered. The synthesized sounds complement these with 5 distinct treasure chimes, trap buzzers, proximity tones, and a dedicated landmark chime.
2. **Absolute Spatial Anchoring (Coordinate System):** After every single move, the player's position is announced using a named coordinate grid (e.g., "Column C, row 3").
3. **Cardinal Orientation:** The compass direction of movement is spoken after every step (e.g., "Moved North"), building a continuous mental compass.
4. **Dynamic Proximity Audio:** Music and sound effects dynamically respond to the player's position relative to their target. The music becomes calm when approaching the goal and tense when moving away. Items like treasures emit pulsing tones when the player is within 3 cells, with volume scaling inversely with distance.
5. **Spatial Awareness Keys:** 
   - `[W] Where Am I?`: Recalls current position, active target, and collected items.
   - `[P] Path Replay`: Reads aloud the full history of compass moves.
   - `[R] Remaining Treasures`: Lists uncollected items.
6. **Built-in Assessment Tracking:** The game tracks move counts, wall bumps, and replays, calculating a score that rewards efficiency and obstacle awareness over mere completion.

Current Game Modes and Settings

EchoSteps currently features four distinct, fully developed game modes, each targeting a specific cognitive skill, alongside global menu options for configuring Visuals and a Move Limit:

1. **Classic Mode:** A progressive campaign featuring 7 levels where the grid scales in complexity from 4x4 up to 10x10. Directional music guides the player toward a fixed goal, teaching basic navigation and cardinal directions.
2. **Random Maze Mode:** To prevent rote memorization and train true survey-level mapping, this mode procedurally generates a new maze layout and randomized start/goal positions for every single play session. Both the start and goal coordinates are clearly announced via TTS before play begins (e.g., "You start at column C, row 4. The goal is at column G, row 8. Go find it!").
3. **Treasure Hunt Mode:** This is the most complex mode, focusing on sequential target tracking and hazard awareness. 
   - **Sequential Targeting:** Treasures are presented one at a time. The system uses a Breadth-First Search (BFS) algorithm to compute the optimal order (nearest first). 
   - **Named Treasures:** Treasures have distinct identities and sounds (Gold Coin = bell chime, Silver Key = triangle chime, Ruby = deep sine hum, Emerald = triple triangle). 
   - **Hidden Goal & Traps:** The final exit is hidden until all treasures are collected, at which point the system announces: "All treasures found! The exit is now at column G, row 7. Follow the music to escape!" The maze also features traps that emit a warning buzz when 1 cell away. Triggering a trap plays a falling sound and resets the player to the start, but the trap then disappears to ensure fairness.
4. **Accessible Maze Builder:** A tool specifically for teachers to create custom curriculums. Crucially, it is fully accessible to visually impaired instructors.
   - **Keyboard Navigation:** Arrow keys move a cursor, and TTS announces the contents of every cell ("Column B, row 3. Wall."). The spacebar cycles through cell types in a consistent order: path, wall, start, goal, treasure, trap, and landmark.
   - **Text Commands:** Screen-reader friendly input supporting six specific commands: `WALL C4`, `TREASURE E7 GOLD-COIN`, `TRAP B2`, `LANDMARK D3 FOUNTAIN`, `START A1`, and `GOAL E5`.
   - **Mouse Click:** A visual interface for sighted users.
   - Finished mazes can be validated, triggering a TTS output such as: "Maze is valid. Estimated 12+ moves to complete." followed by a grid summary like "Treasures: 2 | Traps: 1 | Landmarks: 1". These custom mazes can then be shared as JSON files via email or WhatsApp.

Core Challenges Addressed by Gameplay

Every mechanic in EchoSteps maps directly to a real-world mobility challenge:
- *"Where am I right now?"* → Addressed by named coordinates.
- *"Which direction am I facing/moving?"* → Addressed by continuous compass announcements.
- *"How do I get to a place I can't see?"* → Addressed by dynamic, directional music.
- *"I need to visit multiple places (e.g., classroom, then canteen)."* → Addressed by Treasure Hunt mode's sequential targets.
- *"There are unseen dangers (e.g., stairs, roads)."* → Addressed by proximity-buzzing traps that require players to stop, listen, and redirect.
- *"I'm in a new, unfamiliar place."* → Addressed by Random Maze mode.

Iterative Design Approach

The development of EchoSteps was highly iterative, evolving through three structured phases based on continuous feedback from professors and blind user testing.

**Phase 1 - Initial Concept & Auditory Feedback**
Our original prototype was basic: it featured a "sonar" button, fixed start and goal positions, and no formal coordinate system. 
*Feedback:* Instructors noted that the game relied too heavily on generic audio and did not reflect how blind children learn spatial awareness.
*Refinements:* We introduced the named coordinate grid (A,1 – J,10) and cardinal compass direction announcements to provide absolute, rather than relative, spatial anchoring.

**Phase 2 - Grounding in O&M Theory**
While the game functioned as an audio maze, it lacked a theoretical foundation. The central critique was: "Why should children play this instead of just walking outside?"
*Refinements:* We restructured the design to explicitly train the transition from route to survey-level mapping. We introduced randomised start/goal positions to eliminate the possibility of rote memorisation. We also realised the importance of the instructor in the loop, leading to the creation of the Maze Builder. Finally, we added the Treasure Hunt mode to introduce hazard awareness and multi-target tracking.

**Phase 3 - Blind User Testing & Ludic Polish**
Direct feedback from blind users emphasized the need for a more "children-friendly" experience. They pointed out that certain sounds should actively promote progress, while others should clearly indicate failure or reset. They also needed better awareness of surrounding cues.
*Refinements:* We replaced anonymous "items" with distinctly named treasures (Gold Coin, Ruby) with unique sound profiles to aid sound discrimination. Traps were modified to disappear after being triggered to prevent frustration. We added proximity audio for both treasures and traps, giving players a sense of what was immediately around them. Finally, we completely overhauled the Maze Builder to make it fully keyboard-accessible with comprehensive TTS support.

What Makes Us Different

EchoSteps stands apart from existing audio games in several critical ways:
1. **Absolute vs. Relative Positioning:** Existing games say "You moved right." EchoSteps says "Column C, row 3, moved North."
2. **Dynamic Generation:** Existing games have fixed, memorizable layouts. EchoSteps is randomized every session.
3. **Rich Soundscape:** Existing games use generic beeps. EchoSteps uses a hybrid of 17 distinct sounds (7 files + 10 synth).
4. **Educator Empowerment:** Existing games offer no teacher control. EchoSteps features a fully accessible Maze Builder with JSON curriculum sharing.
5. **Cost:** EchoSteps is entirely free and requires zero specialized hardware.

Future Game Modes (Proposed Expansions)

To further expand the cognitive training potential of EchoSteps, we propose the development of several new game modes:

1. **City Simulator / Real-World Mapping Mode:** Expanding the grid to simulate real-world environments (e.g., navigating a school campus or crossing a street). This would introduce complex audio layers like traffic noise that indicates safe crossing times, or ambient sounds representing different shop types, pushing real-world scenario training.
2. **Memory Challenge (Cartographer Mode):** The player navigates a pre-built maze using only audio cues. Afterward, they must use the Maze Builder to reconstruct the maze from memory. This would provide intense, explicit training in building and retaining survey-level cognitive maps.
3. **Multiplayer Cooperative Race:** Two visually impaired players are placed in the same maze and must communicate verbally to find hidden buttons that open paths for each other, fostering social interaction and collaborative spatial problem-solving.
4. **Story Campaign (Adventure Mode):** Embedding the spatial challenges into a continuous, engaging narrative (e.g., navigating a haunted castle or a jungle) where plot progression depends on successful navigation, further enhancing the ludic, play-first philosophy.

Limitations and Technical Future Work

**Known Limitations:** 
- Proximity audio currently calculates volume based on Manhattan distance, which can occasionally mislead the player when thick walls block the direct walking route.
- Depending on the operating system, the Indian accent TTS can sometimes sound unnatural.
- In very small mazes, multiple nearby treasures can cause their audio cues to overlap.
- The Maze Builder grid currently presents too many individual tab stops for screen reader users, slowing down navigation.

**Future Work (Accessibility & Research-Backed Improvements):**
- **ARIA Grid Pattern:** Implementing a single `tabindex="0"` container with internal arrow-key navigation to eliminate excessive tab stops, adhering to W3C WAI-ARIA guidelines (Ref: Meta ARIA Grid Pattern).
- **Navigate vs. Edit Mode:** Separating grid exploration from editing to prevent accidental cell changes while a teacher is feeling out the maze (Ref: Blockly Accessibility, arXiv 2025).
- **Grid Summary & Region Jumps:** Announcing a high-level grid overview upon opening ("5x5 grid, 3 walls, 1 treasure") and allowing users to jump directly to landmarks via hotkeys (Ref: Rich Screen Reader Experiences, MIT, EuroVis '22).
- **Neighbour Context Announcements:** Allowing users to query a cell's immediate surroundings ("North: wall, East: path, South: treasure") without having to physically move there (Ref: AltCanvas, Stanford, ASSETS '24).
- **Haptic Feedback:** Integrating the `navigator.vibrate()` API to provide tactile feedback for wall bumps and trap triggers on mobile devices.

References
[1] World Health Organization, World Report on Vision, 2019.
[2] Meta ARIA Grid Pattern guidelines.
[3] AltCanvas: Blind spatial cognition works through relational context (Stanford, ASSETS '24).
[4] Blockly Accessibility (arXiv 2025).
[5] Rich Screen Reader Experiences (MIT, EuroVis '22).

Tools Used
Frontend: Vanilla JS, Web Audio API, Speech Synthesis API
Backend: Python, Flask
Documentation: Markdown
