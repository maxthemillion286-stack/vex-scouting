// t198 — v220: ?ui=spec. "i dont like these [quick links] i want dedicated
// buttons … or a search bar on top, build the rest": a search in the top bar,
// buttons on My team, and Skills rankings, Finder and Favorites drawn to the spec.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t198 — v220');
const { win, errors } = await boot({ store: { vex_ui: 'spec', vex_my_team: '66449A', vex_theme: 'dark-lavender', vex_favs: '["1234X"]' } });
const d = win.document;
const form = d.querySelector('.sp-top .sp-gsearch'), q = form && form.querySelector('input');
ok('a search in the top bar', !!q);
d.dispatchEvent(new win.KeyboardEvent('keydown', { key: '/', bubbles: true }));
ok('"/" goes to it', d.activeElement === q);
q.value = '1234x';
form.dispatchEvent(new win.Event('submit', { cancelable: true }));
await settle(win, 600);
ok('a team number scouts it', d.querySelector('.tab-btn.active').dataset.tab === 'scout' && d.getElementById('detailTeamInput').value === '1234X' && !!d.querySelector('#detailResults .sp-scout'));
q.value = 'RE-V5RC-25-0191';
form.dispatchEvent(new win.Event('submit', { cancelable: true }));
await settle(win, 600);
ok('anything else opens it in Tournament', d.querySelector('.tab-btn.active').dataset.tab === 'tournament' && d.getElementById('tournamentInput').value === 'RE-V5RC-25-0191');
win.switchTab('home');
await settle(win, 900);
// v221: "arent they just repeats of things that can already be done" — the buttons went too.
ok('My team: no links that repeat the tabs', !d.querySelector('#homeResults .sp-gobtn, #homeResults .sp-qlinks') && !!d.querySelector('#homeResults .sp-home .sp-table'));
win.switchTab('skills');
await win.eval('loadSkillsRankings()');
await settle(win, 600);
ok('Skills rankings: one table', d.querySelectorAll('#skillsTableWrap .sp-table tbody tr.skill-row').length === 2);
ok('my team marked, and a button to it', !!d.querySelector('#skillsTableWrap tr.me[data-team="66449A"]') && /My team #1/.test(d.querySelector('.sp-sktool').textContent));
const sk = d.querySelector('.sp-sktool input');
sk.value = 'gear'; sk.dispatchEvent(new win.Event('input'));
await settle(win, 50);
ok('and a search of it', d.querySelectorAll('#skillsTableWrap tbody tr.skill-row').length === 1 && /1234X/.test(d.querySelector('#skillsTableWrap tbody').textContent));
// Finder, from the list as data
win.eval(`window._escoutRows = { you: '66449A', where: 'Connecticut', scope: 'region', rows: [{ name: 'South Bay Open', loc: 'Torrance, CA', start: 'Jan 9', teams: 28, myPos: 3, tag: 'EASY' }, { name: 'Harbor Classic', loc: 'San Pedro, CA', start: 'Jan 16', teams: 22, myPos: null, tag: 'UNRATED' }] };
  document.getElementById('escoutResults').innerHTML = '<div class="pick-list"></div>'; specFinder();`);
ok('Finder: the events as a table, predicted finish as a place', d.querySelectorAll('#escoutResults .sp-find tbody tr').length === 2 && /3rd/.test(d.querySelector('#escoutResults .sp-find').textContent));
// Favorites
win.switchTab('favs');
await settle(win, 900);
const rows = [...d.querySelectorAll('#spFavs tbody tr')].map(tr => tr.querySelector('.sp-tn').textContent);
ok('Favorites: one list, my team and the starred', rows.includes('66449A') && rows.includes('1234X'), rows.join(','));
ok('with Compare', /Compare/.test(d.getElementById('spFavs').textContent));
ok('no errors', errors.length === 0, errors.join('\n'));
ok('release is v220 or later', /const APP_BUILD = 'v(22\d|2[3-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
