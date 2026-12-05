// archive_help -- the HELP screen. Printed in a monospace block through
// nexusclient.add_html_line when this Nexus has it, so the columns line up;
// otherwise as plain notices.
var hlTitle = "[archive] your organisations' logs, kept for good. Commands:";
// [command, what it does]; a one-element row is a note or section line.
var hlRows = [
  ["ARCHIVE", "what's kept: per organisation, last day, entries, quiet and missed days"],
  ["ARCHIVE ADD <org> [org...]", "read this organisation's log too (the word READLOG takes: CYRENE)"],
  ["ARCHIVE REMOVE <org>", "stop reading it (what's kept stays)"],
  ["ARCHIVE ORGS", "the organisations read"],
  ["ARCHIVE NAME [org] [name|CLEAR]", "your own short name for one (MARINERSGUILD Mariners); bare: all"],
  ["ARCHIVE SEARCH [text]", "show only entries with this text in the Archive tab (bare: clear)"],
  ["ARCHIVE FETCH", "read the logs now: the days missing since the last read, and today"],
  ["ARCHIVE AUTO [ON|OFF]", "read them by itself a little after you log in (default ON)"],
  ["ARCHIVE KEEP <days>|ALL", "let entries older than that go (default ALL: keep everything)"],
  ["ARCHIVE EXPORT [JSON|CSV] [org]", "download it all, or one organisation's: JSON for IMPORT, CSV for reading"],
  ["ARCHIVE IMPORT", "pick a file: an export (yours or another member's), READLOG text or a Nexus log"],
  ["READLOG <org> [0 <n>]", "the game's command, shown as always; what it shows is kept too"],
  ["ARCHIVE TIME [LOCAL|GAME]", "times in your computer's time zone, or as the game prints them (default)"],
  ["ARCHIVE TIME OFFSET <hours>", "the game clock's hours from GMT, if it isn't on GMT (default 0)"],
  ["ARCHIVE PERSIST", "ask the browser again to keep the archive even when the disk runs low"],
  ["ARCHIVE DEBUG", "internal state"],
  ["ARCHIVE RESET", "stop a read in progress and rebuild the helpers (nothing kept is lost)"],
  ["ARCHIVE WIPE CONFIRM", "throw the whole archive away (organisations and settings stay)"],
  ["The Archive tab: the last 14 days per organisation (click its heading to fold it), filters,"],
  ["and the entries newest first. Make a custom tab named Archive to see it."],
  ["The game keeps 10 days of each log; Archive keeps them in this browser (IndexedDB), where"],
  ["years fit. A day missed for longer than 10 days is gone for good, and shown as missed."],
  ["The archive stays on this computer and browser: ARCHIVE EXPORT now and then keeps a copy."]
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
