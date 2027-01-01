// NeuroDough visit counter for the admin page.
// Counted on the server when a page is sent: nothing is added to the pages, no cookies, no scripts.
// Kept: daily totals by page, where people came from, country and phone/computer.
// To count each person once a day, a scrambled code (IP + browser + a secret that changes daily) is kept for that day only, then deleted.
// The IP address itself is never stored.

const BOT = /bot|crawl|spider|slurp|preview|monitor|scan|curl|wget|python|httpx|headless|lighthouse|pagespeed|facebookexternalhit|embedly|http-client|go-http|okhttp|java\/|node-fetch|axios|uptime|feed|fetch|validator|checker|ahrefs|semrush|bytespider|gptbot|claude|anthropic|perplexity|chatgpt/i;

// Cloud and hosting networks: real families browse from home internet or phone networks, scanners run here.
const CLOUD_ORG = /amazon|aws|google cloud|google llc|microsoft|azure|digitalocean|linode|akamai|ovh|hetzner|vultr|choopa|contabo|scaleway|oracle|alibaba|aliyun|tencent|huawei cloud|baidu|leaseweb|m247|datacamp|cdn77|hostinger|ionos|1&1|godaddy|hostroyale|psychz|quadranet|colocrossing|servers\.com|cogent|zenlayer|ucloud|kaopu|byteplus|bytedance|cloudflare|fastly|stark industries|aeza|pq hosting|frantech|buyvm|netcup|ipxo|tzulo|hivelocity|sharktech|cloudinnovation|hosting|datacenter|data center|server|vps|cloud/i;
const CLOUD_ASN = new Set([16509, 14618, 8987, 15169, 396982, 19527, 8075, 8068, 14061, 63949, 20940, 16276, 24940, 20473, 51167, 12876, 31898, 37963, 45102, 45090, 132203, 136907, 55990, 60781, 9009, 212238, 13335, 54113, 44477, 210644, 202425, 53667, 135377, 150436, 138915, 396356, 32934]);
const fromCloud = cf => !!cf && (CLOUD_ASN.has(Number(cf.asn)) || CLOUD_ORG.test(cf.asOrganization || ''));

const PAGES = { '/nd-site/': 'Home', '/nd-site/play/': 'Play', '/nd-site/move/': 'Movement Break', '/nd-site/privacy/': 'Privacy', '/nd-site/welcome/': 'Welcome (after sign-up)', '/nd-site/play/game/': 'A game', '/nd-site/games/bubble-garden/': 'Free game: Bubble Garden', '/nd-site/games/train-sort/': 'Free game: Train Sort', '/nd-site/games/breathing-balloon/': 'Free game: Breathing Balloon', '/nd-site/grown-ups/': 'Grown-ups page', '/nd-site/games/rain-window/': 'Grown-ups: Rain Window', '/nd-site/games/sand-garden/': 'Grown-ups: Sand Garden', '/nd-site/games/mandala/': 'Grown-ups: Mandala', '/nd-site/games/silk-threads/': 'Grown-ups: Silk Threads', '/nd-site/games/ink-garden/': 'Grown-ups: Ink Garden' };

function source(url, ref, host) {
  const q = url.searchParams;
  if (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || /cpc|ppc|paid/i.test(q.get('utm_medium') || '')) return 'Google ad';
  let h = '';
  try { h = ref ? new URL(ref).hostname.replace(/^www\./, '') : ''; } catch (e) {}
  if (!h) return q.get('utm_source') ? String(q.get('utm_source')).slice(0, 30) : 'Typed in or bookmarked';
  if (h === host.replace(/^www\./, '')) return 'Moving between pages';
  if (/(^|\.)google\./.test(h)) return 'Google search';
  if (/bing\.|duckduckgo\.|yahoo\.|ecosia\.|brave\.com/.test(h)) return 'Other search';
  if (/facebook\.|instagram\.|fb\.|threads\./.test(h)) return 'Facebook / Instagram';
  if (/reddit\./.test(h)) return 'Reddit';
  if (/gamedough\.ca|dreamdoughstudios\.ca|dreamcinema\.ca|neurodough\.ca/.test(h)) return 'Our other sites';
  return h.slice(0, 40);
}

// Called from the worker for each NeuroDough page it sends. Never slows the page: runs after the response.
// GameDough and the studio page: name a page from its path (only real pages are passed in).
const GD_PAGES = { '/': 'Home', '/parents/': 'Parents', '/privacy/': 'Privacy', '/gallery/': 'Gallery', '/welcome/': 'Welcome (after sign-up)' };
export function gdPageName(path) {
  if (GD_PAGES[path]) return GD_PAGES[path];
  const m = path.match(/^\/games\/([a-z0-9-]{1,40})\/(index\.html)?$/);
  return m ? 'Game: ' + m[1].replace(/-/g, ' ') : null;
}

// site: 'nd' (NeuroDough), 'gd' (GameDough) or 'studio' (DreamDough Studios). Each site keeps its own counts.
export function countVisit(req, env, ctx, mappedPath, site = 'nd', pageName = null) {
  try {
    if (!env.STATS || req.method !== 'GET') return;
    let page = pageName || (site === 'nd' ? PAGES[mappedPath] : null);
    const gm = !page && site === 'nd' && /^\/nd-site\/games\/([a-z0-9-]{3,40})\/$/.exec(mappedPath || '');
    if (gm) page = 'Game: ' + gm[1].replace(/-/g, ' '); // games added later (e.g. new grown-ups games)
    if (!page) return;
    const ua = req.headers.get('user-agent') || '';
    const nav = req.headers.get('sec-fetch-mode');
    const human = ua && !BOT.test(ua) && (nav === 'navigate' || nav === null) && /mozilla/i.test(ua) && (req.headers.get('accept') || '').includes('text/html') && !fromCloud(req.cf);
    const url = new URL(req.url);
    const ev = {
      human,
      page,
      src: source(url, req.headers.get('referer'), url.hostname),
      country: (req.cf && req.cf.country) || '?',
      device: /mobi|android|iphone|ipad/i.test(ua) ? 'Phone or tablet' : 'Computer',
      who: (req.headers.get('cf-connecting-ip') || '') + '|' + ua,
    };
    const stub = env.STATS.get(env.STATS.idFromName(site));
    ctx.waitUntil(stub.fetch('https://stats/hit', { method: 'POST', body: JSON.stringify(ev) }).catch(() => {}));
  } catch (e) {}
}

const hour = (t = Date.now()) => new Date(t).toISOString().slice(0, 13); // UTC hour, e.g. 2027-01-01T18
const day = (t = Date.now()) => new Date(t - 7 * 3600e3).toISOString().slice(0, 10); // days in Mountain time (UTC-7)

export class Stats {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS hits (day TEXT, kind TEXT, k TEXT, n INTEGER, PRIMARY KEY (day, kind, k));
      CREATE TABLE IF NOT EXISTS seen (day TEXT, h TEXT, PRIMARY KEY (day, h));
      CREATE TABLE IF NOT EXISTS hhits (hour TEXT, kind TEXT, k TEXT, n INTEGER, PRIMARY KEY (hour, kind, k));
      CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, s TEXT);`);
  }
  add(d, kind, k) {
    this.sql.exec('INSERT INTO hits (day, kind, k, n) VALUES (?, ?, ?, 1) ON CONFLICT (day, kind, k) DO UPDATE SET n = n + 1', d, kind, k);
    // Same count by hour, kept for 2 days, for the "last 24 hours" view.
    this.sql.exec('INSERT INTO hhits (hour, kind, k, n) VALUES (?, ?, ?, 1) ON CONFLICT (hour, kind, k) DO UPDATE SET n = n + 1', hour(), kind, k);
  }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/hit') {
      const ev = await req.json(), d = day();
      if (!ev.human) { this.add(d, 'auto', 'all'); return new Response('ok'); }
      // Today's secret; yesterday's secret and scrambled codes are deleted.
      let row = this.sql.exec('SELECT s FROM salt WHERE day = ?', d).toArray()[0];
      if (!row) {
        this.sql.exec('DELETE FROM salt'); this.sql.exec('DELETE FROM seen WHERE day <> ?', d);
        const s = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
        this.sql.exec('INSERT INTO salt (day, s) VALUES (?, ?)', d, s); row = { s };
      }
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(row.s + '|' + ev.who)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
      const fresh = this.sql.exec('SELECT 1 FROM seen WHERE day = ? AND h = ?', d, h).toArray().length === 0;
      this.add(d, 'views', 'all');
      this.add(d, 'page', String(ev.page).slice(0, 60));
      if (fresh) {
        this.sql.exec('INSERT INTO seen (day, h) VALUES (?, ?)', d, h);
        this.add(d, 'people', 'all');
        this.add(d, 'src', String(ev.src).slice(0, 40));
        this.add(d, 'country', String(ev.country).slice(0, 4));
        this.add(d, 'device', String(ev.device).slice(0, 20));
      }
      return new Response('ok');
    }
    if (u.pathname === '/report' && u.searchParams.get('hours')) {
      this.sql.exec('DELETE FROM hhits WHERE hour < ?', hour(Date.now() - 48 * 3600e3));
      const from = hour(Date.now() - 23 * 3600e3);
      const first = (this.sql.exec('SELECT MIN(hour) AS h FROM hhits').toArray()[0] || {}).h || null;
      const rows = this.sql.exec('SELECT hour AS day, kind, k, n FROM hhits WHERE hour >= ? ORDER BY hour', from).toArray();
      return Response.json({ from, to: hour(), hours: true, since: first, rows });
    }
    if (u.pathname === '/report') {
      const days = Math.min(365, Math.max(1, Number(u.searchParams.get('days')) || 30));
      const from = day(Date.now() - (days - 1) * 86400e3);
      this.sql.exec('DELETE FROM hits WHERE day < ?', day(Date.now() - 400 * 86400e3));
      const rows = this.sql.exec('SELECT day, kind, k, n FROM hits WHERE day >= ? ORDER BY day', from).toArray();
      return Response.json({ from, to: day(), rows });
    }
    return new Response('Not found', { status: 404 });
  }
}
