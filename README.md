# Rao & Sapru Films: website

A cinematic, portfolio-first website for Rao & Sapru Films Pvt. Ltd.

**Stack:** Next.js 16 (App Router, TypeScript), CSS Modules with design tokens, Motion for React (reveals), Three.js + React Three Fiber (one lazy-loaded 3D emblem in the hero).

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
| Brand name, logo, showreel files, navigation | `src/config/site.ts` |
| Phone numbers, emails, address, socials | `src/config/site.ts` (`contact`, `socials`) |
| Portfolio projects and categories | `src/data/projects.ts` |
| Hero copy, intro, founders, services, stats, awards, clients, timeline | `src/data/content.ts` |
| Enquiry types and form validation | `src/lib/enquiry.ts` |
| Colours, type scale, spacing (design tokens) | `src/app/globals.css` (`:root`) |
| Legacy URL redirects | `next.config.ts` |

Sections with no approved data (awards, clients, timeline, impact stats) stay hidden until data is added and, for stats, `impact.approved` is set to `true`. Anything still unapproved shows a dashed **pending** label so it can't slip into launch unnoticed. Before launch, search the built site for `pending`.

### Adding a project
Add an object to `projects` in `src/data/projects.ts`. Put images in `public/work/<slug>/` (or a CDN; add its host to `images.remotePatterns` in `next.config.ts`). The detail page, sitemap entry and filter all update automatically. The structure maps 1:1 to a headless CMS collection if one is chosen later.

### Adding the showreel
Export a compressed MP4 (H.264) and a WebM (VP9/AV1), ideally under 8 MB each, plus a poster JPG/AVIF. Put them in `public/media/` and set `site.showreel` in `src/config/site.ts`. The video is always muted, has controls, never autoplays under reduced motion, and replaces the 3D emblem.

## Performance and accessibility notes
- 3D loads only on desktop with a fine pointer, 4+ CPU cores and no reduced-motion preference. It's dynamically imported after idle, so mobile and other routes never download Three.js. Otherwise a static CSS ring is shown.
- Reveals use transform/opacity only and are disabled under `prefers-reduced-motion`.
- Images go through `next/image` (AVIF/WebP, responsive `sizes`).
- Skip link, landmarks, one `h1` per page, visible gold focus ring, 24px+ targets, `aria-pressed` filters, live-region form errors.

## Deployment
Any Node 20+ host that supports Next.js (Vercel recommended). Set the env vars, then deploy. Note: the contact rate limiter is in memory (per instance). On serverless or multi-instance hosting, replace it with a shared store (e.g. Upstash Redis) or put Cloudflare Turnstile in front.

See also: `CONTENT_NEEDED.md`, `docs/SEO_REDIRECTS.md`, `docs/QA.md`.
