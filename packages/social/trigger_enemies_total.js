if (!client.loom || !client.loom.social || !client.loom.social.lists) run_function("social_setup", [], "social");
var S = client.loom.social;
if (S.loadEnemies && Date.now() - (S.loadEnemies.at || 0) > 10000) S.loadEnemies = null;
if (S.loadEnemies) {
  var soLd = S.loadEnemies;
  S.loadEnemies = null;
  var soCh = S.enemyLoad(soLd.src, soLd.names);
  var soHave = Object.keys(soLd.names).length;
  var soWant = parseInt(args[1], 10);
  // Who joined or left the enemies group with this list, capitalised.
  var soDiff = "";
  var soParts = [["new", soCh.added], ["off the enemies list", soCh.gone]];
  for (var soP = 0; soP < soParts.length; soP++) {
    var soNs = [];
    for (var soQ = 0; soQ < soParts[soP][1].length; soQ++) soNs.push(soParts[soP][1][soQ].charAt(0).toUpperCase() + soParts[soP][1][soQ].slice(1));
    if (soNs.length) soDiff += "; " + soParts[soP][0] + ": " + soNs.join(", ");
  }
  display_notice("[social] " + soLd.src + " enemies loaded: " + soHave + " / " + soWant + (soHave !== soWant ? " (count mismatch)" : "") + soDiff + ".", soHave === soWant ? "cyan" : "orange");
}
