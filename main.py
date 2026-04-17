# main.py

import pygame
import time
from settings import *
from maze import compute_reachable, is_intersection
from audio import play_background, play_intersection, play_win
from speech import speak

pygame.init()

font = pygame.font.SysFont(None, 36)

rows, cols = len(MAZE), len(MAZE[0])
WIDTH = cols * CELL_SIZE
HEIGHT = rows * CELL_SIZE

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Audio Maze")

player = list(START)
goal = list(GOAL)

start_time = time.time()
end_time = None
game_won = False
score = 0

reachable = compute_reachable(MAZE, goal)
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

    pygame.draw.circle(screen, BLUE,
                       (player[1]*CELL_SIZE + CELL_SIZE//2,
                        player[0]*CELL_SIZE + CELL_SIZE//2), 20)

    pygame.draw.circle(screen, GREEN,
                       (goal[1]*CELL_SIZE + CELL_SIZE//2,
                        goal[0]*CELL_SIZE + CELL_SIZE//2), 20)
    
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
                        player = [nx, ny]

                        if reachable[nx][ny]:
                            play_background("correct")
                        else:
                            play_background("wrong")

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
                        pass

    draw()
    pygame.display.flip()

pygame.quit()