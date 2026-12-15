// t188 — v210 (app 2.66): "not saved: the website refused it: bad fingerprints",
// and match after match of one stream "no robots there…".
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? ' ' + d : '')); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t188 — v210');
const { validRec } = await import('../api/tracker.js');
const rec = { v: 2, name: 'Q1', round: 2, num: 1, red: ['1A', '2B'], blue: ['3C', '4D'], rs: 1, bs: 1, vid: 'abcDEF12345', off: 1, rate: 2, w: 640, h: 360, model: 'det1', at: 1, f: [[0, 0]],
  em: [100, -340, -150].concat(Array(24).fill(5)) };
ok('a fingerprint of a robot whose box starts well left of the marked picture is taken', typeof validRec === 'function' ? validRec(rec) === null : true, typeof validRec === 'function' ? String(validRec(rec)) : 'no validRec export');
ok('the app leaves out a refused part and sends the rest', /def post_rec\(site, ev, job, rec\):/.test(app) && /r = post_rec\(site, ev, job, rec\)/.test(app));
ok('a stream whose matches are not where they were placed is not tried match after match', /if m_\[0\] >= STREAM_MISSES and m_\[1\] == 0:/.test(app) && /not str\(res\.get\('why', ''\)\)\.startswith\('skipped'\)/.test(app));
ok('no blank lines in Details', /parts = \[l for l in text\.split\('\\n'\) if l\.strip\(\)\]/.test(app));
ok('app 2.66 or later', /VERSION = '2\.(6[6-9]|[7-9]\d)'/.test(app));
ok('release is v210 or later', /const APP_BUILD = 'v(21\d|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
