// MINING WHERE: every stronghold, the one left alone longest first. Run
// after the clan log is read (alias_mining), or on its own with what was
// read before.
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
var MI = client.loom.mining;
var miNow = Date.now();
var miList = [];
for (var miI = 0; miI < MI.strongholds.length; miI++) {
  var miS = MI.strongholds[miI];
  var miE = MI.seen[miS.name] || {};
  miList.push({ s: miS, start: miE.start || null, report: (miE.report && (!miE.start || miE.report.at >= miE.start.at)) ? miE.report : null });
}
// Never seen first, then oldest; generals can't be done at the Fissure.
miList.sort(function (a, b) {
  if (!!a.s.noGeneral != !!b.s.noGeneral) return a.s.noGeneral ? 1 : -1;
  return (a.start ? a.start.at : 0) - (b.start ? b.start.at : 0);
});
var miPad = function (t, n) { t = String(t); return t.length >= n ? t.slice(0, n) : t + new Array(n - t.length + 1).join(" "); };
var miRows = [], miCols = [];
var miOld = MI.readAt ? 0 : 1;
for (var miJ = 0; miJ < miList.length; miJ++) {
  var miR = miList[miJ];
  var miAgo = miR.start ? miNow - miR.start.at : null;
  var miReady = miR.s.noGeneral ? "ice only" : (miAgo === null ? "ready" : miAgo >= MI.respawnMs ? "ready" : "in " + MI.dur(MI.respawnMs - miAgo));
  var miLast = miR.start ? MI.dur(miAgo) + " ago, " + miR.start.who : "over 2 days";
  var miRep = miR.report ? miR.report.text : "";
  if (miRep.length > 60) miRep = miRep.slice(0, 57) + "...";
  miRows.push(miPad(miR.s.name, 22) + ("      " + miR.s.room).slice(-6) + "  " + miPad(miR.s.region == "Meropis" ? "Meropis" : "", 8) + miPad(miReady, 11) + miPad(miLast, 22) + miRep);
  miCols.push(miR.s.noGeneral ? "#7a8a8a" : miReady == "ready" ? "#93cf8a" : "#9fc9c9");
}
var miBest = null;
for (var miK = 0; miK < miList.length; miK++) if (!miList[miK].s.noGeneral) { miBest = miList[miK]; break; }
if (miBest) MI.say("go to " + miBest.s.name + " (room " + miBest.s.room + "): " + (miBest.start ? "last prospected " + MI.dur(miNow - miBest.start.at) + " ago by " + miBest.start.who + "." : "not prospected in the last two days the log shows.") + (miBest.s.note ? " Note: " + miBest.s.note + "." : ""), "lime");
var miHtml = (typeof nexusclient != "undefined" && nexusclient && typeof nexusclient.add_html_line == "function");
var miHead = miPad("stronghold", 22) + "  room  " + miPad("", 8) + miPad("lodes", 11) + miPad("last prospect", 22) + "last report";
if (miHtml) {
  var miEsc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var miOut = ['<span style="color:#00ffff">' + miEsc(miHead) + '</span>'];
  for (var miL = 0; miL < miRows.length; miL++) miOut.push('<span style="color:' + miCols[miL] + '">' + miEsc(miRows[miL]) + '</span>');
  nexusclient.add_html_line('<span style="font-family:\'Courier New\',monospace;white-space:pre">' + miOut.join("\n") + '</span>');
} else {
  display_notice("  " + miHead, "cyan");
  for (var miM = 0; miM < miRows.length; miM++) display_notice("  " + miRows[miM], "cyan");
}
if (miOld) MI.say("(from what was read before: nothing read from the clan log this session)");
