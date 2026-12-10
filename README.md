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
| `RESEND_API_KEY` | for the form | Resend API key, server-only |
| `CONTACT_TO_EMAIL` | for the form | Approved recipient(s), comma-separated |
| `CONTACT_FROM_EMAIL` | for the form | Sender on a domain verified in Resend |

Without the three form variables, `/api/contact` validates the enquiry and then returns `503` with a message telling visitors to email or call. It never pretends a message was sent.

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
