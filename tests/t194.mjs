// t194 — v216: ?ui=dash, all the way. Asked: "you're keeping too much of the
// original design and just mostly changing colors, point of the different ui
// is so you can go all out copying it". The page is moved into a window with
// a rail, a top bar and search; labels are in sentence case; Scout gets the
// screenshot's two charts. The usual look must not change at all.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t194 — v216: the dash look, all out');

// ── The usual look: nothing of the dash in it ──
{
  const { win, errors } = await boot({ store: { vex_my_team: '66449A' } });
  const doc = win.document;
  ok('without ?ui the page has no frame', !doc.querySelector('.dsh') && !/ui-dash|dsh-on/.test(doc.documentElement.className));
  ok('and the header is where it was', doc.querySelector('header .logo-mark') && doc.querySelector('.tabs-nav').parentElement.classList.contains('container'));
  doc.getElementById('detailTeamInput').value = '66449A';
  await win.eval('runDetailedScout()');
  await settle(win, 400);
  const radar = doc.querySelector('#detailResults .radar-svg');
  let axes = [];
  try { axes = JSON.parse(radar.getAttribute('data-axes')); } catch (e) {}
  ok('the radar carries its numbers for a look that draws them its own way', axes.length === 6 && axes[0].label === 'Win Rate' && Math.round(axes[0].value) === 89, JSON.stringify(axes));
  ok('and no dash chart is drawn in the usual look', !doc.querySelector('.dsh-points') && /WIN RATE/.test(doc.querySelector('.ov-label').textContent));
  ok('no errors', errors.length === 0, errors.join('\n'));
}

// ── The dash look ──
const store = { vex_ui: 'dash', vex_my_team: '66449A' };
const { win, errors } = await boot({ store });
const doc = win.document;
const cls = doc.documentElement.className;
ok('the look is on, built and shown', /ui-dash/.test(cls) && /dsh-on/.test(cls) && /ui-ready/.test(cls), cls);
ok('the tabs are the rail of the window', !!doc.querySelector('.dsh > .dsh-rail > .tabs-nav'));
ok('the pages are inside the window, footer too', !!doc.querySelector('#dshView #tab-scout') && !!doc.querySelector('#dshView .site-foot'));
ok('your team and the status sit in the top bar', !!doc.querySelector('.dsh-top #myTeamLink') && !!doc.querySelector('.dsh-top #statusBadge'));
ok('back and forward too', !!doc.querySelector('.dsh-top #navBack'));
win.switchTab('tournament');
await settle(win, 100);
ok('the top bar names the page', doc.querySelector('.dsh-title').textContent === 'Tournament', doc.querySelector('.dsh-title').textContent);
win.switchTab('skills');
await settle(win, 100);
ok('and follows the tabs', doc.querySelector('.dsh-title').textContent === 'Skills rankings', doc.querySelector('.dsh-title').textContent);
ok('each page\'s own heading steps aside for it', [...doc.querySelectorAll('.tab-panel')].every(p => !p.querySelector(':scope > .section-label') || p.querySelector(':scope > .section-label.dsh-dup')));

// Search: a team number goes to Scout, anything else to Tournament.
const form = doc.querySelector('.dsh-search'), q = form.querySelector('input');
q.value = '66449a';
form.dispatchEvent(new win.Event('submit', { cancelable: true }));
await settle(win, 600);
ok('a team number in the search scouts it', doc.querySelector('.tab-btn.active').dataset.tab === 'scout' && doc.getElementById('detailTeamInput').value === '66449A');
ok('Scout gets the screenshot\'s area chart, with the team\'s matches', !!doc.querySelector('.detail-grid.dsh-grid .dsh-points .dsh-own') && /9 played · 8 won/.test(doc.querySelector('.dsh-points .dsh-panel-s').textContent), doc.querySelector('.dsh-points')?.textContent.slice(0, 120));
ok('and its hatched bars, from the radar\'s numbers', doc.querySelectorAll('.dsh-prof .dsh-track').length === 6 && /89%/.test(doc.querySelector('.dsh-prof').innerHTML));
ok('labels in sentence case, abbreviations kept', doc.querySelector('.ov-label').textContent.trim() === 'Win rate' && [...doc.querySelectorAll('.ov-label')].some(l => l.textContent.trim() === 'AWP %'), [...doc.querySelectorAll('.ov-label')].map(l => l.textContent.trim()).join(' | '));
ok('team numbers untouched', doc.querySelector('.detail-number').textContent.includes('66449A'));
ok('a win rate over half wears a green chip', doc.querySelector('.ov-sub').classList.contains('dsh-up'));
q.value = 'RE-V5RC-25-0191';
form.dispatchEvent(new win.Event('submit', { cancelable: true }));
await settle(win, 600);
ok('an event code in the search opens it in Tournament', doc.querySelector('.tab-btn.active').dataset.tab === 'tournament' && doc.getElementById('tournamentInput').value === 'RE-V5RC-25-0191');
ok('no errors in the dash look', errors.length === 0, errors.join('\n'));
ok('hover is only for a real pointer here too', !src.split('\n').filter(l => /ui-dash|dsh-on/.test(l) && /:hover/.test(l) && !l.includes('@media (hover: hover)')).length);
ok('release is v216 or later', /const APP_BUILD = 'v(21[6-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
