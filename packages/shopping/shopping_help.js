// shopping_help -- the HELP screen. Printed in a monospace block through
// nexusclient.add_html_line when this Nexus has it, so the columns line up;
// otherwise as plain notices.
var hlTitle = "[shopping] a list of what you mean to buy, priced from the city's directory and grouped by shop in the Shopping tab. Commands:";
// [command, what it does]; a one-element row is a note or section line.
var hlRows = [
  ["SHOPPING", "the list by shop, numbered, with subtotals and the likely total"],
  ["SHOPPING ADD [n] <item>", "look it up with DIRECTORY (in a city) and list n of it under its cheapest shop; again adds to the quantity"],
  ["SHOPPING PICK <number>", "when the directory found different items for a word, the one you mean (or click it in the tab)"],
  ["SHOPPING REMOVE <number|item> [n]", "take an item off the list, or only n of it (also the × on its row in the tab)"],
  ["SHOPPING WALK <shop|number>", "walk to a shop on the list (WALKTO <shop>), as WALK on its line in the tab"],
  ["SHOPPING BUY <number|item>", "in its shop: buy the wanted amount (BUY <n> <word you added it by>), as BUY on its line"],
  ["SHOPPING HERE [shop|number]", "which shop you're in; with a shop: this room is it (when its room name differs)"],
  ["SHOPPING SKIP [shop|number]", "leave a shop out: its items move to their next cheapest shops (× on its line); bare: the skipped ones"],
  ["SHOPPING UNSKIP <shop>|ALL", "use a skipped shop again (or click it under the list)"],
  ["SHOPPING MIN", "read your rift (IR, hidden): every minimum, and what's under its minimum"],
  ["SHOPPING MIN <item> [n|OFF]", "an item's minimum in the rift (its name as IR shows it), for buying; with n set it, OFF clear it. None by default"],
  ["SHOPPING WATCH [<category> ON|OFF]", "a rift category (Herbs, Ingredients…) also takes harvesting's or gathering's minimums for items you set none for; all off by default; bare: the categories"],
  ["SHOPPING RESTOCK", "read your rift and put everything under its minimum on the list (minimum less stock), each looked up in turn; a word you PICKed for before is picked again (also RESTOCK in the tab)"],
  ["SHOPPING WORD [<item> = <word>]", "the game's word for a rift item when it differs (inks: red ink = redink, built in); <item> = alone clears yours; bare: your words"],
  ["WARES (the game's)", "in a city's commodity shop: Shopping notes what it sells and at what price; RESTOCK then lists rift commodities under the cheapest shop that sells them, WALK goes there (PATH FIND), BUY buys"],
  ["SHOPPING MARKET [city|ALL]", "the Delos market's shop BUY/SELL columns from one city's shop only, or the best of all (also the shops chip in the tab); bare: which"],
  ["SHOPPING IMPORT [city]", "a paste box for a WARES table copied from elsewhere (a city you can't enter, like Mhaldor): its prices join the price table, never RESTOCK (also IMPORT in the tab)"],
  ["SHOPPING FORGET <city|column>", "drop a commodity shop's WARES reading: its city leaves the price table until you read WARES there again (also × on its city in the tab)"],
  ["SHOPPING SCAN [STOP]", "read the commodities market's cheapest offers for every commodity known (CM LIST each, hidden, one at a time; works anywhere); also SCAN in the tab"],
  ["CM LIST <comm> (the game's)", "typed anywhere: Shopping notes the market's offers for it; RESTOCK then compares the market with the shops, BUY in the market sends CM BUY <n> <comm> FOR <ceiling> and agrees to its own purchase"],
  ["SHOPPING GOAL", "with coffers: the list's gold as a coffers goal (GOAL by the total; only what isn't a goal yet)"],
  ["SHOPPING CLEAR CONFIRM", "wipe the whole list"],
  ["SHOPPING RESET", "reload the saved list, redraw the tab"],
  ["SHOPPING DEBUG", "internal state"],
  ["Prices are the directory's: a shopkeeper's policy can change them. WALK and BUY send one command per click; nothing runs on its own."],
  ["With ledger installed, a Restock reminder appears when an item of yours falls under 90% of its minimum, and goes once all are back at it (link shopping-ledger)."],
  ["The tab is a custom tab named Shopping."]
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
