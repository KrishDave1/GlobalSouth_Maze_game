// ===== STATE =====
let LEVELS={};let diffKeys=["4x4","5x5","6x6","7x7","8x8","9x9","10x10"];let diffIndex=0;
let visualModes=["FULL","WIREFRAME","PITCH BLACK"];let visualMode=0;
let gameState='MENU';let menuIndex=0;let diffMenuIndex=0;
let gameMode='classic';let playerPos=[0,0];let distances=null;
let startTime=0;let transitionTimeout=null;let currentLevel=null;
let collectedTreasures=[];let totalTreasures=0;
let moveCount=0;let wallBumps=0;let moveHistory=[];
let moveLimit=0;let moveLimitEnabled=false;
let gameLang='en-US';let langNames={'en-US':'English','hi-IN':'Hindi'};
let landmarks=[];
// sequential treasure hunt state
let treasureSequence=[];   // ordered array of treasure objects
let sequenceIndex=0;       // which treasure is currently active
let goalRevealed=false;    // goal is hidden until all treasures collected

// ===== SPEECH =====
function ariaAnnounce(txt){let el=document.getElementById('aria-announcer');if(el){el.textContent='';setTimeout(()=>el.textContent=txt,50);}}
function speakText(txt){
    ariaAnnounce(txt);
    if(!('speechSynthesis' in window))return;
    window.speechSynthesis.cancel();
    let u=new SpeechSynthesisUtterance(txt);
    u.rate=1.0;u.lang=gameLang;
    
    // audio ducking
    u.onstart = () => { if(typeof setBgDucking === 'function') setBgDucking(true); };
    u.onend = () => { if(typeof setBgDucking === 'function') setBgDucking(false); };
    u.onerror = () => { if(typeof setBgDucking === 'function') setBgDucking(false); };

    // pick hindi voice if available
    if(gameLang==='hi-IN'){
        let voices=window.speechSynthesis.getVoices();
        let hv=voices.find(v=>v.lang.startsWith('hi'));
        if(hv)u.voice=hv;
    }
    window.speechSynthesis.speak(u);
}

// ===== COORD =====
function coordToName(r,c){return 'column '+String.fromCharCode(65+c)+', row '+(r+1);}
function manhattanDist(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);}
function dirName(dr,dc){if(dr===-1)return'North';if(dr===1)return'South';if(dc===1)return'East';return'West';}

// ===== INIT =====
document.body.addEventListener('click',()=>{if(gameState==='MENU')speakText('Welcome to EchoSteps! Use arrow keys to navigate the menu.');},{once:true});
fetch('/api/levels').then(r=>r.json()).then(d=>{LEVELS=d;});

// ===== MAZE HELPERS =====
function computeDistances(maze,goal){
    const rows=maze.length,cols=maze[0].length;
    const dists=Array.from({length:rows},()=>Array(cols).fill(Infinity));
    const q=[{r:goal[0],c:goal[1],d:0}];dists[goal[0]][goal[1]]=0;
    while(q.length){
        const {r,c,d}=q.shift();
        for(let[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){
            const nr=r+dr,nc=c+dc;
            if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&maze[nr][nc]===1&&dists[nr][nc]===Infinity){dists[nr][nc]=d+1;q.push({r:nr,c:nc,d:d+1});}
        }
    }
    return dists;
}
function isIntersection(maze,x,y){let n=0;for(let[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]]){let nx=x+dx,ny=y+dy;if(nx>=0&&nx<maze.length&&ny>=0&&ny<maze[0].length&&maze[nx][ny]===1)n++;}return n>=3;}

// ===== VIEW =====
function setView(v){
    ['menu-view','rules-view','difficulty-view','builder-view','game-view','quiz-view','game-over-view'].forEach(id=>{let el=document.getElementById(id);if(el)el.style.display='none';});
    const map={MENU:'menu-view',RULES:'rules-view',DIFFICULTY:'difficulty-view',BUILDER:'builder-view',PLAYING:'game-view',QUIZ:'quiz-view',GAMEOVER:'game-over-view'};
    let el=document.getElementById(map[v]);if(el)el.style.display=v==='GAMEOVER'?'block':'flex';
    gameState=v;
}
function updateVisuals(){let c=document.getElementById('game-view');if(c)c.className='game-container '+(['','blind-mode','pitch-black-mode'][visualMode]||'');}

// ===== MENU =====
const MENU_COUNT=7;
function drawMenu(){
    ['opt-classic','opt-random','opt-treasure','opt-builder','opt-visual','opt-lang','opt-limit'].forEach((id,i)=>{let el=document.getElementById(id);if(el)el.className='menu-item'+(i===menuIndex?' selected':'');});
    if(document.getElementById('visual-display'))document.getElementById('visual-display').innerText=visualModes[visualMode];
    if(document.getElementById('lang-display'))document.getElementById('lang-display').innerText=langNames[gameLang];
    if(document.getElementById('limit-display'))document.getElementById('limit-display').innerText=moveLimitEnabled?moveLimit:'OFF';
}
function speakMenuOpt(){
    const labels=['Classic Mode. Play through mazes from small to big.','Random Maze. A brand new maze every time.','Treasure Hunt. Find hidden treasures and avoid traps.','Maze Builder. Create custom mazes.','Toggle Visuals. Currently '+visualModes[visualMode],'Language. Currently '+langNames[gameLang],'Move Limit. Currently '+(moveLimitEnabled?moveLimit:'OFF')];
    speakText(labels[menuIndex]);
}
const DIFF_OPTIONS=[{size:5,diff:'easy',label:'Easy, 5 by 5'},{size:7,diff:'medium',label:'Medium, 7 by 7'},{size:9,diff:'hard',label:'Hard, 9 by 9'},{size:10,diff:'hard',label:'Expert, 10 by 10'}];
function drawDiffMenu(){['diff-easy','diff-medium','diff-hard','diff-expert'].forEach((id,i)=>{document.getElementById(id).className='menu-item'+(i===diffMenuIndex?' selected':'');});}

// ===== SEQUENTIAL TREASURE TARGETING =====
function buildTreasureSequence(lvl){
    // BFS greedy order: start -> nearest treasure -> next nearest from there -> goal
    let unsorted=[...(lvl.treasures||[])];
    let order=[];let cur=[...lvl.start];
    while(unsorted.length){
        let dists=computeDistances(lvl.maze,cur);
        unsorted.sort((a,b)=>dists[a.r][a.c]-dists[b.r][b.c]);
        let t=unsorted.shift();order.push(t);cur=[t.r,t.c];
    }
    return order;
}
function getActiveTarget(){
    // Returns the current target: next uncollected treasure in sequence, or goal if all collected
    if(gameMode!=='treasure')return{type:'goal',pos:currentLevel.goal};
    if(sequenceIndex<treasureSequence.length){
        let t=treasureSequence[sequenceIndex];
        return{type:'treasure',pos:[t.r,t.c],treasure:t};
    }
    return{type:'goal',pos:currentLevel.goal};
}
function updateAudioTarget(){
    // Recompute distances toward active target so correct/wrong music tracks it
    let target=getActiveTarget();
    distances=computeDistances(currentLevel.maze,target.pos);
}

// ===== START GAME =====
function startGameWithLevel(lvl,label){
    clearTimeout(transitionTimeout);
    currentLevel=lvl;playerPos=[...lvl.start];
    collectedTreasures=[];totalTreasures=(lvl.treasures||[]).length;
    moveCount=0;wallBumps=0;moveHistory=[];
    landmarks=lvl.landmarks||[];
    // Sequential treasure hunt setup
    treasureSequence=buildTreasureSequence(lvl);
    sequenceIndex=0;
    goalRevealed=(totalTreasures===0);
    updateAudioTarget();
    startTime=Date.now();
    playBg('correct');
    document.getElementById('hud-level').innerText=label;
    document.getElementById('move-count').innerText='0';
    let tEl=document.getElementById('hud-treasures');
    if(totalTreasures>0){tEl.style.display='inline';document.getElementById('treasure-count').innerText='0/'+totalTreasures;}else tEl.style.display='none';
    let mlEl=document.getElementById('hud-move-limit');
    if(moveLimitEnabled&&moveLimit>0){mlEl.style.display='inline';document.getElementById('move-limit-count').innerText=moveLimit;}else mlEl.style.display='none';
    updateVisuals();drawMaze();setView('PLAYING');
    // Announcement
    let startC=coordToName(lvl.start[0],lvl.start[1]);
    let msg=label+'! You start at '+startC+'.';
    if(totalTreasures>0){
        let traps=(lvl.traps||[]).length;
        let first=treasureSequence[0];
        msg+=' You must find '+totalTreasures+' treasure'+(totalTreasures>1?'s':'')+' before reaching the hidden goal.';
        if(traps>0)msg+=' Watch out for '+traps+' trap'+(traps>1?'s':'')+'!';
        msg+=' Your first target is '+first.name+'. Follow the music!';
    }else{
        let goalC=coordToName(lvl.goal[0],lvl.goal[1]);
        msg+=' The goal is at '+goalC+'. Go find it!';
    }
    setTimeout(()=>speakText(msg),300);
}
function startClassicGame(){gameMode='classic';let lk=diffKeys[diffIndex];let lvl=LEVELS[lk];startGameWithLevel({maze:lvl.maze,start:lvl.start,goal:lvl.goal},lk);}
function startRandomGame(si){gameMode='random';let o=DIFF_OPTIONS[si];fetch('/api/generate?size='+o.size+'&difficulty='+o.diff).then(r=>r.json()).then(d=>startGameWithLevel(d,'Random '+o.size+'x'+o.size));}
function startTreasureGame(si){gameMode='treasure';let o=DIFF_OPTIONS[si];let nt=Math.min(4,Math.floor(o.size/2));let ntr=Math.max(1,Math.floor(o.size/4));fetch('/api/generate?size='+o.size+'&difficulty='+o.diff+'&treasures='+nt+'&traps='+ntr).then(r=>r.json()).then(d=>startGameWithLevel(d,'Treasure Hunt '+o.size+'x'+o.size));}

// ===== DRAW MAZE =====
function drawMaze(){
    let lvl=currentLevel;let grid=document.getElementById('maze-grid');
    let cs=Math.min(60,500/Math.max(lvl.maze.length,lvl.maze[0].length));
    grid.style.gridTemplateColumns=`repeat(${lvl.maze[0].length},${cs}px)`;
    grid.style.gridTemplateRows=`repeat(${lvl.maze.length},${cs}px)`;
    grid.innerHTML='';
    let treasures=lvl.treasures||[];let traps=lvl.traps||[];
    let activeTarget=gameMode==='treasure'?getActiveTarget():null;
    lvl.maze.forEach((row,r)=>row.forEach((cell,c)=>{
        let cx='cell ';
        cx+=cell===0?'wall ':'path ';
        if(r===lvl.start[0]&&c===lvl.start[1])cx+='start ';
        // Goal only shown visually when revealed
        if(goalRevealed&&r===lvl.goal[0]&&c===lvl.goal[1])cx+='goal ';
        // Only the current active treasure is shown visually; collected ones vanish
        if(gameMode==='treasure'&&activeTarget&&activeTarget.type==='treasure'){
            let at=activeTarget.treasure;
            if(r===at.r&&c===at.c)cx+='treasure-cell active-target ';
        } else if(gameMode!=='treasure'){
            if(treasures.some(t=>t.r===r&&t.c===c&&!collectedTreasures.some(ct=>ct[0]===r&&ct[1]===c)))cx+='treasure-cell ';
        }
        if(traps.some(t=>t.r===r&&t.c===c))cx+='trap-cell ';
        if(landmarks.some(l=>l.r===r&&l.c===c))cx+='landmark-cell ';
        let html=`<div class="${cx}">`;
        if(r===playerPos[0]&&c===playerPos[1])html+='<div class="cell player"></div>';
        else if(goalRevealed&&r===lvl.goal[0]&&c===lvl.goal[1])html+='<div class="cell goal-obj"></div>';
        html+='</div>';
        grid.innerHTML+=html;
    }));
}

// ===== TREASURE / TRAP / LANDMARK =====
function checkTreasure(r,c){
    if(gameMode!=='treasure')return false;
    // Only check the current active target in sequence
    if(sequenceIndex>=treasureSequence.length)return false;
    let t=treasureSequence[sequenceIndex];
    if(t.r===r&&t.c===c){
        collectedTreasures.push([r,c]);
        playReceived();
        sequenceIndex++;
        let done=collectedTreasures.length,rem=totalTreasures-done;
        document.getElementById('treasure-count').innerText=done+'/'+totalTreasures;
        let msg=t.name+' collected! '+done+' of '+totalTreasures+'.';
        if(rem>0){
            let next=treasureSequence[sequenceIndex];
            msg+=' Your next target is '+next.name+' at '+coordToName(next.r,next.c)+'. Follow the music!';
        } else {
            goalRevealed=true;
            let goalC=coordToName(currentLevel.goal[0],currentLevel.goal[1]);
            msg+=' All treasures found! The exit is now at '+goalC+'. Follow the music to escape!';
        }
        updateAudioTarget();
        drawMaze();
        speakText(msg);
        return true;
    }
    return false;
}
function checkTrap(r,c){
    let tIdx = (currentLevel.traps||[]).findIndex(t=>t.r===r&&t.c===c);
    if(tIdx !== -1){
        playFallingTrap();
        speakText('Ah! You fell through a trap hole! You have landed back at the start. The trap is now gone.');
        playerPos=[...currentLevel.start];
        currentLevel.traps.splice(tIdx, 1);
        drawMaze();return true;
    }
    return false;
}
function checkLandmarks(r,c){
    for(let l of landmarks){
        if(manhattanDist([r,c],[l.r,l.c])===1){
            playLandmarkChime();
            speakText('Nearby: '+l.name+' at '+coordToName(l.r,l.c)+'.');
        }
    }
}
function getActiveTargetTreasure(){
    if(sequenceIndex<treasureSequence.length)return treasureSequence[sequenceIndex];
    return null;
}

// ===== WHERE AM I =====
function announceWhereAmI(){
    let pos=coordToName(playerPos[0],playerPos[1]);
    if(gameMode==='treasure'){
        let activeTreasure=getActiveTargetTreasure();
        if(activeTreasure){
            let msg='You are at '+pos+'. Your current target is '+activeTreasure.name+'. Follow the music to find it. '+
                    collectedTreasures.length+' of '+totalTreasures+' treasures collected.';
            speakText(msg);
        } else if(goalRevealed){
            let goalC=coordToName(currentLevel.goal[0],currentLevel.goal[1]);
            let msg='You are at '+pos+'. All treasures collected! The exit is at '+goalC+'. Follow the music!';
            speakText(msg);
        } else {
            speakText('You are at '+pos+'.');
        }
    } else {
        let goalC=coordToName(currentLevel.goal[0],currentLevel.goal[1]);
        let msg='You are at '+pos+'. The goal is at '+goalC+'.';
        speakText(msg);
    }
}

// ===== REMAINING TREASURES (R key) =====
function announceRemainingTreasures(){
    if(gameMode!=='treasure'){speakText('There are no treasures in this mode.');return;}
    let remaining=treasureSequence.slice(sequenceIndex);
    if(remaining.length===0){
        speakText('All treasures collected! Follow the music to the exit.');
        return;
    }
    // Only reveal names, not coordinates — player must follow audio
    let names=remaining.map(t=>t.name);
    let msg='You still need: '+names.join(', then ')+'.';
    if(!goalRevealed)msg+=' The exit is hidden until all are found.';
    speakText(msg);
}

// ===== PATH REPLAY =====
function announcePathReplay(){
    if(moveHistory.length===0){speakText('You have not moved yet.');return;}
    let comp=[];let c=1;
    for(let i=1;i<=moveHistory.length;i++){
        if(moveHistory[i]===moveHistory[i-1]){c++;}
        else{comp.push((c>1?c+' steps ':'')+moveHistory[i-1]);c=1;}
    }
    speakText('Your path: '+comp.join(', ')+'.');
}

// ===== WIN / QUIZ =====
function startOrientationQuiz(){
    setView('QUIZ');
    let msg='Orientation quiz! You reached the goal. Press the arrow key pointing back toward where you started.';
    document.getElementById('quiz-prompt').innerText=msg;
    speakText(msg);
}
function handleQuizAnswer(dr,dc){
    let sr=currentLevel.start[0],sc=currentLevel.start[1];
    let gr=currentLevel.goal[0],gc=currentLevel.goal[1];
    let delR=sr-gr, delC=sc-gc;
    let expectedDr=0, expectedDc=0;
    if(Math.abs(delR)>Math.abs(delC)) expectedDr=Math.sign(delR);
    else if(Math.abs(delC)>Math.abs(delR)) expectedDc=Math.sign(delC);
    
    let correct=false;
    if(Math.abs(delR)===Math.abs(delC)){
        correct=(dr===Math.sign(delR)&&dc===0)||(dc===Math.sign(delC)&&dr===0);
    } else {
        correct=(dr===expectedDr&&dc===expectedDc);
    }
    if(correct)speakText('Correct! Great spatial awareness!');
    else speakText('Not quite — the start was at '+coordToName(sr,sc)+'. Keep practicing!');
    setTimeout(()=>finishGame(),2500);
}
function winGame(){
    if(gameMode==='treasure'&&collectedTreasures.length<totalTreasures){
        speakText('The exit is still hidden! You have '+collectedTreasures.length+' of '+totalTreasures+' treasures. Find them all first!');return;
    }
    if(gameMode==='treasure'&&!goalRevealed){
        speakText('The exit is not yet revealed. Collect all treasures first!');return;
    }
    playBg(null);playWin();
    setTimeout(()=>startOrientationQuiz(),2500);
}
function finishGame(){
    let sec=(Date.now()-startTime)/1000;
    let score=Math.max(0,Math.floor(1000-sec*5-wallBumps*10-moveCount));
    document.getElementById('final-score').innerText=score;
    document.getElementById('final-time').innerText=sec.toFixed(2);
    document.getElementById('final-stats').innerHTML='Moves: '+moveCount+' &nbsp;|&nbsp; Wall bumps: '+wallBumps+'<br>Path: '+moveHistory.slice(0,12).join(', ')+(moveHistory.length>12?'...':'');
    if(gameMode==='classic'&&diffIndex<diffKeys.length-1){
        document.getElementById('game-over-text').innerText='Level Cleared!';
        speakText('Goal reached in '+sec.toFixed(1)+' seconds. Score '+score+'. '+moveCount+' moves, '+wallBumps+' bumps. Next level in 5 seconds!');
        setView('GAMEOVER');diffIndex++;transitionTimeout=setTimeout(()=>startClassicGame(),5000);
    }else{
        document.getElementById('game-over-text').innerText=gameMode==='treasure'?'All Treasures Found!':'You Beat The Game!';
        speakText('Amazing! Score: '+score+'. Moves: '+moveCount+'. Bumps: '+wallBumps+'. You are a champion!');
        setView('GAMEOVER');if(gameMode==='classic')diffIndex=0;
    }
}
