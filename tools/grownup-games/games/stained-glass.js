// Stained Glass (grown-ups): draw lead lines across a window, then tap each space to fill it with coloured glass.
// Window shapes, straight or freehand lines, glass palettes, your own colour, Undo, Save image and Clear.
// The window is kept as a list of steps (lines and fills), so it survives a resize and is remembered on this device.
const glass=document.createElement('canvas'),gx=glass.getContext('2d'),lead=document.createElement('canvas'),lx=lead.getContext('2d');
let K=1,GW=0,GH=0,R={x:0,y:0,w:1,h:1},LW=5,shape=3,lines=0,pal=0,myC=[200,60,45],ops=[],hist=[],lastCol=-1;
let tex=null,inside=null,blocked=null,gimg=null,down=null,path=[],drag=false,last=performance.now(),noteT=0;
const SHAPES=[[0,'Plain window'],[1,'Arched window'],[2,'Round window'],[3,'Rose window'],[4,'Lattice window']];
const LINES=[[0,'Straight lines'],[1,'Freehand lines']];
const PALS=[
  ['Cathedral',[[350,68,38],[222,68,40],[44,85,52],[150,55,33],[275,42,40],[26,85,48]]],
  ['Sea glass',[[170,35,62],[190,42,52],[150,30,66],[205,38,70],[160,26,78],[185,50,42]]],
  ['Autumn',[[18,70,45],[36,82,52],[6,58,36],[48,72,56],[88,32,38],[28,45,30]]],
  ['Twilight',[[250,45,40],[280,40,50],[320,42,58],[222,55,34],[200,45,62],[32,72,66]]],
  ['Garden',[[340,55,62],[100,45,45],[52,78,60],[280,40,62],[135,42,34],[14,70,62]]],
  ['My colour',null]];
const SC=[261.63,293.66,329.63,392,440,523.25,587.33];
const o=KIT.load('ndg-glass');
if(SHAPES.some(x=>x[0]===o.shape))shape=o.shape;if(LINES.some(x=>x[0]===o.lines))lines=o.lines;if(o.pal>=0&&o.pal<PALS.length)pal=o.pal;if(Array.isArray(o.myC))myC=o.myC;
if(Array.isArray(o.ops))ops=o.ops.filter(p=>p&&(p.t==='l'&&Array.isArray(p.p)||p.t==='f'&&Array.isArray(p.c)));

function rgbOf(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return [f(0)*255,f(8)*255,f(4)*255]}
const nx=x=>Math.round((x-R.x)/R.w*1e4)/1e4,ny=y=>Math.round((y-R.y)/R.h*1e4)/1e4,dx=v=>R.x+v*R.w,dy=v=>R.y+v*R.h;

// The window outline, in screen (CSS) pixels.
function shapePath(c){const {x,y,w,h}=R;c.beginPath();
  if(shape===2||shape===3){c.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);return}
  if(shape===1){const ry=Math.min(w/2,h*.42);c.moveTo(x,y+ry);c.ellipse(x+w/2,y+ry,w/2,ry,0,Math.PI,Math.PI*2);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();return}
  const r=8*S;c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

// Soft glass texture: gentle ripples and small variations, like hand-made cathedral glass.
function makeTex(){const n=GW*GH;tex=new Float32Array(n);
  function grid(s){const cw=Math.ceil(GW/s)+2,ch=Math.ceil(GH/s)+2,a=new Float32Array(cw*ch);for(let i=0;i<a.length;i++)a[i]=Math.random();return {cw,a,s}}
  const sm=t=>t*t*(3-2*t);
  function at(g,x,y){const fx=x/g.s,fy=y/g.s,ix=fx|0,iy=fy|0,tx=sm(fx-ix),ty=sm(fy-iy),a=g.a,w=g.cw,i=iy*w+ix;
    const t=a[i]+(a[i+1]-a[i])*tx,b=a[i+w]+(a[i+w+1]-a[i+w])*tx;return t+(b-t)*ty}
  const g1=grid(Math.max(8,52*K*S)),g2=grid(Math.max(4,12*K*S)),wv=Math.max(3,7*K*S);
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const n1=at(g1,x,y);tex[y*GW+x]=.84+.14*n1+.07*at(g2,x,y)+.03*Math.sin((y+n1*40*K)/wv)+(Math.random()-.5)*.035}}

function clearGlass(){const d=gimg.data;for(let i=0,k=0;i<GW*GH;i++,k+=4){if(inside[i]){const t=tex[i];d[k]=Math.min(255,206*t);d[k+1]=Math.min(255,216*t);d[k+2]=Math.min(255,224*t);d[k+3]=255}else{d[k+3]=0}}}

function leadStroke(draw,w,clip){lx.save();lx.scale(K,K);if(clip){shapePath(lx);lx.clip()}lx.lineCap='round';lx.lineJoin='round';
  lx.strokeStyle='#29272F';lx.lineWidth=w;lx.beginPath();draw(lx);lx.stroke();
  lx.strokeStyle='rgba(255,255,255,.12)';lx.lineWidth=Math.max(1,w*.25);lx.translate(-w*.13,-w*.13);lx.beginPath();draw(lx);lx.stroke();lx.restore()}
function border(){lx.save();lx.scale(K,K);lx.strokeStyle='#29272F';lx.lineWidth=LW*2.4;shapePath(lx);lx.stroke();lx.strokeStyle='rgba(255,255,255,.08)';lx.lineWidth=1.5;lx.stroke();lx.restore()}
function polyline(c,pts){c.moveTo(pts[0][0],pts[0][1]);if(pts.length<3){for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);return}
  for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];c.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}
  const e=pts[pts.length-1];c.lineTo(e[0],e[1])}
// Ready-made lead for the Rose and Lattice windows, so there is something to colour straight away.
function template(){const {x,y,w,h}=R;
  if(shape===3){const cx=x+w/2,cy=y+h/2,r=Math.min(w,h)/2;
    leadStroke(c=>{for(const f of [.13,.33,.68]){c.moveTo(cx+r*f,cy);c.arc(cx,cy,r*f,0,Math.PI*2)}
      for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4;c.moveTo(cx+Math.cos(a)*r*.13,cy+Math.sin(a)*r*.13);c.lineTo(cx+Math.cos(a)*r*.33,cy+Math.sin(a)*r*.33)}
      for(let k=0;k<12;k++){const a=k*Math.PI/6;c.moveTo(cx+Math.cos(a)*r*.33,cy+Math.sin(a)*r*.33);c.lineTo(cx+Math.cos(a)*r*.68,cy+Math.sin(a)*r*.68)}
      for(let k=0;k<12;k++){const a=(k+.5)*Math.PI/6,px=cx+Math.cos(a)*r*.84,py=cy+Math.sin(a)*r*.84;c.moveTo(px+r*.12,py);c.arc(px,py,r*.12,0,Math.PI*2)}
      for(let k=0;k<12;k++){const a=k*Math.PI/6;c.moveTo(cx+Math.cos(a)*r*.68,cy+Math.sin(a)*r*.68);c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}},LW,true)}
  if(shape===4){const sp=Math.min(w,h)/4.2;leadStroke(c=>{for(let b=-h;b<w+h;b+=sp){c.moveTo(x+b,y);c.lineTo(x+b+h,y+h);c.moveTo(x+b+sp/2,y);c.lineTo(x+b+sp/2-h,y+h)}},LW,true)}}

// blocked = lead or outside the window: fills stop there.
function readBlocked(x0,y0,x1,y1){x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(GW,Math.ceil(x1));y1=Math.min(GH,Math.ceil(y1));if(x1<=x0||y1<=y0)return;
  const d=lx.getImageData(x0,y0,x1-x0,y1-y0).data,bw=x1-x0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*GW+x;blocked[i]=(!inside[i]||d[((y-y0)*bw+(x-x0))*4+3]>128)?1:0}}
function isB(x,y){const X=Math.round(x*K),Y=Math.round(y*K);if(X<0||Y<0||X>=GW||Y>=GH)return true;return blocked[Y*GW+X]===1}

function flood(sx,sy,rgb){sx=Math.round(sx);sy=Math.round(sy);if(sx<0||sy<0||sx>=GW||sy>=GH||blocked[sy*GW+sx])return null;
  const seen=new Uint8Array(GW*GH),st=[sx,sy],d=gimg.data;let n=0,bx0=sx,by0=sy,bx1=sx,by1=sy;
  while(st.length){const y=st.pop();let x=st.pop(),i=y*GW+x;if(seen[i]||blocked[i])continue;
    while(x>0&&!blocked[i-1]&&!seen[i-1]){x--;i--}
    let up=false,dn=false;if(x<bx0)bx0=x;if(y<by0)by0=y;if(y>by1)by1=y;
    while(x<GW&&!blocked[i]&&!seen[i]){seen[i]=1;const t=tex[i],k=i*4;d[k]=Math.min(255,rgb[0]*t);d[k+1]=Math.min(255,rgb[1]*t);d[k+2]=Math.min(255,rgb[2]*t);d[k+3]=255;n++;
      if(y>0){const j=i-GW;if(!blocked[j]&&!seen[j]){if(!up){st.push(x,y-1);up=true}}else up=false}
      if(y<GH-1){const j=i+GW;if(!blocked[j]&&!seen[j]){if(!dn){st.push(x,y+1);dn=true}}else dn=false}
      x++;i++}
    if(x-1>bx1)bx1=x-1}
  return n?[bx0,by0,bx1-bx0+1,by1-by0+1]:null}

function apply(op,batch){
  if(op.t==='l'){const pts=op.p.map(p=>[dx(p[0]),dy(p[1])]);leadStroke(c=>polyline(c,pts),LW,true);border();
    let a=Infinity,b=Infinity,c=-Infinity,e=-Infinity;for(const p of pts){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);e=Math.max(e,p[1])}
    const m=LW*2;readBlocked((a-m)*K,(b-m)*K,(c+m)*K,(e+m)*K);return true}
  const box=flood(dx(op.x)*K,dy(op.y)*K,rgbOf(op.c[0],op.c[1],op.c[2]));if(box&&!batch)gx.putImageData(gimg,0,0,box[0],box[1],box[2],box[3]);return !!box}

function rebuild(){if(!GW)return;lx.clearRect(0,0,GW,GH);
  const sc=document.createElement('canvas');sc.width=GW;sc.height=GH;const sx=sc.getContext('2d');sx.scale(K,K);sx.fillStyle='#000';shapePath(sx);sx.fill();
  const sd=sx.getImageData(0,0,GW,GH).data;inside=new Uint8Array(GW*GH);for(let i=0;i<GW*GH;i++)inside[i]=sd[i*4+3]>127?1:0;
  template();border();blocked=new Uint8Array(GW*GH);readBlocked(0,0,GW,GH);
  gimg=gx.createImageData(GW,GH);clearGlass();for(const op of ops)apply(op,true);gx.putImageData(gimg,0,0)}

function layout(){const bh=bar.offsetHeight||60,top=W<560?118:70,bottom=H-bh-24,side=W<560?14:24;
  let w=W-side*2,h=Math.max(120,bottom-top);if(w>h*1.5)w=h*1.5;R={x:(W-w)/2,y:top,w,h};LW=Math.max(3,5*S)}
function onFit(){K=Math.min(1,1600/Math.max(1,W));const nw=Math.max(1,Math.round(W*K)),nh=Math.max(1,Math.round(H*K));
  if(nw!==GW||nh!==GH){GW=nw;GH=nh;glass.width=lead.width=GW;glass.height=lead.height=GH;makeTex()}
  layout();rebuild()}

// Controls: dropdowns for choices, buttons for actions.
const bar=KIT.bar();
function remember(){hist.push({shape,ops:ops.slice()});if(hist.length>40)hist.shift()}
const shapeS=KIT.sel(bar,'Window',SHAPES,()=>shape,v=>{if(Number(v)===shape)return;remember();shape=Number(v);ops=[];rebuild();note(329.63,.8,'sine',.03);keep()});
const lineS=KIT.sel(bar,'Lines',LINES,()=>lines,v=>{lines=Number(v);keep()});
const palS=KIT.sel(bar,'Glass colours',PALS.map(([n],i)=>[i,n]),()=>pal,v=>{pal=Number(v);lastCol=-1;note(392,.4,'sine',.03);keep()});
const openW=KIT.wheel(()=>myC.slice(),(h,s,l)=>{myC=[h,s,l];pal=5;note(659.25,.5,'sine',.03);keep()});
const pickB=KIT.btn(bar,'Pick colour',b=>openW(b));
const undoB=KIT.btn(bar,'Undo',()=>{const st=hist.pop();if(!st)return;shape=st.shape;ops=st.ops;rebuild();note(294,.35,'sine',.03);keep()});
KIT.btn(bar,'Save image',()=>{// just the window, with a little wall around it
  const m=18*S,x0=Math.max(0,Math.floor((R.x-m)*K)),y0=Math.max(0,Math.floor((R.y-m)*K)),x1=Math.min(GW,Math.ceil((R.x+R.w+m)*K)),y1=Math.min(GH,Math.ceil((R.y+R.h+m)*K));
  const out=document.createElement('canvas');out.width=Math.max(1,x1-x0);out.height=Math.max(1,y1-y0);const x=out.getContext('2d');wall(x,out.width,out.height);x.drawImage(glass,-x0,-y0);x.drawImage(lead,-x0,-y0);
  KIT.save(out,'my-stained-glass.png');note(523.25,.5,'sine',.03);note(659.25,.6,'sine',.025)});
KIT.btn(bar,'Clear',()=>{if(!ops.length)return;remember();ops=[];rebuild();note(196,1,'sine',.03);keep()});
function keep(){shapeS.refresh();lineS.refresh();palS.refresh();KIT.swatch(pickB,'hsl('+myC[0]+','+myC[1]+'%,'+myC[2]+'%)','Pick colour');pickB.setAttribute('aria-pressed',pal===5?'true':'false');
  undoB.style.opacity=hist.length?1:.5;KIT.store('ndg-glass',{shape,lines,pal,myC,ops:ops.length<=600?ops:[]})}
keep();
if(window.ResizeObserver){let bh=0;new ResizeObserver(()=>{if(bar.offsetHeight!==bh){bh=bar.offsetHeight;if(GW){layout();rebuild()}}}).observe(bar)}

function nextColour(){if(pal===5){return [myC[0],myC[1],Math.max(8,Math.min(92,myC[2]+(Math.random()*8-4)))]}
  const cs=PALS[pal][1];let i=(Math.random()*cs.length)|0;if(i===lastCol)i=(i+1+((Math.random()*(cs.length-1))|0))%cs.length;lastCol=i;return cs[i].slice()}
// A line that stops just short of another line (or the frame) is carried on to meet it, so spaces close neatly.
function reach(p,ux,uy){const L=Math.hypot(ux,uy);if(L<.01||isB(p[0],p[1]))return p;ux/=L;uy/=L;
  for(let d=1;d<=24*S;d++){const x=p[0]+ux*d,y=p[1]+uy*d;if(isB(x,y))return [x+ux*LW*.4,y+uy*LW*.4]}return p}
function pos(e){return [e.clientX,e.clientY]}
cv.addEventListener('pointerdown',e=>{if(!started)return;audio();down=pos(e);path=[down];drag=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);if(!drag&&Math.hypot(p[0]-down[0],p[1]-down[1])>9*Math.min(1,S))drag=true;if(!drag)return;
  if(lines===1){const q=path[path.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>3)path.push(p)}else path=[down,p]});
function up(e){if(!down)return;const p=pos(e);
  if(drag){let pts=lines===1?path.concat([p]):[down,p];
    let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    if(len>12){const a=pts[0],b=pts[Math.min(3,pts.length-1)],y=pts[pts.length-1],z=pts[Math.max(0,pts.length-4)];
      pts[0]=reach(a,a[0]-b[0],a[1]-b[1]);pts[pts.length-1]=reach(y,y[0]-z[0],y[1]-z[1]);
      remember();const op={t:'l',p:pts.map(q=>[nx(q[0]),ny(q[1])])};ops.push(op);apply(op);note(174.61,.7,'sine',.035);keep()}}
  else{const op={t:'f',x:nx(down[0]),y:ny(down[1]),c:nextColour()};remember();ops.push(op);
    if(apply(op)){const f=SC[Math.floor(op.c[0]/360*SC.length)%SC.length];note(f,1.6,'sine',.035);note(f*2,1.1,'sine',.008);keep()}else{ops.pop();hist.pop()}}
  down=null;path=[];drag=false}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{down=null;path=[];drag=false});

function wall(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1E1A29');g.addColorStop(1,'#121019');c.fillStyle=g;c.fillRect(0,0,w,h)}
// Soft music that plays on its own the whole time (while Sound is on and the page is showing).
const MEL=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.25],BASS=[98,110,130.81,146.83];let mi=5,beat=0;
function music(dt){if(!started||!sound||document.hidden)return;noteT-=dt;if(noteT>0)return;
  mi=Math.max(0,Math.min(MEL.length-1,mi+[-2,-1,-1,1,1,2,0][(Math.random()*7)|0]));
  if(Math.random()<.85)note(MEL[mi],2.8,'sine',.018);
  if(beat%5===0)note(BASS[(Math.random()*BASS.length)|0],5,'sine',.018);
  beat++;noteT=1.1+Math.random()*.7}
function loop(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;music(dt);draw(now/1000);requestAnimationFrame(loop)}
function draw(t){wall(ctx,W,H);
  const cx=R.x+R.w/2,cy=R.y+R.h/2,rg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(R.w,R.h)*.9);rg.addColorStop(0,'rgba(255,225,180,.10)');rg.addColorStop(1,'rgba(255,225,180,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
  ctx.drawImage(glass,0,0,W,H);
  // slow, soft daylight drifting across the glass
  ctx.save();shapePath(ctx);ctx.clip();ctx.globalCompositeOperation='lighter';const lt=RM?0:t*.05,lxp=R.x+R.w*(.5+.35*Math.sin(lt)),lyp=R.y+R.h*(.35+.15*Math.cos(lt*.8)),lr=Math.max(R.w,R.h)*.7;
  const lg=ctx.createRadialGradient(lxp,lyp,0,lxp,lyp,lr);lg.addColorStop(0,'rgba(255,240,215,.13)');lg.addColorStop(1,'rgba(255,240,215,0)');ctx.fillStyle=lg;ctx.fillRect(R.x,R.y,R.w,R.h);ctx.restore();
  ctx.drawImage(lead,0,0,W,H);
  if(drag&&path.length){const pts=lines===1?path:[path[0],path[path.length-1]];ctx.save();shapePath(ctx);ctx.clip();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgba(41,39,47,.75)';ctx.lineWidth=LW;ctx.beginPath();polyline(ctx,pts);ctx.stroke();ctx.restore()}
  if(started&&!ops.length){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(17,700);ctx.fillStyle='rgba(228,222,240,.7)';
    ctx.fillText(shape>=3?'Tap a space to fill it with glass':'Drag to draw lead lines, tap a space to fill it',W/2,W<560?92:44)}}
requestAnimationFrame(loop);
