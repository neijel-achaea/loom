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
client.loom.registry.mining = { version: "0.1.0", keyword: "MINING", desc: "{{description}}" };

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
  { name: "Central Vashnars", desc: "Valley in the shadow of Dun mountain", room: 2014, region: "mainland", alias: ["central vashnars", "cv"] },
  { name: "Dun Valley", desc: "The base of the descent into Dun Valley", room: 3796, region: "mainland", alias: ["dun valley", "dun"] },
  { name: "Granite Hills East", desc: "Pathway between steep hills", room: 9097, region: "mainland", alias: ["ghe", "granite east"] },
  { name: "Granite Hills West", desc: "Through the rolling hills", room: 9146, region: "mainland", alias: ["ghw", "granite west"] },
  { name: "Southern Vashnars S", desc: "Among some small mountains", room: 10295, region: "mainland", alias: ["southern vashnars south", "sv s", "svs"] },
  { name: "Southern Vashnars N", desc: "Into the mountains", room: 10409, region: "mainland", alias: ["southern vashnars north", "sv n", "svn"] },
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
  if (client.loom.notify) client.loom.notify("mining");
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
// The stronghold for a room number, or null.
MI.at = function (room) { return MI.byRoom[String(room || "")] || null; };
// The place name for a room: the stronghold's, or "room N".
MI.placeOf = function (room) {
  var s = MI.at(room);
  return s ? s.name : (room ? "room " + room : "an unknown room");
};
// Are we at a stronghold? Its room number, or "a stronghold" among the items.
MI.atStronghold = function () { return !!(MI.at(MI.room) || MI.stronghold); };

// The clan log lines, in the minister's format (date left out for now).
MI.initLine = function (p) {
  return "Initiating a prospect for " + (p.type == "general" ? "general" : p.what) + " in " + p.place + ".";
};
MI.reportLine = function (found, taken, note) {
  var left = Math.max(0, found - taken);
  return "Prospect Report: " + found + " lodes found, " + taken + " taken, leaving " + left + " lode" + (left == 1 ? "" : "s") + " available." + (note ? " " + note : "");
};
// Shown to copy, or written to the log when AUTOREPORT is on (and nothing is
// paused).
MI.post = function (line) {
  var cmd = "writelog " + MI.clan + " " + line;
  if (MI.autoReport && !MI.paused()) {
    send_command(cmd, 1);
    MI.say("logged: " + line, "lime");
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
  var s = MI.byDesc[String(where || "").toLowerCase()];
  var place = s ? s.name : String(where || "");
  found = parseInt(found, 10) || 0;
  taken = Math.min(found, parseInt(taken, 10) || 0);
  var c = MI.current;
  // A crew hired before Mining saw it: note it from here.
  if (!c || c.place != place || c.returned) {
    c = MI.current = { at: now, type: "general", what: "general", place: place, room: s ? String(s.room) : "", readyTold: true, untimed: true };
    MI.log.push({ at: now, type: "general", what: "general", place: place, room: c.room });
  }
  c.returned = now;
  c.readyTold = true;
  c.found = found;
  c.taken = taken;
  var e = MI.log.length ? MI.log[MI.log.length - 1] : null;
  if (e && e.place == place) { e.found = found; e.taken = taken; }
  var left = found - taken;
  if (left > 0) {
    c.reported = false;
    MI.save();
    MI.say(place + ": " + left + " lode" + (left == 1 ? "" : "s") + " free of " + found + ". PROSPECT REPORTS for where, PROSPECT HERE there for the size; then MINING REPORT " + found + " <taken, yours included> <what's left, e.g. medium coal at 10418>.", "lime");
    MI.say("draft: " + MI.reportLine(found, taken));
  } else {
    c.reported = true;
    MI.save();
    MI.say(place + ": " + found + " lode" + (found == 1 ? "" : "s") + " found, none free.");
    MI.post(MI.reportLine(found, taken));
  }
};
// At each prompt: say once when the report is in, and once when you can
// prospect again.
MI.tick = function () {
  var now = Date.now();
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
