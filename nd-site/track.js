// NeuroDough play tracker: who's playing, active play time (daily totals) and movement breaks.
// Does nothing for visitors without a NeuroDough code.
(function () {
  if (window.NDT) return;
  const store = (s, k, v) => { try { const o = window[s]; if (v === undefined) return o.getItem(k); if (v === null) o.removeItem(k); else o.setItem(k, v); } catch (e) { return null; } };
  const ls = (k, v) => store('localStorage', k, v), ss = (k, v) => store('sessionStorage', k, v);
  const code = ls('nd-code') || '', device = ls('nd-device') || '';
  const base = location.pathname.startsWith('/nd-site/') ? '/nd-site' : ''; // local testing serves the pages under /nd-site
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function post(path, body, beacon) {
    const b = JSON.stringify(Object.assign({ code, device }, body));
    if (beacon && navigator.sendBeacon) { try { if (navigator.sendBeacon('/api/nd/' + path, new Blob([b], { type: 'text/plain' }))) return Promise.resolve({}); } catch (e) {} }
    return fetch('/api/nd/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: b, keepalive: !!beacon }).then(r => r.json()).catch(() => ({}));
  }
  let cfgP = null;
  function cfg() {
    if (!code) return Promise.resolve(null);
    if (cfgP) return cfgP;
    try { const o = JSON.parse(ss('nd-cfg') || 'null'); if (o && Date.now() - o.at < 5 * 60e3) return (cfgP = Promise.resolve(o.v)); } catch (e) {}
    return (cfgP = post('cfg', {}).then(d => { if (!d || d.error || !d.kids) return null; ss('nd-cfg', JSON.stringify({ at: Date.now(), v: d })); return d; }));
  }
  const font = "font-family:Fredoka,'Nunito',system-ui,sans-serif";
  function overlay() {
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#E6F7F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px;text-align:center;color:#1E1B3A;' + font;
    document.body.appendChild(o); return o;
  }
  function bigButton(html, warm) {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html;
    b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;background:' + (warm ? '#FF7A59' : '#FFFFFF') + ';border:3px solid #1E1B3A;border-radius:24px;padding:16px 26px;font-weight:700;font-size:24px;color:#1E1B3A;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:150px;' + font;
    b.onfocus = () => { b.style.outline = '3px solid #19B3A6'; b.style.outlineOffset = '3px'; }; b.onblur = () => { b.style.outline = 'none'; };
    return b;
  }
  // "Who's playing?": asked once per visit, when the family has added children.
  function pickKid(force) {
    return cfg().then(c => {
      if (!c || !c.kids.length) return '';
      const k = ss('nd-kid');
      if (!force && k !== null && (k === '' || c.kids.some(x => x.id === k))) return k;
      return new Promise(res => {
        const o = overlay(), h = document.createElement('h1');
        h.textContent = "Who's playing?"; h.style.cssText = 'margin:0;font-size:clamp(34px,7vw,56px)';
        const row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;justify-content:center;max-width:900px';
        const choose = id => { ss('nd-kid', id); o.remove(); res(id); };
        c.kids.forEach(x => { const b = bigButton('<span style="font-size:64px;line-height:1">' + x.emoji + '</span>', false); const t = document.createElement('span'); t.textContent = x.label; b.appendChild(t); b.onclick = () => choose(x.id); row.appendChild(b); });
        const other = bigButton('<span style="font-size:64px;line-height:1">🙂</span>', false); const t = document.createElement('span'); t.textContent = 'Someone else'; other.appendChild(t); other.onclick = () => choose(''); row.appendChild(other);
        o.append(h, row); const first = row.querySelector('button'); if (first) first.focus();
      });
    });
  }
  // The break clock: active play time since the last movement break, shared by every game tab on this device.
  function clock() {
    let c = { p: 0, at: 0, due: 0 };
    try { c = Object.assign(c, JSON.parse(ls('nd-clock') || '{}')); } catch (e) {}
    const idle = Date.now() - c.at;
    if ((!c.due && idle > 30 * 60e3) || (c.due && idle > 3 * 3600e3)) c = { p: 0, at: Date.now(), due: 0 };
    return c;
  }
  const saveClock = c => ls('nd-clock', JSON.stringify(c));
  let breakShown = false;
  function breakNow() {
    if (breakShown) return; breakShown = true;
    fetch('/api/mb/songs').then(r => r.json()).then(d => {
      if (!d.songs || !d.songs.length) { saveClock({ p: 0, at: Date.now(), due: 0 }); breakShown = false; return; }
      if (window.NDT_onBreak) try { window.NDT_onBreak(); } catch (e) {}
      const o = overlay(), h = document.createElement('h1'), p = document.createElement('p');
      h.textContent = 'Movement break time! 🎉'; h.style.cssText = 'margin:0;font-size:clamp(32px,7vw,54px)';
      p.textContent = "Let's get moving with Doughby. Your game will be waiting for you after."; p.style.cssText = 'margin:0;font-size:22px;max-width:26em;font-family:system-ui,sans-serif;font-weight:600';
      const b = bigButton("Let's move! 💃", true);
      const go = () => { location.href = base + '/move/?break=1&back=' + encodeURIComponent(location.pathname + location.search); };
      b.onclick = go; o.append(h, p, b); b.focus();
      setTimeout(go, 12000);
    }).catch(() => { breakShown = false; });
  }
  function track(game, opt) {
    opt = opt || {};
    if (!code) return { active() {}, stop() {} };
    let pend = 0, tot = 0, sentPlay = false, activeAt = Date.now(), stopped = false;
    const mark = () => { activeAt = Date.now(); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, mark, { capture: true, passive: true }));
    addEventListener('message', e => { if (e.data && e.data.nd === 'active') mark(); });
    function flush(beacon) {
      const play = !sentPlay && tot >= 10 ? 1 : 0; // a "time played" counts after 10 seconds of real play
      if (!pend && !play) return;
      if (play) sentPlay = true;
      const secs = pend; pend = 0;
      post('stats-add', { kid: ss('nd-kid') || '', game, secs, play, day: today() }, beacon);
    }
    if (opt.breaks) cfg().then(c => { if (c && c.breaks && c.breaks.on && clock().due) breakNow(); });
    const iv = setInterval(() => {
      if (stopped || document.visibilityState !== 'visible') return;
      const act = opt.activeFn ? opt.activeFn() : Date.now() - activeAt < 120e3; // no taps for 2 minutes: not counted
      if (!act) return;
      pend++; tot++;
      if (opt.breaks) {
        const c = clock(); c.p++; c.at = Date.now(); saveClock(c);
        cfg().then(cf => { if (cf && cf.breaks && cf.breaks.on && !c.due && c.p >= cf.breaks.every * 60) { c.due = 1; saveClock(c); breakNow(); } });
      }
      if (pend >= 60) flush(false);
    }, 1000);
    addEventListener('pagehide', () => flush(true));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });
    return { active: mark, stop() { if (stopped) return; stopped = true; clearInterval(iv); flush(true); } };
  }
  function breakDone() { saveClock({ p: 0, at: Date.now(), due: 0 }); }
  window.NDT = { code, base, cfg, pickKid, track, breakDone, kid: () => ss('nd-kid') };
})();
