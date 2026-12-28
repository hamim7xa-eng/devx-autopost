/* DevX AutoPost Admin Panel v1.5.1 — Dev X Sabbir */
'use strict';
const app = document.getElementById('app');
let CFG = {};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const apiCache = new Map(), apiInflight = new Map();
async function api(path, body) {
  if (!body) { const hit = apiCache.get(path); if (hit && Date.now() - hit.at < 10000) return hit.data;
    if (apiInflight.has(path)) return apiInflight.get(path);
    const pr = apiRaw(path).then(d => { apiCache.set(path,{at:Date.now(),data:d}); apiInflight.delete(path); return d; }, e => { apiInflight.delete(path); throw e; });
    apiInflight.set(path, pr); return pr; }
  apiCache.clear(); return apiRaw(path, body);
}
async function apiRaw(path, body) {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 8000);
  try { const r = await fetch(path, { signal: ctl.signal, ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
    return j; } finally { clearTimeout(timer); }
}
function msg(t, ok) { const m = document.getElementById('msg'); if (m) m.innerHTML = `<div class="${ok ? 'okmsg' : 'err'}">${esc(t)}</div>`; }
function form(id, fn) { const f = document.getElementById(id); if (f) f.onsubmit = async e => { e.preventDefault(); try { await fn(Object.fromEntries(new FormData(f))); } catch (err) { msg(err.message); } }; }
const when = t => t ? new Date(t).toLocaleString() : '—';

/* ---------- lamp login ---------- */
function lampPage(setup) {
  const stars = Array.from({ length: 90 }, () => {
    const s = (Math.random() * 2 + 1).toFixed(1);
    return `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;animation-delay:${(Math.random() * 2.6).toFixed(1)}s"></i>`;
  }).join('');
  app.innerHTML = `<div class="lamp-wrap" id="lampWrap">
    <div class="stars">${stars}</div>
    <div class="lamp-scene">
      <div class="lamp" id="lamp" title="Click lamp">🪔</div>
      <div class="beam"></div>
    </div>
    <div class="glass">
      <h1>🛡️ Admin Panel</h1>
      <p class="sub">DevX AutoPost · ${esc(CFG.brandName || 'Dev X Sabbir')}</p>
      <div id="msg"></div>
      <form id="f">
        <label>Admin email</label>
        <input name="email" type="email" required autocomplete="username" placeholder="admin@example.com">
        <label>${setup ? 'Set admin password (first setup)' : 'Admin password'}</label>
        <div class="pw-wrap"><input name="password" id="pw" type="password" required minlength="6" autocomplete="current-password">
        <button type="button" id="pwToggle">Show</button></div>
        ${setup ? '<label>Confirm password</label><div class="pw-wrap"><input name="confirm" id="pw2" type="password" required minlength="6"><button type="button" id="pwToggle2">Show</button></div><p class="sub">This password is only for Admin Panel. Keep it secret.</p>' : ''}
        <button class="main-btn">${setup ? 'Set Password & Enter' : 'Unlock Admin Panel'}</button>
      </form>
      <p class="sub" style="margin-top:14px"><a href="/" style="color:#fde68a">← Back to site</a></p>
    </div>
    <div class="watermark">Developer X Sabbir</div>
  </div>`;
  document.getElementById('lamp').onclick = () => document.getElementById('lampWrap').classList.toggle('lights-off');
  const tog = (btn, inp) => { const b = document.getElementById(btn); if (b) b.onclick = () => { const i = document.getElementById(inp); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Show' : 'Hide'; }; };
  tog('pwToggle', 'pw'); tog('pwToggle2', 'pw2');
  form('f', async d => {
    if (setup && d.password !== d.confirm) throw new Error('Passwords do not match');
    await api('/api/admin-auth/' + (setup ? 'setup' : 'login'), { email: d.email, password: d.password });
    location.hash = '#/dashboard'; route();
  });
}

window.toggleAdminSide = () => { const s=document.getElementById('side'),o=document.getElementById('sideOverlay'); const open=s&&s.classList.toggle('open'); if(o)o.classList.toggle('on',!!open); };
window.closeAdminSide = () => { const s=document.getElementById('side'),o=document.getElementById('sideOverlay'); if(s)s.classList.remove('open'); if(o)o.classList.remove('on'); };
/* ---------- VIP shell ---------- */
const NAV = [
  ['Main', [['dashboard','🏠 Dashboard'],['users','👥 Users'],['broadcast','📣 Broadcast']]],
  ['Control Center', [['site','🌐 Site Control'],['tools','🧰 Tools Control'],['plans','💎 Plans & Limits'],['branding','🎨 Branding'],['update','⬆️ Online Update']]],
  ['System', [['logs','📜 Logs'],['settings','⚙️ Settings']]]
];
function shell(page, title, inner) {
  app.innerHTML = `<div class="shell">
    <div class="side-overlay" id="sideOverlay" onclick="closeAdminSide()"></div>
    <aside class="side" id="side">
      <div class="brand">
        <div class="logo-ring"><div>${CFG.logoUrl ? `<img src="${esc(CFG.logoUrl)}" alt="">` : 'DX'}</div></div>
        <div><h2>DevX AutoPost</h2><small>Admin · v${esc(CFG.displayVersion || CFG.version || '1.3.1')}</small><br>
        <span class="pill on">● CONNECTED</span></div>
      </div>
      ${NAV.map(([g, items]) => `<h4>${g}</h4><nav>${items.map(([k, l]) =>
        `<a href="#/${k}" class="${page === k ? 'on' : ''}">${l}</a>`).join('')}</nav>`).join('')}
      <h4>Exit</h4><nav><a href="/">🌍 View Site</a><a href="#" id="logout">🚪 Admin Logout</a></nav>
    </aside>
    <main class="main">
      <div class="topbar"><div class="row" style="flex:0 0 auto">
        <button class="ghost menu-btn narrow" onclick="toggleAdminSide()">☰</button>
        <h1>${esc(title)}</h1></div>
        <span class="pill on">● CONNECTED</span></div>
      <div id="msg"></div>${inner}
      <p class="muted" style="margin-top:24px">DevX AutoPost Admin · Developer X Sabbir</p>
    </main></div>`;
  document.getElementById('logout').onclick = async e => { e.preventDefault(); await api('/api/admin-auth/logout', {}); location.hash = '#/login'; route(); };
  document.querySelectorAll('#side nav a').forEach(a => a.addEventListener('click', () => closeAdminSide()));
}
const stat = (v, l) => `<div class="stat"><b>${esc(v)}</b><span class="muted">${esc(l)}</span></div>`;
const toggle = (id, on, fn) => `<label class="switch"><input type="checkbox" ${on ? 'checked' : ''} onchange="${fn}"><span></span></label>`;

async function pageDashboard() {
  const d = await api('/api/admin/overview'); CFG = d.config;
  shell('dashboard', 'Dashboard', `
    <div class="grid">${stat(d.totals.users,'Users')}${stat(d.totals.posts,'Posts')}${stat(d.totals.sent30,'Sent (30d)')}
    ${stat(d.totals.failed,'Failed')}${stat(d.totals.automations,'Automations')}${stat(d.totals.accounts,'Accounts')}
    ${stat(d.totals.sources,'Blogs/Websites')}${stat(d.totals.toolJobs,'Tool Jobs')}</div>
    <div class="card"><h2>Site status</h2>
      <div class="tool-row"><span>Maintenance mode</span><span class="pill ${d.settings.maintenance ? 'off' : 'on'}">${d.settings.maintenance ? 'ON' : 'OFF'}</span></div>
      <div class="tool-row"><span>Registration</span><span class="pill ${d.settings.registration === false ? 'off' : 'on'}">${d.settings.registration === false ? 'OFF' : 'ON'}</span></div>
      <div class="tool-row"><span>Version</span><b>v${esc(d.version)}</b></div>
      <div class="tool-row"><span>Latest update published</span><b>${esc(d.config.update.latestVersion || '—')}</b></div></div>
    <div class="card"><h2>Recent users</h2><table><tr><th>Name</th><th>Email</th><th>Plan</th><th>Last login</th></tr>
      ${d.recentUsers.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.plan)}</td><td>${when(u.lastLogin)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No users yet</td></tr>'}</table></div>
    <div class="card"><h2>Recent activity</h2>${d.recentLogs.map(l => `<div class="tool-row"><span>${esc(l.message)}</span><span class="muted">${when(l.at)}</span></div>`).join('') || '<p class="muted">No activity yet</p>'}</div>`);
}
async function pageUsers() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
  const d = await api('/api/admin/users?q=' + encodeURIComponent(q));
  shell('users', 'Users', `
    ${(d.pendingResets && d.pendingResets.length) ? `<div class="card"><h2>🔑 Pending password reset links</h2>
      <p class="muted">Send the link to the user yourself (used when SMTP email is not configured). Each link works once, expires in 1 hour.</p>
      ${d.pendingResets.map(r => `<div class="tool-row"><span><b>${esc(r.email)}</b><br><span class="muted" style="word-break:break-all">${esc(r.resetUrl)}</span><br><span class="muted">Expires ${when(r.expires)}</span></span>
        <button class="small ghost narrow" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(r.resetUrl)}');this.textContent='Copied ✓'">Copy link</button></div>`).join('')}</div>` : ''}
    <div class="card"><form id="search" class="row"><input name="q" placeholder="Search name / email" value="${esc(q)}"><button class="narrow">Search</button></form></div>
    <div class="card" style="overflow:auto"><table><tr><th>User</th><th>Plan</th><th>Role</th><th>Status</th><th>Last login</th><th>Actions</th></tr>
    ${d.users.map(u => `<tr><td><b>${esc(u.name)}</b><br><span class="muted">${esc(u.email)}${u.provider === 'google' ? ' · Google' : ''}</span></td>
      <td><select onchange="userAction('${u.id}','plan',{plan:this.value})">${['free','basic','pro'].map(p => `<option ${u.plan === p ? 'selected' : ''}>${p}</option>`).join('')}</select></td>
      <td><select onchange="userAction('${u.id}','role',{role:this.value})">${['user','admin'].map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
      <td><span class="pill ${u.blocked ? 'off' : 'on'}">${u.blocked ? 'BLOCKED' : 'ACTIVE'}</span></td>
      <td>${when(u.lastLogin)}</td>
      <td style="white-space:nowrap"><button class="small ghost" onclick="userAction('${u.id}','${u.blocked ? 'unblock' : 'block'}')">${u.blocked ? 'Unblock' : 'Block'}</button>
      <button class="small danger" onclick="if(confirm('Delete this user and all their data?'))userAction('${u.id}','delete')">Delete</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No users found</td></tr>'}
    </table></div>`);
  form('search', d2 => { location.hash = '#/users?q=' + encodeURIComponent(d2.q || ''); route(); });
}
window.userAction = async (userId, action, extra) => {
  try { await api('/api/admin/user-action', Object.assign({ userId, action }, extra || {})); msg('Done: ' + action, true); route(); }
  catch (e) { msg(e.message); }
};
async function pageSite() {
  const d = await api('/api/admin/overview'); const st = d.settings;
  shell('site', 'Site Control', `
    <div class="card"><h2>Maintenance mode</h2>
      <div class="tool-row"><span>Site OFF for users (admin can still enter)</span>${toggle('m', st.maintenance, "siteToggle('maintenance',this.checked)")}</div>
      <form id="f"><label>Maintenance message (users will see this)</label>
      <textarea name="maintenanceMessage" rows="2">${esc(st.maintenanceMessage)}</textarea><button>Save message</button></form></div>
    <div class="card"><h2>Registration</h2>
      <div class="tool-row"><span>New user signup</span>${toggle('r', st.registration !== false, "siteToggle('registration',this.checked)")}</div></div>`);
  form('f', async d2 => { await api('/api/admin/site', d2); msg('Saved.', true); });
}
window.siteToggle = async (field, value) => { try { await api('/api/admin/site', { [field]: value }); msg(field + ' = ' + (value ? 'ON' : 'OFF'), true); } catch (e) { msg(e.message); route(); } };
async function pageTools() {
  const d = await api('/api/admin/tools');
  const group = g => d.tools.filter(t => t.group === g).map(t =>
    `<div class="tool-row"><span>${esc(t.name)} <span class="pill ${t.enabled ? 'on' : 'off'}">${t.enabled ? 'ON' : 'OFF'}</span></span>
     ${toggle(t.id, t.enabled, `toolToggle('${t.id}',this.checked)`)}</div>`).join('');
  shell('tools', 'Tools Control', ['Core','Phase 2','Phase 3'].map(g =>
    `<div class="card"><h2>${g} tools</h2>${group(g) || '<p class="muted">None</p>'}</div>`).join(''));
}
window.toolToggle = async (toolId, enabled) => { try { await api('/api/admin/tool-toggle', { toolId, enabled }); msg(toolId + ' ' + (enabled ? 'ON' : 'OFF'), true); route(); } catch (e) { msg(e.message); } };
async function pagePlans() {
  const d = await api('/api/admin/overview'); const plans = d.plans;
  const fields = [['price','Price $/month'],['accountsPerPlatform','Accounts / platform'],['blogs','Blogs'],['automationsPerTool','Automations / tool'],['videosPerDay','Videos / day'],['shortsPerDay','Shorts / day']];
  shell('plans', 'Plans & Limits', `<form id="f">${Object.keys(plans).map(k => `
    <div class="card"><h2>${esc(plans[k].name)} plan</h2><div class="grid">
    ${fields.map(([f, l]) => `<div><label>${l}</label><input type="number" min="0" name="${k}.${f}" value="${esc(plans[k][f])}"></div>`).join('')}
    <div><label>Ads shown</label><select name="${k}.ads"><option value="1" ${plans[k].ads ? 'selected' : ''}>Yes</option><option value="0" ${!plans[k].ads ? 'selected' : ''}>No</option></select></div>
    </div></div>`).join('')}<button>Save plans & limits</button></form>`);
  form('f', async d2 => {
    const plans2 = {};
    for (const [key, v] of Object.entries(d2)) { const [k, f] = key.split('.'); plans2[k] = plans2[k] || {}; plans2[k][f] = f === 'ads' ? v === '1' : Number(v); }
    await api('/api/admin/plans', { plans: plans2 }); msg('Plans saved — live on user site.', true);
  });
}
async function pageBranding() {
  const d = await api('/api/admin/overview'); const c = d.config;
  shell('branding', 'Branding', `<div class="card"><form id="f">
    <label>Brand name</label><input name="brandName" value="${esc(c.brandName)}">
    <label>Logo link (image URL)</label><input name="logoUrl" id="logoUrl" value="${esc(c.logoUrl)}" placeholder="https://.../logo.png">
    <label>Or upload logo image (round DevX logo changes everywhere: header, hero card, plans, app)</label>
    <input type="file" id="logoFile" accept="image/*">
    <div id="logoPrev" style="margin:8px 0">${c.logoUrl ? `<img src="${esc(c.logoUrl)}" style="width:72px;height:72px;border-radius:50%;object-fit:cover">` : '<span class="muted">Current: built-in round DX logo</span>'}</div>
    <label>Official channel name</label><input name="channelName" value="${esc(c.channelName)}">
    <label>Official channel link</label><input name="channelUrl" value="${esc(c.channelUrl)}" placeholder="https://t.me/...">
    <label>Support link</label><input name="supportUrl" value="${esc(c.supportUrl)}">
    <label>Buy / upgrade link</label><input name="buyUrl" value="${esc(c.buyUrl)}">
    <label>Announcement (dashboard + login, empty = off)</label><textarea name="announcement" rows="2">${esc(c.announcement)}</textarea>
    <h2 style="margin-top:18px">▶️ YouTube right rail (tools site)</h2>
    <p class="muted">Shown on the right side of the user app: your channel, Subscribe button (direct to YouTube) and the videos you list here.</p>
    <label>YouTube channel name</label><input name="ytChannelName" value="${esc((c.youtube||{}).channelName || 'The StoryVerse')}">
    <label>YouTube channel link</label><input name="ytChannelUrl" value="${esc((c.youtube||{}).channelUrl || 'https://www.youtube.com/@TheStoryVerseShort')}" placeholder="https://www.youtube.com/@YourChannel">
    <label>Videos — one per line: Title | YouTube link</label>
    <textarea name="ytVideos" rows="6" placeholder="My best story | https://www.youtube.com/watch?v=VIDEO_ID">${esc((d.settings||{}).youtubeVideosText || '')}</textarea>
    <h2 style="margin-top:18px">📊 Live Numbers — starting base</h2>
    <p class="muted">Main site Live Numbers show <b>base + real database count</b>, and never go down. Default 0 = only real counts. Set a starting base here only for numbers you already have from before (e.g. existing members).</p>
    <div class="row">${[['users','Members'],['articles','Articles used'],['postsSent','Posts sent'],['videos','Videos made'],['communityPosts','Community posts'],['countries','Countries']].map(([k,l]) => `<div><label>${l} base</label><input name="sb_${k}" type="number" min="0" value="${((d.settings||{}).statsBase||{})[k] || 0}"></div>`).join('')}</div>
    <button>Save branding (live)</button></form></div>`);
  document.getElementById('logoFile').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 800000) { msg('Logo image too big — use under 800 KB.'); return; }
    const rd = new FileReader();
    rd.onload = () => { document.getElementById('logoUrl').value = rd.result;
      document.getElementById('logoPrev').innerHTML = `<img src="${rd.result}" style="width:72px;height:72px;border-radius:50%;object-fit:cover">`;
      msg('Logo ready — press Save branding to apply live.', true); };
    rd.readAsDataURL(file);
  };
  form('f', async d2 => { const statsBase = {}; for (const k of ['users','articles','postsSent','videos','communityPosts','countries']) { statsBase[k] = Number(d2['sb_' + k]) || 0; delete d2['sb_' + k]; }
    const j = await api('/api/admin/branding', { ...d2, statsBase }); CFG = j.config; msg('Branding + Live Numbers base saved — live now.', true); });
}
async function pageBroadcast() {
  const d = await api('/api/admin/broadcasts');
  shell('broadcast', 'Broadcast', `
    <div class="card"><h2>Send to all users</h2><form id="f">
      <label>Title</label><input name="title" required>
      <label>Message</label><textarea name="body" rows="3"></textarea>
      <button>📣 Send broadcast</button></form></div>
    <div class="card"><h2>Sent broadcasts</h2>
    ${d.broadcasts.map(b => `<div class="tool-row"><span><b>${esc(b.title)}</b><br><span class="muted">${esc(b.body)} · ${when(b.at)} · to ${b.sentTo} users</span></span>
      <button class="small danger narrow" onclick="delBroadcast('${b.id}')">Delete</button></div>`).join('') || '<p class="muted">None yet</p>'}</div>`);
  form('f', async d2 => { const j = await api('/api/admin/broadcast', d2); msg('Broadcast sent to ' + j.broadcast.sentTo + ' users.', true); route(); });
}
window.delBroadcast = async id => { await api('/api/admin/broadcast/' + id + '/delete', {}); route(); };
async function pageLogs() {
  const d = await api('/api/admin/logs');
  const rows = (list, fn) => list.map(fn).join('') || '<p class="muted">None</p>';
  shell('logs', 'Logs', `
    <div class="card"><h2>System / admin logs</h2>${rows(d.logs.slice(0, 50), l => `<div class="tool-row"><span>[${esc(l.type)}] ${esc(l.message)}</span><span class="muted">${when(l.at)}</span></div>`)}</div>
    <div class="card"><h2>Errors</h2>${rows(d.errors, l => `<div class="tool-row"><span>${esc(l.message)}</span><span class="muted">${when(l.at)}</span></div>`)}</div>
    <div class="card"><h2>Recent posts</h2>${rows(d.posts.slice(0, 30), x => `<div class="tool-row"><span>${esc(x.platform || '')} · ${esc(x.title)} ${x.note ? '· ' + esc(x.note) : ''}</span><span class="pill ${x.status === 'failed' ? 'off' : 'on'}">${esc(x.status)}</span></div>`)}</div>
    <div class="card"><h2>Automations</h2>${rows(d.automations.slice(0, 30), a => `<div class="tool-row"><span>${esc(a.kind || '')} · ${esc(a.name || '')}</span><span class="pill ${a.enabled ? 'on' : 'off'}">${a.enabled ? 'ON' : 'OFF'}</span></div>`)}</div>`);
}
async function pageUpdate() {
  const d = await api('/api/admin/overview'); const u = d.config.update;
  shell('update', 'Online Update', `
    <div class="card"><h2>Publish update notice</h2><p class="muted">Users see "New update available / Update Now / Later" after login only. Current version: v${esc(d.version)}</p>
    <form id="f">
      <label>Latest version (e.g. 1.3.1 — empty = no banner)</label><input name="latestVersion" value="${esc(u.latestVersion)}">
      <label>Update message</label><textarea name="message" rows="2">${esc(u.message)}</textarea>
      <label>Download link</label><input name="downloadUrl" value="${esc(u.downloadUrl)}" placeholder="https://...">
      <label>Version display override (optional, shown on site)</label><input name="displayVersion" value="${esc(u.displayVersion)}">
      <button>Publish update</button></form></div>
    <div class="card"><h2>Upload update ZIP (apply on this server)</h2>
      <p class="muted">Full app ZIP with server.js. Server backs up current files first, keeps data folder intact, then applies. Restart server after.</p>
      <form id="up"><label>Update ZIP</label><input type="file" id="zipFile" accept=".zip" required>
      <button>⬆️ Upload & apply update</button></form><div id="upResult"></div></div>`);
  form('f', async d2 => { await api('/api/admin/update', d2); msg('Update notice published.', true); });
  document.getElementById('up').onsubmit = async e => {
    e.preventDefault();
    const file = document.getElementById('zipFile').files[0];
    if (!file) return;
    msg('Uploading & applying…', true);
    const buf = await file.arrayBuffer();
    let bin = ''; const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    try {
      const j = await api('/api/admin/update-upload', { zipBase64: btoa(bin), name: file.name });
      document.getElementById('upResult').innerHTML = `<div class="okmsg">✅ Applied ${j.result.applied} files. Backup: ${esc(j.result.backup)}<br>${esc(j.result.restart)}</div>`;
      msg('Update applied.', true);
    } catch (err) { msg(err.message); }
  };
}
async function pageSettings() {
  const d = await api('/api/admin/auth-settings');
  const st = d.settings, g = st.google || {}, sm = st.smtp || {};
  shell('settings', 'Settings', `
    <div class="card"><h2>🔐 Continue with Google (user login)</h2>
      <p class="muted">Status: <span class="pill ${g.configured ? 'on' : 'off'}">${g.configured ? 'CONFIGURED' : 'NOT CONFIGURED'}</span></p>
      <form id="fgoogle">
      <label>Site URL (public address, e.g. https://your-site.com — empty = auto from this address)</label>
      <input name="siteUrl" value="${esc(st.siteUrl || '')}" placeholder="https://your-site.com">
      <label>Google Client ID</label><input name="googleClientId" value="${esc(g.clientId || '')}" placeholder="xxxx.apps.googleusercontent.com">
      <label>Google Client Secret ${g.clientSecretSet ? '(saved — leave empty to keep)' : ''}</label>
      <input name="googleClientSecret" type="password" placeholder="${g.clientSecretSet ? '•••••••• (saved)' : 'GOCSPX-...'}">
      <button>Save Google login settings</button></form>
      <p class="muted" style="margin-top:12px"><b>How to get Client ID/Secret (free):</b><br>
      1. Go to <b>console.cloud.google.com</b> → create/select a project.<br>
      2. APIs &amp; Services → OAuth consent screen → External → app name + your email → Save (add test users while in Testing).<br>
      3. APIs &amp; Services → Credentials → Create credentials → OAuth client ID → Web application.<br>
      4. Authorized redirect URI — paste exactly: <b style="word-break:break-all">${esc(d.googleRedirectUri)}</b><br>
      5. Copy Client ID + Client Secret into the fields above and Save. The login button starts working immediately.</p></div>
    <div class="card"><h2>✉️ Email / SMTP (forgot-password emails)</h2>
      <p class="muted">Status: <span class="pill ${sm.configured ? 'on' : 'off'}">${sm.configured ? 'CONFIGURED' : 'NOT CONFIGURED — reset links appear in Users + Logs for manual sending'}</span></p>
      <form id="fsmtp">
      <div class="row"><div><label>SMTP host</label><input name="smtpHost" value="${esc(sm.host || '')}" placeholder="smtp.gmail.com"></div>
      <div><label>Port</label><input name="smtpPort" type="number" value="${esc(sm.port || 587)}"></div>
      <div><label>Implicit TLS (port 465)</label><select name="smtpSecure"><option value="0" ${!sm.secure ? 'selected' : ''}>No (587 STARTTLS)</option><option value="1" ${sm.secure ? 'selected' : ''}>Yes (465)</option></select></div></div>
      <label>SMTP username / email</label><input name="smtpUser" value="${esc(sm.user || '')}" placeholder="you@gmail.com">
      <label>SMTP password / app password ${sm.passSet ? '(saved — leave empty to keep)' : ''}</label>
      <input name="smtpPass" type="password" placeholder="${sm.passSet ? '•••••••• (saved)' : 'App password'}">
      <label>From address (empty = username)</label><input name="smtpFrom" value="${esc(sm.from || '')}">
      <button>Save SMTP settings</button></form>
      <form id="ftest" class="row" style="margin-top:12px"><input name="to" type="email" placeholder="Send test email to..." required><button class="narrow ghost">Send test</button></form>
      <p class="muted" style="margin-top:10px">Gmail: turn on 2-Step Verification, then create an <b>App password</b> (myaccount.google.com/apppasswords) and use that as SMTP password. Host smtp.gmail.com, port 587.</p></div>
    <div class="card"><h2>🔔 Push notifications (Web Push)</h2>
      <p class="muted">Status: <span class="pill ${(st.push||{}).configured ? 'on' : 'off'}">${(st.push||{}).configured ? 'KEYS READY' : 'KEYS AUTO-CREATE ON FIRST USER LOGIN'}</span>
      · Subscriptions: <b>${(st.push||{}).subscriptions || 0}</b></p>
      <p class="muted" style="margin-top:8px">Users get push on phone/browser for posts, broadcasts and updates — automatically after login, no extra button; they only allow the browser permission once.
      Push needs the site on <b>HTTPS</b> (live deploy). On localhost it works for testing in Chrome. In-app notifications always stay.
      VAPID public key: <span style="word-break:break-all">${esc((st.push||{}).publicKey || '(created automatically)')}</span></p></div>
    <div class="card"><h2>Change admin password</h2><form id="f">
      <label>Current password</label><input name="currentPassword" type="password" required>
      <label>New password</label><input name="newPassword" type="password" required minlength="6">
      <button>Change password</button></form></div>
    <div class="card"><h2>About</h2><p class="muted">DevX AutoPost v${esc(CFG.version || '1.3.1')} · Developer X Sabbir<br>
    Admin login: /admin · User site: / · Data is kept in the data folder — back it up before updates (update upload also auto-backs-up app files).</p></div>`);
  form('fgoogle', async d2 => { await api('/api/admin/auth-settings', d2); msg('Google login settings saved.', true); route(); });
  form('fsmtp', async d2 => { await api('/api/admin/auth-settings', { ...d2, smtpSecure: d2.smtpSecure === '1', smtpPort: Number(d2.smtpPort) }); msg('SMTP settings saved.', true); route(); });
  form('ftest', async d2 => { const j = await api('/api/admin/smtp-test', d2); msg(j.message, true); });
  form('f', async d2 => { await api('/api/admin/password', d2); msg('Admin password changed.', true); });
}
async function route() {
  const page = (location.hash || '#/dashboard').replace('#/', '').split('?')[0];
  let st;
  try { st = await api('/api/admin-auth/status'); CFG = st.config; }
  catch (e) { app.innerHTML = `<div class="lamp-wrap"><div class="glass"><h1>🛡️ Admin Panel</h1><div class="err">Connection hiccup — please refresh in a moment.</div></div><div class="watermark">Developer X Sabbir</div></div>`; return; }
  if (!st.loggedIn) return lampPage(st.setup);
  try {
    if (page === 'users') return pageUsers();
    if (page === 'site') return pageSite();
    if (page === 'tools') return pageTools();
    if (page === 'plans') return pagePlans();
    if (page === 'branding') return pageBranding();
    if (page === 'broadcast') return pageBroadcast();
    if (page === 'logs') return pageLogs();
    if (page === 'update') return pageUpdate();
    if (page === 'settings') return pageSettings();
    return pageDashboard();
  } catch (e) {
    if (/Admin login/.test(e.message)) return lampPage(false);
    app.innerHTML = `<div class="main"><div class="err">${esc(e.message)}</div></div>`;
  }
}
window.addEventListener('hashchange', route);
route();
