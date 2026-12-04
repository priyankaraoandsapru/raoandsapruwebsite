# QA summary (4 Dec 2026)

## Commands run (all passing)
| Command | Result |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | 3/3 pass (enquiry validation) |
| `npm run build` | Success; all pages static, `/api/contact` dynamic, project pages prerendered |

## Browser checks (production build, Playwright/Chromium)
- 10 routes × 6 widths (360, 390, 768, 1024, 1440, 1920): **no horizontal overflow**, exactly one `h1` per page, **no interactive target under 24px**
- Portfolio filters: work by click and keyboard, sync to `?category=`, announce the result count, show the empty state for categories with no projects
- Mobile menu: opens, `aria-expanded` updates, closes on navigation and on Escape
- Legacy redirects: `/bio` → `/about` (308/permanent) and others confirmed
- `/sitemap.xml`: 14 URLs; `/robots.txt` present
- `/api/contact`: invalid payload → 422 with field errors; valid payload without email configured → 503 with an honest message
- Console: no errors apart from intentional 404/422/503 test requests. One upstream warning: `THREE.Clock deprecated`, emitted inside React Three Fiber, harmless

## Issues found and fixed during QA
- 3D reel was clipped at the canvas edge on desktop → canvas made full-width, reel offset
- Contact page overflowed 14–26px at 360/390 → replaced with a responsive split layout
- Inline links and consent checkbox were under 24px → enlarged

## Not yet tested
- Lighthouse / Core Web Vitals field data (run on the deployed URL)
- Real iOS Safari and Android devices; Firefox and Safari desktop
- Screen-reader pass (NVDA/VoiceOver)
- Real email delivery (needs Resend keys)
- Showreel video path (no approved video yet)
- Scroll reveals hide below-the-fold content until JS runs; with JS disabled those sections stay invisible. Acceptable for now. If no-JS support matters, switch `Reveal` to CSS scroll-driven animations.
