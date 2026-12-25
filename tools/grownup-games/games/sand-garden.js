// Sand Garden (grown-ups): rake lines into fine sand, place smooth stones, and smooth it all away when you like.
const sand=document.createElement('canvas'),sx=sand.getContext('2d');
let K=1,tines=3,mode='rake',lastP=null,stones=[],last=performance.now(),swish=null,swG=null,speed=0;
const GAP=11;
function grain(){
  sx.fillStyle='#E7DCC6';sx.fillRect(0,0,sand.width,sand.height);
  const n=Math.round(sand.width*sand.height/40);for(let i=0;i<n;i++){const v=Math.random();sx.fillStyle=v<.5?'rgba(150,130,100,.10)':'rgba(255,255,250,.18)';sx.fillRect(Math.random()*sand.width,Math.random()*sand.height,1.2,1.2)}
}
function onFit(){K=Math.min(1,1600/Math.max(1,W));sand.width=Math.max(1,Math.round(W*K));sand.height=Math.max(1,Math.round(H*K));grain();
  for(const s of stones){s.x=Math.min(s.x,W-20);s.y=Math.min(s.y,H-20)}}
function groove(x0,y0,x1,y1){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,g=GAP*S;
  sx.lineCap='round';
  for(let t=0;t<tines;t++){const o=(t-(tines-1)/2)*g;
    const a=[(x0+nx*o)*K,(y0+ny*o)*K],b=[(x1+nx*o)*K,(y1+ny*o)*K];
    sx.strokeStyle='rgba(120,98,70,.22)';sx.lineWidth=Math.max(1.5,4.2*S*K);sx.beginPath();sx.moveTo(a[0],a[1]);sx.lineTo(b[0],b[1]);sx.stroke();
    sx.strokeStyle='rgba(255,252,240,.55)';sx.lineWidth=Math.max(1,1.6*S*K);sx.beginPath();sx.moveTo(a[0]+nx*2.2*S*K,a[1]+ny*2.2*S*K);sx.lineTo(b[0]+nx*2.2*S*K,b[1]+ny*2.2*S*K);sx.stroke();
  }
}
// Controls
const opt=document.createElement('div');opt.className='opt';
function btn(label,on,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{fn(b);});opt.appendChild(b);return b}
const tineBtns=[[1,'1 tine'],[3,'3 tines'],[5,'5 tines']].map(([n,l])=>btn(l,false,()=>{tines=n;mode='rake';sync()}));
const stoneBtn=btn('Place stone',false,()=>{mode=mode==='stone'?'rake':'stone';sync()});
btn('Smooth',false,()=>{grain();stones=[];note(220,1.2,'sine',.03);note(330,1.2,'sine',.02)});
function sync(){tineBtns.forEach((b,i)=>b.setAttribute('aria-pressed',mode==='rake'&&[1,3,5][i]===tines?'true':'false'));stoneBtn.setAttribute('aria-pressed',mode==='stone'?'true':'false')}
sync();document.body.appendChild(opt);
function startSwish(){try{if(!AC||swish)return;const len=AC.sampleRate,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  swish=AC.createBufferSource();swish.buffer=b;swish.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.7;swG=AC.createGain();swG.gain.value=0;swish.connect(f);f.connect(swG);swG.connect(AC.destination);swish.start()}catch(e){}}
function onStart(){startSwish()}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();startSwish();const x=e.clientX,y=e.clientY;
  if(mode==='stone'){if(stones.length>=9)stones.shift();const r=(18+Math.random()*22)*S;stones.push({x,y,r,c:['#8C8F93','#A7A08F','#7F8A8E','#9AA3A8'][(Math.random()*4)|0],rot:Math.random()*3});
    // ripple rings in the sand around the stone
    for(let k=1;k<=3;k++){sx.strokeStyle='rgba(120,98,70,.18)';sx.lineWidth=Math.max(1.5,3.5*S*K);sx.beginPath();sx.ellipse(x*K,y*K,(r+k*GAP*S*1.1)*K,(r*.8+k*GAP*S*1.1)*K,0,0,7);sx.stroke()}
    note(196,1,'sine',.05);return}
  lastP=[x,y];try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!lastP)return;const x=e.clientX,y=e.clientY,d=Math.hypot(x-lastP[0],y-lastP[1]);if(d<2)return;groove(lastP[0],lastP[1],x,y);speed=Math.min(1,speed+d/60);lastP=[x,y]});
cv.addEventListener('pointerup',()=>{lastP=null});cv.addEventListener('pointercancel',()=>{lastP=null});
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;speed=Math.max(0,speed-dt*3);
  if(swG&&AC)try{swG.gain.setTargetAtTime(sound&&lastP?speed*.05:0,AC.currentTime,.05)}catch(e){}
  draw();requestAnimationFrame(loop)}
function draw(){
  ctx.drawImage(sand,0,0,W,H);
  for(const s of stones){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot);
    ctx.fillStyle='rgba(60,45,30,.22)';ctx.beginPath();ctx.ellipse(4*S,6*S,s.r,s.r*.78,0,0,7);ctx.fill();
    ctx.fillStyle=s.c;ctx.beginPath();ctx.ellipse(0,0,s.r,s.r*.78,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(-s.r*.3,-s.r*.25,s.r*.45,s.r*.25,0,0,7);ctx.fill();ctx.restore()}
  const fw=Math.max(10,14*S);ctx.fillStyle='#5B4632';ctx.fillRect(0,0,W,fw);ctx.fillRect(0,H-fw,W,fw);ctx.fillRect(0,0,fw,H);ctx.fillRect(W-fw,0,fw,H);
  if(started){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(18,700);ctx.fillStyle='rgba(70,55,40,.6)';ctx.fillText(mode==='stone'?'Tap to place a stone':'Drag to rake the sand',W/2,W<560?96:44)}
}
requestAnimationFrame(loop);
