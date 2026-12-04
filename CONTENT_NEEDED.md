# Content needed before launch

Nothing below has been invented. Each item is either missing or was copied from the old public website and still needs the company's sign-off.

## Brand
- [ ] **Logo master**: SVG or high-resolution transparent PNG. Current file `public/brand/logo-temp.png` is 124×124 px, extracted from the brief.
- [ ] **Confirm this is the right logo.** The supplied mark reads "रावसप्रू" with the tagline **"The Divine Corner"**. Is that the current company logo, and should the tagline appear?
- [ ] Hero headline "Stories That Stay." is draft copy (`src/data/content.ts` → `hero`).

## Media
- [ ] Showreel / hero video (MP4 + WebM + poster), with rights cleared
- [ ] Captions/transcript for the showreel and any project videos
- [ ] Approved key art / stills for every project (16:9 and 4:5 crops)
- [ ] Founder portraits for Radhika Rao and Vinay Sapru
- [ ] Open Graph share image (1200×630)

## Facts to confirm (from the old site; currently hidden or marked pending)
- [ ] "4 feature films" and "over 200 songs, song videos, TV commercials, events and multi-camera shoots": exact wording. Then set `impact.approved = true`.
- [ ] "Making chart topping videos since 1990": wording and date
- [ ] Services list (`src/data/content.ts` → `services`): which are actively offered?

## Portfolio (`src/data/projects.ts`)
For each project: official title, category, year, the company's role (produced / directed / songs …), synopsis, credits, release status, official trailer/video URL, approved images.
- [ ] Yaariyan 2 (2023)
- [ ] Sanam Teri Kasam (2016)
- [ ] I Love NY (2015)
- [ ] Lucky: No Time for Love (2005)
- [ ] Maine Payal Hai Chhankai: category/year (listed under music videos as a guess, based on the awards mention)
- [ ] Kanta Laga: as above
- [ ] Yaad Piya Ki Aane Lagi: as above
- [ ] Gabbar Mix: as above
- [ ] Music videos, TV commercials, corporate films, live events and promo videos: none are listed yet, so those filters show an empty state

## People and recognition
- [ ] Approved biographies for both founders
- [ ] Creative philosophy copy (About page)
- [ ] Awards list: award name, awarding body, category, year, work (the old Bio page mentions awards for Maine Payal Hai Chhankai, Kanta Laga, Yaad Piya Ki Aane Lagi and Gabbar Mix, without verifiable detail)
- [ ] Verified milestones for the timeline
- [ ] Client/partner logos **with permission to display**

## Talent / Journal (not built into navigation yet)
- [ ] Current artist roster **and** confirmation of management/representation, kept separate from past collaborators. A Talent section will be added only once this is confirmed.
- [ ] Will anyone maintain a Journal/News section? If not, it stays out.

## Contact and legal
- [ ] Which phone numbers and emails go public: currently +91 77770 84537, +91 98200 34537, raoandsapru2016@gmail.com, vinayasapru@gmail.com, radhikaj.rao25@gmail.com. Then set `contact.approved = true`.
- [ ] Office address (and whether to show a map)
- [ ] Official YouTube / Instagram / Facebook URLs
- [ ] Recipient address for form enquiries + email provider account (see README)
- [ ] Privacy policy: legal review; retention period, processors, cookies/analytics decision
- [ ] Analytics: which tool, and whether a consent banner is needed
