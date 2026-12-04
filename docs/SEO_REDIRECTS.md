# SEO and redirect checklist

## Implemented
- Unique `<title>` and meta description per route; title template `%s | Rao & Sapru Films`
- Canonical URL on every page (`alternates.canonical`, base from `NEXT_PUBLIC_SITE_URL`)
- Open Graph + Twitter card metadata (site-wide, plus per project)
- `/sitemap.xml` (static pages + every project) and `/robots.txt` (disallows `/api/`)
- `Organization` JSON-LD with only verified fields (name, URL, logo, founders)
- One `h1` per page, semantic sections, breadcrumb nav on project pages
- Clean project URLs: `/work/<slug>`

## Not yet done (needs content)
- [ ] OG share image (1200×630)
- [ ] `VideoObject` structured data: only once real video files, thumbnails, upload dates and descriptions exist
- [ ] Descriptive alt text for real images (placeholders are labelled as such)
- [ ] Submit sitemap in Google Search Console after launch

## Legacy URL map (301, in `next.config.ts`)

| Old URL | New URL | Status |
| --- | --- | --- |
| `/bio` | `/about` | ✅ live |
| `/about-3` (Projects) | `/about` | ✅ live |
| `/team-3-1` (Feature Films) | `/work?category=feature-films` | ✅ live |
| `/team-3` (Feature Films Songs) | `/work?category=music-videos` | ✅ live |
| `/about-3-1` (Live Events) | `/work?category=live-events` | ✅ live |
| `/projects-6` (Promo Videos) | `/work?category=promo` | ✅ live |
| `/s-projects-side-by-side` (Our Journey) | `/journey` | ✅ live |
| `/s-projects-side-by-side-2` (RSF Music / talent) | `/talent` | ✅ live |
| `/projects-7` (YouTube) | `/work` | ✅ live |
| `/blog`, `/post/<slug>` | `/journey` | ✅ live (the only post was generic filler, not ported) |
| `/p-r-i-v-a-c-y-p-o-l-i-c-y` | `/privacy` | ✅ live |
| "COMMERCIAL" nav item | `/` | no redirect needed: it was the old home page |
| "CONTACT" nav item | n/a | the old site had no contact page; its CONTACT link pointed back to the current page |

All 13 public URLs were confirmed by crawling the live site on 4 Dec 2026. Before launch, cross-check against Search Console for any old URLs that still get traffic.
