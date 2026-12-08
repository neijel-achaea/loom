// MINING: the prospect under way, the next one, and where you are.
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
var MI = client.loom.mining;
var miNow = Date.now();
var miC = MI.current;
if (miC) {
  var miT = MI.times[miC.type] || MI.times.general;
  var miLeft = miC.at + miT.report - miNow;
  var miOld = MI.next && miNow >= MI.next && miLeft <= 0;
  MI.say((miOld ? "last prospect: " : "") + (miC.type == "general" ? "general" : miC.what) + " prospect at " + miC.place + ", hired " + MI.dur(miNow - miC.at) + " ago: " + (miC.returned ? "crew back, " + miC.found + " found, " + miC.taken + " with mines" + (miC.reported ? ", logged." : ": MINING REPORT to log it.") : miLeft > 0 ? "report in " + MI.dur(miLeft) + "." : "report in (PROSPECT REPORTS)" + (miC.reported ? ", logged." : ", not logged yet: MINING REPORT <found> <taken>.")));
} else {
  MI.say("no prospect under way.");
}
if (MI.next > miNow) MI.say("next prospect in " + MI.dur(MI.next - miNow) + " (at " + MI.clock(MI.next) + ").");
else MI.say("you can prospect now" + (MI.next ? "." : " (as far as Mining knows: COOLDOWNS tells it)."));
var miS = MI.at(MI.room);
if (miS) MI.say("here: " + miS.name + (miS.note ? " (" + miS.note + ")" : "") + ".");
else if (MI.stronghold) MI.say("here: a stronghold, room " + (MI.room || "?") + " (not in the table).");
MI.say("AUTOREPORT is " + (MI.autoReport ? "ON: log lines are written for you." : "OFF: log lines are shown to copy."));
