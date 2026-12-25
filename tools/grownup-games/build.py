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
    desc = g['title'] + ': a free calm game for grown-ups on NeuroDough. No timers, no scores, no sign-up.'
    h = (shell.replace('__TITLE__', esc(g['title'])).replace('__HOWTO__', esc(g['how'])).replace('__BG__', g['bg'])
         .replace('__DESC__', esc(desc)).replace('__GAME__', js))
    if preview:
        extra = '<meta name="robots" content="noindex, nofollow">'
    else:
        extra = ('<link rel="canonical" href="https://neurodough.ca/games/' + g['slug'] + '/">'
                 '<meta property="og:image" content="https://neurodough.ca/nd-site/og.png">')
    return h.replace('</title>', '</title>' + extra, 1)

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
            open(os.path.join(d, 'index.html'), 'w').write(page(g, False))
            if os.path.isdir(prev_dir): shutil.rmtree(prev_dir)
        elif st == 'preview':
            os.makedirs(prev_dir, exist_ok=True)
            open(os.path.join(prev_dir, 'index.html'), 'w').write(page(g, True))
        elif os.path.isdir(prev_dir):
            shutil.rmtree(prev_dir)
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
