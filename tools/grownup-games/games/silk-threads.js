// Silk Threads (grown-ups): draw, and your line becomes many soft glowing strands that follow your finger and drift as they settle.
const art=document.createElement('canvas'),ax=art.getContext('2d');
let K=1,symm=4,pal=0,ci=0,myC=[300,75,70],P=null,tgt=null,strands=[],settle=0,last=performance.now(),noteT=0,dirty=false;
const SYMS=[[1,'No mirror'],[2,'Mirror'],[4,'4 ways'],[6,'6 ways']];
const PALS=[['Moonlight',c=>'hsla('+(210+Math.sin(c/60)*30)+',80%,75%,'],['Aurora',c=>'hsla('+(140+Math.sin(c/50)*60)+',85%,65%,'],['Ember',c=>'hsla('+(15+Math.sin(c/40)*20)+',90%,62%,'],
  ['Orchid',c=>'hsla('+(290+Math.sin(c/45)*25)+',75%,72%,'],['Rainbow',c=>'hsla('+((c*.8)%360)+',85%,68%,'],['My colour',c=>'hsla('+myC[0]+','+myC[1]+'%,'+myC[2]+'%,']];
const o=KIT.load('ndg-silk');if(SYMS.some(x=>x[0]===o.symm))symm=o.symm;if(o.pal>=0&&o.pal<PALS.length)pal=o.pal;if(Array.isArray(o.myC))myC=o.myC;
function bg(){ax.fillStyle='#0A0C1C';ax.fillRect(0,0,art.width,art.height)}
function onFit(){const old=document.createElement('canvas');old.width=art.width;old.height=art.height;if(art.width)old.getContext('2d').drawImage(art,0,0);
  K=Math.min(1,1600/Math.max(1,W));art.width=Math.max(1,Math.round(W*K));art.height=Math.max(1,Math.round(H*K));bg();if(old.width>1)ax.drawImage(old,(art.width-old.width)/2,(art.height-old.height)/2)}
const undo=KIT.undo(art,12);
const bar=KIT.bar();
const symS=KIT.sel(bar,'Mirror',SYMS,()=>symm,v=>{symm=Number(v);keep()});
const palS=KIT.sel(bar,'Colours',PALS.map(([n],i)=>[i,n]),()=>pal,v=>{pal=Number(v);keep()});
const openW=KIT.wheel(()=>myC.slice(),(h,s,l)=>{myC=[h,s,l];pal=5;keep()});
const pickB=KIT.btn(bar,'Pick colour',b=>openW(b));
const undoB=KIT.btn(bar,'Undo',()=>{if(undo.pop()){note(294,.35,'sine',.03);keep()}});
KIT.btn(bar,'Save image',()=>{KIT.save(art,'my-silk.png');note(523.25,.5,'sine',.03)});
KIT.btn(bar,'Clear',()=>{undo.push();bg();strands=[];note(196,1,'sine',.03);keep()});
function keep(){symS.refresh();palS.refresh();KIT.swatch(pickB,'hsl('+myC[0]+','+myC[1]+'%,'+myC[2]+'%)','Pick colour');pickB.setAttribute('aria-pressed',pal===5?'true':'false');
  undoB.style.opacity=undo.size?1:.5;KIT.store('ndg-silk',{symm,pal,myC})}
keep();
function spawn(x,y){strands=[];const n=RM?8:14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;strands.push({x,y,vx:0,vy:0,a,r:(6+Math.random()*26)*S,k:.04+Math.random()*.05,d:.82+Math.random()*.1,sp:.6+Math.random()*1.4})}}
function line(x0,y0,x1,y1,col){
  const cx=W/2,cy=H/2;ax.save();ax.globalCompositeOperation='lighter';ax.strokeStyle=col;ax.lineWidth=Math.max(.6,1*S*K);ax.lineCap='round';
  const n=symm;for(let k=0;k<n;k++){for(const m of (symm===1?[1]:[1,-1])){ax.save();ax.translate(cx*K,cy*K);if(symm===2){ax.scale(m,1)}else{ax.rotate(k*2*Math.PI/n);ax.scale(1,m)}
    ax.beginPath();ax.moveTo((x0-cx)*K,(y0-cy)*K);ax.lineTo((x1-cx)*K,(y1-cy)*K);ax.stroke();ax.restore()}if(symm===2)break}
  ax.restore();
}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();undo.push();P=[e.clientX,e.clientY];tgt=P.slice();spawn(P[0],P[1]);settle=0;keep();try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!P)return;tgt=[e.clientX,e.clientY]});
function end(){if(!P)return;P=null;settle=1.1}
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function step(dt,t){
  if(!strands.length||(!P&&settle<=0))return;
  if(!P){settle-=dt;tgt=[tgt[0]+Math.sin(t*1.3)*12*S*dt,tgt[1]+Math.cos(t*1.1)*12*S*dt]}
  const fade=P?1:Math.max(0,settle/1.1);
  for(const s of strands){s.a+=s.sp*dt;const tx=tgt[0]+Math.cos(s.a)*s.r,ty=tgt[1]+Math.sin(s.a)*s.r;
    const ox=s.x,oy=s.y;s.vx=(s.vx+(tx-s.x)*s.k)*s.d;s.vy=(s.vy+(ty-s.y)*s.k)*s.d;s.x+=s.vx;s.y+=s.vy;
    if(Math.hypot(s.x-ox,s.y-oy)>.3)line(ox,oy,s.x,s.y,PALS[pal][1](ci)+(.11*fade)+')')}
  ci+=dt*20;
}
// Soft music that plays on its own the whole time (while Sound is on and the page is showing).
const MEL=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880],BASS=[130.81,146.83,196,220];let mi=5,beat=0;
function music(dt){if(!started||!sound||document.hidden)return;noteT-=dt;if(noteT>0)return;
  mi=Math.max(0,Math.min(MEL.length-1,mi+[-2,-1,-1,1,1,2,0][(Math.random()*7)|0]));
  if(Math.random()<.85)note(MEL[mi],3,'sine',0.018);
  if(beat%5===0)note(BASS[(Math.random()*BASS.length)|0],5,'sine',.018);
  beat++;noteT=1.0+Math.random()*.7}
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;music(dt);
  // a few small steps per frame keep the strands smooth when you move fast
  for(let i=0;i<3;i++)step(dt/3,now/1000);
  draw();requestAnimationFrame(loop)}
function draw(){ctx.drawImage(art,0,0,W,H);
  if(started&&undo.size===0&&!P){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(18,700);ctx.fillStyle='rgba(220,228,255,.55)';ctx.fillText('Draw slowly and watch the silk',W/2,W<560?96:44)}}
requestAnimationFrame(loop);
