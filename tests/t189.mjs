// t189 — v211 (app 2.67): robots found on the processor on an RTX 5070 Ti.
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name); } };
const app = fs.readFileSync('../desktop/vex_trainer.py', 'utf8'), src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t189 — v211');
ok('each start checks the graphics-card runtime in a fresh Python and puts it back', /def ensure_gpu_runtime\(\):/.test(app) && /'DmlExecutionProvider' not in have/.test(app) && /pip\('onnxruntime-directml'\)/.test(app));
ok('it runs before anything loads onnxruntime, for the window and for tracking', /if not args or args\[0\] == '--track':\n\s+try:\n\s+on = ensure_gpu_runtime\(\)/.test(app));
ok('tracking says where robots are found', /say\('Finding robots on %s\.' % on\)/.test(app));
ok('the training tools may not install their own onnxruntime', /os\.environ\.setdefault\('YOLO_AUTOINSTALL', 'False'\)/.test(app));
ok('app 2.67 or later', /VERSION = '2\.(6[7-9]|[7-9]\d)'/.test(app));
ok('release is v211 or later', /const APP_BUILD = 'v(21[1-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
