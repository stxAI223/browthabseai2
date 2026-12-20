# Growth Base AI website

Plain static site (HTML, CSS, one script). No build step, no framework. Vercel serves it as-is.

| Page | File | URL |
|---|---|---|
| Main website | `index.html` | `/` |
| Outreach landing page (no menu, kept out of Google) | `book.html` | `/book` |
| After someone books | `thank-you.html` | `/thank-you` |
| Not found | `404.html` | any bad link |

Shared: `styles.css`, `js/site.js` (booking popup + tracking), `images/`, `favicon.ico`.

The homepage is the agency site and has **no offer on it** (no guarantee, no meeting count, no prices). The offer and guarantee live only on `/book`, the page outreach links point to.

## Design

The look is trade paperwork: work orders on carbon copies, checkboxes, a red BOOKED stamp.

- Fonts: Archivo (narrow and heavy for headlines) and IBM Plex Mono (only for "typed" field values), from Google Fonts.
- Colours (top of `styles.css`): paper `#F4F3EE`, ledger green `#10332B`, canary `#F5E27F`, stamp red `#D4372A`.
- Photos in `images/photos/` are from Unsplash (free for commercial use); `images/photos/CREDITS.txt` lists the sources.
- The work orders on the homepage (No. 1047, the prospect record, the email, the calendar entry) are **examples** and say so on the page. They use roles and building types, not real companies.
Not deployed (see `.vercelignore`): this README and `funnel-setup/` (the Google Sheet script).

## Before it goes live

1. **Calendly.** `js/site.js` → `CONFIG.calendly` still points at the SS Growth Automation event, so the booking step shows that name. Make a new Calendly event (e.g. "Growth Base AI – Strategy Call", 30 min) and paste its link there.
2. **Email.** The footer, the thank-you page and the structured data use `salvador@ssgrowthautomation.com`. Swap it once you have a growthbaseai.com inbox (search for `ssgrowthautomation`).
3. **Lead tracking.** Follow `funnel-setup/README.md` (about 3 minutes), then paste the web-app URL into `CONFIG.endpoint` in `js/site.js`. Until then, bookings still work but nothing reaches the sheet.
4. **Guarantee terms.** `/book` says, in writing:
   - a meeting counts only if it actually happens; no-shows don't count and aren't charged
   - the 90 days start on campaign launch day, after 2–3 weeks of setup and warm-up
   - existing customers, anyone quoted in the last 12 months, competitors, vendors and job seekers don't count
   - prices aren't shown; they're quoted on the call

   The homepage's "terms in plain English" section also promises no shared leads, separate sending domains, approval of every email, and a weekly report. Change the copy in `index.html` and `book.html` if any of that isn't how you run it.
5. **Founder photo.** `images/founder.jpg` is a small event photo. A sharper headshot (at least 1000 px wide) will look much better on the About card.
6. **Video (optional).** Paste a YouTube link or id into `data-youtube=""` in `book.html` (before booking) and/or `thank-you.html` (after booking). The video block stays hidden until you do.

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

## Links for outreach

Send people to `/book` with UTM tags so the sheet shows where each lead came from:

```
https://www.growthbaseai.com/book?utm_source=email&utm_campaign=hvac-dallas
https://www.growthbaseai.com/book?utm_source=linkedin
```

## Editing

- Words: edit the HTML files directly.
- Colors and spacing: `styles.css` (the variables at the top).
- Booking questions: `js/site.js`, in the popup template under "booking, step 1". One copy serves both pages. If you add or rename a question, add the same column to `LEAD_HEADERS` in `funnel-setup/leads-sheet.gs`.
- Preview locally: `npx serve .` in this folder, then open the address it prints. Links use paths from the site root (`/styles.css`), so opening the HTML file directly won't load the styles.
