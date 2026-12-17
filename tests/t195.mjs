// t195 — v217: the dash look follows the colour theme ("grey and black theme
// selected, it's still purple"), has no window lights, and centres its icons.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t195 — v217: dash follows the theme');
const css = src.slice(src.indexOf('/* ══ ?ui=dash'), src.includes('/* ══ ?ui=spec begin') ? src.indexOf('/* ══ ?ui=spec begin') : src.indexOf('/* Which look this is, and the way back. */'));
ok('the dash look sets no accent colour of its own', !/--accent:/.test(css) && !/#8f84e0|rgba\(143,132,224/i.test(css));
ok('its chart fills take the theme colour too', !/fill="#8f84e0"|stop-color="#8f84e0"/.test(src));
ok('no window lights', !/dsh-lights/.test(src));
ok('a Lavender / black theme, for the screenshot\'s colour', /body\.theme-dark-lavender \{\s*--accent: #8f84e0;/.test(src) && /id="opt-dark-lavender" onclick="applyTheme\('dark-lavender'\)"/.test(src) && /'theme-dark-lavender'/.test(src));
const { win, errors } = await boot({ store: { vex_ui: 'dash', vex_theme: 'dark-grey' } });
const doc = win.document;
ok('grey theme in the dash look is grey', doc.body.classList.contains('theme-dark-grey') && !/theme-dark-lavender/.test(doc.body.className));
win.applyTheme('dark-lavender');
ok('lavender is a theme like the others', doc.body.classList.contains('theme-dark-lavender') && doc.getElementById('opt-dark-lavender').classList.contains('active'));
win.applyTheme('dark-blue');
ok('and goes when another is picked', !doc.body.classList.contains('theme-dark-lavender'));
const b = doc.querySelector('.dsh-rail .tab-btn');
ok('a rail button holds its icon alone; its words are in a hidden span', b.querySelector('.dsh-tab-label') && [...b.childNodes].every(n => n.nodeType !== 3 || !n.nodeValue.trim()));
ok('the top bar still names the page', doc.querySelector('.dsh-title').textContent.length > 0);
ok('no errors', errors.length === 0, errors.join('\n'));
ok('release is v217 or later', /const APP_BUILD = 'v(21[7-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
