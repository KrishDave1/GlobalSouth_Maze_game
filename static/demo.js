// ===== DEMO MODE =====
// Scripted tutorial that forces the player through specific mechanics.
// Interacts with game_input.js via demoFilterKey(e) and custom DOM events.

// ---- Demo maze (5×5) ----
// Verified BFS distances from goal [4,4]:
//   [0,0]=8  [0,1]=7  [0,2]=6  [0,3]=5  [0,4]=INF
//   [1,3]=4
//   [2,2]=4  [2,3]=3  [2,4]=2
//   [3,2]=3  [3,4]=1
//   [4,2]=2  [4,3]=1  [4,4]=0
//
// Layout (1=path, 0=wall):
//   Row 0: S  .  .  .  #      start=[0,0]
//   Row 1: #  #  #  .  #
//   Row 2: #  #  .  .  .
//   Row 3: #  #  .  #  .
//   Row 4: #  #  .  .  G      goal=[4,4]
//
// Intersection ONLY at [2,3]: neighbors [1,3]✓ [2,2]✓ [2,4]✓ → 3 open ✓
// Wrong direction:  [0,1]→[0,0]  dist 7→8  (farther)  ✓
// Back on track:    [0,0]→[0,1]  dist 8→7  (closer)   ✓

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

// ---- State ----
let demoActive = false;
let demoStep = 0;
let demoBannerTimeout = null;
let demoBlockSpeakAt = 0;   // timestamp of last blocked-key speech (debounce)

// ---- Steps definition ----
// allowedKeys: string[] keys accepted; []  = block all (auto-advance); null = free play
// waitFor:     'thud' | 'move' | 'moved-farther' | 'moved-closer' | 'intersection' | 'wkey' | null
// intro:       spoken on step entry
// afterEvent:  spoken after waitFor fires
// autoAdvanceMs: auto-advance with no input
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
        intro: null,   // afterEvent of step 7 covers the launch speech
        allowedKeys: null,
        waitFor: null,
        free: true
    }
];

// ---- Start Demo ----
function startDemoMode() {
    gameMode = 'demo';
    demoActive = true;
    demoStep = 0;
    demoBlockSpeakAt = 0;
    let lvl = JSON.parse(JSON.stringify(DEMO_LEVEL));
    currentLevel = lvl;
    playerPos = [...lvl.start];
    collectedTreasures = [];
    totalTreasures = 0;
    moveCount = 0; wallBumps = 0; moveHistory = [];
    distances = computeDistances(lvl.maze, lvl.goal);
    startTime = Date.now();
    goalRevealed = true;
    playBg('correct');

    document.getElementById('hud-level').innerText = 'Demo Mode';
    document.getElementById('move-count').innerText = '0';
    document.getElementById('hud-treasures').style.display = 'none';
    updateVisuals();
    drawMaze();
    setView('PLAYING');
    showDemoBanner(DEMO_STEPS[0]);
    setTimeout(() => {
        speakText(DEMO_STEPS[0].intro);
        scheduleAutoAdvance(0);
    }, 400);
}

function scheduleAutoAdvance(stepIdx) {
    let step = DEMO_STEPS[stepIdx];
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
    if (demoStep >= DEMO_STEPS.length) { endDemo(); return; }
    let step = DEMO_STEPS[demoStep];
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
// Returns true = block the key; false = let it through.
function demoFilterKey(e) {
    if (!demoActive) return false;
    if (gameState !== 'PLAYING') return false;

    let step = DEMO_STEPS[demoStep];
    if (!step || step.allowedKeys === null) return false;  // free play

    let allowed = step.allowedKeys;

    // Block all keys (auto-advance step) or wrong key
    if (allowed.length === 0 || !allowed.includes(e.key)) {
        flashBlocked();
        // Speak the hint with a 1.5 s debounce so it's not too repetitive
        let now = Date.now();
        if (now - demoBlockSpeakAt > 1500) {
            demoBlockSpeakAt = now;
            let hint = getSpokenHint(step);
            if (hint) speakText(hint);
        }
        return true;  // block the key
    }
    return false;  // allowed
}

function flashBlocked() {
    let inner = document.querySelector('.demo-banner-inner');
    if (!inner) return;
    inner.classList.remove('demo-flash-anim');
    void inner.offsetWidth;  // reflow to restart animation
    inner.classList.add('demo-flash-anim');
    setTimeout(() => inner.classList.remove('demo-flash-anim'), 500);
}

// ---- Event listeners (dispatched by game_input.js) ----
document.addEventListener('demo:wall', () => {
    if (!demoActive) return;
    let step = DEMO_STEPS[demoStep];
    if (step && step.waitFor === 'thud') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 300);
        setTimeout(() => advanceDemoStep(), 3200);
    }
});

document.addEventListener('demo:moved', (ev) => {
    if (!demoActive) return;
    let step = DEMO_STEPS[demoStep];
    if (!step) return;
    let { closer } = ev.detail;

    if (step.waitFor === 'move') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 3800 : 800);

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
    let step = DEMO_STEPS[demoStep];
    if (step && step.waitFor === 'intersection') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 400);
        setTimeout(() => advanceDemoStep(), msg ? 5000 : 800);
    }
});

document.addEventListener('demo:wkey', () => {
    if (!demoActive) return;
    let step = DEMO_STEPS[demoStep];
    if (step && step.waitFor === 'wkey') {
        let msg = step.afterEvent || '';
        if (msg) setTimeout(() => speakText(msg), 2000);  // after the W announcement finishes
        setTimeout(() => advanceDemoStep(), msg ? 7000 : 2000);
    }
});
