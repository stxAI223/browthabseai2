# /growth funnel: data setup

`/growth` and `/growth/thank-you` are a copy of the SS Growth Automation `/grow` funnel, rebranded for Growth Base AI. Behaviour and tracking are the same; the files are `growth/index.html`, `growth/thank-you.html`, `css/growth.css` and `js/funnel.js`.

**Connected (2026-12-20)** to the Supabase project **Growth Base AI** (`ezduddodxtycdxxvehxp`, us-west-2, free plan), kept separate from the SS Growth Automation project so their reports don't mix. `growth-supabase.sql` is already applied there; run it again only on a fresh project.

See your leads in Supabase → Table Editor → `leads`, or in the SQL Editor:

```sql
select * from funnel_summary;
select * from leads order by applied_at desc;
select * from leads_by_source;
```

The page holds only the publishable key, which can call `track()` and nothing else: it cannot read leads. Never put the secret / service_role key in the site.

## Settings in `js/funnel.js`

- `calendly`: shared with SS Growth Automation on purpose (free Calendly plan), so the calendar shows that name.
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
