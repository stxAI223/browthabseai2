/**
 * Growth Base AI: funnel data -> Google Sheet.
 *
 * Receives every event from the website (js/site.js) and writes:
 *   Leads  - one row per person who applied, updated as they move along
 *            (Applied -> Qualified -> Booked), with their answers, video watched %, and source.
 *   Events - every single action: page views, scroll, clicks, video, each form step, popup closes, bookings.
 *   Funnel - conversion numbers, calculated live from the two tabs above.
 *
 * Setup (about 3 minutes, see README.md in this folder):
 *   1. New Google Sheet -> Extensions -> Apps Script -> paste this whole file -> Save.
 *   2. Run the function "setup" once (pick it in the toolbar, press Run, allow access).
 *   3. Deploy -> New deployment -> type "Web app" -> Execute as: Me, Who has access: Anyone -> Deploy.
 *   4. Copy the Web app URL (ends in /exec) into CONFIG.endpoint at the top of js/site.js.
 */

var EVENT_HEADERS = ["timestamp", "lead_id", "session_id", "event", "page", "device",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "ref", "details"];

var LEAD_HEADERS = ["lead_id", "status", "name", "email", "phone",
  "website", "industry", "service_area", "revenue", "contract_value", "lead_sources", "timeline",
  "applied_at", "qualified_at", "booked_at", "calendly_event", "calendly_invitee",
  "vsl_watched_pct", "thank_you_video_pct", "visits", "device",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref",
  "last_utm_source", "last_utm_campaign", "referrer", "landing_url", "first_seen", "last_update"];

var STATUS_RANK = { "Applied": 1, "Qualified": 2, "Booked": 3 };
// fields where a bigger number should win (so a re-watch never lowers it)
var MAX_FIELDS = { vsl_watched_pct: 1, thank_you_video_pct: 1, visits: 1 };
// fields that keep their first value
var KEEP_FIRST = { first_seen: 1, referrer: 1, landing_url: 1, utm_source: 1, utm_medium: 1, utm_campaign: 1, utm_content: 1, utm_term: 1, ref: 1, applied_at: 1 };

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var body = JSON.parse(e.postData.contents);
    var list = Array.isArray(body) ? body.slice(0, 20) : [body];
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    list.forEach(function (ev) { handle_(ss, ev); });
    return ContentService.createTextOutput("ok");
  } catch (err) {
    return ContentService.createTextOutput("error");
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Growth Base AI funnel endpoint is running.");
}

function handle_(ss, ev) {
  if (!ev || typeof ev.event !== "string" || typeof ev.lead_id !== "string") return;
  var ts = new Date();
  var events = sheet_(ss, "Events", EVENT_HEADERS);
  events.appendRow([ts, clean_(ev.lead_id), clean_(ev.session_id), clean_(ev.event), clean_(ev.page), clean_(ev.device),
    clean_(ev.utm_source), clean_(ev.utm_medium), clean_(ev.utm_campaign), clean_(ev.utm_content), clean_(ev.ref),
    clean_(JSON.stringify(ev.data || {}), 2000)]);
  if (ev.lead && typeof ev.lead === "object") upsertLead_(ss, ev.lead_id, ev.lead, ts);
}

function upsertLead_(ss, leadId, lead, ts) {
  var sh = sheet_(ss, "Leads", LEAD_HEADERS);
  var col = {};
  LEAD_HEADERS.forEach(function (h, i) { col[h] = i; });
  var found = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1)
    .createTextFinder(leadId).matchEntireCell(true).findNext();

  if (!found) {
    if (!lead.status) return; // only people who applied get a row; visitors stay in Events
    var row = LEAD_HEADERS.map(function (h) { return h in lead ? clean_(lead[h]) : ""; });
    row[col.lead_id] = leadId;
    row[col.last_update] = ts;
    sh.appendRow(row);
    return;
  }

  var r = found.getRow();
  var range = sh.getRange(r, 1, 1, LEAD_HEADERS.length);
  var cur = range.getValues()[0];
  LEAD_HEADERS.forEach(function (h, i) {
    if (!(h in lead) || h === "lead_id") return;
    var v = lead[h];
    if (v === "" || v === null || v === undefined) return;
    if (h === "status") {
      if ((STATUS_RANK[v] || 0) > (STATUS_RANK[cur[i]] || 0)) cur[i] = v;
    } else if (MAX_FIELDS[h]) {
      if (Number(v) > Number(cur[i] || 0)) cur[i] = Number(v);
    } else if (KEEP_FIRST[h]) {
      if (cur[i] === "" || cur[i] === null) cur[i] = clean_(v);
    } else {
      cur[i] = clean_(v);
    }
  });
  cur[col.last_update] = ts;
  range.setValues([cur]);
}

function sheet_(ss, name, headers) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

// keep cells safe and short: no formulas from the outside world
function clean_(v, max) {
  if (v === null || v === undefined) return "";
  if (typeof v === "number" || typeof v === "boolean") return v;
  var s = String(v).slice(0, max || 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

/** Run once from the editor. Creates the tabs, headers and the Funnel dashboard. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var leads = sheet_(ss, "Leads", LEAD_HEADERS);
  sheet_(ss, "Events", EVENT_HEADERS);
  leads.getRange("E:E").setNumberFormat("@"); // phone numbers stay text

  var f = ss.getSheetByName("Funnel") || ss.insertSheet("Funnel", 0);
  f.clear();
  var L = function (h) { return colLetter_(LEAD_HEADERS.indexOf(h) + 1); };
  var views = function (page) {
    return 'IFERROR(COUNTUNIQUE(FILTER(Events!B2:B, Events!D2:D="page_view", Events!E2:E="' + page + '")), 0)';
  };
  var rows = [
    ["Growth Base AI funnel", "", ""],
    ["", "People", "% of visitors"],
    ["Visited the site or the /book page", '=IFERROR(COUNTUNIQUE(FILTER(Events!B2:B, Events!D2:D="page_view", (Events!E2:E="home")+(Events!E2:E="book"))), 0)', ""],
    ["  of those, visited /book (outreach page)", "=" + views("book"), "=IFERROR(B4/B$3, 0)"],
    ["Pressed play on the /book video", '=IFERROR(COUNTUNIQUE(FILTER(Events!B2:B, Events!D2:D="video_play", Events!E2:E="book")), 0)', "=IFERROR(B5/B$3, 0)"],
    ["Started the form", '=IFERROR(COUNTUNIQUE(FILTER(Events!B2:B, Events!D2:D="form_start")), 0)', "=IFERROR(B6/B$3, 0)"],
    ["Applied (name, email, phone)", "=COUNTA(Leads!A2:A)", "=IFERROR(B7/B$3, 0)"],
    ["Answered the questions", '=COUNTIF(Leads!B2:B, "Qualified") + COUNTIF(Leads!B2:B, "Booked")', "=IFERROR(B8/B$3, 0)"],
    ["Booked a call", '=COUNTIF(Leads!B2:B, "Booked")', "=IFERROR(B9/B$3, 0)"],
    ["Watched the thank-you video", '=IFERROR(COUNTUNIQUE(FILTER(Events!B2:B, Events!D2:D="video_play", Events!E2:E="thank-you")), 0)', "=IFERROR(B10/B$3, 0)"],
    ["", "", ""],
    ["Applicants by source", "", ""]
  ];
  f.getRange(1, 1, rows.length, 3).setValues(rows);
  f.getRange("A13").setFormula('=IFERROR(QUERY(Leads!A2:' + L("last_update") + ', "select ' + L("utm_source") +
    ', count(A) where A is not null group by ' + L("utm_source") + ' pivot B", 0), "No applicants yet")');
  f.getRange("A1").setFontSize(16).setFontWeight("bold");
  f.getRange("A2:C2").setFontWeight("bold");
  f.getRange("A12").setFontWeight("bold");
  f.getRange("C4:C10").setNumberFormat("0.0%");
  f.setColumnWidth(1, 300);
  f.setColumnWidths(2, 2, 130);
  f.setFrozenRows(2);
}

function colLetter_(n) {
  var s = "";
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
