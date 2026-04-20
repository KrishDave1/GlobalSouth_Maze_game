# Audio Maze (Global Maze Game)

An accessible, audio-first maze navigation game built with Python and Pygame. 
The "Audio Maze" is thoughtfully designed to be playable by visually impaired users, utilizing contextual audio cues and distance algorithms to guide the player from the start to the goal.

## 🎯 Features

- **Audio-Driven Navigation:** The game calculates your distance to the goal and dynamically changes the background audio based on whether you are moving closer ("correct" track) or further away ("wrong" track) from the destination.
- **Intersection Cues:** Plays a specific notification sound when the player arrives at a crossroad.
- **Thud Sounds:** Hitting a wall triggers an immediate thud sound for feedback.
- **Text-to-Speech Integration:** Uses `pyttsx3` to announce the elapsed time and your final score upon reaching the goal.
- **Progressive Difficulty Levels:** Seven distinct sizes to challenge your navigation: `4x4`, `5x5`, `6x6`, `7x7`, `8x8`, `9x9`, and `10x10`.
- **Visual Toggle Mode:** Toggle the visual display on or off (using the `v` key) to genuinely experience the game as a purely audio-based challenge.

## ⚙️ Requirements

- Python 3.x
- `pygame`
- `pyttsx3`

Install the required packages using pip:
```bash
pip install pygame pyttsx3
```

## 🚀 How to Play

Run the main script from your terminal. You can optionally provide a difficulty level:

```bash
python main.py [4x4|5x5|6x6|7x7|8x8|9x9|10x10]
```
*(If no level is provided, it defaults to **4x4**.)*

### Controls:
- **`↑` `↓` `←` `→` (Arrow Keys):** Move your player through the maze.
- **`V` Key:** Toggle visuals on/off. (Highly recommended to test your audio navigation skills!)
- **`R` Key:** Restart the current level.

## 📂 Project Structure

- `main.py`: The main game loop, handling the Pygame window, key events, and rendering.
- `settings.py`: Contains game configurations, layout colors, and the structural arrays for every level.
- `audio.py`: Manages the pygame sound logic, background music loops, and sound effect triggers.
- `maze.py`: Contains logic for maze representation, calculating distances to track progress, and detecting intersections.
- `speech.py`: Wraps the text-to-speech engine to read out scores.
- `generate.py`: A procedural utility script to generate new mazes using randomized depth-first search.

## 🏆 Scoring

Your score is based on the time taken to complete the maze. The base score is 1000, which decreases by 10 points for every second elapsed during gameplay. Be fast and trust your ears!