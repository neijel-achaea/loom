// MINING [subcommand ...]: the one command for this package.
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
var MI = client.loom.mining;
var miRaw = String(args[1] || "").trim();
var miA = miRaw.toLowerCase().split(/\s+/);
if (miA[0] === "" || miA[0] === "status") {
  run_function("mining_status", [], "mining");
} else if (miA[0] === "help") {
  run_function("mining_help", [], "mining");
} else if (miA[0] === "autoreport" && (miA[1] === "on" || miA[1] === "off")) {
  MI.autoReport = miA[1] === "on";
  set_variable("mining_autoreport", miA[1]);
  if (client.loom.notify) client.loom.notify("mining");
  MI.say("AUTOREPORT " + miA[1].toUpperCase() + (MI.autoReport ? ": log lines are written to the clan log for you." : ": log lines are shown to copy."), "lime");
} else if (miA[0] === "autoreport") {
  MI.say("AUTOREPORT is " + (MI.autoReport ? "ON" : "OFF") + ". MINING AUTOREPORT ON|OFF to change it.");
} else if (miA[0] === "report") {
  // REPORT <found> <built> [note]: the report line for the last prospect.
  // built: the mines already there (the crew's count). Without a note, the
  // lodes left are listed from PROSPECT REPORTS/HERE and MINING CLAIM.
  var miM = /^report\s+(\d+)\s+(\d+)\s*(.*)$/i.exec(miRaw);
  if (!miM) {
    MI.say("MINING REPORT <found> <built> [note]. built: the mines already there; the note defaults to the lodes left (1 small coal and 1 carbon available).", "orange");
  } else if (parseInt(miM[2], 10) > parseInt(miM[1], 10)) {
    MI.say("more built (" + miM[2] + ") than found (" + miM[1] + ")?", "orange");
  } else {
    var miF = parseInt(miM[1], 10), miT = parseInt(miM[2], 10);
    var miNote = miM[3] || (miF > miT ? MI.autoNote() : "");
    var miL = MI.log.length ? MI.log[MI.log.length - 1] : null;
    if (miL) { miL.found = miF; miL.taken = miT; if (miNote) miL.note = miNote; }
    if (MI.current) MI.current.reported = true;
    MI.save();
    var miLine = MI.reportLine(miF, miT, miNote, MI.placeName(miL ? miL.place : (MI.current ? MI.current.place : "")));
    MI.post(miLine);
    if (miF > miT) MI.announce(miLine);
  }
} else if (miA[0] === "autoclt" && (miA[1] === "on" || miA[1] === "off")) {
  MI.autoClt = miA[1] === "on";
  set_variable("mining_autoclt", miA[1]);
  if (client.loom.notify) client.loom.notify("mining");
  MI.say("AUTOCLT " + miA[1].toUpperCase() + (MI.autoClt ? ": report lines with free lodes are told on the clan's channel (CLAN " + MI.clan.toUpperCase() + " TELL)." : "."), "lime");
} else if (miA[0] === "autoclt") {
  MI.say("AUTOCLT is " + (MI.autoClt ? "ON" : "OFF") + ". MINING AUTOCLT ON|OFF to change it.");
} else if (miA[0] === "accept") {
  // ACCEPT [<commodity> <size>|OFF]: the smallest lode worth taking.
  if (!miA[1]) {
    var miAc = [];
    for (var miK in MI.accept) if (MI.accept.hasOwnProperty(miK)) miAc.push(miK + " " + MI.accept[miK] + "+");
    MI.say("worth taking: " + (miAc.length ? miAc.join(", ") : "nothing yet") + ". MINING ACCEPT <commodity> <" + MI.sizes.join("|") + "|OFF> to change it.");
  } else if (miA[2] === "off") {
    var miWas = !!MI.accept[MI.comm(miA[1])];
    delete MI.accept[MI.comm(miA[1])];
    set_variable("mining_accept", MI.accept);
    MI.say(MI.comm(miA[1]) + (miWas ? " taken off your list." : " wasn't on your list."), miWas ? "lime" : "cyan");
  } else if (miA[2] && MI.sizes.indexOf(miA[2]) >= 0) {
    MI.accept[MI.comm(miA[1])] = miA[2];
    set_variable("mining_accept", MI.accept);
    MI.say(MI.comm(miA[1]) + ": " + miA[2] + " and up is worth taking.", "lime");
  } else {
    MI.say("MINING ACCEPT <commodity> <" + MI.sizes.join("|") + "|OFF>.", "orange");
  }
} else if (miA[0] === "claim") {
  // CLAIM <id> CITY|PERSONAL|SKIP|NONE: who a free lode goes to, for the
  // report; a skipped one is left out of it.
  var miLs = MI.lodes(), miLo = null;
  for (var miJ = 0; miJ < miLs.length; miJ++) if (String(miLs[miJ].id) === miA[1] || miLs[miJ].room === miA[1]) miLo = miLs[miJ];
  if (!miLo || ["city", "personal", "skip", "none"].indexOf(miA[2]) < 0) {
    MI.say("MINING CLAIM <id|room> CITY|PERSONAL|SKIP|NONE, with the ID from PROSPECT REPORTS.", "orange");
  } else {
    miLo.claim = miA[2] === "none" ? "" : miA[2];
    MI.save();
    MI.say(miLo.comm + " at " + miLo.room + (miLo.claim == "skip" ? ": skipped, left out of the report." : miLo.claim ? ": claimed as " + miLo.claim + " mine." : ": not claimed."), "lime");
  }
} else if (miA[0] === "lodes") {
  var miLz = MI.lodes();
  if (!miLz.length) MI.say("no lodes known: PROSPECT REPORTS lists them.");
  for (var miZ = 0; miZ < miLz.length; miZ++) {
    var miX = miLz[miZ], miV = MI.verdict(miX.comm, miX.size);
    MI.say(miX.id + ". " + (miX.size ? miX.size + " " : "") + miX.comm + " at " + miX.room + " (" + miX.name + ")" + (miX.pct ? ", " + miX.pct + "% mined" : "") + (miV == "take" ? ": worth taking" : miV == "skip" ? ": too small" : miV == "other" ? ": not on your list" : ": size unknown (PROSPECT HERE)") + (miX.claim == "skip" ? ", skipped" : miX.claim ? ", claimed as " + miX.claim + " mine" : "") + ".", miV == "take" ? "lime" : miV == "skip" ? "orange" : "cyan");
  }
} else if (miA[0] === "where") {
  // Read yesterday's and today's clan log, then rank; WHERE CACHED skips the read.
  if (miA[1] === "cached") run_function("mining_where", [], "mining");
  else MI.read(function () { run_function("mining_where", [], "mining"); });
} else if (miA[0] === "mines" && miA[1] === "remove") {
  // MINES REMOVE <id>: a mine that collapsed unseen, off the list.
  var miGone = MI.removeMine(miA[2]);
  if (miGone) MI.say("#" + (miGone.id || "?") + " " + (miGone.comm || "") + " mine at " + (miGone.name || "room " + miGone.room) + " taken off your list.", "lime");
  else MI.say("MINING MINES REMOVE <id>, with the number MINING MINES shows. A mine not yet numbered goes from the tab's Mines view.", "orange");
} else if (miA[0] === "mines") {
  // MINES: what MINE LIST and MINE SHOW said, and the collapses seen.
  var miKs = Object.keys(MI.mines);
  if (!miKs.length) MI.say("no mines known: MINE LIST notes them, MINE SHOW <id> their upkeep and squads.");
  for (var miQ = 0; miQ < miKs.length; miQ++) {
    var miMn = MI.mines[miKs[miQ]];
    MI.say((miMn.id ? "#" + miMn.id : "new (MINE LIST to number it)") + ": " + (miMn.size ? miMn.size + " " : "") + (miMn.comm || "?") + " mine" + (miMn.lode ? " on a " + miMn.lode + " lode" : "") + " at " + (miMn.name || "room " + miMn.room) + (miMn.place ? ", " + miMn.place : "") +
      (miMn.upkeep ? ", " + MI.fmt(miMn.upkeep) + " gold an hour" : "") + (miMn.squads ? ", " + miMn.squads.length + " squads" : "") + (miMn.storage && miMn.storage != "nothing" ? ", storage: " + miMn.storage : "") + ".");
  }
  if (miKs.length) MI.say("upkeep" + (MI.upkeepText() || ": unknown (MINE SHOW <id>)").replace(/^, upkeep/, "") + ".");
  if (MI.collapses.length) { var miCl = MI.collapses[MI.collapses.length - 1]; MI.say("last collapse: " + miCl.comm + " at " + miCl.where + ", " + MI.age(Date.now() - miCl.at) + " ago (" + MI.collapses.length + " seen)."); }
} else if (miA[0] === "ready") {
  // READY: is everything in place to build a mine?
  var miRows = [
    ["stone in the rift", MI.rift.stone, MI.reserve.stone],
    ["iron in the rift", MI.rift.iron, MI.reserve.iron],
    ["bank", MI.bank, MI.reserve.bank]
  ];
  for (var miRr = 0; miRr < miRows.length; miRr++) {
    var miRw = miRows[miRr];
    if (miRw[1] === undefined) MI.say("? " + miRw[0] + ": unknown (" + (miRr < 2 ? "RIFT COMMODITIES" : "SCORE or a bank visit") + ").");
    else MI.say((miRw[1] >= miRw[2] ? "✓ " : "✗ ") + miRw[0] + ": " + MI.fmt(miRw[1]) + " of " + MI.fmt(miRw[2]) + ".", miRw[1] >= miRw[2] ? "lime" : "orange");
  }
} else if (miA[0] === "strongholds") {
  run_function("mining_strongholds", [], "mining");
} else if (miA[0] === "reset") {
  MI.current = null;
  MI.next = 0;
  MI.cap = null;
  MI.queue = null;
  MI.then = null;
  MI.nextTold = true;
  MI.save();
  run_function("mining_setup", [], "mining");
  MI.say("reset: the prospect under way and the cooldown forgotten (your prospect history is kept). COOLDOWNS sets the cooldown again.", "lime");
} else if (miA[0] === "debug") {
  MI.say("room=" + MI.room + " stronghold=" + MI.stronghold + " at=" + JSON.stringify(MI.at(MI.room)) + " current=" + JSON.stringify(MI.current) + " next=" + MI.next + " (" + (MI.next ? MI.dur(MI.next - Date.now()) : "-") + ") nextTold=" + MI.nextTold + " autoReport=" + MI.autoReport + " log=" + MI.log.length + " seen=" + Object.keys(MI.seen).length + " readAt=" + (MI.readAt || 0) + " cap=" + JSON.stringify(MI.cap) + " queue=" + JSON.stringify(MI.queue || null) + " vitHM=" + JSON.stringify(MI.vitHM || null) + " items=" + JSON.stringify(MI.items));
} else {
  MI.say("unknown command '" + miA[0] + "'. MINING HELP for commands.", "orange");
}
