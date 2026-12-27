// PATROLLING [subcommand ...]: the one command for this package.
if (!client.loom || !client.loom.patrolling || !client.loom.patrolling.expected) run_function("patrolling_setup", [], "patrolling");
var P = client.loom.patrolling;
var paRaw = String(args[1] || "").trim();
var paW = paRaw.toLowerCase().split(/\s+/);
var paSub = paW[0];
var paRest = paRaw.substring(paW[0].length).trim();
var C = "cyan";
if (paSub === "" || paSub === "status") {
  run_function("patrolling_status", [], "patrolling");
} else if (paSub === "help") {
  run_function("patrolling_help", [], "patrolling");
} else if (paSub === "on" || paSub === "off") {
  set_variable("patrolling_on", paSub);
  if (paSub === "off") { P.active = false; P.gag = false; P.plantsHere = null; if (client.loom.notify) client.loom.notify("patrolling"); }
  display_notice("[patrolling] " + paSub.toUpperCase() + ".", "lime");
  if (paSub === "on") run_function("patrolling_check", [], "patrolling");
} else if (paSub === "here") {
  run_function("patrolling_check", [], "patrolling");
} else if (paSub === "learn") {
  P.learn = true;
  run_function("patrolling_check", [], "patrolling");
} else if (paSub === "suggest") {
  run_function("patrolling_suggest", [], "patrolling");
} else if (paSub === "stamp") {
  var paIn = (paRest || P.room.area || "").toLowerCase();
  var paMatch = "";
  for (var paA in P.areas) { if (paA.toLowerCase() == paIn) paMatch = paA; }
  if (paMatch) {
    var paLast = get_variable("patrolling_last") || {};
    paLast[paMatch] = new Date().getTime();
    set_variable("patrolling_last", paLast);
    display_notice("[patrolling] " + paMatch + " stamped as patrolled.", "lime");
  } else {
    display_notice("[patrolling] area '" + (paRest || P.room.area || "?") + "' isn't in the table.", "orange");
  }
} else if (paSub === "fire") {
  var paClan = get_variable("patrolling_clan");
  if (!paClan) display_notice("[patrolling] no clan set. PATROLLING CLAN <clan>.", "orange");
  else { send_command("clan switch " + paClan); send_command("clt Fire at me! " + P.room.name + " (" + P.room.id + ") at " + P.room.area); }
} else if (paSub === "lightning") {
  // PATROLLING LIGHTNING [IGNORE|REPORT [area]]: areas whose strikes aren't
  // reported; no area means the one you're in.
  var paLw = paRest.split(/\s+/);
  var paLs = String(paLw[0] || "").toLowerCase();
  var paLa = paLw.slice(1).join(" ").trim() || P.room.area || "";
  if (paRest === "") {
    display_notice("[patrolling] lightning ignored in: " + (P.lightningIgnore.length ? P.lightningIgnore.slice().sort().join(", ") : "nowhere") + ".", C);
  } else if ((paLs === "ignore" || paLs === "report") && !paLa) {
    display_notice("[patrolling] no area known here yet. PATROLLING LIGHTNING " + paLs.toUpperCase() + " <area>.", "orange");
  } else if (paLs === "ignore") {
    if (P.lightningIgnored(paLa)) display_notice("[patrolling] lightning in " + paLa + " is already ignored.", C);
    else { P.lightningIgnore.push(paLa); P.saveLightning(); display_notice("[patrolling] lightning in " + paLa + " won't be reported.", "lime"); }
  } else if (paLs === "report") {
    var paKeep = [];
    for (var paLi = 0; paLi < P.lightningIgnore.length; paLi++) { if (String(P.lightningIgnore[paLi]).toLowerCase() !== paLa.toLowerCase()) paKeep.push(P.lightningIgnore[paLi]); else paLa = P.lightningIgnore[paLi]; }
    if (paKeep.length === P.lightningIgnore.length) display_notice("[patrolling] lightning in " + paLa + " wasn't ignored.", C);
    else { P.lightningIgnore = paKeep; P.saveLightning(); display_notice("[patrolling] lightning in " + paLa + " will be reported again.", "lime"); }
  } else {
    display_notice("[patrolling] usage: PATROLLING LIGHTNING [IGNORE|REPORT [area]]", "orange");
  }
} else if (paSub === "gods") {
  // PATROLLING GODS [FRIENDLY|HOSTILE|NEUTRAL <god>] (#164)
  var paGw = paRest.split(/\s+/);
  var paSt = String(paGw[0] || "").toLowerCase();
  var paGn = paGw.slice(1).join(" ").trim().toLowerCase();
  if (paRest === "") {
    var paF = [], paH = [];
    for (var paG in P.gods) { if (P.gods.hasOwnProperty(paG)) (P.gods[paG] === "hostile" ? paH : paF).push(paG.charAt(0).toUpperCase() + paG.slice(1)); }
    display_notice("[patrolling] friendly: " + (paF.length ? paF.sort().join(", ") : "none") + ". hostile: " + (paH.length ? paH.sort().join(", ") : "none") + ". Every other god is neutral.", C);
  } else if ((paSt === "friendly" || paSt === "hostile" || paSt === "neutral") && paGn) {
    if (paSt === "neutral") delete P.gods[paGn]; else P.gods[paGn] = paSt;
    P.saveGods();
    display_notice("[patrolling] " + paGn.charAt(0).toUpperCase() + paGn.slice(1) + " is now " + paSt + ".", "lime");
  } else {
    display_notice("[patrolling] usage: PATROLLING GODS [FRIENDLY|HOSTILE|NEUTRAL <god>]", "orange");
  }
} else if (paSub === "clan") {
  if (paRest === "") {
    display_notice("[patrolling] " + paSub + ": " + (get_variable("patrolling_" + paSub) || "none") + ".", C);
  } else {
    var paV = (paRest.toLowerCase() === "off") ? "" : paRest.toLowerCase();
    set_variable("patrolling_" + paSub, paV);
    display_notice("[patrolling] " + paSub + ": " + (paV || "none") + ".", "lime");
  }
} else if (paSub === "reset") {
  run_function("patrolling_setup", [], "patrolling");
  display_notice("[patrolling] tables reloaded.", "lime");
} else if (paSub === "debug") {
  display_notice("[patrolling] room=" + JSON.stringify(P.room) + " active=" + P.active + " present=" + JSON.stringify(P.present), C);
} else {
  display_notice("[patrolling] unknown command '" + paSub + "'. PATROLLING HELP for commands.", "orange");
}
