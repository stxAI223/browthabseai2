# Funnel data → Google Sheet

This is where the booking form sends its data. The folder is **not** part of the website: `.vercelignore` keeps it from being deployed.

## One-time setup (about 3 minutes)

1. Go to sheets.new and name the sheet something like **Growth Base AI – Funnel**.
2. **Extensions → Apps Script.** Delete what's in the editor, paste all of `leads-sheet.gs`, and press **Save**.
3. In the toolbar's function dropdown pick **setup**, then press **Run**. Google asks you to allow access to the sheet: allow it. It may say "Google hasn't verified this app". That's normal for your own script: **Advanced → Go to project**.
4. **Deploy → New deployment →** gear icon **→ Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
5. Paste that URL into `endpoint` in `CONFIG` at the top of `js/site.js`, then redeploy the site.

Until step 5 is done the site still works. Bookings still go through Calendly, but nothing reaches the sheet.

## What you get

| Tab | What's in it |
|---|---|
| **Funnel** | Visitors → started the form → applied → answered the questions → booked, with % for each, plus applicants by source. Updates itself. |
| **Leads** | One row per person who applied: name, email, phone, website, trade, service area, revenue, contract value, lead sources, timeline, status (Applied / Qualified / Booked), visits, device, UTM source and campaign, first page they landed on. |
| **Events** | Every action, timestamped: page views, scroll depth, time on page, sections seen, clicks, each form field filled, form errors, popup opened and closed (and at which step), calendar viewed, time picked, call booked. |

Someone who enters their name, email and phone but never books still lands in **Leads** with status *Applied*. Follow up with those people.

## Tracking links

Add UTM tags to every link you send so the sheet shows where people came from:

```
https://www.growthbaseai.com/book?utm_source=email&utm_campaign=hvac-dallas
https://www.growthbaseai.com/book?utm_source=linkedin
https://www.growthbaseai.com/?utm_source=youtube
```

`ref=` works too, for example `?ref={{id}}` from your sending tool, to tie a visit back to one prospect.

## If you change the script later

Edit, Save, then **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**. The URL stays the same.
