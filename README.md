# DevX AutoPost v1.4.0 — by Dev X Sabbir

Phase 1+2+3 of Sabbir's own social-automation tool. Same *systems* as the reference
tool (observed read-only), 100% original code, different style/branding.
Zero dependencies — runs anywhere Node 18+ runs.

## v1.4.0 — Main site
- `/` is now the public main site (animated hero, live numbers from the real
  database, one-click section, community preview, all tools by category,
  how-it-works, pricing from admin plans, FAQ, footer pages
  About/Privacy/Terms/Disclaimer/Contact). Original texts/design, slate+emerald.
- App moved to `/app` (login/signup/forgot/Google there); admin stays `/admin`.
  Old `/#/...` bookmarks redirect to `/app#/...`; tool cards open the real tool
  after login (intended page is remembered).
- Public APIs: `GET /api/public/site` (stats+plans+branding+tools),
  `GET /api/public/stats`, `GET /api/community-public`.
- Branding (channel/support/buy links, announcement, maintenance) set in
  Admin Panel applies to the main site live. Opening root `index.html` shows a
  landing preview + START instructions and auto-opens when the server is up.

## Run locally
**Windows: double-click `START.bat`** (green window, opens browser automatically).
Mac/Linux: `./start.sh`. Or manually:
```bash
npm start          # http://localhost:4173  (PORT env to change)
```
Opening `index.html` directly shows start instructions (the tool needs the server).
Reel/editor MP4 rendering needs `ffmpeg` on the host (present on most Linux/VPS;
on Windows install ffmpeg and add to PATH — without it, render shows an honest error).
First registered user becomes **admin** automatically. Data is stored in
`data/db.json` (created at runtime; tokens/keys AES-256-GCM encrypted with a
local key file in `data/.local-key`, mode 600 — never commit `data/`).

## Environment variables (names only)
| Name | Purpose |
|---|---|
| `PORT` | HTTP port (default 4173) |
| `ENCRYPTION_KEY` | Secret used to derive the AES key for tokens/API keys (set this in production!) |
| `DATA_DIR` | Where `db.json` lives (default `./data`) |

## What works in Phase 1
- Auth (scrypt-hashed passwords, session cookie), profile, timezone (default Asia/Dhaka), password change, delete account
- Dashboard stats, limits, get-started checklist, accounts grid
- Plans engine: Free ($0, 3 accounts/platform, 4 blogs, 3 automations/tool, ads slot) / Basic ($5, 10) / Pro ($10, 20); admin changes user plans
- Accounts connect for 10 platforms (tokens encrypted, masked); Facebook Page + Telegram post **directly via official APIs** incl. Facebook first comment; other platforms queue as honest `ready` status until their OAuth app (Phase 2) — never fake "sent"
- Gemini key pool: up to 10 keys, tested against Google, masked, rotation model → key, daily-reset display
- Sources: Blogger (public feed), WordPress (REST), RSS — article lists, next-unused tracking
- Traffic Gainer: next article → Gemini reel script/caption (Bangla/English/Hindi…, 15/20/30s, reel kinds) → Facebook post + first comment with article link → article marked used; skip/refresh; automation reels/day, 09:00–21:00 random window
- Blog/website automation + Auto Post (AI topics / RSS kinds), 08:00–22:00 window option
- Scheduler (every minute): random slots inside window in user timezone, queue, retry ×3 with backoff, posts log entry for every run
- New Post composer, Posts log with status/platform/search filters + retry, Notifications
- Admin panel: users, plan assignment, branding name, announcement

## Honest limits (Phase 2/3)
- Reel *video rendering* (voice + vertical MP4) is not in Phase 1: Traffic Gainer
  produces the AI script/caption and posts it with the article link + first
  comment. Rendering engine = Phase 2.
- Instagram/X/Threads/Pinterest/TikTok/YouTube/Dailymotion/Bluesky direct
  posting needs each platform's OAuth app + review; tokens can already be
  stored, posts queue as `ready`.
- Blogger private-blog Google OAuth connect = Phase 2 (public feed works now).

## Deploy (Vercel + Supabase path)
v1 uses a JSON file store — good for local/PC/VPS/single-instance hosting.
For Vercel serverless, move storage to Supabase:
1. Create Supabase project; run the SQL below.
2. Set env: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ENCRYPTION_KEY` in Vercel.
3. Replace the store functions in `server.js` (`loadDb/saveDb` + collection
   access) with Supabase queries — table shapes mirror the JSON collections.
4. Vercel: import repo, framework "Other", start command `node server.js`
   (or run on any Node host / Render / Railway as-is with a persistent disk
   for `DATA_DIR` — simplest live option for v1).

```sql
create table users (id uuid primary key, name text, email text unique,
  password_hash text, plan text default 'free', role text default 'user',
  timezone text default 'Asia/Dhaka', created_at timestamptz default now());
create table accounts (id uuid primary key, user_id uuid references users,
  platform text, label text, meta jsonb, enc_token text, created_at timestamptz default now());
create table gemini_keys (id uuid primary key, user_id uuid references users,
  enc text, tested_ok boolean, uses int default 0, last_used_at timestamptz);
create table sources (id uuid primary key, user_id uuid references users,
  kind text, name text, url text, feed_url text, username text, enc_app_password text);
create table automations (id uuid primary key, user_id uuid references users,
  type text, name text, source_id uuid, account_id uuid, config jsonb,
  active boolean default true, slots jsonb, done_slots jsonb, last_run_at timestamptz);
create table posts (id uuid primary key, user_id uuid references users,
  account_id uuid, platform text, text text, link text, first_comment text,
  status text, note text, attempts int default 0, source text,
  created_at timestamptz default now(), sent_at timestamptz);
create table notifications (id uuid primary key, user_id uuid references users,
  title text, body text, read boolean default false, at timestamptz default now());
create table used_articles (user_id uuid, article_id text, via text, at timestamptz default now());
```

## Facebook Page token guide
developers.facebook.com → create app → Graph API Explorer → select your Page →
generate Page access token with `pages_manage_posts` + `pages_manage_engagement`
(first comment). Paste token + Page ID in Accounts → facebook.
Note: tokens from Explorer are short-lived; use a long-lived Page token for
automations. App review may be required to post for other people's Pages.

## Test checklist
- [ ] Signup (first user = admin), login, logout
- [ ] Add Gemini key → shows Working + masked
- [ ] Connect Blogger source (e.g. your blogspot) → Traffic Gainer shows next article
- [ ] Connect Facebook Page token + Page ID → New Post → check Page + first comment
- [ ] Create Traffic automation → Run now → Posts Log shows result
- [ ] Admin: change a user plan, set announcement


## Phase 2 (v1.1.0) added
Trending (live Google Trends RSS, country code), Branding templates, Video
Automation, Shorts Maker, Insta/FB Carousel, News Maker, Quiz Maker,
Pin Blogger, Alpha Blogging article orders, reel MP4 rendering via ffmpeg
(720x1280, silent track), video/carousel/news/quiz/threads automations.

## Phase 3 (v1.2.0) added
Prompts Content, Faceless Studio, Shorts Generator, Audio Maker, Music
Scripts, Scripts Maker, Voice Maker, Pinterest Prompts, Bee TikTok, Video
Translator, Bilibili planner, Emulator Free, Video Editor (ratio/text/MP4
export), Threads Grow, Pin Affiliate, Pin Maker, Keyword Research (live
Google suggestions), AEO Checker (real page analysis), Community directory.
All tools: real forms, plan/daily limits, job queue + log, Gemini via user
key pool, honest template output when no key, no fake success.

## v1.3.0 — Admin Control Center + Online Update
- Admin Panel: open `/admin` (separate lamp login). First time: set your admin password there (stored hashed, never in code). VIP sidebar: Main / Control Center / System, CONNECTED status.
- Full control: Dashboard stats; Users (search, plan, block/unblock, role, delete, last login); Site Control (maintenance ON/OFF + message, registration ON/OFF); Tools Control (every tool ON/OFF); Plans & Limits editor; Branding online (brand, logo, official channel, support/buy links, announcement — live on user site); Broadcast to all users (with delete); Logs (system/errors/posts/automations).
- Online Update: Admin → Online Update → publish latest version/message/download link. Users see "New update available / Update Now / Later" after login only. Or upload a full update ZIP: server backs up current app files into `data/backups/`, keeps `data/` intact, applies, then restart the server.
- Root `index.html`: shows the real login UI; if the server is running it auto-opens http://localhost:4173, otherwise it waits and retries every 2s after you double-click START.bat.

## v1.3.1 — Google login, forgot password, card alignment

### Continue with Google (user login)
Button is on the user login page. It works only after the admin saves a Google
OAuth Client ID + Client Secret in **Admin Panel → Settings → Continue with Google**.
Until then the button honestly says Google login is not configured (no fake login).
New Google users are auto-created on the Free plan; an existing email account is
linked to Google automatically.

Get the credentials (free, names only — never share the secret value):
1. console.cloud.google.com → create/select a project.
2. APIs & Services → OAuth consent screen → External → app name + support email.
   While the app is in "Testing", add your users as test users; publish for everyone.
3. APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.
4. Authorized redirect URI (exact): `https://YOUR-SITE/api/auth/google/callback`
   (the Admin Settings page shows the exact URI for the current address).
5. Paste Client ID + Client Secret in Admin Panel → Settings and Save.
   Set **Site URL** there too when deployed, so redirect/reset links use the public address.

### Forgot password
"Forgot password?" on the user login page creates a one-time reset link (valid 1 hour).
- With SMTP configured (Admin Panel → Settings → Email / SMTP), the link is emailed.
  Gmail: host `smtp.gmail.com`, port `587`, username = your Gmail, password = an
  **App password** (needs 2-Step Verification; myaccount.google.com/apppasswords).
- Without SMTP, the reset link appears in **Admin Panel → Users** (pending reset links)
  and in **Logs**, so the admin can send it manually. The user sees an honest message.

### Also in v1.3.1
- All Tools cards are equal height per row with the Open button pinned to the bottom
  (same position on every card, desktop + mobile); other card grids aligned the same way.
- Admin Panel option removed from the user dashboard sidebar — admin is only at `/admin`.

## v1.5.0 changes (Sabbir fix list 2026-12-27)
- Hero first card is now a round animated logo card (logo ring rotates, DX stays upright) — no reel card.
- Clean white + slight yellow background on BOTH main site and app (same style, no blur).
- Moving platform marquee removed — static platform row.
- App right rail: YouTube channel + Subscribe (direct to YouTube) + videos.
  Admin Panel → Branding → "YouTube right rail": channel name/link + videos
  (one per line: `Title | YouTube link`). Default: The StoryVerse.
- Connect social accounts: small beautiful cards — rotating platform logo,
  name (e.g. Facebook Page), status, Connect button. Card-based layout throughout.
- Mobile sidebar: tap outside closes; Back closes the sidebar first.
- Animations everywhere: button hover/click, card hover/entrance, sidebar
  button animation, cursor glow on desktop. Transform/opacity only, so
  mobile stays smooth with no lag. Reduced-motion is respected.
- Push notifications (Web Push / VAPID): after login the browser asks once
  (on first tap), then posts/broadcasts/updates push to phone/browser.
  In-app notifications stay as before. No extra button.
  NOTE: push needs HTTPS on the live site (localhost works for Chrome testing).
  VAPID keys are created automatically and stored encrypted — nothing to set up.

## v1.5.1 changes (every tool working, 2026-12-27)
- Built-in generator: ALL 23 AI tools now produce real usable output even with
  NO Gemini key (scripts, carousels, quiz, article, pins, SSML...). With a
  working Gemini key they use full AI; with a bad key they fall back honestly.
- Automations (AI post, video, carousel, quiz, news, Threads, Pin Blogger,
  Traffic Gainer) also work without a key — no placeholder text is ever posted.
- Live Numbers: one long card with small stat cards (members, articles, posts,
  videos, community, countries, blogs, accounts), count-up + entrance + hover.
  Admin Panel → Branding → "Live Numbers — starting base": display = base +
  real database count, never decreases. Default base 0 (real counts only).
- Country field in user Settings (drives the countries count).
- Tool output: Copy + Download .txt. Required-field validation on server.
- Other platforms (X etc.): ready post + one-click share link, never fake-sent.
- START.bat: if already running, opens browser instead of port error.
