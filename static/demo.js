// ===== DEMO MODE =====
// Scripted tutorial that forces the player through specific mechanics.
// Interacts with game_input.js via demoFilterKey(e) and custom DOM events.

// ---- Classic Demo Maze ----
const DEMO_LEVEL = {
    maze: [
        [1, 1, 1, 1, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 1, 1, 1],
        [0, 0, 1, 0, 1],
        [0, 0, 1, 1, 1]
    ],
    start: [0, 0],
    goal: [4, 4]
};

const DEMO_STEPS = [
    {
        title: '1 / 7 — The Correct Sound',
        intro: 'Welcome to the EchoSteps demo! You are at the starting position. ' +
               'Listen to the music playing right now — this is the CORRECT sound. ' +
               'It means you are heading toward the goal. Remember this sound!',
        allowedKeys: [],
        waitFor: null,
        autoAdvanceMs: 7000
    },
    {
        title: '2 / 7 — Wall Bumps',
        intro: 'Now let\'s learn about walls. Press the Down arrow key.',
        allowedKeys: ['ArrowDown'],
        waitFor: 'thud',
        afterEvent: 'That crash is the wall-bump sound. ' +
                    'There is a wall below you — you cannot walk through walls, ' +
                    'and you stay exactly in place.'
    },
    {
        title: '3 / 7 — Moving',
        intro: 'Good! Now press the Right arrow key to move east.',
        allowedKeys: ['ArrowRight'],
        waitFor: 'move',
        afterEvent: 'You moved to column B, row 1. ' +
                    'Notice the correct music is still playing — ' +
                    'you are still heading toward the goal.'
    },
    {
        title: '4 / 7 — The Wrong Direction Sound',
        intro: 'Now intentionally go the WRONG way. ' +
               'Press the Left arrow key to go back west — away from the goal.',
        allowedKeys: ['ArrowLeft'],
        waitFor: 'moved-farther',
        afterEvent: 'Hear that? The music changed to the WRONG direction sound! ' +
                    'You moved farther from the goal. ' +
                    'Always follow the correct music when navigating!'
    },
    {
        title: '5 / 7 — Back on Track',
        intro: 'Press Right to head back east — hear the music switch back to correct.',
        allowedKeys: ['ArrowRight'],
        waitFor: 'moved-closer',
        afterEvent: 'Correct music again! That switch between correct and wrong music ' +
                    'is your main navigation tool. Now let\'s discover intersections!'
    },
    {
        title: '6 / 7 — Intersection Sound',
        intro: 'Press Right or Down to move deeper into the maze. ' +
               'Listen carefully for a special extra chime when you reach a junction.',
        allowedKeys: ['ArrowRight', 'ArrowDown'],
        waitFor: 'intersection',
        afterEvent: 'Did you hear that chime? That is the intersection sound! ' +
                    'It plays whenever three or more paths meet — ' +
                    'use it as a landmark to know where you are!'
    },
    {
        title: '7 / 7 — Where Am I? (W key)',
        intro: 'At any time, press the W key to hear your current position announced.',
        allowedKeys: ['w', 'W'],
        waitFor: 'wkey',
        afterEvent: 'The W key always tells you where you are. ' +
                    'All controls are now unlocked — navigate to the glowing goal ' +
                    'in the bottom right corner. Follow the correct music and good luck!'
    },
    {
        title: 'Free Play!',
        intro: null,
        allowedKeys: null,
        waitFor: null,
        free: true
    }
];

// ---- Treasure Demo Maze ----
const TREASURE_DEMO_LEVEL = {
    maze: [
        [1, 1, 1, 1, 1],
        [0, 0, 1, 0, 1],
        [0, 0, 1, 1, 1],
        [0, 0, 1, 0, 0],
        [0, 0, 1, 1, 1]
    ],
    start: [0, 0],
    goal: [4, 4],
    treasures: [{r: 0, c: 4, type: 'bell'}],
    traps: [{r: 2, c: 4}]
};

const TREASURE_DEMO_STEPS = [
    {
        title: '1 / 6 — Treasure Hunting',
        intro: 'Welcome to the Treasure Hunt Demo! In this mode, you must collect all treasures before the exit opens.',
        allowedKeys: [],
        waitFor: null,
        autoAdvanceMs: 6000
    },
    {
        title: '2 / 6 — Tracking Treasures',
        intro: 'The correct and wrong direction sounds will now guide you to the nearest treasure instead of the goal. Press the Right arrow key twice to move east.',
        allowedKeys: ['ArrowRight'],
        waitFor: 'position',
        targetPos: [0, 2],
        afterEvent: 'Good! You are on the right path.'
    },
    {
        title: '3 / 6 — Collecting',
        intro: 'Now press Right two more times to grab the treasure!',
        allowedKeys: ['ArrowRight'],
        waitFor: 'treasure',
        afterEvent: ''
    },
    {
        title: '4 / 6 — Danger!',
        intro: 'Now let\'s head to the exit. Press the Down arrow key to move south.',
        allowedKeys: ['ArrowDown'],
        waitFor: 'trap-proximity',
        afterEvent: 'WARNING! That intense alarm means you are right next to a deadly trap!'
    },
    {
        title: '5 / 6 — Falling In',
        intro: 'Let\'s see what happens if you ignore the alarm. Press the Down arrow key again to step on the trap.',
        allowedKeys: ['ArrowDown'],
        waitFor: 'trap',
        afterEvent: ''
    },
    {
        title: '6 / 6 — Free Play',
        intro: 'As you heard, the trap sent you back to the start and was removed. Now, all controls are unlocked. Navigate to the goal in the bottom right. Good luck!',
        allowedKeys: null,
        waitFor: null,
        free: true
    }
];

// ---- State ----
let demoActive = false;
let demoStep = 0;
let demoBannerTimeout = null;
let demoBlockSpeakAt = 0;
let currentDemoSteps = null;

// ---- Start Demo ----
function startDemoMode() {
    currentDemoSteps = DEMO_STEPS;
    _startDemo(DEMO_LEVEL, 'demo');
}

function startTreasureDemoMode() {
    currentDemoSteps = TREASURE_DEMO_STEPS;
    _startDemo(TREASURE_DEMO_LEVEL, 'treasure');
}

function _startDemo(levelObj, mode) {
    gameMode = mode;
    demoActive = true;
    demoStep = 0;
    demoBlockSpeakAt = 0;
    let lvl = JSON.parse(JSON.stringify(levelObj));
    currentLevel = lvl;
    playerPos = [...lvl.start];
    collectedTreasures = [];
    totalTreasures = lvl.treasures ? lvl.treasures.length : 0;
    uncollectedTreasures = lvl.treasures ? JSON.parse(JSON.stringify(lvl.treasures)) : [];
    treasureSequence = typeof buildTreasureSequence === 'function' && lvl.treasures ? buildTreasureSequence(lvl) : [];
    sequenceIndex = 0;
    moveCount = 0; wallBumps = 0; moveHistory = [];
    goalRevealed = (totalTreasures === 0);
    if(typeof updateAudioTarget === 'function') updateAudioTarget();
    else distances = computeDistances(lvl.maze, lvl.goal);
    startTime = Date.now();
    if (mode === 'treasure' && totalTreasures > 0) {
        playBg('treasure');
    } else {
        playBg('correct');
    }

    document.getElementById('hud-level').innerText = mode === 'treasure' ? 'Treasure Demo' : 'Demo Mode';
    document.getElementById('move-count').innerText = '0';
    document.getElementById('hud-treasures').style.display = mode === 'treasure' ? 'block' : 'none';
    if (mode === 'treasure') {
        document.getElementById('treasure-count').innerText = `0/${totalTreasures}`;
    }
    updateVisuals();
    drawMaze();
    setView('PLAYING');
    showDemoBanner(currentDemoSteps[0]);
    setTimeout(() => {
        speakText(currentDemoSteps[0].intro);
        scheduleAutoAdvance(0);
    }, 400);
}

function scheduleAutoAdvance(stepIdx) {
    let step = currentDemoSteps[stepIdx];
    if (step && step.autoAdvanceMs) {
        demoBannerTimeout = setTimeout(() => {
            if (demoActive && demoStep === stepIdx) advanceDemoStep();
        }, step.autoAdvanceMs);
    }
}

// ---- Advance to next step ----
function advanceDemoStep() {
    clearTimeout(demoBannerTimeout);
    demoStep++;
    if (demoStep >= currentDemoSteps.length) { endDemo(); return; }
    let step = currentDemoSteps[demoStep];
    showDemoBanner(step);
    if (step.free) { hideDemoBannerAfter(6000); return; }
    if (step.intro) speakText(step.intro);
    scheduleAutoAdvance(demoStep);
}

function endDemo() {
    demoActive = false;
    hideDemoBanner();
}

// ---- Banner UI ----
function showDemoBanner(step) {
    let banner = document.getElementById('demo-banner');
    if (!banner) return;
    document.getElementById('demo-step-title').textContent = step.title;
    document.getElementById('demo-step-desc').textContent =
        step.free
            ? 'All controls unlocked! Navigate to the goal. Follow the correct music!'
            : getHintText(step);
    banner.style.display = 'flex';
}

function getHintText(step) {
    if (!step.allowedKeys || step.allowedKeys.length === 0) return 'Listen carefully…';
    let keyNames = step.allowedKeys.map(k => {
        if (k === 'ArrowUp')    return '↑ Up';
        if (k === 'ArrowDown')  return '↓ Down';
        if (k === 'ArrowLeft')  return '← Left';
        if (k === 'ArrowRight') return '→ Right';
        return k.toUpperCase();
    });
    return 'Press: ' + keyNames.join(' or ');
}

function getSpokenHint(step) {
    if (!step.allowedKeys || step.allowedKeys.length === 0) return null;
    let names = step.allowedKeys.map(k => {
        if (k === 'ArrowUp')    return 'Up arrow';
        if (k === 'ArrowDown')  return 'Down arrow';
        if (k === 'ArrowLeft')  return 'Left arrow';
        if (k === 'ArrowRight') return 'Right arrow';
        return 'the ' + k.toUpperCase() + ' key';
    });
    return 'Wrong input! Please press ' + names.join(' or ') + '.';
}

function hideDemoBanner() {
    let banner = document.getElementById('demo-banner');
    if (banner) banner.style.display = 'none';
}

function hideDemoBannerAfter(ms) {
    demoBannerTimeout = setTimeout(hideDemoBanner, ms);
}

// ---- Key filter (called from game_input.js BEFORE movement) ----
function demoFilterKey(e) {
    if (!demoActive) return false;
    if (gameState !== 'PLAYING') return false;

    let step = currentDemoSteps[demoStep];
    if (!step || step.allowedKeys === null) return false;

    let allowed = step.allowedKeys;

    if (allowed.length === 0 || !allowed.includes(e.key)) {
        flashBlocked();
        let now = Date.now();
        if (now - demoBlockSpeakAt > 1500) {
            demoBlockSpeakAt = now;
            let hint = getSpokenHint(step);
            if (hint) speakText(hint);
        }
        return true;
    }
    return false;
}

function flashBlocked() {
    let inner = document.querySelector('.demo-banner-inner');
    if (!inner) return;
    inner.classList.remove('demo-flash-anim');
    void inner.offsetWidth;
    inner.classList.add('demo-flash-anim');
    setTimeout(() => inner.classList.remove('demo-flash-anim'), 500);
}

// ---- Event listeners (dispatched by game_input.js) ----
document.addEventListener('demo:wall', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'thud') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 300);
        setTimeout(() => advanceDemoStep(), 3200);
    }
});

document.addEventListener('demo:moved', (ev) => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (!step) return;
    let { r, c, closer } = ev.detail;

    if (step.waitFor === 'move') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 3800 : 800);

    } else if (step.waitFor === 'position') {
        if (r === step.targetPos[0] && c === step.targetPos[1]) {
            let msg = step.afterEvent || '';
            if (msg) setTimeout(() => speakText(msg), 400);
            setTimeout(() => advanceDemoStep(), msg ? 4000 : 800);
        }

    } else if (step.waitFor === 'moved-farther' && !closer) {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 800);

    } else if (step.waitFor === 'moved-closer' && closer) {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 4000 : 800);
    }
});

document.addEventListener('demo:intersection', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'intersection') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 800);
    }
});

document.addEventListener('demo:wkey', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'wkey') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 2000);
        setTimeout(() => advanceDemoStep(), msg ? 7000 : 2000);
    }
});

document.addEventListener('demo:trap-proximity', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'trap-proximity') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 800);
    }
});

document.addEventListener('demo:treasure', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'treasure') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 8000); // Wait 8s for the built-in treasure speech
    }
});

document.addEventListener('demo:trap', () => {
    if (!demoActive) return;
    let step = currentDemoSteps[demoStep];
    if (step && step.waitFor === 'trap') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 8000); // Wait 8s for the built-in trap speech
    }
});
