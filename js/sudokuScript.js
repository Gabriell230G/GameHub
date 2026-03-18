let puzzle=[], solution=[], userGrid=[], selected=null, errors=0, hints=3, seconds=0, timer=null, started=false, currentDiff='med', solved=false;

// Simple sudoku generator
function generateSudoku(){
  const grid=Array.from({length:9},()=>Array(9).fill(0));
  fillGrid(grid);
  return grid;
}

function fillGrid(g){
  for(let r=0;r<9;r++)for(let c=0;c<9;c++){
    if(g[r][c]===0){
      const nums=shuffle([1,2,3,4,5,6,7,8,9]);
      for(const n of nums){
        if(isValid(g,r,c,n)){
          g[r][c]=n;
          if(fillGrid(g))return true;
          g[r][c]=0;
        }
      }
      return false;
    }
  }
  return true;
}

function isValid(g,r,c,n){
  for(let i=0;i<9;i++)if(g[r][i]===n||g[i][c]===n)return false;
  const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(g[br+i][bc+j]===n)return false;
  return true;
}

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function makePuzzle(sol,remove){
  const p=sol.map(r=>[...r]);
  let cells=shuffle(Array.from({length:81},(_,i)=>i));
  let removed=0;
  for(const idx of cells){
    if(removed>=remove)break;
    const r=Math.floor(idx/9),c=idx%9;
    const bak=p[r][c];p[r][c]=0;
    // simple uniqueness check skipped for performance — just remove cells
    removed++;
  }
  return p;
}

const REMOVE={easy:35,med:46,hard:55};

function newGame(diff){
  currentDiff=diff;
  ['easy','med','hard'].forEach(d=>document.getElementById('sd-'+d).className='su-diff-btn');
  document.getElementById('sd-'+diff).className='su-diff-btn active';
  clearInterval(timer);seconds=0;errors=0;hints=3;started=false;solved=false;selected=null;
  document.getElementById('su-time').textContent='0s';
  document.getElementById('su-errors').textContent='0';
  document.getElementById('su-hints').textContent='3';
  document.getElementById('su-status').textContent='Preencha o grid!';
  document.getElementById('su-status').style.color='#d4d0c8';

  solution=generateSudoku();
  puzzle=makePuzzle(solution,REMOVE[diff]);
  userGrid=puzzle.map(r=>[...r]);
  renderGrid();
}

function renderGrid(){
  const container=document.getElementById('su-grid');
  container.innerHTML='';
  for(let r=0;r<9;r++)for(let c=0;c<9;c++){
    const idx=r*9+c;
    const el=document.createElement('div');
    el.className='su-cell'+(puzzle[r][c]?' given':'');
    el.dataset.r=r;el.dataset.c=c;
    if(userGrid[r][c])el.textContent=userGrid[r][c];

    // highlight
    if(selected!==null){
      const sr=Math.floor(selected/9),sc=selected%9;
      if(idx===selected)el.classList.add('selected');
      else if(r===sr||c===sc||(Math.floor(r/3)===Math.floor(sr/3)&&Math.floor(c/3)===Math.floor(sc/3)))el.classList.add('highlight');
    }

    // color
    if(!puzzle[r][c]&&userGrid[r][c]){
      if(userGrid[r][c]===solution[r][c])el.classList.add('correct');
      else el.classList.add('error');
    }

    if(!puzzle[r][c])el.onclick=()=>{selected=idx;if(!started){started=true;timer=setInterval(()=>{seconds++;document.getElementById('su-time').textContent=seconds+'s';},1000);}renderGrid();};
    container.appendChild(el);
  }
}

function inputNum(n){
  if(selected===null||solved)return;
  const r=Math.floor(selected/9),c=selected%9;
  if(puzzle[r][c])return;
  if(!started){started=true;timer=setInterval(()=>{seconds++;document.getElementById('su-time').textContent=seconds+'s';},1000);}
  userGrid[r][c]=n||0;
  if(n&&n!==solution[r][c]){errors++;document.getElementById('su-errors').textContent=errors;}
  renderGrid();
  checkComplete();
}

function useHint(){
  if(hints<=0||solved)return;
  // find an empty or wrong cell
  const empties=[];
  for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(!puzzle[r][c]&&userGrid[r][c]!==solution[r][c])empties.push([r,c]);
  if(!empties.length)return;
  const[r,c]=empties[Math.floor(Math.random()*empties.length)];
  userGrid[r][c]=solution[r][c];
  hints--;
  document.getElementById('su-hints').textContent=hints;
  selected=r*9+c;
  renderGrid();checkComplete();
}

function checkComplete(){
  for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(userGrid[r][c]!==solution[r][c])return;
  solved=true;clearInterval(timer);
  document.getElementById('su-status').textContent='🎉 Resolvido em '+seconds+'s!';
  document.getElementById('su-status').style.color='#c8a84a';
}

document.addEventListener('keydown',e=>{
  if(selected===null)return;
  if(e.key>='1'&&e.key<='9')inputNum(parseInt(e.key));
  else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')inputNum(0);
  else if(e.key==='ArrowUp'&&selected>=9){selected-=9;renderGrid();e.preventDefault();}
  else if(e.key==='ArrowDown'&&selected<72){selected+=9;renderGrid();e.preventDefault();}
  else if(e.key==='ArrowLeft'&&selected%9>0){selected--;renderGrid();e.preventDefault();}
  else if(e.key==='ArrowRight'&&selected%9<8){selected++;renderGrid();e.preventDefault();}
});

newGame('med');