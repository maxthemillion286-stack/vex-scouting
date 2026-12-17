// t196 — v218: the database full ("storage: ERR DB capacity quota exceeded",
// match after match in the app). Squeezing still works when full (a full
// database refuses SET but not DEL); "See what uses the space" adds it up by
// kind; finder files not in use and pictures waiting for review can go; the
// desktop app keeps what it tracks and sends it once there is room.
import fs from 'fs';
import { execFileSync } from 'child_process';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? ' ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t196 — v218: a full database');
const mod = await import('../api/tracker.js');
const db = new Map(), sets = new Map(), hashes = new Map();
let LIMIT = Infinity;
const used = () => [...db.values()].reduce((t, v) => t + String(v).length, 0);
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opt) => {
  const out = JSON.parse(opt.body).map(c => {
    const [cmd, k] = c;
    if (cmd === 'SET') { if (used() >= LIMIT) return { error: 'ERR DB capacity quota exceeded. Threshold: 250000000 bytes' }; db.set(k, c[2]); return { result: 'OK' }; }
    if (cmd === 'GET') return { result: db.get(k) ?? null };
    if (cmd === 'DEL') { let n = 0; for (const x of c.slice(1)) { if (db.delete(x) || sets.delete(x) || hashes.delete(x)) n++; } return { result: n }; }
    if (cmd === 'SADD') { if (!sets.has(k)) sets.set(k, new Set()); sets.get(k).add(c[2]); return { result: 1 }; }
    if (cmd === 'STRLEN') return db.has(k) ? { result: String(db.get(k)).length } : (sets.has(k) || hashes.has(k)) ? { error: 'WRONGTYPE Operation against a key holding the wrong kind of value' } : { result: 0 };
    if (cmd === 'MEMORY') return { result: 100 };
    if (cmd === 'SCAN') {
      const re = new RegExp('^' + c[3].replace(/[.]/g, '\\.').replace(/\*/g, '.*') + '$');
      return { result: ['0', [...db.keys(), ...sets.keys(), ...hashes.keys()].filter(x => re.test(x))] };
    }
    return { result: null };
  });
  return { ok: true, status: 200, json: async () => out };
};
const call = async (method, query, body) => {
  const res = { code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await mod.default({ method, query: query || {}, body }, res);
  return res;
};
const P = 'correct horse battery';
Object.assign(process.env, { KV_REST_API_URL: 'https://db.example/', KV_REST_API_TOKEN: 'tok', TRACKER_PASSCODE: P });
const f = []; for (let t = 0; t < 600; t++) f.push([t * 2, 1, 300 + (t % 50), 165, 40, 30, 90, 1, 4660, 22136, 39612, 2]);
const rec = { v: 2, name: 'Q1', round: 2, num: 1, red: ['66449A', '1234X'], blue: ['12345B', '777Z'], rs: 10, bs: 8, vid: 'abcDEF12345', off: 100, rate: 2, w: 640, h: 360, model: 'det1', at: 1, f };
for (let i = 1; i <= 5; i++) db.set(`vt:m:55001:${i}`, JSON.stringify({ ...rec, name: 'Q' + i }));
db.set('vt:model:cur', JSON.stringify({ tag: 'new1', n: 2 }));
db.set('vt:model:new1:0', 'A'.repeat(5000)); db.set('vt:model:new1:1', 'A'.repeat(5000));
db.set('vt:model:old0:0', 'B'.repeat(9000)); db.set('vt:model:half:0', 'C'.repeat(7000));
db.set('vt:frame:abcd1', JSON.stringify({ b64: '/9j/' + 'x'.repeat(8000) })); db.set('vt:frame:abcd2', JSON.stringify({ b64: '/9j/' + 'y'.repeat(8000) }));
sets.set('vt:frames', new Set(['abcd1', 'abcd2']));
hashes.set('vt:team:66449A', new Map());
LIMIT = used();                                    // full, as in the screenshot
let r = await call('POST', {}, { passcode: P, ev: '55001', id: '9', rec });
ok('full: a new recording is refused, as the app saw', r.code >= 400 && /capacity quota/.test(r.body.error || ''), JSON.stringify(r.body).slice(0, 120));
const before = used();
r = await call('POST', {}, { passcode: P, compact: { cursor: '0' } });
ok('full: "Free up database space" still squeezes (DEL before SET)', r.code === 200 && r.body.packed === 5 && [1, 2, 3, 4, 5].every(i => db.get(`vt:m:55001:${i}`).startsWith('z:')), JSON.stringify(r.body));
ok('and frees space', used() < before - 20000, `${before} → ${used()}`);
r = await call('GET', { event: '55001', match: '3' });
ok('nothing lost: a squeezed recording reads back', r.body.rec && r.body.rec.name === 'Q3');
r = await call('POST', {}, { passcode: P, space: { cursor: '0' } });
const K = r.body.kinds || {};
ok('"See what uses the space" adds it up by kind', K['vt:m'] && K['vt:m'].n === 5 && K['vt:model'] && K['vt:model'].n === 5 && K['vt:frame'] && K['vt:frame'].n === 2 && K['vt:frame'].bytes > 16000, JSON.stringify(K));
ok('a set or a hash is counted too, not an error', K['vt:frames'] && K['vt:frames'].n === 1 && K['vt:team'] && K['vt:team'].n === 1);
r = await call('POST', {}, { passcode: P, tidy: { what: 'models', cursor: '0' } });
ok('finder files not in use go', r.body.removed === 2 && !db.has('vt:model:old0:0') && !db.has('vt:model:half:0'), JSON.stringify(r.body));
ok('the finder in use stays', db.has('vt:model:new1:0') && db.has('vt:model:new1:1') && db.has('vt:model:cur'));
r = await call('POST', {}, { passcode: P, tidy: { what: 'frames', cursor: '0' } });
ok('pictures waiting for review go, and their list', r.body.removed === 2 && !db.has('vt:frame:abcd1') && !sets.has('vt:frames'), JSON.stringify(r.body));
r = await call('POST', {}, { passcode: P, tidy: { what: 'recordings', cursor: '0' } });
ok('nothing else can be tidied that way', r.code === 400);
r = await call('POST', {}, { passcode: 'nope nope nope nope', space: { cursor: '0' } });
ok('all of it needs the admin key', r.code === 401 || r.code === 403, String(r.code));
r = await call('POST', {}, { passcode: P, ev: '55001', id: '9', rec });
ok('with room again, a recording is saved', r.code === 200, JSON.stringify(r.body).slice(0, 100));
globalThis.fetch = realFetch;
ok('Settings: the space button and the two tidy buttons', /onclick="vtSpace\(\)">See what uses the space</.test(src) && /vtTidy\('frames'\)/.test(src) && /vtTidy\('models'\)/.test(src));

// The desktop app: a match the website has no room for is kept and sent later.
const py = `
import sys, tempfile, json
sys.path.insert(0, '../desktop')
import vex_trainer as v
v.OUTBOX = tempfile.mkdtemp()
class S:
    full = True
    def post(self, b):
        return {'error': 'storage: ERR DB capacity quota exceeded. Threshold: 250000000 bytes'} if self.full else {'ok': True}
s = S()
out = [v.db_full(s.post({})), v.keep_for_later('55001', {'id': 7, 'name': 'Q1'}, {'v': 2}), v.outbox_list()]
out.append(list(v.send_outbox(s)))
s.full = False
out.append(list(v.send_outbox(s)))
out.append(v.outbox_list())
print(json.dumps(out))
`;
let got = null;
try { got = JSON.parse(execFileSync('python3', ['-c', py], { encoding: 'utf8', timeout: 60000 }).trim().split('\n').pop()); } catch (e) { got = String(e).slice(0, 200); }
ok('app: kept on this computer when the database is full', Array.isArray(got) && got[0] === true && got[1] === true && got[2][0] === '55001_7.json', JSON.stringify(got));
ok('app: still kept while it stays full, sent once there is room', Array.isArray(got) && got[3][0] === 0 && got[3][1] === 1 && got[4][0] === 1 && got[5].length === 0, JSON.stringify(got));
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8');
ok('app: sent at the start of a run, and not tracked again meanwhile', /sent, kept = send_outbox\(site, say\)/.test(app) && /outbox_key\(ev, j\['id'\]\)\[:-5\] in waiting/.test(app));
ok('release is v218 or later', /const APP_BUILD = 'v(21[8-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
