// questbook_setup -- run from onLoad and onInstall, and by any reflex that finds
// the namespace missing. Questing Companion (#376): quests you write down
// yourself as lists of steps, which then walk you through them every time
// you do them again. A guide, never a bot: a step can be one click (walk
// there, send the line), but nothing runs by itself.
//
// Step 1 (Ricardo, 2026-10-26): the list and following a quest, with steps
// added by command (recording as you play was dropped, Ricardo 2026-10-31).
if (!client.loom) client.loom = {};
if (!client.loom.registry) client.loom.registry = {};
if (!client.loom.questbook) client.loom.questbook = {};
client.loom.registry.questbook = { version: "1.1.0", keyword: "QUESTBOOK", desc: "{{description}}",
  redraw: function () { run_function("questbook_render", [], "questbook"); } };
var QU = client.loom.questbook;

// Saved (per character, as every Nexus variable):
//   questbook_list   = [{ id, name, area, repeat, at, rewards: { renown, xp, gold,
//                     items: [] }, steps: [{ k, … }] }], the quests as written;
//   questbook_state  = { id: { step, started, kills, last, done } }: where you
//                   are in each, when it was last done and how often;
//   questbook_folded = [area, …], the areas folded in the tab;
//   questbook_filter = "ready" | "waiting" (absent: all);
//   questbook_midnight = "hh:mm", the game's midnight on your own clock, when
//                   monthly quests reset (absent: 02:00, Ricardo's);
//   questbook_year   = when an Achaean year began (ms), learnt from the game's
//                   date line, so yearly quests reset on 1st Sarapin.
// A variable that isn't readable starts afresh (#135).
QU.read = function (name, arr) {
  var v = get_variable(name);
  if (typeof v == "string") { try { v = JSON.parse(v); } catch (e) { v = null; } }
  if (arr) return Array.isArray(v) ? v : [];
  return (v && typeof v == "object" && !Array.isArray(v)) ? v : {};
};

// Step kinds: what a step holds and when it ticks (the issue's table).
//   go    { room, name, area }        you arrive (click: PATH FIND, or Atlas's route)
//   do    { cmd }                     any command (GREET, ASK, GIVE, PULL…):
//                                     its button sends it, and that ticks it
//   kill  { what, n }                 that many "You have slain …" lines
//   note  { text }                    by hand
// Steps saved by 0.1–0.3 as greet/talk/ask/say/get/buy/give/drop become
// commands when read (Ricardo: one kind, so every one has a button).
QU.repeats = ["none", "daily", "monthly", "yearly"];
QU.kinds = ["go", "do", "kill", "note"];
QU.cleanStep = function (s) {
  if (!s || typeof s != "object") return null;
  var k = String(s.k), o = { k: k };
  // Older kinds, read as the command they stood for.
  if (k === "greet" && String(s.who || "").trim()) return { k: "do", cmd: "greet " + String(s.who).trim() };
  if ((k === "talk" || k === "ask" || k === "say") && String(s.cmd || "").trim()) {
    var c = String(s.cmd).trim();
    return { k: "do", cmd: c.toLowerCase().indexOf(k + " ") === 0 ? c : k + " " + c };
  }
  if ((k === "get" || k === "buy" || k === "give" || k === "drop") && String(s.what || s.cmd || "").trim()) {
    return { k: "do", cmd: String(s.cmd || "").trim() || k + " " + String(s.what).trim() };
  }
  if (QU.kinds.indexOf(k) < 0) return null;
  if (k === "go") {
    if (!/^\d+$/.test(String(s.room || ""))) return null;
    o.room = String(s.room); o.name = String(s.name || ""); o.area = String(s.area || "");
  } else if (k === "do") {
    if (!String(s.cmd || "").trim()) return null;
    o.cmd = String(s.cmd).trim();
  } else if (k === "kill") {
    if (!String(s.what || "").trim()) return null;
    o.what = String(s.what).trim(); o.n = Math.max(1, Math.min(99, Math.floor(Number(s.n) || 1)));
  } else {
    if (!String(s.text || "").trim()) return null;
    o.text = String(s.text).trim();
  }
  return o;
};

QU.list = [];
var quRaw = QU.read("questbook_list", true);
for (var quI = 0; quI < quRaw.length; quI++) {
  var quE = quRaw[quI];
  if (!quE || typeof quE != "object" || !/^\d+$/.test(String(quE.id || "")) || !String(quE.name || "").trim()) continue;
  var quSt = [];
  if (Array.isArray(quE.steps)) for (var quJ = 0; quJ < quE.steps.length; quJ++) { var quS = QU.cleanStep(quE.steps[quJ]); if (quS) quSt.push(quS); }
  var quR = (quE.rewards && typeof quE.rewards == "object") ? quE.rewards : {};
  var quItems = [];
  if (Array.isArray(quR.items)) for (var quK = 0; quK < quR.items.length; quK++) if (String(quR.items[quK] || "").trim()) quItems.push(String(quR.items[quK]).trim());
  QU.list.push({ id: String(quE.id), name: String(quE.name).trim(), area: String(quE.area || ""),
    repeat: QU.repeats.indexOf(quE.repeat) >= 0 ? quE.repeat : "daily", at: Number(quE.at) || 0,
    rewards: { renown: Math.max(0, Math.floor(Number(quR.renown) || 0)), xp: Math.max(0, Math.floor(Number(quR.xp) || 0)), gold: Math.max(0, Math.floor(Number(quR.gold) || 0)), items: quItems },
    steps: quSt });
}
QU.state = {};
var quStRaw = QU.read("questbook_state", false);
for (var quId in quStRaw) {
  if (!quStRaw.hasOwnProperty(quId) || !/^\d+$/.test(quId)) continue;
  var quX = quStRaw[quId];
  if (!quX || typeof quX != "object") continue;
  QU.state[quId] = { step: Math.max(0, Math.floor(Number(quX.step) || 0)), started: Number(quX.started) || 0,
    kills: Math.max(0, Math.floor(Number(quX.kills) || 0)), last: Number(quX.last) || 0, done: Math.max(0, Math.floor(Number(quX.done) || 0)) };
}
QU.folded = {};
var quF = QU.read("questbook_folded", true);
for (var quL = 0; quL < quF.length; quL++) if (typeof quF[quL] == "string") QU.folded[quF[quL]] = true;
var quFl = get_variable("questbook_filter");
QU.filter = (quFl === "ready" || quFl === "waiting") ? quFl : "all";
QU.midnight = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(get_variable("questbook_midnight") || "")) ? String(get_variable("questbook_midnight")) : "02:00";
QU.year = Number(get_variable("questbook_year")) || 0;
// Runtime only: the room you're in, your inventory (id -> name), the quest
// shown in the tab (open), the one being followed (ticks go to it), and
// steps struck through while editing.
if (QU.here === undefined) QU.here = null;
if (QU.open === undefined) QU.open = null;
if (QU.follow === undefined) QU.follow = null;
QU.edit = false;
QU.struck = {};

QU.save = function () {
  if (QU.list.length) set_variable("questbook_list", JSON.stringify(QU.list)); else delete_variable("questbook_list");
  QU.saveState();
};
QU.saveState = function () {
  var out = {}, any = false;
  for (var i = 0; i < QU.list.length; i++) {
    var s = QU.state[QU.list[i].id];
    if (s && (s.step || s.started || s.kills || s.last || s.done)) { out[QU.list[i].id] = s; any = true; }
  }
  if (any) set_variable("questbook_state", JSON.stringify(out)); else delete_variable("questbook_state");
  if (client.loom.notify) client.loom.notify("questbook");
  run_function("questbook_render", [], "questbook");
};
QU.saveFolded = function () {
  var out = [];
  for (var a in QU.folded) if (QU.folded.hasOwnProperty(a) && QU.folded[a]) out.push(a);
  if (out.length) set_variable("questbook_folded", JSON.stringify(out)); else delete_variable("questbook_folded");
};
QU.st = function (q) {
  if (!QU.state[q.id]) QU.state[q.id] = { step: 0, started: 0, kills: 0, last: 0, done: 0 };
  return QU.state[q.id];
};
QU.byId = function (id) {
  for (var i = 0; i < QU.list.length; i++) if (QU.list[i].id === String(id)) return QU.list[i];
  return null;
};
QU.byName = function (name) {
  var n = String(name || "").trim().toLowerCase();
  for (var i = 0; i < QU.list.length; i++) if (QU.list[i].name.toLowerCase() === n) return QU.list[i];
  return null;
};
// A quest by its name or its number.
QU.find = function (q) {
  q = String(q || "").trim();
  return (/^\d+$/.test(q) && QU.byId(q)) || QU.byName(q);
};
QU.nextId = function () {
  var n = 0;
  for (var i = 0; i < QU.list.length; i++) n = Math.max(n, Number(QU.list[i].id) || 0);
  return String(n + 1);
};
QU.roomName = function (n) { return String(n || "").replace(/\s*\((?:indoors|outdoors)\)\s*$/i, ""); };
QU.times = function (n) { return n === 1 ? "once" : (n === 2 ? "twice" : n + " times"); };
QU.say = function (text, colour) { display_notice("[questbook] " + text, colour || "cyan"); };

// --- Repeats --------------------------------------------------------------
// In Achaean time (Ricardo): an Achaean day is a real hour, a month a real day
// and a year 12 real days. Each resets at a set moment:
//   daily    at the top of every hour;
//   monthly  every day at the game's midnight (QU.midnight on your clock);
//   yearly   on 1st Sarapin: every 12 days from QU.year, the start of a year
//            learnt from the game's date line (until then, 12 days after you
//            last did it);
//   none     done once, never again.
QU.hourMs = 3600000;
QU.dayMs = 24 * QU.hourMs;
QU.yearMs = 12 * QU.dayMs;
// The latest monthly reset (the game's midnight) at or before now.
QU.lastMidnight = function (now) {
  var hm = QU.midnight.split(":"), d = new Date(now);
  d.setHours(Number(hm[0]), Number(hm[1]), 0, 0);
  if (d.getTime() > now) d.setDate(d.getDate() - 1);
  return d.getTime();
};
// A moment n calendar days later, at the same time on the clock.
QU.addDays = function (t, n) { var d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
// The latest reset of a repeat at or before now (0: none known).
QU.lastReset = function (repeat, now) {
  if (repeat === "daily") { var d = new Date(now); d.setMinutes(0, 0, 0); return d.getTime(); }
  if (repeat === "monthly") return QU.lastMidnight(now);
  if (repeat === "yearly" && QU.year) {
    // Whole calendar days, so a clock change doesn't shift the reset an hour.
    var days = Math.round((QU.lastMidnight(now) - QU.year) / QU.dayMs);
    return QU.addDays(QU.year, Math.floor(days / 12) * 12);
  }
  return 0;
};
QU.nextReset = function (repeat, now) {
  if (repeat === "daily") return QU.lastReset(repeat, now) + QU.hourMs;
  if (repeat === "monthly") return QU.addDays(QU.lastMidnight(now), 1);
  if (repeat === "yearly" && QU.year) return QU.addDays(QU.lastReset(repeat, now), 12);
  return 0;
};
// The game's date line ("Today is the 5th of Valnuary, …", or the new day's
// "It is now the …"): the month began at the last midnight, so the year
// began that many days before it.
QU.months = ["sarapin", "daedalan", "aeguary", "miraman", "scarlatan", "ero", "valnuary", "lupar", "phaestian", "chronos", "glacian", "mayan"];
QU.seeDate = function (month) {
  var m = QU.months.indexOf(String(month || "").toLowerCase());
  if (m < 0) return;
  var start = QU.addDays(QU.lastMidnight(Date.now()), -m);
  if (start === QU.year) return;
  QU.year = start;
  set_variable("questbook_year", String(start));
  run_function("questbook_render", [], "questbook");
};
// When a quest is ready again (0 = now: never done, or its reset has passed
// since); Infinity for a quest that doesn't repeat, once done.
QU.readyAt = function (q) {
  var s = QU.state[q.id], last = s ? s.last : 0;
  if (!last) return 0;
  if (q.repeat === "none") return Infinity;
  var now = Date.now();
  if (q.repeat === "yearly" && !QU.year) { var after = QU.addDays(last, 12); return after > now ? after : 0; }
  return last < QU.lastReset(q.repeat, now) ? 0 : QU.nextReset(q.repeat, now);
};
// "going" (in progress), "ready", "waiting" or "done" (doesn't repeat).
QU.status = function (q) {
  var s = QU.state[q.id];
  if (s && (s.step > 0 || s.started) && s.step < q.steps.length) return "going";
  var r = QU.readyAt(q);
  return r === Infinity ? "done" : (r ? "waiting" : "ready");
};
QU.repeatText = function (r) { return r === "none" ? "once" : r; };
QU.span = function (ms) {
  var m = Math.max(1, Math.ceil(ms / 60000));
  if (m < 60) return m + " MIN";
  var h = Math.round(m / 60);
  if (h < 48) return h + " H";
  return Math.round(h / 24) + " D";
};
QU.ago = function (t) {
  if (!t) return "never";
  var now = new Date(Date.now()), then = new Date(t);
  var day = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  var dd = Math.round((day(now) - day(then)) / 86400000);
  if (dd <= 0) return "today";
  if (dd === 1) return "yesterday";
  return dd + " days ago";
};
QU.rewardText = function (q) {
  var r = q.rewards, out = [];
  if (r.renown) out.push("renown " + r.renown);
  if (r.xp) out.push(r.xp.toLocaleString() + " xp");
  if (r.gold) out.push(r.gold.toLocaleString() + " gold");
  for (var i = 0; i < r.items.length; i++) out.push(r.items[i]);
  return out;
};

// --- Steps ----------------------------------------------------------------
// What a step does, in a few words (HELP's verbs, for notices and the tab).
QU.stepWhat = function (s) {
  if (s.k === "go") return s.name || ("room " + s.room);
  if (s.k === "do") return s.cmd;
  if (s.k === "kill") return (s.n > 1 ? s.n + " × " : "") + s.what;
  if (s.k === "note") return s.text;
  return s.what;
};
// The command a step's button sends, if it has one.
QU.stepCmd = function (s) {
  if (s.k === "go") return "path find " + s.room;
  if (s.cmd) return s.cmd;
  return "";
};
// The name of a step's room when it's a waypoint (link waypoints-questbook).
QU.waypoint = function (id) {
  var L = client.loom.loom;
  var w = (L && L.answer) ? L.answer("questbook", "questbook.waypoint", { id: String(id) }) : undefined;
  return (w && w.name) ? w : undefined;
};
// A step from what's typed after STEP (or STEP EDIT <n> / INSERT <n>):
//   GO [room number]                  this room (or that number)
//   KILL [count] <mob>
//   NOTE <text>
//   any other command, as typed       GREET miller, GIVE sack to miller, PULL lever
//   DO <command>                      a command starting with a step word
// `was`: the step being edited (a GO to the same room keeps its name).
// -> { step } or { err }.
QU.parseStep = function (text, was) {
  text = String(text || "").trim();
  var sp = text.search(/\s/);
  var k = (sp < 0 ? text : text.substring(0, sp)).toLowerCase();
  var rest = sp < 0 ? "" : text.substring(sp).trim();
  if (!text) return { err: "QUESTBOOK STEP <any command> | GO [room] | KILL [count] <mob> | NOTE <text> | DO <command> (also STEP EDIT <n> …, STEP INSERT <n> …, STEP REMOVE <n>)." };
  if (k === "go") {
    if (rest && !/^\d+$/.test(rest)) return { err: "QUESTBOOK STEP GO [room number]: no number saves the room you're in (DO go north for the game's GO)." };
    if (!rest) {
      if (!QU.here || !QU.here.id) return { err: "no room yet: move or LOOK first (or give the room's number)." };
      return { step: { k: "go", room: QU.here.id, name: QU.here.name, area: QU.here.area } };
    }
    if (QU.here && QU.here.id === rest) return { step: { k: "go", room: rest, name: QU.here.name, area: QU.here.area } };
    if (was && was.k === "go" && was.room === rest) return { step: { k: "go", room: rest, name: was.name, area: was.area } };
    var w = QU.waypoint(rest);
    return { step: { k: "go", room: rest, name: w ? w.name : "", area: "" } };
  }
  if (k === "do") {
    if (!rest) return { err: "QUESTBOOK STEP DO <command>, for a command that starts with a step word (DO kill rat)." };
    return { step: { k: "do", cmd: rest } };
  }
  if (k === "kill") {
    var m = /^(?:(\d+)\s+)?(.+)$/.exec(rest);
    if (!m) return { err: "QUESTBOOK STEP KILL [count] <mob>." };
    return { step: { k: "kill", n: Number(m[1] || 1), what: m[2] } };
  }
  if (k === "note") {
    if (!rest) return { err: "QUESTBOOK STEP NOTE <text>." };
    return { step: { k: "note", text: rest } };
  }
  // Anything else is a command, sent as typed (Ricardo: GREET, GIVE, PULL,
  // TURN, PUT… without a list of kinds, and every one with its button).
  return { step: { k: "do", cmd: text } };
};
// A step written back as it would be typed (✎ in EDIT STEPS puts it in the
// input line after STEP EDIT <n>).
// Words STEP reads as a kind (or EDIT/INSERT/REMOVE): a command starting with
// one of these needs DO in front.
QU.stepWords = ["go", "do", "kill", "note", "edit", "insert", "remove", "del"];
QU.stepSpec = function (s) {
  if (s.k === "go") return "GO " + s.room;
  if (s.k === "do") return (QU.stepWords.indexOf(s.cmd.split(/\s+/)[0].toLowerCase()) >= 0 ? "DO " : "") + s.cmd;
  if (s.k === "kill") return "KILL " + (s.n > 1 ? s.n + " " : "") + s.what;
  return "NOTE " + s.text;
};
// Replace step i (edit), or put a new one before it (insert). Where you are
// in the quest stays on the same step.
QU.putStep = function (q, i, s, insert) {
  s = QU.cleanStep(s);
  if (!s) return false;
  var st = QU.state[q.id];
  if (insert) { q.steps.splice(i, 0, s); if (st && st.step > i) st.step++; }
  else { q.steps[i] = s; if (st && st.step === i) st.kills = 0; }
  QU.save();
  QU.say(q.name + ": step " + (i + 1) + (insert ? " inserted: " : " is now ") + s.k.toUpperCase() + " " + QU.stepWhat(s) + ".", "lime");
  return true;
};
// What a repeat means, for notices.
QU.repeatWhen = function (r) {
  if (r === "daily") return "an Achaean day: at the top of every hour";
  if (r === "monthly") return "an Achaean month: every day at the game's midnight, " + QU.midnight + " on your clock";
  if (r === "yearly") return "an Achaean year: every 12 days, on 1st Sarapin" + (QU.year ? "" : "; type DATE once so Questbook knows when that is");
  return "once";
};
QU.addStep = function (q, s) {
  s = QU.cleanStep(s);
  if (!s) return false;
  q.steps.push(s);
  QU.save();
  QU.say(q.name + ": step " + q.steps.length + " " + s.k.toUpperCase() + " " + QU.stepWhat(s) + ".", "lime");
  return true;
};
QU.removeStep = function (q, i) {
  var s = q.steps.splice(i, 1)[0];
  var st = QU.state[q.id];
  if (st && st.step > i) st.step--;
  if (st && st.step === i) st.kills = 0;
  QU.save();
  QU.say(q.name + ": removed step " + (i + 1) + " " + s.k.toUpperCase() + " " + QU.stepWhat(s) + ".", "lime");
};

// --- Following ------------------------------------------------------------
// Open a quest in the tab; one you can do now is followed: its steps tick as
// you play. A waiting quest is only shown, and so is one you're writing
// (QUESTBOOK NEW): adding GO steps where you stand mustn't tick them. START
// OVER or FOLLOW THIS follows it.
QU.openQuest = function (q, writing) {
  QU.open = q ? q.id : null;
  QU.edit = false; QU.struck = {};
  if (q && !writing && q.steps.length && (QU.status(q) === "ready" || QU.status(q) === "going")) QU.follow = q.id;
  QU.check();
  run_function("questbook_render", [], "questbook");
};
QU.followed = function () { return QU.follow ? QU.byId(QU.follow) : null; };
QU.current = function (q) {
  var s = QU.state[q.id], i = s ? s.step : 0;
  return i < q.steps.length ? q.steps[i] : null;
};
// The current step of the followed quest is done: on to the next, and the
// quest is done after its last.
QU.tick = function (why) {
  var q = QU.followed();
  if (!q) return;
  var st = QU.st(q), s = q.steps[st.step];
  if (!s) return;
  if (!st.started) st.started = Date.now();
  st.step++; st.kills = 0;
  if (st.step >= q.steps.length) { QU.finish(q); return; }
  QU.say(q.name + ": " + (why ? why + ". " : "") + "Step " + (st.step + 1) + " of " + q.steps.length + ": " + q.steps[st.step].k.toUpperCase() + " " + QU.stepWhat(q.steps[st.step]) + ".", "lime");
  QU.saveState();
  QU.check();
};
QU.finish = function (q) {
  var st = QU.st(q);
  st.step = 0; st.started = 0; st.kills = 0; st.last = Date.now(); st.done++;
  if (QU.follow === q.id) QU.follow = null;
  var ra = QU.readyAt(q);
  QU.say(q.name + " done (" + QU.times(st.done) + ")." + (ra === Infinity ? " It doesn't repeat." : (ra ? " Again in " + QU.span(ra - Date.now()).toLowerCase() + "." : "")), "lime");
  QU.saveState();
};
QU.back = function (q) {
  var st = QU.st(q);
  if (st.step > 0) { st.step--; st.kills = 0; QU.saveState(); return true; }
  return false;
};
QU.restart = function (q) {
  var st = QU.st(q);
  st.step = 0; st.started = 0; st.kills = 0;
  QU.follow = q.id;
  QU.saveState();
};
// Jump to a step (a click on its number): the steps before it count as done.
QU.jump = function (q, i) {
  if (i < 0 || i >= q.steps.length) return;
  var st = QU.st(q);
  st.step = i; st.kills = 0;
  if (!st.started && i > 0) st.started = Date.now();
  QU.follow = q.id;
  QU.saveState();
  QU.check();
};
// A GO step whose room you're already in ticks at once (after any tick, an
// added step or opening the quest, and on every arrival).
QU.check = function () {
  for (var guard = 0; guard < 50; guard++) {
    var q = QU.followed();
    if (!q) return;
    var s = QU.current(q);
    if (!s || s.k !== "go" || !QU.here || QU.here.id !== s.room) return;
    QU.tick("You're at " + (s.name || s.room));
  }
};
// The current step's button: walk, or send its line (which ticks it).
QU.act = function () {
  var q = QU.followed();
  if (!q) return;
  var s = QU.current(q);
  if (!s) return;
  if (s.k === "note" || s.k === "kill") { QU.tick("Ticked by hand"); return; }
  if (get_variable("pauseTriggers") == "on") { QU.say("Loom is paused (LOOM PAUSE OFF to send).", "orange"); return; }
  var cmd = QU.stepCmd(s);
  if (s.k === "go" && QU.here && QU.here.id === s.room) { QU.check(); return; }
  // A command goes through your aliases (and the command separator), as if
  // typed (Ricardo); PATH FIND skips them, so nothing can turn a walk into
  // something else.
  if (s.k === "go") {
    // Atlas walks its own route when you've turned that on (link atlas-questbook).
    var L = client.loom.loom, walk = (L && L.answer) ? L.answer("questbook", "questbook.walk") : undefined;
    if (walk && typeof walk.go == "function") { walk.go(s.room); return; }
  }
  send_command(cmd, s.k === "go" ? 1 : 0);
  if (s.k === "do") QU.tick("Sent");
  else if (s.k === "go") QU.say("walking to " + (s.name || s.room) + " (" + s.room + ").", "cyan");
};

// Game events, for the followed quest's current step.
QU.onArrive = function () { QU.check(); };
QU.norm = function (t) { return String(t || "").toLowerCase().replace(/\s+/g, " ").trim(); };
// A slain mob matches a KILL step when its name holds the step's words.
QU.itemMatch = function (name, what) {
  var n = QU.norm(name), w = QU.norm(what);
  return !!w && n.indexOf(w) >= 0;
};
QU.onSlain = function (what) {
  var q = QU.followed(), s = q && QU.current(q);
  if (!s || s.k !== "kill" || !QU.itemMatch(what, s.what)) return;
  var st = QU.st(q);
  st.kills++;
  if (st.kills >= s.n) { QU.tick("Killed " + s.n); return; }
  if (!st.started) st.started = Date.now();
  QU.say(q.name + ": " + st.kills + " of " + s.n + " " + s.what + ".", "lime");
  QU.saveState();
};

// --- Backup: one quest as a code ------------------------------------------
// A backup tool (Ricardo, 2026-10-27): EXPORT turns one quest into a short
// code, IMPORT adds a quest from one. Who gets a code and what they do with
// it is up to them, so every import ends with a warning to check its steps.
// The code: "QB1", "z" (compressed) or "p" (plain), then base64url of the
// payload and a 4-byte checksum of it. Letters, digits, - and _ only, so
// quotes, accents, | and line breaks inside the quest can't break it; the
// checksum catches a code cut short or mangled on the way.
// The payload is the quest written small (QU.pack): { n name, a area, r
// repeat (absent: daily), w rewards { r, x, g, i }, s steps }, a step as
// "a command" | ["g", room, name, area if not the quest's] | ["k", mob, n]
// | ["n", text]. Progress, record, folds and filters never travel.
QU.codeVersion = 1;
QU.capSteps = 200; QU.capText = 300; QU.capName = 80; QU.capItems = 20;
QU.pack = function (q) {
  var o = { n: q.name };
  if (q.area) o.a = q.area;
  if (q.repeat !== "daily") o.r = q.repeat.charAt(0);
  var r = q.rewards, w = {};
  if (r.renown) w.r = r.renown;
  if (r.xp) w.x = r.xp;
  if (r.gold) w.g = r.gold;
  if (r.items.length) w.i = r.items.slice();
  for (var k in w) if (w.hasOwnProperty(k)) { o.w = w; break; }
  o.s = [];
  for (var i = 0; i < q.steps.length; i++) {
    var s = q.steps[i];
    if (s.k === "do") o.s.push(s.cmd);
    else if (s.k === "go") {
      var g = ["g", Number(s.room)];
      if (s.name || s.area !== q.area) g.push(s.name || "");
      if (s.area !== q.area) g.push(s.area || "");
      o.s.push(g);
    }
    else if (s.k === "kill") o.s.push(s.n > 1 ? ["k", s.what, s.n] : ["k", s.what]);
    else o.s.push(["n", s.text]);
  }
  return o;
};
// The payload back into a quest, through the same checks as a saved one,
// with lengths capped. -> { q } or { err }.
QU.unpack = function (o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return { err: "the code holds no quest." };
  var cut = function (v, n) { return String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().substring(0, n); };
  var name = cut(o.n, QU.capName);
  if (!name) return { err: "the quest in the code has no name." };
  var area = cut(o.a, QU.capName);
  var rep = { d: "daily", m: "monthly", y: "yearly", n: "none" }[String(o.r || "d")] || "daily";
  var w = (o.w && typeof o.w == "object") ? o.w : {}, items = [];
  if (Array.isArray(w.i)) for (var i = 0; i < w.i.length && items.length < QU.capItems; i++) { var it = cut(w.i[i], QU.capName); if (it) items.push(it); }
  var num = function (v) { return Math.max(0, Math.min(1e9, Math.floor(Number(v) || 0))); };
  if (!Array.isArray(o.s)) return { err: "the quest in the code has no steps." };
  if (o.s.length > QU.capSteps) return { err: "the quest in the code has more than " + QU.capSteps + " steps." };
  var steps = [], dropped = 0;
  for (var j = 0; j < o.s.length; j++) {
    var e = o.s[j], s = null;
    if (typeof e == "string") s = { k: "do", cmd: cut(e, QU.capText) };
    else if (Array.isArray(e) && e[0] === "g") s = { k: "go", room: String(Math.floor(Number(e[1]) || 0) || ""), name: cut(e[2], QU.capName), area: e.length > 3 ? cut(e[3], QU.capName) : area };
    else if (Array.isArray(e) && e[0] === "k") s = { k: "kill", what: cut(e[1], QU.capText), n: e[2] };
    else if (Array.isArray(e) && e[0] === "n") s = { k: "note", text: cut(e[1], QU.capText) };
    s = QU.cleanStep(s);
    if (s) steps.push(s); else dropped++;
  }
  return { dropped: dropped, q: { name: name, area: area, repeat: rep,
    rewards: { renown: num(w.r), xp: num(w.x), gold: num(w.g), items: items }, steps: steps } };
};
QU.b64 = function (bytes) {
  var bin = "";
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
QU.unb64 = function (t) {
  var b = t.replace(/-/g, "+").replace(/_/g, "/");
  while (b.length % 4) b += "=";
  var bin = atob(b), out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
// FNV-1a, 32 bits, as 4 bytes.
QU.sum = function (bytes) {
  var h = 0x811c9dc5;
  for (var i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return [h >>> 24, (h >>> 16) & 255, (h >>> 8) & 255, h & 255];
};
// The browser's own deflate (CompressionStream), when it has one.
QU.canZip = function () {
  try { new CompressionStream("deflate-raw"); new DecompressionStream("deflate-raw"); return typeof Response == "function" && typeof Blob == "function"; }
  catch (e) { return false; }
};
QU.zip = function (bytes, undo) {
  var st = undo ? new DecompressionStream("deflate-raw") : new CompressionStream("deflate-raw");
  return new Response(new Blob([bytes]).stream().pipeThrough(st)).arrayBuffer().then(function (b) { return new Uint8Array(b); });
};
// A quest -> Promise of its code (the shorter of compressed and plain).
QU.encode = function (q) {
  var plain = new TextEncoder().encode(JSON.stringify(QU.pack(q)));
  var finish = function (mode, body) {
    var all = new Uint8Array(body.length + 4);
    all.set(body); all.set(QU.sum(body), body.length);
    return "QB" + QU.codeVersion + mode + QU.b64(all);
  };
  if (!QU.canZip()) return Promise.resolve(finish("p", plain));
  return QU.zip(plain).then(function (z) { return z.length < plain.length ? finish("z", z) : finish("p", plain); },
    function () { return finish("p", plain); });
};
// A code -> Promise of { q, dropped } or { err }. Spaces and line breaks
// inside it (a wrapped paste) are ignored.
QU.decode = function (text) {
  var t = String(text || "").replace(/\s+/g, "");
  var m = /^QB(\d+)([zp])([A-Za-z0-9_-]+)$/.exec(t);
  if (!m) return Promise.resolve({ err: /^QB\d/.test(t) ? "that code has characters a quest code never has: copy it again." : "that isn't a quest code (they start with QB1)." });
  if (Number(m[1]) > QU.codeVersion) return Promise.resolve({ err: "that code was made by a newer Questbook: update questbook first." });
  var all;
  try { all = QU.unb64(m[3]); } catch (e) { all = null; }
  if (!all || all.length < 5) return Promise.resolve({ err: "that code is cut short: copy all of it." });
  var body = all.subarray(0, all.length - 4), sum = QU.sum(body);
  for (var i = 0; i < 4; i++) if (all[all.length - 4 + i] !== sum[i]) return Promise.resolve({ err: "that code is incomplete or changed on the way: copy all of it again (or use IMPORT in the Quests tab, if your command separator is - or _)." });
  var read = function (bytes) {
    var o;
    try { o = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { return { err: "the code's quest can't be read." }; }
    return QU.unpack(o);
  };
  if (m[2] === "p") return Promise.resolve(read(body));
  if (!QU.canZip()) return Promise.resolve({ err: "this browser can't unpack compressed codes." });
  return QU.zip(body, true).then(read, function () { return { err: "the code's quest can't be unpacked." }; });
};
// EXPORT: the code as a line you select with one click, and on the clipboard
// when the browser allows it.
QU.exportQuest = function (q) {
  return QU.encode(q).then(function (code) {
    QU.lastCode = code;
    QU.say("backup of " + q.name + " (" + q.steps.length + (q.steps.length === 1 ? " step" : " steps") + ", " + code.length + " characters). QUESTBOOK IMPORT <code> adds it back, here or on another character:", "cyan");
    var hasHtml = (typeof nexusclient != "undefined" && nexusclient && typeof nexusclient.add_html_line == "function");
    if (hasHtml) nexusclient.add_html_line('<span title="click once to select all of it" style="font-family:\'Courier New\',monospace;color:#e0b46c;word-break:break-all;user-select:all;-webkit-user-select:all;cursor:text;">' + code + '</span>');
    else display_notice(code, "#e0b46c");
    var copied = function () { QU.say("copied to your clipboard.", "lime"); };
    var noCopy = function () { QU.say("not copied (the browser didn't allow it): click the code once to select it, then copy it.", "cyan"); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(copied, noCopy);
      else noCopy();
    } catch (e) { noCopy(); }
    return code;
  }, function () { QU.say("couldn't make a code for " + q.name + ".", "orange"); });
};
// IMPORT: added at once as a new quest (Ricardo), opened in the tab without
// following it, with a warning to check its steps before sending them.
QU.importCode = function (text) {
  return QU.decode(text).then(function (r) {
    if (r.err) { QU.say("not imported: " + r.err, "orange"); return null; }
    var q = r.q, base = q.name, n = 2;
    while (QU.byName(q.name)) q.name = base + " " + (n++);
    q.id = QU.nextId(); q.at = Date.now();
    if (!q.area && QU.here && QU.here.area) q.area = QU.here.area;
    QU.list.push(q);
    QU.save();
    QU.openQuest(q, true);
    var cmds = 0;
    for (var i = 0; i < q.steps.length; i++) if (q.steps[i].k === "do") cmds++;
    QU.say("imported " + q.name + " (" + q.id + (q.area ? ", " + q.area : "") + ", " + q.steps.length + (q.steps.length === 1 ? " step" : " steps") +
      (base !== q.name ? "; " + base + " was taken" : "") + (r.dropped ? "; " + r.dropped + " unreadable step" + (r.dropped === 1 ? "" : "s") + " left out" : "") + "). It's open in the Quests tab, not followed.", "lime");
    QU.say("Be mindful: a quest from a code may not be what it says. Read every step before you click it" + (cmds ? ": its " + cmds + " command step" + (cmds === 1 ? " is" : "s are") + " sent exactly as written, through your aliases" : "") + ". EDIT STEPS fixes or drops any you don't want.", "orange");
    return q;
  }, function () { QU.say("not imported: the code couldn't be read.", "orange"); return null; });
};

// --- Tab helpers ----------------------------------------------------------
QU.setFilter = function (f) {
  QU.filter = (f === "ready" || f === "waiting") ? f : "all";
  if (QU.filter === "all") delete_variable("questbook_filter"); else set_variable("questbook_filter", QU.filter);
  run_function("questbook_render", [], "questbook");
};
QU.fold = function (area) {
  QU.folded[area] = !QU.folded[area];
  QU.saveFolded();
  run_function("questbook_render", [], "questbook");
};
// EDIT STEPS: × strikes a step through (click again brings it back); DONE
// EDITING drops the struck steps.
QU.editDone = function () {
  var q = QU.open ? QU.byId(QU.open) : null;
  if (q) {
    var idx = [];
    for (var k in QU.struck) if (QU.struck.hasOwnProperty(k) && QU.struck[k]) idx.push(Number(k));
    idx.sort(function (a, b) { return b - a; });
    for (var i = 0; i < idx.length; i++) if (idx[i] < q.steps.length) QU.removeStep(q, idx[i]);
  }
  QU.edit = false; QU.struck = {};
  run_function("questbook_render", [], "questbook");
};

// The read-only look other packages see through loom: never its variables.
//   look.quest(id) -> { name, area, status, step, steps } or undefined;
//   look.following() -> the followed quest's { id, name, step, steps, kind }.
//   look.marks() -> where quests lead, for a map (#451): { follow: { id, name,
//     goes: [{ n, room, now }] } | null, starts: [{ id, name, room }] }:
//     the followed quest's GO steps (n counts from 1, now = the step you're
//     on), and the first GO step of each quest you can start now.
QU.look = {
  quest: function (id) {
    var q = QU.byId(id);
    if (!q) return undefined;
    var s = QU.state[q.id];
    return { name: q.name, area: q.area, status: QU.status(q), step: s ? s.step : 0, steps: q.steps.length };
  },
  following: function () {
    var q = QU.followed();
    if (!q) return undefined;
    var c = QU.current(q);
    return { id: q.id, name: q.name, step: QU.st(q).step, steps: q.steps.length, kind: c ? c.k : "" };
  },
  marks: function () {
    var out = { follow: null, starts: [] }, f = QU.followed();
    if (f) {
      var cur = QU.st(f).step, goes = [];
      for (var i = 0; i < f.steps.length; i++) if (f.steps[i].k === "go" && f.steps[i].room) goes.push({ n: i + 1, room: String(f.steps[i].room), now: i === cur });
      out.follow = { id: f.id, name: f.name, goes: goes };
    }
    for (var j = 0; j < QU.list.length; j++) {
      var q = QU.list[j];
      if (f && q.id === f.id) continue;
      if (QU.status(q) !== "ready") continue;
      for (var k = 0; k < q.steps.length; k++) if (q.steps[k].k === "go" && q.steps[k].room) { out.starts.push({ id: q.id, name: q.name, room: String(q.steps[k].room) }); break; }
    }
    return out;
  }
};

// The tab's clicks. Its page shares window with the scripts but can't reach
// client.loom in every Nexus, so these closures carry them.
try {
  window.loomQuestbook = {
    open: function (id) { var Q = client.loom.questbook; Q.openQuest(id ? Q.byId(id) : null); },
    filter: function (f) { client.loom.questbook.setFilter(f); },
    fold: function (i) { var Q = client.loom.questbook, g = Q.areasDrawn || []; if (g[i] !== undefined) Q.fold(g[i]); },
    act: function () { client.loom.questbook.act(); },
    next: function () { client.loom.questbook.tick("Ticked by hand"); },
    jump: function (i) { var Q = client.loom.questbook, q = Q.open ? Q.byId(Q.open) : null; if (q && !Q.edit) Q.jump(q, i); },
    restart: function () { var Q = client.loom.questbook, q = Q.open ? Q.byId(Q.open) : null; if (q) { Q.restart(q); Q.say(q.name + ": started over.", "lime"); Q.check(); } },
    // ✓ in the list, MARK DONE under a quest: done now, steps or not.
    done: function (id) { var Q = client.loom.questbook, q = Q.byId(id); if (q) Q.finish(q); },
    follow: function () { var Q = client.loom.questbook, q = Q.open ? Q.byId(Q.open) : null; if (q) { Q.follow = q.id; Q.check(); run_function("questbook_render", [], "questbook"); } },
    edit: function () { var Q = client.loom.questbook; if (Q.edit) Q.editDone(); else { Q.edit = true; Q.struck = {}; run_function("questbook_render", [], "questbook"); } },
    // ✎: "questbook step edit <n> <the step as typed>" into the input line,
    // to fix and send (Nexus's input is a React field, so the value goes in
    // through the native setter and an input event, as comms does).
    pen: function (i) {
      var Q = client.loom.questbook, q = Q.open ? Q.byId(Q.open) : null;
      if (!q || !q.steps[i]) return;
      window.loomQuestbook.put("questbook step edit " + (i + 1) + " " + Q.stepSpec(q.steps[i]));
    },
    // + NEW: "questbook new " into the input line, for the quest's name.
    newAsk: function () { window.loomQuestbook.put("questbook new "); },
    put: function (v) {
      var inp = window.loomQuestbook.input();
      if (!inp) { client.loom.questbook.say("couldn't find the input line. Type: " + v, "orange"); return; }
      try {
        var desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value");
        if (desc && desc.set) desc.set.call(inp, v); else inp.value = v;
      } catch (e) { inp.value = v; }
      try { inp.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
      try { inp.focus(); inp.setSelectionRange(v.length, v.length); } catch (e) {}
    },
    input: function () {
      var ids = ["userinput", "user_input", "input", "command_input"];
      for (var i = 0; i < ids.length; i++) {
        var e = document.getElementById(ids[i]);
        if (e && (e.tagName === "TEXTAREA" || e.tagName === "INPUT")) return e;
      }
      var li = window.loomCommsLastInput || window.loomQuestbookLastInput;
      if (li && li.isConnected && li.offsetParent !== null) return li;
      var sels = ["textarea", "input[type=text], input:not([type])"];
      for (var s = 0; s < sels.length; s++) {
        var all = document.querySelectorAll(sels[s]);
        for (var j = 0; j < all.length; j++) { if (all[j].offsetParent !== null) return all[j]; }
      }
      return null;
    },
    // EXPORT (one quest's view) and IMPORT (the list): the paste goes through
    // the browser's own box, never the input line, so the command separator
    // can't cut it.
    exportOpen: function () { var Q = client.loom.questbook, q = Q.open ? Q.byId(Q.open) : null; if (q) Q.exportQuest(q); },
    importAsk: function () {
      var Q = client.loom.questbook, t = null, ok = typeof window.prompt == "function";
      if (ok) { try { t = window.prompt("Paste a quest code (it starts with QB1). Check its steps before you use them."); } catch (e) { ok = false; } }
      if (!ok) { Q.say("no box for pasting here: use QUESTBOOK IMPORT <code>.", "cyan"); return; }
      if (t !== null && String(t).trim()) Q.importCode(t);
    },
    strike: function (i) { var Q = client.loom.questbook; Q.struck[i] = !Q.struck[i]; run_function("questbook_render", [], "questbook"); }
  };
  if (!window.loomQuestbookFocus) {
    window.loomQuestbookFocus = true;
    document.addEventListener("focusin", function (ev) {
      var tg = ev.target;
      if (tg && (tg.tagName === "TEXTAREA" || (tg.tagName === "INPUT" && (!tg.type || tg.type === "text")))) window.loomQuestbookLastInput = tg;
    }, true);
  }
} catch (e) {}
// "AGAIN IN 5 H" counts down, and a quest turns ready at its reset with no
// game event to say so: the tab redraws once a minute (it sends nothing).
// Replaced on each setup, stopped at uninstall.
if (QU.clock) clearInterval(QU.clock);
QU.clock = setInterval(function () { run_function("questbook_render", [], "questbook"); }, 60000);
if (client.loom.notify) client.loom.notify("questbook");
