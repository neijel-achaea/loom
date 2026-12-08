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

// Strongholds (CLHELP STRONGHOLDS): name, room number, region, and the short
// names clan members write in the log (for reading it later). Data, so a
// player whose clan knows more of them can add rows.
MI.strongholds = [
  { name: "Mhojave Desert", room: 315, region: "mainland", alias: ["mhojave"] },
  { name: "Dakhota Hills", room: 1106, region: "mainland", alias: ["dakhota"] },
  { name: "Siroccian Mountains", room: 2982, region: "mainland", alias: ["siroccians", "siroccian"] },
  { name: "Shamtota Hills", room: 1431, region: "mainland", alias: ["shamtota"] },
  { name: "Pash Valley", room: 1721, region: "mainland", alias: ["pash"], note: "only a few rooms: do it last" },
  { name: "Central Vashnars", room: 2014, region: "mainland", alias: ["central vashnars", "cv"] },
  { name: "Dun Valley", room: 3796, region: "mainland", alias: ["dun valley", "dun"] },
  { name: "Granite Hills East", room: 9097, region: "mainland", alias: ["ghe", "granite east"] },
  { name: "Granite Hills West", room: 9146, region: "mainland", alias: ["ghw", "granite west"] },
  { name: "Southern Vashnars S", room: 10295, region: "mainland", alias: ["southern vashnars south", "sv s", "svs"] },
  { name: "Southern Vashnars N", room: 10409, region: "mainland", alias: ["southern vashnars north", "sv n", "svn"] },
  { name: "Tundra", room: 11254, region: "mainland", alias: ["tundra"], note: "only coal, iron and bone" },
  { name: "Fissure", room: 20259, region: "mainland", alias: ["fissure"], note: "only ice: no generals", noGeneral: true },
  { name: "Sarave Foothills", room: 48413, region: "Meropis", alias: ["sarave"] },
  { name: "N Vasnari Mountains N", room: 26500, region: "Meropis", alias: ["northern vasnari mountains n", "n vasnari n"] },
  { name: "N Vasnari Mountains S", room: 26754, region: "Meropis", alias: ["northern vasnari mountains s", "n vasnari s"] },
  { name: "C Vasnari Mountains N", room: 36857, region: "Meropis", alias: ["central vasnari mountains n", "c vasnari n"] },
  { name: "C Vasnari Mountains S", room: 26942, region: "Meropis", alias: ["central vasnari mountains s", "c vasnari s"] },
  { name: "Judgement Mountain", room: 35139, region: "Meropis", alias: ["judgement"] }
];
MI.byRoom = {};
for (var miI = 0; miI < MI.strongholds.length; miI++) MI.byRoom[String(MI.strongholds[miI].room)] = MI.strongholds[miI];

// Timings (Thundarsa): a general crew reports after 15 minutes and can be
// hired again after an hour; a specific one after 5 and 20.
MI.times = { general: { report: 15 * 60000, cooldown: 60 * 60000 }, specific: { report: 5 * 60000, cooldown: 20 * 60000 } };
// The clan log the lines are written to.
MI.clan = "cmg";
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
// At each prompt: say once when the report is in, and once when you can
// prospect again.
MI.tick = function () {
  var now = Date.now();
  var c = MI.current;
  if (c && !c.readyTold) {
    var t = MI.times[c.type] || MI.times.general;
    if (now - c.at >= t.report) {
      c.readyTold = true;
      MI.save();
      MI.say("the prospect at " + c.place + " should have reported: PROSPECT REPORTS, then MINING REPORT <found> <taken> for the log.", "lime");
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
