# Growth Base AI website

Plain static site (HTML, CSS, one script). No build step, no framework. Vercel serves it as-is.

| Page | File | URL |
|---|---|---|
| Main website | `index.html` | `/` |
| Industry pages (one per core niche, for Google) | `lead-generation-for-*.html` | `/lead-generation-for-security-companies`, `…-office-furniture-dealers`, `…-av-integrators`, `…-office-movers`, `…-corporate-event-companies` |
| Outreach landing page (no menu, kept out of Google) | `book.html` | `/book` |
| After someone books | `thank-you.html` | `/thank-you` |
| Not found | `404.html` | any bad link |
| Ads and outreach funnel (application → questions → Calendly; kept out of Google) | `grow/index.html` | `/grow` (old `/growth` links redirect) |
| After booking from `/grow` | `grow/thank-you.html` | `/grow/thank-you` |

Shared: `styles.css`, `js/site.js` (booking popup + tracking), `images/`, `favicon.ico`. The `/growth` funnel has its own `css/growth.css` and `js/funnel.js`; its data setup is in `funnel-setup/GROWTH-FUNNEL.md`.

The homepage is the agency site and has **no offer on it** (no guarantee, no meeting count, no prices). The offer and guarantee live only on `/book`, the page outreach links point to.

## Design

The site is for **commercial service and supply companies**: B2B companies that sell services or supplies to other businesses' offices and buildings, with accounts worth $15K+ a year. Not companies selling to homeowners or consumers, staffing, marketing agencies or SaaS. Page copy never lists the niches. The look is office paperwork: opportunity slips on carbon copies, checkboxes, a red BOOKED stamp.

- Fonts: Archivo (narrow and heavy for headlines) and IBM Plex Mono (only for "typed" field values), from Google Fonts.
- Colours (top of `styles.css`): paper `#F4F3EE`, ledger green `#10332B`, canary `#F5E27F`, stamp red `#D4372A`.
- Photos in `images/photos/` are from Unsplash (free for commercial use); `images/photos/CREDITS.txt` lists the sources.
- The slips on the homepage (Opportunity No. 1047, the signal record, the email, the calendar entry) are **examples** and say so on the page. No real companies.
Not deployed (see `.vercelignore`): this README, `funnel-setup/` and `tools/`.

## SEO

- Only `/` and the five industry pages are meant for Google; they are the only pages in `sitemap.xml`. `/book`, `/thank-you`, `/grow` and `/grow/thank-you` are `noindex` on purpose (outreach and ads traffic).
- The industry pages are generated: edit the copy in `tools/make_industry_pages.py`, then run `python3 -I tools/make_industry_pages.py .` It reuses the homepage's header, results, form and footer, so run it again after changing those in `index.html`.
- Each indexable page has a unique title and description, a canonical URL, Open Graph and Twitter tags, and structured data (organization, services, breadcrumbs, FAQ).
- `llms.txt` is a plain summary of the site for AI search tools. Keep its numbers in step with the pages.
- When adding a page for Google: add it to `sitemap.xml`, `llms.txt` and the footer's Industries list.

## Before it goes live

1. **Calendly.** Both funnels use the SS Growth Automation event on purpose (free Calendly plan), so the booking step shows that name.
2. **Lead tracking.** Done (2026-12-21): every page sends to the shared SS Growth main Supabase project. See `funnel-setup/GROWTH-FUNNEL.md`. (`funnel-setup/README.md` and `leads-sheet.gs` are the old Google Sheet option, no longer used.)
3. **Guarantee terms.** `/book` says, in writing:
   - a meeting counts only if it actually happens; no-shows don't count and aren't charged
   - the 90 days start on campaign launch day, after 2–3 weeks of setup and warm-up
   - existing customers, anyone quoted in the last 12 months, competitors, vendors and job seekers don't count
   - prices aren't shown; they're quoted on the call

   The homepage's "terms in plain English" section also promises no shared leads, separate sending domains, approval of every email, and a weekly report. Change the copy in `index.html` and `book.html` if any of that isn't how you run it.
4. **Founder photo.** `images/founder.jpg` is a small event photo. A sharper headshot (at least 1000 px wide) will look much better on the About card.
5. **Video.** No YouTube videos anywhere. Only `/grow` has a video: the self-hosted VSL in `videos/` (see `funnel-setup/GROWTH-FUNNEL.md`).

## Deploy

This folder is the GitHub repo **stxAI223/browthabseai2**. Vercel is connected to it: every push to `main` deploys to **https://www.growthbaseai.com** (the bare `growthbaseai.com` redirects to `www`).

```bash
cd ~/Desktop/"growth base ai"
git add -A
git commit -m "Describe the change"
git push origin main
```

It's live about a minute later. There's no build step; in Vercel the framework is **Other** and the output directory is the repo root.

(The older repo `stxAI223/growthbaseai` is not connected to the domain.)

`vercel.json` turns on clean URLs (`/book` instead of `/book.html`), adds basic security headers, caches images for a week, and redirects `/apply` and `/call` to `/book`.

## Versions

`v1` (git tag) is the first design, aimed at commercial service trades. To look at it: `git checkout v1`, then `git checkout main` to come back.

## Links for outreach

Send people to `/book` with UTM tags so the dashboard shows where each lead came from:

```
https://www.growthbaseai.com/book?utm_source=email&utm_campaign=furniture-austin
https://www.growthbaseai.com/book?utm_source=linkedin
```

## Editing

- Words: edit the HTML files directly.
- Colors and spacing: `styles.css` (the variables at the top).
- Booking questions: `js/site.js`, in the popup template under "booking, step 1". One copy serves both pages. If you add a question, map it onto an existing column of the shared `leads` table (see `funnel-setup/GROWTH-FUNNEL.md`); don't change that project's tables.
- Preview locally: `npx serve .` in this folder, then open the address it prints. Links use paths from the site root (`/styles.css`), so opening the HTML file directly won't load the styles.
