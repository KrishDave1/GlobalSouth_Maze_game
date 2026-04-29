# EchoSteps: A Sound-Based Maze Navigation Game

## 🌍 The Cause: Navigating a Visually Centric World
For the visually impaired, independent mobility is a profound daily challenge. Navigation relies heavily on **Orientation and Mobility (O&M)** skills—the ability to know where you are in space and how to safely move to your desired destination. 

### Day-to-Day Mobility Challenges
1. **Spatial Awareness & Cognitive Mapping**: Sighted individuals passively build mental maps of environments through vision. Visually impaired individuals must actively construct these maps using sequential, non-visual cues, which is cognitively taxing.
2. **Hazard Detection vs. Global Orientation**: Traditional tools like the white cane or guide dogs are excellent for immediate local hazard avoidance (detecting a step or a wall in front of you). However, they do not inherently provide global orientation (understanding the layout of a building or a neighborhood).
3. **The Risk of Exploration**: Learning a new route or exploring an unfamiliar space carries real physical risks. There are few safe, controlled environments where a visually impaired person can practice spatial mapping and echolocation without the fear of injury or disorientation.

---

## 🚀 How EchoSteps Innovates on Current Practices
Most digital accessibility solutions rely on screen readers or turn-by-turn GPS navigation (e.g., "Turn left in 10 meters"). While useful, these are **passive systems**. They instruct rather than empower, leading to a reliance on the device rather than the development of the user's own spatial cognitive skills.

**EchoSteps** shifts this paradigm:
* **Active Echolocation Simulation**: Instead of explicitly telling the user where to go, EchoSteps uses the Web Audio API to mimic real-world echolocation. Walls emit dull, thumping sounds that increase in proximity, while open paths sound clear. This forces the user to actively listen and build a mental map.
* **Transferable Cognitive Mapping**: By navigating virtual mazes using 3D audio cues, users practice the exact cognitive processes required for real-world spatial mapping. Research indicates that spatial knowledge acquired through virtual audio environments can successfully transfer to real-life navigation.
* **Risk-Free Exploration**: It provides a perfectly safe sandbox to practice orientation skills, make mistakes, and learn to re-orient oneself—a crucial aspect of O&M training.

---

## 🎮 Ludic Design: A Game, Not Just a Lesson
While EchoSteps serves a profound educational and rehabilitative purpose, it is fundamentally designed using **Ludic Game Design** principles. It is a game first.

* **Agency and Choice**: The player is not on rails. They must make active decisions at intersections based on auditory clues, providing a sense of autonomy and achievement.
* **Progression and Flow**: The game scales dynamically from simple 4x4 grids to complex 10x10 matrices. This matches the player's increasing skill level, keeping them in the "flow state" where the challenge perfectly meets their ability.
* **Atmosphere and Immersion**: Sound is not just functional; it is atmospheric. The tension of finding the goal, the satisfaction of the musical cue getting sharper as you approach the exit, and the immersive 360-degree soundscape make it an engaging experience, not a sterile medical test.
* **Inclusivity via "Blindfold Mode"**: Sighted users can play the game purely through audio, creating a shared gaming experience that bridges the gap between sighted and visually impaired communities.

---

## 📚 Scientific Foundation & Recommended Reading
Our project is grounded in ongoing research regarding audio games, spatial awareness, and multimodal rehabilitation. Here are key articles and papers for deeper understanding:

1. **Audio-based Environment Simulator (AbES)**: Research from Harvard Medical School demonstrating how blind individuals build detailed mental maps of spaces using virtual environments before visiting them physically.
   * *Reading*: [Spatial learning of an indoor environment via virtual environments (NIH)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3680674/)
2. **Audio Games for O&M Training**: Studies on how immersive technologies (binaural and ambisonic sound) allow users to transfer virtual navigation skills to real-world mobility.
   * *Reading*: [The impact of audio games on the spatial awareness of visually impaired people](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8434233/)
3. **Echolocation and the Brain**: Understanding how the human brain processes sound to navigate space, and how gamification can accelerate this learning.
   * *Reading*: [Human Echolocation (Current Biology)](https://www.cell.com/current-biology/pdf/S0960-9822(21)00405-5.pdf)
4. **Inclusive Game Design**: Exploring the balance between accessibility and playability in modern digital games.
   * *Reading*: [Designing Audio Games for Blind People (ACM Digital Library)](https://dl.acm.org/doi/10.1145/3308561.3353796)

---

## 💻 Technical Architecture
The application implements a Hybrid Pattern for zero-latency gameplay:
* **Backend**: Flask serves the native HTML structure and isolates the matrix blueprints (`settings.py`), exporting the mathematical array states via a REST API.
* **Frontend**: Vanilla JavaScript natively handles complex geometric computations. It binds directly to the DOM's event listeners, utilizing the Web Audio API for 360-degree spatial sound environments.

### System Requirements
* Python 3.10+
* Modern Web Browser (Microsoft Edge or Chrome recommended)
* **Audio speakers or headphones (Headphones highly recommended for 3D spatial mapping)**

### Installation & Setup
1. Create and activate a Virtual Environment.
2. Install the lightweight Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   python app.py
   ```
4. Open your web browser: `http://127.0.0.1:5000`

### Accessibility Controls
* **Arrow Keys**: Move mathematical cursor Up, Down, Left, or Right.
* **Enter Key / Spacebar**: "Sonar" pulse to send out an echolocation ping.
* **V Key (In-Game)**: Toggle Developer Visuals ON or OFF (Strict Blind Mode defaults to ON).
* **Esc Key (In-Game)**: Abort and return to main menu.