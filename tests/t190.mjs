// t190 — v212 (app 2.68): "vision model 52%" with "0 robot looks", and
// "HTTP Error 403: Forbidden" downloading.
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t190 — v212');
ok('a vision model giving nothing usable is not asked again this run', /def vlm_useless\(\):/.test(app) && /or vlm_useless\(\):/.test(app) && /vlm_use_reset\(\)\s+# a new run/.test(app));
ok('its answers are waited on 90 s, not 180', !/timeout=180/.test(app.slice(app.indexOf('def think_ask'), app.indexOf('def think_ask') + 1500)));
ok('the downloader is brought up to date once a day, and after a refusal', /def freshen_downloader\(force=False\):/.test(app) && /freshen_downloader\(\)/.test(app) && /if '403' in str\(e\):/.test(app));
ok('app 2.68 or later', /VERSION = '2\.(6[8-9]|[7-9]\d)'/.test(app));
ok('release is v212 or later', /const APP_BUILD = 'v(21[2-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
