// t193 — v215: ?ui=dash, several events to the app at once, and Back that
// comes back to what you last saw.
import fs from 'fs';
import { boot, settle } from './harness.mjs';
let pass = 0, fail = 0;
const ok = (name, cond, d) => { if (cond) { pass++; console.log('  ok   ' + name); } else { fail++; console.log('  FAIL ' + name + (d ? '\n         ' + d : '')); } };
const src = fs.readFileSync('../src/index.html', 'utf8');
console.log('t193 — v215');
ok('?ui=NAME picks a look before paint, kept on the device; ?ui=off goes back', /var UIS = \{ dash: 1[^}]*\};/.test(src) && /localStorage\.setItem\('vex_ui', want\)/.test(src) && /localStorage\.removeItem\('vex_ui'\)/.test(src));
// v216 rebuilt the look (a window with a rail of icons; t194); what stays is
// that it has its own colours, puts the tabs at the side, and says how to leave.
// v217: its colour is now the theme's (t195), so only its surfaces are its own.
ok('the dash look: its colours, type and a sidebar on wide screens', /html\.ui-dash body \{\s*--dsh-hi:/.test(src) && /\.dsh-rail \.tabs-nav \{/.test(src) && /back to normal/.test(src));
const { win } = await boot();
await settle(win);
// Back: scout one team, then another; Back shows the first again.
win.document.getElementById('detailTeamInput').value = '66449A';
await win.eval('runDetailedScout()');
await settle(win, 300);
win.document.getElementById('detailTeamInput').value = '1234X';
await win.eval('runDetailedScout()');
await settle(win, 300);
const keys = win.eval('vsNav.stack.map(e => e.key)');
ok('each team scouted is a place to go back to', keys.filter(k => k.startsWith('scout:')).length === 2, JSON.stringify(keys));
await win.eval('vsNavGo(-1)');
await settle(win, 400);
ok('Back brings the first team back', win.document.getElementById('detailTeamInput').value === '66449A' && win.eval('vsNav.stack[vsNav.i].key').startsWith('scout:66449A'), win.document.getElementById('detailTeamInput').value);
ok('the Jumper, event finder and skills board are places too', /vsNavHere\(`rwteam:/.test(src) && /vsNavHere\(`escout:/.test(src) && /vsNavHere\(`skills:/.test(src));
// Several events at once.
win.eval(`lsSet(VT_PASS_KEY, 'correct horse battery')`);
win.eval(`window._rwCtx = { team: { id: 1, number: '66449A' }, events: [{ id: 101, name: 'A' }, { id: 102, name: 'B' }, { id: 103, name: 'C' }], eventId: null, matches: [], videoId: null, cal: {}, calDay: null }; rewatchRender();`);
const picks = win.document.querySelectorAll('.vtSendPick');
ok('with the admin key, each event has a tick', picks.length === 3);
picks[0].checked = true; picks[2].checked = true; win.eval('vtSendPickCount()');
ok('the button says how many', /Send 2 ticked events/.test(win.document.getElementById('vtSendManyBtn').textContent));
win.eval(`window.__posts = []; rewatchSelectEvent = async id => { window._rwCtx.eventId = id; window._rwCtx.matches = [{ id: 'm' + id }]; };
  vtQueueFrom = c => (c.eventId === '102' ? [] : [{ id: '1', name: 'Q1', vid: 'abcDEF12345', off: 10, red: ['1A'], blue: ['2B'] }]);
  vtApi = async (m, q, body) => { window.__posts.push(body && body.jobs && body.jobs.ev); return { ok: true, body: {} }; };`);
await win.eval('vtSendMany()');
ok('the ticked events are sent, one after another', JSON.stringify(win.eval('window.__posts')) === '["101","103"]', JSON.stringify(win.eval('window.__posts')));
ok('and it says what it did', /Sent 2 matches from 2 events/.test(win.document.getElementById('vtSendManySay')?.textContent || ''), win.document.getElementById('vtSendManySay')?.textContent);
ok('release is v215 or later', /const APP_BUILD = 'v(21[5-9]|2[2-9]\d)'/.test(src));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
