# EchoSteps: A Sound-Based Maze Navigation Game

## 🌍 The Cause: Navigating a Visually Centric World
For visually impaired children, independent mobility is a profound daily challenge. Navigation relies on **Orientation and Mobility (O&M)** skills — the ability to know where you are in space and how to safely move to a destination.

EchoSteps is a **pre-mobility O&M training tool** disguised as a children's game. It trains spatial awareness, cognitive mapping, hazard detection, and multi-target memory — all through sound.

---

## 🎮 Game Modes

### Classic Mode
Navigate through progressively harder mazes (4×4 → 10×10). Audio cues guide you — correct path music plays when moving toward the goal, wrong path music when moving away.

### Random Maze
A brand-new, algorithmically generated maze every time. Choose your difficulty: Easy (5×5), Medium (7×7), Hard (9×9), or Expert (10×10). Start and goal positions are randomized and announced aloud.

### Treasure Hunt
Find all hidden treasures scattered through the maze before reaching the goal. Treasures emit proximity audio — soft tones that get louder as you approach. Watch out for traps that reset you to the start!

### Maze Builder (For Teachers)
A visual point-and-click editor for O&M instructors to create custom mazes for their students. Place walls, paths, start/goal, treasures, and traps. Share mazes with other teachers via JSON export.

---

## 🚀 Key Innovations

### 1. Named Coordinate Grid (A,1 – J,10)
Every cell has a unique name. Your position is spoken after every move. Press `W` to hear "You are at C, 4" at any time. This trains absolute spatial anchoring — the same skill used when thinking "I'm at the corner of 3rd and Main."

### 2. Randomized Start & Goal
No more memorizing "go down-right." Every game places you at a random position and announces the goal's coordinates. You must mentally plan a route every time.

### 3. Teacher's Maze Builder Platform
Transforms the game from a fixed product into a curriculum design platform. Teachers create mazes that mirror real environments, share them as JSON, and progressively increase difficulty.

### 4. Treasure Hunt with Proximity Audio & Traps
Multi-target collection trains spatial memory for multiple locations simultaneously. Traps teach hazard awareness. Proximity audio trains active listening and distance estimation.

> See [innovation_document.md](innovation_document.md) for detailed academic justifications.

---

## 📚 Scientific Foundation & Recommended Reading

1. **Cognitive Maps in Blind Navigation**: [Spatial learning via virtual environments (NIH)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3680674/)
2. **Audio Games for O&M**: [Impact on spatial awareness (NIH)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8434233/)
3. **Human Echolocation**: [Current Biology](https://www.cell.com/current-biology/pdf/S0960-9822(21)00405-5.pdf)
4. **Inclusive Game Design**: [ACM Digital Library](https://dl.acm.org/doi/10.1145/3308561.3353796)

---

## 💻 Technical Architecture

- **Backend**: Python/Flask serves HTML and exposes REST APIs:
  - `/api/levels` — classic hardcoded levels
  - `/api/generate?size=7&difficulty=medium&treasures=3&traps=2` — random maze generation
  - `/api/validate` (POST) — validates teacher-built mazes via BFS
- **Frontend**: Vanilla JavaScript with Web Audio API for spatial sound synthesis
- **Maze Generation**: Randomized DFS algorithm with difficulty-controlled path density

### System Requirements
- Python 3.10+
- Modern Web Browser (Chrome or Edge recommended)
- **Headphones highly recommended** for spatial audio

### Installation & Setup
```bash
pip install -r requirements.txt
python app.py
# Open http://127.0.0.1:5000
```

### Controls
| Key | Action |
|-----|--------|
| Arrow Keys | Navigate menu / Move in maze |
| Enter | Select menu option |
| W | "Where Am I?" — announces current coordinate |
| V | Toggle visuals (Full / Wireframe / Pitch Black) |
| Esc | Return to menu / Go back |

### Sound Design (Web Audio API — Replaceable)
All game sounds are generated programmatically. To replace with custom audio files:

| Sound | Function | Replacement File |
|-------|----------|-----------------|
| Treasure collected | `playTreasureChime()` | `treasure_chime.wav` |
| Trap activated | `playTrapBuzzer()` | `trap_buzzer.wav` |
| Treasure nearby | `playTreasureProximity(dist)` | `treasure_ambient.wav` |

---

## 👥 Team
- Krish Dave (IMT2022043)
- Pratham Chawdhry (IMT2022068)
- Aaditya Joshi (IMT2022092)
- Rahul Mukundhan (IMT2022518)

*Course: An Introduction to Accessibility in the Global South*