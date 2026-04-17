# main.py

import sys
import pygame
import time
from settings import *
from maze import compute_distances, is_intersection
from audio import play_background, play_intersection, play_win, play_thud
from speech import speak

level_choice = "easy"
if len(sys.argv) > 1 and sys.argv[1].lower() in LEVELS:
    level_choice = sys.argv[1].lower()
else:
    print("Usage: python main.py [easy|medium|hard|expert|master]")
    print(f"Defaulting to {level_choice} level.")

MAZE = LEVELS[level_choice]["maze"]
START = LEVELS[level_choice]["start"]
GOAL = LEVELS[level_choice]["goal"]

pygame.init()

font = pygame.font.SysFont(None, 36)

rows, cols = len(MAZE), len(MAZE[0])
infoObject = pygame.display.Info()
MAX_WIDTH = int(infoObject.current_w * 0.8)
MAX_HEIGHT = int(infoObject.current_h * 0.8)
if MAX_WIDTH <= 0 or MAX_HEIGHT <= 0:
    MAX_WIDTH, MAX_HEIGHT = 800, 800
CELL_SIZE = min(MAX_WIDTH // cols, MAX_HEIGHT // rows)
WIDTH = cols * CELL_SIZE
HEIGHT = rows * CELL_SIZE

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption(f"Audio Maze - {level_choice.capitalize()} Level")

player = list(START)
goal = list(GOAL)

start_time = time.time()
end_time = None
game_won = False
score = 0

distances = compute_distances(MAZE, goal)
play_background("correct")

directions = {
    pygame.K_UP: (-1,0),
    pygame.K_DOWN: (1,0),
    pygame.K_LEFT: (0,-1),
    pygame.K_RIGHT: (0,1)
}

show_visuals = True

def draw():
    if not show_visuals:
        screen.fill(BLACK)
        return

    for i in range(rows):
        for j in range(cols):
            rect = pygame.Rect(j*CELL_SIZE, i*CELL_SIZE, CELL_SIZE, CELL_SIZE)

            if MAZE[i][j] == 0:
                pygame.draw.rect(screen, BLACK, rect)
            else:
                pygame.draw.rect(screen, GRAY, rect)

    radius = max(CELL_SIZE // 4, 2)
    pygame.draw.circle(screen, BLUE,
                       (player[1]*CELL_SIZE + CELL_SIZE//2,
                        player[0]*CELL_SIZE + CELL_SIZE//2), radius)

    pygame.draw.circle(screen, GREEN,
                       (goal[1]*CELL_SIZE + CELL_SIZE//2,
                        goal[0]*CELL_SIZE + CELL_SIZE//2), radius)
    
    if not game_won:
        current_time = time.time() - start_time
    else:
        current_time = end_time - start_time

    timer_text = font.render(f"Time: {current_time:.2f}s", True, (0,0,0))
    screen.blit(timer_text, (10, 10))

    # 🏆 Score display
    if game_won:
        score_text = font.render(f"Score: {score}", True, (0,128,0))
        screen.blit(score_text, (10, 50))

running = True

while running:
    screen.fill(WHITE)

    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

        if event.type == pygame.KEYDOWN:

            # Toggle visuals (IMPORTANT for testing)
            if event.key == pygame.K_v:
                show_visuals = not show_visuals

            if event.key == pygame.K_r:
                player = list(START)
                start_time = time.time()
                end_time = None
                game_won = False
                score = 0

                play_background("correct")  # 🔥 add this

            if event.key in directions:
                if game_won:
                    continue
                dx, dy = directions[event.key]
                nx, ny = player[0] + dx, player[1] + dy

                if 0 <= nx < rows and 0 <= ny < cols:
                    if MAZE[nx][ny] == 1:
                        old_dist = distances[player[0]][player[1]]
                        player = [nx, ny]
                        new_dist = distances[player[0]][player[1]]

                        if new_dist > old_dist:
                            play_background("wrong")
                        else:
                            play_background("correct")

                        if is_intersection(MAZE, nx, ny):
                            play_intersection()

                        if player == goal and not game_won:
                            play_win()
                            end_time = time.time()
                            game_won = True

                            elapsed_time = end_time - start_time
                            score = max(0, int(1000 - elapsed_time * 10))

                            print(f"Time: {elapsed_time:.2f} seconds")
                            print(f"Score: {score}")
                            speak(f"You reached the goal in {elapsed_time:.0f} seconds. Your score is {score}")

                    else:
                        play_thud()
                else:
                    play_thud()

    draw()
    pygame.display.flip()

pygame.quit()