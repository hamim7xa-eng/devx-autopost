/* DevX AutoPost v1.5.1 — original frontend by Dev X Sabbir */
'use strict';
const app = document.getElementById('app');
let ME = null, PLANS = null, PLATFORMS = [], CFG = {};
const brandName = () => CFG.brandName || 'Dev X Sabbir';
function applyTheme(t) {
  const theme = t === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('dxs_theme', theme); } catch (e) {}
  document.querySelectorAll('.theme-btn').forEach(b => b.textContent = theme === 'dark' ? '☀️' : '🌙'); document.querySelectorAll('.theme-mode-btn').forEach(b => { b.innerHTML = theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'; b.setAttribute('aria-pressed', theme === 'dark'); }); if (ME && ME.prefs) ME.prefs.theme = theme;
}
applyTheme((ME && ME.prefs && ME.prefs.theme) || (() => { try { return localStorage.getItem('dxs_theme'); } catch (e) { return 'light'; } })());
window.toggleTheme = async () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  if (ME) { try { const j = await api('/api/settings', { theme: next }); ME = j.user; } catch (e) {} }
};
const dispVer = () => CFG.displayVersion || CFG.version || '1.5.1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const apiCache = new Map(), apiInflight = new Map();
async function api(path, body) {
  if (!body) {
    const hit = apiCache.get(path);
    if (hit && Date.now() - hit.at < 15000) return hit.data;
    if (apiInflight.has(path)) return apiInflight.get(path);
    const pr = apiRaw(path).then(data => { apiCache.set(path, { at: Date.now(), data }); apiInflight.delete(path); return data; }, e => { apiInflight.delete(path); throw e; });
    apiInflight.set(path, pr); return pr;
  }
  apiCache.clear();
  return apiRaw(path, body);
}
async function apiRaw(path, body) {
  // v1.5.8: hard timeout so a stuck request can never hang navigation;
  // safe GETs retry once.
  const attempt = async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(path, { signal: ctl.signal,
        ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
      return j;
    } finally { clearTimeout(timer); }
  };
  try { return await attempt(); }
  catch (e) {
    if (!body && (e.name === 'AbortError' || e instanceof TypeError)) return attempt();
    if (e.name === 'AbortError') throw new Error('Request timed out — please try again.');
    throw e;
  }
}
const PLATFORM_META = {
  facebook:['Facebook Page','f','#1877f2'], instagram:['Instagram','◎','#e1306c'], x:['X (Twitter)','𝕏','#111827'],
  threads:['Threads','@','#374151'], pinterest:['Pinterest','P','#e60023'], telegram:['Telegram','✈','#229ed9'],
  tiktok:['TikTok','♪','#111827'], youtube:['YouTube','▶','#ff0000'], dailymotion:['Dailymotion','d','#0a0a0a'],
  bluesky:['Bluesky','🦋','#0285ff']
};
const pfMeta = p => PLATFORM_META[p] || [p, (p||'?')[0].toUpperCase(), '#059669'];
function pfCard(p, count, i) {
  const m = pfMeta(p);
  return `<div class="pf-card" style="animation-delay:${(i||0)*0.05}s">
    <span class="pf-logo" style="background:${m[2]};animation-delay:${(i||0)*0.3}s">${m[1]}</span>
    <b>${esc(m[0])}</b>
    <span class="pill ${count ? 'ok' : 'warn'}">${count ? count + ' connected' : 'Not connected'}</span>
    ${['facebook','instagram','pinterest','youtube','tiktok'].includes(p)
      ? `<a href="/api/auth/${p}"><button type="button" class="connect-btn">Connect 1-click</button></a>
         <button type="button" class="connect-btn" style="opacity:.75" onclick="connectPlatform('${p}')">Use token instead</button>`
      : `<button type="button" class="connect-btn" onclick="connectPlatform('${p}')">${count ? 'Connect another' : 'Connect'}</button>`}
  </div>`;
}
window.connectPlatform = p => {
  const go = () => {
    const sel = document.getElementById('plat');
    if (sel) { sel.value = p; sel.dispatchEvent(new Event('change'));
      document.getElementById('connect-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
      const label = document.querySelector('#f input[name=label]'); if (label) label.focus({ preventScroll: true }); }
  };
  if (document.getElementById('plat')) go();
  else { sessionStorage.setItem('dxs_connect', p); location.hash = '#/accounts'; }
};
const NAV = [
  ['dashboard','🏠 Dashboard'],['compose','✏️ New Post'],['autopost','🤖 Auto Post'],
  ['traffic','🎬 Traffic Gainer'],['tools','🧰 All Tools'],['trending','📈 Trending'],['editor','🎞️ Video Editor'],['sources','📰 Blogs & Websites'],['accounts','🔗 Accounts'],
  ['gemini','✨ Gemini Keys'],['posts','📋 Posts Log'],['notifications','🔔 Notifications'],
  ['plans','💎 Plans'],['settings','⚙️ Settings']
];
function railHtml() {
  const yt = CFG.youtube || {};
  const name = yt.channelName || 'The StoryVerse';
  const url = yt.channelUrl || 'https://www.youtube.com/@TheStoryVerseShort';
  const videos = yt.videos || [];
  return `<aside class="rail"><div class="card">
    <p class="ad-label">ADVERTISEMENT</p>
    <div class="yt-head"><span class="yt-logo">▶</span>
      <div><b>${esc(name)}</b><span class="muted">YouTube channel</span></div></div>
    <a class="sub-btn" href="${esc(url)}" target="_blank" rel="noopener">Subscribe on YouTube</a>
    ${videos.length ? videos.map(v => `<a class="yt-video" href="${esc(v.url)}" target="_blank" rel="noopener">
      <span class="yt-thumb">${v.thumb ? `<img src="${esc(v.thumb)}" alt="" loading="lazy">` : ''}<i>▶</i></span>
      <span>${esc(v.title)}${v.meta ? `<small class="yt-meta">${esc(v.meta)}</small>` : ''}</span></a>`).join('')
      + `<a class="yt-seeall" href="${esc(url)}/videos" target="_blank" rel="noopener">See all videos →</a>`
      : '<p class="muted">Channel videos will appear here — admin adds them in Admin Panel → Branding.</p>'}
  </div>
  ${CFG.channelUrl ? `<div class="card"><h3>📣 ${esc(CFG.channelName || 'Official Channel')}</h3>
    <p class="muted">Updates, offers and support from ${esc(brandName())}.</p>
    <a href="${esc(CFG.channelUrl)}" target="_blank" rel="noopener"><button style="width:100%;margin-top:8px">Join channel</button></a></div>` : ''}
  </aside>`;
}
let sidePushed = false;
function openSide() {
  const side = document.getElementById('side'), ov = document.getElementById('side-overlay');
  if (!side) return;
  side.classList.add('open'); if (ov) ov.classList.add('on');
  if (!sidePushed) { history.pushState({ dxSide: 1 }, ''); sidePushed = true; }
}
function closeSide(fromBack) {
  const side = document.getElementById('side'), ov = document.getElementById('side-overlay');
  if (side) side.classList.remove('open'); if (ov) ov.classList.remove('on');
  if (sidePushed && !fromBack) { sidePushed = false; history.back(); } else sidePushed = false;
}
window.toggleSide = () => {
  const side = document.getElementById('side');
  if (side && side.classList.contains('open')) closeSide(false); else openSide();
};
window.closeSide = closeSide;
addEventListener('popstate', () => {
  const side = document.getElementById('side');
  if (side && side.classList.contains('open')) closeSide(true);
});
function shell(page, title, inner) {
  // v1.5.8: a slow page finishing late must not overwrite the page the
  // user already navigated to (Settings -> Dashboard stuck bug).
  const cur = (location.hash || '#/dashboard').replace('#/', '').split('?')[0].split('/')[0];
  const alias = { '': 'dashboard', admin: 'dashboard', tool: 'tools' };
  if ((alias[cur] || cur) !== page && ME) return;
  app.innerHTML = `<div class="shell">
    <div class="side-overlay" id="side-overlay" onclick="closeSide(false)"></div>
    <aside class="side" id="side">
      <div class="logo">${CFG.logoUrl ? `<img src="${esc(CFG.logoUrl)}" alt="" style="width:34px;height:34px;border-radius:50%;vertical-align:-9px;margin-right:6px">` : ''}DevX <span>AutoPost</span></div>
      <div class="muted" style="padding:0 8px">by ${esc(brandName())} · v${esc(dispVer())}</div>
      ${CFG.channelUrl ? `<div style="padding:6px 8px"><a href="${esc(CFG.channelUrl)}" target="_blank" rel="noopener">📣 ${esc(CFG.channelName || 'Official Channel')}</a></div>` : ''}
      <nav>${NAV.map(([k,l]) => `<a href="#/${k}" class="${page===k?'on':''}">${l}</a>`).join('')}
      <a href="/">🌐 Main Site</a></nav>
    </aside>
    <div class="content">
      <div class="appbar">
        <button class="appbar-menu menu-btn" onclick="toggleSide()" aria-label="Menu"><span class="burger-lines"><i></i><i></i><i></i></span></button>
        <a class="appbar-brand" href="#/dashboard"><span class="appbar-logo">${CFG.logoUrl ? `<img src="${esc(CFG.logoUrl)}" alt="">` : '<i>DX</i>'}</span><span class="brand-txt">DevX AutoPost</span></a>
        ${page === 'plans' ? '' : `<a class="upsell upsell-inbar" href="#/plans"><span class="upsell-ava">🐯</span><span class="upsell-txt"><b>More accounts, no ads</b><span>Basic gives 10 accounts on each platform</span></span><span class="see-plans">See plans →</span></a>`}
        <a class="icon-btn" href="#/notifications" title="Notifications">🔔</a>
        <button type="button" class="icon-btn theme-btn" title="Dark / light mode" onclick="toggleTheme()">${document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙'}</button>
        <a class="icon-btn" href="#/settings" title="Settings">⚙️</a>
        <a class="appbar-profile" href="#/settings">
          <span class="appbar-ava">${esc((ME.name || '?')[0].toUpperCase())}</span>
          <span class="appbar-ptxt"><b>${esc(ME.name)}</b><span>${esc(ME.email)}</span></span>
        </a>
      </div>
      <main class="main-col">
      <div class="topbar"><h1>${esc(title)}</h1></div>
      <div id="msg"></div>${updateBanner()}${inner}
      <p class="muted" style="margin-top:24px">DevX AutoPost v${esc(dispVer())} · ${esc(brandName())}
      ${CFG.supportUrl ? ` · <a href="${esc(CFG.supportUrl)}" target="_blank" rel="noopener">Support</a>` : ''}
      ${CFG.buyUrl ? ` · <a href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">Buy / Upgrade</a>` : ''}</p>
      </main>
    </div>${railHtml()}</div>`;
  const sideEl = document.getElementById('side');
  if (sideEl) sideEl.addEventListener('click', e => { if (e.target === sideEl || e.target.tagName === 'NAV') closeSide(false); });
  document.querySelectorAll('#side nav a').forEach(a => a.addEventListener('click', () => {
    const side = document.getElementById('side'), ov = document.getElementById('side-overlay');
    if (side) side.classList.remove('open'); if (ov) ov.classList.remove('on'); sidePushed = false;
  }));
  initPush();
  initCursorGlow();
}
let cursorGlowDone = false;
function initCursorGlow() {
  if (cursorGlowDone) return; cursorGlowDone = true;
  if (!matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const glow = document.createElement('div'); glow.id = 'cursor-glow'; document.body.appendChild(glow);
  let x = -400, y = -400, tx = x, ty = y, raf = 0;
  const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16;
    glow.style.transform = `translate(${x - 170}px,${y - 170}px)`;
    raf = (Math.abs(tx - x) > .5 || Math.abs(ty - y) > .5) ? requestAnimationFrame(loop) : 0; };
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.style.opacity = '1';
    if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  document.addEventListener('mouseleave', () => glow.style.opacity = '0');
}
/* Web Push: register service worker + subscribe automatically after login
   (no separate button; permission is asked on first tap/click). */
let pushInitDone = false;
function b64uToBytes(s) {
  const pad = '='.repeat((4 - s.length % 4) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
async function subscribePush() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    const reg = await navigator.serviceWorker.register('/sw.js');
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') return;
    const { publicKey } = await api('/api/push/vapid-public-key');
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(publicKey) });
    await api('/api/push/subscribe', { subscription: sub.toJSON() });
  } catch (e) { /* push is best-effort; in-app notifications always work */ }
}
function initPush() {
  if (pushInitDone || !ME) return; pushInitDone = true;
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  if ('Notification' in window && Notification.permission === 'granted') { subscribePush(); return; }
  const once = () => { removeEventListener('pointerdown', once); subscribePush(); };
  addEventListener('pointerdown', once);
}
function msg(text, ok) { const m = document.getElementById('msg'); if (m) m.innerHTML = `<div class="${ok?'okmsg':'err'}">${esc(text)}</div>`; }
function form(id, fn) { const f = document.getElementById(id); if (f) f.onsubmit = async e => { e.preventDefault(); try { await fn(Object.fromEntries(new FormData(f))); } catch (err) { msg(err.message); } }; }

function updateBanner() {
  const u = CFG.update || {};
  if (!ME || !u.latestVersion || u.latestVersion === CFG.version) return '';
  if (sessionStorage.getItem('dxs_update_later') === u.latestVersion) return '';
  return `<div class="announce" id="upd-banner">🆕 New update available: <b>v${esc(u.latestVersion)}</b>${u.message ? ' — ' + esc(u.message) : ''}
    <span style="float:right">${u.downloadUrl ? `<a href="${esc(u.downloadUrl)}" target="_blank" rel="noopener"><button class="small">Update Now</button></a>` : '<button class="small">Update Now</button>'}
    <button class="small ghost" onclick="sessionStorage.setItem('dxs_update_later','${esc(u.latestVersion)}');document.getElementById('upd-banner').remove()">Later</button></span></div>`;
}
/* ---------- auth ---------- */
function authPage(mode) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const notice = q.get('google') === 'not-configured'
    ? 'Google sign-in is temporarily unavailable — please use email login.'
    : (q.get('error') || (q.get('reset') === 'done' ? 'Password changed. Log in with your new password.' : ''));
  app.innerHTML = `<div class="auth-wrap"><div class="auth-box">
    <div class="logo">DevX <span>AutoPost</span></div>
    <p class="tagline">Blog → Reel → Facebook traffic, auto posting for 10 platforms. By <b>${esc(brandName())}</b>.</p>
    ${CFG.maintenance ? `<div class="err">🛠️ ${esc(CFG.maintenanceMessage || 'Site is under maintenance.')}</div>` : ''}
    ${CFG.announcement ? `<div class="announce">${esc(CFG.announcement)}</div>` : ''}
    <div class="card"><div id="msg">${notice ? `<div class="${q.get('reset') === 'done' ? 'okmsg' : 'err'}">${esc(notice)}</div>` : ''}</div>
    <button type="button" class="google-btn" id="googleBtn"><span class="g-mark">G</span> Continue with Google</button>
    <div class="or-row"><span>or</span></div>
    <form id="auth">
      ${mode==='signup' ? '<label>Your name</label><input name="name" required>' : ''}
      <label>Email</label><input name="email" type="email" required>
      <label>Password</label><input name="password" type="password" required minlength="6">
      <button style="width:100%">${mode==='signup' ? 'Create free account' : 'Log in'}</button>
    </form>
    ${mode==='login' ? '<p style="text-align:right;margin-top:10px"><a href="#/forgot">Forgot password?</a></p>' : ''}
    <p class="muted" style="margin-top:14px">${mode==='signup'
      ? 'Already have an account? <a href="#/login">Log in</a>'
      : (CFG.registration === false ? 'Registration is currently OFF.' : 'New here? <a href="#/signup">Create free account</a>')}</p>
    ${CFG.channelUrl ? `<p class="muted"><a href="${esc(CFG.channelUrl)}" target="_blank" rel="noopener">📣 ${esc(CFG.channelName || 'Official Channel')}</a></p>` : ''}
    </div></div></div>`;
  form('auth', async d => {
    const j = await api('/api/auth/' + mode, d);
    ME = j.user;
    const next = sessionStorage.getItem('dxs_next');
    sessionStorage.removeItem('dxs_next');
    location.hash = next || '#/dashboard'; route();
  });
  document.getElementById('googleBtn').onclick = () => {
    if (!CFG.googleConfigured) { msg('Google sign-in is temporarily unavailable — please use email login.'); return; }
    sessionStorage.setItem('dxs_next', sessionStorage.getItem('dxs_next') || '#/dashboard');
    location.href = '/api/auth/google';
  };
}
function forgotPage() {
  app.innerHTML = `<div class="auth-wrap"><div class="auth-box">
    <div class="logo">DevX <span>AutoPost</span></div>
    <p class="tagline">Forgot your password? Enter your account email and we will create a reset link (valid 1 hour).</p>
    <div class="card"><div id="msg"></div>
    <form id="forgot"><label>Email</label><input name="email" type="email" required>
      <button style="width:100%">Send reset link</button></form>
    <p class="muted" style="margin-top:14px">Remembered it? <a href="#/login">Log in</a></p>
    </div></div></div>`;
  form('forgot', async d => { const j = await api('/api/auth/forgot', d); msg(j.message, true); });
}
function resetPage() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const token = q.get('token') || '';
  app.innerHTML = `<div class="auth-wrap"><div class="auth-box">
    <div class="logo">DevX <span>AutoPost</span></div>
    <p class="tagline">Set a new password for your account.</p>
    <div class="card"><div id="msg">${token ? '' : '<div class="err">Reset link is missing its token. Request a new link.</div>'}</div>
    <form id="reset"><label>New password</label><input name="newPassword" type="password" required minlength="6">
      <label>Confirm new password</label><input name="confirm" type="password" required minlength="6">
      <button style="width:100%">Set new password</button></form>
    <p class="muted" style="margin-top:14px"><a href="#/login">Back to log in</a> · <a href="#/forgot">Request a new reset link</a></p>
    </div></div></div>`;
  form('reset', async d => {
    if (d.newPassword !== d.confirm) throw new Error('Passwords do not match');
    await api('/api/auth/reset', { token, newPassword: d.newPassword });
    location.hash = '#/login?reset=done'; route();
  });
}

/* ---------- pages ---------- */
async function pageDashboard() {
  const d = await api('/api/dashboard');
  const plan = d.plan;
  const check = [
    ['Connect a social account', d.stats.accounts > 0, '#/accounts'],
    ['Add a Gemini API key', d.geminiKeys > 0, '#/gemini'],
    ['Connect a blog / website', d.blogsUsed > 0, '#/sources'],
    ['Create your first automation', d.automations > 0, '#/traffic']
  ];
  shell('dashboard', 'Hi ' + ME.name, `
    ${CFG.announcement ? `<div class="announce">${esc(CFG.announcement)}</div>` : ''}
    <div class="grid" style="margin-bottom:16px">
      <div class="stat"><b>${d.stats.accounts}</b><span class="muted">Accounts added</span></div>
      <div class="stat"><b>${d.stats.waiting}</b><span class="muted">Waiting / ready</span></div>
      <div class="stat"><b>${d.stats.sent30}</b><span class="muted">Sent (30 days)</span></div>
      <div class="stat"><b>${d.stats.failed}</b><span class="muted">Failed</span></div>
    </div>
    <div class="card"><h2>Today's limits — ${esc(plan.name)} plan</h2>
      <p class="muted">${plan.accountsPerPlatform} accounts per platform · ${plan.blogs} blogs (${d.blogsUsed} used) · ${plan.automationsPerTool} automations per tool · ${plan.videosPerDay} videos/day · ${plan.ads ? 'ads shown' : 'no ads'}</p></div>
    <div class="card"><h2>Get started</h2><ul class="check">
      ${check.map(([t, done, href]) => `<li><a href="${href}">${t}</a> <span class="pill ${done?'ok':'warn'}">${done?'Done':'Not done yet'}</span></li>`).join('')}
    </ul></div>
    <div class="card"><h2>Connect social accounts</h2><div class="pf-grid">
      ${PLATFORMS.map((p, i) => pfCard(p, d.accountsByPlatform[p] || 0, i)).join('')}
    </div></div>
    ${plan.ads ? '<div class="card muted">Ad slot (Free plan) — upgrade to Basic/Pro to remove ads.</div>' : ''}`);
}

async function accountOptions() {
  const { accounts } = await api('/api/accounts');
  return accounts;
}
function accountSelect(accounts, name) {
  if (!accounts.length) return `<p class="muted">No account connected yet — <a href="#/accounts">connect one first</a>.</p><input type="hidden" name="${name}" value="">`;
  return `<select name="${name}">${accounts.map(a => `<option value="${a.id}">${esc(a.platform)} — ${esc(a.label)}</option>`).join('')}</select>`;
}

async function pageCompose() {
  const accounts = await accountOptions();
  shell('compose', 'New Post', `<div class="card"><form id="f">
    <label>Post to</label>${accountSelect(accounts, 'accountId')}
    <label>Post text</label><textarea name="text" rows="5" required placeholder="Write your post..."></textarea>
    <label>Link (optional)</label><input name="link" placeholder="https://...">
    <label>First comment (Facebook, optional)</label><input name="firstComment" placeholder="Read more: https://...">
    <button>Post now</button></form>
    <p class="muted" style="margin-top:10px">Facebook Page and Telegram post directly via official APIs. Other platforms get a ready post with one-click share.</p></div>`);
  form('f', async d => { const j = await api('/api/posts', d); msg('Status: ' + j.post.status + ' — ' + (j.post.note || ''), j.post.status === 'sent'); });
}

async function automationList(type) {
  const { automations } = await api('/api/automations');
  const mine = automations.filter(a => !type || a.type === type);
  if (!mine.length) return '<p class="muted">No automations yet.</p>';
  return `<table><tr><th>Name</th><th>Type</th><th>Schedule</th><th>Status</th><th></th></tr>
    ${mine.map(a => `<tr><td><b>${esc(a.name)}</b><br><span class="muted">last run: ${a.lastRunAt ? new Date(a.lastRunAt).toLocaleString() : 'never'}</span></td>
      <td>${esc(a.type)}</td><td>${a.config.perDay || 3}/day, ${a.config.startHour ?? 9}:00–${a.config.endHour ?? 21}:00 random</td>
      <td><span class="pill ${a.active?'ok':'warn'}">${a.active?'Active':'Paused'}</span></td>
      <td><button class="small ghost" onclick="autoAct('${a.id}','run-now')">Run now</button>
      <button class="small ghost" onclick="autoAct('${a.id}','toggle')">${a.active?'Pause':'Resume'}</button>
      <button class="small danger" onclick="autoAct('${a.id}','delete')">Delete</button></td></tr>`).join('')}</table>`;
}
window.autoAct = async (id, act) => {
  try { const j = await api(`/api/automations/${id}/${act}`, {}); if (j.post) alert('Run result: ' + j.post.status + '\n' + (j.post.note || '')); route(); }
  catch (e) { alert(e.message); }
};
function scheduleFields(start, end, perDay) {
  return `<div class="row"><div><label>Posts per day</label><input name="perDay" type="number" min="1" max="24" value="${perDay}"></div>
    <div><label>Window start hour</label><input name="startHour" type="number" min="0" max="23" value="${start}"></div>
    <div><label>Window end hour</label><input name="endHour" type="number" min="1" max="24" value="${end}"></div></div>
    <p class="muted">Runs at random times inside the window, in your timezone (${esc(ME.timezone)}).</p>`;
}

async function pageAutoPost() {
  const accounts = await accountOptions();
  const { sources } = await api('/api/sources');
  shell('autopost', 'Auto Post', `
    <div class="card"><h2>🤖 AI writes for me</h2><form id="fai">
      <label>Automation name</label><input name="name" required placeholder="Daily AI posts">
      <label>Topics (one per line)</label><textarea name="topics" rows="3" required placeholder="Motivational quotes&#10;Tech tips"></textarea>
      <div class="row"><div><label>Language</label><input name="language" value="English"></div>
      <div><label>Tone</label><select name="tone"><option>Friendly</option><option>Professional</option><option>Funny</option><option>Motivational</option><option>Educational</option><option>News reporter</option><option>Storyteller</option></select></div></div>
      <label><input type="checkbox" name="hashtags" checked style="width:auto"> Add hashtags</label><br>
      <label><input type="checkbox" name="firstComment" style="width:auto"> Add first comment (Facebook)</label>
      <label>Comment text</label><input name="commentText" value="Read more: {link}">
      <label>Post to</label>${accountSelect(accounts, 'accountId')}
      ${scheduleFields(8, 22, 3)}
      <button>Create AI automation</button></form></div>
    <div class="card"><h2>📰 Share from my website / blog</h2><form id="frss">
      <label>Automation name</label><input name="name" required placeholder="Blog share">
      <label>Source</label><select name="sourceId">${sources.map(s => `<option value="${s.id}">${esc(s.kind)} — ${esc(s.name)}</option>`).join('') || '<option value="">No source — add one in Blogs & Websites</option>'}</select>
      <label><input type="checkbox" name="aiCaption" style="width:auto"> Let AI write the caption</label>
      <div class="row"><div><label>Caption language</label><input name="language" value="English"></div>
      <div><label>Tone</label><select name="tone"><option>Friendly</option><option>Professional</option><option>Funny</option><option>Storyteller</option></select></div></div>
      <label><input type="checkbox" name="firstComment" checked style="width:auto"> First comment with article link (Facebook)</label>
      <label>Post to</label>${accountSelect(accounts, 'accountId')}
      ${scheduleFields(9, 21, 3)}
      <button>Create website automation</button></form></div>
    <div class="card"><h2>Your automations</h2>${await automationList()}</div>`);
  form('fai', async d => { await api('/api/automations', { type: 'autopost-ai', name: d.name, accountId: d.accountId, config: { topics: d.topics, language: d.language, tone: d.tone, hashtags: !!d.hashtags, firstComment: !!d.firstComment, commentText: d.commentText, perDay: +d.perDay, startHour: +d.startHour, endHour: +d.endHour } }); route(); });
  form('frss', async d => { await api('/api/automations', { type: 'autopost-rss', name: d.name, sourceId: d.sourceId, accountId: d.accountId, config: { aiCaption: !!d.aiCaption, language: d.language, tone: d.tone, firstComment: !!d.firstComment, perDay: +d.perDay, startHour: +d.startHour, endHour: +d.endHour } }); route(); });
}

async function pageTraffic() {
  const accounts = await accountOptions();
  const { sources } = await api('/api/sources');
  shell('traffic', 'Traffic Gainer', `
    <p class="muted" style="margin-bottom:14px">Turn every blog article into a reel that sends viewers back to your blog: next unused article → AI script/caption → post to Facebook Page → first comment with the article link → article marked used.</p>
    <div class="card"><h2>Next article</h2>
      <label>Blog</label><select id="src">${sources.map(s => `<option value="${s.id}">${esc(s.kind)} — ${esc(s.name)}</option>`).join('') || '<option value="">No blog connected</option>'}</select>
      <div id="next" class="muted">Pick a blog to load the next article.</div>
      <div class="row" style="margin-top:10px"><button class="ghost narrow" id="load">↻ Refresh</button>
      <button class="ghost narrow" id="skip">Skip article</button></div></div>
    <div class="card"><h2>Make one reel now</h2><form id="fmake">
      <label>Blog</label><select name="sourceId">${sources.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      <label>Facebook Page / account</label>${accountSelect(accounts, 'accountId')}
      <div class="row"><div><label>Language</label><select name="language"><option>Bangla</option><option>English</option><option>Hindi</option><option>Urdu</option><option>Arabic</option><option>Spanish</option></select></div>
      <div><label>Reel length</label><select name="seconds"><option>15</option><option selected>20</option><option>30</option></select></div>
      <div><label>Reel kind</label><select name="reelKind"><option>Auto</option><option>Unfinished story</option><option>Countdown</option><option>Guess it</option><option>Three facts</option></select></div></div>
      <button>Make reel & post</button>
      <p class="muted" style="margin-top:8px">Script works with the built-in generator (Gemini key = full AI). Posting + first comment need a connected Facebook Page token; without an account the reel script is saved ready in Posts.</p></form></div>
    <div class="card"><h2>Traffic automation</h2><form id="fauto">
      <label>Name</label><input name="name" required placeholder="Daily reels">
      <label>Blog</label><select name="sourceId">${sources.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      <label>Facebook Page / account</label>${accountSelect(accounts, 'accountId')}
      <div class="row"><div><label>Language</label><select name="language"><option>Bangla</option><option>English</option><option>Hindi</option></select></div>
      <div><label>Seconds</label><select name="seconds"><option>15</option><option selected>20</option><option>30</option></select></div></div>
      <label><input type="checkbox" name="firstComment" checked style="width:auto"> Pin article link as first comment</label>
      ${scheduleFields(9, 21, 3)}
      <button>Create automation</button></form></div>
    <div class="card"><h2>Your traffic automations</h2>${await automationList('traffic')}</div>`);
  let nextArticle = null;
  async function loadNext() {
    const id = document.getElementById('src').value;
    const box = document.getElementById('next');
    if (!id) { box.textContent = 'Connect a blog first (Blogs & Websites).'; return; }
    box.textContent = 'Loading…';
    try {
      const j = await api(`/api/sources/${id}/articles`);
      nextArticle = j.next;
      box.innerHTML = j.next
        ? `<b>${esc(j.next.title)}</b><br><span class="muted">${esc(j.next.summary.slice(0, 200))}</span><br><a href="${esc(j.next.link)}" target="_blank" rel="noopener">${esc(j.next.link)}</a>`
        : 'All articles used. New blog posts will appear here automatically.';
    } catch (e) { box.textContent = 'Feed error: ' + e.message; }
  }
  document.getElementById('load').onclick = loadNext;
  document.getElementById('src').onchange = loadNext;
  loadNext();
  document.getElementById('skip').onclick = async () => { if (nextArticle) { await api('/api/traffic/skip', { articleId: nextArticle.id }); loadNext(); } };
  form('fmake', async d => {
    const j = await api('/api/traffic/make', { sourceId: d.sourceId, accountId: d.accountId, config: { language: d.language, seconds: +d.seconds, reelKind: d.reelKind, firstComment: true } });
    msg('Reel job: ' + j.post.status + ' — ' + (j.post.note || ''), j.post.status === 'sent'); loadNext();
  });
  form('fauto', async d => { await api('/api/automations', { type: 'traffic', name: d.name, sourceId: d.sourceId, accountId: d.accountId, config: { language: d.language, seconds: +d.seconds, firstComment: !!d.firstComment, perDay: +d.perDay, startHour: +d.startHour, endHour: +d.endHour } }); route(); });
}

async function pageSources() {
  const { sources } = await api('/api/sources');
  shell('sources', 'Blogs & Websites', `
    <div class="card"><h2>Connect a source</h2><form id="f">
      <label>Type</label><select name="kind"><option value="blogger">Blogger blog</option><option value="wordpress">WordPress site</option><option value="rss">Website / RSS feed</option></select>
      <label>Name</label><input name="name" required placeholder="My blog">
      <label>Address</label><input name="url" required placeholder="https://yourblog.blogspot.com">
      <label>RSS feed URL (only for RSS type, optional)</label><input name="feedUrl" placeholder="https://site.com/feed">
      <label>WordPress username (WordPress only)</label><input name="username">
      <label>WordPress application password (WordPress only, stored encrypted)</label><input name="appPassword" type="password">
      <button>Connect</button></form>
      <p class="muted">Blogger posts are read from the public Blogger feed. Google OAuth connect for private blogs comes in Phase 2.</p></div>
    <div class="card"><h2>Connected sources</h2>
      ${sources.length ? `<table><tr><th>Name</th><th>Type</th><th>Address</th><th></th></tr>${sources.map(s => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.kind)}</td><td>${esc(s.url)}</td><td><button class="small danger" onclick="delSource('${s.id}')">Remove</button></td></tr>`).join('')}</table>` : '<p class="muted">No blogs/websites yet.</p>'}
    </div>
    <div class="card"><h2>Blog automation</h2><p class="muted">Share each new blog post to your accounts — create it in <a href="#/autopost">Auto Post → Share from my website</a>, or reels in <a href="#/traffic">Traffic Gainer</a>.</p></div>`);
  form('f', async d => { await api('/api/sources', d); route(); });
}
window.delSource = async id => { await api(`/api/sources/${id}/delete`, {}); route(); };

const PLATFORM_HELP = {
  facebook: 'Page access token (developers.facebook.com → your app → Graph API Explorer → Page token). Token needs pages_manage_engagement for first comments. Also enter Page ID.',
  instagram: 'Instagram Business account linked to your Facebook Page — paste the Page token + IG user ID.',
  x: 'X API keys (developer.x.com). Direct posting needs paid API tier — queued as ready until connected.',
  threads: 'Threads access token (Meta developer app).',
  pinterest: 'Pinterest access token (developers.pinterest.com).',
  telegram: 'Bot token from @BotFather + channel username (@yourchannel). Bot must be admin of the channel.',
  tiktok: 'TikTok access token (developers.tiktok.com, app review required).',
  youtube: 'YouTube OAuth refresh token (Google Cloud Console).',
  dailymotion: 'Dailymotion API key/secret + token.',
  bluesky: 'Bluesky handle + app password (Settings → App Passwords).'
};
async function pageAccounts() {
  const { accounts } = await api('/api/accounts');
  const pend = await api('/api/oauth/pending').catch(() => ({ pages: [] }));
  const ali = await api('/api/aliexpress').catch(() => ({ saved: false }));
  const oq = new URLSearchParams((location.hash.split('?')[1] || ''));
  const oauthMsg = oq.get('oauth') || '';
  const byPlatform = {};
  accounts.forEach(a => byPlatform[a.platform] = (byPlatform[a.platform] || 0) + 1);
  shell('accounts', 'Accounts', `
    ${oauthMsg ? `<div class="card"><p><b>${esc(oauthMsg)}</b></p></div>` : ''}
    ${pend.pages && pend.pages.length ? `<div class="card"><h2>Choose your ${esc(pend.platform || '')} Page</h2>
      <p class="muted">Login done. Pick which Page to connect:</p>
      ${pend.pages.map(pg => `<p><button onclick="pickPage('${esc(pg.id)}')">Connect ${esc(pg.name)}</button></p>`).join('')}</div>` : ''}
    <div class="card"><h2>Connect social accounts</h2>
      <p class="muted">Facebook, Instagram, Pinterest, YouTube and TikTok connect in 1 click (login + pick). Token form below stays as fallback.</p>
      <div class="pf-grid" style="margin-top:12px">${PLATFORMS.map((p, i) => pfCard(p, byPlatform[p] || 0, i)).join('')}</div></div>
    <div class="card" id="connect-form"><h2>Connect account</h2><form id="f">
      <label>Platform</label><select name="platform" id="plat">${PLATFORMS.map(p => `<option value="${p}">${pfMeta(p)[0]}</option>`).join('')}</select>
      <p class="muted" id="help"></p>
      <label>Label</label><input name="label" placeholder="My Page">
      <label>Token / keys (stored encrypted, never shown again)</label><textarea name="token" rows="2" required></textarea>
      <div class="row"><div><label>Facebook Page ID / IG user ID</label><input name="pageId"></div>
      <div><label>Telegram channel</label><input name="channel" placeholder="@yourchannel"></div></div>
      <button>Connect</button></form></div>
    <div class="card"><h2>AliExpress affiliate keys</h2>
      <p class="muted">For Pin Affiliate product search. Your own affiliate keys, stored encrypted. ${ali.saved ? 'Saved: App Key ' + esc(ali.appKeyMasked) + ' · Tracking ID ' + esc(ali.trackingId) : 'Not saved yet.'}</p>
      <form id="ali-f"><label>App Key</label><input name="appKey" required>
      <label>App Secret</label><input name="appSecret" type="password" required>
      <label>Tracking ID</label><input name="trackingId" required>
      <button>Save AliExpress keys</button></form>
      ${ali.saved ? '<p><button class="small danger" onclick="delAli()">Remove keys</button></p>' : ''}</div>
    <div class="card"><h2>Connected</h2>
      ${accounts.length ? `<table><tr><th>Platform</th><th>Label</th><th>Token</th><th></th></tr>${accounts.map(a => `<tr><td style="text-transform:capitalize">${esc(a.platform)}</td><td>${esc(a.label)}</td><td>${esc(a.tokenMasked)}</td><td><button class="small danger" onclick="delAccount('${a.id}')">Remove</button></td></tr>`).join('')}</table>` : '<p class="muted">No accounts connected yet.</p>'}
    </div>`);
  const help = () => document.getElementById('help').textContent = PLATFORM_HELP[document.getElementById('plat').value];
  document.getElementById('plat').onchange = help; help();
  const want = sessionStorage.getItem('dxs_connect');
  if (want) { sessionStorage.removeItem('dxs_connect'); connectPlatform(want); }
  form('f', async d => { await api('/api/accounts', { platform: d.platform, label: d.label, token: d.token, meta: { pageId: d.pageId, channel: d.channel } }); route(); });
  form('ali-f', async d => { const j = await api('/api/aliexpress', d); msg(j.note, true); setTimeout(route, 800); });
}
window.delAccount = async id => { await api(`/api/accounts/${id}/delete`, {}); route(); };
window.pickPage = async id => { const j = await api('/api/oauth/pick', { pageId: id }); msg('Connected: ' + j.account.label, true); location.hash = '#/accounts'; route(); };
window.delAli = async () => { await api('/api/aliexpress/delete', {}); route(); };

async function pageGemini() {
  const d = await api('/api/gemini');
  shell('gemini', 'Gemini Keys', `
    <div class="card"><h2>Your Gemini API keys (${d.keys.length} of ${d.max})</h2>
      <p class="muted">Free keys from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>. Keys are tested with Google, stored encrypted (AES-256-GCM), never sent back to the browser. Rotation: model → next model → next key. Daily reset (UTC): ${new Date(d.nextResetUtc).toLocaleString()}.</p>
      <form id="f"><label>Paste keys (one per line)</label><textarea name="keys" rows="3" required></textarea><button>Add keys</button></form></div>
    <div class="card"><h2>Saved keys</h2>
      ${d.keys.length ? `<table><tr><th>Key</th><th>Test</th><th>Uses</th><th></th></tr>${d.keys.map(k => `<tr><td>${esc(k.masked)}</td><td><span class="pill ${k.testedOk?'ok':'bad'}">${k.testedOk?'Working':'Test failed'}</span></td><td>${k.uses}</td><td><button class="small danger" onclick="delKey('${k.id}')">Delete</button></td></tr>`).join('')}</table>` : '<p class="muted">No keys yet — AI writing stays off until you add one.</p>'}
    </div>`);
  form('f', async data => { const j = await api('/api/gemini', data); msg('Added: ' + j.added.map(a => a.masked + (a.testedOk ? ' ✓' : ' ✗ test failed')).join(', '), true); setTimeout(route, 1200); });
}
window.delKey = async id => { await api(`/api/gemini/${id}/delete`, {}); route(); };

async function pagePosts() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const { posts } = await api('/api/posts?' + q.toString());
  const badge = s => `<span class="pill ${s==='sent'?'ok':s==='failed'?'bad':'warn'}">${s}</span>`;
  shell('posts', 'Posts Log', `
    <div class="card"><form id="f" class="row">
      <input name="q" placeholder="Search..." value="${esc(q.get('q') || '')}">
      <select name="status"><option value="">All statuses</option>${['waiting','ready','sent','failed'].map(s => `<option ${q.get('status')===s?'selected':''}>${s}</option>`).join('')}</select>
      <select name="platform"><option value="">All platforms</option>${PLATFORMS.map(p => `<option ${q.get('platform')===p?'selected':''}>${p}</option>`).join('')}</select>
      <button class="narrow">Filter</button></form></div>
    <div class="card">${posts.length ? `<table><tr><th>When</th><th>Platform</th><th>Content</th><th>Status</th><th></th></tr>
      ${posts.map(p => `<tr><td class="muted">${new Date(p.createdAt).toLocaleString()}</td><td>${esc(p.platform || '-')}</td>
        <td>${esc((p.text || '').slice(0, 160))}${p.link ? `<br><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link)}</a>` : ''}<br><span class="muted">${esc(p.note || '')}</span></td>
        <td>${badge(p.status)}</td>
        <td>${p.status==='failed'||p.status==='ready' ? `<button class="small ghost" onclick="retryPost('${p.id}')">Retry</button>` : ''}</td></tr>`).join('')}</table>`
      : '<p class="muted">No posts yet — posts you send, schedule or auto post will show up here.</p>'}</div>`);
  form('f', async d => { location.hash = '#/posts?' + new URLSearchParams(Object.entries(d).filter(([,v]) => v)).toString(); route(); });
}
window.retryPost = async id => { await api(`/api/posts/${id}/retry`, {}); route(); };

async function pageNotifications() {
  const { notifications } = await api('/api/notifications');
  const pref = k => !ME.prefs || !ME.prefs.notif || ME.prefs.notif[k] !== false;
  shell('notifications', 'Notifications', `
  <div class="notif-page">
    <section class="card notif-inbox">
      <div class="notif-head"><h2>📥 Inbox</h2><button class="small ghost" onclick="markRead()">Mark all read</button></div>
      <p class="muted">Your in-app notifications stay here.</p>
      ${notifications.length ? notifications.map(n => `<div class="notif-item">${n.read?'':'<span class="notif-dot"></span>'}<div><b>${esc(n.title)}</b><br><span class="muted">${esc(n.body)}</span><br><span class="muted notif-time">${new Date(n.at).toLocaleString()}</span></div></div>`).join('')
        : '<div class="notif-empty"><span>🔔</span><b>No notifications yet</b><p class="muted">Post results, automation updates and news from Dev X Sabbir will show up here.</p></div>'}
    </section>
    <section class="notif-side">
      <div class="card notif-push">
        <h2>📲 Get alerts on this device</h2>
        <p class="muted" id="pushState">Checking push permission…</p>
        <button type="button" id="pushOn">Turn on push notifications</button>
        <p class="muted">Tap Allow once and alerts come straight to this phone/browser, even when the site is closed. If you denied it before, turn it on here again (browser may also need: site settings → Notifications → Allow).</p>
      </div>
      <div class="card notif-prefs">
        <h2>What should we tell you?</h2>
        ${[['postSent','✅ My post went out','When a post is sent successfully'],
           ['postFailed','⚠️ My post failed','When a post fails after retries'],
           ['news','📰 News and updates','Broadcasts and product news from Dev X Sabbir']]
          .map(([k,t,d]) => `<div class="tgl-row"><div class="grow"><b>${t}</b><span>${d}</span></div>
          <label class="switch"><input type="checkbox" class="notif-page-tgl" data-k="${k}" ${pref(k) ? 'checked' : ''}><i></i></label></div>`).join('')}
        <button type="button" id="notifSave" style="margin-top:12px">Save</button>
      </div>
    </section>
  </div>`);
  const pushState = document.getElementById('pushState');
  const showPushState = () => { if (pushState) pushState.textContent = !('Notification' in window)
    ? 'This browser does not support push notifications. In-app notifications still work.'
    : 'Browser permission: ' + Notification.permission + (Notification.permission === 'granted' ? ' — push is ON for this device.' : ''); };
  showPushState();
  document.getElementById('pushOn').onclick = async () => { await subscribePush(); showPushState();
    msg(Notification.permission === 'granted' ? 'Push notifications are ON for this device.' : 'Permission not granted — allow notifications in browser site settings, then tap again.', Notification.permission === 'granted'); };
  document.getElementById('notifSave').onclick = async () => {
    const notif = Object.assign({}, ME.prefs && ME.prefs.notif);
    document.querySelectorAll('.notif-page-tgl').forEach(x => notif[x.dataset.k] = x.checked);
    try { const j = await api('/api/settings', { notif }); ME = j.user; msg('Notification settings saved.', true); }
    catch (e) { msg(e.message); }
  };
}
window.markRead = async () => { await api('/api/notifications/read', {}); route(); };

function pagePlans() {
  const plans = PLANS.plans;
  const order = ['free', 'basic', 'pro'].filter(k => plans[k]);
  shell('plans', 'Plans', `
    <div class="plans-hero2">
      <span class="sparkle s1">✨</span><span class="sparkle s2">✨</span><span class="sparkle s3">⭐</span>
      <div class="plans-logo">${CFG.logoUrl ? `<img src="${esc(CFG.logoUrl)}" alt="">` : '<i>DX</i>'}</div>
      <span class="black-badge">DevX AutoPost Plus</span>
      <h2>More accounts. No ads.<br>Same free tools, bigger limits.</h2>
      <p>Every tool stays free on every plan. Plus only raises how many accounts and blogs you can connect, and turns ads off.</p>
    </div>
    <div class="card buy-card">
      <span class="upsell-ava">🐯</span>
      <div class="grow"><b>Upgrade safely</b><span class="muted" style="display:block">Payment and activation are handled by Dev X Sabbir. After payment, your plan is activated and your limits rise instantly.</span></div>
      ${CFG.buyUrl ? `<a class="see-plans" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">Buy / Upgrade →</a>`
        : `<a class="see-plans" href="${esc(CFG.supportUrl || CFG.channelUrl || '/contact')}" ${CFG.supportUrl || CFG.channelUrl ? 'target="_blank" rel="noopener"' : ''}>Contact to upgrade →</a>`}
    </div>
    <div class="plan-grid">${order.map((k, i) => { const p = plans[k]; return `
    <div class="plan-card2 ${k === 'basic' ? 'plan-cream' : ''} ${k === 'pro' ? 'plan-dark' : ''}" style="animation-delay:${i * 0.08}s">
      ${k === 'pro' ? '<span class="best-value">BEST VALUE</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <div class="plan-big">${p.accountsPerPlatform}</div>
      <p class="plan-big-sub">accounts on each platform</p>
      <div class="plan-price">$${p.price}<span>/month</span></div>
      <ul class="plan-ticks">
        <li>✓ ${p.blogs} blogs / websites</li>
        <li>✓ ${p.automationsPerTool} automations per tool</li>
        <li>✓ ${p.videosPerDay} videos/day · ${p.shortsPerDay} shorts/day</li>
        <li>✓ ${p.ads ? 'Ads shown (keeps it free)' : 'No ads'}</li>
        <li>✓ All tools + community</li>
      </ul>
      ${ME.plan === k ? '<button class="ghost plan-btn" disabled>Current plan</button>'
        : (CFG.buyUrl ? `<a href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener"><button class="plan-btn">Upgrade to ${esc(p.name)}</button></a>`
                       : `<a href="${esc(CFG.supportUrl || CFG.channelUrl || '/contact')}" ${CFG.supportUrl || CFG.channelUrl ? 'target="_blank" rel="noopener"' : ''}><button class="plan-btn">Upgrade to ${esc(p.name)}</button></a>`)}
    </div>`; }).join('')}</div>
    <div class="steps-strip">
      <div><b>1</b><span>Pick a plan</span></div><div><b>2</b><span>Pay via the official link</span></div><div><b>3</b><span>Admin activates — limits rise instantly</span></div>
    </div>
    <div class="card"><h3>💡 Tip</h3><p class="muted">Start on Free. When you hit 3 accounts on a platform or 4 blogs, Basic (10 each, no ads) is the sweet spot. Pro (20 each) is for running many Pages and blogs at once.</p></div>
    <p class="muted" style="text-align:center;margin-top:16px">Prices and limits are set live by admin. Your current plan: <b>${esc((plans[ME.plan] || {}).name || ME.plan)}</b> · DevX AutoPost by ${esc(brandName())}</p>`);
}
function pageSettings() {
  const zones = ['Asia/Dhaka','Asia/Kolkata','Asia/Karachi','UTC','Europe/London','America/New_York','America/Los_Angeles','Australia/Sydney'];
  shell('settings', 'Settings', `
    <div class="card"><h2>Profile</h2><form id="f1">
      <label>Name</label><input name="name" value="${esc(ME.name)}">
      <label>Email</label><input value="${esc(ME.email)}" disabled>
      <label>Country</label><input name="country" value="${esc(ME.country || '')}" placeholder="Bangladesh">
      <label>Timezone (drives all schedules)</label><select name="timezone">${zones.map(z => `<option ${ME.timezone===z?'selected':''}>${z}</option>`).join('')}</select>
      <button>Save</button></form></div>
    <div class="card"><h2>Change password</h2><form id="f2">
      <label>Current password</label><input name="currentPassword" type="password" required>
      <label>New password</label><input name="newPassword" type="password" required minlength="6">
      <button>Change password</button></form></div>
    <div class="card"><h2>🎨 Appearance</h2>
      <div class="tgl-row"><div class="grow"><b>Appearance mode</b><span>Saved to your account — main site and app both follow it.</span></div>
      <button type="button" class="theme-mode-btn" id="themeModeBtn" onclick="toggleTheme()">${document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}</button></div></div>
    <div class="card"><h2>🔔 Notification settings</h2>
      <p class="muted" id="pushState">Checking push permission…</p>
      <button type="button" id="pushOn" style="margin:8px 0 4px">Turn on notifications</button>
      <p class="muted">On site entry we ask Allow once. If you denied it, turn it back on here (browser may also need: site settings → Notifications → Allow). Push needs HTTPS on the live site.</p>
      ${[['push','Push notifications','Send notifications to this phone/browser'],
         ['postSent','My post went out','When a post is sent successfully'],
         ['postFailed','My post failed','When a post fails after retries'],
         ['news','News and updates','Broadcasts and product news from Dev X Sabbir'],
         ['automation','Automation updates','Automation created / tool job ready']]
        .map(([k,t,d]) => `<div class="tgl-row"><div class="grow"><b>${t}</b><span>${d}</span></div>
        <label class="switch"><input type="checkbox" class="notif-tgl" data-k="${k}" ${!ME.prefs || !ME.prefs.notif || ME.prefs.notif[k] !== false ? 'checked' : ''}><i></i></label></div>`).join('')}
    </div>
    <div class="card"><h2>Account</h2><button type="button" class="ghost logout-settings" id="logoutSettings">🚪 Log out</button></div>
    <div class="card danger-card"><h2 style="color:var(--red)">Danger zone</h2><form id="f3">
      <label>Password</label><input name="password" type="password" required>
      <label>Type DELETE to confirm</label><input name="confirm" required>
      <button class="danger delete-account-btn">🗑️ Delete my account</button></form></div>`);
  form('f1', async d => { const j = await api('/api/settings', d); ME = j.user; msg('Saved.', true); });
  form('f2', async d => { await api('/api/settings', d); msg('Password changed.', true); });
  form('f3', async d => { await api('/api/settings/delete', d); ME = null; location.hash = '#/login'; route(); });
  document.getElementById('logoutSettings').onclick = async () => { await api('/api/auth/logout', {}); ME = null; location.hash = '#/login'; route(); };
  document.querySelectorAll('.notif-tgl').forEach(t => t.onchange = async () => {
    const notif = {}; document.querySelectorAll('.notif-tgl').forEach(x => notif[x.dataset.k] = x.checked);
    try { const j = await api('/api/settings', { notif }); ME = j.user; msg('Notification settings saved.', true); }
    catch (e) { msg(e.message); }
  });
  const pushState = document.getElementById('pushState');
  const showPushState = () => { if (pushState) pushState.textContent = !('Notification' in window)
    ? 'This browser does not support push notifications. In-app notifications still work.'
    : 'Browser permission: ' + Notification.permission + (Notification.permission === 'granted' ? ' — push is on for this device.' : ''); };
  showPushState();
  document.getElementById('pushOn').onclick = async () => { await subscribePush(); showPushState();
    msg(Notification.permission === 'granted' ? 'Notifications are ON for this device.' : 'Permission not granted — allow notifications in browser site settings, then tap again.', Notification.permission === 'granted'); };
}

/* ---------- Phase 2/3 tools UI ---------- */
async function pageTools() {
  const { tools } = await api('/api/tools');
  const card = t => `<div class="stat tool-card"><b>${esc(t.name)}</b>
    <span class="muted tool-desc">Phase ${t.phase}${t.enabled === false ? ' · ⛔ OFF by admin' : ''}${t.dailyLimit ? ' · ' + t.usedToday + '/' + t.dailyLimit + ' today' : ''}</span>
    <a class="open-wrap" href="#/tool/${t.id}"><button class="small open-btn">Open</button></a></div>`;
  shell('tools', 'All Tools', `
    <div class="card"><h2>Special tools</h2><div class="grid">
      <div class="stat tool-card"><b>📈 Trending</b><span class="muted tool-desc">Live Google trends</span><a class="open-wrap" href="#/trending"><button class="small open-btn">Open</button></a></div>
      <div class="stat tool-card"><b>🎨 Branding</b><span class="muted tool-desc">Watermark / logo templates</span><a class="open-wrap" href="#/branding"><button class="small open-btn">Open</button></a></div>
      <div class="stat tool-card"><b>🎞️ Video Editor + Reel Render</b><span class="muted tool-desc">Text, ratio, export MP4</span><a class="open-wrap" href="#/editor"><button class="small open-btn">Open</button></a></div>
      <div class="stat tool-card"><b>🔑 Keyword Research</b><span class="muted tool-desc">Live Google suggestions</span><a class="open-wrap" href="#/keywords"><button class="small open-btn">Open</button></a></div>
      <div class="stat tool-card"><b>🤖 AEO Checker</b><span class="muted tool-desc">AI-citation readiness score</span><a class="open-wrap" href="#/aeo"><button class="small open-btn">Open</button></a></div>
      <div class="stat tool-card"><b>👥 Community</b><span class="muted tool-desc">Member blog directory</span><a class="open-wrap" href="#/community"><button class="small open-btn">Open</button></a></div>
    </div></div>
    <div class="card"><h2>Phase 2 tools</h2><div class="grid">${tools.filter(t => t.phase === 2).map(card).join('')}</div></div>
    <div class="card"><h2>Phase 3 tools</h2><div class="grid">${tools.filter(t => t.phase === 3).map(card).join('')}</div></div>`);
}
function fieldHtml(f) {
  if (f.type === 'textarea') return `<label>${esc(f.label)}</label><textarea name="${f.name}" rows="3" ${f.required ? 'required' : ''}>${esc(f.value || '')}</textarea>`;
  if (f.type === 'select') return `<label>${esc(f.label)}</label><select name="${f.name}">${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
  return `<label>${esc(f.label)}</label><input name="${f.name}" type="${f.type}" value="${esc(f.value ?? '')}" ${f.required ? 'required' : ''}>`;
}
async function pageTool(toolId) {
  const { tools } = await api('/api/tools');
  const t = tools.find(x => x.id === toolId);
  if (!t) return pageTools();
  const { jobs } = await api('/api/tool-jobs?tool=' + toolId);
  shell('tools', t.name, `
    <p><a href="#/tools">← All tools</a> <span class="pill">Phase ${t.phase}</span>${t.dailyLimit ? ` <span class="pill warn">${t.usedToday}/${t.dailyLimit} today</span>` : ''}</p>
    <div class="card"><h2>Create</h2><form id="f">${t.fields.map(fieldHtml).join('')}
      <button>Run ${esc(t.name)}</button>
      <p class="muted">Works right away with the built-in generator. Add your free Gemini key for full AI generation.</p></form>
      <div id="out"></div></div>
    <div class="card"><h2>Recent jobs</h2>
      ${jobs.length ? jobs.map(j => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><span class="pill ${j.status==='ready'?'ok':'warn'}">${esc(j.status)}</span> <span class="muted">${new Date(j.createdAt).toLocaleString()} · ${esc(j.note || '')}</span>
        <pre style="white-space:pre-wrap;max-height:260px;overflow:auto">${esc(j.output || '')}</pre>
        <button class="small ghost" onclick="copyOut(this)">Copy output</button>
        <button class="small ghost" onclick="dlOut(this,'${esc(t.name)}')">Download .txt</button>
        <button class="small danger" onclick="delJob('${j.id}')">Delete</button></div>`).join('') : '<p class="muted">No jobs yet.</p>'}
    </div>`);
  form('f', async d => {
    const j = await api('/api/tools/' + toolId + '/run', { fields: d });
    document.getElementById('out').innerHTML = `<div class="okmsg">${esc(j.job.note)}</div><pre style="white-space:pre-wrap;max-height:400px;overflow:auto">${esc(j.job.output)}</pre>`;
    setTimeout(route, 2500);
  });
}
window.copyOut = btn => { const pre = btn.parentElement.querySelector('pre'); navigator.clipboard && navigator.clipboard.writeText(pre.textContent); btn.textContent = 'Copied ✓'; };
window.dlOut = (btn, name) => { const pre = btn.parentElement.querySelector('pre');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pre.textContent], { type: 'text/plain' }));
  a.download = name.replace(/[^a-z0-9]+/gi, '-') + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
window.delJob = async id => { await api('/api/tool-jobs/' + id + '/delete', {}); route(); };

async function pageTrending() {
  shell('trending', 'Trending', `<div class="card"><form id="f" class="row">
    <input name="country" value="BD" maxlength="2" placeholder="Country code (BD, IN, US)">
    <button class="narrow">Load trends</button></form><div id="out" class="muted">Loading Bangladesh trends…</div></div>`);
  async function load(c) {
    const out = document.getElementById('out');
    try {
      const j = await api('/api/trending?country=' + encodeURIComponent(c || 'BD'));
      out.innerHTML = j.trends.length ? `<table><tr><th>Trend</th><th>Searches</th><th>Action</th></tr>${j.trends.map(t => `<tr><td><b>${esc(t.title)}</b></td><td>${esc(t.traffic || '-')}</td>
        <td><a href="#/tool/video-automation"><button class="small ghost">Make video</button></a> <a href="#/autopost"><button class="small ghost">AI auto post</button></a></td></tr>`).join('')}</table>`
        : 'No trends returned right now.';
    } catch (e) { out.textContent = 'Trends error: ' + e.message; }
  }
  form('f', async d => load(d.country));
  load('BD');
}
async function pageBranding() {
  const { designs } = await api('/api/branding');
  shell('branding', 'Branding', `
    <div class="card"><h2>Make a design</h2><form id="f">
      <label>Design name</label><input name="name" required placeholder="My watermark">
      <label>Watermark text</label><input name="watermark" placeholder="Dev X Sabbir">
      <label>Logo URL (PNG, optional)</label><input name="logoUrl" placeholder="https://.../logo.png">
      <div class="row"><div><label>Text colour</label><input name="textColour" type="color" value="#ffffff"></div>
      <div><label>Background colour</label><input name="bgColour" type="color" value="#000000"></div></div>
      <label><input type="checkbox" name="bgBehindText" checked style="width:auto"> Background behind text</label><br>
      <button>Save design</button></form></div>
    <div class="card"><h2>Saved designs</h2>
      ${designs.length ? designs.map(d => `<div style="padding:10px;border-radius:10px;margin-bottom:8px;background:${esc(d.bgColour)};color:${esc(d.textColour)}"><b>${esc(d.name)}</b> — ${esc(d.watermark)} ${d.logoUrl ? `<img src="${esc(d.logoUrl)}" style="height:28px;vertical-align:middle">` : ''}
        <button class="small danger" onclick="delBrand('${d.id}')">Delete</button></div>`).join('') : '<p class="muted">No designs yet.</p>'}
    </div>`);
  form('f', async d => { await api('/api/branding', { ...d, bgBehindText: !!d.bgBehindText }); route(); });
}
window.delBrand = async id => { await api('/api/branding/' + id + '/delete', {}); route(); };

function pageEditor() {
  shell('editor', 'Video Editor + Reel Render', `
    <div class="card"><h2>Render a vertical reel / video (MP4)</h2><form id="f">
      <label>Title / hook text</label><input name="title" required placeholder="Hook line here">
      <label>Body text / script lines</label><textarea name="body" rows="4" placeholder="Scene text, captions..."></textarea>
      <div class="row"><div><label>Ratio</label><select name="ratio"><option>9:16</option><option>16:9</option><option>1:1</option></select></div>
      <div><label>Seconds</label><input name="seconds" type="number" min="3" max="60" value="15"></div>
      <div><label>Background</label><input name="bg" type="color" value="#0b1220"></div></div>
      <label>Brand / watermark text</label><input name="brandText" value="Dev X Sabbir">
      <button>Render MP4</button>
      <p class="muted">Renders right in your browser — no server needed. Keep this tab open while it records.</p></form>
      <div id="out"></div></div>`);
  form('f', async d => {
    const out = document.getElementById('out');
    out.innerHTML = '<p class="muted">🎬 Rendering in your browser…</p>';
    try {
      const blob = await renderInBrowser(d, pct => { out.innerHTML = `<p class="muted">🎬 Rendering… ${pct}%</p>`; });
      const url = URL.createObjectURL(blob);
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      out.innerHTML = `<div class="okmsg">✅ Video ready (${ext.toUpperCase()}, ${(blob.size/1024).toFixed(0)} KB)</div>
        <video src="${url}" controls playsinline style="max-width:320px;width:100%;border-radius:14px"></video><br>
        <a href="${url}" download="devx-reel.${ext}"><button class="small" type="button">⬇️ Download ${ext.toUpperCase()}</button></a>`;
    } catch (e) { out.innerHTML = `<div class="err">Render could not finish in this browser: ${esc(e.message)}. Try Chrome/Edge, or shorter seconds.</div>`; }
  });
}
async function renderInBrowser(d, onPct) {
  const dims = { '9:16': [720, 1280], '16:9': [1280, 720], '1:1': [900, 900] }[d.ratio] || [720, 1280];
  const secs = Math.min(60, Math.max(3, +d.seconds || 15));
  const cv = document.createElement('canvas'); cv.width = dims[0]; cv.height = dims[1];
  const ctx = cv.getContext('2d');
  const stream = cv.captureStream(30);
  const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error('MediaRecorder not supported');
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4000000 });
  const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise(r => rec.onstop = r);
  const wrap = (text, maxW, font) => { ctx.font = font; const words = String(text || '').split(/\s+/); const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines.slice(0, 8); };
  const draw = t => {
    const [w, h] = dims; ctx.fillStyle = d.bg || '#0b1220'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(16,185,129,.35)'); g.addColorStop(1, 'rgba(245,158,11,.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const pulse = 1 + Math.sin(t / 300) * 0.02;
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    const titleLines = wrap(d.title, w - 90, `900 ${Math.round(w * 0.075 * pulse)}px system-ui`);
    ctx.font = `900 ${Math.round(w * 0.075 * pulse)}px system-ui`;
    titleLines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.34 + i * w * 0.09));
    const bodyLines = wrap(d.body, w - 110, `600 ${Math.round(w * 0.042)}px system-ui`);
    ctx.font = `600 ${Math.round(w * 0.042)}px system-ui`; ctx.fillStyle = 'rgba(255,255,255,.92)';
    bodyLines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.34 + titleLines.length * w * 0.09 + 50 + i * w * 0.055));
    ctx.font = `800 ${Math.round(w * 0.036)}px system-ui`; ctx.fillStyle = '#fcd34d';
    ctx.fillText(d.brandText || 'Dev X Sabbir', w / 2, h - 46);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(40, h - 24, w - 80, 6);
    ctx.fillStyle = '#10b981'; ctx.fillRect(40, h - 24, (w - 80) * Math.min(1, t / (secs * 1000)), 6);
  };
  draw(0); rec.start(250);
  const t0 = performance.now();
  await new Promise(resolve => { const tick = () => { const t = performance.now() - t0; draw(t); onPct(Math.min(100, Math.round(t / (secs * 1000) * 100))); if (t < secs * 1000) requestAnimationFrame(tick); else resolve(); }; tick(); });
  rec.stop(); await done;
  return new Blob(chunks, { type: mime.split(';')[0] });
}
function pageKeywords() {
  shell('keywords', 'Keyword Research', `<div class="card"><form id="f" class="row">
    <input name="q" required placeholder="Seed keyword, e.g. sheru bhai story"><button class="narrow">Search</button></form>
    <div id="out" class="muted">Live Google suggestions + Gemini-estimated searches/mo, difficulty and intent (estimates for comparing keywords, not exact Google data; no CPC). Runs on your own free Gemini key.</div></div>`);
  form('f', async d => {
    const j = await api('/api/keywords?q=' + encodeURIComponent(d.q));
    document.getElementById('out').innerHTML = j.ideas.length
      ? `<p class="muted">${esc(j.note || '')}</p><table><tr><th>Keyword</th><th>Searches/mo (est.)</th><th>Difficulty</th><th>Intent</th><th>Trend</th></tr>${j.ideas.map(i => `<tr><td><b>${esc(i.keyword)}</b></td><td>${i.searchesPerMonth ? Number(i.searchesPerMonth).toLocaleString() : '—'}</td><td>${esc(i.difficulty || '—')}</td><td>${esc(i.intent || '—')}</td><td>${esc(i.trend || '—')}</td></tr>`).join('')}</table>`
      : 'No suggestions returned.';
  });
}
function pageAeo() {
  shell('aeo', 'AEO Checker', `<div class="card"><form id="f" class="row">
    <input name="url" required placeholder="https://yourblog.blogspot.com/"><button class="narrow">Check</button></form>
    <div id="out" class="muted">Scores title, meta, H1, structured data, content depth, HTTPS.</div></div>`);
  form('f', async d => {
    const j = await api('/api/aeo', d);
    document.getElementById('out').innerHTML = `<h2>Score: ${j.score}/100</h2>
      <table><tr><th>Check</th><th>Status</th><th>Detail</th></tr>${j.checks.map(c => `<tr><td>${esc(c.name)}</td><td><span class="pill ${c.ok?'ok':'bad'}">${c.ok?'Pass':'Fix'}</span></td><td class="muted">${esc(c.detail)}</td></tr>`).join('')}</table>
      ${j.fixes.length ? '<ul>' + j.fixes.map(f => `<li>${esc(f)}</li>`).join('') + '</ul>' : '<p class="okmsg">All checks pass.</p>'}`;
  });
}
async function pageCommunity() {
  const { entries } = await api('/api/community');
  shell('community', 'Community', `
    <div class="card"><h2>Add your blog</h2><form id="f">
      <label>Blog name</label><input name="name" required>
      <label>Blog URL</label><input name="url" required placeholder="https://...">
      <label>Category</label><input name="category" placeholder="Stories">
      <label>Description</label><textarea name="description" rows="2"></textarea>
      <button>Add to directory</button></form></div>
    <div class="card"><h2>Member blogs</h2>
      ${entries.length ? entries.map(e => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b>${esc(e.name)}</b> <span class="pill">${esc(e.category)}</span><br>
        <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url)}</a><br><span class="muted">${esc(e.description)} · by ${esc(e.owner)}</span></div>`).join('') : '<p class="muted">No blogs yet — add yours first.</p>'}
    </div>`);
  form('f', async d => { await api('/api/community', d); route(); });
}

/* ---------- router ---------- */
let routeSeq = 0;
async function route() {
  const seq = ++routeSeq;
  const hash = location.hash || '#/dashboard';
  const page = hash.replace('#/', '').split('?')[0].split('/')[0]; // v1.5.14: #/tool/<slug> must parse as 'tool'
  if (!PLANS || !ME) {
    const [pj, mj] = await Promise.allSettled([PLANS ? Promise.resolve(PLANS) : api('/api/plans'), ME ? Promise.resolve({ user: ME }) : api('/api/me')]);
    if (pj.status === 'fulfilled') { PLANS = pj.value; PLATFORMS = pj.value.platforms; CFG = pj.value; }
    if (mj.status === 'fulfilled') ME = mj.value.user;
    if (!PLANS) { const e = pj.reason || new Error('offline'); app.innerHTML = '<div class="auth-wrap"><div class="auth-box"><div class="logo">DevX <span>AutoPost</span></div>' +
      '<div class="err">Connection hiccup — please refresh in a moment. (' + esc(e.message) + ')</div>' +
      '<div class="card"><p class="muted">Blog → Reel → Facebook traffic, auto posting, 30+ AI tools. By Dev X Sabbir.</p></div></div></div>'; return; } }
  if (ME && ME.prefs && ME.prefs.theme) applyTheme(ME.prefs.theme);
  // v1.5.12: logged-in user opening #/signup or #/login (Start free) hung on
  // the boot loading screen — shell() guard blocked the dashboard render.
  if (ME && ['login','signup','forgot','reset'].includes(page)) { location.hash = '#/dashboard'; return route(); }
  if (!ME) {
    if (!['login','signup','forgot','reset','dashboard',''].includes(page)) sessionStorage.setItem('dxs_next', location.hash);
    if (page === 'forgot') return forgotPage();
    if (page === 'reset') return resetPage();
    return authPage(page === 'signup' ? 'signup' : 'login');
  }
  const pending = sessionStorage.getItem('dxs_next');
  if (pending && ['dashboard','login','signup',''].includes(page)) {
    sessionStorage.removeItem('dxs_next');
    if (pending !== location.hash) { location.hash = pending; return route(); }
  }
  const main = document.querySelector('.main-col');
  if (main) main.style.opacity = '.55';
  try {
    if (page === 'compose') return await pageCompose();
    if (page === 'autopost') return await pageAutoPost();
    if (page === 'traffic') return await pageTraffic();
    if (page === 'sources') return await pageSources();
    if (page === 'accounts') return await pageAccounts();
    if (page === 'gemini') return await pageGemini();
    if (page === 'posts') return await pagePosts();
    if (page === 'notifications') return await pageNotifications();
    if (page === 'plans') return await pagePlans();
    if (page === 'settings') return await pageSettings();
    if (page === 'admin') return await pageDashboard(); // Admin Panel is only at /admin (lamp login), never in user UI
    if (page === 'tools') return await pageTools();
    if (page === 'tool') return await pageTool(hash.split('/')[2]);
    if (page === 'trending') return await pageTrending();
    if (page === 'branding') return await pageBranding();
    if (page === 'editor') return await pageEditor();
    if (page === 'keywords') return await pageKeywords();
    if (page === 'aeo') return await pageAeo();
    if (page === 'community') return await pageCommunity();
    return await pageDashboard();
  } catch (e) {
    if (seq !== routeSeq) return;
    const m2 = document.querySelector('.main-col'); if (m2) m2.style.opacity = '';
    msg('Could not load this page: ' + e.message + ' — tap the menu item again to retry.');
    if (!document.getElementById('msg')) app.innerHTML = `<div class="auth-wrap"><div class="card err">${esc(e.message)} <button onclick="route()">Retry</button></div></div>`;
  }
}
window.addEventListener('hashchange', route);
route();
