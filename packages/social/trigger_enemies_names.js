if (!client.loom || !client.loom.social || !client.loom.social.lists) run_function("social_setup", [], "social");
var S = client.loom.social;
// A load left open (no "Total:" line came) is dropped after 10 s, so a later
// line of names can't join it.
if (S.loadEnemies && Date.now() - (S.loadEnemies.at || 0) > 10000) S.loadEnemies = null;
if (S.loadEnemies) {
  var soParts = args[1].split(",");
  for (var soI = 0; soI < soParts.length; soI++) {
    var soNm = soParts[soI].trim().toLowerCase();
    if (soNm.length && soNm !== "none") S.loadEnemies.names[soNm] = true;
  }
}
