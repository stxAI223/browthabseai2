# /grow funnel: data setup

`/growth` and `/grow/thank-you` are a copy of the SS Growth Automation `/grow` funnel, rebranded for Growth Base AI. Behaviour and tracking are the same; the files are `growth/index.html`, `growth/thank-you.html`, `css/growth.css` and `js/funnel.js`.

**Connected (2026-12-21)** to the **SS Growth main** Supabase project (`tiuebyokvwzcygpwiojt`): one database for both businesses. `/grow` (`js/funnel.js`) and every other page's booking popup (`js/site.js`: home, `/book`, industry pages) send there through its `track(jsonb)` function, which comes from the same kit as `growth-supabase.sql` (its helpers are named `_ssg_*`). Don't run `growth-supabase.sql` on that project; it already has everything. That project also copies applicants into `people` automatically.

How the dashboard tells the two sites apart: every event carries the full page URL in `data.url` (host `www.growthbaseai.com`), and each lead keeps its first `landing_url`. Growth Base AI's `page` labels are `growth` (/grow), `thank-you` (/grow/thank-you and /thank-you), `home`, `book` and the industry pages' labels.

Main-site popup answers go into existing `leads` columns: company website → `website`, "What do you want to talk about?" → `automate_first`, the industry page it was sent from → `business`.

**Your own visits:** open any page once with `?notrack=1` (e.g. `https://www.growthbaseai.com/?notrack=1`) on each browser you use, and that browser stops sending anything. `?notrack=0` turns it back on.

The old **Growth Base AI** project (`ezduddodxtycdxxvehxp`) is no longer written to. It's kept as a backup for now; it's free-plan, so it may pause after a week without traffic.

See your leads in Supabase → Table Editor → `leads`, or in the SQL Editor:

```sql
select * from funnel_summary;
select * from leads order by applied_at desc;
select * from leads_by_source;
```

The page holds only the publishable key, which can call `track()` and nothing else: it cannot read leads. Never put the secret / service_role key in the site.

## Settings in `js/funnel.js`

- `calendly`: shared with SS Growth Automation on purpose (free Calendly plan), so the calendar shows that name.
- `thankYou`: `/grow/thank-you`.

Optional, paid Calendly plans only: so that bookings made through the "new tab" fallback are counted too, set the event's redirect to `https://www.growthbaseai.com/grow/thank-you` and tick "Pass event details to your redirected page".

## Videos

The `/grow` landing page has a self-hosted video (no YouTube): `videos/vsl-v2.mp4` (H.264 1080p, faststart) with cover `videos/vsl-v2-poster.jpg`, set on the `.vsl` div's `data-src` / `data-poster` / `data-length`. Plays, 25/50/75/95% progress, pauses and completes are tracked, and the furthest point watched is saved on the lead (`vsl_watched_pct`). To swap the video, upload a new file under a new name and change `data-src`. The thank-you page has no video.

## Tracking links

```
https://www.growthbaseai.com/grow?utm_source=email&utm_campaign=furniture-austin
https://www.growthbaseai.com/grow?utm_source=linkedin
https://www.growthbaseai.com/grow?ref={{id}}
```
