// t197 — v219: ?ui=spec, the owner's design spec (a top bar, a bottom bar
// with More, one season, Scout's overview, compare, the event's seven tabs,
// My team, appearance). The usual look must not change.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t197 — v219: the spec look');
{
  const { win, errors } = await boot({ store: { vex_my_team: '66449A' } });
  ok('without ?ui nothing of it is drawn', !win.document.querySelector('.sp-top') && !/ui-spec|sp-on/.test(win.document.documentElement.className));
  ok('no errors in the usual look', errors.length === 0, errors.join('\n'));
}
const { win, errors } = await boot({ store: { vex_ui: 'spec', vex_my_team: '66449A', vex_theme: 'dark-lavender' } });
const d = win.document, root = d.documentElement;
ok('on, built and shown, in the chosen theme', /ui-spec/.test(root.className) && /sp-on/.test(root.className) && /ui-ready/.test(root.className) && root.dataset.mode === 'dark' && root.dataset.accent === 'lavender', root.className + ' ' + root.dataset.accent);
ok('a top bar of six pages, and a bottom bar of five', d.querySelectorAll('.sp-nav [data-sp-tab]').length === 6 && d.querySelectorAll('.sp-bottom button').length === 5);
win.switchTab('skills');
await settle(win, 50);
ok('the bars follow the page', d.querySelector('.sp-nav [data-sp-tab="skills"]').classList.contains('on') && d.querySelector('.sp-bottom [data-sp-tab="more"]').classList.contains('on'));
win.specSheet(true);
ok('More opens as a sheet of the other pages', d.getElementById('spSheet').classList.contains('open') && d.querySelectorAll('#spSheet .sp-sheet-row').length === 5);
win.specSheet(false);
const sel = d.getElementById('spSeasonSel'), src0 = d.getElementById('detailSeasonSelect');
ok('one season picker, with every season', sel && sel.options.length === src0.options.length && sel.options.length > 0);
ok('and the pages\' own season boxes step aside', ['detailSeasonSelect', 'tournamentSeasonSelect', 'skillsSeasonSelect'].every(id => d.getElementById(id).closest('.input-wrap').classList.contains('sp-hide')));
// Scout
win.switchTab('scout');
d.getElementById('detailTeamInput').value = '66449A';
await win.eval('runDetailedScout()');
await settle(win, 500);
const sc = d.querySelector('#detailResults .sp-scout');
// v223: "swap stat breakdown and matches".
ok('Scout: Overview, Stats breakdown, Matches', sc && [...sc.querySelectorAll('.sp-tabs button')].map(b => b.textContent.trim()).join('|') === 'Overview|Stats breakdown|Matches');
ok('the season\'s events on the Overview', !!sc.querySelector('.sp-pane[data-pane="ov"] .sp-ovblock'));
ok('no fastest-5 number anywhere in the look (reported very inaccurate)', !/Fastest 5 pins/.test(src.slice(src.indexOf('// ══ ?ui=spec begin'), src.indexOf('// ══ ?ui=spec end'))));
// v222 added AP a match: seven.
ok('seven headline numbers', sc && sc.querySelectorAll('.sp-stat').length === 7 && /89%/.test(sc.querySelector('.sp-stat-v').textContent));
ok('the team profile as six bars', sc && sc.querySelectorAll('.sp-bars .sp-bar').length === 6);
ok('pros and cons as sentences', sc && sc.querySelectorAll('.sp-pros li').length >= 4 && /Won \d+ of the last \d+ matches\./.test(sc.querySelector('.sp-pros').textContent));
ok('every played match in Matches', sc && sc.querySelectorAll('.sp-pane[data-pane="matches"] tbody tr').length === 9);
ok('the app\'s own page is the Stats breakdown', sc && !!sc.querySelector('.sp-pane[data-pane="stats"] .stat-group'));
ok('a team not tracked says so', /not tracked yet/i.test(sc.querySelector('.sp-track-note').textContent), sc.querySelector('.sp-track-note').textContent);
// Compare
d.getElementById('detailTeamInput').value = '66449A, 1234X';
await win.eval('runDetailedScout()');
await settle(win, 600);
const cmp = d.querySelector('#detailResults .sp-cmp');
ok('Compare: one table, my team first', cmp && cmp.querySelectorAll('thead th').length === 3 && /66449A/.test(cmp.querySelector('thead th.first').textContent));
// Tournament
win.switchTab('tournament');
d.getElementById('tournamentInput').value = 'RE-V5RC-25-0191';
await win.eval('findTournament()');
await settle(win, 600);
ok('Teams: a star on every card, search and Favorites', d.querySelectorAll('.tournament-team-tag .sp-star').length === 3 && !!d.querySelector('.sp-ttool #spTFav'));
await win.eval("tournamentGo('matches')");
await settle(win, 600);
ok('Matches: one table, red, score, blue', d.querySelectorAll('.sp-tm .sp-table tbody tr').length === 15 && !!d.querySelector('.sp-tm .sp-adot.red'));
d.getElementById('spTMine').click();
await settle(win, 50);
ok('My matches', d.querySelectorAll('.sp-tm .sp-table tbody tr').length > 0 && [...d.querySelectorAll('.sp-tm .sp-table tbody tr')].every(tr => /66449A/.test(tr.textContent)));
ok('a seventh tab, Predictions', /Predictions/.test(d.querySelector('.t-nav').textContent));
await win.eval('specTPredictions()');
await settle(win, 800);
ok('Predictions: a win chance for every match', d.querySelectorAll('.sp-tp .sp-table tbody tr').length === 15);
await win.eval("tournamentGo('picklist')");
await settle(win, 800);
const before = [...d.querySelectorAll('.sp-picks tbody tr')].map(tr => tr.dataset.n);
ok('Pick list: the other teams, in event rank order', before.join(',') === '1234X,12345B', before.join(','));
win.specPickStep('12345B', -1);
const after = [...d.querySelectorAll('.sp-picks tbody tr')].map(tr => tr.dataset.n);
ok('moved with the arrows, and kept', after.join(',') === '12345B,1234X' && /12345B","1234X/.test(win.localStorage.getItem(win.eval('specPickKey()'))));
// Settings
win.switchTab('settings');
await settle(win, 50);
ok('Appearance: dark and light, 17 colours', d.querySelectorAll('#spAppearance .sp-sw').length === 17 && d.querySelectorAll('#spAppearance .sp-mode button').length === 2);
d.querySelector('#spAppearance .sp-sw[aria-label="Orchid"]').click();
await settle(win, 50);
ok('a colour is a theme, and the look follows it', win.localStorage.getItem('vex_theme') === 'dark-orchid' && root.dataset.accent === 'orchid' && d.querySelector('#spAppearance .sp-sw.on').getAttribute('aria-label') === 'Orchid');
d.querySelector('#spAppearance .sp-mode button:last-child').click();
await settle(win, 50);
ok('and light', win.localStorage.getItem('vex_theme') === 'light-orchid' && root.dataset.mode === 'light' && d.body.className.split(' ').filter(c => /^theme-/.test(c)).length === 1, d.body.className);
// My team
win.switchTab('home');
await settle(win, 900);
ok('My team: the spec\'s page', !!d.querySelector('#homeResults .sp-home .sp-stats') && /Recent results/.test(d.querySelector('#homeResults .sp-home').textContent));
ok('labels in sentence case', !/[A-Z]{3,} [A-Z]{3,}/.test(d.querySelector('#tab-scout').textContent.replace(/RE-V5RC|V5RC|AWP/g, '')));
ok('no errors in the spec look', errors.length === 0, errors.join('\n'));
ok('hover only for a real pointer', !src.split('\n').filter(l => /ui-spec|sp-on/.test(l) && /:hover/.test(l) && !l.includes('@media (hover: hover)')).length);
ok('release is v219 or later', /const APP_BUILD = 'v(219|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
