// mining_render -- the Mining tab (#578): four views (Prospect, Where, Mines,
// Legions) under a header that always shows the next prospect and, when
// building would fall short, what's missing. House style of Ripples and
// Coffers: ink panel, serif small-caps headings, monospace rows. Mockup:
// https://claude.ai/artifact/Gtp1EcyHMkemxCPXSDEqLB (Ricardo: split into views).
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
var MI = client.loom.mining;
var TH = (client.loom && client.loom.theme) || {};
// Mining's own colours (ore and lamplight) unless a city theme is on.
var ACC = TH.acc || "#d6a35c";
var DEEP = TH.deep || "#7a5a2e";
var HI = TH.hi || "#f4ede2";
var TXT = TH.txt || "#e6dfd3";
var MUTED = TH.muted || "#8f877b";
var DIM = TH.dim || "#665f55";
var RULE = TH.rule || "#2a2520";
var TRACK = TH.track || "#1d1915";
var BG = TH.bg || "#110f0d";
var PANEL = TH.panel || "#1a1714";
var EDGE = TH.edge || "#3a332b";
var SEL = TH.sel || "#2a2218";
var OK = "#93cf8a";
var BAD = "#e0913f";
var SERIF = "Georgia,'Palatino Linotype','Book Antiqua',serif";
var MONO = "Consolas,'DejaVu Sans Mono',monospace";
var now = Date.now();

function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function js(s) { return esc(String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'")); }
function caps(t, c, size) { return '<span style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.12em;color:' + (c || DEEP) + ';font-size:' + (size || 11) + 'px;">' + t + '</span>'; }
function section(t, right, inner, first) {
  return '<div style="' + (first ? '' : 'border-top:1px solid ' + RULE + ';') + 'margin-top:8px;padding-top:5px;">' +
    '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">' + caps(t) + '<span style="color:' + MUTED + ';">' + (right || '') + '</span></div>' + inner + '</div>';
}
function quiet(t) { return '<div style="color:' + MUTED + ';font-family:' + SERIF + ';font-style:italic;margin:4px 0;">' + t + '</div>'; }
function note(t) { return '<div style="color:' + MUTED + ';margin-top:4px;">' + t + '</div>'; }
function bar(pct, col, h) { pct = Math.max(0, Math.min(100, pct)); return '<div style="background:' + TRACK + ';height:' + (h || 5) + 'px;border-radius:2px;"><div style="background:' + col + ';height:' + (h || 5) + 'px;width:' + Math.round(pct * 10) / 10 + '%;border-radius:2px;"></div></div>'; }
function btn(label, onclick, strong) {
  return '<span onclick="' + onclick + '" style="cursor:pointer;user-select:none;display:inline-block;padding:2px 8px;border-radius:3px;font-family:' + SERIF + ';font-size:11px;border:1px solid ' + (strong ? DEEP : EDGE) + ';background:' + (strong ? DEEP : 'transparent') + ';color:' + (strong ? HI : TXT) + ';">' + label + '</span>';
}
function chip(t, col, on) { return '<span style="display:inline-block;padding:0 7px;border-radius:8px;border:1px solid ' + (col || EDGE) + ';color:' + (on || (col && col != EDGE) ? col : MUTED) + ';' + (on ? 'background:' + SEL + ';' : '') + '">' + t + '</span>'; }
function fmt(n) { return MI.fmt(n); }

// ---- Header: the next prospect, and what building lacks -----------------
var html = '<div id="loom-mining" style="font-family:' + MONO + ';font-size:11px;color:' + TXT + ';background:' + BG + ';border:1px solid ' + RULE + ';padding:7px 8px 8px;min-height:100%;box-sizing:border-box;">';
var glyph = '<svg width="16" height="16" viewBox="0 0 16 16" style="vertical-align:-3px;margin-right:6px;" xmlns="http://www.w3.org/2000/svg"><path d="M2 5 Q8 0 14 5" fill="none" stroke="' + ACC + '" stroke-width="1.6"/><path d="M8 3 L8 15" stroke="' + EDGE + '" stroke-width="1.8"/></svg>';
var nextTxt = MI.next > now ? "next prospect " + MI.dur(MI.next - now) : "prospect ready";
html += '<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid ' + EDGE + ';padding-bottom:4px;">';
html += '<div style="font-family:' + SERIF + ';color:' + ACC + ';font-size:18px;letter-spacing:0.22em;">' + glyph + 'MINING</div>';
html += '<div style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.1em;color:' + (MI.next > now ? DEEP : OK) + ';font-size:13px;">' + nextTxt + '</div></div>';
// What building a mine needs, in one row: hover for the numbers.
var REQ = MI.reqs(), reqh = "";
for (var qi = 0; qi < REQ.length; qi++) {
  var rq = REQ[qi], rc = rq.ok === null ? DIM : rq.ok ? OK : BAD;
  reqh += '<span title="' + esc(rq.tip) + '" style="display:inline-flex;align-items:center;gap:5px;cursor:default;">' +
    '<span style="display:inline-block;width:15px;height:15px;border-radius:8px;text-align:center;line-height:15px;font-size:10px;color:' + BG + ';background:' + rc + ';">' + (rq.ok === null ? "?" : rq.ok ? "&#10003;" : "&#10005;") + '</span>' +
    '<span style="font-family:' + SERIF + ';font-size:12.5px;color:' + (rq.ok === false ? BAD : TXT) + ';">' + rq.label + '</span></span>';
}
html += '<div style="display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:6px;">' + reqh + '</div>';

var VW = [["prospect", "Prospect"], ["where", "Where"], ["mines", "Mines"], ["legions", "Legions"]];
html += '<div style="display:flex;flex-wrap:wrap;gap:4px 14px;margin:5px 0 0;border-bottom:1px solid ' + RULE + ';">';
for (var vi = 0; vi < VW.length; vi++) {
  var on = MI.view === VW[vi][0];
  html += '<span onclick="window.loomMining&&window.loomMining.view(\'' + VW[vi][0] + '\')" style="cursor:pointer;user-select:none;font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.12em;font-size:12px;padding:0 1px 2px;color:' + (on ? ACC : MUTED) + ';border-bottom:2px solid ' + (on ? DEEP : "transparent") + ';margin-bottom:-1px;">' + VW[vi][1] + '</span>';
}
html += '</div>';

// ---- Prospect: what's under way ----------------------------------------
if (MI.view === "prospect") {
  var c = MI.current;
  if (!c) {
    html += quiet("No prospect yet. PROSPECT HIRE at a stronghold starts one; Mining keeps the time.");
  } else {
    var t = MI.times[c.type] || MI.times.general;
    var due = c.at + t.report;
    var title = esc(c.place || "somewhere") + ' <span style="color:' + MUTED + ';">' + esc(c.type == "general" ? "general" : c.what) + (c.untimed ? "" : " · hired " + MI.clock(c.at)) + '</span>';
    var state = c.returned ? '<span style="color:' + OK + ';">crew back</span>' : (now < due ? 'report in ' + MI.dur(due - now) : '<span style="color:' + BAD + ';">overdue: PROSPECT REPORTS</span>');
    var inner = '<div style="display:flex;justify-content:space-between;gap:6px;"><span style="font-family:' + SERIF + ';font-size:13px;color:' + HI + ';">' + title + '</span><span>' + state + '</span></div>';
    var repPct = c.returned ? 100 : (c.untimed ? 0 : (now - c.at) / t.report * 100);
    var nextPct = MI.next ? 100 - Math.max(0, MI.next - now) / t.cooldown * 100 : 100;
    inner += '<div style="display:flex;gap:10px;margin-top:5px;">';
    inner += '<div style="flex:1;"><div style="display:flex;justify-content:space-between;color:' + MUTED + ';"><span>report</span><span>' + (c.returned ? c.found + " lodes · " + c.taken + " built" : "") + '</span></div>' + bar(repPct, c.returned ? OK : ACC) + '</div>';
    inner += '<div style="flex:1;"><div style="display:flex;justify-content:space-between;color:' + MUTED + ';"><span>next prospect</span><span>' + (MI.next > now ? MI.dur(MI.next - now) + " · " + MI.clock(MI.next) : "now") + '</span></div>' + bar(nextPct, MI.next > now ? ACC : OK) + '</div>';
    inner += '</div>';
    html += section("Prospect", "", inner, true);

    var ls = MI.lodes();
    if (c.returned && c.found > c.taken && !ls.length) {
      html += section("Lodes", "", quiet((c.found - c.taken) + " free: PROSPECT REPORTS lists them, PROSPECT HERE in each gives its size."));
    } else if (ls.length) {
      var rows = "", nSkip = 0;
      for (var li = 0; li < ls.length; li++) {
        var l = ls[li], v = MI.verdict(l.comm, l.size);
        var vt = v == "take" ? '<span style="color:' + OK + ';">worth taking</span>' : v == "skip" ? '<span style="color:' + BAD + ';">too small (' + esc(MI.accept[l.comm]) + '+)</span>' : v == "other" ? '<span style="color:' + MUTED + ';">not on your list</span>' : '<span style="color:' + MUTED + ';">size? PROSPECT HERE there</span>';
        var right = l.yielded ? chip("yielded to " + esc(l.yielded), DEEP) : l.claim == "built" ? chip("your mine", DEEP) :
          '<span onclick="window.loomMining&&window.loomMining.claim(' + li + ',\'city\')" style="cursor:pointer;">' + chip("city", l.claim == "city" ? ACC : EDGE, l.claim == "city") + '</span> ' +
          '<span onclick="window.loomMining&&window.loomMining.claim(' + li + ',\'personal\')" style="cursor:pointer;">' + chip("personal", l.claim == "personal" ? ACC : EDGE, l.claim == "personal") + '</span> ' +
          '<span onclick="window.loomMining&&window.loomMining.claim(' + li + ',\'skip\')" title="leave it out of the report" style="cursor:pointer;">' + chip("skip", l.claim == "skip" ? BAD : EDGE, l.claim == "skip") + '</span>';
        if (l.claim == "skip") { nSkip++; vt = '<span style="color:' + MUTED + ';">skipped: left out of the report</span>'; }
        rows += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dotted ' + RULE + ';' + (l.claim == "skip" ? 'opacity:.55;' : '') + '">' +
          '<div><span style="color:' + DIM + ';">' + l.id + '</span> <span style="color:' + HI + ';">' + esc((l.size ? l.size + " " : "") + l.comm) + '</span> <span style="color:' + MUTED + ';">(' + esc(l.room) + ')</span><br>' + vt + '</div>' +
          '<div style="white-space:nowrap;">' + right + '</div></div>';
      }
      html += section("Lodes", ls.length + " free" + (nSkip ? " · " + nSkip + " skipped" : ""), rows);
    }
    var draft = MI.draftReport();
    if (draft) {
      var rep = '<div style="background:' + PANEL + ';border:1px solid ' + RULE + ';padding:5px 6px;line-height:1.45;">' + esc(draft) + '</div>';
      rep += '<div style="display:flex;justify-content:flex-end;gap:6px;margin-top:5px;">' +
        (c.found > c.taken ? btn("tell the clan", "window.loomMining&&window.loomMining.report('tell')") : "") +
        btn(c.reported ? "write again" : "write to the log", "window.loomMining&&window.loomMining.report('log')", !c.reported) + '</div>';
      html += section("Report", c.reported ? '<span style="color:' + OK + ';">logged</span>' : "not logged yet", rep);
    }
  }
  var best = MI.ranked()[0];
  if (best && MI.next <= now) html += note('next: <span style="color:' + TXT + ';">' + esc(best.s.name) + '</span> (' + best.s.room + '), ' + (best.start ? "last prospected " + MI.age(now - best.start.at) + " ago" : "no prospect on record") + '. The Where view ranks them all.');
}

// ---- Where: the strongholds, longest left alone first -------------------
if (MI.view === "where") {
  var RG = [["all", "all"], ["mainland", "mainland"], ["meropis", "Meropis"]];
  var rgh = "";
  for (var ri = 0; ri < RG.length; ri++) rgh += '<span onclick="window.loomMining&&window.loomMining.region(\'' + RG[ri][0] + '\')" style="cursor:pointer;margin-left:4px;">' + chip(RG[ri][1], MI.region == RG[ri][0] ? ACC : EDGE, MI.region == RG[ri][0]) + '</span>';
  var list = MI.ranked(), cells = "", first = true;
  for (var wi = 0; wi < list.length; wi++) {
    var w = list[wi], reg = w.s.region == "Meropis" ? "meropis" : "mainland";
    if (MI.region != "all" && MI.region != reg) continue;
    var frac = w.s.noGeneral ? 0 : (w.age === null ? 1 : Math.min(1, w.age / MI.respawnMs));
    var ready = !w.s.noGeneral && frac >= 1;
    var st = w.s.noGeneral ? "ice only" : ready ? "ready" : "in " + MI.age(MI.respawnMs - w.age);
    var top = first && ready;
    if (!w.s.noGeneral) first = false;
    var tip = w.s.name + " (room " + w.s.room + ", " + w.s.region + ")" + (w.start ? " · last prospect " + MI.age(w.age) + " ago by " + w.start.who : " · no prospect on record") +
      (w.report ? " · last report: " + w.report.text : "") + (w.s.note ? " · " + w.s.note : "") + " · click to walk there";
    var col = ready ? OK : w.s.noGeneral ? DIM : ACC;
    // A clock face filling up as the lodes come back.
    var r = 8, cf = 2 * Math.PI * r;
    var clock = '<svg width="22" height="22" viewBox="0 0 22 22" style="flex:none;" aria-hidden="true"><circle cx="11" cy="11" r="' + r + '" fill="none" stroke="' + TRACK + '" stroke-width="3"/>' +
      (frac > 0 ? '<circle cx="11" cy="11" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-dasharray="' + (cf * frac).toFixed(2) + ' ' + cf.toFixed(2) + '" transform="rotate(-90 11 11)"/>' : '') +
      (ready ? '<circle cx="11" cy="11" r="3" fill="' + OK + '"/>' : '') + '</svg>';
    cells += '<div onclick="window.loomMining&&window.loomMining.walk(' + w.s.room + ')" title="' + esc(tip) + '" style="cursor:pointer;display:flex;gap:6px;align-items:center;min-width:0;padding:4px 6px;border:1px solid ' + (top ? ACC : RULE) + ';background:' + (top ? SEL : 'rgba(255,255,255,0.02)') + ';">' + clock +
      '<div style="min-width:0;display:flex;flex-direction:column;">' +
      '<span style="font-family:' + SERIF + ';font-size:12.5px;line-height:1.2;color:' + (top ? HI : TXT) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(w.s.name) + '</span>' +
      '<span style="color:' + (ready ? OK : MUTED) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + st + (w.start ? ' <span style="color:' + DIM + ';">· ' + MI.age(w.age) + ' ' + esc(w.start.who) + '</span>' : '') + (reg == "meropis" ? ' <span style="color:' + DIM + ';">· M</span>' : '') + '</span></div></div>';
  }
  var wrows = cells ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:5px;">' + cells + '</div>' : "";
  var readTxt = MI.readAt ? "read " + MI.clock(MI.readAt) : "not read this session";
  html += section("Where to prospect", rgh, wrows || quiet("None in this region."), true);
  html += '<div style="display:flex;justify-content:space-between;gap:6px;margin-top:5px;color:' + MUTED + ';"><span>clan log ' + readTxt + ' · lodes back ~12 h · M: Meropis · click to walk</span>' + btn("read the log", "window.loomMining&&window.loomMining.read()") + '</div>';
}

// ---- Mines: yours, what building needs, collapses ------------------------
if (MI.view === "mines") {
  var keys = Object.keys(MI.mines), cards = "", upk = 0;
  for (var mi = 0; mi < keys.length; mi++) {
    var m = MI.mines[keys[mi]];
    if (m.upkeep) upk += m.upkeep;
    var miners = 0, soldiers = 0;
    if (m.squads) for (var si = 0; si < m.squads.length; si++) { var sq = MI.squads[m.squads[si]]; if (sq && MI.isMiner(sq)) miners++; else soldiers++; }
    cards += '<div style="background:' + PANEL + ';border:1px solid ' + EDGE + ';border-radius:3px;padding:5px 7px;margin-bottom:6px;">' +
      '<div style="display:flex;justify-content:space-between;gap:6px;"><span style="font-family:' + SERIF + ';font-size:13px;color:' + HI + ';"><span style="color:' + DIM + ';font-family:' + MONO + ';font-size:11px;">' + (m.id ? "#" + esc(m.id) : "new") + '</span> ' + esc((m.size ? m.size + " " : "") + (m.comm || "?")) + ' mine</span>' +
            '<span style="white-space:nowrap;">' + (m.lode ? '<span style="color:' + MUTED + ';">on a ' + esc(m.lode) + ' lode</span> ' : '') +
      '<span onclick="window.loomMining&&window.loomMining.unmine(\'' + js(keys[mi]) + '\')" title="take it off the list (a mine that collapsed while Mining didn\'t see it)" style="cursor:pointer;color:' + DIM + ';padding:0 2px;">&#10005;</span></span></div>' +
      '<div style="color:' + MUTED + ';">' + esc(m.name || "room " + m.room) + (m.room ? " (" + esc(m.room) + ")" : "") + (m.place ? ", " + esc(m.place) : "") + '</div>' +
      '<div style="display:flex;gap:12px;margin-top:3px;flex-wrap:wrap;">' +
      '<span>' + caps("upkeep", DIM, 10) + ' ' + (m.upkeep ? fmt(m.upkeep) + "/h" : "?") + '</span>' +
      '<span>' + caps("squads", DIM, 10) + ' ' + (m.squads ? (miners ? miners + " miners · " : "") + (soldiers ? soldiers + " soldiers" : "") || m.squads.length : "?") + '</span>' +
      (m.storage && m.storage != "nothing" ? '<span>' + caps("storage", DIM, 10) + ' ' + esc(m.storage) + '</span>' : '') + '</div>' +
      (!m.upkeep || !m.squads ? note("MINE SHOW " + esc(m.id || "") + " fills in upkeep and squads.") : "") + '</div>';
  }
  html += section("Your mines", keys.length ? (upk ? fmt(upk) + " gold/h" : "") : "", cards || quiet("No mines known. MINE LIST notes them."), true);
  if (MI.collapses.length) {
    var col = "";
    for (var ki = MI.collapses.length - 1; ki >= 0 && ki >= MI.collapses.length - 5; ki--) {
      var x = MI.collapses[ki], got = [];
      for (var gi = 0; gi < (x.got || []).length; gi++) got.push((x.got[gi].n > 1 ? fmt(x.got[gi].n) + " " : "") + x.got[gi].what + (x.got[gi].to && x.got[gi].to != "rift" ? " (" + x.got[gi].to + ")" : ""));
      col += '<div style="display:flex;justify-content:space-between;gap:6px;padding:2px 0;border-bottom:1px dotted ' + RULE + ';"><div><span style="color:' + HI + ';">' + esc(x.comm) + '</span> at ' + esc(x.where) + ' <span style="color:' + MUTED + ';">' + MI.age(now - x.at) + ' ago</span><br><span style="color:' + MUTED + ';">' + esc(got.join(", ")) + '</span></div>' +
        '<span onclick="window.loomMining&&window.loomMining.uncollapse(' + ki + ')" title="remove from the list" style="cursor:pointer;color:' + DIM + ';padding:0 2px;">&#10005;</span></div>';
    }
    html += section("Collapses", MI.collapses.length + " seen", col);
  }
}

// ---- Legions: your squads, deploy by clicking --------------------------
if (MI.view === "legions") {
  var spot = MI.spot();
  if (MI.inMine) {
    var where = spot == "end" ? "the end of the tunnel: miners deploy here" : spot == "entrance" ? "the entrance: soldiers deploy here" : "inside your mine: miners deploy at the end of the tunnel, soldiers at the entrance";
    html += '<div style="margin-top:6px;background:' + SEL + ';border:1px solid ' + DEEP + ';border-radius:3px;padding:5px 7px;font-family:' + SERIF + ';font-size:12px;color:' + HI + ';">You\'re at ' + where + '.</div>';
  }
  var ids = Object.keys(MI.squads).map(function (n) { return parseInt(n, 10); }).sort(function (a, b) { return a - b; });
  if (!ids.length) {
    html += quiet("No squads known. LEGION LIST (and MORE for the rest) notes them.");
  } else {
    var dep = 0, depMin = 0;
    for (var di = 0; di < ids.length; di++) { var dq = MI.squads[ids[di]]; if (dq.status == "deployed") { dep += dq.str || 0; if (MI.isMiner(dq)) depMin += dq.str || 0; } }
    var cap = MI.cap || 480;
    if (MI.inMine) html += section("Troops deployed", dep + " / " + cap, bar(dep / cap * 100, ACC, 6) + '<div style="color:' + MUTED + ';">miners ' + depMin + ' · soldiers ' + (dep - depMin) + ' (every squad you have deployed, across your mines)</div>', true);
    var tile = function (q, click) {
      var isDep = q.status == "deployed";
      click = click && !isDep;
      return '<span' + (click ? ' onclick="window.loomMining&&window.loomMining.deploy(' + q.id + ')"' : '') + ' title="' + esc(q.name + ", level " + q.lvl + ", strength " + q.str + (q.spec && q.spec != "None" ? ", " + q.spec : "") + (isDep ? ", deployed" : click ? ": click to deploy" : "")) + '" style="' + (click ? 'cursor:pointer;' : '') + 'display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:52px;height:36px;margin:0 4px 4px 0;border-radius:3px;border:1px solid ' + (isDep ? RULE : click ? ACC : EDGE) + ';background:' + (isDep ? TRACK : PANEL) + ';color:' + (isDep ? DIM : HI) + ';">' +
        '<span>#' + q.id + '</span><span style="font-size:9px;font-family:' + SERIF + ';color:' + (isDep ? DIM : MUTED) + ';">' + (isDep ? "deployed" : "lvl " + q.lvl) + '</span></span>';
    };
    // Miners, then soldiers grouped by type (heavies, assassins, archers, …).
    var groups = [["Miners", true, "end"], ["Soldiers", false, "entrance"]];
    for (var gi2 = 0; gi2 < groups.length; gi2++) {
      var G = groups[gi2], n = 0, free = 0, byType = {}, order = [];
      var here = MI.inMine && spot == G[2];
      for (var ti = 0; ti < ids.length; ti++) {
        var q = MI.squads[ids[ti]];
        if (MI.isMiner(q) != G[1]) continue;
        n++;
        if (q.status != "deployed") free++;
        if (!byType[q.type]) { byType[q.type] = []; order.push(q.type); }
        byType[q.type].push(q);
      }
      if (!n) continue;
      var body = "";
      for (var ot = 0; ot < order.length; ot++) {
        var tl = byType[order[ot]], tt = "", tf = 0;
        for (var tq = 0; tq < tl.length; tq++) { tt += tile(tl[tq], here); if (tl[tq].status != "deployed") tf++; }
        if (G[1]) body += '<div style="display:flex;flex-wrap:wrap;">' + tt + '</div>';
        else body += '<div style="display:flex;align-items:flex-start;gap:8px;">' +
          '<span style="flex:none;width:68px;padding-top:6px;">' + caps(esc(order[ot]), MUTED, 11) + '<br><span style="color:' + DIM + ';">' + tf + ' free</span></span>' +
          '<div style="display:flex;flex-wrap:wrap;">' + tt + '</div></div>';
      }
      var gright = free + " free of " + n + (MI.inMine ? (here ? " · click to deploy" + (G[1] ? " (100 gold)" : "") : " · deploy at the " + (G[1] ? "end of the tunnel" : "entrance")) : "");
      html += section(G[0], gright, '<div style="' + (MI.inMine && !here ? 'opacity:.55;' : '') + '">' + body + '</div>');
    }
    html += note("From LEGION LIST" + (MI.inMine ? "" : ". Inside your mine, free squads become clickable: one click, one LEGION DEPLOY SQUAD") + ".");
  }
}
html += '</div>';

try {
  var miSt = document.getElementById("loom-mining-style");
  if (!miSt) { miSt = document.createElement("style"); miSt.id = "loom-mining-style"; document.head.appendChild(miSt); }
  var miCss = '.flexlayout__tab:has(#loom-mining) { background: ' + BG + ' !important; } .flexlayout__tab:has(#loom-mining) > * { min-height: 100%; }';
  if (miSt.textContent !== miCss) miSt.textContent = miCss;
} catch (e) {}
try { set_custom_tab_html(MI.tab, html); } catch (e) {}
