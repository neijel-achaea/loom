// SOCIAL [subcommand ...]: the one command for this package.
if (!client.loom || !client.loom.social || !client.loom.social.lists) run_function("social_setup", [], "social");
var S = client.loom.social;
var soW = String(args[1] || "").trim().toLowerCase().split(/\s+/);
var soSub = soW[0];
var C = "cyan";
var soGroup = soW[1] || "";
var soIsGroup = S.lists[soGroup] !== undefined;

if (soSub === "" || soSub === "status") {
  run_function("social_status", [], "social");
} else if (soSub === "help") {
  run_function("social_help", [], "social");
} else if ((soSub === "add" || soSub === "del") && soW.length == 3) {
  if (!soIsGroup) {
    display_notice("[social] no group '" + soGroup + "'. Groups: " + S.groups.join(", ") + ".", "orange");
  } else if (soSub === "add") {
    // Enemies added by hand are never touched by a city or house sync.
    if (soGroup === "enemies") { S.enemyAdd(soW[2], "manual"); S.saveEnemySrc(); }
    else S.lists[soGroup][soW[2]] = true;
    run_function("social_save", [], "social");
    display_notice("[social] +" + soW[2] + " -> " + soGroup, S.color[soGroup]);
  } else if (S.lists[soGroup][soW[2]]) {
    var soWas = soGroup === "enemies" ? S.look.enemySources(soW[2]).filter(function (x) { return x !== "manual"; }) : [];
    if (soGroup === "enemies") { S.enemyDrop(soW[2]); S.saveEnemySrc(); }
    else delete S.lists[soGroup][soW[2]];
    run_function("social_save", [], "social");
    display_notice("[social] -" + soW[2] + " from " + soGroup + (soWas.length ? " (back the next time the game shows your " + soWas.join(" or ") + " list, if it's still on it)" : ""), "lime");
  } else {
    display_notice("[social] " + soW[2] + " is not in " + soGroup + ".", "orange");
  }
} else if (soSub === "clear") {
  // SOCIAL CLEAR <group> CONFIRM: empty a group in one go.
  if (!soIsGroup) {
    display_notice("[social] SOCIAL CLEAR <group> CONFIRM. Groups: " + S.groups.join(", ") + ".", "orange");
  } else {
    var soCnt = Object.keys(S.lists[soGroup]).length;
    if (!soCnt) {
      display_notice("[social] " + soGroup + " is already empty.", "cyan");
    } else if (soW[2] !== "confirm") {
      display_notice("[social] this removes all " + soCnt + " names from " + soGroup + ". SOCIAL CLEAR " + soGroup.toUpperCase() + " CONFIRM to do it.", "orange");
    } else {
      for (var soCk in S.lists[soGroup]) delete S.lists[soGroup][soCk];
      if (soGroup === "enemies") { S.enemySrc = {}; S.saveEnemySrc(); }
      run_function("social_save", [], "social");
      var soRefill = soGroup !== "enemies" ? [] : (S.syncEnemies ? ["city"] : []).concat(S.syncHouse ? ["house"] : []);
      display_notice("[social] cleared " + soGroup + " (" + soCnt + " names removed)." + (soRefill.length ? " Your " + soRefill.join(" and ") + " list" + (soRefill.length > 1 ? "s refill" : " refills") + " it the next time the game shows " + (soRefill.length > 1 ? "them" : "it") + " (SOCIAL SYNC OFF to stop that)." : ""), "lime");
    }
  }
} else if (soSub === "sync") {
  // SOCIAL SYNC [CITY|HOUSE] [ON|OFF]: load the enemies group from your
  // city's and house's enemies lists whenever the game shows them (each
  // saved, on by default). No CITY/HOUSE: both. Turning one off keeps the
  // names it brought; they just stop changing.
  var soSw = soGroup === "city" || soGroup === "house" ? [soGroup] : ["city", "house"];
  var soVal = soGroup === "city" || soGroup === "house" ? (soW[2] || "") : soGroup;
  if (soVal === "on" || soVal === "off") {
    for (var soSi = 0; soSi < soSw.length; soSi++) {
      if (soSw[soSi] === "city") { S.syncEnemies = soVal === "on"; set_variable("social_sync_enemies", soVal); }
      else { S.syncHouse = soVal === "on"; set_variable("social_sync_house", soVal); }
    }
    display_notice("[social] enemies sync " + soSw.join(" and ") + " " + soVal.toUpperCase() + ": " + (soVal === "on" ? "the game's " + soSw.join(" and ") + " enemies list" + (soSw.length > 1 ? "s replace their" : " replaces its") + " share of the enemies group whenever shown." : "the names already loaded stay; " + soSw.map(function (x) { return x.toUpperCase() + " ENEMIES"; }).join(" and ") + " no longer change" + (soSw.length > 1 ? "" : "s") + " the group."), "lime");
  } else if (soVal === "") {
    display_notice("[social] enemies sync: city " + (S.syncEnemies ? "ON" : "OFF") + ", house " + (S.syncHouse ? "ON" : "OFF") + ". SOCIAL SYNC [CITY|HOUSE] ON|OFF.", "cyan");
  } else {
    display_notice("[social] SOCIAL SYNC [CITY|HOUSE] [ON|OFF].", "orange");
  }
} else if (soSub === "list") {
  if (soGroup === "") {
    for (var soI = 0; soI < S.groups.length; soI++) display_notice("  " + S.groups[soI] + ": " + Object.keys(S.lists[S.groups[soI]]).length, S.color[S.groups[soI]]);
  } else if (!soIsGroup) {
    display_notice("[social] no group '" + soGroup + "'.", "orange");
  } else {
    var soNames = Object.keys(S.lists[soGroup]).sort();
    // Enemies show where each came from: city, house, hand (added by hand).
    if (soGroup === "enemies") {
      for (var soLi = 0; soLi < soNames.length; soLi++) soNames[soLi] += " (" + S.look.enemySources(soNames[soLi]).join(", ").replace("manual", "hand") + ")";
    }
    display_notice("[social] " + soGroup + " (" + soNames.length + "): " + (soNames.length ? soNames.join(", ") : "empty"), S.color[soGroup]);
  }
} else if (soSub === "color" || soSub === "colour") {
  if (S.defColor[soGroup] === undefined) {
    display_notice("[social] SOCIAL COLOR <group|self> [#rrggbb] (no colour: back to the default).", "orange");
  } else if (soW[2] && /^#[0-9a-f]{6}$/.test(soW[2])) {
    S.color[soGroup] = soW[2];
    run_function("social_save", [], "social");
    display_notice("[social] " + soGroup + " colour " + soW[2] + ".", soW[2]);
  } else if (!soW[2]) {
    S.color[soGroup] = S.defColor[soGroup];
    run_function("social_save", [], "social");
    display_notice("[social] " + soGroup + " colour back to " + S.defColor[soGroup] + ".", S.defColor[soGroup]);
  } else {
    display_notice("[social] colours are #rrggbb, e.g. #ff9f4f.", "orange");
  }
} else if (soSub === "watch" || soSub === "unwatch") {
  if (soGroup === "") {
    var soOn = [], soOff = [];
    for (var soJ = 0; soJ < S.groups.length; soJ++) { if (S.watch[S.groups[soJ]]) soOn.push(S.groups[soJ]); else soOff.push(S.groups[soJ]); }
    display_notice("[social] watching (priority order): " + (soOn.length ? soOn.join(", ") : "none") + "; not watching: " + (soOff.length ? soOff.join(", ") : "none") + ".", C);
  } else if (!soIsGroup) {
    display_notice("[social] no group '" + soGroup + "'.", "orange");
  } else {
    S.watch[soGroup] = (soSub === "watch");
    run_function("social_save", [], "social");
    display_notice("[social] " + (S.watch[soGroup] ? "now watching " : "no longer watching ") + soGroup + ".", "lime");
  }
} else if (soSub === "poll") {
  if (soGroup === "on" || soGroup === "off") {
    set_variable("social_poll", soGroup);
    display_notice("[social] polling " + soGroup.toUpperCase() + ".", C);
  } else if (soGroup === "every") {
    var soSec = Number(soW[2]);
    if (soW[2] === undefined) {
      display_notice("[social] polling every " + (S.interval / 1000) + "s. SOCIAL POLL EVERY <seconds> (" + S.minEvery + " to " + S.maxEvery + ", default 5).", C);
    } else if (!(soSec % 1 === 0) || soSec < S.minEvery || soSec > S.maxEvery) {
      display_notice("[social] SOCIAL POLL EVERY <seconds>: a whole number from " + S.minEvery + " to " + S.maxEvery + " (default 5).", "orange");
    } else {
      S.interval = soSec * 1000;
      if (soSec === 5) delete_variable("social_poll_every"); else set_variable("social_poll_every", String(soSec));
      S.restart();
      display_notice("[social] polling every " + soSec + "s.", "lime");
    }
  } else if (soGroup === "now") {
    S.reportOnce = true;
    run_function("social_poll", [], "social");
  } else {
    display_notice("[social] polling is " + String(get_variable("social_poll")).toUpperCase() + ", every " + (S.interval / 1000) + "s. SOCIAL POLL ON|OFF|NOW|EVERY <seconds>.", C);
  }
} else if (soSub === "offline") {
  // SOCIAL OFFLINE [ON|OFF]: show or fold the Online tab's Offline section.
  var soOff = (soW[1] || "").toLowerCase();
  if (soOff === "on" || soOff === "off") {
    S.showOffline = soOff === "on";
    set_variable("social_offline", soOff);
    // Also overrides a fold set by clicking the heading this session.
    try { document.body.classList.toggle("loom-ofl-fold", !S.showOffline); } catch (e) {}
    display_notice("[social] the Online tab's offline section is " + (S.showOffline ? "shown" : "folded") + ".", "lime");
  } else {
    display_notice("[social] the Online tab's offline section is " + (S.showOffline ? "shown" : "folded") + ". SOCIAL OFFLINE ON or OFF to change it; clicking its heading flips it too.", "cyan");
  }
} else if (soSub === "debug") {
  if (soGroup === "on" || soGroup === "off") {
    S.debug = (soGroup === "on");
    set_variable("social_debug", soGroup);
  }
  display_notice("[social] debug " + (S.debug ? "ON" : "OFF") + " | me " + S.me + " | city " + S.city + " | house " + S.house + " | primed " + (S.prev ? Object.keys(S.prev).length : "no") + " | last count " + S.lastCount + " | timer " + (S.timer ? "set" : "none"), C);
} else if (soSub === "reset") {
  S.prev = null;
  run_function("social_setup", [], "social");
  display_notice("[social] reset: lists reloaded, watchlist re-primes on the next poll.", "lime");
} else if (soSub === "colours" || soSub === "colors") {
  // Name colours by group or by standing band (#60).
  if (soGroup === "groups" || soGroup === "standings") {
    S.colourBy = soGroup;
    set_variable("social_colour_by", soGroup);
    S.standCache = {}; S.standCacheN = 0;
    display_notice("[social] names coloured by " + (soGroup === "groups" ? "group." : "standing band; group colours are ignored, people not on the books stay plain."), "lime");
    var soLk = client.loom.loom;
    if (soGroup === "standings" && (!soLk || !soLk.linkState || soLk.linkState("standings-social") !== "on")) display_notice("[social] standing colours need the standings package and the standings-social link on (LOOM LINKS); until then, names stay plain.", "orange");
  } else if (soGroup === "") {
    display_notice("[social] names are coloured by " + (S.colourBy === "standings" ? "standing band (people not on the books plain)" : "group") + ". SOCIAL COLOURS GROUPS|STANDINGS.", "cyan");
  } else {
    display_notice("[social] SOCIAL COLOURS GROUPS|STANDINGS.", "orange");
  }
} else if (soSub === "tag" || soSub === "untag") {
  // SOCIAL TAG|UNTAG <tag> <name>: a mark by hand, an icon after the name.
  var soTd = S.tagDef(soGroup), soTn = soW[2] || "", soIds = S.tagDefs.map(function (d) { return d.id; }).join(", ");
  var soCap = soTn.charAt(0).toUpperCase() + soTn.slice(1);
  if (!soTd || soW.length !== 3 || !/^[a-z]+$/.test(soTn)) {
    display_notice("[social] SOCIAL " + soSub.toUpperCase() + " <tag> <name>. Tags: " + soIds + ".", "orange");
  } else if (soSub === "tag") {
    var soHas = S.tags[soTn] || [];
    if (soHas.indexOf(soTd.id) >= 0) display_notice("[social] " + soCap + " is already tagged " + soTd.label + ".", C);
    else {
      soHas.push(soTd.id); S.tags[soTn] = soHas; S.saveTags();
      display_notice("[social] " + soCap + " tagged " + soTd.label + ".", "lime");
    }
  } else {
    var soAt = (S.tags[soTn] || []).indexOf(soTd.id);
    if (soAt < 0) display_notice("[social] " + soCap + " isn't tagged " + soTd.label + ".", "orange");
    else {
      S.tags[soTn].splice(soAt, 1);
      if (!S.tags[soTn].length) delete S.tags[soTn];
      S.saveTags();
      display_notice("[social] " + soCap + " is no longer tagged " + soTd.label + ".", "lime");
    }
  }
} else if (soSub === "tags") {
  // SOCIAL TAGS [tag]: who carries which.
  var soOne = soGroup ? S.tagDef(soGroup) : null;
  if (soGroup && !soOne) display_notice("[social] no tag '" + soGroup + "'. Tags: " + S.tagDefs.map(function (d) { return d.id; }).join(", ") + ".", "orange");
  else {
    for (var soDi = 0; soDi < S.tagDefs.length; soDi++) {
      var soDf = S.tagDefs[soDi];
      if (soOne && soOne !== soDf) continue;
      var soWho = Object.keys(S.tags).filter(function (n) { return S.tags[n].indexOf(soDf.id) >= 0; }).sort().map(function (n) { return n.charAt(0).toUpperCase() + n.slice(1); });
      display_notice("[social] " + soDf.id + " (" + soDf.label + "): " + (soWho.length ? soWho.join(", ") : "nobody"), C);
    }
    if (!soOne) display_notice("[social] SOCIAL TAG|UNTAG <tag> <name>.", C);
  }
} else {
  display_notice("[social] unknown command '" + soSub + "'. SOCIAL HELP for commands.", "orange");
}
// Lists, colours, watches and polling all show on the Online tab (#76).
if (["add", "del", "clear", "color", "colour", "colours", "colors", "watch", "unwatch", "poll", "reset", "offline", "tag", "untag"].indexOf(soSub) >= 0) run_function("social_online", [], "social");
// Lists and colours are what social's look reports (#159): tell loom, so the
// tabs showing them redraw (guarded: social works without loom).
if (["add", "del", "clear", "color", "colour", "colours", "colors", "tag", "untag"].indexOf(soSub) >= 0 && client.loom.notify) client.loom.notify("social");
