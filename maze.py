# maze.py

from collections import deque

def compute_distances(maze, goal):
    rows, cols = len(maze), len(maze[0])
    distances = [[float('inf')]*cols for _ in range(rows)]

    q = deque([(goal[0], goal[1], 0)])
    distances[goal[0]][goal[1]] = 0

    directions = [(-1,0),(1,0),(0,-1),(0,1)]

    while q:
        x, y, dist = q.popleft()

        for dx, dy in directions:
            nx, ny = x + dx, y + dy

            if 0 <= nx < rows and 0 <= ny < cols:
                if maze[nx][ny] == 1 and distances[nx][ny] == float('inf'):
                    distances[nx][ny] = dist + 1
                    q.append((nx, ny, dist + 1))

    return distances


def is_intersection(maze, x, y):
    rows, cols = len(maze), len(maze[0])
    count = 0

    for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
        nx, ny = x+dx, y+dy
        if 0 <= nx < rows and 0 <= ny < cols:
            if maze[nx][ny] == 1:
                count += 1

    return count >= 3