// "Enemies of <...>:" -- start loading the names that follow, up to
// "Total: n", as your city's list (CITY ENEMIES) or your house's (HOUSE
// ENEMIES), told apart by the city and house named in GMCP. Order and other
// cities' or houses' lists are left alone.
if (!client.loom || !client.loom.social || !client.loom.social.lists) run_function("social_setup", [], "social");
var S = client.loom.social;
// Cities whose list header doesn't carry the city's name.
var soHeaders = { cyrene: "thalassan empire" };
var soHead = args[1].toLowerCase();
var soMine = S.city && (soHead.indexOf(S.city) >= 0 || (soHeaders[S.city] && soHead.indexOf(soHeaders[S.city]) >= 0));
var soHouse = !soMine && S.house && soHead.indexOf(S.house) >= 0;
var soSrc = soMine ? "city" : (soHouse ? "house" : "");
S.loadEnemies = null;
if (soSrc && (soSrc === "city" ? S.syncEnemies : S.syncHouse) === false) {
  if (S.debug) display_notice("[social] " + soSrc + " enemies list not loaded: SOCIAL SYNC " + soSrc.toUpperCase() + " is off.", "cyan");
} else if (soSrc) {
  S.loadEnemies = { src: soSrc, names: {}, at: Date.now() };
} else if (S.debug) {
  display_notice("[social] enemies list not loaded: '" + args[1] + "' isn't your city (" + (S.city || "none known yet") + ") or house (" + (S.house || "none known yet") + ").", "cyan");
}
