# /growth funnel: data setup

`/growth` and `/growth/thank-you` are a copy of the SS Growth Automation `/grow` funnel, rebranded for Growth Base AI. Behaviour and tracking are the same; the files are `growth/index.html`, `growth/thank-you.html`, `css/growth.css` and `js/funnel.js`.

Until you connect a database, the funnel works (form, questions, Calendly, thank-you page) but **nothing is saved**. Bookings still reach Calendly. People who apply and don't book are lost.

## Connect Supabase (about 5 minutes)

1. Create a **new** Supabase project for Growth Base AI (don't reuse the SS Growth one).
2. **SQL Editor → New query →** paste all of `growth-supabase.sql` → **Run**. It's safe to run again later.
3. **Project Settings → API keys:** copy the **Project URL** and the **publishable** (or anon) key into `supabaseUrl` and `supabaseKey` at the top of `js/funnel.js`. Never use the `service_role` key.
4. Commit and push. Then check it: `select * from funnel_summary;` and `select * from leads order by applied_at desc;`

The tables, views and what each column means are the same as in the SS Growth kit's README.

## Settings in `js/funnel.js`

- `calendly`: currently the same link as the rest of the site, which still shows "SS Growth Automation". Swap in a Growth Base AI event.
- `thankYou`: `/growth/thank-you`.

Optional, paid Calendly plans only: so that bookings made through the "new tab" fallback are counted too, set the event's redirect to `https://www.growthbaseai.com/growth/thank-you` and tick "Pass event details to your redirected page".

## Videos

Put a YouTube ID in `data-youtube=""` on `data-vsl="landing"` (in `growth/index.html`) or `data-vsl="thankyou"` (in `growth/thank-you.html`). Empty means the slot stays hidden.

## Tracking links

```
https://www.growthbaseai.com/growth?utm_source=email&utm_campaign=furniture-austin
https://www.growthbaseai.com/growth?utm_source=linkedin
https://www.growthbaseai.com/growth?ref={{id}}
```
