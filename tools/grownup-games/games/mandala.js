// Mandala (grown-ups): draw anywhere and your line is mirrored around the centre.
// Options: 6/8/12 ways, line thickness, colour palettes, Undo, Save image and Clear.
const art=document.createElement('canvas'),ax=art.getContext('2d');
let K=1,sym=8,lw=4,pal=0,ci=0,lastP=null,cur=null,strokes=[],last=performance.now(),noteT=0;
let myH=280,myS=70,myL=68;
const SC=[261.63,293.66,329.63,392.0,440.0,523.25];
const PALS=[
  ['Auto',c=>'hsl('+((200+c*.35)%360)+',70%,72%)'],
  ['Ocean',c=>'hsl('+(185+Math.sin(c/40)*25)+',72%,'+(66+Math.sin(c/23)*8)+'%)'],
  ['Sunset',c=>{const h=[350,15,32,45][Math.floor(c/30)%4];return 'hsl('+h+',85%,70%)'}],
  ['Forest',c=>'hsl('+(120+Math.sin(c/35)*35)+',48%,'+(60+Math.sin(c/19)*10)+'%)'],
  ['Rainbow',c=>'hsl('+((c*2.5)%360)+',80%,70%)'],
  ['Mine',c=>'hsl('+myH+','+myS+'%,'+myL+'%)']];
const SYMS=[6,8,12],WS=[['Fine',2],['Medium',4],['Thick',9]];
function clearArt(){ax.fillStyle='#10132A';ax.fillRect(0,0,art.width,art.height)}
function onFit(){K=Math.min(1,1600/Math.max(1,W));art.width=Math.max(1,Math.round(W*K));art.height=Math.max(1,Math.round(H*K));redraw()}
// Points are kept relative to the centre so a drawing survives a resize and can be redrawn for Undo.
function seg(s,i){
  const a=s.pts[i-1],b=s.pts[i],col=s.cols[i];
  ax.save();ax.translate(W/2*K,H/2*K);ax.lineCap='round';ax.lineJoin='round';
  ax.shadowColor=col;ax.shadowBlur=RM?0:10*S*K;ax.strokeStyle=col;ax.lineWidth=Math.max(1,s.lw*S*K);
  for(let k=0;k<s.sym;k++){for(const m of [1,-1]){ax.save();ax.rotate(k*2*Math.PI/s.sym);ax.scale(1,m);ax.beginPath();ax.moveTo(a[0]*K,a[1]*K);ax.lineTo(b[0]*K,b[1]*K);ax.stroke();ax.restore()}}
  ax.restore();
}
function redraw(){clearArt();for(const s of strokes)for(let i=1;i<s.pts.length;i++)seg(s,i)}
// Controls: each option button shows its current choice; tap to change it.
const opt=document.createElement('div');opt.className='opt';
function btn(fn,label){const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>fn(b));opt.appendChild(b);if(label)b.textContent=label;return b}
function sel(label,opts,get,set){const w=document.createElement('label');w.className='msel';const sp=document.createElement('span');sp.className='vh';sp.textContent=label;
  const e=document.createElement('select');opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;e.appendChild(o)});
  e.addEventListener('change',()=>{set(e.value);sync()});w.appendChild(sp);w.appendChild(e);opt.appendChild(w);e.refresh=()=>{e.value=String(get())};return e}
const symS=sel('Mirror',SYMS.map(n=>[n,n+' ways']),()=>sym,v=>{sym=Number(v)});
const wS=sel('Line',WS.map(([l,w])=>[w,l+' line']),()=>lw,v=>{lw=Number(v)});
const palS=sel('Colours',PALS.map(([n],i)=>[i,(i===5?'My colour':n)]),()=>pal,v=>{pal=Number(v);note(392,.4,'sine',.03)});
const pickB=btn(()=>openWheel());
const mst=document.createElement('style');mst.textContent='.msel{pointer-events:auto;position:relative;display:inline-flex}.msel .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.msel select{font:800 16px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.82) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%231E1B3A%27 stroke-width=%272%27/%3E%3C/svg%3E") no-repeat right 14px center;color:#1E1B3A;border:2px solid rgba(30,27,58,.15);border-radius:999px;padding:0 36px 0 16px;height:48px;-webkit-appearance:none;appearance:none;cursor:pointer}.msel select:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}';document.head.appendChild(mst);
const undoB=btn(()=>{if(!strokes.length)return;strokes.pop();redraw();note(294,.35,'sine',.03);sync()},'Undo');
btn(()=>{save()},'Save image');
btn(()=>{if(!strokes.length)return;strokes=[];redraw();note(196,1,'sine',.03);sync()},'Clear');
function sync(){symS.refresh();wS.refresh();palS.refresh();palS.style.boxShadow='inset 0 -4px 0 '+PALS[pal][1](ci+40);
  pickB.innerHTML='<span aria-hidden="true" style="display:inline-block;width:18px;height:18px;border-radius:50%;margin-right:8px;border:2px solid rgba(30,27,58,.25);background:hsl('+myH+','+myS+'%,'+myL+'%)"></span>Pick colour';pickB.setAttribute('aria-pressed',pal===5?'true':'false');
  undoB.disabled=!strokes.length;undoB.style.opacity=strokes.length?1:.5;
  try{localStorage.setItem('ndg-mandala',JSON.stringify({sym,lw,pal,myH,myS,myL}))}catch(e){}}
try{const o=JSON.parse(localStorage.getItem('ndg-mandala')||'{}');if(SYMS.includes(o.sym))sym=o.sym;if(WS.some(x=>x[1]===o.lw))lw=o.lw;if(o.pal>=0&&o.pal<PALS.length)pal=o.pal;if(typeof o.myH==='number'){myH=o.myH;myS=o.myS;myL=o.myL}}catch(e){}

// Colour wheel: tap or drag on the wheel for the colour, use the slider for lighter or darker.
const wp=document.createElement('div');wp.id='wheel';wp.setAttribute('role','dialog');wp.setAttribute('aria-label','Pick your colour');wp.hidden=true;
wp.innerHTML='<div class="wcard"><canvas id="wc" width="240" height="240" aria-label="Colour wheel"></canvas><label class="wl">Lighter or darker<input id="wlr" type="range" min="35" max="88" step="1"></label><div class="wrow"><span id="wsw"></span><button id="wdone" type="button">Use this colour</button></div></div>';
const wst=document.createElement('style');wst.textContent='#wheel{position:fixed;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:rgba(10,12,28,.6)}#wheel[hidden]{display:none}.wcard{background:#1B2546;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:14px;align-items:center;box-shadow:0 10px 40px rgba(0,0,0,.4)}#wc{width:240px;height:240px;border-radius:50%;touch-action:none;cursor:crosshair}.wl{color:#E4E9F7;font:800 15px Nunito,system-ui,sans-serif;display:flex;flex-direction:column;gap:6px;width:240px}.wl input{width:100%;accent-color:#9DB4FF}.wrow{display:flex;align-items:center;gap:12px}#wsw{width:44px;height:44px;border-radius:50%;border:3px solid rgba(255,255,255,.7)}#wdone{font:800 17px Nunito,system-ui,sans-serif;background:#fff;color:#1B2546;border:0;border-radius:999px;padding:12px 20px;min-height:48px;cursor:pointer}#wdone:focus-visible,.wl input:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}';
document.head.appendChild(wst);document.body.appendChild(wp);
const wc=wp.querySelector('#wc'),wx=wc.getContext('2d'),wlr=wp.querySelector('#wlr'),wsw=wp.querySelector('#wsw');
let wheelImg=null;
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return [f(0)*255,f(8)*255,f(4)*255]}
function paintWheel(){if(!wheelImg){wheelImg=wx.createImageData(240,240);const d=wheelImg.data;for(let y=0;y<240;y++)for(let x=0;x<240;x++){const dx=x-120,dy=y-120,r=Math.hypot(dx,dy),i=(y*240+x)*4;if(r>119){d[i+3]=0;continue}
  const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360,c=hsl2rgb(h,r/119*100,62);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}}
  wx.putImageData(wheelImg,0,0);const a=myH*Math.PI/180,r=myS/100*119;wx.strokeStyle='#fff';wx.lineWidth=3;wx.beginPath();wx.arc(120+Math.cos(a)*r,120+Math.sin(a)*r,9,0,7);wx.stroke();wx.strokeStyle='rgba(0,0,0,.5)';wx.lineWidth=1.5;wx.beginPath();wx.arc(120+Math.cos(a)*r,120+Math.sin(a)*r,11,0,7);wx.stroke();
  wsw.style.background='hsl('+myH+','+myS+'%,'+myL+'%)'}
function pickAt(e){const b=wc.getBoundingClientRect(),x=(e.clientX-b.left)*240/b.width-120,y=(e.clientY-b.top)*240/b.height-120;myH=Math.round((Math.atan2(y,x)*180/Math.PI+360)%360);myS=Math.round(Math.min(1,Math.hypot(x,y)/119)*100);paintWheel()}
let wdrag=false;
wc.addEventListener('pointerdown',e=>{wdrag=true;pickAt(e);try{wc.setPointerCapture(e.pointerId)}catch(_){}});
wc.addEventListener('pointermove',e=>{if(wdrag)pickAt(e)});wc.addEventListener('pointerup',()=>{wdrag=false});
wlr.addEventListener('input',()=>{myL=Number(wlr.value);paintWheel()});
function openWheel(){wlr.value=myL;paintWheel();wp.hidden=false;wp.querySelector('#wdone').focus()}
function closeWheel(use){wp.hidden=true;if(use){pal=5;note(659.25,.5,'sine',.03)}sync();pickB.focus()}
wp.querySelector('#wdone').addEventListener('click',()=>closeWheel(true));
wp.addEventListener('pointerdown',e=>{if(e.target===wp)closeWheel(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!wp.hidden)closeWheel(false)});
sync();document.body.appendChild(opt);
function save(){
  try{const out=document.createElement('canvas');out.width=art.width;out.height=art.height;const o=out.getContext('2d');o.drawImage(art,0,0);
    out.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='my-mandala.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png');
    note(523.25,.5,'sine',.03);note(659.25,.6,'sine',.025)}catch(e){}
}
function rel(x,y){return [x-W/2,y-H/2]}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();lastP=[e.clientX,e.clientY];
  const p=rel(e.clientX,e.clientY);cur={sym,lw,pts:[p,[p[0]+.1,p[1]+.1]],cols:[null,PALS[pal][1](ci)]};strokes.push(cur);seg(cur,1);sync();
  try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!lastP||!cur)return;const x=e.clientX,y=e.clientY;if(Math.hypot(x-lastP[0],y-lastP[1])<1.5)return;
  ci++;cur.pts.push(rel(x,y));cur.cols.push(PALS[pal][1](ci));seg(cur,cur.pts.length-1);lastP=[x,y];});
function end(){lastP=null;cur=null;if(strokes.length>300)strokes.splice(0,strokes.length-300);sync()}
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
// Soft music that plays on its own the whole time (while Sound is on and the page is showing):
// a slow pentatonic melody that wanders up and down, with a low note every few bars.
const MEL=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.25];let mi=4,beat=0;
function music(dt){if(!started||!sound||document.hidden)return;noteT-=dt;if(noteT>0)return;
  mi=Math.max(0,Math.min(MEL.length-1,mi+[-2,-1,-1,1,1,2,0][(Math.random()*7)|0]));
  if(Math.random()<.85)note(MEL[mi],2.6,'sine',.022);
  if(beat%6===0)note([98,110,130.81,146.83][(Math.random()*4)|0],5,'sine',.02);
  beat++;noteT=.9+Math.random()*.7}
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;music(dt);draw();requestAnimationFrame(loop)}
function draw(){
  ctx.drawImage(art,0,0,W,H);
  ctx.strokeStyle='rgba(200,210,255,.07)';ctx.lineWidth=1;for(let i=0;i<sym;i++){const a=i*2*Math.PI/sym,r=Math.hypot(W,H);ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);ctx.stroke()}
  ctx.fillStyle='rgba(220,228,255,.25)';ctx.beginPath();ctx.arc(W/2,H/2,3,0,7);ctx.fill();
  if(started&&!strokes.length){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(18,700);ctx.fillStyle='rgba(220,228,255,.55)';ctx.fillText('Draw anywhere',W/2,W<560?96:44)}
}
requestAnimationFrame(loop);
