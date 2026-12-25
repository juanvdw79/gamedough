// Shared controls for the grown-up drawing games: dropdowns, buttons, a colour wheel, Undo snapshots and Save image.
const KIT={};
(function(){
  const st=document.createElement('style');st.textContent='.msel{pointer-events:auto;position:relative;display:inline-flex}.msel .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.msel select{font:800 16px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.82) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%231E1B3A%27 stroke-width=%272%27/%3E%3C/svg%3E") no-repeat right 14px center;color:#1E1B3A;border:2px solid rgba(30,27,58,.15);border-radius:999px;padding:0 36px 0 16px;height:48px;-webkit-appearance:none;appearance:none;cursor:pointer}.msel select:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}'
  +'#wheel{position:fixed;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:rgba(10,12,28,.6)}#wheel[hidden]{display:none}.wcard{background:#1B2546;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:14px;align-items:center;box-shadow:0 10px 40px rgba(0,0,0,.4)}#wc{width:240px;height:240px;border-radius:50%;touch-action:none;cursor:crosshair}.wl{color:#E4E9F7;font:800 15px Nunito,system-ui,sans-serif;display:flex;flex-direction:column;gap:6px;width:240px}.wl input{width:100%;accent-color:#9DB4FF}.wrow{display:flex;align-items:center;gap:12px}#wsw{width:44px;height:44px;border-radius:50%;border:3px solid rgba(255,255,255,.7)}#wdone{font:800 17px Nunito,system-ui,sans-serif;background:#fff;color:#1B2546;border:0;border-radius:999px;padding:12px 20px;min-height:48px;cursor:pointer}#wdone:focus-visible,.wl input:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}';
  document.head.appendChild(st);
  KIT.bar=function(){const o=document.createElement('div');o.className='opt';document.body.appendChild(o);return o};
  KIT.btn=function(bar,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>fn(b));bar.appendChild(b);return b};
  KIT.sel=function(bar,label,opts,get,set){const w=document.createElement('label');w.className='msel';const sp=document.createElement('span');sp.className='vh';sp.textContent=label;
    const e=document.createElement('select');opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;e.appendChild(o)});
    e.addEventListener('change',()=>set(e.value));w.appendChild(sp);w.appendChild(e);bar.appendChild(w);e.refresh=()=>{e.value=String(get())};e.refresh();return e};
  KIT.swatch=function(b,css,label){b.innerHTML='<span aria-hidden="true" style="display:inline-block;width:18px;height:18px;border-radius:50%;margin-right:8px;border:2px solid rgba(30,27,58,.25);background:'+css+'"></span>'+label};
  // Colour wheel: get() returns [h,s,l]; use(h,s,l) is called with the chosen colour.
  KIT.wheel=function(get,use){
    const wp=document.createElement('div');wp.id='wheel';wp.setAttribute('role','dialog');wp.setAttribute('aria-label','Pick your colour');wp.hidden=true;
    wp.innerHTML='<div class="wcard"><canvas id="wc" width="240" height="240" aria-label="Colour wheel"></canvas><label class="wl">Lighter or darker<input id="wlr" type="range" min="10" max="88" step="1"></label><div class="wrow"><span id="wsw"></span><button id="wdone" type="button">Use this colour</button></div></div>';
    document.body.appendChild(wp);
    const wc=wp.querySelector('#wc'),wx=wc.getContext('2d'),wlr=wp.querySelector('#wlr'),wsw=wp.querySelector('#wsw');let img=null,h=0,s=70,l=60,drag=false,back=null;
    const rgb=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return [f(0)*255,f(8)*255,f(4)*255]};
    function paint(){if(!img){img=wx.createImageData(240,240);const d=img.data;for(let y=0;y<240;y++)for(let x=0;x<240;x++){const dx=x-120,dy=y-120,r=Math.hypot(dx,dy),i=(y*240+x)*4;if(r>119){d[i+3]=0;continue}const c=rgb((Math.atan2(dy,dx)*180/Math.PI+360)%360,r/119*100,58);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}}
      wx.putImageData(img,0,0);const a=h*Math.PI/180,r=s/100*119,cx=120+Math.cos(a)*r,cy=120+Math.sin(a)*r;wx.strokeStyle='#fff';wx.lineWidth=3;wx.beginPath();wx.arc(cx,cy,9,0,7);wx.stroke();wx.strokeStyle='rgba(0,0,0,.5)';wx.lineWidth=1.5;wx.beginPath();wx.arc(cx,cy,11,0,7);wx.stroke();
      wsw.style.background='hsl('+h+','+s+'%,'+l+'%)'}
    function at(e){const b=wc.getBoundingClientRect(),x=(e.clientX-b.left)*240/b.width-120,y=(e.clientY-b.top)*240/b.height-120;h=Math.round((Math.atan2(y,x)*180/Math.PI+360)%360);s=Math.round(Math.min(1,Math.hypot(x,y)/119)*100);paint()}
    wc.addEventListener('pointerdown',e=>{drag=true;at(e);try{wc.setPointerCapture(e.pointerId)}catch(_){}});wc.addEventListener('pointermove',e=>{if(drag)at(e)});wc.addEventListener('pointerup',()=>{drag=false});
    wlr.addEventListener('input',()=>{l=Number(wlr.value);paint()});
    function close(ok){wp.hidden=true;if(ok)use(h,s,l);if(back)back.focus()}
    wp.querySelector('#wdone').addEventListener('click',()=>close(true));wp.addEventListener('pointerdown',e=>{if(e.target===wp)close(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!wp.hidden)close(false)});
    return function open(from){back=from||null;[h,s,l]=get();wlr.value=l;paint();wp.hidden=false;wp.querySelector('#wdone').focus()};
  };
  // Undo: keeps copies of the drawing canvas from before each stroke.
  KIT.undo=function(cnv,max){const st=[];return{push(){const c=document.createElement('canvas');c.width=cnv.width;c.height=cnv.height;c.getContext('2d').drawImage(cnv,0,0);st.push(c);if(st.length>(max||12))st.shift()},
    pop(){const c=st.pop();if(!c)return false;const x=cnv.getContext('2d');x.clearRect(0,0,cnv.width,cnv.height);x.drawImage(c,0,0,cnv.width,cnv.height);return true},get size(){return st.length},clear(){st.length=0}}};
  KIT.save=function(cnv,name){try{cnv.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png')}catch(e){}};
  KIT.store=function(key,obj){try{localStorage.setItem(key,JSON.stringify(obj))}catch(e){}};
  KIT.load=function(key){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){return {}}};
})();
