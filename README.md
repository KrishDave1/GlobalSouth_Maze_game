# Audio Maze Accessibility Game

Audio Maze is an accessible, web-based maze navigation game specifically engineered for the blind and visually impaired. By prioritizing pure auditory feedback loops, keyboard interactivity, and high-contrast logic, the game allows users to traverse spatial grids natively without the need to perceive visual obstacles on the screen.

## Core Features

- Auditory Navigation: Operates completely through adaptive spatial sound cues (Correct Path, Wrong Path, Wall Thud, and Intersections) using the Web Audio API. 
- Speech Synthesis Integration: Contextual in-game announcements and menu interactions are seamlessly spoken via the browser's native Text-to-Speech API.
- Progression Scaling: Dynamically loads and escalates matrix difficulty from 4x4 up to 10x10 grids upon successful completion of a level.
- Strict Blind Mode: The visual canvas defaults to mathematically transparent (Blind Mode) so LCD angle leaks or high-contrast screen renders do not distract test operators. Visuals can be toggled via keyboard for sighted test developers.
- Minimal Python Architecture: Combines a lightweight Python (Flask) backend server with an optimized vanilla JavaScript browser runtime for zero-latency keystroke logic.

## Technical Architecture

The application implements a Hybrid Pattern:
- Backend: Flask serves the native HTML structure and strictly isolates the matrix blueprints (`settings.py`), exporting the mathematical array states via a single cohesive REST API (`/api/levels`).
- Frontend: Vanilla JavaScript natively handles the complex geometric computations (e.g. A* Distance mapping). It binds directly to the DOM's event listeners, allowing Arrow Keys to fetch immediate local `Audio()` objects to circumvent browser loop latency constraints.

## System Requirements

- Python 3.10+
- Modern Web Browser (Microsoft Edge or Google Chrome recommended)
- Audio speakers or headphones 

## Installation & Setup

1. Create and activate a Virtual Environment.
2. Install the lightweight Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   python app.py
   ```
4. Open your web browser and navigate to the default Flask host:
   ```text
   http://127.0.0.1:5000
   ```

## Accessibility Controls

Upon loading the browser, you must issue one physical interaction (e.g., Left Click) anywhere on the window to securely unlock cross-origin audio autoplay protocols.

- Arrow Keys: In Menus, cycle between Play Game and Visual Settings. In Game, move your mathematical cursor Up, Down, Left, or Right.
- Enter Key: Execute your current menu selection.
- V Key (In-Game): Toggle Developer Visuals ON or OFF.
- Esc Key (In-Game): Abort the active logic loop and return to the main menu.