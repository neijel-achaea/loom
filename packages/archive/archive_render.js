// archive_render -- draws the 'Archive' custom tab (#557) from A.tab, which
// A.reload fills from IndexedDB (one scan per change of filter, so this
// draw itself never waits on the store). House style: ink panel, serif
// small-caps headings, monospace times. Mockup:
// https://claude.ai/artifact/128TTzSu52QHU6UCe3PsLp (Ricardo: foldable day
// strip, open on a new install; org and kind as two dropdowns).
if (!client.loom || !client.loom.archive || !client.loom.archive.line) run_function("archive_setup", [], "archive");
var A = client.loom.archive;
var T = A.tab;
var V = A.view;

// Tab theme (#310): loom's city palette when one is on, else this tab's own
// colours (archive slate).
var TH = (client.loom && client.loom.theme) || {};
var ACC = TH.acc || "#9db4c8";
var DEEP = TH.deep || "#4f6378";
var HI = TH.hi || "#eef2f6";
var TXT = TH.txt || "#dde3e9";
var MUTED = TH.muted || "#808b96";
var DIM = TH.dim || "#5f6873";
var RULE = TH.rule || "#222a33";
var BG = TH.bg || "#0e1216";
var PANEL = TH.panel || "#161c23";
var EDGE = TH.edge || "#2e3945";
var MISS = "#e0913f";
// Kinds (#558) keep their own colours whatever the theme: they mean something.
var KINDS = [["donation", "donation", "#e2bd5a"], ["creditsale", "credit sale", "#7fb7c9"], ["credittransfer", "credits out", "#c49bd6"],
  ["promotion", "promotion", "#93cf8a"], ["office", "office", "#d9a6a0"], ["upkeep", "upkeep", "#a8b878"], ["other", "other", "#6b7580"]];
var SERIF = "Georgia,'Palatino Linotype','Book Antiqua',serif";
var MONO = "Consolas,'DejaVu Sans Mono',monospace";
var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function caps(t, col, extra) { return '<span style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.12em;color:' + (col || DEEP) + ';' + (extra || '') + '">' + t + '</span>'; }
function call(fn, arg) { return "window.loomArchive&&window.loomArchive." + fn + "(" + (arg || "") + ")"; }
// With social (link social-archive, #562): every capitalised word social
// knows, in that person's colour, as Comms does. Answers kept for this draw.
// Your own name in yellow (Ricardo), with or without social.
var LL = client.loom && client.loom.loom;
var ME = A.me ? A.me.toLowerCase() : "";
var SELF = "#f0d060";
var nameCache = {};
function names(tx) {
  if (!ME && (!LL || !LL.answer)) return esc(tx);
  return String(tx).split(/\b([A-Z][a-z]+)\b/).map(function (p, i) {
    if (i % 2 === 0) return esc(p);
    var k = p.toLowerCase();
    if (!nameCache.hasOwnProperty(k)) nameCache[k] = k === ME ? SELF : ((LL && LL.answer && LL.answer("archive", "person.colour", p)) || "");
    return nameCache[k] ? '<span style="color:' + esc(nameCache[k]) + ';">' + esc(p) + '</span>' : esc(p);
  }).join("");
}
function kindOf(k) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0] === k) return KINDS[i]; return null; }

var html = '<div id="loom-archive" style="box-sizing:border-box;min-height:100%;padding:8px 10px 14px;background:' + BG + ';color:' + TXT + ';font:12px/1.45 ' + SERIF + ';">';

// --- header ---
var size = T ? (T.bytes > 1048576 ? (T.bytes / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(T.bytes / 1024)) + " KB") : "";
html += '<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid ' + EDGE + ';padding-bottom:3px;">' +
  caps("Archive", ACC, "font-size:15px;") +
  '<span style="color:' + MUTED + ';font-size:11px;">' + A.plural(A.orgs.length, "org") + (T ? ' &middot; ' + A.plural(T.total, "entry", "entries") + ' &middot; ' + size : '') + '</span></div>';
var lastRead = A.lastRun ? (A.lastRun.why === "login" ? "read at login " : "last read ") + new Date(A.lastRun.at).toTimeString().slice(0, 5) : (A.run ? "reading now…" : "not read this session");
var newN = 0;
if (A.lastRun && A.lastRun.got) { for (var g in A.lastRun.got) if (A.lastRun.got.hasOwnProperty(g)) newN += A.lastRun.got[g]; }
html += '<div style="display:flex;justify-content:space-between;color:' + MUTED + ';font-size:11px;margin-top:1px;"><span>' + lastRead +
  (A.lastRun ? ' &middot; ' + A.n(newN) + ' new' : '') + '</span><span>' + (T && T.first ? 'since ' + A.short(T.first) + ' ' + T.first.slice(0, 4) : '') + '</span></div>';

if (!A.orgs.length && (!T || !T.total)) {
  html += '<div style="margin-top:14px;color:' + MUTED + ';font-style:italic;">No organisations yet. ARCHIVE ADD CYRENE (the word READLOG takes), then ARCHIVE FETCH.</div>';
} else if (!T) {
  html += '<div style="margin-top:14px;color:' + MUTED + ';font-style:italic;">' + (A.tabError ? esc(A.tabError) : 'Opening the archive…') + '</div>';
} else {
  // --- the last 14 days: one row per organisation ---
  var cols = [];
  for (var ci = 13; ci >= 0; ci--) cols.push(A.addDays(T.today, -ci));
  var orgs = A.orgs.slice(), missedN = 0;
  var strip = '';
  for (var oi = 0; oi < orgs.length; oi++) {
    var o = orgs[oi];
    strip += '<div class="ar-srow"><span style="font-size:11px;color:' + MUTED + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(A.orgName(o)) + '</span>';
    for (var cj = 0; cj < cols.length; cj++) {
      var dt = cols[cj], key = o + "|" + dt, n = T.cells[key] || 0, rec = T.days[key], cls, tip;
      if (dt === T.today) { cls = "ar-ct"; tip = "today so far: " + A.plural(n, "entry", "entries"); }
      else if (rec && rec.state === "missed") { cls = "ar-cm"; tip = "missed: older than the game keeps"; missedN++; }
      else if (n) { cls = n < 5 ? "ar-c1" : (n < 15 ? "ar-c2" : "ar-c3"); tip = A.plural(n, "entry", "entries"); }
      else if (rec) { cls = "ar-c0"; tip = "no activity"; }
      else { cls = "ar-cn"; tip = "not read"; }
      strip += '<span class="ar-cell ' + cls + '" title="' + esc(A.orgName(o) + ", " + A.short(dt) + ": " + tip) + '"></span>';
    }
    strip += '</div>';
  }
  // Date labels under the first column, the eighth and today's, on the
  // same grid as the rows (Ricardo: they sat apart from their cells).
  strip += '<div class="ar-srow" style="height:auto;font:9px ' + MONO + ';color:' + DIM + ';margin-top:1px;">' +
    '<span style="grid-column:2;white-space:nowrap;">' + A.short(cols[0]) + '</span>' +
    '<span style="grid-column:9;justify-self:center;white-space:nowrap;">' + A.short(cols[7]) + '</span>' +
    '<span style="grid-column:15;justify-self:end;white-space:nowrap;">today</span></div>';
  strip += '<div style="display:flex;flex-wrap:wrap;gap:3px 10px;margin-top:4px;font-size:10px;color:' + MUTED + ';">' +
    '<span><span class="ar-cell ar-c2 ar-key"></span> entries</span><span><span class="ar-cell ar-c0 ar-key"></span> quiet day</span>' +
    '<span><span class="ar-cell ar-cm ar-key"></span> missed (the game forgot)</span><span><span class="ar-cell ar-ct ar-key"></span> today, so far</span></div>';
  html += '<div style="margin-top:9px;">' +
    '<div onclick="' + call("fold") + '" style="cursor:pointer;user-select:none;font-size:11px;padding-bottom:3px;">' +
    '<span class="ar-arrow" style="color:' + DEEP + ';"></span>' + caps("Last 14 days") +
    (missedN ? '<span class="ar-gap" style="color:' + MISS + ';font-style:italic;"> &middot; ' + A.plural(missedN, "day") + ' missed</span>' : '') + '</div>' +
    '<div class="ar-strip">' + strip + '</div></div>';

  // --- filters ---
  // Nexus redraws a tab from its last HTML whenever new output arrives, which
  // closed a native dropdown and wiped a half-typed search (Ricardo). So no
  // form fields: each dropdown is a button and a list in the HTML, shown by
  // a body class (outside the tab, so a redraw keeps it open); the search is
  // typed in the input line (ARCHIVE SEARCH), as questbook's step edits are.
  var known = orgs.slice();
  for (var ko in T.orgCount) if (T.orgCount.hasOwnProperty(ko) && known.indexOf(ko) < 0) known.push(ko);
  var pick = function (id, label, value, items) {
    var out = '<div style="flex:1;min-width:0;">' + caps(label, MUTED, "font-size:10px;display:block;") +
      '<div class="ar-dd" onclick="' + call("menu", "'" + id + "'") + '"><span class="ar-ddv">' + esc(value) + '</span><span class="ar-ddc"></span></div>' +
      '<div class="ar-menu ar-menu-' + id + '">';
    for (var it = 0; it < items.length; it++) out += '<div class="ar-mi' + (items[it][2] ? ' ar-on' : '') + '" onclick="' + call(id, "'" + esc(items[it][0]) + "'") + '">' + esc(items[it][1]) + '</div>';
    return out + '</div></div>';
  };
  var orgItems = [["all", "All organisations", V.org === "all"]], orgNow = "All organisations";
  for (var ok = 0; ok < known.length; ok++) {
    var oLabel = A.orgName(known[ok]) + (orgs.indexOf(known[ok]) < 0 ? " (old)" : "");
    orgItems.push([known[ok], oLabel, V.org === known[ok]]);
    if (V.org === known[ok]) orgNow = oLabel;
  }
  html += '<div style="border-top:1px solid ' + RULE + ';margin-top:8px;padding-top:7px;display:flex;gap:8px;align-items:flex-start;">' + pick("org", "org", orgNow, orgItems);
  // Kinds come with the sorting rules (#558); until any entry has one, no dropdown.
  if (T.kinds) {
    var kindItems = [["all", "Every kind", V.kind === "all"]], kindNow = "Every kind";
    for (var kk = 0; kk < KINDS.length; kk++) {
      var kLabel = KINDS[kk][1].charAt(0).toUpperCase() + KINDS[kk][1].slice(1);
      kindItems.push([KINDS[kk][0], kLabel, V.kind === KINDS[kk][0]]);
      if (V.kind === KINDS[kk][0]) kindNow = kLabel;
    }
    html += pick("kind", "kind", kindNow, kindItems);
  }
  html += '</div>';
  html += '<div style="display:flex;gap:6px;align-items:center;margin-top:6px;">' + caps("find", MUTED, "font-size:11px;") +
    '<div class="ar-dd ar-find" onclick="' + call("type") + '" title="puts ARCHIVE SEARCH in the input line: type, then Enter">' +
    (V.q ? '<span class="ar-ddv" style="color:' + HI + ';">' + esc(V.q) + '</span>' : '<span class="ar-ddv" style="color:' + DIM + ';font-style:italic;">name, reason, item…</span>') + '</div>' +
    (V.q ? '<span onclick="' + call("find", "''") + '" title="clear" style="cursor:pointer;color:' + MUTED + ';padding:0 3px;">&times;</span>' : '') +
    '<span style="font-size:11px;color:' + MUTED + ';white-space:nowrap;">' + A.n(T.match) + ' of ' + A.n(T.total) + '</span></div>';

  // --- entries, newest first, grouped by day ---
  html += '<div style="margin-top:8px;">';
  if (!T.rows.length) {
    html += '<div style="color:' + MUTED + ';font-style:italic;text-align:center;padding:14px 0;">' + (T.total ? 'Nothing matches.' : 'Nothing kept yet: ARCHIVE FETCH reads the logs now.') + '</div>';
  }
  var oneOrg = V.org !== "all";
  // Days and times as shown (ARCHIVE TIME): the game's, or your clock's.
  var todayShown = A.timeMode === "local" ? A.localToday() : T.today;
  var day = null, block = '', counts = {}, order = [];
  var flush = function () {
    if (!day) return;
    var parts = [];
    for (var p = 0; p < order.length; p++) parts.push(esc(A.orgName(order[p])) + ' ' + counts[order[p]]);
    var quiet = T.quiet[day] || 0;
    var d = new Date(A.toMs(day));
    html += '<div style="margin-top:8px;"><div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid ' + EDGE + ';margin-bottom:1px;">' +
      caps(DAYS[d.getUTCDay()] + ' ' + A.short(day) + (day === todayShown ? ' &middot; today' : '') + (day.slice(0, 4) !== todayShown.slice(0, 4) ? ' ' + day.slice(0, 4) : ''), ACC, "font-size:12px;") +
      '<span style="font-size:10px;color:' + MUTED + ';">' + parts.join(' &middot; ') + (quiet && !oneOrg && V.kind === "all" && !V.q && A.timeMode !== "local" ? ' &middot; ' + quiet + ' quiet' : '') + '</span></div>' + block + '</div>';
  };
  for (var ri = 0; ri < T.rows.length; ri++) {
    var e = T.rows[ri];
    var wh = A.when(e.ts);
    if (wh.date !== day) { flush(); day = wh.date; block = ''; counts = {}; order = []; }
    if (!counts[e.org]) { counts[e.org] = 0; order.push(e.org); }
    counts[e.org]++;
    var kd = kindOf(e.kind);
    block += '<div class="ar-row"><span class="ar-t">' + wh.hm + '</span>' +
      (T.kinds ? '<span class="ar-dot" style="background:' + (kd ? kd[2] : DIM) + ';" title="' + (kd ? kd[1] : "not sorted") + '"></span>' : '') +
      '<span class="ar-x">' + (oneOrg ? '' : '<span class="ar-org">' + esc(A.orgName(e.org)) + '</span> ') + names(e.text) + '</span></div>';
  }
  flush();
  html += '</div>';
  html += '<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:11px;color:' + MUTED + ';border-top:1px solid ' + EDGE + ';margin-top:8px;padding-top:4px;">' +
    '<span>showing ' + A.n(T.rows.length) + ' of ' + A.n(T.match) + ' &middot; <span class="ar-link" title="ARCHIVE TIME LOCAL|GAME" onclick="' + call("time") + '">' + esc(A.zoneName()) + '</span>' +
    (T.rows.length < T.match ? ' &middot; <span class="ar-link" onclick="' + call("more") + '">more</span>' : '') + '</span>' +
    '<span style="display:flex;gap:12px;"><span class="ar-link" onclick="' + call("exp") + '" title="download everything as JSON, the backup IMPORT takes back">export</span>' +
    '<span class="ar-link" onclick="' + call("imp") + '" title="an archive export, or READLOG text or a Nexus log">import</span></span></div>';
}
html += '</div>';

// The page style: the fold (a body class, so a redraw keeps it), the cells
// and rows, and the panel filling the tab. Set on every draw, so a reimport's
// change shows at once.
try {
  var arSt = document.getElementById("loom-archive-style");
  if (!arSt) {
    arSt = document.createElement("style");
    arSt.id = "loom-archive-style";
    document.head.appendChild(arSt);
    document.body.classList.toggle("loom-ar-fold", A.stripClosed === true);
  }
  var arCss = '.flexlayout__tab:has(#loom-archive) { background: ' + BG + ' !important; } .flexlayout__tab:has(#loom-archive) > * { min-height: 100%; }' +
    ' body.loom-ar-fold #loom-archive .ar-strip { display: none; } #loom-archive .ar-gap { display: none; } body.loom-ar-fold #loom-archive .ar-gap { display: inline; }' +
    ' #loom-archive .ar-arrow::before { content: "\\25BE  "; } body.loom-ar-fold #loom-archive .ar-arrow::before { content: "\\25B8  "; }' +
    ' #loom-archive .ar-cell { display: inline-block; width: 17px; height: 12px; border-radius: 2px; box-sizing: border-box; flex: none; }' +
    // The strip: names, then 14 columns sharing the tab's width (a cell
    // at most 32 px wide, so a wide tab doesn't stretch it into bars).
    ' #loom-archive .ar-strip { max-width: 560px; }' +
    ' #loom-archive .ar-srow { display: grid; grid-template-columns: minmax(70px, 110px) repeat(14, minmax(0, 32px)); gap: 2px; align-items: center; height: 15px; }' +
    ' #loom-archive .ar-srow .ar-cell { width: 100%; }' +
    ' #loom-archive .ar-key { width: 10px; height: 9px; vertical-align: -1px; }' +
    ' #loom-archive .ar-c0 { border: 1px solid ' + EDGE + '; } #loom-archive .ar-cn { background: transparent; }' +
    ' #loom-archive .ar-c1 { background: ' + DEEP + '; opacity: 0.55; } #loom-archive .ar-c2 { background: ' + DEEP + '; } #loom-archive .ar-c3 { background: ' + ACC + '; }' +
    ' #loom-archive .ar-cm { background: repeating-linear-gradient(45deg, ' + MISS + ' 0 2px, transparent 2px 5px); border: 1px solid #6b4a26; }' +
    ' #loom-archive .ar-ct { background: ' + DEEP + '; outline: 1px dashed ' + HI + '; outline-offset: -1px; }' +
    ' #loom-archive .ar-row { display: flex; gap: 6px; padding: 2px 0; border-bottom: 1px dotted ' + RULE + '; }' +
    ' #loom-archive .ar-t { font: 10px/1.9 ' + MONO + '; color: ' + DIM + '; flex: none; }' +
    ' #loom-archive .ar-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; flex: none; margin-top: 5px; }' +
    ' #loom-archive .ar-x { flex: 1; min-width: 0; overflow-wrap: anywhere; }' +
    ' #loom-archive .ar-org { font-variant: small-caps; letter-spacing: 0.08em; font-size: 10px; color: ' + MUTED + '; margin-right: 2px; }' +
    ' #loom-archive .ar-link { color: ' + ACC + '; cursor: pointer; } #loom-archive .ar-link:hover { color: ' + HI + '; }' +
    ' #loom-archive .ar-dd { display: flex; align-items: center; gap: 4px; background: ' + PANEL + '; border: 1px solid ' + EDGE + '; border-radius: 3px; padding: 3px 6px; cursor: pointer; user-select: none; min-height: 18px; }' +
    ' #loom-archive .ar-find { flex: 1; min-width: 0; } #loom-archive .ar-ddv { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
    ' #loom-archive .ar-ddc::before { content: "\\25BE"; color: ' + MUTED + '; }' +
    ' #loom-archive .ar-menu { display: none; margin-top: 2px; background: ' + PANEL + '; border: 1px solid ' + EDGE + '; border-radius: 3px; padding: 2px 0; }' +
    ' body.loom-ar-open-org #loom-archive .ar-menu-org, body.loom-ar-open-kind #loom-archive .ar-menu-kind { display: block; }' +
    ' #loom-archive .ar-mi { padding: 2px 8px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
    ' #loom-archive .ar-mi:hover { background: ' + EDGE + '; color: ' + HI + '; } #loom-archive .ar-on { color: ' + ACC + '; }';
  if (arSt.textContent !== arCss) arSt.textContent = arCss;
} catch (e) {}
try { set_custom_tab_html("Archive", html); } catch (e) {}
