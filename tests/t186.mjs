// t186 — v208 (app 2.64): "make scouting priority, make it watch the most recent
// matches first" and a cloud notebook ("is there pcs on the cloud").
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (detail ? '\n         ' + detail : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8'), app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8');
console.log('t186 — v208');
const { validJob } = await import('../api/tracker.js');
const job = { id: '1', name: 'Q1', vid: 'abcDEF12345', off: 10, red: ['1A'], blue: ['2B'], t: 1700000000000 };
ok('the server takes a scouting job', validJob({ ...job, pri: 1 }) === null && validJob(job) === null && validJob({ ...job, pri: 'x' }) === 'bad pri');
const { win } = await boot();
await settle(win);
ok('jobs carry their priority to the app', win.eval('vtJobClean')({ ...job, pri: 1 }).pri === 1);
ok('scouting jobs are marked first', /\.map\(m => \(\{ \.\.\.m, pri: 1 \}\)\)/.test(src));
ok('earlier events newest first', /sort\(\(a, b\) => String\(b\.start\)\.localeCompare\(String\(a\.start\)\) \|\| b\.n - a\.n\)/.test(src));
ok('the app does scouting first, newest first', /def job_order\(todo\):/.test(app) && /order = job_order\(todo\)/.test(app) && fs.existsSync('../desktop/dev/order.py'));
const nb = JSON.parse(fs.readFileSync('../cloud/VEX_Tracker_Cloud.ipynb', 'utf8'));
const code = nb.cells.filter(c => c.cell_type === 'code').map(c => c.source.join('')).join('\n');
ok('the cloud notebook: key from secrets only, YouTube checked first, stops when done', /get_secret\('VEX_ADMIN_KEY'\)/.test(code) && !/66449a/i.test(code) && /confirm' in msg and 'bot' in msg/.test(code) && /'--track', '--once'/.test(code));
ok('the app runs on Linux with a graphics card', /deno-x86_64-unknown-linux-gnu\.zip/.test(app) && /ort\.preload_dlls\(\)/.test(app));
ok('Settings links it', /href="\/cloud\/VEX_Tracker_Cloud\.ipynb" download/.test(src));
ok('app 2.64 or later', /VERSION = '2\.(6[4-9]|[7-9]\d)'/.test(app));
ok('release is v208 or later', /const APP_BUILD = 'v(20[8-9]|2[1-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
