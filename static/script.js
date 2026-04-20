let LEVELS = {};
let diffKeys = ["4x4", "5x5", "6x6", "7x7", "8x8", "9x9", "10x10"];
let diffIndex = 0;
let visualModes = ["FULL", "WIREFRAME", "PITCH BLACK"];
let visualMode = 0; 
let gameState = 'MENU';
let menuIndex = 0;

let playerPos = [0, 0];
let distances = null;
let startTime = 0;
let transitionTimeout = null;

const correctMusic = new Audio('static/sounds/correct.mp3'); correctMusic.loop = true;
const wrongMusic = new Audio('static/sounds/wrong.mp3'); wrongMusic.loop = true; wrongMusic.volume = 0.5;
const intersectionSound = new Audio('static/sounds/intersection.wav'); intersectionSound.volume = 0.7;
const winSound = new Audio('static/sounds/completion.wav'); winSound.volume = 0.8;
const thudSound = new Audio('static/sounds/thud.mp3'); thudSound.volume = 0.8;

let currentBg = null;

function playBg(state) {
    if(state === currentBg) return;
    correctMusic.pause(); wrongMusic.pause();
    correctMusic.currentTime = 0; wrongMusic.currentTime = 0;
    if(state === 'correct') correctMusic.play().catch(e=>console.error(e));
    else if(state === 'wrong') wrongMusic.play().catch(e=>console.error(e));
    currentBg = state;
}

function speakText(txt) {
    if('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        let u = new SpeechSynthesisUtterance(txt); u.rate = 1.2;
        window.speechSynthesis.speak(u);
    }
}

document.body.addEventListener('click', () => {
    if(gameState === 'MENU') {
       speakText("Welcome to Audio Maze. Use arrow keys to navigate.");
    }
}, {once:true});

fetch('/api/levels').then(r => r.json()).then(data => {
    LEVELS = data;
});

function computeDistances(maze, goal) {
  const rows = maze.length; const cols = maze[0].length;
  const dists = Array.from({length: rows}, ()=>Array(cols).fill(Infinity));
  const q = [{r: goal[0], c: goal[1], d: 0}];
  dists[goal[0]][goal[1]] = 0;
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
  while(q.length > 0) {
      const {r, c, d} = q.shift();
      for(let [dr, dc] of dirs) {
          const nr = r+dr, nc = c+dc;
          if(nr>=0 && nr<rows && nc>=0 && nc<cols && maze[nr][nc]===1 && dists[nr][nc]===Infinity) {
              dists[nr][nc] = d+1;
              q.push({r:nr, c:nc, d:d+1});
          }
      }
  }
  return dists;
}

function isIntersection(maze, x, y) {
    let count = 0;
    for(let [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        let nx = x+dx, ny = y+dy;
        if(nx>=0 && nx<maze.length && ny>=0 && ny<maze[0].length && maze[nx][ny]===1) count++;
    }
    return count >= 3;
}

function setView(view) {
    document.getElementById('menu-view').style.display = view === 'MENU' ? 'flex' : 'none';
    document.getElementById('game-view').style.display = view === 'PLAYING' ? 'flex' : 'none';
    document.getElementById('game-over-view').style.display = view === 'GAMEOVER' ? 'block' : 'none';
    gameState = view;
}

function getVisualClass() {
    if(visualMode === 0) return '';
    if(visualMode === 1) return 'blind-mode';
    if(visualMode === 2) return 'pitch-black-mode';
}

function speakVisualMode() {
    speakText(`Visuals ${visualModes[visualMode]}`);
}

function updateVisuals() {
    let container = document.getElementById('game-view');
    if(container) {
        container.className = `game-container ${getVisualClass()}`;
    }
}

function drawMenu() {
    ['opt-start', 'opt-visual'].forEach((id, i) => {
        document.getElementById(id).className = `menu-item ${i === menuIndex ? 'selected' : ''}`;
    });
    document.getElementById('visual-display').innerText = visualModes[visualMode];
}

function startGame() {
    clearTimeout(transitionTimeout);
    let lvlKey = diffKeys[diffIndex];
    let lvl = LEVELS[lvlKey];
    playerPos = [...lvl.start];
    distances = computeDistances(lvl.maze, lvl.goal);
    startTime = Date.now();
    playBg('correct');
    speakText(`Started ${lvlKey} maze. Find the goal.`);
    document.getElementById('hud-level').innerText = lvlKey;
    
    updateVisuals();
    
    let grid = document.getElementById('maze-grid');
    let cellSize = 500 / Math.max(lvl.maze.length, lvl.maze[0].length);
    grid.style.gridTemplateColumns = `repeat(${lvl.maze[0].length}, ${cellSize}px)`;
    grid.style.gridTemplateRows = `repeat(${lvl.maze.length}, ${cellSize}px)`;
    drawMaze();
    setView('PLAYING');
}

function drawMaze() {
    let lvl = LEVELS[diffKeys[diffIndex]];
    let grid = document.getElementById('maze-grid');
    grid.innerHTML = '';
    lvl.maze.forEach((row, r) => {
        row.forEach((cell, c) => {
            let cx = "cell ";
            if(cell === 0) cx += "wall ";
            if(cell === 1) cx += "path ";
            if(r === lvl.start[0] && c === lvl.start[1]) cx += "start ";
            if(r === lvl.goal[0] && c === lvl.goal[1]) cx += "goal ";
            
            let html = `<div class="${cx}">`;
            if(r === playerPos[0] && c === playerPos[1]) html += `<div class="cell player"></div>`;
            else if(r === lvl.goal[0] && c === lvl.goal[1]) html += `<div class="cell goal-obj"></div>`;
            html += `</div>`;
            grid.innerHTML += html;
        });
    });
}

function winGame() {
    playBg(null);
    winSound.currentTime = 0; winSound.play();
    let end = Date.now();
    let sec = (end - startTime)/1000;
    let score = Math.max(0, Math.floor(1000 - sec*10));
    
    document.getElementById('final-score').innerText = score;
    document.getElementById('final-time').innerText = sec.toFixed(2);
    
    if (diffIndex < diffKeys.length - 1) {
        document.getElementById('game-over-text').innerText = "Level Cleared! Next Level Loading...";
        speakText(`Goal reached in ${sec.toFixed(1)} seconds. Score ${score}. Next level loading in 4 seconds.`);
        setView('GAMEOVER');
        
        diffIndex++; 
        transitionTimeout = setTimeout(() => {
            startGame();
        }, 5000); 
    } else {
        document.getElementById('game-over-text').innerText = "You Beat The Game!";
        speakText(`Goal reached. You beat the final 10 by 10 level. Phenomenal. Your final score is ${score}.`);
        setView('GAMEOVER');
        diffIndex = 0; 
    }
}

document.body.addEventListener('keydown', (e) => {
    if(!diffKeys.length || !LEVELS[diffKeys[0]]) return;
    
    if(gameState === 'MENU') {
        if(e.key === 'ArrowUp') { menuIndex = (menuIndex - 1 + 2) % 2; drawMenu(); speakMenuOpt(); }
        else if(e.key === 'ArrowDown') { menuIndex = (menuIndex + 1) % 2; drawMenu(); speakMenuOpt(); }
        else if(e.key === 'ArrowLeft') {
            if(menuIndex === 1) {
                visualMode = (visualMode - 1 + 3) % 3; drawMenu(); speakVisualMode();
            }
        }
        else if(e.key === 'ArrowRight') {
            if(menuIndex === 1) {
                visualMode = (visualMode + 1) % 3; drawMenu(); speakVisualMode();
            }
        }
        else if(e.key === 'Enter') {
            if(menuIndex === 0) startGame();
            else if(menuIndex === 1) { visualMode = (visualMode + 1) % 3; drawMenu(); speakVisualMode(); }
        }
    } else if(gameState === 'PLAYING') {
        if(e.key === 'v' || e.key === 'V') { 
            visualMode = (visualMode + 1) % 3; 
            updateVisuals();
            speakVisualMode();
            return;
        }
        if(e.key === 'Escape') { 
            playBg(null); 
            clearTimeout(transitionTimeout);
            setView('MENU'); 
            speakText("Main Menu"); 
            return; 
        }
        
        let moves = {'ArrowUp':[-1,0], 'ArrowDown':[1,0], 'ArrowLeft':[0,-1], 'ArrowRight':[0,1]};
        if(moves[e.key]) {
            e.preventDefault();
            let r=playerPos[0], c=playerPos[1];
            let nr=r+moves[e.key][0], nc=c+moves[e.key][1];
            let lvl = LEVELS[diffKeys[diffIndex]];
            if(nr>=0 && nr<lvl.maze.length && nc>=0 && nc<lvl.maze[0].length) {
                if(lvl.maze[nr][nc] === 1) {
                    let oldD = distances[r][c]; let newD = distances[nr][nc];
                    playerPos = [nr, nc];
                    playBg(newD > oldD ? 'wrong' : 'correct');
                    if(isIntersection(lvl.maze, nr, nc)) { intersectionSound.currentTime=0; intersectionSound.play().catch(e=>console.error(e)); }
                    drawMaze();
                    if(nr === lvl.goal[0] && nc === lvl.goal[1]) winGame();
                } else { thudSound.currentTime=0; thudSound.play().catch(e=>console.error(e)); }
            } else { thudSound.currentTime=0; thudSound.play().catch(e=>console.error(e)); }
        }
    } else if(gameState === 'GAMEOVER' && e.key === 'Enter') {
        clearTimeout(transitionTimeout);
        setView('MENU'); speakText("Main Menu");
    }
});

function speakMenuOpt() {
    if(menuIndex === 0) speakText("Play Game. Starts at 4 by 4.");
    if(menuIndex === 1) speakText(`Toggle Visuals. Currently ${visualModes[visualMode]}`);
}
speakText("Main Menu Loaded.");
document.body.focus();
