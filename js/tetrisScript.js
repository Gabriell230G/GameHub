const COLS=10, ROWS=20, SZ=20;
const canvas=document.getElementById('t-canvas');
const ctx=canvas.getContext('2d');
const nCanvas=document.getElementById('t-next-canvas');
const nCtx=nCanvas.getContext('2d');

const PIECES=[
  {shape:[[1,1,1,1]],color:'#00c8c8'},           // I
  {shape:[[1,1],[1,1]],color:'#c8c800'},           // O
  {shape:[[0,1,0],[1,1,1]],color:'#c800c8'},       // T
  {shape:[[1,0,0],[1,1,1]],color:'#c86400'},       // L
  {shape:[[0,0,1],[1,1,1]],color:'#0064c8'},       // J
  {shape:[[0,1,1],[1,1,0]],color:'#00c864'},       // S
  {shape:[[1,1,0],[0,1,1]],color:'#c80000'},       // Z
];

let board, piece, nextPiece, score, best=0, level, lines, running=false, loop, dropInterval;

function newBoard(){return Array.from({length:ROWS},()=>Array(COLS).fill(0));}

function randomPiece(){
  const p=PIECES[Math.floor(Math.random()*PIECES.length)];
  return{shape:p.shape.map(r=>[...r]),color:p.color,x:Math.floor(COLS/2)-Math.floor(p.shape[0].length/2),y:0};
}

function rotate(shape){
  const r=shape[0].length,c=shape.length;
  const rot=Array.from({length:r},()=>Array(c).fill(0));
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)rot[j][c-1-i]=shape[i][j];
  return rot;
}

function valid(shape,ox,oy){
  for(let r=0;r<shape.length;r++)for(let c=0;c<shape[r].length;c++){
    if(!shape[r][c])continue;
    const nx=ox+c,ny=oy+r;
    if(nx<0||nx>=COLS||ny>=ROWS)return false;
    if(ny>=0&&board[ny][nx])return false;
  }
  return true;
}

function place(){
  piece.shape.forEach((row,r)=>row.forEach((v,c)=>{if(v&&piece.y+r>=0)board[piece.y+r][piece.x+c]=piece.color;}));
  // clear lines
  let cleared=0;
  for(let r=ROWS-1;r>=0;r--){
    if(board[r].every(v=>v)){board.splice(r,1);board.unshift(Array(COLS).fill(0));cleared++;r++;}
  }
  if(cleared){
    const pts=[0,100,300,500,800];
    score+=(pts[cleared]||1000)*level;
    lines+=cleared;
    level=Math.floor(lines/10)+1;
    dropInterval=Math.max(80,500-level*40);
    clearInterval(loop);loop=setInterval(drop,dropInterval);
    document.getElementById('t-score').textContent=score;
    document.getElementById('t-lines').textContent=lines;
    document.getElementById('t-level').textContent=level;
    document.getElementById('t-lvl-num').textContent=level;
    document.getElementById('t-level-bar').style.width=((lines%10)*10)+'%';
    if(score>best){best=score;document.getElementById('t-best').textContent=best;}
  }
  piece=nextPiece;
  nextPiece=randomPiece();
  if(!valid(piece.shape,piece.x,piece.y)){gameOver();return;}
  drawNext();
}

function drop(){
  if(valid(piece.shape,piece.x,piece.y+1)){piece.y++;}
  else{place();}
  draw();
}

function hardDrop(){
  while(valid(piece.shape,piece.x,piece.y+1))piece.y++;
  place();draw();
}

function draw(){
  ctx.fillStyle='#1a1a1a';ctx.fillRect(0,0,COLS*SZ,ROWS*SZ);
  // grid
  ctx.strokeStyle='#242424';ctx.lineWidth=0.5;
  for(let r=0;r<ROWS;r++){ctx.beginPath();ctx.moveTo(0,r*SZ);ctx.lineTo(COLS*SZ,r*SZ);ctx.stroke();}
  for(let c=0;c<COLS;c++){ctx.beginPath();ctx.moveTo(c*SZ,0);ctx.lineTo(c*SZ,ROWS*SZ);ctx.stroke();}
  // board
  board.forEach((row,r)=>row.forEach((v,c)=>{if(v){drawBlock(ctx,c,r,v);}}));
  // ghost
  let gy=piece.y;
  while(valid(piece.shape,piece.x,gy+1))gy++;
  piece.shape.forEach((row,r)=>row.forEach((v,c)=>{if(v){ctx.fillStyle='rgba(255,255,255,0.06)';ctx.fillRect((piece.x+c)*SZ+1,(gy+r)*SZ+1,SZ-2,SZ-2);}}));
  // piece
  piece.shape.forEach((row,r)=>row.forEach((v,c)=>{if(v)drawBlock(ctx,piece.x+c,piece.y+r,piece.color);}));
}

function drawBlock(c,x,y,color){
  c.fillStyle=color;
  c.fillRect(x*SZ+1,y*SZ+1,SZ-2,SZ-2);
  c.fillStyle='rgba(255,255,255,0.15)';
  c.fillRect(x*SZ+1,y*SZ+1,SZ-2,3);
  c.fillRect(x*SZ+1,y*SZ+1,3,SZ-2);
}

function drawNext(){
  nCtx.fillStyle='#2a2a2a';nCtx.fillRect(0,0,64,64);
  const s=nextPiece.shape,bsz=12;
  const ox=Math.floor((64-s[0].length*bsz)/2);
  const oy=Math.floor((64-s.length*bsz)/2);
  s.forEach((row,r)=>row.forEach((v,c)=>{if(v){nCtx.fillStyle=nextPiece.color;nCtx.fillRect(ox+c*bsz+1,oy+r*bsz+1,bsz-2,bsz-2);}}));
}

function startGame(){
  board=newBoard();score=0;level=1;lines=0;running=true;
  dropInterval=460;
  piece=randomPiece();nextPiece=randomPiece();
  document.getElementById('t-overlay').style.display='none';
  document.getElementById('t-score').textContent=0;
  document.getElementById('t-level').textContent=1;
  document.getElementById('t-lvl-num').textContent=1;
  document.getElementById('t-lines').textContent=0;
  document.getElementById('t-level-bar').style.width='0%';
  document.getElementById('t-status').textContent='Boa sorte!';
  clearInterval(loop);loop=setInterval(drop,dropInterval);
  drawNext();draw();
}

function gameOver(){
  clearInterval(loop);running=false;
  document.getElementById('t-overlay-title').textContent=score>=best&&score>0?'★ Novo Recorde!':'Game Over';
  document.getElementById('t-overlay-title').style.color=score>=best&&score>0?'#c8a84a':'#d4d0c8';
  document.getElementById('t-overlay-sub').innerHTML=`Pontuação: <strong style="color:#d4d0c8">${score}</strong><br>Recorde: <strong style="color:#c8a84a">${best}</strong>`;
  document.getElementById('t-play-btn').textContent='Jogar Novamente';
  document.getElementById('t-overlay').style.display='flex';
  document.getElementById('t-status').textContent='Game Over';
}

document.addEventListener('keydown',e=>{
  if(!running)return;
  if(e.key==='ArrowLeft'&&valid(piece.shape,piece.x-1,piece.y)){piece.x--;draw();e.preventDefault();}
  else if(e.key==='ArrowRight'&&valid(piece.shape,piece.x+1,piece.y)){piece.x++;draw();e.preventDefault();}
  else if(e.key==='ArrowDown'){drop();e.preventDefault();}
  else if(e.key==='ArrowUp'){const rot=rotate(piece.shape);if(valid(rot,piece.x,piece.y))piece.shape=rot;draw();e.preventDefault();}
  else if(e.key===' '){hardDrop();e.preventDefault();}
});

// initial draw
ctx.fillStyle='#1a1a1a';ctx.fillRect(0,0,COLS*SZ,ROWS*SZ);
nCtx.fillStyle='#2a2a2a';nCtx.fillRect(0,0,64,64);