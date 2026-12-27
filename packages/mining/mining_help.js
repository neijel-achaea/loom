// mining_help -- the HELP screen. Printed in a monospace block through
// nexusclient.add_html_line when this Nexus has it, so the columns line up;
// otherwise as plain notices.
var hlTitle = "[mining] keeps the time of your prospects and drafts the clan log lines. Commands:";
// [command, what it does]; a one-element row is a note or section line.
var hlRows = [
  ["MINING", "status: the prospect under way, the next one, and the stronghold here"],
  ["MINING REPORT <found> <built> [note]", "the report line for your last prospect; built: the mines already there; the note defaults to the lodes left"],
  ["MINING LODES", "the free lodes of your last prospect, with size and verdict"],
  ["MINING ACCEPT [<commodity> <size>|OFF]", "the smallest lode worth taking per commodity (default ironore and coal medium; carbon, silver, gold small)"],
  ["MINING CLAIM <id> CITY|PERSONAL|SKIP|NONE", "who a free lode goes to, for the report line; SKIP leaves it out of the report"],
  ["MINING AUTOCLT [ON|OFF]", "tell report lines with free lodes on the clan's channel (default OFF)"],
  ["MINING AUTOREPORT [ON|OFF]", "write log lines to the clan log yourself, or let Mining (default OFF)"],
  ["MINING WHERE [CACHED]", "reads the clan log (yesterday and today) and ranks the strongholds, longest left alone first; CACHED uses what was read"],
  ["MINING MINES", "your mines (from MINE LIST and MINE SHOW): lode, upkeep, squads; the last collapse"],
  ["MINING MINES REMOVE <id>", "take a mine off the list (one that collapsed while Mining didn't see it)"],
  ["MINING READY", "what building needs: 1,100 stone and 460 iron in the rift (RIFT COMMODITIES), 100,000 in the bank"],
  ["MINING STRONGHOLDS", "every stronghold, its room, and your last prospect there"],
  ["MINING RESET", "forget the prospect under way, the cooldown and a clan log read in progress (history kept)"],
  ["MINING DEBUG", "internal state"],
  ["PROSPECT HIRE at a stronghold starts the clock: the report comes 15 minutes later (5 for a specific crew), and you can hire again after an hour (20 minutes). The crew's return is announced: Mining drafts the report line from it (and writes it when no lode is free), and says when you can hire again. COOLDOWNS sets the cooldown if you hired without Mining. A stronghold's lodes come back about 12 hours after a prospect."]
];
var hlW = 0;
for (var hlI = 0; hlI < hlRows.length; hlI++) {
  if (hlRows[hlI].length > 1 && hlRows[hlI][0].length > hlW) hlW = hlRows[hlI][0].length;
}
var hlPad = "                                                            ";
var hlHtml = (typeof nexusclient != "undefined" && nexusclient && typeof nexusclient.add_html_line == "function");
var hlOut = [];
if (!hlHtml) display_notice(hlTitle, "cyan");
for (var hlJ = 0; hlJ < hlRows.length; hlJ++) {
  var hlR = hlRows[hlJ];
  var hlCmd = hlR.length > 1 ? hlR[0] : "";
  var hlText = hlR.length > 1 ? hlR[1] : hlR[0];
  if (hlR.length > 1) hlCmd = (hlCmd + hlPad).substring(0, hlW + 3);
  if (hlHtml) {
    hlCmd = hlCmd.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    hlText = hlText.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    hlOut.push("  " + (hlR.length > 1 ? '<span style="color:#00ffff">' + hlCmd + '</span>' + '<span style="color:#9fc9c9">' + hlText + '</span>' : '<span style="color:#9fc9c9">' + hlText + '</span>'));
  } else {
    display_notice("  " + hlCmd + hlText, "cyan");
  }
}
if (hlHtml) {
  display_notice(hlTitle, "cyan");
  nexusclient.add_html_line('<span style="font-family:\'Courier New\',monospace;white-space:pre">' + hlOut.join("\n") + '</span>');
}
