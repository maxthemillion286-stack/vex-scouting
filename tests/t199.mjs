// t199 — v222: AP shown; True Skill splits an alliance's score by what the
// tracker saw each robot score; the team profile shows real numbers; the
// score chart reads at a glance.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t199 — v222');
ok('AP a match is worked out from the rankings and kept', /const apPerMatch = totalRankedMatches > 0 \? rankingApTotal \/ totalRankedMatches : null;/.test(src) && /autonRate, apTotal, apPerMatch,/.test(src));
ok('and shown in the breakdown', /row\('AP', d\.apTotal/.test(src));
const { win, errors } = await boot({ store: { vex_ui: 'spec', vex_my_team: '66449A', vex_theme: 'dark-lavender' } });
// The split, by itself.
const pts = new win.Map([['9:1', new win.Map([['1A', 30], ['2B', 10]])]]);
const extra = win.sim_splitObs(pts, '9:1', ['11', '22'], ['1A', '2B'], 80, 1);
ok('an alliance\'s 80 points split 60 / 20 by what each robot scored', extra.length === 2 && extra[0].score === 60 && extra[1].score === 20 && extra[0].w === 0.5 && extra[0].split === 1);
ok('no split without both robots seen', win.sim_splitObs(pts, '9:1', ['11', '22'], ['1A', '3C'], 80, 1).length === 0 && win.sim_splitObs(pts, '9:2', ['11', '22'], ['1A', '2B'], 80, 1).length === 0);
// Two partners who always play together: the score alone cannot tell them
// apart; the split can.
const obs = [];
for (let k = 0; k < 6; k++) { obs.push({ teams: ['11', '22'], score: 80, w: 1 }); obs.push({ teams: ['33', '44'], score: 60, w: 1 }); }
const flat = win.sim_computeOPR(obs, 0.5).ratings;
const withSplit = win.sim_computeOPR(obs.concat(win.sim_splitObs(pts, '9:1', ['11', '22'], ['1A', '2B'], 80, 1)), 0.5).ratings;
ok('without it, two partners rate the same', Math.abs(flat.get('11') - flat.get('22')) < 0.5);
ok('with it, the one that scored more rates higher', withSplit.get('11') - withSplit.get('22') > 2, `${withSplit.get('11')} ${withSplit.get('22')}`);
ok('the event ratings use it, and keep the spread on alliance scores only', /splitsTodo\.push\(/.test(src) && /sim_residualStd\(observations\.filter\(o => !o\.split\), ratings\)/.test(src));
// The profile and the chart.
win.switchTab('scout');
win.document.getElementById('detailTeamInput').value = '66449A';
await win.eval('runDetailedScout()');
await settle(win, 500);
const vals = [...win.document.querySelectorAll('.sp-bars .sp-bar-v')].map(e => e.textContent.trim());
ok('the profile shows real numbers', vals[0] === '89%' && vals.includes('#1') && vals.some(v => /^±\d+ pts$/.test(v)) && vals.includes('9 matches'), vals.join(' | '));
// v224: "ap percentage".
ok('AP rate among the headline numbers, as a percentage', [...win.document.querySelectorAll('.sp-stat')].some(e => e.querySelector('.sp-stat-k').textContent === 'AP rate'));
ok('the logo is the site\'s hexagon again', /M12 2L2 7v10l10 5 10-5V7L12 2z/.test(src.slice(src.indexOf('const SP_LOGO'), src.indexOf('const SP_LOGO') + 400)));
ok('the chart: a line to read at a glance, and a switch to each match', /a match over the last 3/.test(win.document.querySelector('.sp-glance').textContent) && win.document.querySelectorAll('.sp-scores .sp-seg button').length === 2);
ok('no errors', errors.length === 0, errors.join('\n'));
ok('release is v222 or later', /const APP_BUILD = 'v(22[2-9]|2[3-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
