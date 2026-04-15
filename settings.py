# settings.py

CELL_SIZE = 80

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
GRAY = (200, 200, 200)
BLUE = (0, 0, 255)
GREEN = (0, 255, 0)

# Maze (1 = path, 0 = wall)
MAZE = [
    [1,1,1,0,1],
    [0,0,1,0,1],
    [1,1,1,1,1],
    [1,0,0,0,0],
    [1,1,1,1,1]
]

START = (0, 0)
GOAL = (4, 4)