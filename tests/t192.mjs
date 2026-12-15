// t192 — v214: the database "says im almost out" of storage: recordings compressed.
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? ' ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t192 — v214');
const mod = await import('../api/tracker.js');
const db = new Map(), sets = new Map();
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opt) => {
  const out = JSON.parse(opt.body).map(c => {
    if (c[0] === 'SET') { db.set(c[1], c[2]); return { result: 'OK' }; }
    if (c[0] === 'GET') return { result: db.get(c[1]) ?? null };
    if (c[0] === 'SADD') { if (!sets.has(c[1])) sets.set(c[1], new Set()); sets.get(c[1]).add(c[2]); return { result: 1 }; }
    if (c[0] === 'SCAN') { const keys = [...db.keys()].filter(k => k.startsWith('vt:m:')); return { result: ['0', keys] }; }
    return { result: null };
  });
  return { ok: true, status: 200, json: async () => out };
};
const call = async (method, query, body) => {
  const res = { code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await mod.default({ method, query: query || {}, body }, res);
  return res;
};
Object.assign(process.env, { KV_REST_API_URL: 'https://db.example/', KV_REST_API_TOKEN: 'tok', TRACKER_PASSCODE: 'correct horse battery' });
const f = []; for (let t = 0; t < 600; t++) f.push([t * 2, 1, 300 + (t % 50), 165, 40, 30, 90, 1, 4660, 22136, 39612, 2]);
const rec = { v: 2, name: 'Q1', round: 2, num: 1, red: ['66449A', '1234X'], blue: ['12345B', '777Z'], rs: 10, bs: 8, vid: 'abcDEF12345', off: 100, rate: 2, w: 640, h: 360, model: 'det1', at: 1, f };
let r = await call('POST', {}, { passcode: 'correct horse battery', ev: '55001', id: '7', rec });
const stored = db.get('vt:m:55001:7');
ok('a new recording is saved compressed', r.code === 200 && stored.startsWith('z:') && stored.length < JSON.stringify(rec).length / 2, String(stored.length));
r = await call('GET', { event: '55001', match: '7' });
ok('and read back whole', JSON.stringify(r.body.rec) === JSON.stringify(rec));
db.set('vt:m:55001:8', JSON.stringify({ ...rec, name: 'Q2' }));
r = await call('POST', {}, { passcode: 'correct horse battery', compact: { cursor: '0' } });
ok('one saved before is squeezed by "Free up database space"', r.body.packed === 1 && r.body.saved > 0 && r.body.done && db.get('vt:m:55001:8').startsWith('z:'), JSON.stringify(r.body));
r = await call('GET', { event: '55001', match: '8' });
ok('and still reads back', r.body.rec && r.body.rec.name === 'Q2');
r = await call('POST', {}, { passcode: 'nope nope nope nope', compact: { cursor: '0' } });
ok('squeezing needs the admin key', r.code === 401 || r.code === 403, String(r.code));
globalThis.fetch = realFetch;
ok('Settings has the button', /onclick="vtCompact\(\)">Free up database space</.test(src));
ok('release is v214 or later', /const APP_BUILD = 'v(21[4-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
