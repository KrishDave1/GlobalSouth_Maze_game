from flask import Flask, render_template, jsonify
# Import backend matrix definitions natively
from settings import LEVELS

app = Flask(__name__)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/levels")
def get_levels():
    return jsonify(LEVELS)

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
