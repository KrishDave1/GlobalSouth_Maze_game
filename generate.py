import random

def generate_maze(size, difficulty='medium'):
    """Generate a maze using randomized DFS.
    Difficulty controls openness: easy = more paths, hard = tighter corridors.
    """
    R, C = size, size
    maze = [[0]*C for _ in range(R)]

    stack = [(0, 0)]
    maze[0][0] = 1

    while stack:
        x, y = stack[-1]
        neighbors = []
        for dx, dy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
            nx, ny = x + dx, y + dy
            if 0 <= nx < R and 0 <= ny < C and maze[nx][ny] == 0:
                neighbors.append((nx, ny, dx//2, dy//2))

        if neighbors:
            nx, ny, dx, dy = random.choice(neighbors)
            maze[x + dx][y + dy] = 1
            maze[nx][ny] = 1
            stack.append((nx, ny))
        else:
            stack.pop()

    # Difficulty: easy opens extra paths, hard keeps it tight
    if difficulty == 'easy':
        for _ in range(size * 2):
            r, c = random.randint(0, R-1), random.randint(0, C-1)
            if maze[r][c] == 0:
                for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
                    nr, nc = r+dr, c+dc
                    if 0 <= nr < R and 0 <= nc < C and maze[nr][nc] == 1:
                        maze[r][c] = 1
                        break
    elif difficulty == 'hard':
        # Adding walls to a perfect maze breaks connectivity and creates unreachable areas.
        # A perfect maze is already a spanning tree (hard), so we leave it as is.
        pass

    return maze


def find_walkable_cells(maze):
    """Return list of all walkable (value=1) cells as [row, col]."""
    cells = []
    for r in range(len(maze)):
        for c in range(len(maze[0])):
            if maze[r][c] == 1:
                cells.append([r, c])
    return cells


def bfs_reachable(maze, start, goal):
    """Check if goal is reachable from start via BFS."""
    rows, cols = len(maze), len(maze[0])
    visited = set()
    queue = [(tuple(start), 0)]
    visited.add(tuple(start))

    while queue:
        (r, c), dist = queue.pop(0)
        if r == goal[0] and c == goal[1]:
            return True, dist
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = r+dr, c+dc
            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] == 1 and (nr, nc) not in visited:
                visited.add((nr, nc))
                queue.append(((nr, nc), dist + 1))
    return False, -1


def random_start_goal(maze):
    """Pick random start and goal that are reachable and reasonably far apart."""
    cells = find_walkable_cells(maze)
    size = len(maze)

    for _ in range(200):
        start = random.choice(cells)
        goal = random.choice(cells)
        if start != goal:
            reachable, _ = bfs_reachable(maze, start, goal)
            if reachable:
                dist = abs(start[0] - goal[0]) + abs(start[1] - goal[1])
                if dist >= max(2, size // 2):
                    return start, goal

    # Fallback
    for s in cells:
        for g in reversed(cells):
            if s != g:
                reachable, _ = bfs_reachable(maze, s, g)
                if reachable:
                    return s, g
    return cells[0], cells[-1]


def place_treasures_and_traps(maze, start, goal, num_treasures=3, num_traps=2):
    """Place treasures and traps on walkable cells (never on start or goal)."""
    # Only consider cells that are reachable from the start position
    rows, cols = len(maze), len(maze[0])
    reachable = set()
    queue = [tuple(start)]
    reachable.add(tuple(start))
    
    while queue:
        r, c = queue.pop(0)
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = r+dr, c+dc
            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] == 1 and (nr, nc) not in reachable:
                reachable.add((nr, nc))
                queue.append((nr, nc))
                
    available = [list(pos) for pos in reachable if list(pos) != list(start) and list(pos) != list(goal)]
    random.shuffle(available)

    num_treasures = min(num_treasures, len(available))
    num_traps = min(num_traps, len(available) - num_treasures)

    treasure_types = [
        ("Gold coin", "bell"),
        ("Silver key", "chime"),
        ("Ruby", "deep"),
        ("Emerald", "chime"),
        ("Diamond", "bell")
    ]
    
    treasures = []
    for i in range(num_treasures):
        r, c = available[i]
        name, t_type = treasure_types[i % len(treasure_types)]
        treasures.append({"r": r, "c": c, "name": name, "type": t_type})
        
    traps = []
    for i in range(num_treasures, num_treasures + num_traps):
        r, c = available[i]
        traps.append({"r": r, "c": c})
        
    return treasures, traps


def validate_maze(maze, start, goal):
    """Validate that a teacher-built maze is solvable."""
    if not maze or not maze[0]:
        return False
    rows, cols = len(maze), len(maze[0])
    sr, sc = start
    gr, gc = goal
    if not (0 <= sr < rows and 0 <= sc < cols):
        return False
    if not (0 <= gr < rows and 0 <= gc < cols):
        return False
    if maze[sr][sc] != 1 or maze[gr][gc] != 1:
        return False, -1
    return bfs_reachable(maze, start, goal)
