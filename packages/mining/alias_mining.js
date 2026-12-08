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
  var miM = /^report\s+(\d+)\s+(\d+)\s*(.*)$/i.exec(miRaw);
  if (!miM) {
    MI.say("MINING REPORT <found> <built> [type left and claim, e.g. 1 coal available, claimed as city mine].", "orange");
  } else if (parseInt(miM[2], 10) > parseInt(miM[1], 10)) {
    MI.say("more built (" + miM[2] + ") than found (" + miM[1] + ")?", "orange");
  } else {
    var miF = parseInt(miM[1], 10), miT = parseInt(miM[2], 10);
    var miL = MI.log.length ? MI.log[MI.log.length - 1] : null;
    if (miL) { miL.found = miF; miL.taken = miT; if (miM[3]) miL.note = miM[3]; }
    if (MI.current) MI.current.reported = true;
    MI.save();
    MI.post(MI.reportLine(miF, miT, miM[3], MI.placeName(miL ? miL.place : (MI.current ? MI.current.place : ""))));
  }
} else if (miA[0] === "where") {
  // Read yesterday's and today's clan log, then rank; WHERE CACHED skips the read.
  if (miA[1] === "cached") run_function("mining_where", [], "mining");
  else MI.read(function () { run_function("mining_where", [], "mining"); });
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
