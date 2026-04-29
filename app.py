from flask import Flask, render_template, jsonify, request
# Import backend matrix definitions natively
from settings import LEVELS
from generate import generate_maze, random_start_goal, place_treasures_and_traps, validate_maze

app = Flask(__name__)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/levels")
def get_levels():
    return jsonify(LEVELS)

@app.route("/api/generate")
def gen():
    """Generate a random maze with optional treasures and traps."""
    size = request.args.get('size', 7, type=int)
    difficulty = request.args.get('difficulty', 'medium')
    num_treasures = request.args.get('treasures', 0, type=int)
    num_traps = request.args.get('traps', 0, type=int)

    size = max(4, min(size, 15))
    if difficulty not in ('easy', 'medium', 'hard'):
        difficulty = 'medium'

    maze = generate_maze(size, difficulty)
    start, goal = random_start_goal(maze)

    result = {
        'maze': maze,
        'start': start,
        'goal': goal,
        'size': size
    }

    if num_treasures > 0 or num_traps > 0:
        treasures, traps = place_treasures_and_traps(
            maze, start, goal, num_treasures, num_traps
        )
        result['treasures'] = treasures
        result['traps'] = traps

    return jsonify(result)

@app.route("/api/validate", methods=["POST"])
def validate():
    """Validate a teacher-built maze is solvable."""
    data = request.get_json()
    maze = data.get('maze', [])
    start = data.get('start', [0, 0])
    goal = data.get('goal', [0, 0])

    solvable, moves = validate_maze(maze, start, goal)
    return jsonify({'solvable': solvable, 'moves': moves})

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
