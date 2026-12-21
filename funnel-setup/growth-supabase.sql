-- Growth Base AI: funnel data (/grow) -> Supabase.
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run. Running it again is safe.
--
--   leads           one row per person who applied, updated as they move along
--                   (Applied -> Qualified -> Booked), with answers, video watched %, source
--   events          every single action: page views, scroll, clicks, video, form steps, popup closes, bookings
--   funnel_summary  the conversion numbers (visited -> booked), always up to date
--   leads_by_source applicants per source, split by status
--
-- The landing page can only call track(). It can't read, change or delete anything.

-- ---------- tables ----------
create table if not exists public.leads (
  lead_id             text primary key,
  status              text not null,
  name                text,
  email               text,
  phone               text,
  business            text,   -- earlier popup question "What's your business?" (kept for old rows)
  automate_first      text,   -- popup: "What kind of projects do you want more of?" (optional; column name kept from the kit)
  website             text,   -- popup step 2: "Company website" (required)
  offer               text,
  revenue             text,
  deal_size           text,
  lead_sources        text,
  timeline            text,
  applied_at          timestamptz,
  qualified_at        timestamptz,
  booked_at           timestamptz,
  meeting_time        timestamptz,
  calendly_event      text,
  calendly_invitee    text,
  vsl_watched_pct     int not null default 0,
  thank_you_video_pct int not null default 0,
  visits              int not null default 1,
  device              text,
  utm_source          text,
  utm_medium          text,
  utm_campaign        text,
  utm_content         text,
  utm_term            text,
  ref                 text,
  last_utm_source     text,
  last_utm_campaign   text,
  referrer            text,
  landing_url         text,
  first_seen          timestamptz,
  suspect             text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
alter table public.leads add column if not exists business text;
alter table public.leads add column if not exists automate_first text;
create index if not exists leads_email_idx on public.leads (lower(email));
create index if not exists leads_status_idx on public.leads (status);

create table if not exists public.events (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),   -- when it happened in the visitor's browser
  received_at  timestamptz not null default now(),
  lead_id      text not null,
  session_id   text,
  event        text not null,
  page         text,
  device       text,
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  utm_content  text,
  ref          text,
  data         jsonb not null default '{}'::jsonb
);
create index if not exists events_lead_idx on public.events (lead_id);
create index if not exists events_event_idx on public.events (event, page);
create index if not exists events_at_idx on public.events (at desc);

-- Locked down: nobody outside can read or write the tables directly.
alter table public.leads  enable row level security;
alter table public.events enable row level security;
revoke all on public.leads, public.events from anon, authenticated;

-- ---------- helpers ----------
create or replace function public._gbf_ts(v text) returns timestamptz
language plpgsql immutable set search_path = '' as $$
begin
  if v is null or v = '' then return null; end if;
  return v::timestamptz;
exception when others then
  return null;
end $$;

create or replace function public._gbf_int(v text) returns int
language plpgsql immutable set search_path = '' as $$
begin
  if v is null or v = '' then return null; end if;
  return greatest(0, least(100000, round(v::numeric)::int));
exception when others then
  return null;
end $$;

create or replace function public._gbf_txt(v text, max_len int default 500) returns text
language sql immutable set search_path = '' as $$
  select nullif(left(btrim(coalesce(v, '')), max_len), '')
$$;

create or replace function public._gbf_rank(s text) returns int
language sql immutable set search_path = '' as $$
  select case s when 'Applied' then 1 when 'Qualified' then 2 when 'Booked' then 3 else 0 end
$$;

-- Create or update one lead. Status only moves forward, video % and visits only go up,
-- first-touch source fields keep their first value, everything else takes the newest value.
create or replace function public._gbf_upsert_lead(lid text, l jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  em     text := lower(public._gbf_txt(l->>'email', 200));
  st     text := l->>'status';
  target text;
begin
  select lead_id into target from leads where lead_id = lid;
  -- same email from another phone or laptop -> same person, same row
  if target is null and em is not null then
    select lead_id into target from leads where lower(email) = em order by created_at limit 1;
  end if;

  if target is null then
    if public._gbf_rank(st) = 0 then return; end if;   -- visitors who never applied stay in events only
    insert into leads (lead_id, status) values (lid, st) on conflict (lead_id) do nothing;
    target := lid;
  end if;

  update leads set
    status              = case when public._gbf_rank(st) > public._gbf_rank(status) then st else status end,
    name                = coalesce(public._gbf_txt(l->>'name', 200), name),
    email               = coalesce(em, email),
    phone               = coalesce(public._gbf_txt(l->>'phone', 40), phone),
    business            = coalesce(public._gbf_txt(l->>'business', 300), business),
    automate_first      = coalesce(public._gbf_txt(l->>'automate_first', 500), automate_first),
    website             = coalesce(public._gbf_txt(l->>'website', 300), website),
    offer               = coalesce(public._gbf_txt(l->>'offer', 500), offer),
    revenue             = coalesce(public._gbf_txt(l->>'revenue', 60), revenue),
    deal_size           = coalesce(public._gbf_txt(l->>'deal_size', 60), deal_size),
    lead_sources        = coalesce(public._gbf_txt(l->>'lead_sources', 300), lead_sources),
    timeline            = coalesce(public._gbf_txt(l->>'timeline', 60), timeline),
    applied_at          = coalesce(applied_at, public._gbf_ts(l->>'applied_at')),
    qualified_at        = coalesce(public._gbf_ts(l->>'qualified_at'), qualified_at),
    booked_at           = coalesce(public._gbf_ts(l->>'booked_at'), booked_at),
    meeting_time        = coalesce(public._gbf_ts(l->>'meeting_time'), meeting_time),
    calendly_event      = coalesce(public._gbf_txt(l->>'calendly_event', 300), calendly_event),
    calendly_invitee    = coalesce(public._gbf_txt(l->>'calendly_invitee', 300), calendly_invitee),
    vsl_watched_pct     = greatest(vsl_watched_pct, coalesce(least(public._gbf_int(l->>'vsl_watched_pct'), 100), 0)),
    thank_you_video_pct = greatest(thank_you_video_pct, coalesce(least(public._gbf_int(l->>'thank_you_video_pct'), 100), 0)),
    visits              = greatest(visits, coalesce(public._gbf_int(l->>'visits'), 0)),
    device              = coalesce(public._gbf_txt(l->>'device', 20), device),
    utm_source          = coalesce(utm_source,   public._gbf_txt(l->>'utm_source', 200)),
    utm_medium          = coalesce(utm_medium,   public._gbf_txt(l->>'utm_medium', 200)),
    utm_campaign        = coalesce(utm_campaign, public._gbf_txt(l->>'utm_campaign', 200)),
    utm_content         = coalesce(utm_content,  public._gbf_txt(l->>'utm_content', 200)),
    utm_term            = coalesce(utm_term,     public._gbf_txt(l->>'utm_term', 200)),
    ref                 = coalesce(ref,          public._gbf_txt(l->>'ref', 200)),
    last_utm_source     = coalesce(public._gbf_txt(l->>'last_utm_source', 200), last_utm_source),
    last_utm_campaign   = coalesce(public._gbf_txt(l->>'last_utm_campaign', 200), last_utm_campaign),
    referrer            = coalesce(referrer,    public._gbf_txt(l->>'referrer', 500)),
    landing_url         = coalesce(landing_url, public._gbf_txt(l->>'landing_url', 500)),
    first_seen          = coalesce(first_seen,  public._gbf_ts(l->>'first_seen')),
    suspect             = coalesce(public._gbf_txt(l->>'suspect', 100), suspect),
    updated_at          = now()
  where lead_id = target;
end $$;

-- ---------- the one thing the landing page is allowed to call ----------
-- POST /rest/v1/rpc/track  body: {"events": [ ...up to 50 events... ]}
create or replace function public.track(events jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  ev  jsonb;
  lid text;
  t   timestamptz;
begin
  if jsonb_typeof(events) = 'object' then events := jsonb_build_array(events); end if;
  if jsonb_typeof(events) is distinct from 'array' then return 'ignored'; end if;

  for ev in select value from jsonb_array_elements(events) with ordinality as x(value, i) where i <= 50 loop
    if jsonb_typeof(ev) <> 'object' or jsonb_typeof(ev->'event') <> 'string' or jsonb_typeof(ev->'lead_id') <> 'string' then
      continue;
    end if;
    lid := left(regexp_replace(ev->>'lead_id', '[^A-Za-z0-9_-]', '', 'g'), 60);
    if lid = '' then continue; end if;

    -- leads first, so a bad event row can never cost a lead
    if jsonb_typeof(ev->'lead') = 'object' then
      begin
        perform public._gbf_upsert_lead(lid, ev->'lead');
      exception when others then
        raise warning 'gbf lead % failed: %', lid, sqlerrm;
      end;
    end if;

    t := public._gbf_ts(ev->>'ts');
    if t is null or abs(extract(epoch from now() - t)) > 6 * 3600 then t := now(); end if;

    begin
      insert into events (at, lead_id, session_id, event, page, device,
                          utm_source, utm_medium, utm_campaign, utm_content, ref, data)
      values (t, lid,
              public._gbf_txt(ev->>'session_id', 60), left(ev->>'event', 60), public._gbf_txt(ev->>'page', 60),
              public._gbf_txt(ev->>'device', 20),
              public._gbf_txt(ev->>'utm_source', 200), public._gbf_txt(ev->>'utm_medium', 200),
              public._gbf_txt(ev->>'utm_campaign', 200), public._gbf_txt(ev->>'utm_content', 200),
              public._gbf_txt(ev->>'ref', 200),
              case when jsonb_typeof(ev->'data') = 'object' and octet_length((ev->'data')::text) <= 4000
                   then ev->'data' else '{}'::jsonb end);
    exception when others then
      raise warning 'gbf event failed: %', sqlerrm;
    end;
  end loop;
  return 'ok';
end $$;

-- Only track() is reachable from the website; the helpers are internal.
revoke all on function public.track(jsonb) from public;
revoke all on function public._gbf_upsert_lead(text, jsonb) from public, anon, authenticated;
revoke all on function public._gbf_ts(text) from public, anon, authenticated;
revoke all on function public._gbf_int(text) from public, anon, authenticated;
revoke all on function public._gbf_txt(text, int) from public, anon, authenticated;
revoke all on function public._gbf_rank(text) from public, anon, authenticated;
revoke all on function public.track(jsonb) from authenticated;
grant execute on function public.track(jsonb) to anon;

-- ---------- reports (open them in Table Editor, or query them in the SQL Editor) ----------
create or replace view public.funnel_summary with (security_invoker = true) as
with v as (select count(distinct lead_id)::numeric n from public.events where event = 'page_view' and page = 'growth')
select step, people, case when (select n from v) > 0 then round(100 * people / (select n from v), 1) end as pct_of_visitors
from (values
  (1, 'Visited the landing page',      (select n from v)::bigint),
  (2, 'Pressed play on the video',     (select count(distinct lead_id) from public.events where event = 'video_play' and page = 'growth')),
  (3, 'Started the form',              (select count(distinct lead_id) from public.events where event = 'form_start')),
  (4, 'Applied (name, email, phone)',  (select count(*) from public.leads)),
  (5, 'Answered the questions',        (select count(*) from public.leads where status in ('Qualified', 'Booked'))),
  (6, 'Booked a call',                 (select count(*) from public.leads where status = 'Booked')),
  (7, 'Watched the thank-you video',   (select count(distinct lead_id) from public.events where event = 'video_play' and page = 'thank-you'))
) as s(n, step, people)
order by n;

create or replace view public.leads_by_source with (security_invoker = true) as
select coalesce(utm_source, '(direct / unknown)') as source,
       count(*) as applied,
       count(*) filter (where status in ('Qualified', 'Booked')) as answered_questions,
       count(*) filter (where status = 'Booked') as booked
from public.leads
group by 1
order by applied desc;

revoke all on public.funnel_summary, public.leads_by_source from anon, authenticated;
