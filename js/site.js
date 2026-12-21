/* Growth Base AI: booking flow + tracking, used on every page.
   Booking: step 1 is the form on the page (name, email, phone), step 2 is the questions popup,
   step 3 is Calendly inside the popup. Booking sends people to /thank-you.
   Tracking: every event goes to the shared Supabase project (the SS Growth main project), through
   its public track() function, in small batches: the same pipe /grow uses (js/funnel.js). The key is
   the public "publishable" key, which can only call track(); it can't read anything.
   Open any page with ?notrack=1 once and this browser stops counting (?notrack=0 turns it back on). */
(function () {
  "use strict";

  var CONFIG = {
    // One database for both businesses: the SS Growth main project. The dashboard tells the two
    // sites apart by the page URL that rides along in every event's data.url.
    supabaseUrl: "https://tiuebyokvwzcygpwiojt.supabase.co"   /* Supabase project: SS Growth main (shared) */,
    supabaseKey: "sb_publishable_PjlPXrZJrHxiYLW1l27AWg_UPINiQOX"   /* publishable key: safe in the page. Never the secret/service_role key */,
    calendly: "https://calendly.com/salvador-ai/new-meeting",
    thankYou: "/thank-you"
  };

  /* ---------- small helpers ---------- */
  function store(kind) {
    try { var s = window[kind]; s.setItem("_t", "1"); s.removeItem("_t"); return s; }
    catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  }
  var LS = store("localStorage"), SS = store("sessionStorage");
  function readJSON(s, k) { try { return JSON.parse(s.getItem(k)) || null; } catch (e) { return null; } }
  function writeJSON(s, k, v) { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nowISO() { return new Date().toISOString(); }

  $$("[data-year]").forEach(function (n) { n.textContent = String(new Date().getFullYear()); });

  /* ---------- your own visits: ?notrack=1 / ?notrack=0 (shared with js/funnel.js) ---------- */
  var QS = new URLSearchParams(location.search);
  if (QS.get("notrack") === "1") LS.setItem("gb_notrack", "1");
  if (QS.get("notrack") === "0") LS.removeItem("gb_notrack");
  var NOTRACK = LS.getItem("gb_notrack") === "1";

  /* ---------- who is this, and where did they come from ---------- */
  var PAGE = document.body.getAttribute("data-page") || location.pathname;
  var LEAD_ID = LS.getItem("gba_lid") || uid();
  LS.setItem("gba_lid", LEAD_ID);
  var SESSION_ID = SS.getItem("gba_sid");
  var NEW_SESSION = !SESSION_ID;
  if (NEW_SESSION) {
    SESSION_ID = uid();
    SS.setItem("gba_sid", SESSION_ID);
    LS.setItem("gba_visits", String((parseInt(LS.getItem("gba_visits"), 10) || 0) + 1));
  }

  var ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref", "gclid", "fbclid", "li_fat_id", "msclkid"];
  var params = new URLSearchParams(location.search);
  var touch = {};
  ATTR_KEYS.forEach(function (k) { var v = params.get(k); if (v) touch[k] = v.slice(0, 200); });
  var hasTouch = Object.keys(touch).length > 0;

  var first = readJSON(LS, "gba_first");
  if (!first) {
    first = Object.assign({}, touch, { referrer: document.referrer || "", landing_url: location.href.split("#")[0], first_seen: nowISO() });
    writeJSON(LS, "gba_first", first);
  }
  if (hasTouch) writeJSON(LS, "gba_last", touch);
  var last = readJSON(LS, "gba_last") || {};

  function deviceType() {
    var w = Math.min(screen.width, screen.height);
    if (/Mobi|Android|iPhone/i.test(navigator.userAgent) || w < 500) return "mobile";
    if (/iPad|Tablet/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && w < 1100)) return "tablet";
    return "desktop";
  }
  var DEVICE = deviceType();

  /* ---------- sending (queued, batched; straight away for form steps and bookings,
     and on the way out when the tab is hidden or closed) ---------- */
  var SB = CONFIG.supabaseUrl && CONFIG.supabaseKey;
  var queue = [], flushTimer = null;
  function post(batch, leaving) {
    var body = JSON.stringify({ events: batch });
    try {
      fetch(CONFIG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/track", {
        method: "POST", credentials: "omit", keepalive: body.length < 60000,
        headers: { "Content-Type": "application/json", "apikey": CONFIG.supabaseKey },
        body: body
      }).then(function (r) {
        // one retry for anything that didn't land (network blip)
        if (!r.ok && !leaving) setTimeout(function () { post(batch, true); }, 4000);
      }, function () { if (!leaving) setTimeout(function () { post(batch, true); }, 4000); });
    } catch (e) {}
  }
  function flush(leaving) {
    clearTimeout(flushTimer); flushTimer = null;
    while (queue.length) post(queue.splice(0, 40), leaving);
  }
  var URGENT = { apply_step1: 1, apply_step2: 1, call_booked: 1 };
  function send(payload, leaving) {
    if (NOTRACK || !SB) {
      (window.gbaEvents = window.gbaEvents || []).push(payload);
      if (window.console && console.debug) console.debug("[funnel]" + (NOTRACK ? " (notrack, not sent)" : ""), payload.event, payload);
      return;
    }
    queue.push(payload);
    if (leaving) flush(true);
    else if (URGENT[payload.event]) flush(false);
    else if (!flushTimer) flushTimer = setTimeout(function () { flush(false); }, 3000);
  }
  addEventListener("pagehide", function () { flush(true); });

  // What we know about this person, attached to every update of their lead row.
  // Contact details ride along every time, so one lost request never loses them.
  function leadContext() {
    var c = readJSON(LS, "gba_contact") || {};
    return {
      name: c.name || "", email: c.email || "", phone: c.phone || "",
      device: DEVICE,
      visits: parseInt(LS.getItem("gba_visits"), 10) || 1,
      vsl_watched_pct: parseInt(LS.getItem("gba_vsl_landing"), 10) || 0,
      thank_you_video_pct: parseInt(LS.getItem("gba_vsl_thankyou"), 10) || 0,
      first_seen: first.first_seen || "",
      referrer: first.referrer || "",
      landing_url: first.landing_url || "",
      utm_source: first.utm_source || "", utm_medium: first.utm_medium || "", utm_campaign: first.utm_campaign || "",
      utm_content: first.utm_content || "", utm_term: first.utm_term || "", ref: first.ref || "",
      last_utm_source: last.utm_source || "", last_utm_campaign: last.utm_campaign || ""
    };
  }

  function track(event, data, lead, leaving) {
    var p = {
      event: event,
      ts: nowISO(),
      lead_id: LEAD_ID,
      session_id: SESSION_ID,
      page: PAGE,
      utm_source: last.utm_source || first.utm_source || "",
      utm_medium: last.utm_medium || first.utm_medium || "",
      utm_campaign: last.utm_campaign || first.utm_campaign || "",
      utm_content: last.utm_content || first.utm_content || "",
      ref: last.ref || first.ref || "",
      device: DEVICE,
      // the full page URL rides along with every event: it's how the dashboard tells the sites apart
      data: Object.assign({ url: location.href.split("#")[0] }, data || {})
    };
    if (lead) p.lead = Object.assign(leadContext(), lead);
    send(p, leaving);
  }
  window.gbaTrack = track;

  /* ---------- page view, scroll, time on page, sections, clicks ---------- */
  track("page_view", {
    title: document.title,
    url: location.href.split("#")[0],
    referrer: document.referrer || "",
    new_session: NEW_SESSION,
    visit_number: parseInt(LS.getItem("gba_visits"), 10) || 1,
    screen: screen.width + "x" + screen.height,
    viewport: innerWidth + "x" + innerHeight,
    language: navigator.language || "",
    timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone) || "",
    user_agent: navigator.userAgent,
    first_touch: first
  });

  var maxScroll = 0, scrollMarks = {}, visibleMs = 0, visibleSince = document.hidden ? 0 : Date.now();
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var pct = h > 0 ? Math.min(100, Math.round(scrollY / h * 100)) : 100;
    if (pct > maxScroll) maxScroll = pct;
    [25, 50, 75, 100].forEach(function (m) {
      if (pct >= m && !scrollMarks[m]) { scrollMarks[m] = 1; track("scroll_depth", { pct: m }); }
    });
  }
  var scrollTick = false;
  addEventListener("scroll", function () {
    if (scrollTick) return; scrollTick = true;
    setTimeout(function () { scrollTick = false; onScroll(); }, 250);
  }, { passive: true });

  function secondsOnPage() { return Math.round((visibleMs + (visibleSince ? Date.now() - visibleSince : 0)) / 1000); }
  var modal = null;
  function currentStep() { return modal && modal.open ? modal.getAttribute("data-step") : ($("#apply-form") ? "1" : "-"); }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (visibleSince) { visibleMs += Date.now() - visibleSince; visibleSince = 0; }
      track("page_leave", { seconds_on_page: secondsOnPage(), max_scroll_pct: maxScroll, step: currentStep() }, null, true);
    } else {
      visibleSince = Date.now();
      track("page_return", { seconds_on_page: secondsOnPage() });
    }
  });

  if ("IntersectionObserver" in window) {
    var seen = {};
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var name = en.target.getAttribute("data-section") || en.target.id;
        if (en.isIntersecting && !seen[name]) { seen[name] = 1; track("section_view", { section: name, seconds_on_page: secondsOnPage() }); }
      });
    }, { threshold: 0.3 });
    $$("[data-section]").forEach(function (el) { sectionObserver.observe(el); });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-track], a[href]");
    if (!t) return;
    var name = t.getAttribute("data-track");
    if (name) track("click", { name: name, text: (t.textContent || "").trim().slice(0, 80) });
    else if (t.hostname && t.hostname !== location.hostname) track("click", { name: "outbound_link", href: t.href });
  });

  /* ---------- videos: only shown once a YouTube id is set in data-youtube ---------- */
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  var ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise(function (res, rej) {
      if (window.YT && YT.Player) return res();
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(); };
      var s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = rej;
      document.head.appendChild(s);
      setTimeout(rej, 6000);
    });
    return ytReady;
  }
  function ytId(v) {
    v = (v || "").trim();
    var m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : "");
  }

  function initVSL(el) {
    var id = ytId(el.getAttribute("data-youtube"));
    var name = el.getAttribute("data-vsl") || "video";
    if (!id) return; // no video yet: its block stays hidden
    $$('[data-if-video="' + name + '"]').forEach(function (n) { n.hidden = false; });
    var len = el.getAttribute("data-length");
    el.innerHTML = '<button class="vsl-poster" type="button" aria-label="Play video">' +
      '<span class="vsl-play">' + PLAY + "</span>" + (len ? '<span class="vsl-len">' + esc(len) + "</span>" : "") + "</button>";
    var poster = el.firstChild;
    var hi = new Image();
    hi.onload = function () { poster.style.backgroundImage = "url(" + (hi.naturalWidth > 200 ? hi.src : "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg") + ")"; };
    hi.onerror = function () { poster.style.backgroundImage = "url(https://i.ytimg.com/vi/" + id + "/hqdefault.jpg)"; };
    hi.src = "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
    poster.addEventListener("click", function () { playVSL(el, id, name); }, { once: true });
  }

  function playVSL(el, id, name) {
    track("video_click", { video: name });
    var key = "gba_vsl_" + name;
    var maxPct = parseInt(LS.getItem(key), 10) || 0, marks = {}, watched = 0, timer = null, started = false, player;
    var holder = document.createElement("div");
    el.innerHTML = "";
    el.appendChild(holder);

    function progress(pct) {
      if (pct > maxPct) { maxPct = pct; LS.setItem(key, String(pct)); }
      [25, 50, 75, 95].forEach(function (m) {
        if (pct >= m && !marks[m]) {
          marks[m] = 1;
          var lead = {}; lead[name === "landing" ? "vsl_watched_pct" : "thank_you_video_pct"] = maxPct;
          track("video_progress", { video: name, pct: m, seconds_watched: watched }, lead);
        }
      });
    }
    function tick() {
      try {
        var d = player.getDuration(), t = player.getCurrentTime();
        watched++;
        if (d > 0) progress(Math.floor(t / d * 100));
      } catch (e) {}
    }
    function fallback() {
      el.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      track("video_play", { video: name, tracking: "basic" });
    }
    loadYT().then(function () {
      var vars = { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 };
      if (/^https?:/.test(location.origin)) vars.origin = location.origin;
      player = new YT.Player(holder, {
        host: "https://www.youtube-nocookie.com",
        videoId: id,
        playerVars: vars,
        events: {
          onReady: function (e) { try { e.target.playVideo(); } catch (x) {} },
          onStateChange: function (e) {
            if (e.data === YT.PlayerState.PLAYING) {
              if (!started) { started = true; track("video_play", { video: name }); }
              clearInterval(timer); timer = setInterval(tick, 1000);
            } else {
              clearInterval(timer);
              if (e.data === YT.PlayerState.PAUSED) track("video_pause", { video: name, seconds_watched: watched, pct: maxPct });
              if (e.data === YT.PlayerState.ENDED) { progress(100); track("video_complete", { video: name, seconds_watched: watched }); }
            }
          }
        }
      });
    }, fallback);
  }
  $$(".vsl[data-vsl]").forEach(initVSL);

  /* ---------- thank-you page: use their first name ---------- */
  var fname = SS.getItem("gba_first_name") || (readJSON(LS, "gba_contact") || {}).first || "";
  if (fname) $$("[data-first-name]").forEach(function (n) { n.textContent = fname; n.parentNode.hidden = false; });

  /* ---------- mobile sticky button: hidden while the hero or the form is on screen ---------- */
  var sticky = $("#sticky-cta");
  if (sticky && "IntersectionObserver" in window) {
    var vis = [];
    var hideEls = $$("[data-sticky-hide]");
    var stickyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { vis[hideEls.indexOf(en.target)] = en.isIntersecting; });
      sticky.classList.toggle("on", !vis.some(Boolean));
    }, { threshold: 0 });
    hideEls.forEach(function (el) { stickyObserver.observe(el); });
  }

  /* ---------- booking, step 1: the form on the page ---------- */
  var form1 = $("#apply-form");
  if (!form1) return;

  // Steps 2 and 3 live here so every page asks exactly the same questions.
  var holder = document.createElement("div");
  holder.innerHTML =
    '<dialog class="modal" id="apply-modal" aria-labelledby="m-title" data-step="2"><div class="wo">' +
      '<div class="wo-head"><span class="t d">Work order</span>' +
        '<span class="m-steps" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i></span>' +
        '<span class="no" id="m-count">Step 2 of 3</span>' +
        '<button class="m-x" type="button" id="m-close" aria-label="Close">&times;</button></div>' +
      '<form class="m-body" id="pane-2" novalidate>' +
        '<h2 id="m-title">Two quick questions</h2>' +
        '<p class="intro">So the call is about your business, not small talk.</p>' +
        '<div class="fi"><label for="q-website">Company website</label>' +
          '<input id="q-website" name="website" type="text" inputmode="url" autocomplete="url" placeholder="yourcompany.com" required>' +
          '<p class="err" id="q-website-err">Please add your website.</p></div>' +
        '<div class="fi"><label for="q-topic">What do you want to talk about? <span class="opt">(optional)</span></label>' +
          '<textarea id="q-topic" name="topic" rows="3" maxlength="500" placeholder="e.g. getting more office build-out projects in Austin"></textarea></div>' +
        '<p class="err" id="q-err" role="alert">Please add your website.</p>' +
        '<button class="btn wide" type="submit" data-track="step2_submit">Next: pick a time <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h11M10 4.5L14.5 9 10 13.5" stroke="currentColor" stroke-width="2"/></svg></button>' +
        '<p class="m-note">Your answers go straight to Salvador, nobody else.</p>' +
      "</form>" +
      '<div class="m-body" id="pane-3" hidden>' +
        "<h2>Pick a time that works</h2>" +
        '<p class="intro">30 minutes with Salvador. You\'ll get a calendar invite right away.</p>' +
        '<div class="cal-frame" id="cal-frame"><div class="cal-wait">Loading calendar…</div></div>' +
        '<p class="cal-alt">Calendar not loading? <a href="' + esc(CONFIG.calendly) + '" target="_blank" rel="noopener" data-track="calendly_fallback">Open it in a new tab</a>.</p>' +
      "</div>" +
    "</div></dialog>";
  modal = holder.firstChild;
  document.body.appendChild(modal);

  var form2 = $("#pane-2"), pane3 = $("#pane-3"), calFrame = $("#cal-frame");
  var contact = readJSON(LS, "gba_contact") || {};
  var answers = readJSON(LS, "gba_answers") || null;

  // bring back what they typed last time on this device
  ["name", "email", "phone"].forEach(function (k) { if (contact[k]) form1.elements[k].value = contact[k]; });

  function setErr(input, errEl, bad) {
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    if (errEl) errEl.classList.toggle("on", bad);
    if (bad) input.setAttribute("aria-describedby", errEl.id); else input.removeAttribute("aria-describedby");
  }

  var started1 = false;
  form1.addEventListener("focusin", function () { if (!started1) { started1 = true; track("form_start", { form: "apply" }); } });
  $$("input", form1).forEach(function (inp) {
    inp.addEventListener("change", function () { if (inp.value.trim() && inp.name !== "company_url") track("field_filled", { form: "apply", field: inp.name }); });
  });

  form1.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form1.elements.company_url.value) return; // bot
    var name = form1.elements.name, email = form1.elements.email, phone = form1.elements.phone;
    var badName = name.value.trim().length < 2;
    var badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    var badPhone = phone.value.replace(/\D/g, "").length < 7;
    setErr(name, $("#a-name-err"), badName);
    setErr(email, $("#a-email-err"), badEmail);
    setErr(phone, $("#a-phone-err"), badPhone);
    if (badName || badEmail || badPhone) {
      track("form_error", { form: "apply", fields: [badName && "name", badEmail && "email", badPhone && "phone"].filter(Boolean).join(",") });
      (badName ? name : badEmail ? email : phone).focus();
      return;
    }
    var full = name.value.trim().replace(/\s+/g, " ");
    contact = { name: full, first: full.split(" ")[0], last: full.split(" ").slice(1).join(" "), email: email.value.trim().toLowerCase(), phone: phone.value.trim() };
    writeJSON(LS, "gba_contact", contact);
    SS.setItem("gba_first_name", contact.first);
    track("apply_step1", { form: "apply" }, { status: "Applied", name: contact.name, email: contact.email, phone: contact.phone, applied_at: nowISO() });
    openModal(answers ? 3 : 2);
  });

  function setStep(n) {
    modal.setAttribute("data-step", String(n));
    $("#m-count").textContent = "Step " + n + " of 3";
    $$(".m-steps i", modal).forEach(function (i, idx) { i.classList.toggle("on", idx < n); });
    form2.hidden = n !== 2;
    pane3.hidden = n !== 3;
    if (n === 3) loadCalendly();
  }
  function openModal(step) {
    setStep(step);
    if (modal.showModal) { if (!modal.open) modal.showModal(); } else modal.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
    track("popup_open", { step: step });
    if (step === 2) setTimeout(function () { var w = $("#q-website"); if (!w.value) w.focus(); }, 80);
  }
  function closeModal() {
    track("popup_close", { step: modal.getAttribute("data-step"), booked: LS.getItem("gba_booked") === "1" });
    if (modal.close) modal.close(); else modal.removeAttribute("open");
    document.documentElement.style.overflow = "";
  }
  modal.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
  modal.addEventListener("cancel", function (e) { e.preventDefault(); closeModal(); });
  $("#m-close").addEventListener("click", closeModal);

  /* ---------- step 2: two quick questions (website required, topic optional) ---------- */
  // Industry pages (e.g. /lead-generation-for-office-movers) set data-industry; it's saved with the answers.
  var pageIndustry = document.body.getAttribute("data-industry") || "";
  var siteInput = form2.elements.website, topicInput = form2.elements.topic;
  if (answers) {
    if (answers.website) siteInput.value = answers.website;
    if (answers.topic) topicInput.value = answers.topic;
  }
  siteInput.addEventListener("input", function () {
    if (siteInput.value.trim().length >= 3) { setErr(siteInput, $("#q-website-err"), false); $("#q-err").classList.remove("on"); }
  });
  [siteInput, topicInput].forEach(function (inp) {
    inp.addEventListener("change", function () { track("field_filled", { form: "questions", field: inp.name }); });
  });
  form2.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = siteInput.value.trim().length < 3;
    setErr(siteInput, $("#q-website-err"), bad);
    $("#q-err").classList.toggle("on", bad);
    if (bad) {
      track("form_error", { form: "questions", fields: "website" });
      siteInput.focus();
      return;
    }
    answers = { website: siteInput.value.trim(), topic: topicInput.value.trim() };
    if (pageIndustry) answers.industry = pageIndustry;
    writeJSON(LS, "gba_answers", answers);
    // Stored in the shared leads table's existing columns: website -> website,
    // "What do you want to talk about?" -> automate_first, the industry page -> business.
    track("apply_step2", { form: "questions", topic: answers.topic, industry: pageIndustry },
      { status: "Qualified", qualified_at: nowISO(), website: answers.website, automate_first: answers.topic, business: pageIndustry });
    setStep(3);
  });

  /* ---------- step 3: Calendly, inside the popup ---------- */
  var calLoaded = false;
  function loadCalendly() {
    if (calLoaded) return;
    calLoaded = true;
    var s = document.createElement("script");
    s.src = "https://assets.calendly.com/assets/external/widget.js";
    s.async = true;
    s.onload = function () {
      calFrame.innerHTML = "";
      var u = {};
      var src = Object.assign({}, first, last);
      if (src.utm_source) u.utmSource = src.utm_source;
      if (src.utm_medium) u.utmMedium = src.utm_medium;
      if (src.utm_campaign) u.utmCampaign = src.utm_campaign;
      if (src.utm_content) u.utmContent = src.utm_content;
      if (src.utm_term) u.utmTerm = src.utm_term;
      window.Calendly.initInlineWidget({
        url: CONFIG.calendly + "?hide_gdpr_banner=1&primary_color=10332b",
        parentElement: calFrame,
        prefill: { name: contact.name || "", firstName: contact.first || "", lastName: contact.last || "", email: contact.email || "" },
        utm: u
      });
    };
    s.onerror = function () {
      calFrame.innerHTML = '<div class="cal-wait"><a class="btn" href="' + esc(CONFIG.calendly) + '" target="_blank" rel="noopener">Open the calendar</a></div>';
      track("calendly_error", {});
    };
    document.head.appendChild(s);
  }

  window.addEventListener("message", function (e) {
    var host = "";
    try { host = new URL(e.origin).hostname; } catch (x) { return; }
    if (!/(^|\.)calendly\.com$/.test(host)) return;
    var ev = e.data && e.data.event;
    if (typeof ev !== "string" || ev.indexOf("calendly.") !== 0) return;
    if (ev === "calendly.event_type_viewed") track("calendar_view", {});
    else if (ev === "calendly.date_and_time_selected") track("calendar_time_picked", {});
    else if (ev === "calendly.event_scheduled") {
      var pl = e.data.payload || {};
      var evUri = (pl.event && pl.event.uri) || "", invUri = (pl.invitee && pl.invitee.uri) || "";
      LS.setItem("gba_booked", "1");
      track("call_booked", { calendly_event: evUri, calendly_invitee: invUri },
        Object.assign({ status: "Booked", booked_at: nowISO(), calendly_event: evUri, calendly_invitee: invUri }, contact.email ? { email: contact.email } : {}));
      $(".cal-alt", pane3).textContent = "You're booked. Taking you to the next step…";
      setTimeout(function () { flush(true); location.href = CONFIG.thankYou; }, 1400);
    }
  });

  // in-page links to the form: scroll, then put the cursor in the first empty field
  $$('a[href="#apply"]').forEach(function (a) {
    a.addEventListener("click", function () {
      setTimeout(function () {
        var empty = $$("input:not(.hp)", form1).filter(function (i) { return !i.value; })[0];
        if (empty) empty.focus({ preventScroll: true });
      }, 600);
    });
  });
})();
