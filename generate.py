import random

def gen_maze_exact(size):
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
            
    return maze

levels = [
    ('easy', 5),
    ('medium', 7),
    ('hard', 9),
    ('expert', 11),
    ('master', 15)
]

print('LEVELS = {')
for name, size in levels:
    print(f'    "{name}": {{')
    print('        "maze": [')
    maze = gen_maze_exact(size)
    for r in maze:
        print(f'            {r},')
    print('        ],')
    print(f'        "start": (0, 0),')
    print(f'        "goal": ({size-1}, {size-1})')
    print('    },')
print('}')
