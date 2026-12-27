// mining_setup -- run from onLoad and onInstall, and by any reflex that finds
// the namespace missing. Namespace, registry, saved state, helpers.
// Mining follows the prospecting loop of a mining clan (design notes in the
// Achaea Project, claude/mining-design.md): PROSPECT HIRE at a stronghold, a
// report 15 minutes later (5 for a specific crew) that the game never
// announces, a cooldown of an hour (20 minutes), and a line for the clan log.
// 0.1 keeps the timers, tells you when the report is in and when you can
// prospect again, knows the strongholds, and drafts the log lines.
if (!client.loom) client.loom = {};
if (!client.loom.registry) client.loom.registry = {};
if (!client.loom.mining) client.loom.mining = {};
var MI = client.loom.mining;
// busy (#318): true while a READLOG it sent is unanswered, so other packages
// reading game output wait for it.
client.loom.registry.mining = { version: "0.7.0", keyword: "MINING", desc: "{{description}}",
  redraw: function () { if (client.loom.mining && client.loom.mining.draw) client.loom.mining.draw(); },
  busy: function () {
  var m = client.loom.mining;
  return !!(m && (m.cap || m.queue));
} };

// Strongholds (CLHELP STRONGHOLDS): name, the room's name (the crew's return
// names it), room number, region, and the short names clan members write in
// the log (for reading it later). Data, so a
// player whose clan knows more of them can add rows.
MI.strongholds = [
  { name: "Mhojave Desert", desc: "Amid the vast Mhojave", room: 315, region: "mainland", alias: ["mhojave"] },
  { name: "Dakhota Hills", desc: "Hillside near a lake", room: 1106, region: "mainland", alias: ["dakhota"] },
  { name: "Siroccian Mountains", desc: "Scrubby slope of Siroccian mountains", room: 2982, region: "mainland", alias: ["siroccians", "siroccian"] },
  { name: "Shamtota Hills", desc: "Northern Shamtota nearing Pachacacha", room: 1431, region: "mainland", alias: ["shamtota"] },
  { name: "Pash Valley", desc: "Along the southern rim of Pash Valley", room: 1721, region: "mainland", alias: ["pash"], note: "only a few rooms: do it last" },
  { name: "Central Vashnars", desc: "Valley in the shadow of Dun mountain", room: 2014, region: "mainland", alias: ["central vashnars"] },
  { name: "Dun Valley", desc: "The base of the descent into Dun Valley", room: 3796, region: "mainland", alias: ["dun valley"] },
  { name: "Granite Hills East", desc: "Pathway between steep hills", room: 9097, region: "mainland", alias: ["ghe", "granite east", "granite hills east"] },
  { name: "Granite Hills West", desc: "Through the rolling hills", room: 9146, region: "mainland", alias: ["ghw", "granite west", "granite hills west"] },
  { name: "Southern Vashnars S", desc: "Among some small mountains", room: 10295, region: "mainland", alias: ["southern vashnars south", "southern vashnars s", "sv s", "svs"] },
  { name: "Southern Vashnars N", desc: "Into the mountains", room: 10409, region: "mainland", alias: ["southern vashnars north", "southern vashnars n", "sv n", "svn"] },
  { name: "Tundra", desc: "Ice plains", room: 11254, region: "mainland", alias: ["tundra"], note: "only coal, iron and bone" },
  { name: "Fissure", desc: "Broad overlook above the fissure", room: 20259, region: "mainland", alias: ["fissure"], note: "only ice: no generals", noGeneral: true },
  { name: "Sarave Foothills", desc: "A dank cavern entrance", room: 48413, region: "Meropis", alias: ["sarave"] },
  { name: "N Vasnari Mountains N", desc: "Among alpine bromeliads", room: 26500, region: "Meropis", alias: ["northern vasnari mountains n", "n vasnari n"] },
  { name: "N Vasnari Mountains S", desc: "Dragonspine Ridge", room: 26754, region: "Meropis", alias: ["northern vasnari mountains s", "n vasnari s"] },
  { name: "C Vasnari Mountains N", desc: "A plateau on the mountainside", room: 36857, region: "Meropis", alias: ["central vasnari mountains n", "c vasnari n"] },
  { name: "C Vasnari Mountains S", desc: "Secluded hot springs", room: 26942, region: "Meropis", alias: ["central vasnari mountains s", "c vasnari s"] },
  { name: "Judgement Mountain", desc: "Amid giant boulders", room: 35139, region: "Meropis", alias: ["judgement"] }
];
MI.byRoom = {};
MI.byDesc = {};
for (var miI = 0; miI < MI.strongholds.length; miI++) {
  MI.byRoom[String(MI.strongholds[miI].room)] = MI.strongholds[miI];
  MI.byDesc[MI.strongholds[miI].desc.toLowerCase()] = MI.strongholds[miI];
}

// Timings (Thundarsa): a general crew reports after 15 minutes and can be
// hired again after an hour; a specific one after 5 and 20.
MI.times = { general: { report: 15 * 60000, cooldown: 60 * 60000 }, specific: { report: 5 * 60000, cooldown: 20 * 60000 } };
// The clan log the lines are written to.
MI.clan = "cmg";
// A stronghold's lodes come back about 12 hours after a prospect (the clan's
// rule of thumb, 2026-12-08).
MI.respawnMs = 12 * 3600000;
// How late the crew can be before Mining suggests PROSPECT REPORTS.
MI.graceMs = 3 * 60000;
MI.keepLog = 200;

// Saved state. A variable that isn't a readable table starts afresh.
MI.readTable = function (name, dflt, list) {
  var v = get_variable(name);
  if (typeof v == "string") { try { v = JSON.parse(v); } catch (e) { v = null; } }
  if (list) return Array.isArray(v) ? v : dflt;
  return (v && typeof v == "object" && !Array.isArray(v)) ? v : dflt;
};
// The prospect under way: { at, type, what, place, room, reported, readyTold }.
MI.current = MI.readTable("mining_prospect", null);
if (MI.current && !(MI.current.at > 0)) MI.current = null;
// When the next prospect can be hired (ms), from the hire or from COOLDOWNS.
MI.next = to_number(get_variable("mining_next")) || 0;
MI.nextTold = MI.next > 0 && MI.next <= Date.now();
// Your own prospects, newest last: { at, type, place, room, found, taken, note }.
MI.log = MI.readTable("mining_log", [], true);
MI.autoReport = get_variable("mining_autoreport") == "on";
MI.autoClt = get_variable("mining_autoclt") == "on";
// The clan log as read: per stronghold, the last prospect started there and
// the last report after it ({ at, who, text }), kept across days.
MI.seen = MI.readTable("mining_seen", {});
// What links fed in: per source, the newest log time taken ("YYYY/MM/DD HH:MM:SS").
MI.fed = MI.readTable("mining_fed", {});
// The crew's return names the mining camp's room, which isn't always the
// stronghold's own (Sarave Foothills' camp is "Approaching a valley").
// Known ones here; others learnt when a crew returns from a prospect Mining
// saw hired (mining_camps: camp name -> stronghold name).
MI.camps = MI.readTable("mining_camps", {});
MI.camps["approaching a valley"] = "Sarave Foothills";
// A place name as written in older records -> the stronghold's name.
MI.placeName = function (n) {
  n = String(n || "");
  var c = MI.camps[n.toLowerCase()];
  if (c) return c;
  var s = MI.byDesc[n.toLowerCase()];
  return s ? s.name : n;
};

// Room state, cleared on every Room.Info.
if (MI.room === undefined) MI.room = "";
if (MI.stronghold === undefined) MI.stronghold = false;
if (!MI.items) MI.items = {};

MI.paused = function () { return get_variable("pauseTriggers") == "on"; };
MI.say = function (text, colour) { display_notice("[mining] " + text, colour || "cyan"); };
MI.save = function () {
  if (MI.current) set_variable("mining_prospect", MI.current); else delete_variable("mining_prospect");
  set_variable("mining_next", MI.next || 0);
  if (MI.log.length > MI.keepLog) MI.log = MI.log.slice(MI.log.length - MI.keepLog);
  set_variable("mining_log", MI.log);
  set_variable("mining_seen", MI.seen);
  set_variable("mining_fed", MI.fed);
  set_variable("mining_camps", MI.camps);
  if (client.loom.notify) client.loom.notify("mining");
  if (MI.draw) MI.draw();
};
// "12m", "1h 05m", "40s".
MI.dur = function (ms) {
  var s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return s + "s";
  var m = Math.floor(s / 60);
  if (m < 60) return m + "m";
  var mm = m % 60;
  return Math.floor(m / 60) + "h " + (mm < 10 ? "0" : "") + mm + "m";
};
// Coarser, for stronghold ages (lodes come back in hours): "6d 23h", "15h", "<1h".
MI.age = function (ms) {
  var h = Math.floor(Math.max(0, ms) / 3600000);
  if (h < 1) return "<1h";
  if (h < 24) return h + "h";
  return Math.floor(h / 24) + "d " + (h % 24) + "h";
};
// The stronghold for a room number, or null.
MI.at = function (room) { return MI.byRoom[String(room || "")] || null; };
// The place name for a room: the stronghold's, or "room N".
MI.placeOf = function (room) {
  var s = MI.at(room);
  return s ? s.name : (room ? "room " + room : "an unknown room");
};
// Are we at a stronghold? Its room number, or "a stronghold" among the items.
MI.atStronghold = function () { return !!(MI.at(MI.room) || MI.stronghold); };

// The clan log lines, following the clan's logging protocol (date left out for now).
// Every line starts with the stronghold in brackets (Ricardo: easier to read,
// and the clan's most common style), then the protocol's words.
MI.tag = function (place) { return place ? "[" + place + "] " : ""; };
MI.initLine = function (p) {
  return MI.tag(p.place) + "Initiating a " + (p.type == "general" ? "general prospect" : "prospect for " + p.what) + ".";
};
// The clan's logging protocol (CLHELP, 2026-12-08): a start must say
// "initiated"/"initiating" to count toward the reward tiers; a report gives
// lodes found, mines built, and the type of any lode left and who claimed it
// ("Prospect Report: 5 lodes found, with 4 built, and 1 carbon available,
// claimed as city mine"). The note is that last part, in the player's words.
MI.reportLine = function (found, taken, note, place) {
  if (!found) return MI.tag(place) + "Prospect Report: no lodes found.";
  var left = Math.max(0, found - taken);
  var head = MI.tag(place) + "Prospect Report: " + found + " lode" + (found == 1 ? "" : "s") + " found, with " + taken + " built";
  // null: every lode left was skipped, so the line stops at the mines built.
  if (note === null) return head + ".";
  note = String(note || "").trim().replace(/^and\s+/i, "").replace(/[.\s]+$/, "");
  if (note) return head + ", and " + note + ".";
  return head + (left ? ", and " + left + " available." : ", none available.");
};
// Shown to copy, or written to the log when AUTOREPORT is on (and nothing is
// paused).
MI.post = function (line) {
  var cmd = "writelog " + MI.clan + " " + line;
  if (MI.autoReport && !MI.paused()) {
    MI.lastPost = { at: Date.now(), line: line };
    send_command(cmd, 1);
    MI.say("logging: " + line);
  } else {
    MI.say("for the clan log: " + cmd + (MI.autoReport ? " (not sent: Loom is paused)" : ""));
  }
};

// "You pay the 5000 gold sovereigns in order to hire a general purpose
// prospecting crew." Anything other than "general purpose" is taken for a
// specific crew; its commodity is in the words between.
MI.hired = function (gold, crew) {
  var now = Date.now();
  var general = /general/i.test(crew);
  var what = general ? "general" : String(crew || "").replace(/^an?\s+/i, "").replace(/\s*(purpose\s*)?$/i, "").trim() || "specific";
  var t = MI.times[general ? "general" : "specific"];
  MI.current = { at: now, type: general ? "general" : "specific", what: what, place: MI.placeOf(MI.room), room: MI.room, gold: gold, readyTold: false };
  MI.next = now + t.cooldown;
  MI.nextTold = false;
  MI.log.push({ at: now, type: MI.current.type, what: what, place: MI.current.place, room: MI.room });
  MI.save();
  MI.say("prospect hired at " + MI.current.place + ": the report should be in at " + MI.clock(now + t.report) + " (" + MI.dur(t.report) + "), next prospect at " + MI.clock(MI.next) + ".", "lime");
  MI.post(MI.initLine(MI.current));
};
MI.clock = function (ms) {
  var d = new Date(ms);
  var h = d.getHours(), m = d.getMinutes();
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
};
// COOLDOWNS: "Prospecting: 59 minutes and 1 second."
MI.cooldown = function (text) {
  var t = String(text || "").toLowerCase(), ms = 0, m, re = /(\d+)\s*(hour|minute|second)/g;
  while ((m = re.exec(t))) ms += parseInt(m[1], 10) * (m[2] == "hour" ? 3600000 : m[2] == "minute" ? 60000 : 1000);
  if (!ms) return;
  MI.next = Date.now() + ms;
  MI.nextTold = false;
  MI.save();
};
// "Your prospecting crew returns to the mining camp located at The base of
// the descent into Dun Valley, having discovered 2 lodes, with 2 having had
// mines already built on them." The game does announce it (the clan guide
// says it doesn't). The report line is drafted from it: written at once when
// nothing is left, otherwise shown, for PROSPECT REPORTS and a note.
MI.returned = function (where, found, taken) {
  var now = Date.now();
  var w = String(where || "");
  var s = MI.byDesc[w.toLowerCase()] || (MI.camps[w.toLowerCase()] ? MI.byName(MI.camps[w.toLowerCase()]) : null);
  var c = MI.current;
  // An unknown camp, back from the prospect Mining saw hired: that
  // stronghold's camp, remembered from now on.
  if (!s && c && !c.returned && !c.untimed && MI.byName(c.place)) {
    s = MI.byName(c.place);
    MI.camps[w.toLowerCase()] = s.name;
    MI.say("learnt: " + s.name + "'s crews come back to \"" + w + "\".");
  }
  var place = s ? s.name : w;
  found = parseInt(found, 10) || 0;
  taken = Math.min(found, parseInt(taken, 10) || 0);
  // A crew hired before Mining saw it: note it from here.
  if (!c || c.place != place || c.returned) {
    c = MI.current = { at: now, type: "general", what: "general", place: place, room: s ? String(s.room) : "", readyTold: true, untimed: true };
    MI.log.push({ at: now, type: "general", what: "general", place: place, room: c.room });
  }
  c.returned = now;
  if (MI.autoView) MI.autoView("prospect");
  c.readyTold = true;
  c.found = found;
  c.taken = taken;
  var e = MI.log.length ? MI.log[MI.log.length - 1] : null;
  if (e && e.place == place) { e.found = found; e.taken = taken; }
  var left = found - taken;
  if (left > 0) {
    c.reported = false;
    MI.save();
    MI.say(place + ": " + left + " lode" + (left == 1 ? "" : "s") + " free of " + found + ". PROSPECT REPORTS for where, PROSPECT HERE there for the size; then MINING REPORT " + found + " " + taken + " (the lodes left are filled in from what you checked).", "lime");
    MI.say("draft: " + MI.reportLine(found, taken, "", place));
  } else {
    c.reported = true;
    MI.save();
    MI.say(place + ": " + found + " lode" + (found == 1 ? "" : "s") + " found, none free.");
    MI.post(MI.reportLine(found, taken, "", place));
  }
};
// At each prompt: say once when the report is in, and once when you can
// prospect again.
MI.tick = function () {
  var now = Date.now();
  // The tab's clocks move on about every half minute.
  if (MI.draw && now - (MI.drawnAt || 0) > 30000) { MI.drawnAt = now; MI.draw(); }
  var c = MI.current;
  if (c && !c.readyTold) {
    var t = MI.times[c.type] || MI.times.general;
    // The crew's return announces it; this is only for one that was missed.
    if (now - c.at >= t.report + MI.graceMs) {
      c.readyTold = true;
      MI.save();
      MI.say("no word yet from the crew at " + c.place + ": PROSPECT REPORTS shows what it found.");
    }
  }
  if (MI.next && !MI.nextTold && now >= MI.next) {
    MI.nextTold = true;
    MI.say("you can prospect again" + (MI.atStronghold() ? ", and you're at a stronghold." : "."), "lime");
  }
};
// A new room: forget the last one's items.
MI.enter = function (g) {
  var room = (g.num === undefined || g.num === null) ? "" : String(g.num);
  MI.roomName = String(g.name || "");
  if (MI.inMine && MI.draw) MI.draw();
  if (room == MI.room) return;
  MI.room = room;
  MI.items = {};
  MI.stronghold = false;
  var s = MI.at(room);
  if (s && MI.next <= Date.now()) MI.say(s.name + ": you can prospect here (PROSPECT HIRE)." + (s.note ? " Note: " + s.note + "." : ""));
};
// Char.Items for the room: is "a stronghold" here?
MI.itemsSeen = function (method, g) {
  if (method == "Char.Items.List") {
    MI.items = {};
    var l = Array.isArray(g.items) ? g.items : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id !== undefined) MI.items[l[i].id] = String(l[i].name || "");
  } else if ((method == "Char.Items.Add" || method == "Char.Items.Update") && g.item && typeof g.item == "object") {
    MI.items[g.item.id] = String(g.item.name || "");
  } else if (method == "Char.Items.Remove" && g.item !== undefined) {
    delete MI.items[typeof g.item == "object" && g.item ? g.item.id : g.item];
  }
  var was = MI.stronghold;
  MI.stronghold = false;
  for (var k in MI.items) if (MI.items.hasOwnProperty(k) && /^a stronghold$/i.test(MI.items[k])) MI.stronghold = true;
  if (MI.stronghold && !was && !MI.at(MI.room) && MI.next <= Date.now()) MI.say("a stronghold (room " + (MI.room || "?") + ", not in the table): you can prospect here.");
};

// ---- The clan log (0.2) ----
// MINING WHERE reads READLOG <clan> 0 1 and READLOG <clan> (yesterday and
// today: with lodes back after 12 hours, that's all a choice needs), hides
// the answers, and notes per stronghold the last prospect anyone started.
// Clan members write it every which way (claude/mining-design.md), so a
// start is any line with "general"/"GP" and "prospect"/"initiat"/"start",
// and the stronghold is found by its names; a report goes with its writer's
// latest start. Lines that look like starts but name no stronghold are
// counted, not guessed.
MI.reHead = /^General log for the (.+):$/;
MI.reEntry = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2}) - (.+)$/;
MI.reBad = /^No such organisation, I'm afraid\.$/;
MI.promptRe = /^\s*\d+h, \d+m\b/;
MI.unent = function (t) {
  return String(t).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&(?:#0*39|apos);/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); }).replace(/&amp;/g, "&");
};
MI.isPrompt = function (raw) {
  if (MI.promptRe.test(raw)) return true;
  var hm = MI.vitHM;
  if (!hm || !hm[0] || !hm[1]) return false;
  return new RegExp("(^|\\D)" + hm[0] + "(\\D|$)").test(raw) && new RegExp("(^|\\D)" + hm[1] + "(\\D|$)").test(raw);
};
MI.gag = function () { if (typeof gag_current_line == "function") gag_current_line(); };
// Every name a stronghold goes by, longest first, as word-bounded patterns.
MI.names = [];
for (var miN = 0; miN < MI.strongholds.length; miN++) {
  var miSh = MI.strongholds[miN];
  var miAll = [miSh.name.toLowerCase()].concat(miSh.alias || []);
  for (var miK = 0; miK < miAll.length; miK++) MI.names.push({ s: miSh, n: miAll[miK] });
}
MI.names.sort(function (a, b) { return b.n.length - a.n.length; });
for (var miM2 = 0; miM2 < MI.names.length; miM2++) MI.names[miM2].re = new RegExp("(^|[^a-z])" + MI.names[miM2].n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)", "i");
MI.which = function (text) {
  var t = String(text || "");
  var b = /\[([^\]]+)\]/.exec(t);
  var tries = b ? [b[1], t] : [t];
  for (var i = 0; i < tries.length; i++) {
    for (var j = 0; j < MI.names.length; j++) if (MI.names[j].re.test(tries[i])) return MI.names[j].s;
  }
  return null;
};
MI.isStart = function (text) {
  var t = String(text || "").toLowerCase();
  if (/report|lodes?\b|found|taken|mines?\b/.test(t)) return false;
  return /(general|\bgp\b)/.test(t) && /(prospect|initiat|start|\bgp\b)/.test(t);
};
MI.isReport = function (text) { return /report|lodes?\b|found|taken|with mines/i.test(String(text || "")); };
// Server time is GMT: "2026/12/08 11:34:22" -> ms.
MI.tsMs = function (ts) {
  var m = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(ts);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : 0;
};
// Read entries ({ ts, text }) in order: starts and reports per stronghold.
MI.digest = function (ents, src) {
  var last = {};   // writer -> stronghold of their latest start
  var news = 0, unread = 0;
  ents.sort(function (a, b) { return a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0; });
  for (var i = 0; i < ents.length; i++) {
    var m = /^(\S+) > (.*)$/.exec(ents[i].text);
    if (!m) continue;
    var who = m[1], text = m[2], at = MI.tsMs(ents[i].ts);
    if (MI.isStart(text)) {
      var s = MI.which(text);
      if (!s) { unread++; continue; }
      last[who] = s.name;
      var e = MI.seen[s.name] || (MI.seen[s.name] = {});
      if (!e.start || e.start.at < at) { e.start = { at: at, who: who, text: text }; if (src) e.start.src = src; news++; }
    } else if (MI.isReport(text)) {
      var s2 = MI.which(text);
      var nm = s2 ? s2.name : last[who];
      if (!nm) continue;
      var e2 = MI.seen[nm] || (MI.seen[nm] = {});
      if (!e2.report || e2.report.at < at) { e2.report = { at: at, who: who, text: text }; if (src) e2.report.src = src; }
    }
  }
  return { news: news, unread: unread };
};
// Your own hires count too, in case nobody logged them.
MI.ownStarts = function () {
  for (var i = 0; i < MI.log.length; i++) {
    var l = MI.log[i];
    if (!l || !l.place || !MI.byName(l.place)) continue;
    var e = MI.seen[l.place] || (MI.seen[l.place] = {});
    if (!e.start || e.start.at < l.at) e.start = { at: l.at, who: "you", text: "" };
  }
};
MI.othersBusy = function () {
  var r = client.loom.registry || {};
  for (var k in r) {
    if (!r.hasOwnProperty(k) || k == "mining" || !r[k] || typeof r[k].busy != "function") continue;
    try { if (r[k].busy()) return k; } catch (e) {}
  }
  return "";
};
MI.byName = function (n) {
  for (var i = 0; i < MI.strongholds.length; i++) if (MI.strongholds[i].name == n) return MI.strongholds[i];
  return null;
};

// The read: one command at a time, each answer captured from its header to
// its prompt (never on a timer; a safety timeout for an answer that never
// comes).
if (MI.cap === undefined) MI.cap = null;
MI.read = function (then) {
  if (MI.paused()) { MI.say("Loom is paused: not reading the clan log. Showing what was read before.", "orange"); if (then) then(); return; }
  if (MI.cap || MI.queue) { MI.say("already reading the clan log."); return; }
  // Another package waiting on its own answer (Archive reading logs at
  // login): two captures at once could take each other's lines.
  var other = MI.othersBusy();
  if (other) { MI.say(other + " is waiting on the game's answer: MINING WHERE again in a moment.", "orange"); return; }
  MI.queue = ["readlog " + MI.clan + " 0 1", "readlog " + MI.clan];
  MI.got = [];
  MI.then = then || null;
  MI.next1();
};
MI.next1 = function () {
  if (!MI.queue || !MI.queue.length) {
    MI.queue = null;
    var r = MI.digest(MI.got || []);
    MI.got = null;
    MI.ownStarts();
    MI.readAt = Date.now();
    MI.save();
    if (r.unread) MI.say(r.unread + " clan log line" + (r.unread == 1 ? "" : "s") + " looked like a prospect but named no stronghold Mining knows.");
    var t = MI.then; MI.then = null;
    if (t) t();
    return;
  }
  var cmd = MI.queue.shift();
  MI.cap = { cmd: cmd, head: false, ents: [] };
  if (MI.capT) clearTimeout(MI.capT);
  MI.capT = setTimeout(function () { MI.capT = null; if (MI.cap) { MI.cap = null; MI.queue = null; MI.say("the clan log didn't answer: stopped reading.", "orange"); var t = MI.then; MI.then = null; if (t) t(); } }, 20000);
  send_command(cmd, 1);
};
MI.line = function (raw) {
  var c = MI.cap;
  if (!c) return;
  var line = MI.unent(raw == null ? "" : raw);
  if (!c.head) {
    if (line.trim().toLowerCase() === c.cmd) { MI.gag(); return; }
    if (MI.reBad.test(line)) {
      MI.gag();
      MI.cap = null; MI.queue = null;
      if (MI.capT) { clearTimeout(MI.capT); MI.capT = null; }
      MI.say("READLOG " + MI.clan.toUpperCase() + ": no such organisation. Are you in the clan?", "orange");
      MI.then = null;
      return;
    }
    if (MI.reHead.test(line)) { MI.gag(); c.head = true; }
    return;
  }
  MI.gag();
  if (MI.isPrompt(line)) { MI.capEnd(); return; }
  var m = MI.reEntry.exec(line);
  if (m) { c.ents.push({ ts: m[1] + "/" + m[2] + "/" + m[3] + " " + m[4] + ":" + m[5] + ":" + m[6], text: m[7] }); return; }
  // A wrapped entry's next line.
  if (c.ents.length && line.trim() && !/^No activity\.$/.test(line.trim())) c.ents[c.ents.length - 1].text += " " + line.trim();
};
MI.capEnd = function () {
  var c = MI.cap;
  MI.cap = null;
  if (MI.capT) { clearTimeout(MI.capT); MI.capT = null; }
  if (c && MI.got) MI.got = MI.got.concat(c.ents);
  setTimeout(MI.next1, 0);
};

// ---- entry: what other packages may give (through loom's links) ----
// history: clan log entries ({ ts, text } as READLOG prints them) from
// another source (Archive keeps the log for longer than two days). Tagged
// with the source, so switching the link off takes them back out.
MI.entry = {
  history: function (source, org, ents) {
    source = String(source || "");
    if (!source || String(org || "").toLowerCase() != MI.clan || !Array.isArray(ents) || !ents.length) return 0;
    var ok = [], newest = MI.fed[source] || "";
    for (var i = 0; i < ents.length; i++) {
      var e = ents[i];
      if (!e || typeof e.ts != "string" || typeof e.text != "string") continue;
      ok.push({ ts: e.ts, text: e.text });
      if (e.ts > newest) newest = e.ts;
    }
    var r = MI.digest(ok, source);
    MI.fed[source] = newest;
    MI.save();
    return r.news;
  },
  // The newest log time taken from a source, to ask it only for what's newer.
  since: function (source) { return MI.fed[String(source || "")] || ""; },
  // The clan whose log Mining reads (the word READLOG takes).
  clan: function () { return MI.clan.toUpperCase(); },
  withdraw: function (source) {
    source = String(source || "");
    for (var k in MI.seen) {
      if (!MI.seen.hasOwnProperty(k) || !MI.seen[k]) continue;
      if (MI.seen[k].start && MI.seen[k].start.src === source) delete MI.seen[k].start;
      if (MI.seen[k].report && MI.seen[k].report.src === source) delete MI.seen[k].report;
    }
    delete MI.fed[source];
    MI.ownStarts();
    MI.save();
  }
};

// Records saved under a camp's name before the camp was known: renamed.
(function () {
  var fixed = false;
  for (var i = 0; i < MI.log.length; i++) {
    if (MI.log[i] && MI.log[i].place && MI.placeName(MI.log[i].place) != MI.log[i].place) { MI.log[i].place = MI.placeName(MI.log[i].place); fixed = true; }
  }
  if (MI.current && MI.current.place && MI.placeName(MI.current.place) != MI.current.place) { MI.current.place = MI.placeName(MI.current.place); fixed = true; }
  if (fixed) MI.save();
})();

// ---- Lodes (0.4, #576) ----
// PROSPECT REPORTS lists the free lodes of your last prospect:
//   ID Comm Room Area
//   -------------------------------------------------------------------------------
//   1 coal (48061) Steep mountain incline the Sarave Foothil
//   -------------------------------------------------------------------------------
// PROSPECT HERE in a lode's room: "You determine that there is a small lode of
// coal here." Each lode is checked against the acceptance table: the
// smallest size worth taking per commodity (a trainee: ironore and coal,
// medium and up, Thundarsa). The report line's note is filled in from the
// lodes left: "1 small coal and 1 small carbon available".
MI.sizes = ["tiny", "small", "medium", "large", "huge", "massive"];
// Thundarsa (2026-12-08): the city doesn't take small coal (or most small
// lodes); carbon, silver and gold are never passed unless tiny.
MI.accept = MI.readTable("mining_accept", null) || { ironore: "medium", coal: "medium", carbon: "small", silverore: "small", goldore: "small" };
MI.comm = function (c) { return String(c || "").toLowerCase().replace(/\s+/g, ""); };
// A lode's verdict: "take", "skip" (too small), "other" (not on the list), or "" (size unknown).
MI.verdict = function (comm, size) {
  var min = MI.accept[MI.comm(comm)];
  if (!min) return "other";
  var a = MI.sizes.indexOf(String(size || "").toLowerCase()), b = MI.sizes.indexOf(min);
  if (a < 0) return "";
  return a >= b ? "take" : "skip";
};
MI.lodes = function () { return (MI.current && Array.isArray(MI.current.lodes)) ? MI.current.lodes : []; };
MI.repStart = function () { MI.rep = { rules: 0, rows: [] }; };
MI.repRule = function () {
  if (!MI.rep) return;
  MI.rep.rules++;
  if (MI.rep.rules >= 2) MI.repEnd();
};
MI.repRow = function (id, comm, room, rest) {
  if (!MI.rep || MI.rep.rules != 1) return;
  MI.rep.rows.push({ id: parseInt(id, 10), comm: MI.comm(comm), room: String(room), name: String(rest || "").trim() });
};
MI.repEnd = function () {
  var rows = MI.rep ? MI.rep.rows : [];
  MI.rep = null;
  if (!MI.current) MI.current = { at: Date.now(), type: "general", what: "general", place: "", room: "", readyTold: true, untimed: true };
  var old = MI.lodes(), keep = {};
  for (var i = 0; i < old.length; i++) keep[old[i].room] = old[i];
  for (var j = 0; j < rows.length; j++) {
    var o = keep[rows[j].room];
    if (o && o.comm == rows[j].comm) { rows[j].size = o.size; rows[j].pct = o.pct; rows[j].claim = o.claim; }
  }
  MI.current.lodes = rows;
  MI.save();
  if (!rows.length) { MI.say("no free lodes listed."); return; }
  var mine = [], other = [];
  for (var k = 0; k < rows.length; k++) (MI.accept[rows[k].comm] ? mine : other).push(rows[k].comm + " at " + rows[k].room);
  MI.say(rows.length + " free lode" + (rows.length == 1 ? "" : "s") + ". " + (mine.length ? "On your list: " + mine.join(", ") + ": PROSPECT HERE there for the size." : "None on your list (MINING ACCEPT).") + (other.length ? " Others: " + other.join(", ") + "." : ""), mine.length ? "lime" : "cyan");
};
// Walking into a lode's room: "Consulting your report, you note that there
// should be a coal lode here." A nudge, unless its size is known already.
MI.atLode = function (comm) {
  comm = MI.comm(comm);
  var ls = MI.lodes();
  for (var i = 0; i < ls.length; i++) if (ls[i].room == MI.room && ls[i].size) return;
  MI.say(comm + " lode here: PROSPECT HERE for its size.");
};
// PROSPECT YIELD <id> TO <name>: "Shuffling through the pages of your report,
// you extract the relevant one and hand it to Thundarsa to handle." The lode
// isn't named, so it's the one in this room (where it's given), if any.
MI.yielded = function (who) {
  var ls = MI.lodes(), l = null;
  for (var i = 0; i < ls.length; i++) if (ls[i].room == MI.room) l = ls[i];
  if (l) { l.yielded = String(who || ""); MI.save(); }
  MI.say((l ? (l.size ? l.size + " " : "") + l.comm + " lode" : "a lode") + " given to " + who + ". Remember the finder's fee: message the minister (Thundarsa's advice).", "lime");
};
// WRITELOG's answer: "The scribe dutifully records your words: 2026/12/08
// 15:44:23 - Neijel > ...". Confirms a line Mining wrote.
MI.scribed = function (text) {
  if (!MI.lastPost || Date.now() - MI.lastPost.at > 20000) return;
  if (String(text || "").indexOf(MI.lastPost.line.slice(0, 40)) < 0) return;
  MI.lastPost = null;
  MI.say("the clan log has it.", "lime");
};
// "You determine that there is a small lode of coal here." Anything after
// "here" is kept for the partly mined wording, not yet seen (a % is read).
MI.here = function (size, comm, tail) {
  comm = MI.comm(comm);
  size = String(size || "").toLowerCase();
  var pct = /(\d+)\s*%/.exec(String(tail || ""));
  var l = null, ls = MI.lodes();
  for (var i = 0; i < ls.length; i++) if (ls[i].room == MI.room) l = ls[i];
  if (l) { l.size = size; if (pct) l.pct = parseInt(pct[1], 10); MI.save(); }
  var v = MI.verdict(comm, size);
  var what = size + " " + comm + (pct ? " (" + pct[1] + "% mined)" : "");
  if (v == "take") MI.say(what + ": worth taking (your minimum for " + comm + " is " + MI.accept[comm] + ")." + (pct ? " Partly mined: your call." : ""), "lime");
  else if (v == "skip") MI.say(what + ": too small (your minimum for " + comm + " is " + MI.accept[comm] + ").", "orange");
  else if (v == "other") MI.say(what + ": not on your list (MINING ACCEPT " + comm.toUpperCase() + " <size> to add it).");
  else MI.say(what + ": a size Mining doesn't know; tell it about this one.", "orange");
};
// The note for the report line from the lodes left: "1 small coal available,
// claimed as city mine, and 1 small carbon available".
// Lodes marked skip are left out (Ricardo: they shouldn't show in the
// report); null when every lode listed was skipped.
MI.autoNote = function () {
  var ls = MI.lodes(), claimed = [], free = {}, order = [], skipped = 0;
  for (var i = 0; i < ls.length; i++) {
    if (ls[i].claim == "skip") { skipped++; continue; }
    var d = (ls[i].size ? ls[i].size + " " : "") + ls[i].comm;
    if (ls[i].claim) claimed.push("1 " + d + " available, claimed as " + ls[i].claim + " mine");
    else if (ls[i].yielded) claimed.push("1 " + d + " available, yielded to " + ls[i].yielded);
    else { if (!free[d]) { free[d] = 0; order.push(d); } free[d]++; }
  }
  var bits = claimed.slice();
  var fr = [];
  for (var j = 0; j < order.length; j++) fr.push(free[order[j]] + " " + order[j]);
  if (fr.length) bits.push(fr.join(" and ") + " available");
  if (!bits.length && skipped) return null;
  return bits.join(", and ");
};
// AUTOCLT: a find announced on the clan's channel without switching it.
MI.announce = function (line) {
  if (!MI.autoClt || MI.paused()) return;
  send_command("clan " + MI.clan + " tell " + line, 1);
};

// ---- Mines (0.5, #577) ----
// MINE LIST numbers your mines:
//   ID Room Size Commodity
//   --------------------------------------------------------------------------------
//   78 (48061) Steep mountain incline large coal
//   --------------------------------------------------------------------------------
// MINE SHOW <id> adds storage, upkeep ("Daily upkeep:1600 gold sovereigns",
// paid each Achaean day, a real hour) and the squads deployed. CONSTRUCT
// notes a new mine on the lode in the room until MINE LIST gives its number.
// A collapse comes as a message (MESSAGES): "… Your large carbon mine at Atop
// a narrow ridge collapsed, depleted of resources. 5000 carbon were placed in
// your rift and a translucent piece of melodar was placed in your inventory."
MI.mines = MI.readTable("mining_mines", {});
// WAREHOUSE LIST: "Tag Org State Months Total comms", a rule, rows
// "1 Cyrene Operational 120 0", a rule. null until read; false: none.
MI.whouse = MI.readTable("mining_warehouse", null);
if (MI.whouse && MI.whouse.none) MI.warehouse = false;
else if (MI.whouse && MI.whouse.tag) MI.warehouse = "#" + MI.whouse.tag + " (" + MI.whouse.org + ", " + MI.whouse.state.toLowerCase() + ", " + MI.whouse.months + " months left, " + MI.whouse.comms + " commodities)";
MI.collapses = MI.readTable("mining_collapses", [], true);
MI.rift = MI.readTable("mining_rift", {});
// What to keep for building (the clan guide: 550 stone and 230 iron, twice
// over; 100,000 in the bank for upkeep and emergencies).
MI.reserve = { stone: 1100, iron: 460, bank: 100000 };
MI.saveMines = function () {
  if (MI.draw) MI.draw();
  set_variable("mining_mines", MI.mines);
  if (MI.collapses.length > 50) MI.collapses = MI.collapses.slice(MI.collapses.length - 50);
  set_variable("mining_collapses", MI.collapses);
  set_variable("mining_rift", MI.rift);
  if (client.loom.notify) client.loom.notify("mining");
};
MI.num = function (t) { return parseInt(String(t || "0").replace(/[^0-9]/g, ""), 10) || 0; };
MI.lodeAt = function (room) {
  var ls = MI.lodes();
  for (var i = 0; i < ls.length; i++) if (ls[i].room == room) return ls[i];
  return null;
};
// "You construct a large mine."
MI.built = function (size) {
  var l = MI.lodeAt(MI.room);
  var key = "room" + (MI.room || "?");
  MI.mines[key] = { id: "", room: MI.room, name: "", size: String(size || ""), comm: l ? l.comm : "", lode: l ? (l.size || "") : "",
    place: MI.current ? MI.current.place : "", claim: l && l.claim != "skip" ? (l.claim || "") : "", at: Date.now() };
  if (l && (!l.claim || l.claim == "skip")) l.claim = "built";
  // A large mine takes 550 stone and 230 iron from the rift (the guide).
  if (MI.rift.stone !== undefined) MI.rift.stone = Math.max(0, MI.rift.stone - 550);
  if (MI.rift.iron !== undefined) MI.rift.iron = Math.max(0, MI.rift.iron - 230);
  MI.save();
  MI.saveMines();
  var low = MI.shortfall();
  MI.say("mine built" + (l ? " on the " + (l.size ? l.size + " " : "") + l.comm + " lode" : "") + ". MINE LIST gives it its number. Deploy miners at the end of the tunnel, soldiers at the entrance." +
    (low.length ? " Now short: " + low.join(", ") + ": for a city mine, ask the minister to replace it." : ""), "lime");
};
MI.listStart = function () { MI.mlist = { rules: 0, rows: [] }; };
MI.listRule = function () { if (!MI.mlist) return; MI.mlist.rules++; if (MI.mlist.rules >= 2) MI.listEnd(); };
MI.listRow = function (id, room, rest) {
  if (!MI.mlist || MI.mlist.rules != 1) return;
  var m = /^(.*?)\s+(tiny|small|medium|large|huge|massive)\s+([a-z][a-z ]*?)\s*$/i.exec(String(rest || ""));
  MI.mlist.rows.push({ id: String(id), room: String(room), name: m ? m[1].trim() : String(rest || "").trim(), size: m ? m[2].toLowerCase() : "", comm: m ? MI.comm(m[3]) : "" });
};
MI.listEnd = function () {
  var rows = MI.mlist ? MI.mlist.rows : [];
  MI.mlist = null;
  var next = {}, gone = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], old = MI.mines[r.id] || MI.mines["room" + r.room] || {};
    var m = {};
    for (var k in old) if (old.hasOwnProperty(k)) m[k] = old[k];
    m.id = r.id; m.room = r.room; m.name = r.name; m.size = r.size; m.comm = r.comm || m.comm;
    if (!m.at) m.at = Date.now();
    next[r.id] = m;
  }
  for (var o in MI.mines) if (MI.mines.hasOwnProperty(o) && MI.mines[o].id && !next[MI.mines[o].id]) gone.push("#" + MI.mines[o].id + " " + MI.mines[o].comm);
  MI.mines = next;
  MI.saveMines();
  MI.say(rows.length ? rows.length + " mine" + (rows.length == 1 ? "" : "s") + " noted" + MI.upkeepText() + "." + (gone.length ? " No longer listed: " + gone.join(", ") + "." : "") : "no mines." + (gone.length ? " Gone: " + gone.join(", ") + "." : ""));
};
MI.upkeepText = function () {
  var t = 0, known = 0, n = 0;
  for (var k in MI.mines) if (MI.mines.hasOwnProperty(k)) { n++; if (MI.mines[k].upkeep) { t += MI.mines[k].upkeep; known++; } }
  if (!known) return "";
  return ", upkeep " + MI.fmt(t) + " gold an hour" + (known < n ? " (" + known + " of " + n + " known: MINE SHOW the others)" : "");
};
MI.fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
// MINE SHOW: "Mine #78:", then Location/Size/Storage/Daily upkeep/Deployed squads.
MI.showStart = function (id) { MI.mshow = { id: String(id), at: Date.now() }; };
MI.showField = function (key, val) {
  var c = MI.mshow;
  if (!c || Date.now() - c.at > 10000) { MI.mshow = null; return; }
  var m = MI.mines[c.id] || (MI.mines[c.id] = { id: c.id, at: Date.now() });
  val = String(val || "").trim();
  if (key == "location") m.name = val;
  else if (key == "size") m.size = val.toLowerCase();
  else if (key == "storage") m.storage = val;
  else if (key == "upkeep") m.upkeep = MI.num(val);
  else if (key == "squads") {
    var ids = [], re = /\(#(\d+)\)/g, x;
    while ((x = re.exec(val))) ids.push(parseInt(x[1], 10));
    m.squads = ids;
    MI.mshow = null;
  }
  MI.saveMines();
};
// RIFT COMMODITIES: "Glancing into your rift, you see:", a rule, "Commodities",
// rows of "[ 844] coal [ 800] dust", a closing rule. Only stone and iron
// matter here (and the rest is kept for the tab).
MI.riftTitle = function () { MI.rreading = { at: Date.now(), got: {} }; };
MI.riftRow = function (line) {
  if (!MI.rreading) return;
  var re = /\[\s*([\d,]+)\]\s+([^\[]+?)\s*(?=\[|$)/g, x;
  while ((x = re.exec(String(line || "")))) MI.rreading.got[x[2].trim().toLowerCase()] = MI.num(x[1]);
};
MI.riftEnd = function () {
  var r = MI.rreading;
  MI.rreading = null;
  if (!r) return;
  MI.rift = r.got;
  MI.rift.at = Date.now();
  MI.saveMines();
  var low = MI.shortfall();
  if (low.length) MI.say("short for building: " + low.join(", ") + ".", "orange");
};
// "You store 550 stone, bringing the total in the rift to 1,100." and "You
// remove …": the rift's stone and iron kept up to date.
MI.riftTotal = function (what, total) {
  what = String(what || "").toLowerCase();
  if (what != "stone" && what != "iron") return;
  MI.rift[what] = MI.num(total);
  MI.saveMines();
};
// What's short of the reserve: ["stone 174/1100", …]. bank from Char.Status.
MI.shortfall = function () {
  var out = [];
  if (MI.rift.stone !== undefined && MI.rift.stone < MI.reserve.stone) out.push("stone " + MI.rift.stone + "/" + MI.reserve.stone);
  if (MI.rift.iron !== undefined && MI.rift.iron < MI.reserve.iron) out.push("iron " + MI.rift.iron + "/" + MI.reserve.iron);
  if (MI.bank !== undefined && MI.bank < MI.reserve.bank) out.push("bank " + MI.fmt(MI.bank) + "/" + MI.fmt(MI.reserve.bank));
  return out;
};
// What a collapse message says came out, and where it went: "1656 coal were
// placed in your rift", "261 coal were transferred to warehouse #1" (when the
// rift is full), "a chunk of makaelicite was placed in your inventory".
MI.collapseGot = function (rest) {
  var got = [], x, re = /(?:(\d[\d,]*)|\ban?)\s+([^.,]+?)\s+(?:were|was)\s+(?:placed in|transferred to)\s+(?:your\s+)?(rift|warehouse|inventory)(?:\s+#(\d+))?/g;
  while ((x = re.exec(String(rest || "")))) got.push({ n: x[1] ? MI.num(x[1]) : 1, what: x[2].trim(), to: x[3] + (x[4] ? " #" + x[4] : ""), rare: !x[1] });
  return got;
};
// The commodities a collapse brought, added up across rift and warehouse:
// what an aide is handed for a city mine. Rare minerals (one of each) are yours.
MI.collapseTotals = function (got) {
  var t = {}, order = [];
  for (var i = 0; i < got.length; i++) {
    if (got[i].rare) continue;
    if (!t[got[i].what]) { t[got[i].what] = { n: 0, parts: [] }; order.push(got[i].what); }
    t[got[i].what].n += got[i].n;
    t[got[i].what].parts.push(MI.fmt(got[i].n) + " in your " + got[i].to);
  }
  var out = [];
  for (var j = 0; j < order.length; j++) out.push(MI.fmt(t[order[j]].n) + " " + order[j] + (t[order[j]].parts.length > 1 ? " (" + t[order[j]].parts.join(", ") + ")" : " (in your " + t[order[j]].parts[0].replace(/^.* in your /, "") + ")"));
  return out;
};
// The mine a collapse names, by its room's name. MINE LIST can cut a long
// name short, so a name that starts the collapse's counts too.
MI.mineAt = function (where, comm) {
  var w = String(where || "").toLowerCase(), c = MI.comm(comm), best = null;
  for (var k in MI.mines) {
    if (!MI.mines.hasOwnProperty(k)) continue;
    var m = MI.mines[k], n = String(m.name || "").toLowerCase();
    if (!n || (m.comm && m.comm != c)) continue;
    if (n == w) return k;
    if (n.length >= 10 && w.indexOf(n) == 0) best = k;
  }
  return best;
};
// MINING MINES REMOVE / the tab's remove: a mine the game no longer has (one
// that collapsed while Mining didn't see it). key: a mine's id or its key.
MI.removeMine = function (key) {
  key = String(key || "").replace(/^#/, "");
  var k = MI.mines[key] ? key : null;
  if (!k) for (var o in MI.mines) if (MI.mines.hasOwnProperty(o) && String(MI.mines[o].id) === key) k = o;
  if (!k) return null;
  var m = MI.mines[k];
  delete MI.mines[k];
  MI.saveMines();
  return m;
};
// The tab's remove on a collapse: off the list of collapses.
MI.removeCollapse = function (i) {
  if (!MI.collapses[i]) return;
  MI.collapses.splice(i, 1);
  MI.saveMines();
};
// The collapse message.
MI.collapsed = function (size, comm, where, why, rest) {
  var key = [size, comm, where, rest].join("|");
  var got = MI.collapseGot(rest);
  for (var i = 0; i < MI.collapses.length; i++) {
    if (MI.collapses[i].key != key) continue;
    // Read again: an older Mining may have missed part of it (the warehouse).
    if ((MI.collapses[i].got || []).length < got.length) {
      MI.collapses[i].got = got;
      MI.saveMines();
      MI.say("collapse at " + where + " read again: " + MI.collapseTotals(got).join(", ") + ".", "lime");
    }
    return;
  }
  var mine = MI.mineAt(where, comm);
  var rec = { key: key, at: Date.now(), size: size, comm: MI.comm(comm), where: where, why: why, got: got, id: mine && MI.mines[mine].id || "", claim: mine && MI.mines[mine].claim || "" };
  MI.collapses.push(rec);
  if (mine) delete MI.mines[mine];
  MI.saveMines();
  var tot = MI.collapseTotals(got), rares = [];
  for (var j = 0; j < got.length; j++) if (got[j].rare) rares.push((/^[aeiou]/i.test(got[j].what) ? "an " : "a ") + got[j].what);
  var depleted = /deplet/i.test(why);
  MI.say("your " + comm + " mine at " + where + " collapsed" + (depleted ? ", worked out" : " (" + why + ")") + (tot.length ? ": " + tot.join(", ") : "") + (rares.length ? ", and " + rares.join(", ") + " (yours to keep)" : "") + ".", depleted ? "lime" : "orange");
  if (tot.length) MI.say("for a city mine: forward this message to the minister and hand " + tot.join(", ") + " to an aide.");
  for (var g = 0; g < got.length; g++) if (/^inventory/.test(got[g].to) && !got[g].rare) MI.say(got[g].what + " went to your inventory, where it decays: put it in your rift or warehouse.", "orange");
};

// ---- The Mining tab (0.6, #578) ----
// Four views, as Ripples': Prospect (what's under way), Where (the stronghold
// ranking), Mines (your mines, what building needs, collapses), Legions (your
// squads; deploy by clicking). The tab moves itself only three times: to
// Prospect when a crew returns, to Legions when you enter your mine, and back
// to where it was when you leave.
MI.tab = "Mining";
if (!MI.view) MI.view = "prospect";
if (!MI.region) MI.region = "all";
MI.squads = MI.readTable("mining_squads", {});
MI.draw = function () {
  if (MI.drawT) return;
  MI.drawT = setTimeout(function () { MI.drawT = null; run_function("mining_render", [], "mining"); }, 60);
};
MI.setView = function (v) { MI.view = v; run_function("mining_render", [], "mining"); };
MI.autoView = function (v) { if (MI.view != v) { MI.viewBefore = MI.view; MI.view = v; } MI.draw(); };
// Where you are inside your mine: the room names (Room.Info, trailing "."
// dropped). Miners deploy at the end of the tunnel, soldiers at the entrance.
MI.mineRooms = { "the end of a tunnel": "end", "the darkened entrance of a mine": "entrance", "a roughly hewn chamber": "inside", "a low ceilinged tunnel": "inside" };
MI.spot = function () { return MI.inMine ? (MI.mineRooms[String(MI.roomName || "").toLowerCase().replace(/\.$/, "")] || "inside") : ""; };
// "You step into the darkened entrance of your coal mine." / "You leave your mine."
MI.enterMine = function () { MI.inMine = true; MI.autoView("legions"); };
MI.leaveMine = function () { MI.inMine = false; if (MI.viewBefore && MI.view == "legions") { MI.view = MI.viewBefore; MI.viewBefore = null; } MI.draw(); };
// LEGION LIST: header, a rule, rows (paged with MORE). Rows update the squads
// they name; a squad not shown keeps what was last read.
MI.legStart = function () { MI.legAt = Date.now(); };
MI.legRow = function (id, type, name, lvl, str, status, spec) {
  if (!MI.legAt || Date.now() - MI.legAt > 300000) return;
  MI.legAt = Date.now();
  var q = MI.squads[id] || {};
  q.id = parseInt(id, 10); q.type = String(type).toLowerCase(); q.name = String(name).trim(); q.lvl = parseInt(lvl, 10) || 0;
  q.str = parseInt(str, 10) || 0; q.status = String(status).toLowerCase(); q.spec = String(spec || "").trim();
  if (q.status != "deployed") delete q.mine;
  MI.squads[id] = q;
  MI.saveSquads();
};
MI.saveSquads = function () { set_variable("mining_squads", MI.squads); MI.draw(); };
MI.isMiner = function (q) { return q && q.type == "miners"; };
// Clicked in the tab: one squad, one LEGION DEPLOY SQUAD.
MI.deploy = function (id) {
  var q = MI.squads[id];
  if (!q) return;
  var at = MI.spot();
  if (MI.paused()) { MI.say("Loom is paused: nothing sent.", "orange"); return; }
  if (!MI.inMine) { MI.say("enter your mine first (ENTER MINE).", "orange"); return; }
  if (MI.isMiner(q) && at != "end") { MI.say("miners deploy at the end of the tunnel.", "orange"); return; }
  if (!MI.isMiner(q) && at != "entrance") { MI.say("soldiers deploy at the entrance of the mine.", "orange"); return; }
  MI.deploying = { id: q.id, at: Date.now() };
  send_command("legion deploy squad " + q.id, 1);
};
// "You deploy the group of miners …" / "You deploy the squad …": the squad clicked.
MI.deployed = function () {
  var d = MI.deploying;
  MI.deploying = null;
  if (!d || Date.now() - d.at > 10000 || !MI.squads[d.id]) return;
  MI.squads[d.id].status = "deployed";
  MI.saveSquads();
};
// "This mine can only have up to 480 troops deployed within it at once."
MI.full = function (cap) { MI.cap = parseInt(cap, 10) || 480; MI.deploying = null; MI.say("this mine is full (" + MI.cap + " troops).", "orange"); MI.draw(); };
// Clicked: a free lode's claim (city, personal, or skip: left out of the report).
MI.setClaim = function (i, kind) {
  var l = MI.lodes()[i];
  if (!l) return;
  l.claim = l.claim == kind ? "" : kind;
  MI.save();
  MI.draw();
};
// The report line as it stands: the crew's counts, the lodes left.
MI.draftReport = function () {
  var c = MI.current;
  if (!c || !c.returned) return "";
  return MI.reportLine(c.found, c.taken, c.found > c.taken ? MI.autoNote() : "", c.place);
};
// Clicked: write the line to the clan log, or tell it on the clan channel.
MI.sendReport = function (how) {
  var line = MI.draftReport();
  if (!line) return;
  if (MI.paused()) { MI.say("Loom is paused: nothing sent.", "orange"); return; }
  if (how == "tell") { send_command("clan " + MI.clan + " tell " + line, 1); return; }
  MI.lastPost = { at: Date.now(), line: line };
  send_command("writelog " + MI.clan + " " + line, 1);
  if (MI.current) MI.current.reported = true;
  var e = MI.log.length ? MI.log[MI.log.length - 1] : null;
  if (e) { e.found = MI.current.found; e.taken = MI.current.taken; }
  MI.save();
  MI.draw();
};
// Clicked: a stronghold's name walks there with Atlas, when it's installed.
MI.walk = function (room) {
  if (!client.loom.registry || !client.loom.registry.atlas) { MI.say("room " + room + ": install Atlas to walk there with a click.", "orange"); return; }
  send_command("atlas go " + room);
};
// The checks for building: [label, have, need, how to learn it].
MI.checks = function () {
  return [
    ["Bank", MI.bank, MI.reserve.bank, "a bank visit or login"],
    ["Gold for legions", MI.gold, 50000, "login"],
    ["Stone in the rift", MI.rift.stone, MI.reserve.stone, "RIFT COMMODITIES"],
    ["Iron in the rift", MI.rift.iron, MI.reserve.iron, "RIFT COMMODITIES"]
  ];
};
// The header's row: Gold, Stone, Iron, Warehouse. ok is true, false, or null
// (not known yet); tip is the hover.
MI.reqs = function () {
  var k = function (v) { return v !== undefined && v !== null; };
  var gold = null, gtip = [];
  if (k(MI.bank)) { gtip.push("bank " + MI.fmt(MI.bank) + " of " + MI.fmt(MI.reserve.bank)); gold = MI.bank >= MI.reserve.bank; }
  if (k(MI.gold)) { gtip.push("gold on hand " + MI.fmt(MI.gold) + " of 50,000 (for legions)"); gold = (gold !== false) && MI.gold >= 50000; }
  var one = function (label, have, need, how) {
    return { label: label, ok: k(have) ? have >= need : null, tip: k(have) ? label + " in the rift: " + MI.fmt(have) + " of " + MI.fmt(need) + (have < need ? ", " + MI.fmt(need - have) + " short" : "") + " (550 and 230 a mine, kept twice over)" : label + ": not read yet (" + how + ")" };
  };
  return [
    { label: "Gold", ok: gold, tip: gtip.length ? gtip.join(" · ") : "gold: not known yet (it comes with your login or a bank visit)" },
    one("Stone", MI.rift.stone, MI.reserve.stone, "RIFT COMMODITIES"),
    one("Iron", MI.rift.iron, MI.reserve.iron, "RIFT COMMODITIES"),
    { label: "Warehouse", ok: MI.warehouse === undefined ? null : !!MI.warehouse, tip: MI.warehouse === undefined ? "warehouse: not checked yet (WAREHOUSE LIST)" : MI.warehouse ? "warehouse leased: " + MI.warehouse : "no warehouse: commodities from a collapse could end up in your inventory and decay (LEASE LIST at the Commodities shop, 6538)" }
  ];
};
// The strongholds, ranked for the Where view (and the hint in Prospect).
MI.ranked = function () {
  var now = Date.now(), out = [];
  MI.ownStarts();
  for (var i = 0; i < MI.strongholds.length; i++) {
    var s = MI.strongholds[i], e = MI.seen[s.name] || {};
    var rep = (e.report && (!e.start || e.report.at >= e.start.at)) ? e.report : null;
    out.push({ s: s, start: e.start || null, report: rep, age: e.start ? now - e.start.at : null });
  }
  out.sort(function (a, b) {
    if (!!a.s.noGeneral != !!b.s.noGeneral) return a.s.noGeneral ? 1 : -1;
    return (a.start ? a.start.at : 0) - (b.start ? b.start.at : 0);
  });
  return out;
};
if (!window.loomMining) window.loomMining = {};
window.loomMining.view = function (v) { var X = client.loom && client.loom.mining; if (X) X.setView(v); };
window.loomMining.region = function (r) { var X = client.loom && client.loom.mining; if (X) { X.region = r; X.draw(); } };
window.loomMining.deploy = function (id) { var X = client.loom && client.loom.mining; if (X) X.deploy(id); };
window.loomMining.claim = function (i, k) { var X = client.loom && client.loom.mining; if (X) X.setClaim(i, k); };
window.loomMining.unmine = function (k) { var X = client.loom && client.loom.mining; if (X) { var m = X.removeMine(k); if (m) X.say((m.comm || "the") + " mine at " + (m.name || "room " + m.room) + " taken off your list."); } };
window.loomMining.uncollapse = function (i) { var X = client.loom && client.loom.mining; if (X) X.removeCollapse(i); };
window.loomMining.report = function (how) { var X = client.loom && client.loom.mining; if (X) X.sendReport(how); };
window.loomMining.walk = function (room) { var X = client.loom && client.loom.mining; if (X) X.walk(room); };
window.loomMining.read = function () { var X = client.loom && client.loom.mining; if (X) X.read(function () { X.draw(); }); };

// WAREHOUSE LIST, read as typed. An operational one counts.
MI.whStart = function () { MI.wlist = { rules: 0, rows: [] }; };
MI.whRow = function (tag, org, state, months, comms) {
  if (!MI.wlist || MI.wlist.rules != 1) return;
  MI.wlist.rows.push({ tag: String(tag), org: String(org).trim(), state: String(state), months: parseInt(months, 10) || 0, comms: parseInt(comms, 10) || 0 });
};
MI.whRule = function () { if (!MI.wlist) return; MI.wlist.rules++; if (MI.wlist.rules >= 2) MI.whEnd(); };
MI.whEnd = function () {
  var rows = MI.wlist ? MI.wlist.rows : [];
  MI.wlist = null;
  var w = null;
  for (var i = 0; i < rows.length; i++) if (/operational/i.test(rows[i].state) && (!w || rows[i].months > w.months)) w = rows[i];
  MI.whouse = w || { none: true, at: Date.now() };
  MI.warehouse = w ? "#" + w.tag + " (" + w.org + ", " + w.state.toLowerCase() + ", " + w.months + " months left, " + w.comms + " commodities)" : false;
  set_variable("mining_warehouse", MI.whouse);
  MI.draw();
};
