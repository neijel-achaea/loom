// archive_gmcp -- the work behind onGMCP, as a function made once per load
// (client.loom.hooks.archive.gmcp): onGMCP runs on every message, so the
// script itself stays short (#136). Run from onLoad and onInstall.
//   Char.Name    you've logged in: the logs are read a little later (AUTO),
//                at every login, not only the page's first; on a fresh page
//                (packages load after login) the first Char.Vitals instead
//   Char.Name, Char.Status  your name (yellow in the tab)
//   Char.Vitals  once per packet: health and mana (to know the prompt line),
//                ends an answer when prompts aren't recognised, and lets a
//                paused queue go on
if (!client.loom) client.loom = {};
if (!client.loom.hooks) client.loom.hooks = {};
if (!client.loom.hooks.archive) client.loom.hooks.archive = {};
client.loom.hooks.archive.gmcp = function (args) {
  var m = args && args.gmcp_method;
  if (m !== "Char.Vitals" && m !== "Char.Name" && m !== "Char.Status") return;
  if (!client.loom.archive || !client.loom.archive.line) run_function("archive_setup", [], "archive");
  var A = client.loom.archive;
  var raw = args.gmcp_args;
  if (typeof raw == "string") { try { raw = JSON.parse(raw); } catch (e) { raw = null; } }
  var g = (raw && typeof raw == "object") ? raw : {};
  if (m === "Char.Vitals") {
    if (g.hp !== undefined && g.mp !== undefined) A.vitHM = [String(g.hp).replace(/\D/g, ""), String(g.mp).replace(/\D/g, "")];
    A.vitals();
  } else if (g.name && String(g.name).split(/\s+/)[0] !== A.me) {
    // Your name, for the tab (in yellow); kept for a reimport mid-session.
    A.me = String(g.name).split(/\s+/)[0];
    set_variable("archive_name", A.me);
    if (A.tab) run_function("archive_render", [], "archive");
  }
  // Every login reads, a fresh page or logging in again in the same one
  // (Ricardo: a second login in the same page read nothing while this was
  // once per page). A Char.Name within 10 minutes of the last login read
  // (the game sending it twice) doesn't read again.
  // On a fresh page the packages load after login (Char.Name already gone,
  // Ricardo 12-07: no read at login): the first prompt stands in for it.
  var login = (m === "Char.Name" && g.name) || (m === "Char.Vitals" && A.pendingLogin);
  if (m === "Char.Vitals") A.pendingLogin = false;
  if (login && A.auto && A.orgs.length && !A.loginT && !A.run &&
      !(A.loginAt && Date.now() - A.loginAt < 600000)) {
    A.loginAt = Date.now();
    A.loginT = setTimeout(function () { var a = client.loom.archive; if (!a) return; a.loginT = null; a.start("login"); }, A.loginMs);
  }
};
