// MINING STRONGHOLDS: the table, with your last prospect at each.
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
var MI = client.loom.mining;
var miLast = {};
for (var miI = 0; miI < MI.log.length; miI++) { var miE = MI.log[miI]; if (miE && miE.place) miLast[miE.place] = miE.at; }
var miRows = [];
for (var miJ = 0; miJ < MI.strongholds.length; miJ++) {
  var miS = MI.strongholds[miJ];
  var miName = (miS.name + "                         ").substring(0, 24);
  var miRoom = ("      " + miS.room).slice(-6);
  var miWhen = miLast[miS.name] ? "you " + MI.dur(Date.now() - miLast[miS.name]) + " ago" : "";
  miRows.push(miName + miRoom + "  " + (miS.region == "Meropis" ? "Meropis " : "        ") + (miWhen + "                ").substring(0, 16) + (miS.note || ""));
}
var miHtml = (typeof nexusclient != "undefined" && nexusclient && typeof nexusclient.add_html_line == "function");
MI.say("strongholds (CLHELP STRONGHOLDS), with your own last prospect at each:");
if (miHtml) {
  var miEsc = miRows.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  nexusclient.add_html_line('<span style="font-family:\'Courier New\',monospace;white-space:pre;color:#9fc9c9">' + miEsc + '</span>');
} else {
  for (var miK = 0; miK < miRows.length; miK++) display_notice("  " + miRows[miK], "cyan");
}
