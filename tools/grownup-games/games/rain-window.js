// Rain Window (grown-ups): a rainy night window. Draw on the misty glass; the mist slowly returns,
// except on panes you choose to Keep. Line thickness from Fine to Thick.
const fog=document.createElement('canvas'),fx=fog.getContext('2d');
let lights=[],drops=[],trails=[],last=performance.now(),rain=null,rainG=null,lastP=null,regrow=0,K=1;
const SIZES=[['Fine',3],['Thin',7],['Medium',14],['Thick',26]];let lineW=14;
const kept=[false,false,false,false];
// Panes: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right (the window frame splits the screen in four).
function paneRect(i){const hw=W/2,hh=H/2;return [(i%2)*hw,(i>1?1:0)*hh,hw,hh]}
function onFit(){
  K=Math.min(1,1600/Math.max(1,W));fog.width=Math.max(1,Math.round(W*K));fog.height=Math.max(1,Math.round(H*K));
  fx.fillStyle='rgba(200,210,228,.62)';fx.fillRect(0,0,fog.width,fog.height);
  lights=[];const C=['#FFC46B','#FF8A7A','#8FC7FF','#FFE59A','#B9A6FF','#7FE0C8'];
  for(let i=0;i<Math.round(W*H/16000)+14;i++)lights.push({x:Math.random()*W,y:H*(.25+Math.random()*.7),r:(18+Math.random()*46)*S,c:C[(Math.random()*C.length)|0],p:Math.random()*6});
  placeKeep();
}
// Line thickness buttons along the bottom
const opt=document.createElement('div');opt.className='opt';opt.setAttribute('role','group');opt.setAttribute('aria-label','Line thickness');
SIZES.forEach(([n,w])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',w===lineW?'true':'false');
  b.addEventListener('click',()=>{lineW=w;opt.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));try{localStorage.setItem('ndg-rain-w',String(w))}catch(e){}});opt.appendChild(b)});
try{const s=Number(localStorage.getItem('ndg-rain-w'));if(SIZES.some(x=>x[1]===s)){lineW=s;opt.querySelectorAll('button').forEach((x,i)=>x.setAttribute('aria-pressed',SIZES[i][1]===s?'true':'false'))}}catch(e){}
document.body.appendChild(opt);
// One Keep button per pane: a kept pane stops misting over, so a drawing stays.
const keepBtns=[0,1,2,3].map(i=>{const b=document.createElement('button');b.type='button';b.className='keep';b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{kept[i]=!kept[i];syncKeep(i);note(kept[i]?659.25:440,.4,'sine',.03)});document.body.appendChild(b);return b});
const ks=document.createElement('style');ks.textContent='.keep{position:fixed;z-index:5;transform:translateX(-50%);font:800 14px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.78);color:#1E1B3A;border:2px solid rgba(30,27,58,.15);border-radius:999px;padding:6px 14px;min-height:40px;cursor:pointer;display:none;align-items:center}.keep[aria-pressed="true"]{background:#3D5A80;color:#fff;border-color:#3D5A80}.keep:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}';document.head.appendChild(ks);
function syncKeep(i){const b=keepBtns[i];b.textContent=kept[i]?'Kept \u2713':'Keep';b.setAttribute('aria-pressed',kept[i]?'true':'false');b.setAttribute('aria-label',(kept[i]?'Pane kept: ':'Keep this pane: ')+['top left','top right','bottom left','bottom right'][i])}
function placeKeep(){keepBtns.forEach((b,i)=>{const [x,y,w,h]=paneRect(i),fw=Math.max(10,16*S);b.style.left=(x+w/2)+'px';
  if(i<2){b.style.top='';b.style.bottom=(H/2+fw*.3+8)+'px'}else{b.style.bottom='';b.style.top=(H/2+fw*.3+8)+'px'}})}
keepBtns.forEach((_,i)=>syncKeep(i));
function startRain(){try{if(!AC||rain)return;const len=AC.sampleRate*2,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2}
  rain=AC.createBufferSource();rain.buffer=b;rain.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;rainG=AC.createGain();rainG.gain.value=0;rain.connect(f);f.connect(rainG);rainG.connect(AC.destination);rain.start()}catch(e){}}
function onStart(){startRain();keepBtns.forEach(b=>b.style.display='inline-flex')}
setInterval(()=>{if(rainG&&AC)try{rainG.gain.setTargetAtTime(sound&&started&&!document.hidden?.22:0,AC.currentTime,.4)}catch(e){}},300);
function wipe(x0,y0,x1,y1){fx.save();fx.globalCompositeOperation='destination-out';fx.lineCap='round';fx.lineJoin='round';fx.lineWidth=Math.max(1.5,lineW*S*K);fx.strokeStyle='rgba(0,0,0,.92)';fx.beginPath();fx.moveTo(x0*K,y0*K);fx.lineTo(x1*K,y1*K);fx.stroke();fx.restore()}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();startRain();lastP=[e.clientX,e.clientY];wipe(e.clientX,e.clientY,e.clientX+.1,e.clientY);note(523.25+Math.random()*200,.5,'sine',.015);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!lastP)return;wipe(lastP[0],lastP[1],e.clientX,e.clientY);if(Math.random()<.06)note(392+Math.random()*300,.6,'sine',.012);lastP=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',()=>{lastP=null});cv.addEventListener('pointercancel',()=>{lastP=null});
function loop(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  regrow+=dt;if(regrow>.12){fx.fillStyle='rgba(200,210,228,.01)';for(let i=0;i<4;i++)if(!kept[i]){const [x,y,w,h]=paneRect(i);fx.fillRect(x*K,y*K,w*K+1,h*K+1)}regrow=0}
  if(drops.length<(RM?10:26)&&Math.random()<.5)drops.push({x:Math.random()*W,y:-10,r:(2+Math.random()*3.5)*S,v:(RM?40:60+Math.random()*120)*S,hold:Math.random()*2});
  for(const d of drops){if(d.hold>0){d.hold-=dt;continue}d.y+=d.v*dt;d.x+=Math.sin(d.y/40)*.15;if(Math.random()<.2)trails.push({x:d.x,y:d.y,r:d.r*.45,l:1.4})}
  drops=drops.filter(d=>d.y<H+10);for(const tr of trails)tr.l-=dt;trails=trails.filter(t=>t.l>0);if(trails.length>500)trails.splice(0,trails.length-500);
  draw(now/1000);requestAnimationFrame(loop);
}
function draw(t){
  let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141A2E');g.addColorStop(1,'#26304A');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(const l of lights){const a=RM?.85:.75+Math.sin(t*.7+l.p)*.15,rg=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);rg.addColorStop(0,l.c);rg.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a;ctx.fillStyle=rg;ctx.beginPath();ctx.arc(l.x,l.y,l.r,0,7);ctx.fill()}ctx.globalAlpha=1;
  ctx.drawImage(fog,0,0,W,H);
  ctx.fillStyle='rgba(230,240,255,.35)';for(const tr of trails){ctx.globalAlpha=Math.max(0,tr.l/1.4)*.5;ctx.beginPath();ctx.arc(tr.x,tr.y,tr.r,0,7);ctx.fill()}ctx.globalAlpha=1;
  for(const d of drops){ctx.fillStyle='rgba(235,245,255,.55)';ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*1.25,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(d.x-d.r*.3,d.y-d.r*.4,d.r*.3,0,7);ctx.fill()}
  const fw=Math.max(10,16*S);ctx.fillStyle='#3A3330';ctx.fillRect(0,0,W,fw*.6);ctx.fillRect(0,H-fw,W,fw);ctx.fillRect(0,0,fw*.6,H);ctx.fillRect(W-fw*.6,0,fw*.6,H);ctx.fillRect(W/2-fw*.3,0,fw*.6,H);ctx.fillRect(0,H*.5-fw*.3,W,fw*.6);
  if(started){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(18,700);ctx.fillStyle='rgba(30,36,60,.6)';ctx.fillText('Draw on the misty glass',W/2,W<560?96:44)}
}
requestAnimationFrame(loop);
