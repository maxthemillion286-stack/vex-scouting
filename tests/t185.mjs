// t185 — v207 (app 2.63): "anything you can optimize" after "why does it take so long to watch a match".
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t185 — v207');
ok('calm stretches: four looks a second, key moments still twelve', /^LOOKS_PER_SEC = 4 /m.test(app) && /^BURST_PER_SEC, BURST_HOLD = 12, 1\.5/m.test(app) && /int\(video\.fps \/ LOOKS_PER_SEC \+ 1e-9\)/.test(app));
ok('the vision model is asked only what fits in its time budget', /^VLM_BUDGET = 40$/m.test(app) && /def vlm_speed\(\):/.test(app) && /vlm_speed_note\(time\.time\(\) - _ts\)/.test(app) && /if settled and sp and sp > 15:\n\s+return \[\]/.test(app));
ok('the bar says how long a match takes and when it will be done', /def eta\(\):/.test(app) && /done about %s/.test(app));
ok('where the time goes is said as it goes, not only at the end', /so far the time went to: /.test(app));
ok('its check is there', fs.existsSync('../desktop/dev/budget.py'));
ok('app 2.63 or later', /VERSION = '2\.(6[3-9]|[7-9]\d)'/.test(app));
ok('release is v207 or later', /const APP_BUILD = 'v(20[7-9]|2[1-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
