// t191 — v213 (app 2.69): "seems to be stuck" (bar at 0, then nothing), and
// "not saved: the website refused it: bad score".
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? ' ' + d : '')); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t191 — v213');
const { validRec } = await import('../api/tracker.js');
const base = { v: 2, name: 'Q1', round: 2, num: 1, red: ['1A', '2B'], blue: ['3C', '4D'], rs: 1, bs: 1, vid: 'abcDEF12345', off: 1, rate: 2, w: 640, h: 360, model: 'det1', at: 1, f: [[0, 0]] };
ok('a score read before the match started is taken', validRec({ ...base, sc: [-25, 0, 0, 10, 4, 0] }) === null, String(validRec({ ...base, sc: [-25, 0, 0, 10, 4, 0] })));
ok('goal counts before the start too', validRec({ ...base, gs: [-20].concat(Array(52).fill(0)) }) === null);
ok('the time left can never stop the run', /return ' · about %s a match · done about %s'[\s\S]{0,300}except Exception:\n\s+return ''/.test(app) && /got = max\(done_all, float\(done\)\)/.test(app));
ok('the bar never shows fewer than the matches done', /done_all = max\(done_all, min\(left - 0\.01, part\), float\(done\)\)/.test(app));
ok('an error in the run says so instead of waiting silently', /The run stopped on an error/.test(app));
ok('a refused score (or any optional part) is left out, not the match', /'bad score': 'sc'/.test(app));
ok('app 2.69 or later', /VERSION = '2\.(69|[7-9]\d)'/.test(app));
ok('release is v213 or later', /const APP_BUILD = 'v(21[3-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
