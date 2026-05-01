// ===== audio.js — Hybrid audio engine =====
// Original .mp3/.wav files for background music + core SFX
// Web Audio API for treasure chimes, trap buzzer, proximity cues (new sounds)

// ---- Original file-based audio ----
const correctMusic = new Audio('static/sounds/correct.mp3');
correctMusic.loop = true;

const wrongMusic = new Audio('static/sounds/wrong.mp3');
wrongMusic.loop = true;
wrongMusic.volume = 0.5;

const intersectionSound = new Audio('static/sounds/intersection.wav');
intersectionSound.volume = 0.7;

const winSound = new Audio('static/sounds/completion.wav');
winSound.volume = 0.8;

const thudSound = new Audio('static/sounds/thud.mp3');
thudSound.volume = 0.8;

const receivedSound = new Audio('static/sounds/received.mp3');
receivedSound.volume = 1.0;

// ---- Background music switcher ----
let currentBgState = null;
function setBgDucking(ducking) {
    correctMusic.volume = ducking ? 0.15 : 1.0;
    wrongMusic.volume = ducking ? 0.08 : 0.5;
}
function playBg(state) {
    if (state === currentBgState) return;
    correctMusic.pause(); wrongMusic.pause();
    correctMusic.currentTime = 0; wrongMusic.currentTime = 0;
    if (state === 'correct') correctMusic.play().catch(() => {});
    else if (state === 'wrong') wrongMusic.play().catch(() => {});
    currentBgState = state;
}

// ---- One-shot SFX (file-based) ----
function playThud() {
    thudSound.currentTime = 0;
    thudSound.play().catch(() => {});
}
function playIntersection() {
    intersectionSound.currentTime = 0;
    intersectionSound.play().catch(() => {});
}
function playWin() {
    winSound.currentTime = 0;
    winSound.play().catch(() => {});
}
function playReceived() {
    receivedSound.currentTime = 0;
    receivedSound.play().catch(() => {});
}

// ===== Web Audio API — for new synthesized sounds =====
let audioCtx = null;
function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}
function playTone(freq, duration, type, vol) {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || 0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + duration);
}

// ---- Treasure chimes — distinct per type ----
function playGoldCoinChime()   { playTone(1047,0.12,'sine',0.3); setTimeout(()=>playTone(1319,0.12,'sine',0.28),80); setTimeout(()=>playTone(1568,0.25,'sine',0.22),160); }
function playSilverKeyChime()  { playTone(880,0.15,'triangle',0.25); setTimeout(()=>playTone(1175,0.2,'triangle',0.2),100); }
function playRubyChime()       { playTone(330,0.3,'sine',0.3); setTimeout(()=>playTone(440,0.25,'sine',0.25),150); }
function playEmeraldChime()    { playTone(660,0.15,'triangle',0.25); setTimeout(()=>playTone(880,0.15,'triangle',0.2),100); setTimeout(()=>playTone(1047,0.2,'triangle',0.18),200); }
function playDiamondChime()    { playTone(1175,0.1,'sine',0.3); setTimeout(()=>playTone(1397,0.1,'sine',0.25),70); setTimeout(()=>playTone(1760,0.3,'sine',0.2),140); }

function playTreasureChimeByType(type) {
    if (type === 'bell')  playGoldCoinChime();
    else if (type === 'chime') playSilverKeyChime();
    else if (type === 'deep')  playRubyChime();
    else playGoldCoinChime();
}

// ---- Trap buzzer — harsh dual-oscillator buzz ----
function playTrapBuzzer() {
    const ctx = getAudioCtx();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sawtooth'; osc1.frequency.value = 90;
    osc2.type = 'square';   osc2.frequency.value = 113;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
    osc1.start(); osc2.start();
    osc1.stop(ctx.currentTime + 0.5); osc2.stop(ctx.currentTime + 0.5);
}

function playFallingTrap() {
    playTrapBuzzer();
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 1.2);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 1.2);
    setTimeout(() => playThud(), 1200);
}

// ---- Proximity tones (scale with distance) ----
function playTreasureProximity(dist, type) {
    if (dist <= 0) return;
    const vol = Math.max(0.05, 0.35 / dist);
    const freqMap = { bell: 880, chime: 660, deep: 330 };
    const typeMap = { bell: 'sine', chime: 'triangle', deep: 'sine' };
    playTone(freqMap[type] || 660, 0.12, typeMap[type] || 'triangle', vol);
}
function playTrapProximity(dist) {
    if (dist <= 0) return;
    let vol = Math.max(0.2, 1.5 / dist);
    // Unmissable double dissonant alarm pulse
    playTone(95, 0.4, 'sawtooth', vol);
    playTone(113, 0.4, 'square', vol);
    
    setTimeout(() => {
        playTone(95, 0.4, 'sawtooth', vol);
        playTone(113, 0.4, 'square', vol);
    }, 450);
}

// ---- Landmark chime ----
function playLandmarkChime() {
    playTone(523, 0.1, 'sine', 0.15);
    setTimeout(() => playTone(659, 0.15, 'sine', 0.12), 80);
}
