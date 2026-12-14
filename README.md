# Rao & Sapru Films: website

A cinematic, portfolio-first website for Rao & Sapru Films Pvt. Ltd.

**Stack:** Next.js 16 (App Router, TypeScript), Chakra UI, CSS Modules with design tokens, GSAP + ScrollTrigger (reveals, text zoom, pinning) and Lenis (smooth scrolling).

## Setup

```bash
npm install
cp .env.example .env.local   # fill in values, see below
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm test` | Enquiry validation tests (`node --test`) |

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical URLs, sitemap, Open Graph |
| `CMS_URL` | for the form | Backend address; enquiries are saved to the admin panel's Leads |
| `SITE_API_KEY` | for the form | Same value as `SITE_API_KEY` in `server/.env` |

Enquiries go only to the backend (admin panel → Leads); nothing is emailed. Without both variables, `/api/contact` validates the enquiry and then returns `503` with a "please try again" message. It never pretends a message was sent.

## Admin panel & backend (`server/` + `admin/`)

Content is edited in the admin panel, stored in MongoDB, and pulled into the website at build time.

| Part | Tech | Runs on |
| --- | --- | --- |
| Website | Next.js (this folder) | Hostinger VPS (Docker) |
| API | Node + Express + MongoDB (Mongoose), `server/` | Hostinger VPS (Docker) |
| Admin panel | React + Vite, `admin/` (served by the API at `/data-admin`) | **`https://www.raoandsapru.com/data-admin`** |
| Database | MongoDB Atlas (free M0 is enough to start) | Atlas |

**Sidebar** is grouped by the part of the website it changes: **Home Page** (new release videos, Films/Music/Talents cards, promo videos), **Films** (films/story, commercials, cast), **Music** (all songs, love, dance, devotional, Punjabi shabad/gurbani, live events), **Talents** (actors, singers, lyric writers, composers) and **About & General** (team, awards, milestones, social links).

**What the admin manages:** films, music, promos (all "Films & Music" projects, each with its detail page: poster, about, credits/cast, trailer, songs, shots), the new release video, the two home page cards, actors & actresses, singers, Meet the Team, social links (incl. custom networks with their own icon/colour), awards and milestones. Plus **Leads** (contact form enquiries, tabbed by enquiry type), **Dashboard** analytics (page views, unique visitors, crawler visits incl. Google/Bing/AI crawlers, top pages, referrers, countries) and **Admins** (add/remove admins).

**Accounts:** sign up needs email + password + the **admin access key** (`ADMIN_ACCESS_KEY`); log in needs only email + password. Admins can also add other admins from the Admins page.

**How edits reach the website:** press **Publish to website** in the admin. The website reads `CMS_URL/api/content` at run time and keeps it cached (`getCms()` in `src/data/cmsContent.ts`, tag `cms`); Publish calls the website's `/api/revalidate` (the API's `WEBSITE_URL`, key `SITE_API_KEY`), which drops that cache, and the admin then opens every page once with a progress bar. No rebuild: it takes seconds. Without `WEBSITE_URL` Publish falls back to a full rebuild (deploy hook or `deploy/publish-watcher.sh`). **All content lives in the admin** (projects, singers, actors, lyric writers, composers, team, awards, milestones, services, journey stories, divisions, company info and page texts); the website code has none of its own. The admin's starting data is `server/seed/content.json` (`npm run seed` fills empty sections and missing fields, never overwriting edits). The build's `scripts/pull-content.mjs` still saves a snapshot to `src/data/cms.json` (git-ignored), used when the API can't be reached. Leads and analytics are live (no publish needed).

### First-time setup
Production runs entirely on the Hostinger VPS (KVM 2) (website + API/admin + HTTPS, MongoDB Atlas): follow
**[docs/DEPLOY-HOSTINGER.md](docs/DEPLOY-HOSTINGER.md)**, including the GoDaddy DNS switch. On the VPS the admin's
**Publish** button updates the website at once (`WEBSITE_URL=http://web:3000` in `deploy/docker-compose.yml`).

### Local development
```bash
cd server && npm i && cp .env.example .env   # MONGODB_URI can be a local MongoDB
npm run seed && npm run dev                  # API + built admin on http://localhost:4000/data-admin
cd ../admin && npm i && npm run dev          # admin with hot reload on http://localhost:5173/data-admin
```
Add `CMS_URL=http://localhost:4000` and `SITE_API_KEY` to the website's `.env.local` to use it from `npm run dev`.
`cd server && npm test` runs the validation tests.

## Where to edit content

| What | File |
| --- | --- |
| Brand name, logo, home "New Release" video, navigation | `src/config/site.ts` |
| Phone numbers, emails, address, socials | `src/config/site.ts` (`contact`, `socials`) |
| Portfolio projects and categories | `src/data/projects.ts` |
| Hero copy, intro, founders, services, stats, awards, clients, timeline | `src/data/content.ts` |
| Enquiry types and form validation | `src/lib/enquiry.ts` |
| Colours, type scale, spacing (design tokens) | `src/app/globals.css` (`:root`) |
| Legacy URL redirects | `next.config.ts` |

Sections with no approved data (awards, clients, timeline, impact stats) stay hidden until data is added and, for stats, `impact.approved` is set to `true`. Anything still unapproved shows a dashed **pending** label so it can't slip into launch unnoticed. Before launch, search the built site for `pending`.

### Adding a project
Add an object to `projects` in `src/data/projects.ts`. Put images in `public/work/<slug>/` (or a CDN; add its host to `images.remotePatterns` in `next.config.ts`). The detail page, sitemap entry and filter all update automatically. The structure maps 1:1 to a headless CMS collection if one is chosen later.

### Changing the home page "Our New Release" video
Set `site.newRelease.youtubeId` (the part after `?v=` in the YouTube URL) and `title` in `src/config/site.ts`. The poster frame loads from YouTube; the player itself only loads when a visitor presses play.

### Films vs RSF Music
`/films` and `/music` list projects by category; which categories belong to which is set in `divisions` at the bottom of `src/data/projects.ts`.

### Scroll text zoom
Used on Home (`Our / Films & / Music`), Films (`Big / Screen / Stories`), RSF Music (`Hits / On / Repeat`) and Commercials (`Brief / To / Screen`), e.g. `<TextZoom lines={["Our", "Films &", "Mus[i]c"]} color="#f5f1e9" />`. The bracketed letter is the one the camera flies into (keep it out of the outlined middle line); `color` must equal the next section's background. Optional `zoom` (default 50) sets the final scale and `distance={{ desktop: 220, mobile: 130 }}` the pinned scroll length in % of the viewport height.

### Header menus
`divisionNav` in `src/config/site.ts`. Inside `/films` the header shows Films, About, Journey, Commercial, Talent, Contact Us; inside `/music` it shows Music instead of Films. Shared pages keep the menu of the section the visitor came from. The home page has no header on its first screen; it slides in once the visitor scrolls past the landing.

## Performance and accessibility notes
- The film-reel cursor appears only with a mouse/trackpad and no reduced-motion preference; touch and reduced-motion users keep the system cursor.
- Reveals use transform/opacity only and are disabled under `prefers-reduced-motion`.
- Images go through `next/image` (AVIF/WebP, responsive `sizes`).
- Skip link, landmarks, one `h1` per page, visible gold focus ring, 24px+ targets, `aria-pressed` filters, live-region form errors.

## Deployment
Any Node 20+ host that supports Next.js (Vercel recommended). Set the env vars, then deploy. Note: the contact rate limiter is in memory (per instance). On serverless or multi-instance hosting, replace it with a shared store (e.g. Upstash Redis) or put Cloudflare Turnstile in front.

See also: `CONTENT_NEEDED.md`, `docs/SEO_REDIRECTS.md`, `docs/QA.md`.
