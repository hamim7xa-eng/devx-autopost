/* DevX AutoPost main site — original code/texts by Dev X Sabbir */
'use strict';
const root = document.getElementById('site');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DATA = null;
try { document.documentElement.setAttribute('data-theme', localStorage.getItem('dxs_theme') === 'dark' ? 'dark' : 'light'); } catch (e) {}
window.toggleTheme = () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('dxs_theme', next); } catch (e) {}
  document.querySelectorAll('.theme-btn').forEach(b => b.textContent = next === 'dark' ? '☀️' : '🌙');
};
const PLATFORM_META = {
  facebook:['Facebook','f','#1877f2'], instagram:['Instagram','◎','#e1306c'], x:['X','𝕏','#111827'],
  threads:['Threads','@','#374151'], pinterest:['Pinterest','P','#e60023'], telegram:['Telegram','✈','#229ed9'],
  tiktok:['TikTok','♪','#111827'], youtube:['YouTube','▶','#ff0000'], dailymotion:['Dailymotion','d','#0a0a0a'],
  bluesky:['Bluesky','🦋','#0285ff']
};
/* every tool in the app, grouped like a creator toolbox (own wording) */
const CATS = [
  ['Community','Ask, answer and learn with other creators',[
    ['community','👥','Community','Member blog directory — share your blog and find other creators.','/app#/community']]],
  ['Blogging','Articles on your own blog, written and shared for you',[
    ['sources','📰','Blogger & WordPress Connect','Connect Blogger, WordPress or any RSS site in one place.','/app#/sources'],
    ['alpha-blogging','✍️','AI Blogging','Full SEO articles written from your topic, ready to publish.','/app#/tool/alpha-blogging'],
    ['news-maker','🗞️','News Maker','Fresh news-style posts for your blog and Page.','/app#/tool/news-maker'],
    ['traffic-gainer','🎬','Traffic Gainer','Blog articles become reels that bring readers back to your blog.','/app#/traffic'],
    ['autopost-rss','🔁','Website to Social','Every new article shared to your accounts by itself.','/app#/autopost']]],
  ['Social posting','Your accounts post on time while you do other work',[
    ['new-post','✏️','New Post','Write once, post to a connected account right now.','/app#/compose'],
    ['auto-post','🤖','Auto Post','AI writes and posts on your topics, on a daily schedule.','/app#/autopost'],
    ['accounts','🔗','10 Platforms','Facebook, Instagram, X, Threads, Pinterest, Telegram, TikTok, YouTube, Dailymotion, Bluesky.','/app#/accounts'],
    ['carousel-insta','🎠','Insta Carousel','Swipe posts for Instagram, slide by slide.','/app#/tool/carousel-insta'],
    ['carousel-fb','🖼️','FB Carousel','Swipe posts made for Facebook Pages.','/app#/tool/carousel-fb'],
    ['quiz-maker','❓','Quiz Maker','Quiz posts with answers in the comments.','/app#/tool/quiz-maker'],
    ['threads-grow','🧵','Threads Grow','Threads posts on your topics, every day.','/app#/tool/threads-grow']]],
  ['Videos & voice','Reels, shorts, scripts, voices and editing',[
    ['video-automation','🎥','Video Automation','Topic in, finished short-video package out.','/app#/tool/video-automation'],
    ['shorts-maker','✂️','Shorts Maker','Turn one long video into short clips.','/app#/tool/shorts-maker'],
    ['shorts-generator','⚡','Shorts Generator','Fresh short scripts from your topic list.','/app#/tool/shorts-generator'],
    ['faceless-studio','🎭','Faceless Studio','Faceless videos from a script, no camera needed.','/app#/tool/faceless-studio'],
    ['video-translator','🌍','Video Translator','Your video planned in another language, with subtitles.','/app#/tool/video-translator'],
    ['editor','🎞️','Video Editor + Reel Render','Text, ratio and MP4 export for reels and shorts.','/app#/editor'],
    ['scripts-maker','📜','Scripts Maker','Full video scripts with hooks and chapters.','/app#/tool/scripts-maker'],
    ['voice-maker','🎙️','Voice Maker','Prepare any script for clean voiceover.','/app#/tool/voice-maker'],
    ['audio-maker','🔊','Audio Maker','Narration scripts with pauses and emphasis.','/app#/tool/audio-maker'],
    ['music-scripts','🎵','Music Scripts','Original lyrics and music prompts.','/app#/tool/music-scripts'],
    ['bilibili','📺','Bilibili Planner','Plan a translated repost with creator credit.','/app#/tool/bilibili'],
    ['emulator','🎮','Emulator Free','Gameplay-style short plans for your recordings.','/app#/tool/emulator']]],
  ['Pinterest','Pins that send people to your site',[
    ['pin-maker','📌','Pin Maker','Design pins with title, layout and keywords.','/app#/tool/pin-maker'],
    ['pin-blogger','📍','Pin Blogger','Pin copy for every blog article.','/app#/tool/pin-blogger'],
    ['pin-affiliate','🛍️','Pin Affiliate','Affiliate pin ideas that earn from clicks.','/app#/tool/pin-affiliate'],
    ['pin-prompts','🎨','Pinterest Prompts','Image prompts made for pins.','/app#/tool/pin-prompts']]],
  ['Research & SEO','What people search, and whether AI can quote you',[
    ['trending','📈','Trending','Live Google trends by country, ready to post about.','/app#/trending'],
    ['keywords','🔑','Keyword Research','Live search suggestions for any seed keyword.','/app#/keywords'],
    ['aeo','🤖','AEO Checker','Can AI answer engines quote your site? Check the score.','/app#/aeo']]],
  ['More tools','Extra tools for people who work online',[
    ['prompts-content','💡','Prompts Content','Ready-to-use AI prompt packs.','/app#/tool/prompts-content'],
    ['bee-tiktok','🐝','Bee TikTok','TikTok ideas, hooks and captions.','/app#/tool/bee-tiktok'],
    ['branding','🎨','Branding','Watermark, logo and colour templates.','/app#/branding'],
    ['gemini','✨','Gemini Keys','Your free Gemini keys, encrypted, with rotation.','/app#/gemini']]]
];
const ALL_TOOLS = CATS.flatMap(c => c[2]);
const FAQS = [
  ['Is DevX AutoPost free?','Yes — you can start free with no card. The Free plan includes accounts on every platform, blogs, automations and the tools. AI writing runs on your own free Google Gemini key, which you get from Google AI Studio in about a minute.'],
  ['Can I post to all my accounts at once?','Yes. Connect Facebook, Instagram, X, Threads, Pinterest, Telegram, TikTok, YouTube, Dailymotion and Bluesky, then post now or let automations run on a daily schedule inside the time window you pick.'],
  ['How does Traffic Gainer bring blog traffic?','It takes the next unused article from your Blogger, WordPress or RSS blog, writes a short reel script that stops at the best part, posts it to your Facebook Page and puts the full article link in the first comment — so viewers click through to your blog.'],
  ['Do I need one account for everything?','Yes, one free account opens every tool, the community directory and your automations. Log in on the web and everything is in one place.'],
  ['Is my data safe?','Passwords are hashed, and every token and Gemini key is encrypted with AES-256 before it is saved. Keys are used only to post and generate for you — never shown back in the browser.'],
  ['What if a platform needs its own app approval?','Facebook Page and Telegram post directly through official APIs. Other platforms get a ready post with one-click share, so nothing is ever marked sent before it really is.'],
  ['Can I upgrade later?','Yes. Basic and Pro raise account, blog, automation and daily video limits and remove ads. See the pricing section — limits are set by admin and shown live.']
];
function cfg() { return (DATA && DATA.config) || {}; }
function brand() { return cfg().brandName || 'Dev X Sabbir'; }
function toolEnabled(id) {
  if (!DATA || !DATA.tools) return true;
  const t = DATA.tools.find(x => x.id === id);
  return t ? t.enabled !== false : true;
}
function logoHtml() {
  return `<a class="logo" href="/">${cfg().logoUrl ? `<img src="${esc(cfg().logoUrl)}" alt="">` : '<span class="logo-mark"><i>DX</i></span>'}DevX <span>AutoPost</span></a>`;
}
function header() {
  const mega = CATS.map(([name,,tools]) => `<div><h4>${esc(name)}</h4><div class="mega-grid" style="grid-template-columns:1fr">${tools.slice(0,4).map(t => `<a href="${t[4]}">${t[1]} ${esc(t[2])}</a>`).join('')}</div></div>`).join('');
  return `<header class="top" id="topbar"><div class="wrap nav">
    ${logoHtml()}
    <nav class="nav-links">
      <a href="/community">Community</a>
      <span class="nav-item"><button type="button">Tools ▾</button><div class="mega"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px 20px">${mega}</div>
      <p style="margin-top:12px"><a href="/tools"><b>See all ${ALL_TOOLS.length} tools →</b></a></p></div></span>
      <a href="/app#/tool/shorts-maker">Shorts Maker</a>
      <a href="/app#/autopost">Auto Poster</a>
      <a href="/blog">Blog</a>
      <a href="/pricing">Pricing</a>
      <a href="/faq">FAQ</a>
    </nav>
    <div class="nav-acts"><button type="button" class="theme-btn" title="Dark / light mode" onclick="toggleTheme()">${document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙'}</button>
      <span class="pill"><span class="dot"></span>Free</span>
      <a class="btn ghost small" href="/app#/login">Log in</a>
      <a class="btn small" href="/app#/signup">Start free</a></div>
    <button class="burger" id="burger" aria-label="Menu">☰</button>
  </div>
  <div class="sheet" id="sheet">
    <a href="/community">Community</a><a href="/tools">All Tools</a>
    <a href="/app#/tool/shorts-maker">Shorts Maker</a><a href="/app#/autopost">Auto Poster</a>
    <a href="/blog">Blog</a><a href="/pricing">Pricing</a><a href="/faq">FAQ</a>
    <a href="/app#/login">Log in</a>
    <a class="btn" href="/app#/signup">Start free</a>
  </div></header>
  ${cfg().maintenance ? `<div class="banner"><div>🛠️ ${esc(cfg().maintenanceMessage || 'Site is under maintenance.')}</div></div>` : ''}
  ${cfg().announcement ? `<div class="banner"><div>${esc(cfg().announcement)}</div></div>` : ''}`;
}
function footer() {
  const col = (title, links) => `<div><h4>${title}</h4>${links.map(([t,h]) => `<a href="${h}">${t}</a>`).join('')}</div>`;
  return `<footer><div class="wrap">
    <div class="foot-grid">
      <div>${logoHtml()}
        <p style="color:var(--muted);font-size:14.5px;margin:13px 0 16px;max-width:300px">Free tools and a community for people who publish online. Auto posting, AI videos and blog traffic — all on one account, by ${esc(brand())}.</p>
        <a class="btn small" href="/app#/signup">Start free</a>
        ${cfg().channelUrl ? `<p style="margin-top:13px"><a href="${esc(cfg().channelUrl)}" target="_blank" rel="noopener">📣 ${esc(cfg().channelName || 'Official Channel')}</a></p>` : ''}
        ${cfg().supportUrl ? `<p style="margin-top:6px"><a href="${esc(cfg().supportUrl)}" target="_blank" rel="noopener">💬 Support</a></p>` : ''}
      </div>
      ${col('Make things',[['AI Video Automation','/app#/tool/video-automation'],['Shorts Maker','/app#/tool/shorts-maker'],['Video Translator','/app#/tool/video-translator'],['Carousel Maker','/app#/tool/carousel-insta'],['Video Editor','/app#/editor']])}
      ${col('Post everywhere',[['Auto Post','/app#/autopost'],['Traffic Gainer','/app#/traffic'],['Pinterest Tools','/tools#pinterest'],['Telegram Auto Post','/app#/accounts'],['All Platforms','/app#/accounts']])}
      ${col('Blog and rank',[['Blogger Connect','/app#/sources'],['AI Blogging','/app#/tool/alpha-blogging'],['Keyword Research','/app#/keywords'],['AEO Checker','/app#/aeo'],['Trending','/app#/trending']])}
      ${col('DevX AutoPost',[['Community','/community'],['About','/about'],['All Tools','/tools'],['Pricing','/pricing'],['Log in','/app#/login'],['Admin Panel','/admin']])}
    </div>
    <div class="foot-bot"><span>© ${new Date().getFullYear()} DevX AutoPost · Made by ${esc(brand())} · v${esc(cfg().displayVersion || cfg().version || '1.5.1')}</span>
      <span><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/disclaimer">Disclaimer</a> · <a href="/contact">Contact</a></span></div>
  </div></footer>`;
}
function platformChips(list) {
  return list.map(p => { const m = PLATFORM_META[p]; return `<span class="mq-item"><span style="width:22px;height:22px;border-radius:7px;display:grid;place-items:center;color:#fff;background:${m[2]};font-size:12px">${m[1]}</span>${m[0]}</span>`; }).join('');
}
function hero() {
  const s = DATA.stats;
  const chips = [
    ['facebook','left:0;top:44px','0s'],['youtube','right:0;top:30px','.5s'],
    ['telegram','left:-6px;bottom:96px','1s'],['tiktok','right:-4px;bottom:120px','.3s'],
    ['instagram','left:34px;bottom:14px','.8s'],['pinterest','right:40px;top:118px','1.2s']
  ].map(([p,pos,delay]) => { const m = PLATFORM_META[p];
    return `<span class="chip" style="${pos};animation-delay:${delay}"><span class="ic" style="background:${m[2]}">${m[1]}</span>${m[0]}</span>`; }).join('');
  return `<div class="hero"><div class="wrap">
    <div class="hero-grid">
      <div class="reveal in">
        <span class="pill"><span class="dot"></span>Free to use, no card needed</span>
        <h1>Free tools and a <em>community</em> for people who publish online</h1>
        <p class="lead">Post to all your social accounts from one place, turn blog articles into reels that bring readers back, make AI videos and shorts, and grow with other creators. One free account for all of it — by <b style="color:var(--text)">${esc(brand())}</b>.</p>
        <div class="hero-acts"><a class="btn" href="/community">Open the community</a>
        <a class="btn ghost" href="/app#/signup">Start free →</a></div>
        <div class="hero-points"><span><b data-count="${ALL_TOOLS.length}">${ALL_TOOLS.length}</b> free tools</span>
        <span><b>10</b> platforms</span><span><b>1</b> account for everything</span></div>
      </div>
      <div class="stage reveal in" aria-hidden="true">
        <div class="orbit"></div><div class="orbit o2"></div>
        <div class="logo-card">
          <div class="big-logo">${cfg().logoUrl ? `<img src="${esc(cfg().logoUrl)}" alt="">` : '<i>DX</i>'}</div>
          <h3>DevX <span>AutoPost</span></h3>
          <p>One account. Every tool.<br>By ${esc(brand())}</p>
          <div class="logo-dots">${['facebook','youtube','telegram','tiktok','instagram'].map((p,i) => { const m = PLATFORM_META[p];
            return `<span style="background:${m[2]};animation-delay:${i*.35}s">${m[1]}</span>`; }).join('')}</div>
        </div>
        ${chips}
        <div class="stat-chip" style="right:2px;bottom:34px;animation-delay:.6s"><b data-count="${s.postsSent}">${s.postsSent}</b><span>posts sent</span></div>
        <div class="stat-chip" style="left:0;top:150px;animation-delay:1.1s"><b data-count="${s.users}">${s.users}</b><span>members</span></div>
      </div>
    </div>
  </div>
  <div class="platform-row">${platformChips(Object.keys(PLATFORM_META))}</div>
  </div>`;
}
function liveNumbers() {
  const s = DATA.stats;
  const items = [[s.users,'members','👥'],[s.articles,'articles used','📰'],[s.postsSent,'posts sent','🚀'],
    [s.videos,'videos made','🎬'],[s.communityPosts,'community posts','💬'],[s.countries || 0,'countries','🌍'],
    [s.blogs,'blogs connected','🔗'],[s.accounts,'accounts connected','📱']];
  return `<section><div class="wrap"><div class="live-band reveal">
    <div style="text-align:center"><span class="kicker">Live numbers</span>
    <h2 style="font-size:clamp(26px,3.4vw,38px);margin-top:8px">From DevX AutoPost, right now</h2>
    <p style="color:var(--muted)">Live counts from DevX AutoPost — they grow as creators join and post.</p></div>
    <div class="live-grid">${items.map(([n,l,ic],i) => `<div class="live-item" style="animation-delay:${i * 90}ms"><i class="live-ic">${ic}</i><b data-count="${n}">0</b><span>${l}</span></div>`).join('')}</div>
  </div></div></section>`;
}
function oneClick() {
  const pfs = ['facebook','instagram','tiktok','youtube','pinterest','x','threads','telegram','bluesky','dailymotion'];
  return `<section id="one-click"><div class="wrap"><div class="oc reveal">
    <div><span class="kicker">One click, every account</span>
      <h2 style="font-size:clamp(27px,3.6vw,40px);line-height:1.12;margin:10px 0">Post one video to all your accounts at the same time</h2>
      <p style="color:var(--muted)">Write your post one time, connect Facebook, Instagram, TikTok, YouTube, Pinterest, X, Threads, Telegram, Bluesky and Dailymotion, and let DevX AutoPost send and schedule it for every account together. No uploading the same thing ten times.</p>
      <ul class="checks">
        <li><span class="tick">✓</span>Up to 3 accounts on every platform, free</li>
        <li><span class="tick">✓</span>Post now, or automations at random times in your window</li>
        <li><span class="tick">✓</span>Works for posts, reels, articles and pins</li>
        <li><span class="tick">✓</span>Honest status on every post — sent means sent</li>
      </ul>
      <a class="btn" href="/app#/signup">Try it free</a></div>
    <div class="oc-stage" aria-hidden="true">
      <div class="oc-line"></div><div class="oc-fly"></div><div class="oc-fly" style="animation-delay:.35s"></div>
      <div class="oc-video"><div class="thumb">🎬</div><b>my-video.mp4</b>
        <button class="oc-btn" type="button" tabindex="-1">Post to all</button></div>
      <div class="oc-hand">👆</div>
      <div class="oc-pfs">${pfs.map((p,i) => { const m = PLATFORM_META[p];
        return `<span class="pf" style="background:${m[2]};animation-delay:${(i%5)*.12}s" title="${m[0]}">${m[1]}<span class="ok" style="animation-delay:${(i%5)*.12}s">✓</span></span>`; }).join('')}</div>
    </div>
  </div></div></section>`;
}
function communityPreview() {
  return `<section id="community"><div class="wrap">
    <div class="sec-hd reveal"><span class="kicker">The community comes first</span>
    <h2>Most creators work alone. Here, you do not have to.</h2>
    <p>Share your blog, see what other members are building, and learn what is actually working before you post.</p></div>
    <div class="comm-grid" id="comm-grid"><p style="color:var(--muted)">Loading member blogs…</p></div>
    <p style="text-align:center;margin-top:24px"><a class="btn ghost" href="/community">Open the community</a></p>
  </div></section>`;
}
function toolsSection(onlyCat) {
  const cats = onlyCat ? CATS.filter(c => c[0] === onlyCat) : CATS;
  return `<section id="tools"><div class="wrap">
    <div class="sec-hd reveal"><span class="kicker">Grow, learn &amp; earn</span>
    <h2>Everything DevX AutoPost does</h2>
    <p>${ALL_TOOLS.length} free tools on one account — every card opens the real tool after login.</p></div>
    ${cats.map(([name, desc, tools]) => `<div class="cat reveal" id="${name.toLowerCase().replace(/[^a-z]+/g,'-')}">
      <div class="cat-hd"><h3>${esc(name)}</h3><p>${esc(desc)}</p>
      <span class="pill count">${tools.length} tool${tools.length>1?'s':''}</span></div>
      <div class="tool-grid">${tools.map(([id, ic, title, text, href]) => `
        <a class="tool-card" href="${href}"><span class="tool-ic">${ic}</span>
        <h4>${esc(title)} ${toolEnabled(id) ? '' : '<span class="off-tag">· OFF by admin</span>'}</h4>
        <p>${esc(text)}</p><span class="tool-go">Open tool <i>→</i></span></a>`).join('')}
      </div></div>`).join('')}
  </div></section>`;
}
function howItWorks() {
  const steps = [
    ['Make a free account','One account opens every tool and the community. No card, no trial countdown.'],
    ['Connect what you have','A Facebook Page, Instagram, a Blogger or WordPress blog, Pinterest, Telegram, X, TikTok, YouTube or Dailymotion.'],
    ['Add your free Gemini key','From Google AI Studio, in about a minute. It stays yours and stays encrypted.'],
    ['Set it and leave it','Pick a topic and a time window. DevX AutoPost writes, makes and posts while you do something else.']
  ];
  return `<section id="how"><div class="wrap">
    <div class="sec-hd reveal"><span class="kicker">How it works</span>
    <h2>Four steps, and then it runs without you</h2></div>
    <div class="steps">${steps.map(([t,p],i) => `<div class="step reveal d${i%3}"><div class="num">${i+1}</div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
  </div></section>`;
}
function pricing() {
  const plans = DATA.plans;
  const feats = p => [
    `<b>${p.accountsPerPlatform}</b> accounts per platform`, `<b>${p.blogs}</b> blogs / websites`,
    `<b>${p.automationsPerTool}</b> automations per tool`, `<b>${p.videosPerDay}</b> videos/day · <b>${p.shortsPerDay}</b> shorts/day`,
    p.ads ? 'Ads shown' : '<b>No ads</b>', 'All ' + ALL_TOOLS.length + ' tools + community'];
  return `<section id="pricing"><div class="wrap">
    <div class="sec-hd reveal"><span class="kicker">Pricing</span>
    <h2>Start free. Upgrade only if you outgrow it.</h2>
    <p>Limits below are live from the admin panel — what you see is what the app enforces.</p></div>
    <div class="price-grid">${Object.entries(plans).map(([k,p]) => `
      <div class="price reveal ${k==='basic'?'hot':''}">${k==='basic'?'<span class="tag">Most popular</span>':''}
        <h3>${esc(p.name)}</h3><div><span class="amount">$${p.price}</span> <span style="color:var(--muted)">/month</span></div>
        <ul>${feats(p).map(f => `<li>✓ ${f}</li>`).join('')}</ul>
        ${k==='free' ? '<a class="btn" href="/app#/signup">Start free</a>'
          : (cfg().buyUrl ? `<a class="btn ghost" href="${esc(cfg().buyUrl)}" target="_blank" rel="noopener">Upgrade to ${esc(p.name)}</a>`
                          : '<a class="btn ghost" href="/contact">Contact to upgrade</a>')}
      </div>`).join('')}</div>
  </div></section>`;
}
function faq() {
  return `<section id="faq"><div class="wrap">
    <div class="sec-hd reveal"><span class="kicker">FAQ</span><h2>Questions people ask</h2></div>
    <div class="faq">${FAQS.map(([q,a]) => `<details class="reveal"><summary>${esc(q)}<span class="chev">⌄</span></summary><div class="ans">${esc(a)}</div></details>`).join('')}</div>
  </div></section>`;
}
function cta() {
  return `<div class="wrap"><div class="cta reveal">
    <h2>Start with one free account</h2>
    <p>Every tool, the community and your automations — no card, no trial.</p>
    <a class="btn" href="/app#/signup">Start free →</a>
  </div></div>`;
}
const PAGES = {
  '/about': ['About', `<p>DevX AutoPost is a free toolbox and community for people who publish online, built by ${'BRAND'}. One account lets you post to all your social accounts from one place, turn blog articles into traffic reels, make AI videos and shorts, and learn from other creators.</p>
    <h2>Why it exists</h2><p>Posting online takes too long. You make one video, then upload it again and again to Facebook, Instagram, TikTok, YouTube and the rest. You want a blog, but writing every day is hard. You want videos, but good tools cost a monthly fee. DevX AutoPost puts all of that in one free place.</p>
    <h2>How it works</h2><p>Connect your accounts and blogs once. After that you can post together, or set automations and let the tool post for you every day: AI posts from your topics, articles shared from Blogger or WordPress, pins on Pinterest, and short videos. When you get stuck, the community and support are there.</p>`],
  '/privacy': ['Privacy Policy', `<p>This policy covers the DevX AutoPost website and app, run by ${'BRAND'}. One account works across the main site and the app.</p>
    <h2>What we store</h2><ul><li>Your account name and email, and a hashed password (never the plain password).</li>
    <li>Connected account tokens and Gemini API keys, encrypted with AES-256 before saving.</li>
    <li>Your automations, posts log, tool jobs and community entries, so the tool can run for you.</li></ul>
    <h2>How it is used</h2><p>Tokens and keys are used only to post and generate content you set up. We never sell your data and never post anything you did not configure. Post status is reported honestly — queued content is never marked as sent.</p>
    <h2>Your control</h2><p>You can remove connected accounts and keys at any time, and delete your whole account from Settings. Deleting removes your accounts, keys, sources, automations and posts.</p>
    <h2>Contact</h2><p>Questions about privacy: use the Contact page or the support link in the footer.</p>`],
  '/terms': ['Terms of Use', `<p>By making an account on DevX AutoPost you agree to these terms. They cover the main site and the app, because they are one service and one account.</p>
    <h2>What the service does</h2><p>DevX AutoPost sends posts you write to accounts you connect, writes posts, scripts and articles for you with your own Gemini key, makes short-video packages and renders, shares blog articles, and provides free research tools.</p>
    <h2>Your part</h2><ul><li>Only connect accounts and blogs that are yours or that you are allowed to run.</li>
    <li>You are responsible for what you post. Do not post anything illegal, hateful, or anything you do not have the right to share.</li>
    <li>Follow each platform's rules — Facebook, Instagram, TikTok, YouTube and the rest can limit or close accounts that break them.</li>
    <li>Keep your password safe. Anything done from your account counts as done by you.</li></ul>
    <h2>Your Gemini key</h2><p>AI features run on your own free Google Gemini key. Your use of Gemini follows Google's terms, and your key stays encrypted on our side.</p>
    <h2>Plans</h2><p>Free, Basic and Pro limits are shown on the pricing page and enforced in the app. Admin may change limits; the live pricing page always shows the current ones.</p>`],
  '/disclaimer': ['Disclaimer', `<p>DevX AutoPost is an independent tool by ${'BRAND'}. It is not affiliated with, endorsed by, or sponsored by Facebook, Instagram, X, Threads, Pinterest, Telegram, TikTok, YouTube, Dailymotion, Bluesky, Google or Blogger.</p>
    <h2>Content</h2><p>AI-generated text, scripts and captions can contain mistakes. Review everything before publishing, especially news, health, money and legal topics. You are responsible for the content you post.</p>
    <h2>Copyright</h2><p>Only publish videos, pictures and articles you have the right to use. When the tool references a blog article, the original creator keeps their rights; credit lines should stay in place. Rights holders can contact us through the Contact page for removal requests.</p>
    <h2>Earnings</h2><p>No income is promised or guaranteed. Results from posting, blogging and ads depend on your content, audience and each platform's policies.</p>`],
  '/contact': ['Contact', `<p>Need help, found a bug, or want to upgrade your plan? Reach ${'BRAND'} through the official channel and support links below — they are set live by admin.</p>
    <div id="contact-links"></div>
    <h2>Before you write</h2><ul><li>Login problem? Try “Forgot password?” on the login page first.</li>
    <li>Google login not working? Admin must configure it in the Admin Panel — tell us and we will check.</li>
    <li>Post failed? Open Posts Log in the app — the exact platform error is shown there. Send us that message.</li></ul>`]
};
function simplePage(path) {
  const [title, body] = PAGES[path];
  return `<div class="page reveal in"><span class="kicker">DevX AutoPost</span><h1>${title}</h1>
    ${body.replaceAll('BRAND', esc(brand()))}
    <p style="margin-top:26px"><a class="btn" href="/app#/signup">Start free</a> <a class="btn ghost" href="/">Back to home</a></p></div>`;
}
function blogPage() {
  return `<section><div class="wrap">
    <div class="sec-hd reveal in"><span class="kicker">Blog</span><h2>Guides from ${esc(brand())}</h2>
    <p>Setup guides and earning tips for creators. Member blogs live in the community directory.</p></div>
    <div class="comm-grid" id="comm-grid"><p style="color:var(--muted)">Loading member blogs…</p></div>
    <p style="text-align:center;margin-top:24px"><a class="btn ghost" href="/community">Browse the community</a></p>
  </div></section>`;
}
async function loadCommunity() {
  const grid = document.getElementById('comm-grid');
  if (!grid) return;
  try {
    const j = await (await fetch('/api/community-public')).json();
    const entries = j.entries || [];
    grid.innerHTML = entries.length ? entries.slice(0, 6).map(e => `
      <div class="comm-card reveal in"><div class="comm-who"><span class="avatar">${esc((e.owner || e.name || '?')[0].toUpperCase())}</span>
      <div><b>${esc(e.owner || 'Creator')}</b><br><span style="color:var(--muted);font-size:12.5px">${new Date(e.createdAt).toLocaleDateString()}</span></div>
      <span class="pill" style="margin-left:auto">${esc(e.category || 'General')}</span></div>
      <h3>${esc(e.name)}</h3><p>${esc(e.description || 'Member blog on DevX AutoPost.')}</p>
      <div class="comm-foot"><a href="${esc(e.url)}" target="_blank" rel="noopener">Read blog →</a><span>👥 Community</span></div></div>`).join('')
      : `<div class="comm-card"><h3>No member blogs yet</h3><p>Be the first — create a free account, add your blog to the community directory, and it will appear here live.</p>
         <div class="comm-foot"><a href="/app#/signup">Join free →</a></div></div>`;
  } catch (e) {
    grid.innerHTML = '<p style="color:var(--muted)">Community is loading from the app — <a href="/app#/community">open it in the app</a>.</p>';
  }
}
function animate() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    if (e.target.hasAttribute('data-count')) countUp(e.target);
    io.unobserve(e.target);
  }), { threshold: .12 });
  document.querySelectorAll('.reveal,[data-count]').forEach(el => io.observe(el));
  /* safety: Live Numbers must never stay invisible if observer misses */
  setTimeout(() => { const band = document.querySelector('.live-band');
    if (band && !band.classList.contains('in')) { band.classList.add('in');
      band.querySelectorAll('[data-count]').forEach(countUp); } }, 900);
  const bar = document.getElementById('topbar');
  addEventListener('scroll', () => bar && bar.classList.toggle('scrolled', scrollY > 8), { passive: true });
  const burger = document.getElementById('burger'), sheet = document.getElementById('sheet');
  if (burger && sheet) {
    let pushed = false;
    const openSheet = () => { sheet.classList.add('open'); if (!pushed) { history.pushState({ dxSheet: 1 }, ''); pushed = true; } };
    const closeSheet = (fromBack) => { sheet.classList.remove('open');
      if (pushed && !fromBack) { pushed = false; history.back(); } else pushed = false; };
    burger.onclick = () => sheet.classList.contains('open') ? closeSheet(false) : openSheet();
    document.addEventListener('click', e => {
      if (sheet.classList.contains('open') && !sheet.contains(e.target) && !burger.contains(e.target)) closeSheet(false);
    });
    sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { sheet.classList.remove('open'); pushed = false; }));
    addEventListener('popstate', () => { if (sheet.classList.contains('open')) closeSheet(true); });
  }
  /* cursor glow follower — desktop only, rAF + transform, no layout work */
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const glow = document.createElement('div'); glow.id = 'cursor-glow'; document.body.appendChild(glow);
    let x = -400, y = -400, tx = x, ty = y, raf = 0;
    const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16;
      glow.style.transform = `translate(${x - 170}px,${y - 170}px)`;
      raf = (Math.abs(tx - x) > .5 || Math.abs(ty - y) > .5) ? requestAnimationFrame(loop) : 0; };
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    document.addEventListener('mouseleave', () => glow.style.opacity = '0');
  }
}
function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const target = Number(el.dataset.count) || 0;
  if (!target) { el.textContent = '0'; return; }
  const t0 = performance.now(), dur = 1100;
  (function tick(t) {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
async function main() {
  /* old app bookmarks: /#/login, /#/tool/... -> /app#/… */
  if (location.hash.startsWith('#/')) { location.replace('/app' + location.hash); return; }
  try { DATA = await (await fetch('/api/public/site')).json(); }
  catch (e) {
    root.innerHTML = `<div class="boot">DevX <span>AutoPost</span><p style="font-size:15px;color:var(--muted);font-weight:600;margin-top:12px">Connection hiccup — please refresh in a moment.</p></div>`;
    return;
  }
  document.title = 'DevX AutoPost — Free social automation by ' + brand();
  const path = location.pathname;
  let body;
  if (PAGES[path]) body = simplePage(path);
  else if (path === '/tools') body = toolsSection() + cta();
  else if (path === '/pricing') body = pricing() + faq() + cta();
  else if (path === '/faq') body = faq() + cta();
  else if (path === '/community') body = communityPreview() + toolsSection('Community') + cta();
  else if (path === '/blog') body = blogPage() + cta();
  else body = hero() + liveNumbers() + oneClick() + communityPreview() + toolsSection() + howItWorks() + pricing() + faq() + cta();
  root.innerHTML = header() + body + footer();
  const cl = document.getElementById('contact-links');
  if (cl) cl.innerHTML = `<p>${cfg().channelUrl ? `<a class="btn" href="${esc(cfg().channelUrl)}" target="_blank" rel="noopener">📣 ${esc(cfg().channelName || 'Official Channel')}</a> ` : ''}
    ${cfg().supportUrl ? `<a class="btn ghost" href="${esc(cfg().supportUrl)}" target="_blank" rel="noopener">💬 Support</a>` : ''}
    ${!cfg().channelUrl && !cfg().supportUrl ? '<span style="color:var(--muted)">Channel/support links are set by admin in Branding — check back soon, or ask in the community.</span>' : ''}</p>`;
  loadCommunity();
  animate();
  if (location.hash) { const el = document.querySelector(location.hash); if (el) setTimeout(() => el.scrollIntoView(), 60); }
}
addEventListener('hashchange', () => { if (location.hash.startsWith('#/')) location.replace('/app' + location.hash); });
main();
