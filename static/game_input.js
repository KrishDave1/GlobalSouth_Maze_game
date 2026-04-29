// ===== BUILDER STATE =====
let builderMaze=[];let builderStart=[0,0];let builderGoal=[4,4];
let builderTreasures=[];let builderTraps=[];let builderLandmarks=[];
let builderTool='path';let builderSize=5;let builderCursor=[0,0];
let builderSetupDone=false;
const CYCLE_TYPES=['path','wall','start','goal','treasure','trap','landmark'];

function initBuilder(size){
    builderSize=size;builderMaze=Array.from({length:size},()=>Array(size).fill(1));
    builderStart=[0,0];builderGoal=[size-1,size-1];
    builderTreasures=[];builderTraps=[];builderLandmarks=[];builderCursor=[0,0];
    drawBuilder();updateBuilderCursorInfo();
}
function getCellType(r,c){
    if(r===builderStart[0]&&c===builderStart[1])return'start';
    if(r===builderGoal[0]&&c===builderGoal[1])return'goal';
    if(builderTreasures.some(t=>t.r===r&&t.c===c))return'treasure';
    if(builderTraps.some(t=>t.r===r&&t.c===c))return'trap';
    if(builderLandmarks.some(l=>l.r===r&&l.c===c))return'landmark';
    return builderMaze[r][c]===0?'wall':'path';
}
function drawBuilder(){
    let grid=document.getElementById('builder-grid');
    let cs=Math.min(50,400/builderSize);
    grid.style.gridTemplateColumns=`repeat(${builderSize},${cs}px)`;
    grid.style.gridTemplateRows=`repeat(${builderSize},${cs}px)`;
    grid.innerHTML='';
    for(let r=0;r<builderSize;r++){
        for(let c=0;c<builderSize;c++){
            let div=document.createElement('div');
            let t=getCellType(r,c);
            let cls='builder-cell b-'+t;
            if(r===builderCursor[0]&&c===builderCursor[1])cls+=' b-cursor';
            div.className=cls;div.dataset.r=r;div.dataset.c=c;
            let label=document.createElement('span');label.className='coord-label';
            label.textContent=String.fromCharCode(65+c)+','+(r+1);
            div.appendChild(label);
            div.addEventListener('click',()=>onBuilderClick(r,c));
            grid.appendChild(div);
        }
    }
}
function updateBuilderCursorInfo(){
    let el=document.getElementById('builder-cursor-info');
    if(!el)return;
    let t=getCellType(builderCursor[0],builderCursor[1]);
    let name=String.fromCharCode(65+builderCursor[1])+','+(builderCursor[0]+1);
    el.innerText='Cursor: '+name+' — '+t;
    speakText('column '+String.fromCharCode(65+builderCursor[1])+', row '+(builderCursor[0]+1)+'. '+t+'.');
}
function onBuilderClick(r,c){applyBuilderTool(r,c,builderTool);drawBuilder();}
function applyBuilderTool(r,c,tool){
    removeSpecial(r,c);
    if(tool==='wall')builderMaze[r][c]=0;
    else if(tool==='path')builderMaze[r][c]=1;
    else if(tool==='start'){builderMaze[r][c]=1;builderStart=[r,c];}
    else if(tool==='goal'){builderMaze[r][c]=1;builderGoal=[r,c];}
    else if(tool==='treasure'){builderMaze[r][c]=1;let names=[['Gold coin','bell'],['Silver key','chime'],['Ruby','deep'],['Emerald','chime']];let n=names[builderTreasures.length%names.length];builderTreasures.push({r,c,name:n[0],type:n[1]});}
    else if(tool==='trap'){builderMaze[r][c]=1;builderTraps.push({r,c});}
    else if(tool==='landmark'){builderMaze[r][c]=1;let lname=prompt('Landmark name (e.g. Fountain, Door):','Landmark');builderLandmarks.push({r,c,name:lname||'Landmark'});}
}
function cycleCellType(r,c){
    let cur=getCellType(r,c);
    let idx=CYCLE_TYPES.indexOf(cur);let next=CYCLE_TYPES[(idx+1)%CYCLE_TYPES.length];
    applyBuilderTool(r,c,next);drawBuilder();updateBuilderCursorInfo();
}
function removeSpecial(r,c){
    builderTreasures=builderTreasures.filter(t=>!(t.r===r&&t.c===c));
    builderTraps=builderTraps.filter(t=>!(t.r===r&&t.c===c));
    builderLandmarks=builderLandmarks.filter(l=>!(l.r===r&&l.c===c));
}
function parseTextCommands(text){
    let lines=text.split('\n');
    lines.forEach(line=>{
        line=line.trim().toUpperCase();if(!line)return;
        let parts=line.split(/\s+/);let cmd=parts[0];
        // Parse coord like C4 -> r=3,c=2
        function parseCoord(s){if(!s)return null;let col=s.charCodeAt(0)-65;let row=parseInt(s.slice(1))-1;if(isNaN(row)||col<0||col>=builderSize||row<0||row>=builderSize)return null;return[row,col];}
        if(cmd==='WALL'||cmd==='PATH'||cmd==='START'||cmd==='GOAL'){let pos=parseCoord(parts[1]);if(pos)applyBuilderTool(pos[0],pos[1],cmd.toLowerCase());}
        else if(cmd==='TREASURE'){let pos=parseCoord(parts[1]);if(pos){removeSpecial(pos[0],pos[1]);let tname=parts.slice(2).join(' ').replace(/-/g,' ')||'Gold coin';builderMaze[pos[0]][pos[1]]=1;builderTreasures.push({r:pos[0],c:pos[1],name:tname,type:'bell'});}}
        else if(cmd==='TRAP'){let pos=parseCoord(parts[1]);if(pos){removeSpecial(pos[0],pos[1]);builderMaze[pos[0]][pos[1]]=1;builderTraps.push({r:pos[0],c:pos[1]});}}
        else if(cmd==='LANDMARK'){let pos=parseCoord(parts[1]);if(pos){let lname=parts.slice(2).join(' ')||'Landmark';removeSpecial(pos[0],pos[1]);builderMaze[pos[0]][pos[1]]=1;builderLandmarks.push({r:pos[0],c:pos[1],name:lname});}}
    });
    drawBuilder();document.getElementById('builder-status').innerText='✅ Commands applied.';speakText('Commands applied.');
}
async function validateAndShowSummary(){
    let res=await fetch('/api/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({maze:builderMaze,start:builderStart,goal:builderGoal})});
    let data=await res.json();
    let statusEl=document.getElementById('builder-status');
    let summEl=document.getElementById('builder-summary');
    if(!data.solvable){
        statusEl.innerText='❌ Maze is not solvable! Connect start to goal with paths.';
        speakText('This maze is not solvable. Please connect start to goal.');
        return false;
    }
    let est=data.moves>0?data.moves+'+ moves':'unknown';
    summEl.innerText=`Estimated moves: ${est} | Treasures: ${builderTreasures.length} | Traps: ${builderTraps.length} | Landmarks: ${builderLandmarks.length}`;
    statusEl.innerText='✅ Maze is valid!';
    speakText('Maze is valid. Estimated '+est+' to complete.');
    return true;
}
function setupBuilder(){
    if(builderSetupDone)return;builderSetupDone=true;
    document.getElementById('builder-size').addEventListener('change',e=>initBuilder(parseInt(e.target.value)));
    document.querySelectorAll('.tool-btn').forEach(btn=>{btn.addEventListener('click',()=>{document.querySelectorAll('.tool-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');builderTool=btn.dataset.tool;});});
    document.getElementById('builder-play').addEventListener('click',async()=>{let ok=await validateAndShowSummary();if(!ok)return;gameMode=builderTreasures.length>0?'treasure':'custom';let lvl={maze:builderMaze,start:builderStart,goal:builderGoal};if(builderTreasures.length>0)lvl.treasures=builderTreasures;if(builderTraps.length>0)lvl.traps=builderTraps;if(builderLandmarks.length>0)lvl.landmarks=builderLandmarks;startGameWithLevel(lvl,'Custom '+builderSize+'x'+builderSize);});
    document.getElementById('builder-preview').addEventListener('click',async()=>{let ok=await validateAndShowSummary();if(!ok)return;gameMode='preview';let lvl={maze:builderMaze,start:builderStart,goal:builderGoal,landmarks:builderLandmarks};startGameWithLevel(lvl,'Preview');});
    document.getElementById('builder-share').addEventListener('click',async()=>{await validateAndShowSummary();let data={maze:builderMaze,start:builderStart,goal:builderGoal,treasures:builderTreasures,traps:builderTraps,landmarks:builderLandmarks,size:builderSize};navigator.clipboard.writeText(JSON.stringify(data,null,2)).then(()=>{document.getElementById('builder-status').innerText='✅ Copied!';speakText('Maze JSON copied to clipboard.');});});
    document.getElementById('builder-load').addEventListener('click',()=>{let json=prompt('Paste maze JSON here:');if(!json)return;try{let d=JSON.parse(json);builderSize=d.size||d.maze.length;builderMaze=d.maze;builderStart=d.start;builderGoal=d.goal;builderTreasures=d.treasures||[];builderTraps=(d.traps||[]).map(t=>Array.isArray(t)?{r:t[0],c:t[1]}:t);builderLandmarks=d.landmarks||[];document.getElementById('builder-size').value=builderSize;drawBuilder();document.getElementById('builder-status').innerText='✅ Loaded!';speakText('Maze loaded.');}catch(e){document.getElementById('builder-status').innerText='❌ Invalid JSON.';speakText('Invalid JSON.');}});
    document.getElementById('builder-clear').addEventListener('click',()=>{initBuilder(builderSize);document.getElementById('builder-status').innerText='';document.getElementById('builder-summary').innerText='';speakText('Maze cleared.');});
    document.getElementById('builder-back').addEventListener('click',()=>{setView('MENU');speakText('Main Menu.');});
    document.getElementById('builder-text-run').addEventListener('click',()=>{let txt=document.getElementById('builder-text-input').value;parseTextCommands(txt);});
}

// ===== KEYBOARD HANDLER =====
document.body.addEventListener('keydown',e=>{
    if(gameState==='MENU'){
        if(e.key==='ArrowUp'){menuIndex=(menuIndex-1+MENU_COUNT)%MENU_COUNT;drawMenu();speakMenuOpt();}
        else if(e.key==='ArrowDown'){menuIndex=(menuIndex+1)%MENU_COUNT;drawMenu();speakMenuOpt();}
        else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
            let d=e.key==='ArrowRight'?1:-1;
            if(menuIndex===4){visualMode=(visualMode+d+3)%3;drawMenu();speakText('Visuals '+visualModes[visualMode]);}
            else if(menuIndex===5){let langs=Object.keys(langNames);let li=langs.indexOf(gameLang);gameLang=langs[(li+d+langs.length)%langs.length];drawMenu();speakText('Language: '+langNames[gameLang]);}
            else if(menuIndex===6){const lm=[0,20,30,40,50,100];let cl=moveLimitEnabled?moveLimit:0;let i=lm.indexOf(cl);if(i===-1)i=0;let nl=lm[(i+d+lm.length)%lm.length];moveLimitEnabled=nl>0;moveLimit=nl;drawMenu();speakText('Move Limit: '+(nl>0?nl:'OFF'));}
        }
        else if(e.key==='Enter'){
            if(menuIndex===0){diffIndex=0;startClassicGame();}
            else if(menuIndex===1||menuIndex===2){diffMenuIndex=0;drawDiffMenu();setView('DIFFICULTY');speakText('Select difficulty. Use arrow keys.');}
            else if(menuIndex===3){initBuilder(builderSize);setView('BUILDER');setupBuilder();speakText('Maze Builder. Use arrow keys to move cursor, Space to cycle cell type.');}
            else if(menuIndex===4){visualMode=(visualMode+1)%3;drawMenu();speakText('Visuals '+visualModes[visualMode]);}
            else if(menuIndex===5){let langs=Object.keys(langNames);let li=langs.indexOf(gameLang);gameLang=langs[(li+1)%langs.length];drawMenu();speakText('Language: '+langNames[gameLang]);}
            else if(menuIndex===6){const lm=[0,20,30,40,50,100];let cl=moveLimitEnabled?moveLimit:0;let i=lm.indexOf(cl);if(i===-1)i=0;let nl=lm[(i+1)%lm.length];moveLimitEnabled=nl>0;moveLimit=nl;drawMenu();speakText('Move Limit: '+(nl>0?nl:'OFF'));}
        }
        else if(e.key==='r'||e.key==='R'){setView('RULES');speakRules();}
    }
    else if(gameState==='RULES'){
        if(e.key==='Escape'||e.key==='r'||e.key==='R'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='DIFFICULTY'){
        if(e.key==='ArrowUp'){diffMenuIndex=(diffMenuIndex-1+4)%4;drawDiffMenu();speakText(DIFF_OPTIONS[diffMenuIndex].label);}
        else if(e.key==='ArrowDown'){diffMenuIndex=(diffMenuIndex+1)%4;drawDiffMenu();speakText(DIFF_OPTIONS[diffMenuIndex].label);}
        else if(e.key==='Enter'){if(menuIndex===1)startRandomGame(diffMenuIndex);else if(menuIndex===2)startTreasureGame(diffMenuIndex);}
        else if(e.key==='Escape'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='BUILDER'){
        let[br,bc]=builderCursor;
        if(e.key==='ArrowUp'&&br>0){builderCursor=[br-1,bc];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowDown'&&br<builderSize-1){builderCursor=[br+1,bc];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowLeft'&&bc>0){builderCursor=[br,bc-1];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowRight'&&bc<builderSize-1){builderCursor=[br,bc+1];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key===' '){cycleCellType(br,bc);e.preventDefault();}
        else if(e.key==='Escape'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='PLAYING'){
        if(e.key==='w'||e.key==='W'){announceWhereAmI();return;}
        if(e.key==='p'||e.key==='P'){announcePathReplay();return;}
        if(e.key==='v'||e.key==='V'){visualMode=(visualMode+1)%3;updateVisuals();speakText('Visuals '+visualModes[visualMode]);return;}
        if(e.key==='r'||e.key==='R'){if(typeof announceRemainingTreasures==='function')announceRemainingTreasures();return;}
        if(e.key==='Escape'){playBg(null);clearTimeout(transitionTimeout);setView('MENU');speakText('Main Menu.');return;}
        let dirs={'ArrowUp':[-1,0],'ArrowDown':[1,0],'ArrowLeft':[0,-1],'ArrowRight':[0,1]};
        if(dirs[e.key]){
            e.preventDefault();
            let[dr,dc]=dirs[e.key];let r=playerPos[0],c=playerPos[1];
            let nr=r+dr,nc=c+dc;let maze=currentLevel.maze;
            if(nr>=0&&nr<maze.length&&nc>=0&&nc<maze[0].length){
                if(maze[nr][nc]===1){
                    let oldD=distances[r][c],newD=distances[nr][nc];
                    playerPos=[nr,nc];moveCount++;
                    document.getElementById('move-count').innerText=moveCount;
                    moveHistory.push(dirName(dr,dc));
                    playBg(newD>oldD?'wrong':'correct');
                    // proximity cues — only pulse for the current active target
                    if(gameMode==='treasure'){
                        let activeTreasure=typeof getActiveTargetTreasure==='function'?getActiveTargetTreasure():null;
                        if(activeTreasure){
                            let d=manhattanDist(playerPos,[activeTreasure.r,activeTreasure.c]);
                            if(d<=3)playTreasureProximity(d,activeTreasure.type||'bell');
                        }
                        let nearTrap=(currentLevel.traps||[]).some(t=>manhattanDist(playerPos,[t.r,t.c])===1);
                        if(nearTrap)playTrapProximity(1);
                    }
                    if(isIntersection(maze,nr,nc))playIntersection();
                    checkLandmarks(nr,nc);
                    if(!checkTrap(nr,nc))checkTreasure(nr,nc);
                    drawMaze();
                    // move limit check
                    if(moveLimitEnabled&&moveLimit>0){
                        let left=moveLimit-moveCount;
                        document.getElementById('move-limit-count').innerText=left;
                        if(left<=0){speakText('Move limit reached! Game over.');playBg(null);setView('MENU');return;}
                        if(left===10||left===5||left===3||left===1)speakText(left+' moves remaining!');
                    }
                    if(nr===currentLevel.goal[0]&&nc===currentLevel.goal[1])winGame();
                }else{playThud();wallBumps++;speakText('Wall.');}
            }else{playThud();wallBumps++;speakText('Wall.');}
        }
    }
    else if(gameState==='QUIZ'){
        let dirs={'ArrowUp':[-1,0],'ArrowDown':[1,0],'ArrowLeft':[0,-1],'ArrowRight':[0,1]};
        if(dirs[e.key]){e.preventDefault();handleQuizAnswer(dirs[e.key][0],dirs[e.key][1]);}
    }
    else if(gameState==='GAMEOVER'&&e.key==='Enter'){clearTimeout(transitionTimeout);setView('MENU');speakText('Main Menu.');}
});

// ===== RULES READER =====
function speakRules(){
    let classic='Classic Mode rules: You start at a named position. Move using arrow keys. The maze has walls. A bump sound plays if you try to walk through one. Correct-direction music plays when you face the goal. Wrong-direction music plays when you move away. Press W to hear your position and distance. Press P for a path replay.';
    let treasure='Treasure Hunt rules: Collect all named treasures before reaching the goal. Treasures play proximity tones that get louder as you approach. Each treasure has a distinct sound. Traps reset you to the start. Listen for the harsh buzz, it is very different from treasure tones. Press W to hear your position and nearest treasure.';
    let scoring='Scoring: Your score is based on time, moves, and wall bumps. Fewer moves and bumps means a higher score. Compass direction is announced after every move. At the end, an orientation quiz tests your spatial memory.';
    speakText(classic+' '+treasure+' '+scoring);
}

// ===== BOOT =====
drawMenu();
speakText('Main Menu Loaded. Use arrow keys to navigate. Press R for rules.');
document.body.focus();
