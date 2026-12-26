#!/usr/bin/env python3
"""Build the NeuroDough "Calm games for grown-ups" games from games.json.

Run from anywhere:  python3 tools/grownup-games/build.py

- status "live":    page at nd-site/games/<slug>/  (neurodough.ca/games/<slug>/), card on the grown-ups page, in the sitemap
- status "preview": page at nd-site/preview/<slug>/ (neurodough.ca/nd-site/preview/<slug>/), hidden: noindex, no card, not in the sitemap
- status "off":     not built (and any old preview page is removed)

Each game is one JavaScript file in games/<slug>.js, dropped into shell.html. Games with "kit": true also get kit.js
(dropdowns, colour wheel, Undo, Save image). The grown-ups page itself is made by sitegen/nd_site.py with an empty
<!--CARDS--><!--/CARDS--> block that this script fills.
"""
import json, os, re, shutil, html

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..', 'nd-site'))
esc = lambda t: html.escape(t, quote=True)

def page(g, preview):
    shell = open(os.path.join(HERE, 'shell.html')).read()
    js = open(os.path.join(HERE, 'games', g['slug'] + '.js')).read()
    if g.get('kit'):
        js = open(os.path.join(HERE, 'kit.js')).read() + '\n' + js
    desc = g['title'] + ': a calm game for grown-ups on NeuroDough. No timers, no scores. 3 free plays, then a 7-day free trial.'
    h = (shell.replace('__TITLE__', esc(g['title'])).replace('__HOWTO__', esc(g['how'])).replace('__BG__', g['bg'])
         .replace('__DESC__', esc(desc)).replace('__GAME__', js))
    if preview:
        extra = '<meta name="robots" content="noindex, nofollow">'
    else:
        extra = ('<link rel="canonical" href="https://neurodough.ca/games/' + g['slug'] + '/">'
                 '<meta property="og:image" content="https://neurodough.ca/nd-site/og.png">')
    return h.replace('</title>', '</title>' + extra, 1)

GATE_NOTE = "<!-- grown-ups subscription gate -->"
def gated(h):
    return h.replace('</body>', GATE_NOTE + '<script>' + open(os.path.join(HERE, 'gate.js')).read() + '</script></body>', 1)

WELCOME = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>You're all set | NeuroDough</title><meta name="robots" content="noindex"><link rel="icon" href="/nd-site/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#1B2546,#2C3E66);font-family:Nunito,system-ui,sans-serif;color:#1E1B3A}
.c{background:#fff;border-radius:26px;padding:28px 24px;max-width:440px;margin:16px;text-align:center}h1{font:800 28px Nunito,system-ui,sans-serif;margin:0 0 10px}p{font-size:16px;line-height:1.55;margin:0 0 12px}
.code{font:800 26px ui-monospace,Menlo,monospace;letter-spacing:2px;background:#EEF2FF;border-radius:14px;padding:12px;margin:8px 0 14px}a.b{display:inline-block;background:#3D5A80;color:#fff;text-decoration:none;font-weight:800;font-size:18px;border-radius:999px;padding:14px 26px}
a{color:#0E6E66;font-weight:800}a:focus-visible{outline:3px solid #19B3A6;outline-offset:2px}</style></head><body><main class="c" id="m"><h1>Just a moment…</h1><p>Setting up your grown-ups games.</p></main>
<script>(function(){const m=document.getElementById('m'),id=new URLSearchParams(location.search).get('session_id')||'';
const set=h=>{m.innerHTML=h};let n=0;
function ask(){fetch('/api/nd/session',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id})}).then(r=>r.json()).then(r=>{
 if(r.code){try{localStorage.setItem('nd-calm-code',r.code);localStorage.setItem('nd-calm-ok',String(Date.now()))}catch(e){}
  const end=r.trialEnd?new Date(r.trialEnd).toLocaleDateString(undefined,{month:'long',day:'numeric'}):'';
  set('<h1>You\u2019re all set</h1><p>'+(r.trialRefused?'This card, email or device has already had a free week, so your subscription started today at C$4.99 a month. You can cancel any time. ':r.trial?('Your free week has started'+(end?' and runs until '+end:'')+'. After that it\u2019s C$4.99 a month, unless you cancel first.'):'Thank you for subscribing.')+'</p><p>The grown-ups games are unlocked on this device. To unlock them on another phone, tablet or computer, enter this code there:</p><div class=\"code\">'+r.code+'</div><p><a class=\"b\" href=\"/grown-ups/\">Start playing</a></p><p style=\"font-size:14px\">To change or cancel your plan, email <a href=\"mailto:hello@gamedough.ca\">hello@gamedough.ca</a>.</p>')}
 else if(r.pending&&n++<20)setTimeout(ask,1500);
 else set('<h1>Almost there</h1><p>We could not confirm your subscription yet. If you were charged or started a trial, email <a href=\"mailto:hello@gamedough.ca\">hello@gamedough.ca</a> and we will sort it out.</p><p><a href=\"/grown-ups/\">Back to the games</a></p>')}).catch(()=>{if(n++<20)setTimeout(ask,2000)})}
if(/^cs_/.test(id))ask();else set('<h1>Welcome</h1><p><a href=\"/grown-ups/\">Go to the grown-ups games</a></p>');})();</script></body></html>"""

def card(g):
    return ('<a href="/games/' + g['slug'] + '/" style="text-decoration: none; color: #EEF2FF; background: ' + g['color'] +
            '; border-radius: 22px; overflow: hidden; display: flex; flex-direction: column; min-height: 220px">'
            '<span style="flex: 1; display: flex; align-items: flex-end; padding: 22px 22px 0; font-size: 46px" aria-hidden="true">' + g['emoji'] + '</span>'
            '<span style="padding: 12px 22px 22px; display: flex; flex-direction: column; gap: 6px"><span style="font: 800 24px Nunito, system-ui, sans-serif">' +
            esc(g['title']) + '</span><span style="font-size: 16px; line-height: 1.5; color: #E4E9F7">' + esc(g['how']) + '</span></span></a>')

def main():
    games = json.load(open(os.path.join(HERE, 'games.json')))['games']
    live = [g for g in games if g.get('status') == 'live']
    for g in games:
        st = g.get('status')
        prev_dir = os.path.join(SITE, 'preview', g['slug'])
        if st == 'live':
            d = os.path.join(SITE, 'games', g['slug']); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w').write(gated(page(g, False)))
            if os.path.isdir(prev_dir): shutil.rmtree(prev_dir)
        elif st == 'preview':
            os.makedirs(prev_dir, exist_ok=True)
            open(os.path.join(prev_dir, 'index.html'), 'w').write(page(g, True))
        elif os.path.isdir(prev_dir):
            shutil.rmtree(prev_dir)
    wd = os.path.join(SITE, 'grown-ups', 'welcome'); os.makedirs(wd, exist_ok=True)
    open(os.path.join(wd, 'index.html'), 'w').write(WELCOME)
    # Cards on the grown-ups page
    gp = os.path.join(SITE, 'grown-ups', 'index.html')
    if os.path.exists(gp):
        s = open(gp).read()
        s2 = re.sub(r'<!--CARDS-->.*?<!--/CARDS-->', lambda m: '<!--CARDS-->' + ''.join(card(g) for g in live) + '<!--/CARDS-->', s, flags=re.S)
        if s2 == s and '<!--CARDS-->' not in s:
            raise SystemExit('grown-ups page has no <!--CARDS--> block: rebuild it with sitegen/nd_site.py')
        open(gp, 'w').write(s2)
    # Sitemap: add live games that are missing
    sm = os.path.join(SITE, 'sitemap.xml')
    if os.path.exists(sm):
        s = open(sm).read()
        day = re.search(r'<lastmod>([^<]+)</lastmod>', s)
        day = day.group(1) if day else ''
        add = ''.join('  <url><loc>https://neurodough.ca/games/' + g['slug'] + '/</loc>' + ('<lastmod>' + day + '</lastmod>' if day else '') + '</url>\n'
                      for g in live if ('/games/' + g['slug'] + '/') not in s)
        if add: s = s.replace('</urlset>', add + '</urlset>')
        open(sm, 'w').write(s)
    print('live:', [g['slug'] for g in live], ' preview:', [g['slug'] for g in games if g.get('status') == 'preview'])

if __name__ == '__main__':
    main()
