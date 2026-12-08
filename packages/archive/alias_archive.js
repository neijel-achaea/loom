// ARCHIVE [subcommand ...]: the one command for this package.
if (!client.loom || !client.loom.archive || !client.loom.archive.line) run_function("archive_setup", [], "archive");
var A = client.loom.archive;
var arRaw = String(args[1] || "").trim();
var arW = arRaw.split(/\s+/).filter(function (w) { return w; });
var arCmd = (arW[0] || "").toUpperCase();
var arRest = arW.slice(1).map(function (w) { return w.toUpperCase(); });

if (arCmd === "" || arCmd === "STATUS") {
  A.status();
} else if (arCmd === "HELP") {
  run_function("archive_help", [], "archive");
} else if (arCmd === "ORGS") {
  A.say(A.orgs.length ? "reading " + A.orgs.map(A.orgName).join(", ") + "." : "no organisations yet: ARCHIVE ADD <org>.");
} else if (arCmd === "ADD") {
  var arAdd = [], arBad = [];
  for (var arI = 0; arI < arRest.length; arI++) {
    var arO = arRest[arI].replace(/,$/, "");
    if (!/^[A-Z0-9]+$/.test(arO)) arBad.push(arO);
    else if (A.orgs.indexOf(arO) < 0) { A.orgs.push(arO); arAdd.push(arO); }
  }
  if (!arRest.length) A.say("ARCHIVE ADD <org> [org...]: the word READLOG takes, e.g. ARCHIVE ADD CYRENE MERCHANTS.", "orange");
  else {
    if (arAdd.length) { A.saveOrgs(); A.say("added " + arAdd.map(A.orgName).join(", ") + ". Its last 10 days are read at the next ARCHIVE FETCH or login.", "lime"); }
    else if (!arBad.length) A.say("already reading " + arRest.map(A.orgName).join(", ") + ".");
    if (arBad.length) A.say("not an organisation's word: " + arBad.join(", ") + " (one word each, as READLOG takes it).", "orange");
  }
} else if (arCmd === "REMOVE") {
  var arR = (arRest[0] || "").replace(/,$/, "");
  var arAt = A.orgs.indexOf(arR);
  if (!arR) A.say("ARCHIVE REMOVE <org>.", "orange");
  else if (arAt < 0) A.say("not reading " + arR + ". ARCHIVE ORGS lists them.", "orange");
  else { A.orgs.splice(arAt, 1); A.saveOrgs(); A.say("stopped reading " + A.orgName(arR) + "; what's kept of it stays.", "lime"); }
} else if (arCmd === "NAME") {
  var arN = (arRest[0] || "").replace(/,$/, "");
  var arLabel = arW.slice(2).join(" ").trim();
  if (!arN) {
    var arL = [];
    for (var arLi = 0; arLi < A.orgs.length; arLi++) arL.push(A.orgs[arLi] + (A.labels[A.orgs[arLi]] ? " = " + A.labels[A.orgs[arLi]] : ""));
    A.say(arL.length ? "names: " + arL.join(", ") + ". ARCHIVE NAME <org> <name>|CLEAR." : "no organisations yet: ARCHIVE ADD <org>.");
  } else if (!arLabel) A.say("ARCHIVE NAME " + arN + " <name> (up to 24 characters), or ARCHIVE NAME " + arN + " CLEAR." + (A.labels[arN] ? " Now: " + A.labels[arN] + "." : ""), "orange");
  else if (arLabel.toUpperCase() === "CLEAR") { delete A.labels[arN]; A.saveLabels(); A.say(arN + " is shown as " + A.orgName(arN) + " again.", "lime"); }
  else if (arLabel.length > 24) A.say("names are up to 24 characters.", "orange");
  else {
    A.labels[arN] = arLabel;
    A.saveLabels();
    A.say(arN + " is shown as " + arLabel + (A.orgs.indexOf(arN) < 0 ? " (not in your list: ARCHIVE ADD " + arN + " to read it)" : "") + ".", "lime");
  }
} else if (arCmd === "FETCH") {
  if (A.paused()) A.say("triggers are paused: the logs will be read once they're back on.", "orange");
  A.start("manual");
} else if (arCmd === "AUTO") {
  if (arRest[0] === "ON" || arRest[0] === "OFF") {
    A.auto = arRest[0] === "ON";
    set_variable("archive_auto", A.auto ? "on" : "off");
    A.say("logs " + (A.auto ? "read by themselves a little after you log in." : "read only with ARCHIVE FETCH."), "lime");
  } else if (!arRest.length) A.say("AUTO is " + (A.auto ? "ON" : "OFF") + ". ARCHIVE AUTO ON|OFF.");
  else A.say("ARCHIVE AUTO ON|OFF.", "orange");
} else if (arCmd === "KEEP") {
  var arK = arRest[0] === "ALL" ? 0 : parseInt(arRest[0], 10);
  if (arRest[0] !== "ALL" && !(arK >= 11 && arK <= 36500)) A.say("ARCHIVE KEEP <days> (11 or more) or ARCHIVE KEEP ALL. Now: " + (A.keep ? A.keep + " days." : "ALL."), "orange");
  else {
    A.keep = arK;
    set_variable("archive_keep", JSON.stringify(arK));
    A.say(arK ? "entries older than " + arK + " days are let go after each read." : "everything is kept.", "lime");
    if (arK && A.today) A.prune(A.today);
  }
} else if (arCmd === "EXPORT") {
  // ARCHIVE EXPORT [JSON|CSV] [org], in either order.
  var arFmt = "json", arOrg = null, arErr = "";
  for (var arE = 0; arE < arRest.length; arE++) {
    var arX = arRest[arE].replace(/,$/, "");
    if (arX === "JSON" || arX === "CSV") arFmt = arX.toLowerCase();
    else if (/^[A-Z0-9]+$/.test(arX) && !arOrg) arOrg = arX;
    else arErr = arX;
  }
  if (arErr) A.say("ARCHIVE EXPORT [JSON|CSV] [org].", "orange");
  else A.exportAll(arFmt, arOrg);
} else if (arCmd === "IMPORT") {
  if (!A.pickFile()) A.say("the browser wouldn't open a file picker here.", "orange");
} else if (arCmd === "SEARCH" || arCmd === "FIND") {
  var arQ = arW.slice(1).join(" ").trim();
  A.view.q = arQ;
  A.view.page = 1;
  if (arQ) A.afterLoad = function (t) { A.say(A.plural(t.match, "entry", "entries") + " match \"" + arQ + "\"" + (A.view.org !== "all" ? " in " + A.orgName(A.view.org) : "") + ": in the Archive tab."); };
  else A.say("search cleared.");
  A.reload();
} else if (arCmd === "TIME") {
  // ARCHIVE TIME [LOCAL|GAME] | ARCHIVE TIME OFFSET <hours from GMT>
  if (arRest[0] === "LOCAL" || arRest[0] === "GAME") A.setTime(arRest[0].toLowerCase());
  else if (arRest[0] === "OFFSET" && /^[+-]?\d+(\.5)?$/.test(arRest[1] || "") && Math.abs(parseFloat(arRest[1])) <= 14) A.setTime(null, parseFloat(arRest[1]));
  else if (!arRest.length) A.say("times shown in " + A.zoneName() + ". ARCHIVE TIME LOCAL shows them in your computer's time zone, GAME as the game prints them; ARCHIVE TIME OFFSET <hours> if the game's clock isn't GMT.");
  else A.say("ARCHIVE TIME LOCAL|GAME, or ARCHIVE TIME OFFSET <hours from GMT> (e.g. -5).", "orange");
} else if (arCmd === "PERSIST") {
  A.askPersist(true);
} else if (arCmd === "DEBUG") {
  A.say("debug: orgs=" + JSON.stringify(A.orgs) + " auto=" + A.auto + " keep=" + A.keep + " ran=" + JSON.stringify(A.ran) + " last=" + JSON.stringify(A.last) +
    " view=" + JSON.stringify(A.view) + " strip=" + (A.stripClosed ? "closed" : "open") + " tab=" + (A.tab ? A.tab.total + " entries, " + A.tab.rows.length + " shown" : (A.tabError || "none")) + " names=" + JSON.stringify(A.names) + " labels=" + JSON.stringify(A.labels) + " cap=" + (A.cap ? JSON.stringify({ cmd: A.cap.cmd, head: A.cap.head, ents: A.cap.ents.length }) : "none") +
    " run=" + (A.run ? JSON.stringify({ queue: A.run.queue.length, total: A.run.total, read: A.run.res.length, bad: A.run.bad, fail: A.run.fail, waiting: !!A.run.waiting }) : "none") +
    " loginAt=" + (A.loginAt ? new Date(A.loginAt).toTimeString().slice(0, 8) : "never") + " loginT=" + !!A.loginT + " pendingLogin=" + !!A.pendingLogin + " me=" + (A.me || "?") + " loopSeen=" + !!A.loopSeen + " promptText=" + !!A.promptText + " vitHM=" + JSON.stringify(A.vitHM || null) + " today=" + (A.today || "?") + " persisted=" + (A.persisted || "?") +
    " exported=" + (A.exported ? new Date(A.exported).toISOString() : "never") + " lastRun=" + JSON.stringify(A.lastRun || null), "cyan");
} else if (arCmd === "RESET") {
  A.stop();
  run_function("archive_setup", [], "archive");
  run_function("archive_gmcp", [], "archive");
  A.say("reset: no read in progress, helpers rebuilt. The archive is untouched.", "lime");
} else if (arCmd === "WIPE") {
  if (arRest[0] !== "CONFIRM") A.say("this throws the whole archive away, for good. ARCHIVE WIPE CONFIRM to do it; ARCHIVE EXPORT first to keep a copy.", "orange");
  else A.wipe();
} else {
  A.say("unknown command '" + arW[0] + "'. ARCHIVE HELP for commands.", "orange");
}
