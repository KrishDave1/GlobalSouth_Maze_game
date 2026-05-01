// ===== BUILDER STATE =====
let builderMaze=[];let builderStart=[0,0];let builderGoal=[4,4];
let builderTreasures=[];let builderTraps=[];
let builderTool='path';let builderSize=5;let builderCursor=[0,0];
let builderSetupDone=false;
let builderEditMode=false; // Blockly pattern: Navigate vs Edit
const CYCLE_TYPES=['path','wall','start','goal','treasure','trap'];

function initBuilder(size){
    builderSize=size;builderMaze=Array.from({length:size},()=>Array(size).fill(1));
    builderStart=[0,0];builderGoal=[size-1,size-1];
    builderTreasures=[];builderTraps=[];builderCursor=[0,0];
    builderEditMode=false;
    updateBuilderModeDisplay();
    drawBuilder();
}

// ===== AltCanvas: Relational context for each cell =====
function getNeighborContext(r,c){
    let dirs=[['North',r-1,c],['South',r+1,c],['East',r,c+1],['West',r,c-1]];
    let parts=[];
    for(let [name,nr,nc] of dirs){
        if(nr<0||nr>=builderSize||nc<0||nc>=builderSize){
            parts.push(name+': edge');
        } else {
            parts.push(name+': '+getCellType(nr,nc));
        }
    }
    return parts.join('. ');
}

function getCellType(r,c){
    if(r===builderStart[0]&&c===builderStart[1])return'start';
    if(r===builderGoal[0]&&c===builderGoal[1])return'goal';
    if(builderTreasures.some(t=>t.r===r&&t.c===c))return'treasure';
    if(builderTraps.some(t=>t.r===r&&t.c===c))return'trap';
    return builderMaze[r][c]===0?'wall':'path';
}

// ===== Meta ARIA Grid: proper gridcell, single tabstop =====
function drawBuilder(){
    let grid=document.getElementById('builder-grid');
    if(!grid)return;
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
            let coordName=String.fromCharCode(65+c)+','+(r+1);
            div.setAttribute('role','gridcell');
            div.setAttribute('aria-label',coordName+' '+t);
            let label=document.createElement('span');label.className='coord-label';
            label.textContent=coordName;
            div.appendChild(label);
            div.addEventListener('click',()=>onBuilderClick(r,c));
            grid.appendChild(div);
        }
    }
}

// ===== AltCanvas: Announce cell + all four neighbors =====
function updateBuilderCursorInfo(){
    let el=document.getElementById('builder-cursor-info');
    if(!el)return;
    let r=builderCursor[0],c=builderCursor[1];
    let t=getCellType(r,c);
    let coord='column '+String.fromCharCode(65+c)+', row '+(r+1);
    let neighbors=getNeighborContext(r,c);
    let modeLabel=builderEditMode?'EDIT':'NAVIGATE';
    el.innerText=coord+' \u2014 '+t+' ['+modeLabel+']';
    // Full relational announcement (AltCanvas core finding)
    speakText(coord+'. '+t+'. '+neighbors+'.');
}

// ===== Blockly: Mode display update =====
function updateBuilderModeDisplay(){
    let modeEl=document.getElementById('builder-mode-display');
    let toolEl=document.getElementById('builder-tool-display');
    let sizeEl=document.getElementById('builder-size-display');
    if(modeEl)modeEl.textContent=builderEditMode?'EDIT':'NAVIGATE';
    if(toolEl)toolEl.textContent=builderTool;
    if(sizeEl)sizeEl.textContent=builderSize+'\u00d7'+builderSize;
}

// ===== MIT Roadmap: Grid summary on demand =====
function announceBuilderSummary(){
    let walls=0,paths=0;
    for(let r=0;r<builderSize;r++)for(let c=0;c<builderSize;c++){
        if(builderMaze[r][c]===0)walls++;else paths++;
    }
    let msg=builderSize+' by '+builderSize+' grid. '+
        'Start at column '+String.fromCharCode(65+builderStart[1])+', row '+(builderStart[0]+1)+'. '+
        'Goal at column '+String.fromCharCode(65+builderGoal[1])+', row '+(builderGoal[0]+1)+'. '+
        builderTreasures.length+' treasures. '+builderTraps.length+' traps. '+
        paths+' paths, '+walls+' walls.';
    speakText(msg);
    let statusEl=document.getElementById('builder-status');
    if(statusEl)statusEl.innerText=msg;
}

function onBuilderClick(r,c){
    if(!builderEditMode){builderEditMode=true;updateBuilderModeDisplay();}
    applyBuilderTool(r,c,builderTool);drawBuilder();updateBuilderCursorInfo();
}
function applyBuilderTool(r,c,tool){
    removeSpecial(r,c);
    if(tool==='wall')builderMaze[r][c]=0;
    else if(tool==='path')builderMaze[r][c]=1;
    else if(tool==='start'){builderMaze[r][c]=1;builderStart=[r,c];}
    else if(tool==='goal'){builderMaze[r][c]=1;builderGoal=[r,c];}
    else if(tool==='treasure'){builderMaze[r][c]=1;let names=[['Gold coin','bell'],['Silver key','chime'],['Ruby','deep'],['Emerald','chime']];let n=names[builderTreasures.length%names.length];builderTreasures.push({r,c,name:n[0],type:n[1]});}
    else if(tool==='trap'){builderMaze[r][c]=1;builderTraps.push({r,c});}
}
function cycleCellType(r,c){
    let cur=getCellType(r,c);
    let idx=CYCLE_TYPES.indexOf(cur);let next=CYCLE_TYPES[(idx+1)%CYCLE_TYPES.length];
    applyBuilderTool(r,c,next);drawBuilder();updateBuilderCursorInfo();
}
function removeSpecial(r,c){
    builderTreasures=builderTreasures.filter(t=>!(t.r===r&&t.c===c));
    builderTraps=builderTraps.filter(t=>!(t.r===r&&t.c===c));
}
function parseTextCommands(text){
    let lines=text.split('\n');
    lines.forEach(line=>{
        line=line.trim().toUpperCase();if(!line)return;
        let parts=line.split(/\s+/);let cmd=parts[0];
        function parseCoord(s){if(!s)return null;let col=s.charCodeAt(0)-65;let row=parseInt(s.slice(1))-1;if(isNaN(row)||col<0||col>=builderSize||row<0||row>=builderSize)return null;return[row,col];}
        if(cmd==='WALL'||cmd==='PATH'||cmd==='START'||cmd==='GOAL'){let pos=parseCoord(parts[1]);if(pos)applyBuilderTool(pos[0],pos[1],cmd.toLowerCase());}
        else if(cmd==='TREASURE'){let pos=parseCoord(parts[1]);if(pos){removeSpecial(pos[0],pos[1]);let tname=parts.slice(2).join(' ').replace(/-/g,' ')||'Gold coin';builderMaze[pos[0]][pos[1]]=1;builderTreasures.push({r:pos[0],c:pos[1],name:tname,type:'bell'});}}
        else if(cmd==='TRAP'){let pos=parseCoord(parts[1]);if(pos){removeSpecial(pos[0],pos[1]);builderMaze[pos[0]][pos[1]]=1;builderTraps.push({r:pos[0],c:pos[1]});}}
    });
    drawBuilder();
    let statusEl=document.getElementById('builder-status');
    if(statusEl)statusEl.innerText='\u2705 Commands applied.';
    speakText('Commands applied.');
    announceBuilderSummary();
}
async function validateAndShowSummary(){
    let res=await fetch('/api/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({maze:builderMaze,start:builderStart,goal:builderGoal})});
    let data=await res.json();
    let statusEl=document.getElementById('builder-status');
    let summEl=document.getElementById('builder-summary');
    if(!data.solvable){
        statusEl.innerText='\u274c Maze is not solvable! Connect start to goal with paths.';
        speakText('This maze is not solvable. Please connect start to goal.');
        return false;
    }
    let est=data.moves>0?data.moves+'+ moves':'unknown';
    summEl.innerText='Estimated moves: '+est+' | Treasures: '+builderTreasures.length+' | Traps: '+builderTraps.length;
    statusEl.innerText='\u2705 Maze is valid!';
    speakText('Maze is valid. Estimated '+est+' to complete.');
    return true;
}
function setupBuilder(){
    if(builderSetupDone)return;builderSetupDone=true;
    document.getElementById('builder-size').addEventListener('change',e=>{
        initBuilder(parseInt(e.target.value));
        announceBuilderSummary();
    });
    document.querySelectorAll('.tool-btn').forEach(btn=>{
        btn.addEventListener('click',()=>{
            document.querySelectorAll('.tool-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
            btn.classList.add('active');btn.setAttribute('aria-pressed','true');
            builderTool=btn.dataset.tool;
            updateBuilderModeDisplay();
            speakText(builderTool+' tool selected.');
        });
    });
    document.getElementById('builder-play').addEventListener('click',async()=>{let ok=await validateAndShowSummary();if(!ok)return;gameMode=builderTreasures.length>0?'treasure':'custom';let lvl={maze:builderMaze,start:builderStart,goal:builderGoal};if(builderTreasures.length>0)lvl.treasures=builderTreasures;if(builderTraps.length>0)lvl.traps=builderTraps;startGameWithLevel(lvl,'Custom '+builderSize+'x'+builderSize);});
    document.getElementById('builder-share').addEventListener('click',async()=>{await validateAndShowSummary();let data={maze:builderMaze,start:builderStart,goal:builderGoal,treasures:builderTreasures,traps:builderTraps,size:builderSize};navigator.clipboard.writeText(JSON.stringify(data,null,2)).then(()=>{document.getElementById('builder-status').innerText='\u2705 Copied!';speakText('Maze JSON copied to clipboard.');});});
    document.getElementById('builder-load').addEventListener('click',()=>{let json=prompt('Paste maze JSON here:');if(!json)return;try{let d=JSON.parse(json);builderSize=d.size||d.maze.length;builderMaze=d.maze;builderStart=d.start;builderGoal=d.goal;builderTreasures=d.treasures||[];builderTraps=(d.traps||[]).map(t=>Array.isArray(t)?{r:t[0],c:t[1]}:t);document.getElementById('builder-size').value=builderSize;drawBuilder();document.getElementById('builder-status').innerText='\u2705 Loaded!';speakText('Maze loaded.');announceBuilderSummary();}catch(e){document.getElementById('builder-status').innerText='\u274c Invalid JSON.';speakText('Invalid JSON.');}});
    document.getElementById('builder-clear').addEventListener('click',()=>{initBuilder(builderSize);document.getElementById('builder-status').innerText='';document.getElementById('builder-summary').innerText='';speakText('Maze cleared.');});
    document.getElementById('builder-back').addEventListener('click',()=>{setView('MENU');speakText('Main Menu.');});
    document.getElementById('builder-text-run').addEventListener('click',()=>{let txt=document.getElementById('builder-text-input').value;parseTextCommands(txt);});
}

// ===== KEYBOARD HANDLER =====
document.body.addEventListener('keydown',e=>{
    // Don't intercept keys when typing in the text command box
    if(document.activeElement&&(document.activeElement.tagName==='TEXTAREA'||document.activeElement.tagName==='INPUT'||document.activeElement.tagName==='SELECT'))return;

    if(gameState==='MENU'){
        if(e.key==='ArrowUp'){e.preventDefault();menuIndex=(menuIndex-1+MENU_COUNT)%MENU_COUNT;drawMenu();speakMenuOpt();}
        else if(e.key==='ArrowDown'){e.preventDefault();menuIndex=(menuIndex+1)%MENU_COUNT;drawMenu();speakMenuOpt();}
        else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
            e.preventDefault();
            let d=e.key==='ArrowRight'?1:-1;
            if(menuIndex===6){visualMode=(visualMode+d+3)%3;drawMenu();speakText('Visuals '+visualModes[visualMode]);}
            else if(menuIndex===7){let langs=Object.keys(langNames);let li=langs.indexOf(gameLang);gameLang=langs[(li+d+langs.length)%langs.length];drawMenu();speakText('Language: '+langNames[gameLang]);}
        }
        else if(e.key==='Enter'){
            if(menuIndex===0){diffIndex=0;startClassicGame();}
            else if(menuIndex===1){if(typeof startDemoMode==='function')startDemoMode();}
            else if(menuIndex===2){if(typeof startTreasureDemoMode==='function')startTreasureDemoMode();}
            else if(menuIndex===3||menuIndex===4){diffMenuIndex=0;drawDiffMenu();setView('DIFFICULTY');speakText('Select difficulty. Use arrow keys.');}
            else if(menuIndex===5){
                initBuilder(builderSize);setView('BUILDER');setupBuilder();
                setTimeout(()=>{
                    announceBuilderSummary();
                    setTimeout(()=>{
                        speakText('Press H for help anytime. Arrow keys to explore. E to toggle edit mode. Number keys 1 through 6 to select tools.');
                    },3000);
                },500);
            }
            else if(menuIndex===6){visualMode=(visualMode+1)%3;drawMenu();speakText('Visuals '+visualModes[visualMode]);}
            else if(menuIndex===7){let langs=Object.keys(langNames);let li=langs.indexOf(gameLang);gameLang=langs[(li+1)%langs.length];drawMenu();speakText('Language: '+langNames[gameLang]);}
        }
        else if(e.key==='r'||e.key==='R'){setView('RULES');speakRules();}
    }
    else if(gameState==='RULES'){
        if(e.key==='Escape'||e.key==='r'||e.key==='R'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='DIFFICULTY'){
        if(e.key==='ArrowUp'){e.preventDefault();diffMenuIndex=(diffMenuIndex-1+4)%4;drawDiffMenu();speakText(DIFF_OPTIONS[diffMenuIndex].label);}
        else if(e.key==='ArrowDown'){e.preventDefault();diffMenuIndex=(diffMenuIndex+1)%4;drawDiffMenu();speakText(DIFF_OPTIONS[diffMenuIndex].label);}
        else if(e.key==='Enter'){if(menuIndex===3)startRandomGame(diffMenuIndex);else if(menuIndex===4)startTreasureGame(diffMenuIndex);}
        else if(e.key==='Escape'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='BUILDER'){
        let[br,bc]=builderCursor;

        // ---- Number keys: select tool ----
        const toolKeys={'1':'path','2':'wall','3':'start','4':'goal','5':'treasure','6':'trap'};
        if(toolKeys[e.key]){
            builderTool=toolKeys[e.key];
            document.querySelectorAll('.tool-btn').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
            let btn=document.querySelector('[data-tool="'+builderTool+'"]');
            if(btn){btn.classList.add('active');btn.setAttribute('aria-pressed','true');}
            updateBuilderModeDisplay();
            speakText('Tool: '+builderTool+'.');
            return;
        }

        // ---- E: Toggle Navigate/Edit mode (Blockly) ----
        if(e.key==='e'||e.key==='E'){
            builderEditMode=!builderEditMode;
            updateBuilderModeDisplay();
            speakText(builderEditMode?'Edit mode. Space places the current tool.':'Navigate mode. Explore safely without changing cells.');
            return;
        }

        // ---- H: Help ----
        if(e.key==='h'||e.key==='H'){
            speakText('Builder help. You are in '+(builderEditMode?'Edit':'Navigate')+' mode. '+
                'Arrow keys move the cursor. Each cell announces its type and all four neighbors. '+
                'Press E to toggle between Navigate and Edit mode. '+
                'In Edit mode, press Space to place the current tool. '+
                'Number keys select tools: 1 path, 2 wall, 3 start, 4 goal, 5 treasure, 6 trap. '+
                'Current tool is '+builderTool+'. '+
                'Press I for a grid summary. S to jump to start. G to jump to goal. T to cycle treasures. '+
                'Tab to type text commands. P to play. Escape to go back.');
            return;
        }

        // ---- I: Grid summary (MIT Roadmap) ----
        if(e.key==='i'||e.key==='I'){
            announceBuilderSummary();
            return;
        }

        // ---- S: Jump to start (MIT region jump) ----
        if(e.key==='s'||e.key==='S'){
            builderCursor=[builderStart[0],builderStart[1]];
            drawBuilder();updateBuilderCursorInfo();
            return;
        }

        // ---- G: Jump to goal (MIT region jump) ----
        if(e.key==='g'||e.key==='G'){
            builderCursor=[builderGoal[0],builderGoal[1]];
            drawBuilder();updateBuilderCursorInfo();
            return;
        }

        // ---- T: Cycle through treasures (MIT region jump) ----
        if(e.key==='t'||e.key==='T'){
            if(builderTreasures.length===0){speakText('No treasures placed yet.');return;}
            // Find next treasure after current cursor position
            let curIdx=builderTreasures.findIndex(t=>t.r===builderCursor[0]&&t.c===builderCursor[1]);
            let nextIdx=(curIdx+1)%builderTreasures.length;
            let t=builderTreasures[nextIdx];
            builderCursor=[t.r,t.c];
            drawBuilder();
            speakText('Jumped to '+t.name+' at column '+String.fromCharCode(65+t.c)+', row '+(t.r+1)+'. '+(nextIdx+1)+' of '+builderTreasures.length+'.');
            return;
        }

        // ---- Tab: Focus text area ----
        if(e.key==='Tab'){
            let ta=document.getElementById('builder-text-input');
            if(ta){ta.focus();speakText('Text command box. Type commands like WALL C4 or TREASURE B2. Press Escape when done.');}
            e.preventDefault();return;
        }

        // ---- P: Play maze ----
        if(e.key==='p'||e.key==='P'){
            document.getElementById('builder-play').click();return;
        }

        // ---- Arrow keys: Move cursor ----
        if(e.key==='ArrowUp'&&br>0){builderCursor=[br-1,bc];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowDown'&&br<builderSize-1){builderCursor=[br+1,bc];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowLeft'&&bc>0){builderCursor=[br,bc-1];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}
        else if(e.key==='ArrowRight'&&bc<builderSize-1){builderCursor=[br,bc+1];drawBuilder();updateBuilderCursorInfo();e.preventDefault();}

        // ---- Space: Place tool (only in Edit mode — Blockly protection) ----
        else if(e.key===' '){
            e.preventDefault();
            if(!builderEditMode){
                speakText('Navigate mode. Press E to switch to Edit mode before placing tools.');
                return;
            }
            applyBuilderTool(br,bc,builderTool);
            drawBuilder();
            let coord='column '+String.fromCharCode(65+bc)+', row '+(br+1);
            speakText(builderTool+' placed at '+coord+'. '+getNeighborContext(br,bc)+'.');
        }

        else if(e.key==='Escape'){setView('MENU');speakText('Main Menu.');}
    }
    else if(gameState==='PLAYING'){
        // Demo mode key filter — block disallowed keys during forced tutorial steps
        if(typeof demoFilterKey==='function'&&demoFilterKey(e))return;
        if(e.key==='w'||e.key==='W'){
            announceWhereAmI();
            document.dispatchEvent(new CustomEvent('demo:wkey'));
            return;
        }
        if(e.key==='p'||e.key==='P'){announcePathReplay();return;}
        if(e.key==='v'||e.key==='V'){visualMode=(visualMode+1)%3;updateVisuals();speakText('Visuals '+visualModes[visualMode]);return;}
        if(e.key==='r'||e.key==='R'){if(typeof announceRemainingTreasures==='function')announceRemainingTreasures();return;}
        if(e.key==='Escape'){
            if(typeof demoActive!=='undefined'&&demoActive){demoActive=false;if(typeof hideDemoBanner==='function')hideDemoBanner();}
            playBg(null);clearTimeout(transitionTimeout);setView('MENU');speakText('Main Menu.');return;
        }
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
                        if(nearTrap){playTrapProximity(1);document.dispatchEvent(new CustomEvent('demo:trap-proximity'));}
                    }
                    let hitIntersection=isIntersection(maze,nr,nc);
                    if(hitIntersection)playIntersection();
                    checkLandmarks(nr,nc);
                    let trapHit=checkTrap(nr,nc);
                    let treasureGot=!trapHit&&checkTreasure(nr,nc);
                    drawMaze();
                    // Dispatch demo events after move is fully processed
                    document.dispatchEvent(new CustomEvent('demo:moved',{detail:{r:nr,c:nc,closer:newD<oldD}}));
                    if(hitIntersection)document.dispatchEvent(new CustomEvent('demo:intersection'));
                    if(trapHit)document.dispatchEvent(new CustomEvent('demo:trap'));
                    if(treasureGot)document.dispatchEvent(new CustomEvent('demo:treasure'));
                    if(nr===currentLevel.goal[0]&&nc===currentLevel.goal[1])winGame();
                }else{
                    playThud();wallBumps++;speakText('Wall.');
                    document.dispatchEvent(new CustomEvent('demo:wall'));
                }
            }else{
                playThud();wallBumps++;speakText('Wall.');
                document.dispatchEvent(new CustomEvent('demo:wall'));
            }
        }
    }
    else if(gameState==='GAMEOVER'&&e.key==='Enter'){clearTimeout(transitionTimeout);setView('MENU');speakText('Main Menu.');}
});

// ===== RULES READER =====
function speakRules(){
    let classic='Classic Mode: You start at a named position. Move using arrow keys. A bump sound plays if you walk into a wall. Correct-direction music plays when you face the goal. Wrong-direction music plays when you move away. Press W to hear your position. Press P for a path replay.';
    let treasure='Treasure Hunt: Collect all named treasures before reaching the goal. Treasures appear one at a time. The music guides you to each one sequentially. Traps send you back to the start with a falling sound. Press W to hear your current target. Press R to list remaining treasures.';
    let scoring='Scoring: Your score is based on time, moves, and wall bumps. Fewer moves and bumps means a higher score.';
    speakText(classic+' '+treasure+' '+scoring);
}

// ===== BOOT =====
drawMenu();
speakText('Welcome to EchoSteps, a sound-based maze navigation game. Use the Up and Down arrow keys to toggle between menu options, and press Enter to select. During the game, use arrow keys to move. Press W to hear your current position, V to toggle visual modes, P for path replay, and Escape to return to the menu at any time. Press R now to hear the full rules.');
document.body.focus();
