// t187 — v209 (app 2.65): the Details log was blank: every progress update
// added an empty line, and 400 of them pushed out what it had said.
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t187 — v209');
ok('the end of the last line is not a blank line', (/if parts and parts\[-1\] == '':\n\s+parts\.pop\(\)/.test(app) || /parts = \[l for l in text\.split\('\\n'\) if l\.strip\(\)\]/.test(app)));
ok('"done about" names the day when it is not today', /time\.strftime\('%a', time\.localtime\(at\)\) \+ ' ' \+ when/.test(app));
ok('app 2.65 or later', /VERSION = '2\.(6[5-9]|[7-9]\d)'/.test(app));
ok('release is v209 or later', /const APP_BUILD = 'v(209|2[1-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
