// Calm games for grown-ups: 3 free plays on this device, then a 7-day free trial (card needed) and C$4.99/month or C$39/year.
// A grown-ups code (CM...) or any NeuroDough family code unlocks the games. Does nothing until subscriptions are open.
(function(){
  const FREE=3, RECHECK=3*864e5;
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}};
  const post=(u,b)=>fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json()).catch(()=>({}));
  const dev=()=>{let d=ls('nd-device');if(!d||!/^[A-Za-z0-9-]{16,64}$/.test(d)){d=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());ls('nd-device',d)}return d};
  let open=null,openP=null;
  function isOpen(){if(open!==null)return Promise.resolve(open);if(!openP)openP=post('/api/nd/calm',{action:'config'}).then(r=>{open=!!r.open;return open});return openP}
  const myCode=()=>ls('nd-calm-code')||ls('nd-code')||'';
  const unlockedRecently=()=>{const t=Number(ls('nd-calm-ok')||0);return t&&Date.now()-t<RECHECK};
  const plays=()=>Number(ls('nd-calm-plays')||0);
  const st=document.createElement('style');st.textContent='#gate{position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:rgba(14,18,36,.86);overflow:auto}#gate[hidden]{display:none}#gate .gcard{box-sizing:border-box;width:calc(100% - 32px);background:#fff;color:#1E1B3A;border-radius:26px;padding:26px 22px;max-width:420px;margin:16px auto;text-align:center;font-family:Nunito,system-ui,sans-serif}#gate h2{font:800 26px Nunito,system-ui,sans-serif;margin:0 0 8px}#gate p{font-size:16px;line-height:1.55;margin:0 0 14px}#gate .b1,#gate .b2{display:block;width:100%;box-sizing:border-box;border-radius:999px;font:800 18px Nunito,system-ui,sans-serif;min-height:54px;cursor:pointer;margin-top:10px}#gate .b1{background:#3D5A80;color:#fff;border:0}#gate .b2{background:#fff;color:#1E1B3A;border:2px solid #C9D2E8}#gate .small{font-size:13px;color:#555;margin:6px 0 0}#gate form{display:flex;gap:8px;margin-top:16px}#gate input{flex:1;min-width:0;font:700 16px Nunito,system-ui,sans-serif;border:2px solid #C9D2E8;border-radius:999px;padding:0 14px;height:46px}#gate form button{font:800 16px Nunito,system-ui,sans-serif;border:0;background:#1B2546;color:#fff;border-radius:999px;padding:0 16px;height:46px;cursor:pointer}#gate .err{color:#B3261E;font-weight:800;font-size:14px;min-height:20px;margin:8px 0 0}#gate a{color:#0E6E66;font-weight:800}#gate button:focus-visible,#gate input:focus-visible,#gate a:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}.gfree{font-size:14px;font-weight:800;color:#3D5A80;margin:12px 0 0}';
  document.head.appendChild(st);
  const g=document.createElement('div');g.id='gate';g.hidden=true;g.setAttribute('role','dialog');g.setAttribute('aria-labelledby','gh');
  g.innerHTML='<div class="gcard"><h2 id="gh">Enjoying the calm games?</h2><p>You have had your '+FREE+' free plays on this device. Try every grown-ups game free for 7 days, then C$4.99 a month. Cancel before the 7 days end and you pay nothing.</p>'+
    '<button type="button" class="b1" data-plan="calm_monthly">Start 7-day free trial</button><p class="small">Card needed. C$4.99/month after the trial. One free trial per person.</p>'+
    '<button type="button" class="b2" data-plan="calm_yearly">Pay yearly: C$39 a year</button>'+
    '<form><input id="gcode" autocomplete="off" placeholder="Have a code?" aria-label="NeuroDough code"><button type="submit">Unlock</button></form><p class="err" id="gerr" role="alert"></p>'+
    '<p class="small">NeuroDough family plans include the grown-ups games. <a href="/grown-ups/">Back to the games</a></p></div>';
  document.body.appendChild(g);
  const err=g.querySelector('#gerr');
  g.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;err.textContent='';
    let rid=sessionStorage.getItem('nd-calm-rid-'+b.dataset.plan);if(!rid){rid=dev().slice(0,20)+'-'+Date.now();try{sessionStorage.setItem('nd-calm-rid-'+b.dataset.plan,rid)}catch(e){}}
    const r=await post('/api/nd/checkout',{product:'calm',plan:b.dataset.plan,rid,device:dev()});b.disabled=false;
    if(r.url)location.href=r.url;else err.textContent=r.error||'Checkout could not start. Please try again.'}));
  g.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const c=g.querySelector('#gcode').value.trim();if(!c)return;err.textContent='Checking…';
    const r=await post('/api/nd/calm',{action:'check',code:c});if(r.ok){ls('nd-calm-code',c);ls('nd-calm-ok',String(Date.now()));err.textContent='';g.hidden=true;go()}else err.textContent=r.error||"That code didn't work."});
  const play=document.getElementById('play');let pass=false;
  function go(){pass=true;play.click();pass=false}
  function freeNote(){const n=plays(),card=document.querySelector('#start .card');if(!card||unlockedRecently())return;let el=card.querySelector('.gfree');
    if(!el){el=document.createElement('p');el.className='gfree';card.insertBefore(el,card.querySelector('.back'))}
    el.textContent=n<FREE?('Free play '+(n+1)+' of '+FREE):'Your free plays are used up'}
  isOpen().then(o=>{if(o)freeNote()});
  document.addEventListener('click',async e=>{
    if(pass||e.target!==play)return;
    if(open===false)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(!(await isOpen()))return go();
    if(unlockedRecently())return go();
    const c=myCode();
    if(c){const r=await post('/api/nd/calm',{action:'check',code:c});if(r.ok){ls('nd-calm-ok',String(Date.now()));return go()}if(ls('nd-calm-code')&&r.error){ls('nd-calm-ok',null)}}
    if(plays()<FREE){ls('nd-calm-plays',String(plays()+1));return go()}
    g.hidden=false;g.querySelector('.b1').focus();
  },true);
})();
