# maze.py

from collections import deque

def compute_reachable(maze, goal):
    rows, cols = len(maze), len(maze[0])
    reachable = [[False]*cols for _ in range(rows)]

    q = deque([goal])
    reachable[goal[0]][goal[1]] = True

    directions = [(-1,0),(1,0),(0,-1),(0,1)]

    while q:
        x, y = q.popleft()

        for dx, dy in directions:
            nx, ny = x + dx, y + dy

            if 0 <= nx < rows and 0 <= ny < cols:
                if maze[nx][ny] == 1 and not reachable[nx][ny]:
                    reachable[nx][ny] = True
                    q.append((nx, ny))

    return reachable


def is_intersection(maze, x, y):
    rows, cols = len(maze), len(maze[0])
    count = 0

    for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
        nx, ny = x+dx, y+dy
        if 0 <= nx < rows and 0 <= ny < cols:
            if maze[nx][ny] == 1:
                count += 1

    return count >= 3