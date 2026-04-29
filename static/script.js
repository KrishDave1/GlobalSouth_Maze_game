// ===== STATE =====
let LEVELS = {};
let diffKeys = ["4x4","5x5","6x6","7x7","8x8","9x9","10x10"];
let diffIndex = 0;
let visualModes = ["FULL","WIREFRAME","PITCH BLACK"];
let visualMode = 0;
let gameState = 'MENU';
let menuIndex = 0;
let diffMenuIndex = 0;
let gameMode = 'classic'; // classic | random | treasure
let playerPos = [0,0];
let distances = null;
let startTime = 0;
let transitionTimeout = null;
let currentLevel = null; // {maze, start, goal, treasures?, traps?}
let collectedTreasures = [];
let totalTreasures = 0;

// ===== AUDIO =====
const correctMusic = new Audio('static/sounds/correct.mp3'); correctMusic.loop = true;
const wrongMusic = new Audio('static/sounds/wrong.mp3'); wrongMusic.loop = true; wrongMusic.volume = 0.5;
const intersectionSound = new Audio('static/sounds/intersection.wav'); intersectionSound.volume = 0.7;
const winSound = new Audio('static/sounds/completion.wav'); winSound.volume = 0.8;
const thudSound = new Audio('static/sounds/thud.mp3'); thudSound.volume = 0.8;
let currentBg = null;
let audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function playTone(freq, duration, type) {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + duration);
}

// treasure_chime — bright ascending tone
function playTreasureChime() { playTone(880, 0.15, 'sine'); setTimeout(()=>playTone(1174, 0.15, 'sine'), 100); setTimeout(()=>playTone(1318, 0.3, 'sine'), 200); }
// trap_buzzer — harsh low buzz
function playTrapBuzzer() { playTone(110, 0.5, 'sawtooth'); }
// treasure_ambient — soft pulsing tone (proximity cue)
function playTreasureProximity(dist) {
    if (dist <= 0) return;
    const vol = Math.max(0.05, 0.4 / dist);
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.value = 660;
    gain.gain.value = vol;
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
}

function playBg(state) {
    if (state === currentBg) return;
    correctMusic.pause(); wrongMusic.pause();
    correctMusic.currentTime = 0; wrongMusic.currentTime = 0;
    if (state === 'correct') correctMusic.play().catch(()=>{});
    else if (state === 'wrong') wrongMusic.play().catch(()=>{});
    currentBg = state;
}

function speakText(txt) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        let u = new SpeechSynthesisUtterance(txt); u.rate = 0.9;
        window.speechSynthesis.speak(u);
    }
}

function coordToName(row, col) {
    return String.fromCharCode(65 + col) + ', ' + (row + 1);
}

// ===== INIT =====
document.body.addEventListener('click', () => {
    if (gameState === 'MENU') speakText("Welcome to Echo Steps! Use the arrow keys to move around.");
}, {once: true});

fetch('/api/levels').then(r => r.json()).then(data => { LEVELS = data; });

// ===== MAZE HELPERS =====
function computeDistances(maze, goal) {
    const rows = maze.length, cols = maze[0].length;
    const dists = Array.from({length: rows}, () => Array(cols).fill(Infinity));
    const q = [{r: goal[0], c: goal[1], d: 0}];
    dists[goal[0]][goal[1]] = 0;
    while (q.length > 0) {
        const {r, c, d} = q.shift();
        for (let [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
            const nr = r+dr, nc = c+dc;
            if (nr>=0 && nr<rows && nc>=0 && nc<cols && maze[nr][nc]===1 && dists[nr][nc]===Infinity) {
                dists[nr][nc] = d+1; q.push({r:nr, c:nc, d:d+1});
            }
        }
    }
    return dists;
}

function isIntersection(maze, x, y) {
    let count = 0;
    for (let [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        let nx=x+dx, ny=y+dy;
        if (nx>=0 && nx<maze.length && ny>=0 && ny<maze[0].length && maze[nx][ny]===1) count++;
    }
    return count >= 3;
}

function manhattanDist(a, b) { return Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1]); }

// ===== VIEW MANAGEMENT =====
function setView(view) {
    ['menu-view','difficulty-view','builder-view','game-view','game-over-view'].forEach(id => {
        document.getElementById(id).style.display = 'none';
    });
    if (view === 'MENU') document.getElementById('menu-view').style.display = 'flex';
    else if (view === 'DIFFICULTY') document.getElementById('difficulty-view').style.display = 'flex';
    else if (view === 'BUILDER') document.getElementById('builder-view').style.display = 'flex';
    else if (view === 'PLAYING') document.getElementById('game-view').style.display = 'flex';
    else if (view === 'GAMEOVER') document.getElementById('game-over-view').style.display = 'block';
    gameState = view;
}

function getVisualClass() {
    if (visualMode === 0) return '';
    if (visualMode === 1) return 'blind-mode';
    return 'pitch-black-mode';
}
function updateVisuals() {
    let c = document.getElementById('game-view');
    if (c) c.className = 'game-container ' + getVisualClass();
}

// ===== MENU =====
const MENU_COUNT = 5;
function drawMenu() {
    ['opt-classic','opt-random','opt-treasure','opt-builder','opt-visual'].forEach((id, i) => {
        document.getElementById(id).className = 'menu-item' + (i === menuIndex ? ' selected' : '');
    });
    document.getElementById('visual-display').innerText = visualModes[visualMode];
}

function speakMenuOpt() {
    const labels = [
        "Classic Mode! Play through mazes from small to big.",
        "Random Maze! A brand new maze every time.",
        "Treasure Hunt! Find hidden treasures and watch out for traps!",
        "Maze Builder! For teachers to create custom mazes.",
        "Toggle Visuals. Currently " + visualModes[visualMode]
    ];
    speakText(labels[menuIndex]);
}

// ===== DIFFICULTY MENU =====
const DIFF_OPTIONS = [
    {size: 5, diff: 'easy', label: 'Easy, 5 by 5'},
    {size: 7, diff: 'medium', label: 'Medium, 7 by 7'},
    {size: 9, diff: 'hard', label: 'Hard, 9 by 9'},
    {size: 10, diff: 'hard', label: 'Expert, 10 by 10'}
];

function drawDiffMenu() {
    ['diff-easy','diff-medium','diff-hard','diff-expert'].forEach((id, i) => {
        document.getElementById(id).className = 'menu-item' + (i === diffMenuIndex ? ' selected' : '');
    });
}

// ===== START GAME =====
function startGameWithLevel(lvl, label) {
    clearTimeout(transitionTimeout);
    currentLevel = lvl;
    playerPos = [...lvl.start];
    distances = computeDistances(lvl.maze, lvl.goal);
    collectedTreasures = [];
    totalTreasures = (lvl.treasures || []).length;
    startTime = Date.now();
    playBg('correct');

    let startC = coordToName(lvl.start[0], lvl.start[1]);
    let goalC = coordToName(lvl.goal[0], lvl.goal[1]);
    let msg = `${label}! You start at ${startC}. The goal is at ${goalC}.`;
    if (totalTreasures > 0) {
        let trapCount = (lvl.traps || []).length;
        msg += ` There are ${totalTreasures} treasures to find`;
        if (trapCount > 0) msg += ` and ${trapCount} traps to avoid`;
        msg += `. Collect all treasures then reach the goal!`;
    } else {
        msg += ' Go find it!';
    }
    speakText(msg);

    document.getElementById('hud-level').innerText = label;
    let thud = document.getElementById('hud-treasures');
    if (totalTreasures > 0) {
        thud.style.display = 'inline';
        document.getElementById('treasure-count').innerText = '0/' + totalTreasures;
    } else {
        thud.style.display = 'none';
    }

    updateVisuals();
    drawMaze();
    setView('PLAYING');
}

function startClassicGame() {
    gameMode = 'classic';
    let lvlKey = diffKeys[diffIndex];
    let lvl = LEVELS[lvlKey];
    startGameWithLevel({maze: lvl.maze, start: lvl.start, goal: lvl.goal}, lvlKey);
}

function startRandomGame(sizeIdx) {
    gameMode = 'random';
    let opt = DIFF_OPTIONS[sizeIdx];
    fetch(`/api/generate?size=${opt.size}&difficulty=${opt.diff}`)
        .then(r => r.json())
        .then(data => { startGameWithLevel(data, `Random ${opt.size}x${opt.size}`); });
}

function startTreasureGame(sizeIdx) {
    gameMode = 'treasure';
    let opt = DIFF_OPTIONS[sizeIdx];
    let nt = Math.min(3, Math.floor(opt.size / 2));
    let ntr = Math.max(1, Math.floor(opt.size / 4));
    fetch(`/api/generate?size=${opt.size}&difficulty=${opt.diff}&treasures=${nt}&traps=${ntr}`)
        .then(r => r.json())
        .then(data => { startGameWithLevel(data, `Treasure Hunt ${opt.size}x${opt.size}`); });
}

// ===== DRAW MAZE =====
function drawMaze() {
    let lvl = currentLevel;
    let grid = document.getElementById('maze-grid');
    let cellSize = Math.min(60, 500 / Math.max(lvl.maze.length, lvl.maze[0].length));
    grid.style.gridTemplateColumns = `repeat(${lvl.maze[0].length}, ${cellSize}px)`;
    grid.style.gridTemplateRows = `repeat(${lvl.maze.length}, ${cellSize}px)`;
    grid.innerHTML = '';

    let treasures = lvl.treasures || [];
    let traps = lvl.traps || [];

    lvl.maze.forEach((row, r) => {
        row.forEach((cell, c) => {
            let cx = 'cell ';
            if (cell === 0) cx += 'wall ';
            else cx += 'path ';
            if (r === lvl.start[0] && c === lvl.start[1]) cx += 'start ';
            if (r === lvl.goal[0] && c === lvl.goal[1]) cx += 'goal ';
            if (treasures.some(t => t[0]===r && t[1]===c && !collectedTreasures.some(ct => ct[0]===r && ct[1]===c))) cx += 'treasure-cell ';
            if (traps.some(t => t[0]===r && t[1]===c)) cx += 'trap-cell ';

            let html = `<div class="${cx}">`;
            if (r === playerPos[0] && c === playerPos[1]) html += '<div class="cell player"></div>';
            else if (r === lvl.goal[0] && c === lvl.goal[1]) html += '<div class="cell goal-obj"></div>';
            html += '</div>';
            grid.innerHTML += html;
        });
    });
}

// ===== WIN / TREASURE / TRAP LOGIC =====
function checkTreasure(r, c) {
    let treasures = currentLevel.treasures || [];
    for (let t of treasures) {
        if (t[0] === r && t[1] === c && !collectedTreasures.some(ct => ct[0]===r && ct[1]===c)) {
            collectedTreasures.push([r, c]);
            playTreasureChime();
            let rem = totalTreasures - collectedTreasures.length;
            document.getElementById('treasure-count').innerText = collectedTreasures.length + '/' + totalTreasures;
            if (rem > 0) speakText(`Treasure collected! ${rem} remaining.`);
            else speakText('All treasures collected! Now find the goal!');
            return true;
        }
    }
    return false;
}

function checkTrap(r, c) {
    let traps = currentLevel.traps || [];
    for (let t of traps) {
        if (t[0] === r && t[1] === c) {
            playTrapBuzzer();
            speakText("Oops! You hit a trap! Back to the start!");
            playerPos = [...currentLevel.start];
            drawMaze();
            return true;
        }
    }
    return false;
}

function winGame() {
    // In treasure mode, must collect all treasures first
    if (gameMode === 'treasure' && collectedTreasures.length < totalTreasures) {
        let rem = totalTreasures - collectedTreasures.length;
        speakText(`You reached the goal, but there are still ${rem} treasures to find! Keep looking!`);
        return;
    }

    playBg(null);
    winSound.currentTime = 0; winSound.play();
    let sec = (Date.now() - startTime) / 1000;
    let score = Math.max(0, Math.floor(1000 - sec * 10));

    document.getElementById('final-score').innerText = score;
    document.getElementById('final-time').innerText = sec.toFixed(2);

    if (gameMode === 'classic' && diffIndex < diffKeys.length - 1) {
        document.getElementById('game-over-text').innerText = "Level Cleared! Next Level Loading...";
        speakText(`Great job! You found the goal in ${sec.toFixed(1)} seconds! Your score is ${score}. Next level starting soon!`);
        setView('GAMEOVER');
        diffIndex++;
        transitionTimeout = setTimeout(() => startClassicGame(), 5000);
    } else {
        let msg = gameMode === 'treasure' ? "Treasures Found! You Win!" : "You Beat The Game!";
        document.getElementById('game-over-text').innerText = msg;
        speakText(`Amazing! Your final score is ${score}. You are a champion!`);
        setView('GAMEOVER');
        if (gameMode === 'classic') diffIndex = 0;
    }
}

// ===== BUILDER =====
let builderMaze = [];
let builderStart = [0, 0];
let builderGoal = [4, 4];
let builderTreasures = [];
let builderTraps = [];
let builderTool = 'path';
let builderSize = 5;

function initBuilder(size) {
    builderSize = size;
    builderMaze = Array.from({length: size}, () => Array(size).fill(1));
    builderStart = [0, 0];
    builderGoal = [size-1, size-1];
    builderTreasures = [];
    builderTraps = [];
    drawBuilder();
}

function drawBuilder() {
    let grid = document.getElementById('builder-grid');
    let cellSize = Math.min(50, 400 / builderSize);
    grid.style.gridTemplateColumns = `repeat(${builderSize}, ${cellSize}px)`;
    grid.style.gridTemplateRows = `repeat(${builderSize}, ${cellSize}px)`;
    grid.innerHTML = '';

    for (let r = 0; r < builderSize; r++) {
        for (let c = 0; c < builderSize; c++) {
            let div = document.createElement('div');
            let cls = 'builder-cell';
            if (builderMaze[r][c] === 0) cls += ' b-wall';
            else cls += ' b-path';
            if (r === builderStart[0] && c === builderStart[1]) cls += ' b-start';
            if (r === builderGoal[0] && c === builderGoal[1]) cls += ' b-goal';
            if (builderTreasures.some(t => t[0]===r && t[1]===c)) cls += ' b-treasure';
            if (builderTraps.some(t => t[0]===r && t[1]===c)) cls += ' b-trap';
            div.className = cls;
            div.dataset.r = r; div.dataset.c = c;

            // coordinate label
            let label = document.createElement('span');
            label.className = 'coord-label';
            label.textContent = coordToName(r, c);
            div.appendChild(label);

            div.addEventListener('click', () => onBuilderClick(r, c));
            grid.appendChild(div);
        }
    }
}

function onBuilderClick(r, c) {
    if (builderTool === 'wall') { builderMaze[r][c] = 0; removeSpecial(r, c); }
    else if (builderTool === 'path') { builderMaze[r][c] = 1; }
    else if (builderTool === 'start') { builderMaze[r][c] = 1; builderStart = [r, c]; removeSpecial(r, c); }
    else if (builderTool === 'goal') { builderMaze[r][c] = 1; builderGoal = [r, c]; removeSpecial(r, c); }
    else if (builderTool === 'treasure') {
        builderMaze[r][c] = 1;
        if (!builderTreasures.some(t => t[0]===r && t[1]===c)) builderTreasures.push([r, c]);
    }
    else if (builderTool === 'trap') {
        builderMaze[r][c] = 1;
        if (!builderTraps.some(t => t[0]===r && t[1]===c)) builderTraps.push([r, c]);
    }
    drawBuilder();
}

function removeSpecial(r, c) {
    builderTreasures = builderTreasures.filter(t => !(t[0]===r && t[1]===c));
    builderTraps = builderTraps.filter(t => !(t[0]===r && t[1]===c));
}

function setupBuilder() {
    document.getElementById('builder-size').addEventListener('change', (e) => {
        initBuilder(parseInt(e.target.value));
    });
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            builderTool = btn.dataset.tool;
        });
    });
    document.getElementById('builder-play').addEventListener('click', async () => {
        let res = await fetch('/api/validate', {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({maze: builderMaze, start: builderStart, goal: builderGoal})
        });
        let data = await res.json();
        if (!data.solvable) {
            document.getElementById('builder-status').innerText = '❌ Maze is not solvable! Make sure start and goal are connected by paths.';
            speakText('This maze is not solvable. Please connect the start to the goal with paths.');
            return;
        }
        gameMode = 'custom';
        let lvl = {maze: builderMaze, start: builderStart, goal: builderGoal};
        if (builderTreasures.length > 0) { lvl.treasures = builderTreasures; totalTreasures = builderTreasures.length; gameMode = 'treasure'; }
        if (builderTraps.length > 0) lvl.traps = builderTraps;
        startGameWithLevel(lvl, 'Custom ' + builderSize + 'x' + builderSize);
    });
    document.getElementById('builder-share').addEventListener('click', () => {
        let data = {maze: builderMaze, start: builderStart, goal: builderGoal, treasures: builderTreasures, traps: builderTraps, size: builderSize};
        navigator.clipboard.writeText(JSON.stringify(data)).then(() => {
            document.getElementById('builder-status').innerText = '✅ Maze JSON copied to clipboard!';
            speakText('Maze copied! You can share this with others.');
        });
    });
    document.getElementById('builder-load').addEventListener('click', () => {
        let json = prompt('Paste maze JSON here:');
        if (!json) return;
        try {
            let data = JSON.parse(json);
            builderSize = data.size || data.maze.length;
            builderMaze = data.maze;
            builderStart = data.start;
            builderGoal = data.goal;
            builderTreasures = data.treasures || [];
            builderTraps = data.traps || [];
            document.getElementById('builder-size').value = builderSize;
            drawBuilder();
            document.getElementById('builder-status').innerText = '✅ Maze loaded!';
            speakText('Maze loaded successfully!');
        } catch(e) {
            document.getElementById('builder-status').innerText = '❌ Invalid JSON.';
            speakText('Could not load maze. The JSON seems invalid.');
        }
    });
    document.getElementById('builder-clear').addEventListener('click', () => {
        initBuilder(builderSize);
        document.getElementById('builder-status').innerText = '';
        speakText('Maze cleared.');
    });
    document.getElementById('builder-back').addEventListener('click', () => {
        setView('MENU'); speakText('Main Menu.');
    });
}

// ===== KEYBOARD =====
document.body.addEventListener('keydown', (e) => {
    if (gameState === 'MENU') {
        if (e.key === 'ArrowUp') { menuIndex = (menuIndex - 1 + MENU_COUNT) % MENU_COUNT; drawMenu(); speakMenuOpt(); }
        else if (e.key === 'ArrowDown') { menuIndex = (menuIndex + 1) % MENU_COUNT; drawMenu(); speakMenuOpt(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            if (menuIndex === 4) { visualMode = (visualMode + (e.key==='ArrowRight'?1:2)) % 3; drawMenu(); speakText('Visuals ' + visualModes[visualMode]); }
        }
        else if (e.key === 'Enter') {
            if (menuIndex === 0) { diffIndex = 0; startClassicGame(); }
            else if (menuIndex === 1 || menuIndex === 2) { diffMenuIndex = 0; drawDiffMenu(); setView('DIFFICULTY'); speakText('Select difficulty. Use arrow keys.'); }
            else if (menuIndex === 3) { initBuilder(builderSize); setView('BUILDER'); setupBuilder(); speakText('Maze Builder. Click cells to place walls and paths.'); }
            else if (menuIndex === 4) { visualMode = (visualMode + 1) % 3; drawMenu(); speakText('Visuals ' + visualModes[visualMode]); }
        }
    }
    else if (gameState === 'DIFFICULTY') {
        if (e.key === 'ArrowUp') { diffMenuIndex = (diffMenuIndex - 1 + 4) % 4; drawDiffMenu(); speakText(DIFF_OPTIONS[diffMenuIndex].label); }
        else if (e.key === 'ArrowDown') { diffMenuIndex = (diffMenuIndex + 1) % 4; drawDiffMenu(); speakText(DIFF_OPTIONS[diffMenuIndex].label); }
        else if (e.key === 'Enter') {
            if (menuIndex === 1) startRandomGame(diffMenuIndex);
            else if (menuIndex === 2) startTreasureGame(diffMenuIndex);
        }
        else if (e.key === 'Escape') { setView('MENU'); speakText('Main Menu.'); }
    }
    else if (gameState === 'PLAYING') {
        if (e.key === 'w' || e.key === 'W') { speakText('You are at ' + coordToName(playerPos[0], playerPos[1])); return; }
        if (e.key === 'v' || e.key === 'V') { visualMode = (visualMode+1)%3; updateVisuals(); speakText('Visuals '+visualModes[visualMode]); return; }
        if (e.key === 'Escape') { playBg(null); clearTimeout(transitionTimeout); setView('MENU'); speakText('Main Menu.'); return; }

        let moves = {'ArrowUp':[-1,0],'ArrowDown':[1,0],'ArrowLeft':[0,-1],'ArrowRight':[0,1]};
        if (moves[e.key]) {
            e.preventDefault();
            let r = playerPos[0], c = playerPos[1];
            let nr = r + moves[e.key][0], nc = c + moves[e.key][1];
            let maze = currentLevel.maze;
            if (nr>=0 && nr<maze.length && nc>=0 && nc<maze[0].length) {
                if (maze[nr][nc] === 1) {
                    let oldD = distances[r][c], newD = distances[nr][nc];
                    playerPos = [nr, nc];
                    playBg(newD > oldD ? 'wrong' : 'correct');
                    speakText(coordToName(nr, nc));
                    // proximity audio for uncollected treasures
                    (currentLevel.treasures || []).forEach(t => {
                        if (!collectedTreasures.some(ct => ct[0]===t[0] && ct[1]===t[1])) {
                            let d = manhattanDist(playerPos, t);
                            if (d <= 3) playTreasureProximity(d);
                        }
                    });
                    if (isIntersection(maze, nr, nc)) { intersectionSound.currentTime=0; intersectionSound.play().catch(()=>{}); }
                    if (checkTrap(nr, nc)) { /* already handled */ }
                    else checkTreasure(nr, nc);
                    drawMaze();
                    if (nr === currentLevel.goal[0] && nc === currentLevel.goal[1]) winGame();
                } else { thudSound.currentTime=0; thudSound.play().catch(()=>{}); }
            } else { thudSound.currentTime=0; thudSound.play().catch(()=>{}); }
        }
    }
    else if (gameState === 'GAMEOVER' && e.key === 'Enter') {
        clearTimeout(transitionTimeout);
        setView('MENU'); speakText('Main Menu.');
    }
});

// ===== BOOT =====
speakText('Main Menu Loaded.');
document.body.focus();
