// Ink Garden (grown-ups): brush ink onto soft paper. The ink spreads gently as it soaks in.
// Fade on: the paper slowly dries clean. Fade off: your painting stays.
const art=document.createElement('canvas'),ax=art.getContext('2d'),tex=document.createElement('canvas'),tx=tex.getContext('2d');
let K=1,size=12,ink=0,myC=[200,60,30],fade=false,P=null,lastT=0,blooms=[],last=performance.now(),dryT=0,noteT=0;
const SIZES=[[5,'Fine brush'],[12,'Medium brush'],[24,'Broad brush']];
const INKS=[['Sumi black',[230,15,12]],['Indigo',[230,55,28]],['Vermilion',[8,75,45]],['Moss',[100,40,32]],['Plum',[300,35,32]],['My colour',null]];
const o=KIT.load('ndg-ink');if(SIZES.some(x=>x[0]===o.size))size=o.size;if(o.ink>=0&&o.ink<INKS.length)ink=o.ink;if(Array.isArray(o.myC))myC=o.myC;if(typeof o.fade==='boolean')fade=o.fade;
const hsl=()=>INKS[ink][1]||myC;
function paper(){ax.fillStyle='#F4EEDF';ax.fillRect(0,0,art.width,art.height)}
function grain(){tex.width=art.width;tex.height=art.height;tx.clearRect(0,0,tex.width,tex.height);const n=Math.round(tex.width*tex.height/55);
  for(let i=0;i<n;i++){tx.fillStyle=Math.random()<.5?'rgba(120,100,70,.06)':'rgba(255,255,255,.12)';tx.fillRect(Math.random()*tex.width,Math.random()*tex.height,1.3,1.3)}}
function onFit(){const old=document.createElement('canvas');old.width=art.width;old.height=art.height;if(art.width)old.getContext('2d').drawImage(art,0,0);
  K=Math.min(1,1600/Math.max(1,W));art.width=Math.max(1,Math.round(W*K));art.height=Math.max(1,Math.round(H*K));paper();if(old.width>1)ax.drawImage(old,(art.width-old.width)/2,(art.height-old.height)/2);grain()}
const undo=KIT.undo(art,12);
const bar=KIT.bar();
const sizeS=KIT.sel(bar,'Brush',SIZES,()=>size,v=>{size=Number(v);keep()});
const inkS=KIT.sel(bar,'Ink',INKS.map(([n],i)=>[i,n]),()=>ink,v=>{ink=Number(v);keep()});
const openW=KIT.wheel(()=>myC.slice(),(h,s,l)=>{myC=[h,s,l];ink=5;keep()});
const pickB=KIT.btn(bar,'Pick colour',b=>openW(b));
const fadeB=KIT.btn(bar,'',()=>{fade=!fade;keep();note(fade?392:330,.4,'sine',.03)});
const undoB=KIT.btn(bar,'Undo',()=>{if(undo.pop()){blooms=[];note(294,.35,'sine',.03);keep()}});
KIT.btn(bar,'Save image',()=>{const out=document.createElement('canvas');out.width=art.width;out.height=art.height;const x=out.getContext('2d');x.drawImage(art,0,0);x.drawImage(tex,0,0);KIT.save(out,'my-ink-garden.png');note(523.25,.5,'sine',.03)});
KIT.btn(bar,'Clear',()=>{undo.push();paper();blooms=[];note(196,1,'sine',.03);keep()});
function keep(){sizeS.refresh();inkS.refresh();const c=hsl();KIT.swatch(pickB,'hsl('+myC[0]+','+myC[1]+'%,'+myC[2]+'%)','Pick colour');pickB.setAttribute('aria-pressed',ink===5?'true':'false');
  fadeB.textContent=fade?'Fade: on':'Fade: off';fadeB.setAttribute('aria-pressed',fade?'true':'false');fadeB.setAttribute('aria-label',fade?'Paper slowly dries clean. Tap to keep your painting':'Your painting stays. Tap to let it slowly fade');
  undoB.style.opacity=undo.size?1:.5;KIT.store('ndg-ink',{size,ink,myC,fade})}
keep();
// One soft ink stamp: a dark core with a lighter, wider edge, like ink soaking into paper.
function stamp(x,y,r,a){const c=hsl(),g=ax.createRadialGradient(x*K,y*K,0,x*K,y*K,r*K);
  g.addColorStop(0,'hsla('+c[0]+','+c[1]+'%,'+c[2]+'%,'+a+')');g.addColorStop(.6,'hsla('+c[0]+','+c[1]+'%,'+Math.min(90,c[2]+10)+'%,'+(a*.55)+')');g.addColorStop(1,'hsla('+c[0]+','+c[1]+'%,'+Math.min(95,c[2]+25)+'%,0)');
  ax.fillStyle=g;ax.beginPath();ax.arc(x*K,y*K,r*K,0,7);ax.fill()}
function stroke(x0,y0,x1,y1,dt){
  const d=Math.hypot(x1-x0,y1-y0),v=d/Math.max(.001,dt),w=size*S*Math.max(.45,Math.min(1.25,1.25-v/2200)),n=Math.max(1,Math.ceil(d/(w*.25)));
  for(let i=1;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;stamp(x,y,w,.16);if(Math.random()<.03)blooms.push({x:x+(Math.random()-.5)*w,y:y+(Math.random()-.5)*w,r:w*.6,g:0,max:w*(1.4+Math.random()*1.2),c:hsl().slice()})}
}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();undo.push();P=[e.clientX,e.clientY];lastT=performance.now();stamp(P[0],P[1],size*S*1.1,.3);
  blooms.push({x:P[0],y:P[1],r:size*S,g:0,max:size*S*1.8,c:hsl().slice()});keep();try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!P)return;const now=performance.now(),x=e.clientX,y=e.clientY;if(Math.hypot(x-P[0],y-P[1])<1)return;stroke(P[0],P[1],x,y,(now-lastT)/1000);P=[x,y];lastT=now;});
function end(){P=null}cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
// Soft music that plays on its own the whole time (while Sound is on and the page is showing).
const MEL=[146.83,164.81,196,220,246.94,293.66,329.63,392,440],BASS=[73.42,98,110];let mi=4,beat=0;
function music(dt){if(!started||!sound||document.hidden)return;noteT-=dt;if(noteT>0)return;
  mi=Math.max(0,Math.min(MEL.length-1,mi+[-2,-1,-1,1,1,2,0][(Math.random()*7)|0]));
  if(Math.random()<.85)note(MEL[mi],3.2,'sine',0.022);
  if(beat%4===0)note(BASS[(Math.random()*BASS.length)|0],5,'sine',.018);
  beat++;noteT=1.3+Math.random()*.7}
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;music(dt);
  // ink keeps spreading for a moment after it lands
  for(const b of blooms){const prev=b.g;b.g=Math.min(1,b.g+dt*(RM?2:.8));
    // a few very faint, soft washes as the ink soaks outwards (no hard rings)
    if(Math.floor(b.g*4)>Math.floor(prev*4)){const r=b.r+(b.max-b.r)*b.g,c=b.c,g=ax.createRadialGradient(b.x*K,b.y*K,0,b.x*K,b.y*K,r*K);
      g.addColorStop(0,'hsla('+c[0]+','+c[1]+'%,'+Math.min(90,c[2]+18)+'%,.035)');g.addColorStop(1,'hsla('+c[0]+','+c[1]+'%,'+Math.min(95,c[2]+28)+'%,0)');
      ax.fillStyle=g;ax.beginPath();ax.arc(b.x*K,b.y*K,r*K,0,7);ax.fill()}}
  blooms=blooms.filter(b=>b.g<1);if(blooms.length>400)blooms.splice(0,blooms.length-400);
  if(fade){dryT+=dt;if(dryT>.15){ax.fillStyle='rgba(244,238,223,.012)';ax.fillRect(0,0,art.width,art.height);dryT=0}}
  draw();requestAnimationFrame(loop)}
function draw(){ctx.drawImage(art,0,0,W,H);ctx.drawImage(tex,0,0,W,H);
  if(started&&undo.size===0){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(18,700);ctx.fillStyle='rgba(80,65,45,.55)';ctx.fillText('Brush slowly for wide, soft strokes',W/2,W<560?96:44)}}
requestAnimationFrame(loop);
