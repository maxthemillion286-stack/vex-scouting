// Dev tool (v206): every tab in a real browser at desktop and phone widths,
// with the tests' fake RobotEvents and tracker; screenshots and console errors.
// Run from tests/: node ui_shots.mjs OUTDIR
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import { makeRouter } from './harness.mjs';
const out = process.argv[2] || '.';
const html = fs.readFileSync('../index.html', 'utf8');
const router = makeRouter({});
const b = await chromium.launch();
const tabs = ['home', 'scout', 'tournament', 'skills', 'simulator', 'rewatch', 'favs', 'info', 'settings'];
const errs = [];
for (const [label, vp] of [['desk', { width: 1366, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errs.push(`[${label}] console: ${m.text()}`); });
  p.on('pageerror', e => errs.push(`[${label}] pageerror: ${e.message}`));
  await p.route('**/*', async r => {
    const u = r.request().url();
    if (u === 'https://vexscout.test/' || u.startsWith('https://vexscout.test/?')) return r.fulfill({ contentType: 'text/html', body: html });
    const local = u.startsWith('https://vexscout.test/') && new URL(u).pathname.match(/\.(html|js|css|png|json|svg|webmanifest)$/) && fs.existsSync('..' + new URL(u).pathname) && !new URL(u).pathname.startsWith('/api/');
    if (local) return r.fulfill({ status: 200, body: fs.readFileSync('..' + new URL(u).pathname), contentType: { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', json: 'application/json', svg: 'image/svg+xml' }[new URL(u).pathname.split('.').pop()] || 'application/octet-stream' });
    if (u.startsWith('https://vexscout.test/')) {
      const res = await router(u);
      return r.fulfill({ status: res.status, contentType: 'application/json', body: typeof res.body === 'string' ? res.body : JSON.stringify(res.body) });
    }
    if (/fonts\.(googleapis|gstatic)/.test(u)) return r.abort();
    return r.fulfill({ status: 200, body: '' });
  });
  await p.addInitScript(() => { addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}'; document.head.appendChild(st); }); });
  await p.goto('https://vexscout.test/');
  await p.waitForTimeout(2500);
  for (const t of tabs) {
    await p.evaluate(t => { try { switchTab(t); } catch (e) { console.error('switchTab ' + t + ': ' + e.message); } }, t);
    await p.waitForTimeout(1200);
    const over = await p.evaluate(() => {
      const W = document.documentElement.clientWidth, bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.height && el.offsetParent !== null && r.right > W + 1 && getComputedStyle(el).position !== 'fixed') bad.push((el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : el.tagName) + ' ' + Math.round(r.right - W) + 'px');
      }
      return { scrollW: document.documentElement.scrollWidth, W, bad: bad.slice(0, 8) };
    });
    if (over.scrollW > over.W + 1) errs.push(`[${label}] ${t}: page scrolls sideways (${over.scrollW} > ${over.W}): ${over.bad.join(', ')}`);
    await p.screenshot({ path: `${out}/${label}-${t}.png`, fullPage: true });
  }
  // With data: my team, a scouted team, an event, the skills board.
  const steps = [
    ['team', async () => { await p.evaluate(() => { localStorage.setItem('vex_my_team', '66449A'); }); await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => switchTab(window.innerWidth < 700 ? 'favs' : 'home')); }],
    ['scouted', async () => { await p.evaluate(() => { switchTab('scout'); document.getElementById('detailTeamInput').value = '66449A'; }); await p.evaluate(() => runDetailedScout()); }],
    ['event', async () => { await p.evaluate(() => { switchTab('tournament'); document.getElementById('tournamentInput').value = 'RE-V5RC-25-0191'; findTournament(); }); }],
    ['skillsboard', async () => { await p.evaluate(() => { switchTab('skills'); loadSkillsRankings(); }); }],
  ];
  for (const [n, f] of steps) {
    try { await f(); } catch (e) { errs.push(`[${label}] step ${n}: ${e.message.split('\n')[0]}`); }
    await p.waitForTimeout(4000);
    const over = await p.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, W: document.documentElement.clientWidth }));
    if (over.scrollW > over.W + 1) errs.push(`[${label}] ${n}: page scrolls sideways (${over.scrollW} > ${over.W})`);
    await p.screenshot({ path: `${out}/${label}-${n}.png`, fullPage: true });
  }
  await ctx.close();
}
await b.close();
console.log(errs.join('\n') || 'no errors');
