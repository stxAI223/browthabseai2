"""Build the five industry landing pages for growthbaseai.com from the homepage's own markup.
Usage, from the repo folder: python3 -I tools/make_industry_pages.py .
Edit the copy in PAGES below, run it, and the five lead-generation-for-*.html pages are rewritten.
It reuses the header, results, form and footer from index.html, so run it again after changing those.
"""
import json, re, sys, html

ROOT = sys.argv[1]
O = "https://www.growthbaseai.com/"
home = open(f"{ROOT}/index.html").read()

def block(start, end_tag):
    a = home.index(start); b = home.index(end_tag, a) + len(end_tag); return home[a:b]

ARROW = '<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h11M10 4.5L14.5 9 10 13.5" stroke="currentColor" stroke-width="2"/></svg>'

header = block('<header class="top">', '</header>')
for a in ["what", "who", "how", "results", "about", "faq"]:
    header = header.replace(f'href="#{a}"', f'href="/#{a}"')
results = block('<section class="results band"', '</section>').replace('<span class="n">04</span>', '<span class="n">04</span>')
close = block('<section class="close band" id="apply"', '</section>')
footer = block('<footer class="site">', '</footer>')
for a in ["about", "faq"]:
    footer = footer.replace(f'href="#{a}"', f'href="/#{a}"')

PAGES = [
 dict(
  slug="lead-generation-for-security-companies", industry="Security and access control", short="Security and access control",
  title="Lead Generation for Security Companies | Growth Base AI",
  h1="Lead generation for security companies.",
  desc="Meet companies opening new offices before they pick an installer. Lead generation and appointment setting for access control and security integrators.",
  sub="Every new office needs badges, readers and cameras. We find the companies signing leases and opening locations, email the person who picks the installer, and book the meeting on your calendar.",
  audience="Commercial security and access control integrators",
  photo="security-badge-reader", w=1000, h=666, pos="70% 50%", alt="Badge reader mounted beside a door in an office hallway", cap="Access control at a new office",
  ticket=dict(no="2213", company="Healthcare software company, 140 people", signal="Opening a second office in Dallas this fall.", who="IT Director", forr="Access control integrator",
              quote="Replied to email 1: “Timing works. We haven’t picked anyone for badges or cameras yet.”", stamp="WED 2:00 PM"),
  signals=["New office leases", "New locations", "Office build-outs", "Headcount growth", "Funding rounds"],
  big="A company that signs a lease has a short window to pick who installs its access control, cameras and intercoms. By the time it turns into an RFP, the shortlist is set. <strong>We find those companies when the lease is signed, reach the IT director or facilities lead, and put the meeting on your calendar while the decision is still open.</strong>",
  facts=[("Who we book you with", "IT directors, heads of facilities, office managers"), ("Signals we watch", "New leases, new locations, build-outs"), ("Good fit", "Commercial integrators, projects of $15K+"), ("Sign-off", "You approve every email before it goes out")],
  steps=[("We watch for new offices", "New leases, new locations and build-outs in the cities you cover, plus the hiring that usually comes before them. We check every company before it goes on the list.", "None"),
         ("We email the person who picks the installer", "Usually the IT director or head of facilities. A short cold email about their new space, not a brochure. You approve the copy first.", "Approving the emails"),
         ("You get booked meetings", "Calls and site walks with companies that have a move date, plus notes on the space, the timeline and what they use today.", "Show up to the meetings")],
  rec=[("Company", "Healthcare software company, 140 people"), ("Signal", "Signed a lease for a second office"), ("Also", "Move-in planned for October. 22 open roles in Dallas."), ("Who decides", "IT Director"), ("Email", "Verified")],
  subject="Badges for the Dallas office",
  mark="Saw the new Dallas office is going in this fall. With 22 roles open there, access and cameras need to work on day one.",
  rest="We install access control and video for offices around Texas and can walk the space before the build-out is done.", ask="Worth a quick call to see if we can help?",
  cal=[("What", "Access control and cameras, Dallas office"), ("When", "Wed 2:00 PM, site walk"), ("They need", "14 doors on badge readers, 20 cameras"), ("Timing", "Move-in in October")],
  faqs=[("Which security companies is this for?", "Commercial integrators that install access control, video surveillance, intercoms and alarms for offices, with typical projects of $15K or more. If most of your work is residential, it isn’t a fit."),
        ("Who do you contact at the companies?", "Whoever picks the security vendor for the new space. At most growing companies that’s the IT director, the head of facilities or the office manager. At bigger ones it can be a workplace or real estate lead."),
        ("Do you only find new offices?", "New offices and new locations are the strongest signal, but we also watch build-outs, expansions and fast hiring, which often come before a move. We agree on the signals with you on the first call."),
        ("How is this different from buying a lead list?", "A list gives you names. We find companies with a reason to buy right now, write to the right person about that reason, handle the replies and hand you booked meetings. The companies we contact for you aren’t sold to your competitors.")],
  blurb="New offices need badges, readers and cameras."),
 dict(
  slug="lead-generation-for-office-furniture-dealers", industry="Office furniture", short="Office furniture dealers",
  title="Lead Generation for Office Furniture Dealers | Growth Base AI",
  h1="Lead generation for office furniture dealers.",
  desc="Meet growing companies before they pick a furniture dealer. Cold email lead generation and appointment setting for commercial office furniture dealers.",
  sub="Every new hire needs a desk, and every new lease needs a floor plan. We find the companies growing fastest, email the person furnishing the space, and book the meeting on your calendar.",
  audience="Commercial office furniture dealers",
  photo="furniture-workstations", w=1000, h=664, pos="50% 50%", alt="Rows of new workstations in an empty open-plan office", cap="Workstations, waiting for a team",
  ticket=dict(no="3108", company="Fintech company, 120 people", signal="Hiring 40 people. Moving to a bigger floor in March.", who="Head of Workplace", forr="Office furniture dealer",
              quote="Replied to email 1: “Good timing. We’re pricing workstations for the new floor now.”", stamp="THU 11:00 AM"),
  signals=["Hiring sprees", "New office leases", "Funding rounds", "Office relocations", "New locations"],
  big="Growing companies furnish in bursts: a raise, a hiring plan, then a bigger floor. The dealer who hears about it first usually gets to draw the plan. <strong>We find those companies when they start hiring or sign the lease, reach the person furnishing the space, and put the meeting on your calendar before the RFP goes out.</strong>",
  facts=[("Who we book you with", "Heads of workplace, office managers, COOs"), ("Signals we watch", "Hiring sprees, new leases, funding"), ("Good fit", "Commercial dealers, projects of $15K+"), ("Sign-off", "You approve every email before it goes out")],
  steps=[("We watch for growing teams", "Job posts, funding rounds and new leases in the areas you deliver to. A company hiring 30 people is about to need 30 desks. We check each one before it goes on the list.", "None"),
         ("We email the person furnishing the space", "Usually the head of workplace, the office manager or the COO. A short cold email about their growth and their new floor. You approve the copy first.", "Approving the emails"),
         ("You get booked meetings", "Calls with companies planning a fit-out, plus notes on headcount, the space and the move date.", "Show up to the meetings")],
  rec=[("Company", "Fintech company, 120 people"), ("Signal", "Raised a Series B last month"), ("Also", "41 open roles. New floor lease signed."), ("Who decides", "Head of Workplace"), ("Email", "Verified")],
  subject="Desks for the new floor",
  mark="Congrats on the raise. 41 open roles is a lot of new desks, and the new floor looks like the place for them.",
  rest="We plan and furnish offices for growing teams around here, from workstations to meeting rooms.", ask="Worth 20 minutes before you lock in a layout?",
  cal=[("What", "Workstation plan for the new floor"), ("When", "Thu 11:00 AM, video call"), ("They need", "130 desks, 6 meeting rooms, a café"), ("Timing", "Move-in in March")],
  faqs=[("Is this for dealers or manufacturers?", "Dealers and commercial furniture companies that sell and install for offices, with typical projects of $15K or more. We book meetings with the end client, not with designers or other dealers."),
        ("Why hiring signals?", "Headcount drives furniture. A company posting dozens of roles, or one that just raised money to hire, will need desks, seating and meeting rooms within months. A new lease confirms it."),
        ("Who do you contact?", "The person furnishing the space: the head of workplace or facilities at larger companies, the office manager or COO at smaller ones. If a broker or designer is involved, we note it so you know before the call."),
        ("Will this overlap with leads from my manufacturer?", "We look for companies that aren’t on anyone’s list yet, in the areas you deliver to, and every meeting comes with notes on how we found it, so you can see where it came from.")],
  blurb="Every new hire needs a desk."),
 dict(
  slug="lead-generation-for-av-integrators", industry="AV and conference rooms", short="AV integrators",
  title="Lead Generation for AV Integrators | Growth Base AI",
  h1="Lead generation for AV integrators.",
  desc="Meet companies building new offices before they pick an integrator. Cold email lead generation and appointment setting for commercial AV integrators.",
  sub="New offices mean new meeting rooms, boardrooms and town hall spaces. We find the companies building them, email the person who picks the integrator, and book the meeting on your calendar.",
  audience="Commercial audio visual (AV) integrators",
  photo="av-meeting-room", w=1000, h=666, pos="50% 50%", alt="A team in a meeting room looking at a wall-mounted display", cap="A meeting room, wired for video",
  ticket=dict(no="1872", company="Logistics company, 300 people", signal="Building out a new HQ with 18 meeting rooms.", who="IT Director", forr="AV integrator",
              quote="Replied to email 1: “We need someone on the conference rooms. Can you walk the space?”", stamp="MON 1:00 PM"),
  signals=["New office leases", "Office build-outs", "New locations", "Funding rounds", "Hiring sprees"],
  big="AV gets picked late in a build-out and installed on a deadline. The integrator who is in the room early designs the system; the rest bid on someone else’s spec. <strong>We find companies when they sign the lease or start the build-out, reach the IT director or head of workplace, and put the meeting on your calendar while the rooms are still on paper.</strong>",
  facts=[("Who we book you with", "IT directors, heads of workplace, facilities managers"), ("Signals we watch", "New leases, build-outs, new locations"), ("Good fit", "Commercial AV integrators, projects of $15K+"), ("Sign-off", "You approve every email before it goes out")],
  steps=[("We watch for build-outs", "New leases, office build-outs and new locations in the areas you install, plus growth that points to more rooms. We check each company before it goes on the list.", "None"),
         ("We email the person who owns the rooms", "Usually the IT director or the head of workplace. A short cold email about their new space and the rooms in it. You approve the copy first.", "Approving the emails"),
         ("You get booked meetings", "Calls and walk-throughs with companies planning rooms, plus notes on room count, platforms and the move date.", "Show up to the meetings")],
  rec=[("Company", "Logistics company, 300 people"), ("Signal", "Signed a lease on a new HQ"), ("Also", "Build-out starts in June. IT team hiring."), ("Who decides", "IT Director"), ("Email", "Verified")],
  subject="Meeting rooms at the new HQ",
  mark="Saw the new HQ build-out starts in June. That’s a lot of rooms to get working for video on day one.",
  rest="We design and install conference room AV for offices in the area, from huddle rooms to the boardroom.", ask="Worth a call before the rooms are locked in?",
  cal=[("What", "Conference room AV for the new HQ"), ("When", "Mon 1:00 PM, site walk"), ("They need", "18 rooms on Teams, one town hall space"), ("Timing", "Move-in in September")],
  faqs=[("Which AV companies is this for?", "Commercial integrators that design and install conference rooms, video conferencing, digital signage and audio for offices, with typical projects of $15K or more."),
        ("Who do you contact?", "The person who owns the rooms: the IT director at most companies, sometimes the head of workplace or facilities. If a general contractor or designer is running the build-out, we note it."),
        ("Can you find companies refreshing old rooms, not just new offices?", "New offices are the clearest signal. We also watch for fast growth and new locations, which usually mean more rooms. We set the signals with you on the first call."),
        ("Do you write the emails or do we?", "We write them, and you approve every one before it goes out. They’re short and about the company’s new space, not a list of products.")],
  blurb="New offices mean new meeting rooms."),
 dict(
  slug="lead-generation-for-office-movers", industry="Office moving and relocation", short="Office movers",
  title="Lead Generation for Office Movers | Growth Base AI",
  h1="Lead generation for office movers.",
  desc="Meet companies planning an office move before they pick a mover. Cold email lead generation and appointment setting for commercial office movers.",
  sub="Most companies pick a mover a few months before the move. We find the ones with a move coming up, email the person running it, and book the meeting on your calendar.",
  audience="Commercial office movers and relocation companies",
  photo="movers-boxes", w=1000, h=662, pos="50% 50%", alt="Packed moving boxes and plants stacked in an office", cap="Packed and ready to move",
  ticket=dict(no="4420", company="Law firm, 60 people", signal="New office signed across town. Moving in June.", who="Office Manager", forr="Commercial mover",
              quote="Replied to email 1: “We haven’t started on movers yet. Send over some times.”", stamp="TUE 3:00 PM"),
  signals=["Office relocations", "New office leases", "New locations", "Hiring sprees", "Funding rounds"],
  big="An office move has a date, a budget and one person running it, usually with plenty else on their plate. Movers who reach that person early get the walk-through; the rest get a price request. <strong>We find companies when they sign a new lease or announce a move, reach the person running it, and put the meeting on your calendar before they’ve called three movers.</strong>",
  facts=[("Who we book you with", "Office managers, facilities managers, COOs"), ("Signals we watch", "Relocations, new leases, new locations"), ("Good fit", "Commercial movers, moves of $15K+"), ("Sign-off", "You approve every email before it goes out")],
  steps=[("We watch for moves", "New leases, relocation news and new locations in the areas you serve. We check every company before it goes on the list.", "None"),
         ("We email the person running the move", "Usually the office manager, the facilities manager or the COO. A short cold email about their move, not a rate sheet. You approve the copy first.", "Approving the emails"),
         ("You get booked meetings", "Walk-throughs and calls with companies that have a move date, plus notes on size, timing and what’s moving.", "Show up to the meetings")],
  rec=[("Company", "Law firm, 60 people"), ("Signal", "Signed a lease on a new office"), ("Also", "Moving across town in June"), ("Who decides", "Office Manager"), ("Email", "Verified")],
  subject="Your move in June",
  mark="Saw the firm is moving into the new space in June. Files, IT and 60 desks is a lot to move without losing a day.",
  rest="We move offices around town over a weekend, crates and IT included.", ask="Worth a quick walk-through before you get quotes?",
  cal=[("What", "Walk-through for the June move"), ("When", "Tue 3:00 PM, on site"), ("They need", "60 desks, file room, server rack"), ("Timing", "Move weekend in June")],
  faqs=[("Which movers is this for?", "Commercial movers that handle office relocations, with typical moves of $15K or more. Residential moving isn’t a fit."),
        ("How do you know a company is moving?", "From public signals: new lease news, relocation announcements, new location openings and company updates. We check each company by hand before anyone gets an email."),
        ("Who do you contact?", "The person running the move. At smaller companies that’s usually the office manager or the COO. At larger ones, the facilities or workplace lead."),
        ("How far ahead do you find moves?", "As early as the public signals allow, often when the lease is signed. That’s usually months before the move, while the mover hasn’t been picked.")],
  blurb="A move coming up, no mover picked yet."),
 dict(
  slug="lead-generation-for-corporate-event-companies", industry="Corporate events", short="Corporate event companies",
  title="Lead Generation for Corporate Event Companies | Growth Base AI",
  h1="Lead generation for corporate event companies.",
  desc="Meet funded, growing companies when they plan offsites. Cold email lead generation and appointment setting for corporate event companies.",
  sub="Funded, growing teams plan offsites, kickoffs and launch events. We find them right after they raise or start hiring, email the person who plans the event, and book the meeting on your calendar.",
  audience="Corporate event planners and offsite companies",
  photo="events-team-offsite", w=1000, h=666, pos="50% 80%", alt="A company team sitting together on a lawn at an offsite venue", cap="A team offsite",
  ticket=dict(no="5031", company="AI startup, 45 people", signal="Raised a Series A last week. Team doubling this year.", who="Head of People", forr="Corporate event planner",
              quote="Replied to email 1: “We were just talking about an offsite. What would you need from us?”", stamp="FRI 9:30 AM"),
  signals=["Funding rounds", "Hiring sprees", "New office openings", "New locations"],
  big="A company that just raised money is about to grow, and growing teams get together: offsites, kickoffs, office openings. The planner who calls first usually gets the brief. <strong>We find companies right after they raise or start hiring, reach the person who plans their events, and put the meeting on your calendar before they go looking for a planner.</strong>",
  facts=[("Who we book you with", "Heads of people or HR, marketing leads, the executive team"), ("Signals we watch", "Funding rounds, fast hiring, new offices"), ("Good fit", "Corporate event companies, events of $15K+"), ("Sign-off", "You approve every email before it goes out")],
  steps=[("We watch for funded, growing teams", "Funding rounds, hiring sprees and new office openings among companies in your area. We check each company before it goes on the list.", "None"),
         ("We email the person who plans the event", "Usually the head of people or HR, the marketing lead or someone on the executive team. A short cold email about their raise and their growing team. You approve the copy first.", "Approving the emails"),
         ("You get booked meetings", "Calls with companies planning an offsite or event, plus notes on headcount, dates and what they have in mind.", "Show up to the meetings")],
  rec=[("Company", "AI startup, 45 people"), ("Signal", "Raised a Series A last week"), ("Also", "Team doubling this year. 20 open roles."), ("Who decides", "Head of People"), ("Email", "Verified")],
  subject="Offsite after the raise",
  mark="Congrats on the Series A. With the team doubling this year, getting everyone in one room is about to get harder.",
  rest="We plan offsites and company events for growing teams, from venue to agenda.", ask="Worth 20 minutes to talk about your next one?",
  cal=[("What", "Company offsite after the raise"), ("When", "Fri 9:30 AM, video call"), ("They need", "Two-day offsite for 50 people"), ("Timing", "Late spring")],
  faqs=[("Which event companies is this for?", "Companies that plan corporate events: offsites, retreats, kickoffs and office openings, with typical events of $15K or more. Weddings and private parties aren’t a fit."),
        ("Why funding rounds?", "A raise usually means hiring, and a fast-growing team needs time together: a kickoff, an offsite, a celebration. Companies tend to plan these in the months after a round."),
        ("Who do you contact?", "The person who plans the event: usually the head of people or HR, the marketing lead or someone on the executive team."),
        ("Can you focus on one city or region?", "Yes. We only look at companies in the areas you serve, and the emails can mention the region and venues you work in.")],
  blurb="Funded teams plan offsites."),
]

def esc(t): return html.escape(t, quote=True)
def strip(t): return re.sub(r"<[^>]+>", "", t)

def page(p):
    url = O + p["slug"]
    others = [q for q in PAGES if q is not p]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"], "inLanguage": "en-US",
         "isPartOf": {"@id": O + "#website"}, "about": {"@id": url + "#service"}, "breadcrumb": {"@id": url + "#breadcrumb"},
         "primaryImageOfPage": {"@type": "ImageObject", "url": O + f"images/photos/{p['photo']}.jpg"}},
        {"@type": "Service", "@id": url + "#service", "name": strip(p["h1"]).rstrip("."), "serviceType": "B2B lead generation and appointment setting",
         "description": p["desc"], "url": url, "areaServed": {"@type": "Country", "name": "United States"},
         "audience": {"@type": "BusinessAudience", "audienceType": p["audience"]},
         "provider": {"@type": "ProfessionalService", "@id": O + "#org", "name": "Growth Base AI", "url": O,
                      "telephone": "+1-737-212-4270", "email": "salvador@growthbaseai.com",
                      "address": {"@type": "PostalAddress", "addressLocality": "Austin", "addressRegion": "TX", "addressCountry": "US"}}},
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": O},
            {"@type": "ListItem", "position": 2, "name": strip(p["h1"]).rstrip("."), "item": url}]},
        {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faqs"]]},
    ]}
    t = p["ticket"]
    img = f"/images/photos/{p['photo']}"
    hero_src = f'{img}.jpg'
    srcset = f'{img}-600.jpg 600w, {img}.jpg 1000w'
    signals = "".join(f'<li><i class="cb"></i>{esc(s)}</li>' for s in p["signals"])
    facts = "".join(f'<div><span class="lbl">{esc(a)}</span><span class="v">{esc(b)}</span></div>' for a, b in p["facts"])
    steps = "".join(f'<li class="stub"><span class="when">Step {i}</span><h3 class="d">{esc(h)}</h3><p>{esc(d)}</p><div class="yt"><span class="lbl">Your time</span><span class="typed">{esc(y)}</span></div></li>' for i, (h, d, y) in enumerate(p["steps"], 1))
    rec = "".join(f'<div class="f span"><span class="lbl">{esc(a)}</span><span class="typed">{esc(b)}</span></div>' for a, b in p["rec"])
    cal = "".join(f'<div class="f span"><span class="lbl">{esc(a)}</span><span class="typed">{esc(b)}</span></div>' for a, b in p["cal"])
    faqs = "".join(f'''
        <details{' open' if i == 1 else ''}><summary><span class="typed">Q{i}</span><span>{esc(q)}</span><i class="pm"></i></summary>
          <p>{esc(a)}</p></details>''' for i, (q, a) in enumerate(p["faqs"], 1))
    links = "".join(f'<a href="/{q["slug"]}"><span class="t">{esc(q["short"])}</span><span class="s">{esc(q["blurb"])}</span></a>' for q in others)
    h1_plain = strip(p["h1"]).rstrip(".")
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(p["title"])}</title>
<meta name="claude:search" content="Industry page on the Growth Base AI agency site: {esc(h1_plain.lower())}. Explains how the agency finds companies with a reason to buy ({esc(", ".join(p["signals"]).lower())}), emails the decision-maker and books meetings, with an example opportunity slip, an example signal record, first email and calendar entry, real campaign results, a short FAQ and a booking form. Same office-paperwork design as the homepage.">
<meta name="description" content="{esc(p["desc"])}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="Growth Base AI">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="{esc(p["title"])}">
<meta property="og:description" content="{esc(p["desc"])}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{O}images/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Growth Base AI: outbound for commercial service and supply companies">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(p["title"])}">
<meta name="twitter:description" content="{esc(p["desc"])}">
<meta name="twitter:image" content="{O}images/og.png">
<meta name="theme-color" content="#F4F3EE">
<link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/images/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="{hero_src}" imagesrcset="{srcset}" imagesizes="(max-width: 1020px) 100vw, 45vw" fetchpriority="high">
<link rel="stylesheet" href="/styles.css">
</head>
<body data-page="{p["slug"]}" data-industry="{esc(p["industry"])}">
<a class="skip" href="#main">Skip to content</a>

{header}

<main id="main">

<section class="hero" aria-label="Introduction" data-section="hero">
  <div class="hero-copy">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep" aria-hidden="true">/</span><span aria-current="page">{esc(p["short"])}</span></nav>
      <h1 class="d">{esc(p["h1"])}</h1>
      <p class="sub">{esc(p["sub"])}</p>
      <div class="actions">
        <a class="btn" href="#apply" data-track="hero_book">Book a call {ARROW}</a>
        <a class="link" href="#how" data-track="hero_how">See how it works</a>
      </div>
    </div>
  </div>

  <div class="hero-photo">
    <img src="{hero_src}" srcset="{srcset}" sizes="(max-width: 1020px) 100vw, 45vw" alt="{esc(p["alt"])}" width="{p["w"]}" height="{p["h"]}" fetchpriority="high" decoding="async" style="object-position:{p["pos"]}">
    <span class="cap">{esc(p["cap"])}</span>

    <div class="ticket copy" role="group" aria-label="Example of a booked meeting, written up as an opportunity slip">
      <div class="wo">
        <div class="perf" aria-hidden="true"></div>
        <div class="wo-head"><span class="t d">Opportunity</span><span class="no">No. {t["no"]}</span></div>
        <div class="wo-grid">
          <div class="f span"><span class="lbl">Company</span><span class="typed">{esc(t["company"])}</span></div>
          <div class="f span"><span class="lbl">Signal</span><span class="typed">{esc(t["signal"])}</span></div>
          <div class="f"><span class="lbl">Meeting with</span><span class="typed">{esc(t["who"])}</span></div>
          <div class="f r"><span class="lbl">For</span><span class="typed">{esc(t["forr"])}</span></div>
          <div class="f span"><span class="lbl">How it started</span><span class="typed q">{esc(t["quote"])}</span></div>
        </div>
        <div class="wo-foot"><span class="lbl"><b class="found">Found by AI, checked by us.</b> Example, not a real company.</span><span class="stamp">BOOKED<small>{t["stamp"]}</small></span></div>
      </div>
    </div>
  </div>
</section>

<div class="trades">
  <div class="wrap">
    <span class="lbl">Signals we watch</span>
    <ul>
      {signals}
    </ul>
  </div>
</div>

<section class="why" id="what" aria-labelledby="why-h" data-section="why">
  <div class="wrap">
    <div class="sheethead"><span class="n">01</span><h2 id="why-h" style="font:inherit">Why timing wins the project</h2></div>
    <p class="big">{p["big"]}</p>
    <div class="facts">
      {facts}
    </div>
  </div>
</section>

<section class="sched band" id="how" aria-labelledby="how-h" data-section="how">
  <div class="wrap">
    <div class="sheethead"><span class="n">02</span><span>How it works</span></div>
    <div class="split">
      <h2 class="h2 d" id="how-h">Signals in. Meetings out.</h2>
      <p class="lede">Lead generation and appointment setting in one: AI watches your market every day, we check what it finds, send cold email to the right person, handle the replies and book the meeting. Setup takes two to three weeks.</p>
    </div>
    <ol class="stubs three">
      {steps}
    </ol>

    <div class="outputs">
      <div class="outputs-h"><h3>What it hands you</h3><p>Examples. No real companies.</p></div>
      <div class="docs">
        <div class="doc copy">
          <div class="wo">
            <div class="wo-head"><span class="t d">Signal record</span><span class="no">Step 1</span></div>
            <div class="wo-grid">
              {rec}
            </div>
            <div class="wo-foot"><span class="lbl">Found by AI, checked by us</span></div>
          </div>
        </div>
        <div class="doc copy">
          <div class="wo">
            <div class="wo-head"><span class="t d">First email</span><span class="no">Step 2</span></div>
            <div class="f span"><span class="lbl">Subject</span><span class="typed">{esc(p["subject"])}</span></div>
            <div class="mail">
              <p>Hi {{first name}},</p>
              <p><mark>{esc(p["mark"])}</mark> {esc(p["rest"])}</p>
              <p>{esc(p["ask"])}</p>
              <p class="note"><i></i>Line written by AI from their news and job posts</p>
            </div>
            <div class="wo-foot approve"><span class="lbl">Waiting for your approval</span><span class="pill">Approve</span></div>
          </div>
        </div>
        <div class="doc copy">
          <div class="wo">
            <div class="wo-head"><span class="t d">On your calendar</span><span class="no">Step 3</span></div>
            <div class="wo-grid">
              {cal}
            </div>
            <div class="wo-foot"><span class="lbl">Notes taken from the reply thread</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

{results.replace('<span class="n">04</span>', '<span class="n">03</span>')}

<section class="faq band" id="faq" aria-labelledby="faq-h" data-section="faq">
  <div class="wrap">
    <div class="sheethead"><span class="n">04</span><span>FAQ</span></div>
    <div class="faq-grid">
      <div>
        <h2 class="h2 d" id="faq-h">Questions owners ask us.</h2>
        <p class="lede">Something not here? Call or email Salvador directly. You’ll get him, not a form.</p>
        <div class="direct"><div class="f"><span class="lbl">Direct line</span><a class="typed" href="tel:+17372124270">(737) 212-4270</a></div><div class="f"><span class="lbl">Email</span><a class="typed" href="mailto:salvador@growthbaseai.com">salvador@growthbaseai.com</a></div></div>
      </div>
      <div class="list">{faqs}
      </div>
    </div>
  </div>
</section>

<section class="more-ind band" aria-labelledby="more-h" data-section="other_industries">
  <div class="wrap">
    <div class="sheethead"><span class="n">05</span><span>Other industries</span></div>
    <div class="split">
      <h2 class="h2 d" id="more-h">The same system, for other service and supply companies.</h2>
      <p class="lede">Everyone a company hires when it moves, grows or opens an office. <a class="link" href="/#who">See all of them</a></p>
    </div>
    <div class="ind-links">{links}</div>
  </div>
</section>

{close}

</main>

{footer}

<script src="/js/site.js" defer></script>
</body>
</html>
'''

for p in PAGES:
    open(f"{ROOT}/{p['slug']}.html", "w").write(page(p))
    print("wrote", p["slug"])
