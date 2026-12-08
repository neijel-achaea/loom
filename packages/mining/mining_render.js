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
html += '<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid ' + EDGE + ';padding-bottom:3px;">';
html += '<div style="font-family:' + SERIF + ';color:' + ACC + ';font-size:14px;letter-spacing:0.22em;">' + glyph + 'MINING</div>';
html += '<div style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.1em;color:' + (MI.next > now ? DEEP : OK) + ';font-size:11px;">' + nextTxt + '</div></div>';
var short = MI.shortfall();
if (short.length) html += '<div onclick="window.loomMining&&window.loomMining.view(\'mines\')" style="cursor:pointer;margin-top:4px;color:' + BAD + ';" title="what building a mine needs: the Mines view">&#10005; short for building: ' + esc(short.join(" · ")) + '</div>';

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
      var rows = "";
      for (var li = 0; li < ls.length; li++) {
        var l = ls[li], v = MI.verdict(l.comm, l.size);
        var vt = v == "take" ? '<span style="color:' + OK + ';">worth taking</span>' : v == "skip" ? '<span style="color:' + BAD + ';">too small (' + esc(MI.accept[l.comm]) + '+)</span>' : v == "other" ? '<span style="color:' + MUTED + ';">not on your list</span>' : '<span style="color:' + MUTED + ';">size? PROSPECT HERE there</span>';
        var right = l.yielded ? chip("yielded to " + esc(l.yielded), DEEP) : l.claim == "built" ? chip("your mine", DEEP) :
          '<span onclick="window.loomMining&&window.loomMining.claim(' + li + ',\'city\')" style="cursor:pointer;">' + chip("city", l.claim == "city" ? ACC : EDGE, l.claim == "city") + '</span> ' +
          '<span onclick="window.loomMining&&window.loomMining.claim(' + li + ',\'personal\')" style="cursor:pointer;">' + chip("personal", l.claim == "personal" ? ACC : EDGE, l.claim == "personal") + '</span>';
        rows += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dotted ' + RULE + ';">' +
          '<div><span style="color:' + DIM + ';">' + l.id + '</span> <span style="color:' + HI + ';">' + esc((l.size ? l.size + " " : "") + l.comm) + '</span> <span style="color:' + MUTED + ';">(' + esc(l.room) + ')</span><br>' + vt + '</div>' +
          '<div style="white-space:nowrap;">' + right + '</div></div>';
      }
      html += section("Lodes", ls.length + " free", rows);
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
  var list = MI.ranked(), wrows = "", first = true;
  for (var wi = 0; wi < list.length; wi++) {
    var w = list[wi], reg = w.s.region == "Meropis" ? "meropis" : "mainland";
    if (MI.region != "all" && MI.region != reg) continue;
    var pct = w.s.noGeneral ? 0 : (w.age === null ? 100 : Math.min(100, w.age / MI.respawnMs * 100));
    var ready = !w.s.noGeneral && pct >= 100;
    var st = w.s.noGeneral ? "ice only" : ready ? "ready" : "in " + MI.age(MI.respawnMs - w.age);
    var top = first && ready;
    if (!w.s.noGeneral) first = false;
    var tip = (w.report ? "last report: " + w.report.text : "") + (w.s.note ? (w.report ? " · " : "") + w.s.note : "");
    wrows += '<div style="padding:3px 4px;border-bottom:1px dotted ' + RULE + ';' + (top ? 'background:' + SEL + ';' : '') + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' +
      '<div style="display:flex;justify-content:space-between;gap:6px;">' +
      '<span><span onclick="window.loomMining&&window.loomMining.walk(' + w.s.room + ')" style="cursor:pointer;color:' + (top ? HI : TXT) + ';border-bottom:1px dotted ' + EDGE + ';" title="walk there (Atlas)">' + esc(w.s.name) + '</span>' + (reg == "meropis" ? ' <span style="color:' + DIM + ';">Meropis</span>' : '') + '</span>' +
      '<span style="color:' + (ready ? OK : w.s.noGeneral ? DIM : MUTED) + ';white-space:nowrap;">' + st + '</span></div>' +
      '<div style="display:flex;align-items:center;gap:6px;"><div style="flex:1;">' + bar(pct, ready ? OK : w.s.noGeneral ? DIM : DEEP, 4) + '</div>' +
      '<span style="color:' + MUTED + ';white-space:nowrap;min-width:110px;text-align:right;">' + (w.start ? MI.age(w.age) + " · " + esc(w.start.who) : "none on record") + '</span></div></div>';
  }
  var readTxt = MI.readAt ? "read " + MI.clock(MI.readAt) : "not read this session";
  html += section("Where to prospect", rgh, wrows || quiet("None in this region."), true);
  html += '<div style="display:flex;justify-content:space-between;gap:6px;margin-top:5px;color:' + MUTED + ';"><span>clan log ' + readTxt + ' · lodes back ~12 h · click a name to walk</span>' + btn("read the log", "window.loomMining&&window.loomMining.read()") + '</div>';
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
      (m.lode ? '<span style="color:' + MUTED + ';">on a ' + esc(m.lode) + ' lode</span>' : '') + '</div>' +
      '<div style="color:' + MUTED + ';">' + esc(m.name || "room " + m.room) + (m.room ? " (" + esc(m.room) + ")" : "") + (m.place ? ", " + esc(m.place) : "") + '</div>' +
      '<div style="display:flex;gap:12px;margin-top:3px;flex-wrap:wrap;">' +
      '<span>' + caps("upkeep", DIM, 10) + ' ' + (m.upkeep ? fmt(m.upkeep) + "/h" : "?") + '</span>' +
      '<span>' + caps("squads", DIM, 10) + ' ' + (m.squads ? (miners ? miners + " miners · " : "") + (soldiers ? soldiers + " soldiers" : "") || m.squads.length : "?") + '</span>' +
      (m.storage && m.storage != "nothing" ? '<span>' + caps("storage", DIM, 10) + ' ' + esc(m.storage) + '</span>' : '') + '</div>' +
      (!m.upkeep || !m.squads ? note("MINE SHOW " + esc(m.id || "") + " fills in upkeep and squads.") : "") + '</div>';
  }
  html += section("Your mines", keys.length ? (upk ? fmt(upk) + " gold/h" : "") : "", cards || quiet("No mines known. MINE LIST notes them."), true);
  var ck = MI.checks(), crows = "";
  for (var ci = 0; ci < ck.length; ci++) {
    var k = ck[ci], known = k[1] !== undefined && k[1] !== null, good = known && k[1] >= k[2];
    crows += '<div style="display:flex;align-items:center;gap:7px;padding:2px 0;border-bottom:1px dotted ' + RULE + ';">' +
      '<span style="display:inline-block;width:14px;height:14px;border-radius:7px;text-align:center;line-height:14px;font-size:10px;color:' + BG + ';background:' + (!known ? DIM : good ? OK : BAD) + ';">' + (!known ? "?" : good ? "&#10003;" : "&#10005;") + '</span>' +
      '<span style="flex:1;font-family:' + SERIF + ';font-size:12px;">' + k[0] + '</span>' +
      '<span style="color:' + (!known ? MUTED : good ? OK : BAD) + ';">' + (known ? fmt(k[1]) + " of " + fmt(k[2]) : esc(k[3])) + '</span></div>';
  }
  html += section("Ready to build", "", crows + note("Stone and iron: 550 and 230 a mine, kept twice over. The ministry refunds city mines."));
  if (MI.collapses.length) {
    var col = "";
    for (var ki = MI.collapses.length - 1; ki >= 0 && ki >= MI.collapses.length - 5; ki--) {
      var x = MI.collapses[ki], got = [];
      for (var gi = 0; gi < (x.got || []).length; gi++) got.push((x.got[gi].n > 1 ? fmt(x.got[gi].n) + " " : "") + x.got[gi].what);
      col += '<div style="padding:2px 0;border-bottom:1px dotted ' + RULE + ';"><span style="color:' + HI + ';">' + esc(x.comm) + '</span> at ' + esc(x.where) + ' <span style="color:' + MUTED + ';">' + MI.age(now - x.at) + ' ago</span><br><span style="color:' + MUTED + ';">' + esc(got.join(", ")) + '</span></div>';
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
    var groups = [["Miners", true, "end"], ["Soldiers", false, "entrance"]];
    for (var gi2 = 0; gi2 < groups.length; gi2++) {
      var G = groups[gi2], tiles = "", n = 0, free = 0;
      var here = MI.inMine && spot == G[2];
      for (var ti = 0; ti < ids.length; ti++) {
        var q = MI.squads[ids[ti]];
        if (MI.isMiner(q) != G[1]) continue;
        n++;
        var isDep = q.status == "deployed";
        if (!isDep) free++;
        var click = here && !isDep;
        tiles += '<span' + (click ? ' onclick="window.loomMining&&window.loomMining.deploy(' + q.id + ')"' : '') + ' title="' + esc(q.name + ", level " + q.lvl + ", strength " + q.str + (q.spec && q.spec != "None" ? ", " + q.spec : "") + (click ? ": click to deploy" : "")) + '" style="' + (click ? 'cursor:pointer;' : '') + 'display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:52px;height:36px;margin:0 4px 4px 0;border-radius:3px;border:1px solid ' + (isDep ? RULE : click ? ACC : EDGE) + ';background:' + (isDep ? TRACK : PANEL) + ';color:' + (isDep ? DIM : HI) + ';">' +
          '<span>#' + q.id + '</span><span style="font-size:9px;font-family:' + SERIF + ';color:' + (isDep ? DIM : MUTED) + ';">' + (isDep ? "deployed" : "lvl " + q.lvl) + '</span></span>';
      }
      if (!n) continue;
      var gright = free + " free of " + n + (MI.inMine ? (here ? " · click to deploy" + (G[1] ? " (100 gold)" : "") : " · deploy at the " + (G[1] ? "end of the tunnel" : "entrance")) : "");
      html += section(G[0], gright, '<div style="display:flex;flex-wrap:wrap;' + (MI.inMine && !here ? 'opacity:.55;' : '') + '">' + tiles + '</div>');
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
