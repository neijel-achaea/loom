// loom_links -- the integrations catalogue and its on/off switches (#37),
// and the display entry point (#159): tabs ask loom questions, links answer
// them from their source's read-only `look`, sources announce changes.
// Run from onLoad and onInstall. Every integration lives in this package
// and registers here with L.addLink; it is on as soon as both of its
// packages are installed, unless the player switched it off. Only the
// switched-off ids are stored (loom_links_off, a JSON list), so an
// integration added in a later version starts on.
if (!client.loom) client.loom = {};
if (!client.loom.registry) client.loom.registry = {};
if (!client.loom.loom) client.loom.loom = {};
var L = client.loom.loom;

// The catalogue: id -> { id, src, dst, desc, issue, change, answers }, plus the ids
// in the order they were added (the order LOOM LINKS lists them in).
// Rebuilt on every load, so a removed integration leaves nothing behind.
L.links = {};
L.linkOrder = [];

// Register an integration. e = { id, src, dst, desc, issue, change, answers, update }:
// src and dst are package names as in client.loom.registry; change, if
// given, is called with true/false when the player switches the link on or
// off, so the integration can withdraw what it created (the destination is
// redrawn either way). answers, for display integrations, maps a question
// name to a function answering it from the source's `look`, e.g.
//   answers: { "person.colour": function (name) { return client.loom.social.look.colour(name); } }
// update, for integrations that write to their destination (a ledger item,
// a coffers proposal): run when the source notifies, when the link is
// switched on, and once at load; debounced, so a burst of changes (a whole
// IR listing) runs it once. It reads the source's look and calls the
// destination's entry; switching off withdraws on its own (setLink).
// source, optional: the name the link writes under in its destination when
// it isn't the source package's own (#448: talpieces' daily aim writes as
// talpieces-aim, so switching it off leaves talpieces-ledger's items alone).
L.addLink = function (e) {
  if (!e || !e.id) return;
  var id = String(e.id).toLowerCase();
  if (!L.links[id]) L.linkOrder.push(id);
  L.links[id] = { id: id, src: e.src, dst: e.dst, desc: e.desc || "", issue: e.issue || 0, change: e.change, answers: e.answers || {}, update: e.update, source: e.source || e.src };
};
L.updateT = L.updateT || {};
L.runUpdate = function (id) {
  var e = L.links[id];
  if (!e || typeof e.update !== "function") return;
  if (L.updateT[id]) clearTimeout(L.updateT[id]);
  L.updateT[id] = setTimeout(function () {
    L.updateT[id] = null;
    if (!L.linkOn(id)) return;
    try { L.links[id].update(); } catch (err) { display_notice("[loom] link " + id + " failed to update: " + err, "orange"); }
  }, 200);
};
L.updateAll = function () { for (var i = 0; i < L.linkOrder.length; i++) L.runUpdate(L.linkOrder[i]); };

// Links whose id changed (old id -> new), so a link switched off under its
// old name stays off: crystalism's became magi's when magi 0.1.0 replaced
// crystalism and artificing.
L.renamedLinks = { "crystalism-ledger": "magi-ledger", "crystalism-room": "magi-room" };

// The switched-off ids, as a set. Read once per load and kept in step by
// L.setLink, so the hot path (L.linkOn) never parses the variable.
L.linksOff = {};
(function () {
  var raw;
  try { raw = JSON.parse(get_variable("loom_links_off") || "[]"); } catch (e) { raw = []; }
  if (!Array.isArray(raw)) raw = [];
  var moved = false;
  for (var i = 0; i < raw.length; i++) {
    var id = String(raw[i]).toLowerCase();
    if (L.renamedLinks[id]) { id = L.renamedLinks[id]; moved = true; }
    L.linksOff[id] = true;
  }
  if (moved) set_variable("loom_links_off", JSON.stringify(Object.keys(L.linksOff).sort()));
})();

// The packages a link still needs, as a list of names (empty when both
// are installed). A package counts as installed when it is in the registry.
L.linkMissing = function (id) {
  var e = L.links[String(id || "").toLowerCase()];
  var out = [];
  if (!e) return out;
  var reg = client.loom.registry || {};
  // Loom itself uninstalled (#137): every link waits, so no tab keeps
  // asking a package that is gone.
  if (!reg.loom) out.push("loom");
  if (e.src && !reg[e.src]) out.push(e.src);
  if (e.dst && e.dst !== e.src && !reg[e.dst]) out.push(e.dst);
  return out;
};

// "on", "off" (switched off by the player), "waiting" (a package missing)
// or "" for an unknown id. Switched off wins over waiting.
L.linkState = function (id) {
  id = String(id || "").toLowerCase();
  if (!L.links[id]) return "";
  if (L.linksOff[id]) return "off";
  if (L.linkMissing(id).length) return "waiting";
  return "on";
};

// The one question integrations ask before doing anything.
L.linkOn = function (id) { return L.linkState(id) === "on"; };

// Switch a link on or off. Stores only the switched-off ids, and tells the
// integration when its effective state changed. Returns false for an
// unknown id.
L.setLink = function (id, on) {
  id = String(id || "").toLowerCase();
  if (!L.links[id]) return false;
  var was = L.linkOn(id);
  if (on) delete L.linksOff[id]; else L.linksOff[id] = true;
  var off = Object.keys(L.linksOff).sort();
  if (off.length) set_variable("loom_links_off", JSON.stringify(off));
  else delete_variable("loom_links_off");
  var now = L.linkOn(id);
  var ch = L.links[id].change;
  if (was !== now && typeof ch === "function") {
    try { ch(now); } catch (e) { display_notice("[loom] link " + id + " failed to switch: " + e, "orange"); }
  }
  // Switched off: whatever the link created in its destination goes, for
  // every destination with a write-side entry point (standings #36, ledger
  // #34, coffers #35), so no integration can forget to clean up.
  if (was && !now) {
    var dn = client.loom[L.links[id].dst];
    if (dn && dn.entry && typeof dn.entry.withdraw === "function") {
      try { dn.entry.withdraw(L.links[id].source); } catch (e) { display_notice("[loom] link " + id + " could not take back its items: " + e, "orange"); }
    }
  }
  if (!was && now) L.runUpdate(id);
  if (was !== now) L.redraw(L.links[id].dst);
  return true;
};

// ---- The display entry point (#159) ----------------------------------
// Questions are named by what the tab needs, dotted (person.colour,
// item.flags, room.plants, target), never by who answers, so a later source
// can answer the same question without the tab changing. A tab asks as its
// own package (dst), so only links into that package answer: switching off
// social-room takes the colours out of Here but not out of Comms. Answers
// come only from links that are on; a link that throws or answers
// undefined/null/"" is skipped. With no answer the tab renders plainly.

// Every answer, in link order, as [{ link, value }]. For questions where
// several sources may speak at once (flags on an item row).
L.answers = function (dst, q, arg) {
  var out = [];
  for (var i = 0; i < L.linkOrder.length; i++) {
    var e = L.links[L.linkOrder[i]];
    var f = e && e.answers && e.answers[q];
    if (typeof f !== "function" || e.dst !== dst || !L.linkOn(e.id)) continue;
    var v;
    try { v = f(arg); } catch (err) { v = undefined; }
    if (v !== undefined && v !== null && v !== "") out.push({ link: e.id, value: v });
  }
  return out;
};

// The first answer, or undefined. For questions with one answer (a colour).
L.answer = function (dst, q, arg) {
  var a = L.answers(dst, q, arg);
  return a.length ? a[0].value : undefined;
};

// Redraw a destination package's display, debounced per package (a burst of
// changes is one draw). Destinations say how in their registry entry:
// client.loom.registry.<pkg>.redraw.
L.redrawT = L.redrawT || {};
L.redraw = function (dst) {
  if (!dst) return;
  // A destination whose redraw already gathers a burst into one draw says so
  // (registry `soon: true`, room): asked at once, it joins the draw already
  // pending instead of adding one 50 ms later (#136).
  var rs = (client.loom.registry || {})[dst];
  if (rs && rs.soon && typeof rs.redraw === "function") {
    try { rs.redraw(); } catch (e) { display_notice("[loom] redraw of " + dst + " failed: " + e, "orange"); }
    return;
  }
  if (L.redrawT[dst]) clearTimeout(L.redrawT[dst]);
  L.redrawT[dst] = setTimeout(function () {
    L.redrawT[dst] = null;
    var r = (client.loom.registry || {})[dst];
    if (r && typeof r.redraw === "function") {
      try { r.redraw(); } catch (e) { display_notice("[loom] redraw of " + dst + " failed: " + e, "orange"); }
    }
  }, 50);
};

// Sources call this when state their `look` reports has changed, guarded so
// they work without loom:  if (client.loom.notify) client.loom.notify("social");
// Every destination of a link from that source that is on is redrawn.
client.loom.notify = function (src) {
  var seen = {};
  for (var i = 0; i < L.linkOrder.length; i++) {
    var e = L.links[L.linkOrder[i]];
    if (e.src !== src || !L.linkOn(e.id)) continue;
    if (typeof e.update === "function") L.runUpdate(e.id);
    if (!seen[e.dst]) { seen[e.dst] = true; L.redraw(e.dst); }
  }
};

// A package being uninstalled calls this from its onUninstall (#137): its
// registry entry goes at once, so LOOM stops listing it and every link from
// it turns to waiting, and the tabs that showed its answers are redrawn
// without them. Nothing is withdrawn: a reinstall finds its items as they
// were, as after a reload.
client.loom.gone = function (pkg) {
  var reg = client.loom.registry || {};
  delete reg[pkg];
  var seen = {};
  for (var i = 0; i < L.linkOrder.length; i++) {
    var e = L.links[L.linkOrder[i]];
    if (e.src !== pkg || e.dst === pkg || !reg[e.dst] || seen[e.dst]) continue;
    seen[e.dst] = true;
    L.redraw(e.dst);
  }
};

// Integrations register below, one L.addLink each, as they land in 0.5.

// #562 social -> archive: names in Archive entries in their highlight colours.
L.addLink({
  id: "social-archive", src: "social", dst: "archive", issue: 562,
  desc: "Names in the Archive tab's entries in their highlight colours",
  answers: {
    "person.colour": function (n) { var s = client.loom.social; return s && s.look ? s.look.colour(n) : undefined; }
  }
});

// #162 social -> room: players in the Here tab in their highlight colours.
L.addLink({
  id: "social-room", src: "social", dst: "room", issue: 162,
  desc: "Players in the Here tab in their highlight colours, with their tags",
  answers: {
    "person.colour": function (n) { var s = client.loom.social; return s && s.look ? s.look.colour(n) : undefined; },
    "person.group": function (n) { var s = client.loom.social; return s && s.look ? s.look.group(n) : undefined; },
    "person.tags": function (n) { var s = client.loom.social; return s && s.look && s.look.tags ? s.look.tags(n) : undefined; }
  }
});

// #160 social -> comms: talkers and Tells in their highlight colours.
L.addLink({
  id: "social-comms", src: "social", dst: "comms", issue: 160,
  desc: "Names in the Comms tab in their highlight colours, with their tags",
  answers: {
    "person.colour": function (n) { var s = client.loom.social; return s && s.look ? s.look.colour(n) : undefined; },
    "person.group": function (n) { var s = client.loom.social; return s && s.look ? s.look.group(n) : undefined; },
    "person.tags": function (n) { var s = client.loom.social; return s && s.look && s.look.tags ? s.look.tags(n) : undefined; }
  }
});

// social -> huntstats (#447): companions in the Stats tab in their highlight
// colours.
L.addLink({
  id: "social-huntstats", src: "social", dst: "huntstats", issue: 447,
  desc: "Hunting companions and parties in the Stats tab in their highlight colours",
  answers: {
    "person.colour": function (n) { var s = client.loom.social; return s && s.look ? s.look.colour(n) : undefined; }
  }
});

// #196 standings -> social: your standing with each watched person in the
// Online tab.
L.addLink({
  id: "standings-online", src: "standings", dst: "social", issue: 196,
  desc: "Your standing with each person in the Online tab",
  answers: {
    "person.standing": function (n) { var s = client.loom.standings; return s && s.look ? s.look.standing(n) : undefined; }
  }
});

// #161 standings -> comms: your standing with a talker, on hover.
L.addLink({
  id: "standings-comms", src: "standings", dst: "comms", issue: 161,
  desc: "Your standing with a talker, on hover in the Comms tab",
  answers: {
    "person.standing": function (n) { var s = client.loom.standings; return s && s.look ? s.look.standing(n) : undefined; }
  }
});

// #50 standings -> social: your standing with someone, as its icon, in the
// "has awoken" notice ("Ana \u2665 has awoken"). Its own question, so it
// switches off apart from the Online column (standings-online).
L.addLink({
  id: "standings-login", src: "standings", dst: "social", issue: 50,
  desc: "Your standing's icon in the 'has awoken' notice",
  answers: {
    "notice.standing": function (n) { var s = client.loom.standings; return s && s.look ? s.look.standing(n) : undefined; }
  }
});

// #164 patrolling -> room: shrines and totems of friendly and hostile gods
// flagged in the Here tab's items. item.flags answers { label, tone, icon,
// title }: the tab owns the colours ("bad" = alert, "good" = reassuring),
// the icon says what the thing is (Ricardo: an icon left of the name, other
// icons for other things later). Neutral gods' shrines get the icon in the
// plain colour, so a shrine still stands out (#277). Sigils
// (#165) will answer the same question.
L.addLink({
  id: "patrolling-room", src: "patrolling", dst: "room", issue: 164,
  desc: "Shrines and totems in Here coloured by their god's stance",
  answers: {
    "item.flags": function (name) {
      var p = client.loom.patrolling;
      var it = p && p.look ? p.look.item(name) : undefined;
      if (!it) return undefined;
      return { label: it.stance + " " + it.kind, tone: it.stance === "hostile" ? "bad" : (it.stance === "friendly" ? "good" : "info"), icon: it.kind === "totem" ? "\u2625" : "\u26ea", title: (it.god ? it.god.charAt(0).toUpperCase() + it.god.slice(1) + ": " : "") + it.stance + " " + it.kind };
    }
  }
});

// #46 harvesting -> ledger: one standing "Harvest run" reminder (Ricardo:
// one per plant would be spam). It appears when any plant falls below 90%
// of its minimum, lists every plant under its minimum while it stands, and
// goes away only when all are back at their minimum: the gap between the
// two keeps a plant hovering near one line from making reminders "like
// sausages".
L.harvestTrigger = 0.9;
L.addLink({
  id: "harvesting-ledger", src: "harvesting", dst: "ledger", issue: 46,
  desc: "A harvest run reminder in the ledger when plant stock runs low",
  update: function () {
    var h = client.loom.harvesting, lg = client.loom.ledger;
    if (!h || !h.look || !lg || !lg.entry) return;
    var lv = h.look.levels(), under = [], urgent = false;
    for (var i = 0; i < lv.length; i++) {
      if (lv[i].stock < lv[i].min) under.push(lv[i]);
      if (lv[i].stock < lv[i].min * L.harvestTrigger) urgent = true;
    }
    if (!under.length) { lg.entry.withdraw("harvesting", "run"); return; }
    if (!urgent && !lg.entry.get("harvesting", "run")) return;
    under.sort(function (a, b) { return a.stock / a.min - b.stock / b.min; });
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    var bits = [];
    for (var j = 0; j < under.length; j++) bits.push(under[j].plant + " " + fmt(under[j].stock) + "/" + fmt(under[j].min));
    lg.entry.upsert({ source: "harvesting", key: "run", text: "Harvest run: " + bits.join(", ") });
  }
});

// #440 shopping -> ledger: one Restock reminder for shopping's own minimums
// (items no other package keeps), as harvesting's: it appears when any falls
// under 90% of its minimum and goes once all are back at it.
L.addLink({
  id: "shopping-ledger", src: "shopping", dst: "ledger", issue: 440,
  desc: "A Restock reminder in the ledger when your own minimums run low",
  update: function () {
    var sh = client.loom.shopping, lg = client.loom.ledger;
    if (!sh || !sh.look || !lg || !lg.entry) return;
    var lv = sh.look.levels(), under = [], urgent = false;
    for (var i = 0; i < lv.length; i++) {
      if (lv[i].stock < lv[i].min) under.push(lv[i]);
      if (lv[i].stock < lv[i].min * L.harvestTrigger) urgent = true;
    }
    if (!under.length) { lg.entry.withdraw("shopping", "restock"); return; }
    if (!urgent && !lg.entry.get("shopping", "restock")) return;
    under.sort(function (a, b) { return a.stock / a.min - b.stock / b.min; });
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    var bits = [];
    for (var j = 0; j < under.length; j++) bits.push(under[j].item + " " + fmt(under[j].stock) + "/" + fmt(under[j].min));
    lg.entry.upsert({ source: "shopping", key: "restock", text: "Restock: " + bits.join(", ") });
  }
});

// #440 harvesting and gathering -> shopping: in the categories you WATCH in
// shopping (none by default), their minimums count for the plants and
// materials you set no shopping minimum for, so RESTOCK can buy what's short.
// Answers rift.owner(rift name) -> { by, min, stock, cmd } and rift.short ->
// [{ item, stock, min, by }] with item the name in the rift.
L.riftOwner = function (by, look, name, cmd) {
  if (!look || !look.levels) return undefined;
  var lv = look.levels();
  for (var i = 0; i < lv.length; i++) if ((lv[i].rift || lv[i].plant) === name) return { by: by, min: lv[i].min, stock: lv[i].stock, cmd: cmd + " " + lv[i].plant + " <n>" };
  return undefined;
};
L.riftShort = function (by, look) {
  if (!look || !look.levels) return undefined;
  var lv = look.levels(), out = [];
  for (var i = 0; i < lv.length; i++) if (lv[i].stock < lv[i].min) out.push({ item: lv[i].rift || lv[i].plant, stock: lv[i].stock, min: lv[i].min, by: by });
  return out;
};
L.addLink({
  id: "harvesting-shopping", src: "harvesting", dst: "shopping", issue: 440,
  desc: "In watched Shopping categories, harvesting's plant minimums count for buying",
  answers: {
    "rift.owner": function (name) { var h = client.loom.harvesting; return h ? L.riftOwner("harvesting", h.look, name, "HARVESTING MIN") : undefined; },
    "rift.short": function () { var h = client.loom.harvesting; return h ? L.riftShort("harvesting", h.look) : undefined; }
  }
});
L.addLink({
  id: "gathering-shopping", src: "gathering", dst: "shopping", issue: 440,
  desc: "In watched Shopping categories, gathering's material minimums count for buying",
  answers: {
    "rift.owner": function (name) { var g = client.loom.gathering; return g ? L.riftOwner("gathering", g.look, name, "GATHERING MIN") : undefined; },
    "rift.short": function () { var g = client.loom.gathering; return g ? L.riftShort("gathering", g.look) : undefined; }
  }
});

// #54 talpieces -> ledger: a reminder per colour whose set is complete (all
// seven commons and its rare), and one standing reminder of spare pieces to
// trade away (Ricardo), with a buffer so a single extra piece doesn't make
// one: it appears at L.talSpareOn spare pieces in all and goes below
// L.talSpareOff. Spares are counted in level-1 pieces, as the goal counts.
L.talSpareOn = 16;
L.talSpareOff = 8;
L.addLink({
  id: "talpieces-ledger", src: "talpieces", dst: "ledger", issue: 54,
  desc: "Ledger reminders for complete talisman sets and spare pieces",
  update: function () {
    var t = client.loom.talpieces, lg = client.loom.ledger;
    if (!t || !t.look || !lg || !lg.entry) return;
    var cs = t.look.colours(), spare = [], total = 0;
    for (var i = 0; i < cs.length; i++) {
      var done = true;
      for (var j = 0; j < cs[i].types.length; j++) {
        var x = cs[i].types[j];
        if (x.have < x.need) done = false;
        if (x.have > x.need) { spare.push({ name: cs[i].colour + " " + x.type, n: x.have - x.need }); total += x.have - x.need; }
      }
      var cap = cs[i].colour.charAt(0).toUpperCase() + cs[i].colour.slice(1);
      if (done) lg.entry.upsert({ source: "talpieces", key: "set:" + cs[i].colour, text: cap + " talisman set complete: turn it in" });
      else lg.entry.withdraw("talpieces", "set:" + cs[i].colour);
    }
    var standing = !!lg.entry.get("talpieces", "spares");
    // Below the lower line it goes (and a dismissal of it ends); between the
    // lines a standing reminder stays, and none is made.
    if (total < L.talSpareOff) { lg.entry.withdraw("talpieces", "spares"); return; }
    if (!standing && total < L.talSpareOn) return;
    spare.sort(function (a, b) { return b.n - a.n; });
    var bits = [];
    for (var k = 0; k < spare.length; k++) bits.push(spare[k].name + " +" + spare[k].n);
    lg.entry.upsert({ source: "talpieces", key: "spares", text: "Spare talisman pieces to trade (" + total + "): " + bits.join(", ") });
  }
});

// #44 magi -> ledger (crystalism's until magi 0.1.0): one "collect pearls"
// reminder, as harvesting's
// (Ricardo): it appears when any shape falls below 90% of its minimum, goes
// when all are back at it, and says how many pearls to fetch: the crystals
// short in all (each low shape up to its minimum), 9 facets to a pearl
// folded into the master crystal, one crystal refined from each facet.
// Nothing happens until the rift has been read (MAGI REFINE).
L.addLink({
  id: "magi-ledger", src: "magi", dst: "ledger", issue: 44,
  desc: "A collect pearls reminder in the ledger when crystals run low",
  update: function () {
    var c = client.loom.magi, lg = client.loom.ledger;
    if (!c || !c.look || !lg || !lg.entry) return;
    // The reminder used to come from crystalism: withdraw that one once, so
    // magi's takes its place instead of sitting next to it.
    if (!L.crystalismGone) { L.crystalismGone = true; lg.entry.withdraw("crystalism"); }
    var lv = c.look.levels();
    if (!lv.length) return;
    var under = [], urgent = false, short = 0;
    for (var i = 0; i < lv.length; i++) {
      if (lv[i].have < lv[i].min) { under.push(lv[i]); short += lv[i].min - lv[i].have; }
      if (lv[i].have < lv[i].min * L.harvestTrigger) urgent = true;
    }
    if (!under.length) { lg.entry.withdraw("magi", "pearls"); return; }
    if (!urgent && !lg.entry.get("magi", "pearls")) return;
    // Just the pearls (Ricardo: REFINE fills the shapes evenly, so they top
    // up together; the shapes' detail is in MAGI MIN).
    var pearls = Math.ceil(short / (c.facetsPerPearl || 9));
    lg.entry.upsert({ source: "magi", key: "pearls", text: "Collect " + pearls + " pearl" + (pearls === 1 ? "" : "s") });
  }
});

// The cities: a room is in one when its GMCP area IS the city's name, exactly
// (case aside). Ricardo: by area, not environment (a city holds rooms of many
// environments), and exactly, so "The Cyrene Road" isn't Cyrene.
L.cityAreas = ["Targossas", "Cyrene", "Hashan", "Ashtan", "Mhaldor", "Eleusis"];

// #165 sigils -> room (Ricardo): monoliths shown in Here with their own icon,
// and two warnings by the room's area: a city room without a monolith
// (unless SIGILS IGNORE skips it), and a monolith outside the cities.
// room.alerts answers [{ label, tone, mark }] for the whole room, given
// { id, area, environment, items: [names] }; Here shows them as header tags, and
// turns the rows flagged with `mark` (an item flag's label) to the alert.
L.addLink({
  id: "sigils-room", src: "sigils", dst: "room", issue: 165,
  desc: "Monoliths in Here; warns of a city room without one, or one outside the city",
  answers: {
    "item.flags": function (name) {
      var s = client.loom.sigils;
      return (s && s.look && s.look.isMonolith(name)) ? { label: "monolith", tone: "info", icon: "\u25ae", title: "monolith" } : undefined;
    },
    "room.alerts": function (ctx) {
      var s = client.loom.sigils;
      if (!s || !s.look || !ctx) return undefined;
      var mono = false;
      for (var i = 0; i < (ctx.items || []).length; i++) { if (s.look.isMonolith(ctx.items[i])) { mono = true; break; } }
      var area = String(ctx.area || "").trim().toLowerCase(), urban = false;
      for (var ci = 0; ci < L.cityAreas.length; ci++) { if (L.cityAreas[ci].toLowerCase() === area) { urban = true; break; } }
      if (urban && !mono && !s.look.ignored(ctx.id)) return [{ label: "no monolith", tone: "bad" }];
      if (!urban && mono) return [{ label: "monolith outside the city", tone: "bad", mark: "monolith" }];
      return undefined;
    }
  }
});

// #42 sigils -> ledger (Ricardo): one "Sigil patrol" item, due the Achaean
// day the earliest flagged monolith runs out (monoliths only; a room with
// none is due at once). Withdrawn when nothing is flagged. A sigil month is
// an Achaean month, 25 Achaean days; an Achaean day is about a real hour,
// so a reading taken at real time t is dated back by the hours since then.
// Each reading's day is worked out once and kept, so the due date doesn't
// jitter as the hour turns. Waits until the ledger knows today's date.
L.sigilDue = L.sigilDue || {};
L.addLink({
  id: "sigils-ledger", src: "sigils", dst: "ledger", issue: 42,
  desc: "A sigil patrol in the ledger, due when the first flagged monolith runs out",
  update: function () {
    var s = client.loom.sigils, lg = client.loom.ledger;
    if (!s || !s.look || !s.look.expiring || !lg || !lg.entry) return;
    var rows = s.look.expiring();
    if (!rows.length) { lg.entry.withdraw("sigils", "patrol"); return; }
    if (!(lg.day > 0)) return;
    var now = Date.now(), due = null, first = null, none = 0, seen = {};
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], ck = r.id + "|" + r.t + "|" + r.months;
      seen[ck] = true;
      if (L.sigilDue[ck] === undefined) {
        var read = lg.day - (r.t ? Math.max(0, Math.floor((now - r.t) / 3600000)) : 0);
        L.sigilDue[ck] = read + Math.max(0, r.months) * 25;
      }
      if (r.months < 0) none++;
      if (due === null || L.sigilDue[ck] < due) { due = L.sigilDue[ck]; first = r; }
    }
    for (var k in L.sigilDue) { if (L.sigilDue.hasOwnProperty(k) && !seen[k]) delete L.sigilDue[k]; }
    var n = rows.length;
    var text = "Sigil patrol: " + n + " monolith" + (n === 1 ? "" : "s") + " to renew" + (none ? " (" + none + " missing)" : "") + ", first " + first.name + " (" + first.id + ")";
    lg.entry.upsert({ source: "sigils", key: "patrol", text: text, due: due });
  }
});

// #60 standings -> social (Ricardo): a switch, SOCIAL COLOURS GROUPS|STANDINGS
// (social's own setting, default groups). In standings mode social asks this
// link for a name's colour: the band's colour for anyone on the books, groups
// ignored, plain for everyone else (Ricardo). Social
// passes it on to everything that shows its colours: game lines, Online,
// Here and Comms. Its own question, so it switches apart from standings-online.
L.addLink({
  id: "standings-social", src: "standings", dst: "social", issue: 60,
  desc: "Names coloured by standing band, when SOCIAL COLOURS STANDINGS is chosen",
  answers: {
    "person.colour": function (name) {
      var st = client.loom.standings;
      var r = st && st.look && st.look.standing ? st.look.standing(name) : undefined;
      return r ? r.colour : undefined;
    }
  }
});

// #166 harvesting -> room (Ricardo): the plants that should grow in the
// room's environment, in Here: green when here and stocked, yellow when here
// but under the minimum (stock not seen counts as none, as harvesting does),
// red when missing. The list and which plants are here come from patrolling
// (its expected table, learnt from real PLANTS output, and its silent PLANTS
// check with PATROLLING ON); stock and minimum from harvesting. Plants
// harvesting doesn't track (fruit, grain…) are green when here. Until
// patrolling has checked this room, nothing is shown. Display only.
L.addLink({
  id: "harvesting-room", src: "harvesting", dst: "room", issue: 166,
  desc: "The environment's plants in Here: stocked, low or missing (needs PATROLLING ON)",
  answers: {
    "room.plants": function (ctx) {
      var h = client.loom.harvesting, p = client.loom.patrolling;
      if (!h || !h.look || !h.look.plant || !p || !p.look || !p.look.plants || !p.look.expected || !ctx) return undefined;
      var here = p.look.plants(ctx.id), exp = p.look.expected(ctx.environment);
      if (!here || !exp || !exp.length) return undefined;
      var out = [];
      for (var i = 0; i < exp.length; i++) {
        var hp = h.look.plant(exp[i]);
        out.push({ plant: exp[i], present: here.indexOf(exp[i]) >= 0, stock: hp.stock, min: hp.min, low: hp.tracked && (hp.stock === null ? 0 : hp.stock) < hp.min, tracked: hp.tracked });
      }
      return out;
    }
  }
});

// #39 huntstats -> coffers (Ricardo: realistic, a little better each time):
// when a hunt starts in an area you've hunted before, propose a gold goal of
// your average hunt there +10% (average gold/hr x average hunt length is just
// total gold / hunts), rounded up to 100. Withdrawn when the hunt ends
// (filed, or you leave the area); an accepted goal stays yours.
L.huntGoalStretch = 1.1;
L.addLink({
  id: "huntstats-coffers", src: "huntstats", dst: "coffers", issue: 39,
  desc: "A gold goal 10% over your average hunt in an area, when you start hunting there",
  update: function () {
    var hs = client.loom.huntstats, co = client.loom.coffers;
    if (!hs || !hs.look || !hs.look.hunt || !hs.look.average || !co || !co.entry) return;
    var h = hs.look.hunt();
    var avg = h ? hs.look.average(h.area) : undefined;
    if (!h || !avg) { co.entry.withdraw("huntstats", "hunt"); return; }
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    co.entry.propose({ source: "huntstats", key: "hunt", amount: Math.ceil(avg.gold * L.huntGoalStretch / 100) * 100, why: "10% over your average hunt in " + h.area + " (" + fmt(avg.gold) + " gold over " + avg.hunts + " hunt" + (avg.hunts === 1 ? "" : "s") + ")" });
  }
});

// #47 self -> ledger (Ricardo): when your explorer rank drops while you're
// logged in (the red arrow in the Self tab), the ledger gets "Explore a new
// area"; nothing stored, the starting point is this page load's first
// reading, as the tab's. The item stays until you DONE or DROP it (Ricardo),
// even when the rank recovers or the page reloads. Once it's gone and the
// rank is no longer down, its dismissal is cleared (withdraw), so the next
// drop brings a new one: one reminder per drop.
L.addLink({
  id: "self-ledger", src: "self", dst: "ledger", issue: 47,
  desc: "Explore a new area, when your explorer rank drops while you play",
  update: function () {
    var sf = client.loom.self, lg = client.loom.ledger;
    if (!sf || !sf.look || !sf.look.explorer || !lg || !lg.entry) return;
    var e = sf.look.explorer();
    if (!e || !e.dropped) { if (!lg.entry.get("self", "explore")) lg.entry.withdraw("self", "explore"); return; }
    lg.entry.upsert({ source: "self", key: "explore", text: "Explore a new area (explorer rank " + e.base + " \u2192 " + e.rank + ")" });
  }
});

// #59 dmgchart -> huntstats (Ricardo): the damage a hunt took. dmgchart keeps
// a rolling record of fights in memory; huntstats asks at filing (and while
// the Stats tab shows the hunt under way) for the stretch since the hunt's
// first experience, the fight that brought it included. Per area: incoming
// damage per combat second and the biggest hit, coloured by HUNTSTATS TANK.
L.addLink({
  id: "dmgchart-huntstats", src: "dmgchart", dst: "huntstats", issue: 59,
  desc: "Damage taken per combat second and the biggest hit, per hunt and per area",
  answers: {
    "hunt.damage": function (arg) {
      var dc = client.loom.dmgchart;
      if (!dc || !dc.look || !dc.look.since || !arg) return undefined;
      return dc.look.since(arg.from);
    }
  }
});

// #197 ledger -> social (with #49): open ledger items that name someone, as
// a capitalised whole word ("pay back Ana 5k"). Online (ledger-online): a
// quill on their row, with the count, in the ledger's warning colours. The
// "has awoken" notice (ledger-login): the items after it. Two links, two
// questions, so each switches on its own.
function ledgerAbout(n) { var lg = client.loom.ledger; return (lg && lg.look && lg.look.about) ? lg.look.about(n) : undefined; }
L.addLink({
  id: "ledger-online", src: "ledger", dst: "social", issue: 197,
  desc: "A quill in the Online tab on people your open ledger items name",
  answers: { "person.ledger": function (n) { var a = ledgerAbout(n); return a && a.length ? a : undefined; } }
});
L.addLink({
  id: "ledger-login", src: "ledger", dst: "social", issue: 197,
  desc: "Your open ledger items about someone in their 'has awoken' notice",
  answers: { "notice.ledger": function (n) { var a = ledgerAbout(n); return a && a.length ? a : undefined; } }
});

// #40 huntstats -> standings (Ricardo): time hunted with someone suggests
// the smallest friendly dealing (+) with them, to review (STANDINGS OK /
// SKIP). Acted on only right after a hunt is filed (within a minute) and
// once per hunt, so a reload or a later notice never brings it back. The
// party is huntstats' own (HUNTSTATS PARTY, later filled from follow lines,
// #188). A newer suggestion with the same person replaces the pending one.
// #534 (Ricardo): the time adds up across hunts, areas and sessions over the
// last L.huntNudgeDays days, so two 15-minute hunts count as one of 30. Once
// a suggestion is made, that person's tally starts again.
//   loom_hunt_tally  name -> [[filed at (ms), hunt length (ms)], ...], only
//                    the last L.huntNudgeDays days
L.huntNudgeMs = 30 * 60000;
L.huntNudgeDays = 7;
L.huntTally = function () {
  var t = {};
  try { t = JSON.parse(get_variable("loom_hunt_tally") || "{}") || {}; } catch (e) { t = {}; }
  return (t && typeof t == "object" && !Array.isArray(t)) ? t : {};
};
L.huntTallySave = function (t) {
  try { if (Object.keys(t).length) set_variable("loom_hunt_tally", JSON.stringify(t)); else delete_variable("loom_hunt_tally"); } catch (e) {}
};
// Adds a filed hunt to everyone in its party; returns the ones whose last
// L.huntNudgeDays days now reach L.huntNudgeMs: [{ who, ms, hunts }].
L.huntTallyAdd = function (f, now) {
  var t = L.huntTally(), cut = now - L.huntNudgeDays * 86400000, due = [];
  for (var k in t) {
    if (!t.hasOwnProperty(k)) continue;
    var kept = [];
    if (Array.isArray(t[k])) for (var j = 0; j < t[k].length; j++) { var e = t[k][j]; if (Array.isArray(e) && e[0] >= cut && e[1] > 0) kept.push(e); }
    if (kept.length) t[k] = kept; else delete t[k];
  }
  for (var i = 0; i < f.players.length; i++) {
    var who = String(f.players[i]);
    if (!/^[A-Z][a-z]+$/.test(who)) continue;
    var r = t[who] || (t[who] = []);
    r.push([f.at, f.ms]);
    var ms = 0;
    for (var q = 0; q < r.length; q++) ms += r[q][1];
    if (ms >= L.huntNudgeMs) { due.push({ who: who, ms: ms, hunts: r.length }); delete t[who]; }
  }
  L.huntTallySave(t);
  return due;
};
L.huntLen = function (ms) {
  var mins = Math.round(ms / 60000);
  return mins >= 60 ? Math.floor(mins / 60) + "h " + (mins % 60) + "m" : mins + "m";
};
L.addLink({
  id: "huntstats-standings", src: "huntstats", dst: "standings", issue: 40,
  desc: "A small friendly dealing to review with people you hunted with for 30 minutes or more in the last 7 days",
  update: function () {
    var hs = client.loom.huntstats, st = client.loom.standings;
    if (!hs || !hs.look || !hs.look.filed || !st || !st.entry) return;
    var f = hs.look.filed();
    if (!f || !f.at || f.at === L.huntNudged || Date.now() - f.at > 60000) return;
    L.huntNudged = f.at;
    if (!(f.ms > 0) || !f.players || !f.players.length) return;
    var due = L.huntTallyAdd(f, Date.now());
    for (var i = 0; i < due.length; i++) {
      var d = due[i];
      var why = d.hunts === 1 ? "hunted together in " + f.area + " for " + L.huntLen(d.ms) : "hunted together for " + L.huntLen(d.ms) + " over " + d.hunts + " hunts this week, the last in " + f.area;
      st.entry.suggest({ who: d.who, step: 1, why: why, source: "huntstats" });
    }
  }
});

// #176 defcon -> self (Ricardo): the Self tab watches what DEFCON keeps up
// at its level, every defence of the effective table with a tier >= it, as
// its own layer next to SELF WANT (never written into it). DEFCON's missing
// defences show amber, yours red; DEFCON's losses only in the tab (its
// curing puts them back); the Defences title and SELF's summary name the
// level. A defence DEFCON relaxes on purpose isn't watched at that level.
L.addLink({
  id: "defcon-self", src: "defcon", dst: "self", issue: 176,
  desc: "The Self tab watches the defences DEFCON keeps up at its level",
  answers: {
    "defences.wanted": function () { var d = client.loom.defcon; return (d && d.look && d.look.wanted) ? d.look.wanted() : undefined; }
  }
});

// #53 coffers -> standings (Ricardo): gold given to you, 5,000 or more at
// once, suggests the smallest friendly dealing (+) with the giver, to review.
// Gold from someone in your huntstats party is the split being settled, not
// a gift, so it's skipped (read from huntstats' look when it's installed).
// Gifts are kept in memory only and each is looked at once, so a reload or
// a SKIP never brings one back. A newer gift replaces that person's pending
// suggestion.
L.giftMin = 5000;
L.addLink({
  id: "coffers-standings", src: "coffers", dst: "standings", issue: 53,
  desc: "A small friendly dealing to review with whoever gives you 5,000 gold or more (party skipped, via huntstats)",
  update: function () {
    var co = client.loom.coffers, st = client.loom.standings, hs = client.loom.huntstats;
    if (!co || !co.look || !co.look.gifts || !st || !st.entry) return;
    var gifts = co.look.gifts(L.giftSeen || 0);
    if (!gifts.length) return;
    L.giftSeen = gifts[gifts.length - 1].t;
    var party = (hs && hs.look && hs.look.party) ? hs.look.party() : [];
    var inParty = {};
    for (var p = 0; p < party.length; p++) inParty[String(party[p]).toLowerCase()] = true;
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
    for (var i = 0; i < gifts.length; i++) {
      var g = gifts[i];
      if (g.amount < L.giftMin || inParty[g.who.toLowerCase()]) continue;
      st.entry.suggest({ who: g.who, step: 1, why: "gave you " + fmt(g.amount) + " gold", source: "coffers" });
    }
  }
});

// #242 room -> social, comms (Ricardo): a green leaf on newbies, players
// whose full name carries Uaithne, Ithin or Tuqad. Here reads the title
// live (room's own); Online and Comms see no titles, so they ask for the
// title someone was last seen with in a room (remembered by room).
function roomNewbie(n) { var r = client.loom.room; return (r && r.look && r.look.newbie) ? r.look.newbie(n) : undefined; }
L.addLink({
  id: "room-social", src: "room", dst: "social", issue: 242,
  desc: "A green leaf in the Online tab on people last seen with a newbie title",
  answers: { "person.newbie": roomNewbie }
});
L.addLink({
  id: "room-comms", src: "room", dst: "comms", issue: 242,
  desc: "A green leaf on newbies' names in the Comms tab",
  answers: { "person.newbie": roomNewbie }
});

// #122 social -> basher: an enemy arriving during a run makes the fight in
// progress the last one (Ricardo: it finishes, nothing new starts; you can
// always move by hand). The basher asks about each arrival.
L.addLink({
  id: "social-basher", src: "social", dst: "basher", issue: 122,
  desc: "An enemy arriving ends the basher's run after the current fight",
  answers: {
    // The enemies list itself, not look.group (that gives only the first
    // group in priority order, so family would hide an enemy).
    "person.enemy": function (n) { var s = client.loom.social; var k = String(n || "").trim().toLowerCase(); return s && s.lists && s.lists.enemies && s.lists.enemies[k] ? true : undefined; }
  }
});

// #163 basher -> room: Here shows the basher's kill order (Ricardo: as
// visual as possible what happens next): each mob's place in the queue, the
// next one, ignored types dimmed, the basher's state in the header. Answers
// room's question room.queue (arg { area }); the basher notifies loom when
// its queue or state changes, so Here redraws as mobs come and go.
L.addLink({
  id: "basher-room", src: "basher", dst: "room", issue: 163,
  desc: "Here shows the basher's kill order and state, and the mobs flagged as chasers",
  answers: {
    "room.queue": function () { var b = client.loom.basher; return b && b.look && b.look.queue ? b.look.queue() : undefined; },
    // Ricardo: a mob type flagged in the Basher tab as one that chases gets
    // an icon after its name in Here. Arg: the mob's name.
    "mob.chases": function (name) { var b = client.loom.basher; return (b && b.look && b.look.chases && b.look.chases(name)) ? true : undefined; }
  }
});

// #299 magi -> room (crystalism's until magi 0.1.0; Ricardo): the oysters
// that drop pearls and the pearls themselves stand out in Here, always, as a
// green name with a green pearl icon. Pearls answer item.flags like shrines
// and monoliths; oysters answer mob.flags, the same shape for the mobs list.
// Corpses don't count, and your target's glow still wins.
L.addLink({
  id: "magi-room", src: "magi", dst: "room", issue: 299,
  desc: "Pearl-dropping oysters and pearls shown green in Here",
  answers: {
    "item.flags": function (name) {
      var c = client.loom.magi;
      return (c && c.look && c.look.pearl && c.look.pearl(name)) ? { label: "pearl", tone: "good", icon: "\u25c9", title: "a pearl: refine it into crystals (magi)" } : undefined;
    },
    "mob.flags": function (name) {
      var c = client.loom.magi;
      return (c && c.look && c.look.pearlMob && c.look.pearlMob(name)) ? { label: "pearls", tone: "good", icon: "\u25c9", title: "drops pearls (magi)" } : undefined;
    }
  }
});

// #256 partycomms -> room (Ricardo): each mob row in Here names the party
// members whose latest report (under 30 s old) targets it, so you see who's
// on what. Answers mob.party (arg: the mob's id) -> [names], you left out.
L.addLink({
  id: "partycomms-room", src: "partycomms", dst: "room", issue: 256,
  desc: "Party members' targets shown on the mobs in Here",
  answers: {
    "mob.party": function (id) {
      var p = client.loom.partycomms;
      var a = (p && p.look && p.look.targeting) ? p.look.targeting(id) : [];
      return a.length ? a : undefined;
    }
  }
});

// Loyals (Ricardo) room -> basher: room probes each new mob once and learns
// whose loyal it is ("He is loyal to Falau."). The basher never queues or
// auto-targets someone's loyal, even when its name is active in the area.
// Answers mob.loyal (arg: the mob's id) -> the owner, or undefined.
L.addLink({
  id: "room-basher", src: "room", dst: "basher",
  desc: "The basher skips mobs that are someone's loyal (found by Here's probe)",
  answers: {
    "mob.loyal": function (id) {
      var r = client.loom.room;
      var o = (r && r.look && r.look.loyal) ? r.look.loyal(id) : undefined;
      return o ? o : undefined;
    }
  }
});

// #369 waypoints -> room (Ricardo): a room you've saved as a waypoint shows
// "⚑ <name>" on Here's exits line, where the detail tags go; the note on
// hover. Answers room.waypoint (arg: { id }) -> { name, note }.
L.addLink({
  id: "waypoints-room", src: "waypoints", dst: "room", issue: 369,
  desc: "A saved waypoint's name as a tag in Here, its note on hover",
  answers: {
    "room.waypoint": function (ctx) {
      var w = client.loom.waypoints;
      return (w && w.look && w.look.at && ctx) ? w.look.at(ctx.id) : undefined;
    }
  }
});

// #376 waypoints -> questbook: a quest's GO step whose room is a saved waypoint
// shows the waypoint's name (⚑ name) under the step. Answers questbook.waypoint
// (arg: { id }) -> { name, note }.
L.addLink({
  id: "waypoints-questbook", src: "waypoints", dst: "questbook", issue: 376,
  desc: "A quest's GO step shows the waypoint's name when its room is one",
  answers: {
    "questbook.waypoint": function (ctx) {
      var w = client.loom.waypoints;
      return (w && w.look && w.look.at && ctx) ? w.look.at(ctx.id) : undefined;
    }
  }
});

// #369 room -> waypoints (Ricardo): Here's REMEMBER is a shortcut waypoint,
// pinned at the top of the Waypoints tab with GO BACK (or REMEMBER HERE when
// nothing is remembered). Answers waypoints.remembered -> { id, name, area,
// at } or {} when nothing is remembered, plus remember/back/forget, which
// do what Here's buttons do.
L.addLink({
  id: "room-waypoints", src: "room", dst: "waypoints", issue: 369,
  desc: "Here's remembered room pinned at the top of Waypoints, with GO BACK",
  answers: {
    "waypoints.remembered": function () {
      var r = client.loom.room;
      if (!r || !r.look || !r.look.mark || !r.entry) return undefined;
      var m = r.look.mark() || {};
      return { id: m.id, name: m.name, area: m.area, at: m.at, remember: r.entry.remember, back: r.entry.back, forget: r.entry.forget };
    }
  }
});

// coffers -> shopping (Ricardo): GOAL next to Shopping's total makes the
// gold the list still needs a coffers goal, at once (the player clicked it):
// proposed under source shopping, key list, then accepted as COFFERS ACCEPT
// does (added to a goal under way, or a new goal). Answers shopping.goal ->
// set(amount, why) -> true when coffers took it.
L.addLink({
  id: "coffers-shopping", src: "coffers", dst: "shopping", issue: 0,
  desc: "GOAL next to Shopping's total makes the gold the list needs a coffers goal",
  answers: {
    "shopping.goal": function () {
      var co = client.loom.coffers;
      if (!co || !co.entry || !co.entry.propose) return undefined;
      return {
        set: function (amount, why) {
          var c2 = client.loom.coffers;
          c2.entry.withdraw("shopping", "list");
          if (!c2.entry.propose({ source: "shopping", key: "list", amount: amount, why: why })) return false;
          var P = c2.proposals || [], n = 0;
          for (var i = 0; i < P.length; i++) if (P[i].src === "shopping" && P[i].key === "list") n = i + 1;
          if (!n) return false;
          c2.args = ["accept", String(n), ""];
          run_function("coffers_cmd", [], "coffers");
          return true;
        }
      };
    }
  }
});

// #448 daily aims in the ledger (Ricardo): one small aim a day for levelling,
// one for talisman pieces and one for gold (coffers' fortune, so net of
// spending, as its own goal; added 2026-11-08), each sized to your own last 7 days (+10%, as
// huntstats' hunt goal, #39). Set at the first update of the local calendar
// day, standing (no due date). Reaching it: a lime notice, and the item goes
// until tomorrow's aim; one a day at most. A DROP'd aim comes back the next
// day. State per source in loom_aims: {day, base, to, text, said, done}, so a
// reload doesn't bring back an aim already reached today.
// #460: the item carries its progress (a small bar and "8/21" or "55%" in the
// ledger), kept current as the figure moves, and the aim is also shown in the
// source package's own tab (Level, Talismans, Coffers) through its entry.aim, unless
// it was dropped from the ledger. A goal the player set there wins.
L.aimMore = 1.1;
L.aims = {};
try { L.aims = JSON.parse(get_variable("loom_aims") || "{}") || {}; } catch (e) { L.aims = {}; }
if (typeof L.aims !== "object" || Array.isArray(L.aims)) L.aims = {};
L.aimSave = function () {
  var any = false;
  for (var k in L.aims) { if (L.aims.hasOwnProperty(k)) { any = true; break; } }
  try { if (any) set_variable("loom_aims", JSON.stringify(L.aims)); else delete_variable("loom_aims"); } catch (e) {}
};
L.aimDay = function () { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
// The ledger progress of aim S at figure cur: a count ("8/21") or a share ("55%").
L.aimProg = function (S, cur, count) {
  var of = S.to - S.base, have = Math.max(0, Math.min(of, cur - S.base));
  if (!(of > 0)) return null;
  if (count) return { have: Math.round(have), of: Math.round(of) };
  return { have: have, of: of, label: Math.floor(have / of * 100 + 1e-9) + "%" };
};
// cur: the source's figure now (null: unknown, nothing happens). make(cur)
// -> {to, text, said} for today's aim (said: the reached notice), or null
// when there's no pace to size one from. opts: { count: progress as a count,
// home: the source package (its entry shows the aim in its tab) }.
L.aimRun = function (src, cur, make, opts) {
  var lg = client.loom.ledger;
  if (!lg || !lg.entry || typeof cur !== "number" || isNaN(cur)) return;
  opts = opts || {};
  var H = opts.home && opts.home.entry && typeof opts.home.entry.aim === "function" ? opts.home : null;
  var S = L.aims[src], today = L.aimDay(), shown = true;
  if (!S || typeof S !== "object" || S.day !== today) {
    var a = make(cur);
    if (!a) {
      if (S) { lg.entry.withdraw(src, "aim", true); delete L.aims[src]; L.aimSave(); }
      if (H) H.entry.withdraw(src);
      return;
    }
    // No item standing: withdrawing ends a DROP of yesterday's, so today's
    // can be added. An unreached one standing is rewritten in place.
    if (!lg.entry.get(src, "aim")) lg.entry.withdraw(src, "aim", true);
    S = L.aims[src] = { day: today, base: cur, to: a.to, text: a.text, said: a.said, done: false };
    L.aimSave();
    shown = !!lg.entry.upsert({ source: src, key: "aim", text: a.text, progress: L.aimProg(S, cur, opts.count) });
  } else if (S.done) {
    // Reached earlier today: the tab shows it reached, unless it had been
    // dropped from the ledger by then.
    shown = !S.hid;
  } else if (cur >= S.to) {
    var standing = !!lg.entry.get(src, "aim");
    S.done = true;
    if (!standing) S.hid = true;
    L.aimSave();
    lg.entry.withdraw(src, "aim", true);
    if (standing) display_notice("[ledger] \u2713 Aim reached: " + S.said, "lime");
    shown = standing;
  } else {
    // The figure moved: the item's progress follows (the ledger skips it when
    // nothing changed). 0 back: the player dropped it, so the tab hides it too.
    shown = !!lg.entry.upsert({ source: src, key: "aim", text: S.text, progress: L.aimProg(S, cur, opts.count) });
  }
  if (H) {
    if (shown) H.entry.aim({ source: src, base: S.base, to: S.to, done: S.done });
    else H.entry.withdraw(src);
  }
};
// A daily-aim link switched off: the aim leaves the source's tab (setLink
// withdraws the ledger item). Its state is kept, so switching it on again the
// same day brings back the same aim (one a day), with its progress.
L.aimOff = function (src, home) {
  if (home && home.entry && typeof home.entry.withdraw === "function") home.entry.withdraw(src);
};

L.addLink({
  id: "levelgraph-ledger", src: "levelgraph", dst: "ledger", issue: 448,
  desc: "A daily levelling aim in the ledger, sized to your last 7 days, also shown in the Level tab",
  change: function (on) { if (!on) L.aimOff("levelgraph", client.loom.levelgraph); },
  update: function () {
    var g = client.loom.levelgraph;
    if (!g || !g.look || !g.look.progress) return;
    L.aimRun("levelgraph", g.look.progress(), function (cur) {
      var pace = g.look.pace(7);
      if (!(pace > 0)) return null;
      var gain = pace * L.aimMore, to = cur + gain, next = Math.floor(cur) + 1;
      // The next level close by (within 1.5x the aim) is the aim instead.
      if (to < next && next - cur <= gain * 1.5) to = next;
      else to = Math.ceil(to * 100 - 1e-6) / 100;
      var lvl = Math.floor(to + 1e-6), pct = Math.round((to - lvl) * 100);
      var what = "level " + lvl + (pct ? " at " + pct + "%" : "");
      return { to: to - 1e-6, text: "Reach " + what, said: what };
    }, { home: g });
  }
});

L.addLink({
  id: "talpieces-aim-ledger", src: "talpieces", dst: "ledger", issue: 448,
  source: "talpieces-aim",
  desc: "A daily talisman pieces aim in the ledger, sized to your last 7 days, also shown in the Talismans tab",
  change: function (on) { if (!on) L.aimOff("talpieces-aim", client.loom.talpieces); },
  update: function () {
    var t = client.loom.talpieces;
    if (!t || !t.look || !t.look.total) return;
    L.aimRun("talpieces-aim", t.look.total(), function (cur) {
      var pace = t.look.pace(7), left = t.look.goal() - cur;
      if (!(pace > 0) || left <= 0) return null;
      var n = Math.min(left, Math.ceil(pace * L.aimMore - 1e-6));
      var what = n + " talisman piece" + (n === 1 ? "" : "s");
      return { to: cur + n, text: "Collect " + what, said: "collected " + what };
    }, { count: true, home: t });
  }
});

L.addLink({
  id: "coffers-aim-ledger", src: "coffers", dst: "ledger", issue: 448,
  source: "coffers-aim",
  desc: "A daily gold aim in the ledger, sized to your last 7 days, also shown in the Coffers tab",
  change: function (on) { if (!on) L.aimOff("coffers-aim", client.loom.coffers); },
  update: function () {
    var c = client.loom.coffers;
    if (!c || !c.look || !c.look.wealth || !c.look.pace) return;
    var w = c.look.wealth();
    if (w === null) return;
    // Net gold (earned less spent), as coffers' own goal counts it.
    L.aimRun("coffers-aim", w, function (cur) {
      var pace = c.look.pace(7);
      if (!(pace > 0)) return null;
      // Rounded up to two significant figures: "Earn 14,000 gold", not 13,581.
      var n = Math.ceil(pace * L.aimMore - 1e-6), mag = Math.pow(10, Math.max(0, String(n).length - 2));
      n = Math.ceil(n / mag) * mag;
      var what = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " gold";
      return { to: cur + n, text: "Earn " + what, said: "earned " + what };
    }, { home: c });
  }
});

// #451 waypoints -> atlas: saved rooms as a ⚑ on the room in the Atlas map
// (Ricardo: a flag at the room's corner, name and note on hover). Answers
// atlas.waypoints -> [{ id, name, note }] (Atlas keeps the area it shows).
L.addLink({
  id: "waypoints-atlas", src: "waypoints", dst: "atlas", issue: 451,
  desc: "Saved waypoints as a flag on their room in the Atlas map",
  answers: {
    "atlas.waypoints": function () {
      var w = client.loom.waypoints;
      return (w && w.look && w.look.all) ? w.look.all() : undefined;
    }
  }
});

// atlas -> waypoints (Ricardo): with Atlas's own walking on (ATLAS WALK
// CUSTOM), a waypoint's click walks Atlas's route, as ATLAS GO does; else
// Waypoints sends the game's PATH FIND as before. Answers waypoints.walk ->
// { go(room) } only while Atlas walks its own routes.
L.addLink({
  id: "atlas-waypoints", src: "atlas", dst: "waypoints", issue: 0,
  desc: "With ATLAS WALK CUSTOM, waypoints walk Atlas's route (wormholes too, if on) instead of PATH FIND",
  answers: {
    "waypoints.walk": function () {
      var a = client.loom.atlas;
      return (a && a.ownWalk && typeof a.go == "function") ? { go: a.go } : undefined;
    }
  }
});

// atlas -> room, atlas -> questbook (Ricardo): GO BACK (Here, ROOM BACK,
// Waypoints' pinned row) and a quest's GO step walk Atlas's route too, when
// you've turned it on; otherwise PATH FIND. Same answer as waypoints.walk.
L.atlasWalk = function () {
  var a = client.loom.atlas;
  return (a && a.ownWalk && typeof a.go == "function") ? { go: a.go } : undefined;
};
L.addLink({
  id: "atlas-room", src: "atlas", dst: "room", issue: 0,
  desc: "With ATLAS WALK CUSTOM, GO BACK walks Atlas's route instead of PATH FIND",
  answers: { "room.walk": function () { return L.atlasWalk(); } }
});
L.addLink({
  id: "atlas-questbook", src: "atlas", dst: "questbook", issue: 0,
  desc: "With ATLAS WALK CUSTOM, a quest's GO step walks Atlas's route instead of PATH FIND",
  answers: { "questbook.walk": function () { return L.atlasWalk(); } }
});

// #537 atlas -> numpad_movement (Ricardo): the number pad's look key (.)
// stops a walk on Atlas's own route, then looks, an easy way to stop. Only
// the key: a typed LOOK still doesn't. Answers numpad.look -> { stop } while
// a walk is under way. (The game's PATH FIND walks aren't Atlas's to stop.)
L.addLink({
  id: "atlas-numpad", src: "atlas", dst: "numpad_movement", issue: 537,
  desc: "The number pad's look key stops walking Atlas's route",
  answers: {
    "numpad.look": function () {
      var a = client.loom.atlas;
      if (!a || !a.walk || typeof a.walkEnd != "function") return undefined;
      return { stop: function () { if (a.walk) a.walkEnd("you looked"); } };
    }
  }
});

// #451 questbook -> atlas: the followed quest's GO steps numbered on the map
// (the current one highlighted) and a marker where each quest you can start
// now begins (Ricardo). Answers atlas.quests -> questbook's look.marks().
L.addLink({
  id: "questbook-atlas", src: "questbook", dst: "atlas", issue: 451,
  desc: "The followed quest's steps and where ready quests start, on the Atlas map",
  answers: {
    "atlas.quests": function () {
      var q = client.loom.questbook;
      return (q && q.look && q.look.marks) ? q.look.marks() : undefined;
    }
  }
});

// #451 partycomms -> atlas: party members' rooms on the Atlas map, each in
// their own colour with their initial (Ricardo), from the room partycomms
// reports now carry. Answers atlas.party -> [{ name, room, colour }].
L.addLink({
  id: "partycomms-atlas", src: "partycomms", dst: "atlas", issue: 451,
  desc: "Party members as coloured circles on their rooms in the Atlas map",
  answers: {
    "atlas.party": function () {
      var p = client.loom.partycomms;
      return (p && p.look && p.look.where) ? p.look.where() : undefined;
    }
  }
});

// #491 huntstats -> chronicle: each hunt huntstats files is a line in the
// day's record ("Hunted in the Grukai Swamp for 42 min, with Oceana").
// Recorded once per hunt (keyed on when it was filed), and only a hunt filed
// in the last two hours, so installing chronicle doesn't bring in an old one.
L.addLink({
  id: "huntstats-chronicle", src: "huntstats", dst: "chronicle", issue: 491,
  desc: "Each hunt you finish, as a line in the Chronicle's record of the day",
  update: function () {
    var hs = client.loom.huntstats, cr = client.loom.chronicle;
    if (!hs || !hs.look || !hs.look.filed || !cr || !cr.entry) return;
    var f = hs.look.filed();
    if (!f || typeof f.at != "number" || Date.now() - f.at > 7200000 || !f.area) return;
    var min = Math.max(1, Math.round((Number(f.ms) || 0) / 60000));
    var who = Array.isArray(f.players) ? f.players.filter(function (p) { return p; }) : [];
    cr.entry.record({ source: "huntstats", key: String(f.at), at: f.at, text: "Hunted in " + f.area + " for " + min + " min" + (who.length ? ", with " + who.join(", ") : "") });
  }
});

// #493 standings -> chronicle: who the people in a day are to you, for its
// summary. Each person named in the day (or month) the summary covers is
// described from standings: their pronouns, your WHO for them, their band,
// and the notes of your last few dealings.
L.addLink({
  id: "standings-chronicle", src: "standings", dst: "chronicle", issue: 493,
  desc: "Who the people in a day are to you (STANDINGS WHO, band, recent notes), for its summary",
  answers: {
    "person.context": function (n) {
      var st = client.loom.standings;
      var p = st && st.look && st.look.person ? st.look.person(n) : undefined;
      if (!p) return undefined;
      var bits = [];
      if (p.pron) bits.push("pronouns " + p.pron);
      if (p.who) bits.push(p.who);
      if (p.band && p.band !== "Neutral") bits.push("standing: " + p.band);
      if (p.notes && p.notes.length) bits.push("recent dealings: " + p.notes.join(" / "));
      return bits.join("; ") || undefined;
    }
  }
});

// #493 ledger -> chronicle: what you're working towards, for the summaries.
// Your open goals, those achieved in the stretch being written (and before
// it), and open ledger items that name the people in it.
L.addLink({
  id: "ledger-chronicle", src: "ledger", dst: "chronicle", issue: 493,
  desc: "Your goals, and ledger items naming the day's people, for the Chronicle's summaries",
  answers: {
    "character.goals": function (span) {
      var lg = client.loom.ledger;
      var g = lg && lg.look && lg.look.goals ? lg.look.goals() : undefined;
      if (!g || (!g.open.length && !g.achieved.length)) return undefined;
      var out = [], now = [], before = [];
      for (var i = 0; i < g.achieved.length; i++) {
        var a = g.achieved[i];
        if (span && a.day >= span.from && a.day <= span.to) now.push(a.text + (a.when ? " (" + a.when + ")" : ""));
        else if (!span || !a.day || a.day < span.from) before.push(a.text);
      }
      if (g.open.length) out.push("What the character is working towards (their own goals): " + g.open.join("; ") + ".");
      if (now.length) out.push("Goals achieved in this time: " + now.join("; ") + ". Mark them.");
      if (before.length) out.push("Goals achieved earlier: " + before.join("; ") + ".");
      return out.join("\n");
    },
    "person.aims": function (n) {
      var lg = client.loom.ledger;
      var it = lg && lg.look && lg.look.about ? lg.look.about(n) : [];
      if (!it || !it.length) return undefined;
      var t = [];
      for (var i = 0; i < it.length && i < 3; i++) t.push(it[i].text);
      return "on the character's list: " + t.join(" / ");
    }
  }
});

// #533 huntstats -> ripples (Ricardo): damage taken per second in the
// Ripples tab, coloured as the Stats tab colours it (HUNTSTATS TANK).
L.addLink({
  id: "huntstats-ripples", src: "huntstats", dst: "ripples", issue: 533,
  desc: "Damage taken in the Ripples tab, coloured against HUNTSTATS TANK",
  answers: {
    "damage.tone": function (dps) { var h = client.loom.huntstats; return (h && h.look && h.look.tone) ? h.look.tone(dps) : undefined; }
  }
});

// #533 basher -> ripples (Ricardo): how often the basher fled, per ripple.
L.addLink({
  id: "basher-ripples", src: "basher", dst: "ripples", issue: 533,
  desc: "The basher's flees, counted per ripple in the Ripples tab",
  answers: {
    "basher.flees": function () { var b = client.loom.basher; return (b && b.look && b.look.flees) ? b.look.flees() : undefined; }
  }
});

// #573 archive -> mining (Ricardo): the clan's log as Archive keeps it,
// for Mining's stronghold dates beyond the two days its own read covers.
// Only what's newer than the last feed is asked for; Mining keeps the rest.
L.addLink({
  id: "archive-mining", src: "archive", dst: "mining", issue: 573,
  desc: "The clan log kept by Archive dates Mining's strongholds beyond two days",
  update: function () {
    var a = client.loom.archive, m = client.loom.mining;
    if (!a || !a.look || !a.look.entries || !m || !m.entry || !m.entry.history) return;
    var org = m.entry.clan();
    if (a.look.orgs().indexOf(org) < 0) return;
    a.look.entries({ org: org, since: m.entry.since("archive") }).then(function (ents) {
      var mm = client.loom.mining;
      if (ents.length && mm && mm.entry && L.linkOn("archive-mining")) mm.entry.history("archive", org, ents);
    });
  }
});
