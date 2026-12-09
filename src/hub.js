// GameHub: one Durable Object per game scoreboard and per multiplayer room.
// Scoreboards: plain HTTP (list and save player docs).
// Rooms: WebSockets that share each player's "presence" (position, score...) with everyone in the room.

export const GAMES = ['fart-blaster', 'loogie-run', 'turd-toss', 'food-fight', 'cart-derby'];
export const ADJ = ['Cosmic', 'Bouncy', 'Sparkly', 'Giggly', 'Turbo', 'Fuzzy', 'Mighty', 'Sneaky', 'Jolly', 'Zippy', 'Wobbly', 'Super', 'Clever', 'Brave', 'Sunny', 'Silly'];
export const NOUN = ['Pickle', 'Noodle', 'Dragon', 'Waffle', 'Comet', 'Penguin', 'Rocket', 'Taco', 'Otter', 'Muffin', 'Robot', 'Llama', 'Pancake', 'Gecko', 'Meteor', 'Dumpling'];
// Only made-up names are allowed on public scoreboards, so no real names appear.
export function safeName(v) {
  const m = String(v || '').trim().match(/^([A-Za-z]+) ([A-Za-z]+)$/);
  return m && ADJ.includes(m[1]) && NOUN.includes(m[2]) ? m[1] + ' ' + m[2] : 'Player';
}
const MAX_ROOM = 16;
const MAX_PRESENCE = 1800; // bytes
const MAX_DOC = 4096;
const MAX_DOCS = 1000;

function rid(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); const A = 'abcdefghijkmnopqrstuvwxyz23456789'; let s = ''; for (const b of a) s += A[b % A.length]; return s; }
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export class GameHub {
  constructor(state, env) { this.state = state; this.env = env; }

  async fetch(req) {
    const url = new URL(req.url);
    if (req.headers.get('Upgrade') === 'websocket') return this.connect();
    if (url.pathname.endsWith('/board')) {
      if (req.method === 'GET') return json({ docs: await this.docs() });
      if (req.method === 'POST') return this.save(req);
    }
    return json({ error: 'Not found.' }, 404);
  }

  // ---- scoreboard ----
  async docs() {
    const m = await this.state.storage.list({ prefix: 'd:', limit: MAX_DOCS });
    const out = [];
    for (const [k, v] of m) out.push({ id: k.slice(2), data: v });
    return out;
  }
  async save(req) {
    let b; try { b = await req.json(); } catch (e) { return json({ error: 'Bad request.', code: 'invalid_argument' }, 400); }
    const uid = String(b.uid || '');
    if (!/^[a-z2-9]{16,40}$/.test(uid)) return json({ error: 'Bad player.', code: 'invalid_argument' }, 400);
    const d = b.doc;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return json({ error: 'Bad score.', code: 'invalid_argument' }, 400);
    const doc = JSON.parse(JSON.stringify(d));
    doc.nick = safeName(doc.nick);
    if (JSON.stringify(doc).length > MAX_DOC) return json({ error: 'Too big.', code: 'invalid_argument' }, 400);
    // light rate limit: 1 save per second per player
    const now = Date.now(), last = (await this.state.storage.get('t:' + uid)) || 0;
    if (now - last < 1000) return json({ error: 'Slow down.', code: 'rate_limited' }, 429);
    await this.state.storage.put({ ['d:' + uid]: doc, ['t:' + uid]: now });
    return json({ docs: await this.docs() });
  }

  // ---- multiplayer room ----
  connect() {
    if (this.state.getWebSockets().length >= MAX_ROOM) return new Response('Room full', { status: 429 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.accept(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  accept(server) {
    const live = this.state.getWebSockets();
    const peer = rid(12);
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ peer, presence: {}, at: Date.now() });
    const peers = live.map(w => { try { return w.deserializeAttachment(); } catch (e) { return null; } }).filter(Boolean);
    server.send(JSON.stringify({ t: 'hello', you: peer, peers }));
    this.broadcast({ t: 'peer', peer, presence: {}, at: Date.now() }, server);
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 6000) return;
    let m; try { m = JSON.parse(msg); } catch (e) { return; }
    let a; try { a = ws.deserializeAttachment(); } catch (e) { return; }
    if (!a) return;
    if (m.t === 'presence' && m.p && typeof m.p === 'object' && !Array.isArray(m.p)) {
      const p = m.p;
      if ('nick' in p) p.nick = safeName(p.nick);
      if (JSON.stringify(p).length > MAX_PRESENCE) return;
      a.presence = p; a.at = Date.now();
      try { ws.serializeAttachment(a); } catch (e) { return; }
      this.broadcast({ t: 'peer', peer: a.peer, presence: p, at: a.at }, ws);
    } else if (m.t === 'emit' && typeof m.topic === 'string' && /^[a-z][a-z0-9_.-]{0,47}$/.test(m.topic)) {
      const data = m.data === undefined ? null : m.data;
      if (JSON.stringify(data).length > 4096) return;
      this.broadcast({ t: 'msg', topic: m.topic, data, peer: a.peer }, null);
    } else if (m.t === 'ping') {
      try { ws.send('{"t":"pong"}'); } catch (e) {}
    }
  }
  async webSocketClose(ws) { this.gone(ws); }
  async webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    let a = null; try { a = ws.deserializeAttachment(); } catch (e) {}
    try { ws.close(1000, 'bye'); } catch (e) {}
    if (a) this.broadcast({ t: 'left', peer: a.peer }, ws);
  }
  broadcast(obj, except) {
    const s = JSON.stringify(obj);
    for (const w of this.state.getWebSockets()) { if (w === except) continue; try { w.send(s); } catch (e) {} }
  }
}
