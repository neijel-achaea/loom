// archive_setup -- run from onLoad and onInstall, and by any reflex that
// finds the namespace missing. Namespace, registry, saved settings, the
// IndexedDB store, the READLOG reader and the queue that runs it.
//
// Archive (#556) keeps the logs of your organisations (READLOG) for good.
// The game keeps 10 days; archive reads them when you log in and stores every
// entry in this browser's IndexedDB (loom_archive), where years of them fit
// (#555: 20,000 entries ~10 MB, a full scan 0.16 s). Design:
// claude/archive-design.md in the Achaea Project; docs/archive.md.
//
// The game (Ricardo, 2026-12-04):
//   READLOG <ORG>          today so far
//   READLOG <ORG> 0 <N>    the whole day N days ago, N 1-10
//   General log for the Imperial Dominion of Cyrene:
//   2026/12/03 00:05:52 - Limnos donated via transfer 4000 gold [Reason: cyrene].
//   No activity.                              (a day with nothing)
//   No such organisation, I'm afraid.         (a name it doesn't know)
// Long entries can wrap: a line inside an answer that is none of these is
// the rest of the entry before it.
//
// Stored (IndexedDB loom_archive, version 1):
//   entries { k, org, date "YYYY-MM-DD", ts "YYYY/MM/DD HH:MM:SS", text,
//             kind, who [names], at }      k = org|ts|text (|n for repeats)
//   days    { k, org, date, state "fetched"|"missed", n }   k = org|date
// Kind and who are filled by the sorting rules (#558); null and [] till then.
if (!client.loom) client.loom = {};
if (!client.loom.registry) client.loom.registry = {};
if (!client.loom.archive) client.loom.archive = {};
var A = client.loom.archive;
client.loom.registry.archive = { version: "0.4.0", keyword: "ARCHIVE", desc: "{{description}}",
  redraw: function () { run_function("archive_render", [], "archive"); },
  // #318: true while an answer to a READLOG archive sent is still coming.
  busy: function () { var a = client.loom.archive; return !!(a && a.cap); } };

A.capMs = 20000;       // an answer that never ends: given up after this
A.loginMs = 10000;     // the login queue starts this long after Char.Name
A.maxBack = 10;        // the game keeps 10 whole days
A.dayMs = 86400000;
A.dbName = "loom_archive";

// --- saved settings ---------------------------------------------------------------
A.readVar = function (name) {
  var v;
  try { v = get_variable(name); } catch (e) { v = undefined; }
  if (typeof v == "string") { try { v = JSON.parse(v); } catch (e) { v = null; } }
  return v;
};
A.readMap = function (name, ok) {
  var v = A.readVar(name), out = {};
  if (v && typeof v == "object" && !Array.isArray(v)) { for (var k in v) { if (v.hasOwnProperty(k) && ok(v[k])) out[k] = v[k]; } }
  return out;
};
A.isDate = function (s) { return typeof s == "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); };
if (!Array.isArray(A.orgs)) {
  var arO = A.readVar("archive_orgs");
  A.orgs = Array.isArray(arO) ? arO.filter(function (o) { return typeof o == "string" && /^[A-Z0-9]+$/.test(o); }) : [];
}
if (!A.ran || typeof A.ran != "object") A.ran = A.readMap("archive_ran", function (v) { return typeof v == "number" && v > 0; });
if (!A.last || typeof A.last != "object") A.last = A.readMap("archive_last", A.isDate);
if (!A.names || typeof A.names != "object") A.names = A.readMap("archive_names", function (v) { return typeof v == "string" && v.length < 120; });
// Your own short names for organisations (ARCHIVE NAME), shown in notices,
// the table and the tab in place of READLOG's word.
if (!A.labels || typeof A.labels != "object") A.labels = A.readMap("archive_labels", function (v) { return typeof v == "string" && v.length > 0 && v.length <= 24; });
if (A.auto === undefined) { var arA; try { arA = get_variable("archive_auto"); } catch (e) { arA = ""; } A.auto = arA !== "off"; }  // plain string
if (A.keep === undefined) { var arK = A.readVar("archive_keep"); A.keep = (typeof arK == "number" && arK > 0 && arK < 100000) ? Math.floor(arK) : 0; }
if (A.exported === undefined) { var arE = A.readVar("archive_export"); A.exported = (typeof arE == "number" && arE > 0) ? arE : 0; }
if (A.me === undefined) { var arMe; try { arMe = get_variable("archive_name"); } catch (e) { arMe = ""; } A.me = (typeof arMe == "string" && /^[A-Za-z]+$/.test(arMe)) ? arMe : ""; }  // plain string
// Times: as the game prints them ("game", default) or in this computer's
// time zone ("local", summer time included). archive_offset: the game
// clock's hours from UTC (Ricardo: it runs on GMT, so 0).
if (A.timeMode === undefined) { var arT; try { arT = get_variable("archive_time"); } catch (e) { arT = ""; } A.timeMode = arT === "local" ? "local" : "game"; }  // plain string
if (A.gameOffset === undefined) { var arGo = A.readVar("archive_offset"); A.gameOffset = (typeof arGo == "number" && arGo >= -14 && arGo <= 14) ? arGo : 0; }
if (A.persisted === undefined) { var arP; try { arP = get_variable("archive_persist"); } catch (e) { arP = ""; } A.persisted = (arP === "yes" || arP === "no") ? arP : ""; }
A.saveOrgs = function () { set_variable("archive_orgs", JSON.stringify(A.orgs)); };
A.saveLabels = function () { set_variable("archive_labels", JSON.stringify(A.labels)); };
A.saveRuns = function () { set_variable("archive_ran", JSON.stringify(A.ran)); set_variable("archive_last", JSON.stringify(A.last)); set_variable("archive_names", JSON.stringify(A.names)); };

// --- small helpers -----------------------------------------------------------------
A.say = function (t, c) { display_notice("[archive] " + t, c || "cyan"); };
A.paused = function () { var p; try { p = get_variable("pauseTriggers"); } catch (e) { p = ""; } return p == "on"; };
A.gag = function () { if (typeof gag_current_line == "function") gag_current_line(); };
A.cap1 = function (s) { s = String(s).toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
A.orgName = function (org) { return A.labels[org] || A.cap1(org); };
A.n = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
A.plural = function (n, w, many) { return A.n(n) + " " + (n === 1 ? w : (many || w + "s")); };
A.months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Dates are "YYYY-MM-DD" strings, worked on as UTC days.
A.toMs = function (s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); };
A.fromMs = function (ms) { var d = new Date(ms); return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2); };
A.addDays = function (s, n) { return A.fromMs(A.toMs(s) + n * A.dayMs); };
A.between = function (a, b) { return Math.round((A.toMs(b) - A.toMs(a)) / A.dayMs); };
A.localToday = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
// Nexus hands triggers the line as HTML: "Neijel &gt; FIRE REPORT" for
// "Neijel > FIRE REPORT" (Ricardo, 2026-12-05). Entries keep the plain text.
A.unent = function (t) {
  return String(t).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&(?:#0*39|apos);/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); }).replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/&amp;/g, "&");
};
// An entry's date and time as shown: { date "YYYY-MM-DD", hm "HH:MM" }.
A.when = function (ts) {
  if (A.timeMode !== "local") return { date: ts.slice(0, 10).replace(/\//g, "-"), hm: ts.slice(11, 16) };
  var ms = Date.UTC(+ts.slice(0, 4), +ts.slice(5, 7) - 1, +ts.slice(8, 10), +ts.slice(11, 13), +ts.slice(14, 16), +ts.slice(17, 19)) - A.gameOffset * 3600000;
  var d = new Date(ms), p = function (n) { return ("0" + n).slice(-2); };
  return { date: d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()), hm: p(d.getHours()) + ":" + p(d.getMinutes()) };
};
// The zone times are shown in, for the tab and ARCHIVE: "GMT+1", "CET"…
A.zoneName = function () {
  if (A.timeMode !== "local") return "game time" + (A.gameOffset ? " (UTC" + (A.gameOffset > 0 ? "+" : "") + A.gameOffset + ")" : " (GMT)");
  try {
    var parts = new Intl.DateTimeFormat(undefined, { timeZoneName: "short" }).formatToParts(new Date());
    for (var i = 0; i < parts.length; i++) if (parts[i].type === "timeZoneName") return "your time (" + parts[i].value + ")";
  } catch (e) {}
  return "your time";
};
A.short = function (s) { return (+s.slice(8, 10)) + " " + A.months[+s.slice(5, 7) - 1]; };
A.span = function (a, b) {
  if (a === b) return A.short(a);
  if (a.slice(0, 7) === b.slice(0, 7)) return (+a.slice(8, 10)) + "–" + A.short(b);
  return A.short(a) + " – " + A.short(b);
};
// The date most of an answer's entries carry: a day's log can end with a
// line just past midnight (Ricardo's sample ended 00:00:39 the next day).
A.mainDate = function (ents) {
  var c = {}, best = null;
  for (var i = 0; i < ents.length; i++) { var d = ents[i].date; c[d] = (c[d] || 0) + 1; if (!best || c[d] > c[best]) best = d; }
  return best;
};

// --- IndexedDB -----------------------------------------------------------------------
// One connection per page, opened on first use. Every caller ends in a
// .catch: a browser without IndexedDB (or refusing it) gets a notice, never
// a throw.
A.idb = function () {
  if (A.dbP) return A.dbP;
  var p = new Promise(function (res, rej) {
    if (typeof indexedDB == "undefined" || !indexedDB) { rej(new Error("this browser offers no IndexedDB")); return; }
    var r;
    try { r = indexedDB.open(A.dbName, 1); } catch (e) { rej(e); return; }
    r.onupgradeneeded = function () {
      var db = r.result;
      if (!db.objectStoreNames.contains("entries")) {
        var s = db.createObjectStore("entries", { keyPath: "k" });
        s.createIndex("org", "org");
        s.createIndex("date", "date");
        s.createIndex("kind", "kind");
        s.createIndex("who", "who", { multiEntry: true });
      }
      if (!db.objectStoreNames.contains("days")) {
        var d = db.createObjectStore("days", { keyPath: "k" });
        d.createIndex("org", "org");
        d.createIndex("date", "date");
      }
    };
    r.onsuccess = function () {
      var db = r.result;
      db.onversionchange = function () { db.close(); A.dbP = null; };
      res(db);
    };
    r.onerror = function () { rej(r.error || new Error("open failed")); };
    r.onblocked = function () { rej(new Error("the archive is held open by another tab; close it and try again")); };
  });
  A.dbP = p;
  p.catch(function () { if (A.dbP === p) A.dbP = null; });
  return p;
};
A.errText = function (e) { return (e && (e.message || e.name)) ? String(e.message || e.name) : String(e); };
A.txDone = function (tx) {
  return new Promise(function (res, rej) {
    tx.oncomplete = function () { res(); };
    tx.onerror = function () { rej(tx.error); };
    tx.onabort = function () { rej(tx.error || new Error("aborted")); };
  });
};
// Writes records; puts overwrite (day records), adds skip what's there
// (entries, missed days). Resolves to { org: number of new adds }.
A.write = function (puts, adds) {
  return A.idb().then(function (db) {
    var tx = db.transaction(["entries", "days"], "readwrite");
    var got = {};
    var i;
    for (i = 0; i < puts.length; i++) tx.objectStore(puts[i].store).put(puts[i].rec);
    for (i = 0; i < adds.length; i++) {
      (function (a) {
        // A day someone else read replaces one missed here, never one read here.
        if (a.upgrade) {
          var st = tx.objectStore(a.store), g = st.get(a.rec.k);
          g.onsuccess = function () { if (!g.result || g.result.state === "missed") { st.put(a.rec); if (g.result) got.filled = (got.filled || 0) + 1; } };
          return;
        }
        var r = tx.objectStore(a.store).add(a.rec);
        r.onsuccess = function () { if (a.store === "entries") got[a.rec.org] = (got[a.rec.org] || 0) + 1; };
        r.onerror = function (ev) { ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation(); };  // already kept
      })(adds[i]);
    }
    return A.txDone(tx).then(function () { return got; });
  });
};
// Calls each(value) for every record of a store, then resolves.
A.scan = function (store, each) {
  return A.idb().then(function (db) {
    return new Promise(function (res, rej) {
      var c = db.transaction(store).objectStore(store).openCursor();
      c.onsuccess = function () { var cur = c.result; if (!cur) { res(); return; } each(cur.value); cur.continue(); };
      c.onerror = function () { rej(c.error); };
    });
  });
};
// The record of one entry, ready to add. dup numbers repeats of the same
// line in one answer (two identical transfers in the same second).
A.entry = function (org, e, dup) {
  return { k: org + "|" + e.ts + "|" + e.text + (dup > 1 ? "|" + dup : ""), org: org, date: e.date, ts: e.ts, text: e.text, kind: null, who: [], at: Date.now() };
};
// Entries kept before 0.2.0 may hold "&gt;" and the like: once, they're
// rewritten as plain text (new key; one already there under the plain text
// just loses its twin). archive_repair = 1 once done.
A.repair = function () {
  var done; try { done = get_variable("archive_repair"); } catch (e) { done = ""; }
  if (String(done) === "1") return Promise.resolve(0);
  return A.idb().then(function (db) {
    var tx = db.transaction("entries", "readwrite"), st = tx.objectStore("entries"), fixed = 0;
    var c = st.openCursor();
    c.onsuccess = function () {
      var cur = c.result;
      if (!cur) return;
      var e = cur.value, plain = A.unent(e.text);
      if (plain !== e.text) {
        var dup = /\|(\d+)$/.exec(e.k.slice((e.org + "|" + e.ts + "|" + e.text).length));
        var nk = e.org + "|" + e.ts + "|" + plain + (dup ? "|" + dup[1] : "");
        var ne = {}; for (var f in e) if (e.hasOwnProperty(f)) ne[f] = e[f];
        ne.text = plain; ne.k = nk;
        cur.delete();
        var a = st.add(ne);
        a.onerror = function (ev) { ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation(); };
        fixed++;
      }
      cur.continue();
    };
    return A.txDone(tx).then(function () { set_variable("archive_repair", "1"); return fixed; });
  }).catch(function () { return 0; });
};
// Ask the browser to keep the archive through disk pressure (#555: storage
// is best effort until granted). Asked once; ARCHIVE PERSIST asks again.
A.askPersist = function (tell) {
  if (typeof navigator == "undefined" || !navigator.storage || typeof navigator.storage.persist != "function") {
    if (tell) A.say("this browser can't be asked to keep the archive for good; export it now and then.", "orange");
    return;
  }
  navigator.storage.persist().then(function (g) {
    A.persisted = g ? "yes" : "no";
    set_variable("archive_persist", A.persisted);
    if (tell) A.say(g ? "the browser will keep the archive even when the disk runs low." : "the browser said no (it decides by how much you use the site); the archive is kept, but export it now and then.", g ? "lime" : "orange");
  }).catch(function () {});
};
if (!A.persisted && !A.askedPersist) { A.askedPersist = true; A.askPersist(false); }

// --- reading READLOG ---------------------------------------------------------------------
A.reHead = /^General log for (?:the )?(.+):$/;
A.reEntry = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2}) - (.*)$/;
A.reNone = /^No activity\.$/;
A.reBad = /^No such organisation, I'm afraid\.$/;
// The prompt line ends an answer (as in room, #393): a standard prompt, or
// one showing health and mana as Char.Vitals last gave them. Once one has
// been seen (A.promptText), Char.Vitals no longer ends answers, since it can
// come ahead of its packet's text.
A.promptRe = /^\s*\d+h, \d+m\b/;
A.isPrompt = function (raw) {
  if (A.promptRe.test(raw)) return true;
  var hm = A.vitHM;
  if (!hm || !hm[0] || !hm[1]) return false;
  return new RegExp("(^|\\D)" + hm[0] + "(\\D|$)").test(raw) && new RegExp("(^|\\D)" + hm[1] + "(\\D|$)").test(raw);
};
if (A.cap === undefined) A.cap = null;
if (A.run === undefined) A.run = null;
// Every line, while an answer is awaited. Nothing is hidden before the
// answer's own header (or the not-an-organisation line): lines from other
// packets that arrive first stay where they are.
A.line = function (line) {
  var c = A.cap;
  if (!c) return;
  line = A.unent(line == null ? "" : line);
  // A READLOG the player typed (A.manual) is read the same way, but shown.
  var hide = c.manual ? function () {} : A.gag;
  if (!c.head) {
    if (line.trim().toLowerCase() === c.cmd) { hide(); return; }   // the command's echo
    // The prompt closing the answer before (a not-an-organisation line ends
    // its answer before its prompt comes).
    if (c.eatPrompt && A.isPrompt(line)) { c.eatPrompt = false; hide(); return; }
    if (A.reBad.test(line)) { hide(); c.bad = true; A.capEnd(); return; }
    // A typed READLOG the game answered with something else (a day past
    // what it keeps, say): a prompt before any header ends the wait, so the
    // next answer can't be taken for this one.
    if (c.manual && A.isPrompt(line)) { A.cap = null; if (A.capT) { clearTimeout(A.capT); A.capT = null; } return; }
    var h = A.reHead.exec(line);
    if (h) { hide(); c.head = true; c.name = h[1]; return; }
    return;
  }
  if (A.isPrompt(line)) { A.promptText = true; hide(); A.capEnd(); return; }
  var m = A.reEntry.exec(line);
  if (m) {
    hide();
    c.ents.push({ ts: m[1] + "/" + m[2] + "/" + m[3] + " " + m[4] + ":" + m[5] + ":" + m[6], date: m[1] + "-" + m[2] + "-" + m[3], text: m[7] });
    return;
  }
  if (A.reNone.test(line)) { hide(); c.none = true; return; }
  hide();
  // A wrapped entry's next line; blank lines are part of the answer.
  if (line.trim() && c.ents.length && !c.none) c.ents[c.ents.length - 1].text += " " + line.trim();
};
// Char.Vitals: once per packet. Ends an answer whose header was read when
// prompts aren't recognised as lines; lets a paused queue go on.
A.vitals = function () {
  if (A.cap && A.cap.head && !A.promptText) A.capEnd();
  if (!A.cap && A.run && !A.run.waiting) A.next();
};
A.capEnd = function () {
  var c = A.cap;
  A.cap = null;
  if (A.capT) { clearTimeout(A.capT); A.capT = null; }
  if (c && c.manual) { A.keepManual(c); return; }
  if (!c || !A.run) return;
  if (c.bad) {
    A.eatPrompt = true;
    A.run.bad[c.org] = true;
    A.say("no such organisation: " + c.org + ". Skipped this session; ARCHIVE REMOVE " + c.org + " to drop it.", "orange");
  } else {
    if (c.name) A.names[c.org] = c.name;
    A.run.res.push({ org: c.org, n: c.n, ents: c.ents });
    A.run.got[c.org] = (A.run.got[c.org] || 0) + 1;
  }
  A.next();
};
A.capTimeout = function () {
  A.capT = null;
  var c = A.cap;
  A.cap = null;
  if (!c || c.manual || !A.run) return;
  A.run.fail[c.org] = true;
  A.run.fails++;
  if (A.run.fails >= 3) {
    A.say("no answer to " + c.cmd + " after " + (A.capMs / 1000) + " s, three times: stopped. ARCHIVE FETCH to try again.", "orange");
    A.run.queue = [];
  } else {
    A.say("no answer to " + c.cmd + "; " + A.orgName(c.org) + " will be read again next time.", "orange");
  }
  A.next();
};

// --- the queue -----------------------------------------------------------------------------
// Per organisation: the whole days since it was last read (at most the 10
// the game keeps), oldest first, then today so far. How many days have ended
// since the last read isn't known (when the game's day turns isn't), so it
// asks for one per 24 hours since (rounded up): re-reading a day adds nothing.
A.start = function (why) {
  if (A.run) { if (why === "manual") A.say("already reading the logs (" + A.run.queue.length + " to go).", "orange"); return false; }
  if (!A.orgs.length) { if (why === "manual") A.say("no organisations to read yet: ARCHIVE ADD <org> first (the word READLOG takes, e.g. CYRENE).", "orange"); return false; }
  var now = Date.now(), q = [], want = {}, back = {};
  for (var i = 0; i < A.orgs.length; i++) {
    var org = A.orgs[i];
    var h = A.ran[org] ? (now - A.ran[org]) / 3600000 : null;
    var n = h === null ? A.maxBack : Math.min(A.maxBack, Math.max(1, Math.ceil(h / 24)));
    back[org] = n;
    for (var d = n; d >= 1; d--) q.push({ org: org, n: d });
    q.push({ org: org, n: 0 });
    want[org] = n + 1;
  }
  A.run = { at: now, why: why, queue: q, total: q.length, want: want, back: back, got: {}, res: [], bad: {}, fail: {}, fails: 0 };
  // The store is opened first: no point reading what can't be kept.
  A.run.waiting = true;
  A.idb().then(function () {
    if (!A.run) return;
    A.run.waiting = false;
    if (why === "manual" || A.run.total > 30) A.say("reading " + A.plural(A.run.total, "log") + " from " + A.plural(A.orgs.length, "organisation") + "…");
    A.next();
  }).catch(function (e) {
    A.run = null;
    A.say("can't open the archive in this browser (" + A.errText(e) + "): nothing was read.", "orange");
  });
  return true;
};
A.next = function () {
  var r = A.run;
  if (A.cap || !r || r.waiting) return;
  if (A.paused()) return;   // goes on at the next prompt once unpaused
  var it;
  while ((it = r.queue.shift()) && r.bad[it.org]) { /* skip the rest of a bad org */ }
  if (!it) { A.finish(); return; }
  var cmd = "readlog " + it.org.toLowerCase() + (it.n ? " 0 " + it.n : "");
  A.cap = { org: it.org, n: it.n, cmd: cmd, head: false, ents: [], at: Date.now(), eatPrompt: !!A.eatPrompt };
  A.eatPrompt = false;
  A.capT = setTimeout(A.capTimeout, A.capMs);
  A.send(cmd);
};
// READLOG typed by the player (the readlog alias): sent as typed and shown
// in full, and what it shows is kept too. While archive is reading by
// itself, it just goes to the game.
// Archive's own sends go out with send_command's no-expansion flag, so they
// never reach this alias; A.depth stops a loop if a Nexus ever ignored it.
A.send = function (cmd) {
  A.depth = (A.depth || 0) + 1;
  try { send_command(cmd, 1); } finally { A.depth--; }
};
A.manual = function (raw, org, n) {
  if (A.depth) { A.loopSeen = true; return; }
  if (A.run || A.cap || A.paused()) { A.send(raw); return; }
  A.cap = { manual: true, org: String(org).toUpperCase(), n: n, cmd: String(raw).trim().toLowerCase(), head: false, ents: [], at: Date.now() };
  A.capT = setTimeout(A.capTimeout, A.capMs);
  A.send(raw);
};
A.keepManual = function (c) {
  if (c.bad || !c.head) return;
  // The organisation by the header's full name when archive knows it (a
  // typed abbreviation still lands under the word in your list).
  var org = c.org;
  for (var k in A.names) { if (A.names.hasOwnProperty(k) && c.name && A.names[k] === c.name) { org = k; break; } }
  if (c.name) A.names[org] = c.name;
  if (c.ents.length && c.n !== null) A.today = A.addDays(A.mainDate(c.ents), c.n);
  var adds = [], puts = [], seen = {};
  for (var i = 0; i < c.ents.length; i++) {
    var key = c.ents[i].ts + "|" + c.ents[i].text;
    seen[key] = (seen[key] || 0) + 1;
    adds.push({ store: "entries", rec: A.entry(org, c.ents[i], seen[key]) });
  }
  // A whole past day read: it counts as read (quiet, or filling a missed day).
  if (c.n > 0) {
    var date = c.ents.length ? A.mainDate(c.ents) : (A.today ? A.addDays(A.today, -c.n) : null);
    if (date) puts.push({ store: "days", rec: { k: org + "|" + date, org: org, date: date, state: "fetched", n: c.ents.length } });
  }
  if (!adds.length && !puts.length) return;
  A.write(puts, adds).then(function (got) {
    if (got[org]) A.say("kept " + A.n(got[org]) + " new from " + A.orgName(org) + (A.orgs.indexOf(org) < 0 ? " (not in your list: ARCHIVE ADD " + org + " to read it at login)" : "") + ".");
    A.notify();
  }).catch(function (e) { A.say("couldn't keep that log (" + A.errText(e) + ").", "orange"); });
};
A.stop = function () {
  if (A.capT) { clearTimeout(A.capT); A.capT = null; }
  if (A.loginT) { clearTimeout(A.loginT); A.loginT = null; }
  A.cap = null;
  A.run = null;
};
// The queue is done: work out the dates, keep it all in one transaction,
// tell the player.
A.finish = function () {
  var r = A.run;
  A.run = null;
  if (!r) return;
  // The game's today: each answer with entries says which day it was
  // (its main date + how many days back); the most common answer wins.
  var votes = {}, today = null, i, j;
  for (i = 0; i < r.res.length; i++) {
    if (!r.res[i].ents.length) continue;
    var t = A.addDays(A.mainDate(r.res[i].ents), r.res[i].n);
    votes[t] = (votes[t] || 0) + 1;
    if (!today || votes[t] > votes[today]) today = t;
  }
  if (!today) today = A.localToday();
  A.today = today;
  var puts = [], adds = [], oldest = {}, quiet = {};
  for (i = 0; i < r.res.length; i++) {
    var x = r.res[i], seen = {};
    for (j = 0; j < x.ents.length; j++) {
      var key = x.ents[j].ts + "|" + x.ents[j].text;
      seen[key] = (seen[key] || 0) + 1;
      adds.push({ store: "entries", rec: A.entry(x.org, x.ents[j], seen[key]) });
    }
    if (x.n > 0) {
      var date = x.ents.length ? A.mainDate(x.ents) : A.addDays(today, -x.n);
      puts.push({ store: "days", rec: { k: x.org + "|" + date, org: x.org, date: date, state: "fetched", n: x.ents.length } });
      if (!oldest[x.org] || date < oldest[x.org]) oldest[x.org] = date;
    }
    if (!x.ents.length) quiet[x.org] = (quiet[x.org] || 0) + 1;
  }
  // Days between the last one kept and the oldest the game still had: gone.
  var missed = {};
  for (var org in oldest) {
    if (!oldest.hasOwnProperty(org) || r.back[org] < A.maxBack || !A.last[org]) continue;
    var from = A.addDays(A.last[org], 1), to = A.addDays(oldest[org], -1);
    if (from > to) continue;
    missed[org] = [from, to];
    for (var dd = from; dd <= to; dd = A.addDays(dd, 1)) adds.push({ store: "days", rec: { k: org + "|" + dd, org: org, date: dd, state: "missed", n: 0 } });
  }
  A.write(puts, adds).then(function (got) {
    // Organisations read in full are done up to yesterday.
    var done = 0;
    for (var o in r.want) {
      if (!r.want.hasOwnProperty(o) || r.bad[o] || r.fail[o] || r.got[o] !== r.want[o]) continue;
      A.ran[o] = r.at;
      A.last[o] = A.addDays(today, -1);
      done++;
    }
    A.saveRuns();
    A.lastRun = { at: Date.now(), why: r.why, today: today, got: got, read: r.res.length, total: r.total };
    A.report(r, got, missed);
    if (A.keep) A.prune(today);
    A.notify();
  }).catch(function (e) {
    A.say("couldn't keep what was read (" + A.errText(e) + "); it'll be read again next time.", "orange");
  });
};
A.report = function (r, got, missed) {
  var parts = [], total = 0, still = [];
  for (var i = 0; i < A.orgs.length; i++) {
    var o = A.orgs[i];
    if (r.bad[o] || !r.want[o]) continue;
    if (got[o]) { parts.push(A.orgName(o) + " " + A.n(got[o])); total += got[o]; } else still.push(A.orgName(o));
  }
  var from = still.length <= 3 ? still.join(", ").replace(/, ([^,]*)$/, " or $1") : A.plural(still.length, "organisation");
  if (total) A.say(A.n(total) + " new: " + parts.join(", ") + "." + (still.length ? " Nothing new from " + (still.length <= 3 ? from : A.plural(still.length, "other")) + "." : ""));
  else if (r.why === "manual" || r.res.length) A.say("nothing new" + (still.length ? " from " + from : "") + ".");
  // Missed days, grouped where several organisations lost the same days.
  var bySpan = {};
  for (var m in missed) {
    if (!missed.hasOwnProperty(m)) continue;
    var key = missed[m][0] + "|" + missed[m][1];
    if (!bySpan[key]) bySpan[key] = [];
    bySpan[key].push(A.orgName(m));
  }
  for (var s in bySpan) {
    if (!bySpan.hasOwnProperty(s)) continue;
    var ab = s.split("|"), n = A.between(ab[0], ab[1]) + 1;
    A.say(A.plural(n, "day") + " missed for " + (bySpan[s].length === A.orgs.length && A.orgs.length > 1 ? "every organisation" : bySpan[s].join(", ")) + " (" + A.span(ab[0], ab[1]) + "): older than the game keeps.", "orange");
  }
};
// ARCHIVE KEEP: entries and days older than that many days are let go.
A.prune = function (today) {
  var cut = A.addDays(today, -A.keep), gone = 0;
  return A.idb().then(function (db) {
    var tx = db.transaction(["entries", "days"], "readwrite");
    ["entries", "days"].forEach(function (st) {
      var c = tx.objectStore(st).index("date").openCursor(IDBKeyRange.upperBound(cut, true));
      c.onsuccess = function () { var cur = c.result; if (!cur) return; if (st === "entries") gone++; cur.delete(); cur.continue(); };
    });
    return A.txDone(tx).then(function () { if (gone) A.say("let go of " + A.plural(gone, "entry", "entries") + " older than " + A.short(cut) + " (ARCHIVE KEEP " + A.keep + ")."); });
  }).catch(function (e) { A.say("couldn't let old entries go (" + A.errText(e) + ").", "orange"); });
};
// Tells loom and the tab that the archive changed.
A.notify = function () {
  A.reload();
  if (client.loom && typeof client.loom.notify == "function") { try { client.loom.notify("archive"); } catch (e) {} }
};

// --- look: what other packages may read (#559) -----------------------------------
// Read only, through loom's links. Entries come as the game printed them:
// ts "YYYY/MM/DD HH:MM:SS" in the game's clock (GMT), text "Name > words"
// for a written line. Promises, since IndexedDB answers later; a browser
// without it resolves to an empty list, never rejects.
A.tsOf = function (v) {
  if (v === undefined || v === null || v === "") return "";
  if (typeof v == "number") {
    var d = new Date(v), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getUTCFullYear() + "/" + p(d.getUTCMonth() + 1) + "/" + p(d.getUTCDate()) + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds());
  }
  return String(v);
};
A.look = {
  // The organisations read (the words READLOG takes, upper case).
  orgs: function () { return A.orgs.slice(); },
  // q: { org, since, until, kind, limit }. since/until: ms (GMT) or a ts
  // string; since is exclusive, until inclusive. Oldest first; limit keeps
  // the newest that many. -> Promise of [{ org, ts, date, text, kind, who }]
  entries: function (q) {
    q = (q && typeof q == "object") ? q : {};
    var org = q.org ? String(q.org).toUpperCase() : "";
    var since = A.tsOf(q.since), until = A.tsOf(q.until), kind = q.kind || "";
    var limit = (q.limit > 0) ? Math.floor(q.limit) : 0;
    var from = since ? since.slice(0, 10).replace(/\//g, "-") : "";
    var out = [];
    return A.idb().then(function (db) {
      return new Promise(function (res, rej) {
        var idx = db.transaction("entries").objectStore("entries").index("date");
        var c = idx.openCursor(from ? IDBKeyRange.lowerBound(from) : null);
        c.onsuccess = function () {
          var cur = c.result;
          if (!cur) { res(); return; }
          var e = cur.value;
          if ((!org || e.org === org) && (!since || e.ts > since) && (!until || e.ts <= until) && (!kind || e.kind === kind))
            out.push({ org: e.org, ts: e.ts, date: e.date, text: e.text, kind: e.kind || null, who: (e.who || []).slice() });
          cur.continue();
        };
        c.onerror = function () { rej(c.error); };
      });
    }).then(function () {
      out.sort(function (a, b) { return a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0; });
      return limit && out.length > limit ? out.slice(out.length - limit) : out;
    }).catch(function () { return []; });
  }
};

// --- the tab (#557) ----------------------------------------------------------------------
// What the tab shows: filters, a page of 200, the strip open or folded
// (archive_strip, open on a new install: Ricardo).
A.pageSize = 200;
if (!A.view || typeof A.view != "object") A.view = { org: "all", kind: "all", q: "", page: 1 };
if (A.stripClosed === undefined) { var arS; try { arS = get_variable("archive_strip"); } catch (e) { arS = ""; } A.stripClosed = arS === "closed"; }
if (A.tab === undefined) A.tab = null;
// One pass over every entry (newest first, by the date index) and the day
// records: totals, the strip's counts, and the page of entries that match.
// #555: a scan of 20,000 takes 0.16 s. Draws when done; a change asked for
// meanwhile runs once more after.
A.reload = function () {
  if (A.loading) { A.reloadAgain = true; return; }
  A.loading = true;
  A.reloadAgain = false;
  var after = A.afterLoad;   // ARCHIVE SEARCH's notice, for this load's view
  A.afterLoad = null;
  var v = A.view, q = String(v.q || "").toLowerCase(), lim = v.page * A.pageSize;
  var today = A.today || A.localToday(), from = A.addDays(today, -13);
  var d = { today: today, total: 0, bytes: 0, first: null, match: 0, rows: [], cells: {}, kinds: 0, days: {}, quiet: {}, orgCount: {} };
  var lastDate = null;
  var done = function (err) {
    A.loading = false;
    if (err) { A.tab = null; A.tabError = "Can't open the archive in this browser (" + A.errText(err) + ")."; }
    else { A.tab = d; A.tabError = ""; if (after) after(d); }
    run_function("archive_render", [], "archive");
    if (A.reloadAgain) A.reload();
  };
  A.idb().then(function (db) {
    return new Promise(function (res, rej) {
      var c = db.transaction("entries").objectStore("entries").index("date").openCursor(null, "prev");
      c.onsuccess = function () {
        var cur = c.result;
        if (!cur) { res(); return; }
        var e = cur.value;
        d.total++;
        d.bytes += (e.text ? e.text.length : 0) + 60;
        d.orgCount[e.org] = (d.orgCount[e.org] || 0) + 1;
        if (!d.first || e.date < d.first) d.first = e.date;
        if (e.date >= from) d.cells[e.org + "|" + e.date] = (d.cells[e.org + "|" + e.date] || 0) + 1;
        if (e.kind) d.kinds++;
        if ((v.org === "all" || e.org === v.org) && (v.kind === "all" || e.kind === v.kind) &&
            (!q || String(e.text).toLowerCase().indexOf(q) >= 0 || A.orgName(e.org).toLowerCase().indexOf(q) >= 0)) {
          d.match++;
          // Within a date the index runs by organisation, not time: the
          // page takes whole days, sorted afterwards.
          if (d.rows.length < lim || e.date === lastDate) { d.rows.push(e); lastDate = e.date; }
        }
        cur.continue();
      };
      c.onerror = function () { rej(c.error); };
    }).then(function () {
      return new Promise(function (res, rej) {
        var r = db.transaction("days").objectStore("days").getAll();
        r.onsuccess = function () {
          var all = r.result || [];
          for (var i = 0; i < all.length; i++) {
            var x = all[i];
            if (x.date >= from) d.days[x.org + "|" + x.date] = x;
            if (x.state === "fetched" && !x.n) d.quiet[x.date] = (d.quiet[x.date] || 0) + 1;
          }
          res();
        };
        r.onerror = function () { rej(r.error); };
      });
    });
  }).then(function () {
    d.rows.sort(function (a, b) { return a.ts < b.ts ? 1 : (a.ts > b.ts ? -1 : (a.org < b.org ? -1 : 1)); });
    done(null);
  }).catch(done);
};
A.setTime = function (mode, offset) {
  if (mode) { A.timeMode = mode; set_variable("archive_time", mode); }
  if (typeof offset == "number") { A.gameOffset = offset; set_variable("archive_offset", JSON.stringify(offset)); }
  A.say("times shown in " + A.zoneName() + ".", "lime");
  run_function("archive_render", [], "archive");
};
A.setView = function (k, val) {
  A.view[k] = val;
  if (k !== "page") A.view.page = 1;
  A.reload();
};
A.fold = function () {
  A.stripClosed = !A.stripClosed;
  set_variable("archive_strip", A.stripClosed ? "closed" : "open");
  try { document.body.classList.toggle("loom-ar-fold", A.stripClosed); } catch (e) {}
};
// The tab's controls call these (inline handlers, as chronicle's and atlas's).
// The tab's dropdowns: open/closed is a body class, so Nexus redrawing the
// tab from its HTML (it does when output arrives) leaves a list open.
A.menu = function (id) {
  try {
    var b = document.body.classList, open = b.contains("loom-ar-open-" + id);
    b.remove("loom-ar-open-org"); b.remove("loom-ar-open-kind");
    if (!open) b.add("loom-ar-open-" + id);
  } catch (e) {}
};
A.menuClose = function () { try { document.body.classList.remove("loom-ar-open-org"); document.body.classList.remove("loom-ar-open-kind"); } catch (e) {} };
// A click anywhere else closes an open list.
try {
  if (!window.loomArchiveClick) {
    window.loomArchiveClick = true;
    document.addEventListener("mousedown", function (ev) {
      var t = ev.target;
      while (t && t !== document.body) { if (t.classList && (t.classList.contains("ar-dd") || t.classList.contains("ar-menu"))) return; t = t.parentNode; }
      if (client.loom && client.loom.archive && client.loom.archive.menuClose) client.loom.archive.menuClose();
    }, true);
  }
} catch (e) {}
// The search is typed in the game's input line: put "archive search <what's
// searched now>" there, ready to edit (as comms puts a tell there).
A.input = function () {
  var ids = ["userinput", "user_input", "input", "command_input"];
  for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && (e.tagName === "TEXTAREA" || e.tagName === "INPUT")) return e; }
  var all = document.querySelectorAll("textarea, input[type=text], input:not([type])");
  for (var j = 0; j < all.length; j++) { if (all[j].offsetParent !== null && !(all[j].closest && all[j].closest("#loom-archive"))) return all[j]; }
  return null;
};
A.typeSearch = function () {
  var inp = A.input(), v = "archive search " + (A.view.q || "");
  if (!inp) { A.say("type ARCHIVE SEARCH <text> to search.", "cyan"); return; }
  try {
    var desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value");
    if (desc && desc.set) desc.set.call(inp, v); else inp.value = v;
  } catch (e) { inp.value = v; }
  try { inp.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
  try { inp.focus(); inp.setSelectionRange(v.length, v.length); } catch (e) {}
};
window.loomArchive = {
  menu: function (id) { var a = client.loom && client.loom.archive; if (a) a.menu(String(id)); },
  type: function () { var a = client.loom && client.loom.archive; if (a) a.typeSearch(); },
  org: function (v) { var a = client.loom && client.loom.archive; if (a) { a.menuClose(); a.setView("org", String(v)); } },
  kind: function (v) { var a = client.loom && client.loom.archive; if (a) { a.menuClose(); a.setView("kind", String(v)); } },
  find: function (v) { var a = client.loom && client.loom.archive; if (a && String(v).trim() !== a.view.q) a.setView("q", String(v).trim()); },
  more: function () { var a = client.loom && client.loom.archive; if (a) a.setView("page", a.view.page + 1); },
  fold: function () { var a = client.loom && client.loom.archive; if (a) a.fold(); },
  time: function () { var a = client.loom && client.loom.archive; if (a) a.setTime(a.timeMode === "local" ? "game" : "local"); },
  exp: function () { var a = client.loom && client.loom.archive; if (a) a.exportAll("json", a.view.org !== "all" ? a.view.org : null); },
  imp: function () { var a = client.loom && client.loom.archive; if (a && !a.pickFile()) a.say("the browser wouldn't open a file picker here.", "orange"); }
};

// --- export and import ------------------------------------------------------------------
A.stamp = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
A.download = function (text, type, name) {
  try {
    var blob = new Blob([text], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return true;
  } catch (e) { return false; }
};
A.csvCell = function (s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
// org: only that organisation (to share with another member who missed
// some days: their IMPORT fills the gaps, nothing doubled).
A.exportAll = function (fmt, org) {
  var ents = [], days = [];
  return A.scan("entries", function (v) { if (!org || v.org === org) ents.push(v); }).then(function () {
    return A.scan("days", function (v) { if (!org || v.org === org) days.push(v); });
  }).then(function () {
    ents.sort(function (a, b) { return a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : (a.org < b.org ? -1 : 1); });
    if (org && !ents.length && !days.length) { A.say("nothing kept for " + A.orgName(org) + ".", "orange"); return; }
    var name = "archive-" + (org ? org.toLowerCase() + "-" : "") + A.stamp(), ok;
    if (fmt === "csv") {
      var rows = ["date,time,org,kind,text"];
      for (var i = 0; i < ents.length; i++) rows.push([ents[i].date, ents[i].ts.slice(11), ents[i].org, ents[i].kind || "", ents[i].text].map(A.csvCell).join(","));
      ok = A.download(rows.join("\n") + "\n", "text/csv", name + ".csv");
    } else {
      var nm = {};
      for (var nk in A.names) if (A.names.hasOwnProperty(nk) && (!org || nk === org)) nm[nk] = A.names[nk];
      var data = { format: "loom-archive", version: 1, exported: new Date().toISOString(), names: nm, org: org || null,
        entries: ents.map(function (e) { return { org: e.org, ts: e.ts, text: e.text, kind: e.kind || null, who: e.who || [] }; }),
        days: days.map(function (d) { return { org: d.org, date: d.date, state: d.state, n: d.n }; }) };
      ok = A.download(JSON.stringify(data), "application/json", name + ".json");
    }
    if (!ok) { A.say("the browser refused the download.", "orange"); return; }
    // Only a whole export counts as the backup.
    if (fmt !== "csv" && !org) { A.exported = Date.now(); set_variable("archive_export", JSON.stringify(A.exported)); }
    A.say("exported " + A.plural(ents.length, "entry", "entries") + (org ? " of " + A.orgName(org) : "") + " as " +
      (fmt === "csv" ? "CSV (for reading; JSON is what ARCHIVE IMPORT takes back)." : (org ? "JSON: another member's ARCHIVE IMPORT adds what they're missing." : "JSON, a full backup.")), "lime");
  }).catch(function (e) { A.say("couldn't export (" + A.errText(e) + ").", "orange"); });
};
// Turns pasted or saved log text (raw READLOG output, or a Nexus HTML log)
// into { org: [entries] }. Headers name the organisation in full; one seen
// in a READLOG answer before maps back to its word.
A.parseText = function (text) {
  text = String(text).replace(/<br\s*\/?>/gi, "\n").replace(/<\/div>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  var full = {};
  for (var k in A.names) { if (A.names.hasOwnProperty(k)) full[A.names[k].toLowerCase()] = k; }
  var out = {}, org = null, last = null, lines = text.split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    // A Nexus log puts a timestamp before each line.
    var line = lines[i].replace(/^\d{2}:\d{2}:\d{2}\.\d{3}\s+/, "").replace(/\s+$/, "");
    var h = A.reHead.exec(line);
    if (h) { org = full[h[1].toLowerCase()] || h[1].toUpperCase().replace(/[^A-Z0-9]+/g, ""); if (!out[org]) out[org] = []; last = null; continue; }
    if (!org) continue;
    var m = A.reEntry.exec(line);
    if (m) { last = { ts: m[1] + "/" + m[2] + "/" + m[3] + " " + m[4] + ":" + m[5] + ":" + m[6], date: m[1] + "-" + m[2] + "-" + m[3], text: m[7] }; out[org].push(last); continue; }
    if (!line.trim() || A.reNone.test(line) || A.isPrompt(line)) { last = null; continue; }
    if (last) last.text += " " + line.trim();
    else org = null;   // something else: the log is over
  }
  return out;
};
A.importText = function (text, label) {
  var data = null;
  try { data = JSON.parse(text); } catch (e) { data = null; }
  var adds = [], orgs = {}, n = 0, i;
  if (data && typeof data == "object" && data.format === "loom-archive") {
    var es = Array.isArray(data.entries) ? data.entries : [], seen = {};
    for (i = 0; i < es.length; i++) {
      var e = es[i];
      if (!e || typeof e.org != "string" || typeof e.ts != "string" || typeof e.text != "string" || !/^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2}$/.test(e.ts)) continue;
      var key = e.org + "|" + e.ts + "|" + e.text;
      seen[key] = (seen[key] || 0) + 1;
      var rec = A.entry(e.org, { ts: e.ts, date: e.ts.slice(0, 10).replace(/\//g, "-"), text: e.text }, seen[key]);
      if (typeof e.kind == "string") rec.kind = e.kind;
      if (Array.isArray(e.who)) rec.who = e.who.filter(function (w) { return typeof w == "string"; });
      adds.push({ store: "entries", rec: rec });
      orgs[e.org] = 1;
    }
    var ds = Array.isArray(data.days) ? data.days : [];
    for (i = 0; i < ds.length; i++) {
      var d = ds[i];
      if (d && typeof d.org == "string" && A.isDate(d.date) && (d.state === "fetched" || d.state === "missed")) adds.push({ store: "days", upgrade: d.state === "fetched", rec: { k: d.org + "|" + d.date, org: d.org, date: d.date, state: d.state, n: typeof d.n == "number" ? d.n : 0 } });
    }
    if (data.names && typeof data.names == "object") { for (var nk in data.names) { if (data.names.hasOwnProperty(nk) && typeof data.names[nk] == "string" && !A.names[nk]) A.names[nk] = data.names[nk]; } A.saveRuns(); }
  } else {
    var byOrg = A.parseText(text);
    for (var o in byOrg) {
      if (!byOrg.hasOwnProperty(o)) continue;
      var sn = {};
      for (i = 0; i < byOrg[o].length; i++) {
        var k2 = byOrg[o][i].ts + "|" + byOrg[o][i].text;
        sn[k2] = (sn[k2] || 0) + 1;
        adds.push({ store: "entries", rec: A.entry(o, byOrg[o][i], sn[k2]) });
      }
      if (byOrg[o].length) orgs[o] = 1;
    }
  }
  for (i = 0; i < adds.length; i++) if (adds[i].store === "entries") n++;
  if (!n) { A.say("nothing to import in " + label + ": it's neither an archive export nor READLOG output.", "orange"); return Promise.resolve(); }
  return A.write([], adds).then(function (got) {
    var parts = [], total = 0;
    for (var g in got) { if (got.hasOwnProperty(g) && g !== "filled") { parts.push(A.orgName(g) + " " + A.n(got[g])); total += got[g]; } }
    var unknown = Object.keys(orgs).filter(function (x) { return A.orgs.indexOf(x) < 0; });
    A.say("imported " + label + ": " + A.n(total) + " new of " + A.n(n) + (parts.length ? " (" + parts.join(", ") + ")" : "") + "." + (got.filled ? " " + A.plural(got.filled, "missed day") + " filled in." : "") +
      (unknown.length ? " Not in your list: " + unknown.join(", ") + " (kept under that name)." : ""), total ? "lime" : "cyan");
    A.notify();
  }).catch(function (e) { A.say("couldn't import (" + A.errText(e) + ").", "orange"); });
};
// Opens the browser's file picker; the typed command is the click it needs.
A.pickFile = function () {
  try {
    var inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,.txt,.log,.html,.htm";
    inp.style.display = "none";
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      inp.remove();
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { A.importText(String(rd.result || ""), f.name); };
      rd.onerror = function () { A.say("couldn't read " + f.name + ".", "orange"); };
      rd.readAsText(f);
    };
    document.body.appendChild(inp);
    inp.click();
    return true;
  } catch (e) { return false; }
};

// --- status ----------------------------------------------------------------------------
// The ARCHIVE table: one scan of each store.
A.status = function () {
  var per = {}, total = 0, bytes = 0, first = null;
  function row(o) { if (!per[o]) per[o] = { n: 0, quiet: 0, missed: 0, last: null }; return per[o]; }
  for (var i = 0; i < A.orgs.length; i++) row(A.orgs[i]);
  return A.scan("entries", function (v) {
    var r = row(v.org); r.n++; total++;
    bytes += (v.text ? v.text.length : 0) + 60;
    if (!first || v.date < first) first = v.date;
    if (!r.last || v.date > r.last) r.last = v.date;
  }).then(function () {
    return A.scan("days", function (d) {
      var r = row(d.org);
      if (d.state === "missed") r.missed++;
      else if (!d.n) r.quiet++;
      if (d.state === "fetched" && (!r.last || d.date > r.last)) r.last = d.date;
    });
  }).then(function () {
    var orgs = A.orgs.slice();
    for (var o in per) { if (per.hasOwnProperty(o) && orgs.indexOf(o) < 0) orgs.push(o); }
    var pad = function (s, w, right) { s = String(s); while (s.length < w) s = right ? " " + s : s + " "; return s; };
    var lines = [];
    var size = bytes > 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
    lines.push("ARCHIVE  " + A.plural(A.orgs.length, "org") + " · " + A.plural(total, "entry", "entries") + " · " + size + (first ? " · since " + A.short(first) + " " + first.slice(0, 4) : ""));
    lines.push("         auto " + (A.auto ? "on" : "off") + " · keep " + (A.keep ? A.keep + " days" : "all") + " · " +
      (A.lastRun ? "last read " + new Date(A.lastRun.at).toTimeString().slice(0, 5) : "not read this session") +
      " · times: " + A.zoneName() + " · persistent storage: " + (A.persisted || "unknown") + (A.persisted === "yes" ? "" : " (ARCHIVE PERSIST)"));
    lines.push("");
    lines.push(" " + pad("org", 15) + pad("last day", 11) + pad("entries", 8, true) + pad("quiet", 8, true) + pad("missed", 8, true));
    for (var j = 0; j < orgs.length; j++) {
      var r = per[orgs[j]] || { n: 0, quiet: 0, missed: 0, last: null };
      var listed = A.orgs.indexOf(orgs[j]) >= 0;
      lines.push(" " + pad(A.orgName(orgs[j]) + (listed ? "" : " (old)"), 15) + pad(r.last ? A.short(r.last) : "-", 11) + pad(A.n(r.n), 8, true) + pad(r.quiet, 8, true) + pad(r.missed, 8, true));
    }
    if (!orgs.length) lines.push(" (none yet: ARCHIVE ADD <org>)");
    lines.push("");
    var age = A.exported ? Math.floor((Date.now() - A.exported) / A.dayMs) : -1;
    lines.push(" Last export: " + (A.exported ? (age === 0 ? "today" : A.plural(age, "day") + " ago") : "never") + ".");
    var warn = total > 0 && (age < 0 || age > 30);
    var esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    if (typeof nexusclient != "undefined" && nexusclient && typeof nexusclient.add_html_line == "function") {
      var html = lines.map(esc).join("\n") + (warn ? '  <span style="color:#e0913f">ARCHIVE EXPORT keeps a copy outside the browser.</span>' : "");
      nexusclient.add_html_line('<span style="font-family:\'Courier New\',monospace;white-space:pre;color:#9fc9c9">' + html + '</span>');
    } else {
      for (var k = 0; k < lines.length; k++) if (lines[k]) display_notice(lines[k], "cyan");
      if (warn) A.say("ARCHIVE EXPORT keeps a copy outside the browser.", "orange");
    }
  }).catch(function (e) { A.say("can't open the archive in this browser (" + A.errText(e) + ").", "orange"); });
};
// Throws the whole store away (ARCHIVE WIPE CONFIRM).
A.wipe = function () {
  A.stop();
  var go = function () {
    return new Promise(function (res, rej) {
      if (typeof indexedDB == "undefined" || !indexedDB) { rej(new Error("this browser offers no IndexedDB")); return; }
      var r = indexedDB.deleteDatabase(A.dbName);
      r.onsuccess = function () { res(); };
      r.onerror = function () { rej(r.error); };
      r.onblocked = function () { res(); };
    });
  };
  var p = A.dbP;
  A.dbP = null;
  return (p ? p.then(function (db) { db.close(); }, function () {}) : Promise.resolve()).then(go).then(function () {
    A.ran = {}; A.last = {};
    A.saveRuns();
    A.say("the archive is empty. Your organisations and settings are kept; the next read starts from the 10 days the game keeps.", "lime");
    A.notify();
  }).catch(function (e) { A.say("couldn't empty the archive (" + A.errText(e) + ").", "orange"); });
};
