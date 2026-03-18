const W=400,H=260,PW=8,PH=56,BALL=7,WIN=7;
const canvas=document.getElementById('p-canvas');
const ctx=canvas.getContext('2d');

let lScore=0,rScore=0,running=false,raf,gameMode='cpu';
let lPad,rPad,ball,keys={};

function setMode(m){
  gameMode=m;
  ['cpu','pvp'].forEach(d=>document.getElementById('pm-'+d).className='p-mode-btn');
  document.getElementById('pm-'+m).className='p-mode-btn active';
  document.getElementById('p-label-r').textContent=m==='pvp'?'Jogador 2':'CPU';
}

function resetBall(dir=1){
  const angle=(Math.random()*0.6-0.3);
  const spd=3.8;
  ball={x:W/2,y:H/2,vx:spd*dir*Math.cos(angle),vy:spd*Math.sin(angle),spd};
}

function startGame(){
  lScore=0;rScore=0;
  lPad={y:H/2-PH/2,vy:0};
  rPad={y:H/2-PH/2,vy:0};
  resetBall(Math.random()<0.5?1:-1);
  running=true;
  document.getElementById('p-overlay').style.display='none';
  document.getElementById('p-score-l').textContent=0;
  document.getElementById('p-score-r').textContent=0;
  document.getElementById('p-status').textContent='Boa sorte!';
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(tick);
}

function tick(){
  if(!running){return;}
  update();draw();
  raf=requestAnimationFrame(tick);
}

function update(){
  const spd=5.5;
  // left paddle
  if(keys['w']||keys['W'])lPad.y-=spd;
  if(keys['s']||keys['S'])lPad.y+=spd;
  lPad.y=Math.max(0,Math.min(H-PH,lPad.y));

  // right paddle
  if(gameMode==='pvp'){
    if(keys['ArrowUp'])rPad.y-=spd;
    if(keys['ArrowDown'])rPad.y+=spd;
  } else {
    // CPU AI
    const center=rPad.y+PH/2;
    const target=ball.y;
    const diff=target-center;
    const aiSpd=Math.min(Math.abs(diff),4.2);
    rPad.y+=diff>0?aiSpd:-aiSpd;
  }
  rPad.y=Math.max(0,Math.min(H-PH,rPad.y));

  // ball
  ball.x+=ball.vx;
  ball.y+=ball.vy;

  // top/bottom bounce
  if(ball.y-BALL<0){ball.y=BALL;ball.vy*=-1;}
  if(ball.y+BALL>H){ball.y=H-BALL;ball.vy*=-1;}

  // left paddle collision
  if(ball.vx<0&&ball.x-BALL<PW+8&&ball.x-BALL>4&&ball.y>lPad.y-BALL&&ball.y<lPad.y+PH+BALL){
    const rel=(ball.y-(lPad.y+PH/2))/(PH/2);
    const angle=rel*0.9;
    ball.spd=Math.min(ball.spd*1.05,12);
    ball.vx=ball.spd*Math.cos(angle);
    ball.vy=ball.spd*Math.sin(angle);
    ball.x=PW+8+BALL;
  }

  // right paddle collision
  if(ball.vx>0&&ball.x+BALL>W-PW-8&&ball.x+BALL<W-4&&ball.y>rPad.y-BALL&&ball.y<rPad.y+PH+BALL){
    const rel=(ball.y-(rPad.y+PH/2))/(PH/2);
    const angle=rel*0.9;
    ball.spd=Math.min(ball.spd*1.05,12);
    ball.vx=-ball.spd*Math.cos(angle);
    ball.vy=ball.spd*Math.sin(angle);
    ball.x=W-PW-8-BALL;
  }

  // scoring
  if(ball.x<0){rScore++;document.getElementById('p-score-r').textContent=rScore;checkWin('r');resetBall(1);}
  if(ball.x>W){lScore++;document.getElementById('p-score-l').textContent=lScore;checkWin('l');resetBall(-1);}
}

function checkWin(side){
  const s=side==='l'?lScore:rScore;
  if(s>=WIN){
    running=false;
    const isLeft=side==='l';
    const who=isLeft?'Jogador':(gameMode==='pvp'?'Jogador 2':'CPU');
    document.getElementById('p-overlay-title').textContent=who+' venceu!';
    document.getElementById('p-overlay-title').style.color=isLeft?'#4fc97a':'#E24B4A';
    document.getElementById('p-overlay-sub').innerHTML=`Placar: <strong style="color:#4fc97a">${lScore}</strong> × <strong style="color:#E24B4A">${rScore}</strong>`;
    document.getElementById('p-play-btn').textContent='Jogar Novamente';
    document.getElementById('p-overlay').style.display='flex';
  }
}

function draw(){
  ctx.fillStyle='#1a1a1a';ctx.fillRect(0,0,W,H);
  // center line
  ctx.setLineDash([6,6]);ctx.strokeStyle='#2a2a2a';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();
  ctx.setLineDash([]);

  // paddles
  ctx.fillStyle='#4fc97a';
  roundRect2(ctx,8,lPad.y,PW,PH,4);
  ctx.fillStyle='#E24B4A';
  roundRect2(ctx,W-PW-8,rPad.y,PW,PH,4);

  // ball
  ctx.fillStyle='#d4d0c8';
  ctx.beginPath();ctx.arc(ball.x,ball.y,BALL,0,Math.PI*2);ctx.fill();
  // ball glow
  ctx.fillStyle='rgba(212,208,200,0.15)';
  ctx.beginPath();ctx.arc(ball.x,ball.y,BALL+4,0,Math.PI*2);ctx.fill();
}

function roundRect2(c,x,y,w,h,r){
  c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath();c.fill();
}

document.addEventListener('keydown',e=>{
  keys[e.key]=true;
  if(['ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();
});
document.addEventListener('keyup',e=>{keys[e.key]=false;});

ctx.fillStyle='#1a1a1a';ctx.fillRect(0,0,W,H);