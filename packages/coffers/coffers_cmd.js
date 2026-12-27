// COFFERS <sub> <p1> <p2>. The alias stores the words in CO.args,
// since run_function cannot pass parameters.
if (!client.loom || !client.loom.coffers || !client.loom.coffers.f) run_function("coffers_setup", [], "coffers");
var CO = client.loom.coffers;
var F = CO.f;
var A = CO.args || [];
var c = A[0] || "";
var p1 = A[1] || "";
var p2 = A[2] || "";
var now = Math.floor(new Date().getTime() / 1000);

function say(t, col) { display_notice("[coffers] " + t, col || "cyan"); }
function plain(t) { display_notice(t, "white"); }
function save(name, val) { try { set_variable(name, val); } catch (e) {} }
function amt(s) {
  var m = /^(\d+(?:\.\d+)?)([km]?)$/.exec(s);
  if (!m) { return -1; }
  var v = parseFloat(m[1]);
  if (m[2] === "k") { v *= 1000; }
  if (m[2] === "m") { v *= 1000000; }
  return Math.round(v);
}
function lpad(s, n) { s = String(s); while (s.length < n) { s = " " + s; } return s; }
function rpad(s, n) { s = String(s); while (s.length < n) { s = s + " "; } return s; }
function render() { run_function("coffers_render", [], "coffers"); }
// Set the goal: earn ga from the current fortune. src is the package that
// proposed it ("" when set by hand); replaced, the goal it replaces.
function setGoal(ga, src, replaced) {
  var gw = curWealth();
  if (!gw) { say("no reading of your purse yet, so there is nothing to count from. Try again after the next prompt.", "orange"); return false; }
  CO.goal = ga;
  CO.goalBase = gw[0] + gw[1];
  CO.goalT = now;
  CO.goalDone = false;
  CO.goalSrc = src || "";
  save("coffers_goal", String(ga)); save("coffers_goal_base", String(CO.goalBase)); save("coffers_goal_t", String(now)); save("coffers_goal_done", "0"); save("coffers_goal_src", CO.goalSrc);
  say("goal set: earn " + F.n(ga) + " gold, counting from your current " + F.n(CO.goalBase) + (src ? " (proposed by " + src + ")" : "") + (replaced ? "; it replaces your goal of " + F.n(replaced) : "") + ".", "lime");
  render();
  return true;
}
function curWealth() {
  var L = CO.live || {};
  if (L.gold !== undefined && L.bank !== undefined) { return [L.gold, L.bank]; }
  var m = CO.min;
  if (m.length > 0) { return [m[m.length - 1][1], m[m.length - 1][2]]; }
  return null;
}
function sessLine(o, open) {
  var dur = Math.max(0, o.e - o.s);
  var net = o.inn - o.out;
  var ph = dur >= 600 ? F.s(Math.round(net / (dur / 3600))) : "-";
  return rpad(F.date(o.s), 7) + rpad(F.hm(o.s), 6) + lpad(F.dur(dur), 8) + lpad(F.s(net), 11) + lpad(F.n(o.inn), 10) + lpad(F.n(o.out), 10) + lpad(ph, 10) + lpad(expl(o.src), 11) + (open ? "  (open)" : "");
}
// "explained" (#236): the share of the money named by a source, or "-".
function expl(src) { var p = CO.explained ? CO.explained(src) : null; return p === null ? "-" : p + "%"; }
function csvTime(t) {
  var d = new Date(t * 1000);
  var mm = d.getMonth() + 1, dd = d.getDate(), hh = d.getHours(), mi = d.getMinutes();
  return d.getFullYear() + "-" + (mm < 10 ? "0" : "") + mm + "-" + (dd < 10 ? "0" : "") + dd + " " + (hh < 10 ? "0" : "") + hh + ":" + (mi < 10 ? "0" : "") + mi;
}

if (c === "" || c === "status") {
  var cw = curWealth();
  if (!cw) { say("no reading of your purse yet. COFFERS DEBUG shows what has arrived.", "orange"); }
  else {
    var W = cw[0] + cw[1];
    var T = CO.tiers;
    var ti = F.tier(W);
    say("fortune " + F.n(W) + " gold: " + F.n(cw[0]) + " in the purse, " + F.n(cw[1]) + " in the bank. Rank: " + T[ti][1] + ".");
    if (ti < T.length - 1) { say("next rank, " + T[ti + 1][1] + ", at " + F.n(T[ti + 1][0]) + ": " + F.n(T[ti + 1][0] - W) + " to go."); }
    if (CO.goal > 0 && CO.goalBase >= 0) {
      var ge = W - CO.goalBase;
      say("goal " + F.s(CO.goal) + " since " + F.date(CO.goalT) + ": earned " + F.s(ge) + (ge >= CO.goal ? ", reached!" : " (" + Math.max(0, Math.floor(ge / CO.goal * 100)) + "%), " + F.n(CO.goal - ge) + " to go."));
    }
    var S = CO.sess;
    if (S) {
      var sd = Math.max(0, S.last - S.s);
      var sn = S.inn - S.out;
      say("session since " + F.hm(S.s) + " (" + F.dur(sd) + "): net " + F.s(sn) + ", in " + F.n(S.inn) + ", out " + F.n(S.out) + (sd >= 600 ? ", " + F.s(Math.round(sn / (sd / 3600))) + "/hr" : "") + ".");
    }
    var D = CO.days;
    var td = (D.length > 0 && F.dayKey(D[D.length - 1][0]) === F.dayKey(now)) ? D[D.length - 1] : null;
    if (td) { say("today: net " + F.s((td[3] || 0) - (td[4] || 0)) + ", in " + F.n(td[3] || 0) + ", out " + F.n(td[4] || 0) + "."); }
    var R = CO.rec;
    var rl = [];
    if (R.peak) { rl.push("peak " + F.n(R.peak.w) + " (" + F.date(R.peak.t) + ")"); }
    if (R.bestDay) { rl.push("best day " + F.s(R.bestDay.net) + " (" + F.date(R.bestDay.t) + ")"); }
    if (R.bestSess) { rl.push("best session " + F.s(R.bestSess.net) + " (" + F.date(R.bestSess.s) + ", " + F.dur(R.bestSess.dur) + ")"); }
    if (rl.length > 0) { say("records: " + rl.join(", ") + "."); }
  }
}
else if (c === "sessions") {
  var ns = Math.max(1, Math.min(50, parseInt(p1, 10) || 10));
  var list = CO.sessions.slice(-ns);
  say("last " + list.length + " closed session(s)" + (CO.sess ? ", plus the open one" : "") + ":");
  plain(rpad("date", 7) + rpad("start", 6) + lpad("length", 8) + lpad("net", 11) + lpad("in", 10) + lpad("out", 10) + lpad("per hr", 10) + lpad("explained", 11));
  for (var si = 0; si < list.length; si++) { plain(sessLine(list[si], false)); }
  if (CO.sess) { var o = CO.sess; plain(sessLine({ s: o.s, e: o.last, inn: o.inn, out: o.out, src: o.src }, true)); }
}
else if (c === "days") {
  var nd = Math.max(1, Math.min(365, parseInt(p1, 10) || 14));
  var dl = CO.days.slice(-nd);
  say("last " + dl.length + " day(s), newest last:");
  plain(rpad("date", 8) + lpad("net", 11) + lpad("in", 10) + lpad("out", 10) + lpad("fortune", 12) + lpad("explained", 11));
  for (var di = 0; di < dl.length; di++) {
    var r = dl[di];
    plain(rpad(F.date(r[0]), 8) + lpad(F.s((r[3] || 0) - (r[4] || 0)), 11) + lpad(F.n(r[3] || 0), 10) + lpad(F.n(r[4] || 0), 10) + lpad(F.n(r[1] + r[2]), 12) + lpad(expl(r[5]), 11));
  }
}
else if (c === "log") {
  // COFFERS LOG [n] / LOG UNKNOWN [n] (#236): the recent moves, newest last;
  // unknown ones with the lines kept with them, to find the line that moved
  // the money.
  var lgUnk = p1 === "unknown" || p1 === "?";
  var lgN = Math.max(1, Math.min(200, parseInt(lgUnk ? p2 : p1, 10) || (lgUnk ? 5 : 20)));
  var lgAll = CO.moves || [], lgPick = [];
  for (var lgI = lgAll.length - 1; lgI >= 0 && lgPick.length < lgN; lgI--) { if (!lgUnk || lgAll[lgI].u) lgPick.unshift(lgAll[lgI]); }
  if (!lgPick.length) { say(lgUnk ? "no unknown moves kept. Every change of fortune so far has a source." : "no moves kept yet: each change of fortune is kept from now on."); }
  else {
    var lgExp = CO.explained(CO.srcFor("session", now));
    say("the last " + lgPick.length + (lgUnk ? " unknown" : "") + " move(s), newest last" + (lgExp !== null ? "; this session " + lgExp + "% explained" : "") + ":");
    for (var lgJ = 0; lgJ < lgPick.length; lgJ++) {
      var lgR = lgPick[lgJ];
      display_notice(rpad((F.dayKey(lgR.t) === F.dayKey(now) ? "" : F.date(lgR.t) + " ") + F.hm(lgR.t), 13) + lpad(F.s(lgR.d), 11) + "  " + CO.describe(lgR), lgR.u ? "orange" : "white");
      if (lgUnk || (lgR.u && lgPick.length <= 5)) {
        var lgX = lgR.x || [];
        if (!lgX.length) display_notice("    (no lines kept for this one)", "#8c8170");
        for (var lgK = 0; lgK < lgX.length; lgK++) display_notice("    | " + lgX[lgK], "#8c8170");
      }
    }
    if (lgUnk) say("pick the line that moved the money in the Accounts view and file it under a source, or COFFERS RULE IN|OUT <source> = <line> (# the amount, * any text).");
  }
}
else if (c === "file") {
  // COFFERS FILE <source>: the line picked in the Accounts view becomes a rule.
  var flName = (CO.argRaw || "").replace(/^\S+\s*/, "");
  if (!flName) say("usage: COFFERS FILE <source>, after picking a line under an unknown move in the Accounts view. The source is a name of yours (bounties, sales) or one of the tab's.", "orange");
  else { var flR = CO.fileLine(flName); say(flR.t, flR.ok ? "lime" : "orange"); }
}
else if (c === "rules") {
  var RL = CO.rules || [];
  if (!RL.length) say("no rules of your own yet. Pick a line under an unknown move in the Accounts view to make one, or COFFERS RULE IN|OUT <source> = <line>.");
  else {
    say("your money lines, tried after the built-in ones (# the amount, * any text):");
    for (var rlI = 0; rlI < RL.length; rlI++) plain(lpad(rlI + 1, 3) + ". " + rpad(RL[rlI].s > 0 ? "in" : "out", 4) + rpad(CO.srcName(RL[rlI].c), 18) + RL[rlI].p);
    say("COFFERS RULE DEL <n> removes one.");
  }
}
else if (c === "rule") {
  // COFFERS RULE IN|OUT <source> = <line> / RULE DEL <n>
  var ruTxt = (CO.argRaw || "").replace(/^\S+\s*/, "").replace(/^\S+\s*/, "");
  if (p1 === "del" || p1 === "delete" || p1 === "remove") {
    var ruN = parseInt(p2, 10);
    if (isNaN(ruN) || ruN < 1 || ruN > CO.rules.length) say("no rule " + p2 + ". COFFERS RULES lists them.", "orange");
    else {
      var ruGone = CO.rules.splice(ruN - 1, 1)[0];
      CO.rulesSave();
      say("rule " + ruN + " removed (" + ruGone.p + "). Moves it already explained stay explained.", "lime");
    }
  } else if (p1 === "in" || p1 === "out") {
    var ruEq = ruTxt.indexOf("=");
    var ruSrc = ruEq > 0 ? ruTxt.slice(0, ruEq).trim() : "", ruPat = ruEq > 0 ? ruTxt.slice(ruEq + 1).trim() : "";
    if (!ruSrc || !ruPat) say("usage: COFFERS RULE IN|OUT <source> = <line>, the line as the game shows it with # for the amount and * for any text. Example: COFFERS RULE IN bounties = You receive # gold for *.", "orange");
    else {
      var ruR = CO.ruleAdd(ruSrc, ruPat, p1 === "in" ? 1 : -1);
      if (!ruR) say("'" + ruSrc + "' can't be a source name: use letters, numbers, spaces or dashes.", "orange");
      else if (ruR.bad) say("that line is nearly all # and *: keep enough of its words that it can't match other lines.", "orange");
      else { say("rule " + ruR.n + ": \"" + ruPat + "\" is now " + (p1 === "in" ? "income" : "spending") + " from " + CO.srcName(ruR.id) + "." + (ruR.fixed ? " It explains " + F.n(ruR.gold) + " gold in " + ruR.fixed + " kept move(s)." : ""), "lime"); render(); }
    }
  } else say("usage: COFFERS RULES, COFFERS RULE IN|OUT <source> = <line>, COFFERS RULE DEL <n>.", "orange");
}
else if (c === "new") {
  run_function("coffers_close", [], "coffers");
  CO.force = true;
  say("session closed. The next prompt opens fresh books.", "lime");
  render();
}
else if (c === "goal") {
  if (p1 === "") { say(CO.goal > 0 ? "goal is to earn " + F.n(CO.goal) + " gold, counted from " + F.date(CO.goalT) + (CO.goalSrc ? " (proposed by " + CO.goalSrc + ")" : "") + ". COFFERS GOAL OFF clears it." : "no goal set. Usage: COFFERS GOAL 50000 (or 50k, 1.5m): an amount to earn from now."); }
  else if (p1 === "off" || p1 === "0") { CO.goal = 0; CO.goalBase = -1; CO.goalSrc = ""; save("coffers_goal", "0"); save("coffers_goal_base", "-1"); save("coffers_goal_src", ""); say("goal cleared.", "lime"); render(); }
  else {
    var ga = amt(p1);
    if (ga <= 0) { say("could not read '" + p1 + "' as an amount. Try 50000, 50k or 1.5m.", "orange"); }
    else { setGoal(ga, ""); }
  }
}
else if (c === "proposed" || c === "proposals") {
  // Goals other packages proposed (#35), oldest first; the first is the one
  // ACCEPT and DISMISS act on unless a number is given.
  var PL = CO.proposals || [];
  if (PL.length === 0) { say("no proposed goals."); }
  for (var pi = 0; pi < PL.length; pi++) { say((pi + 1) + ". earn " + F.n(PL[pi].amount) + " gold" + (PL[pi].why ? " \u2014 " + PL[pi].why : "") + " (from " + PL[pi].src + ")"); }
  if (PL.length) { say("COFFERS ACCEPT [n] adds one to your goal (or starts one), COFFERS DISMISS [n] drops it."); }
}
else if (c === "accept" || c === "dismiss") {
  var PA = CO.proposals || [];
  var pn = p1 === "" ? 1 : parseInt(p1, 10);
  if (PA.length === 0) { say("no proposed goals.", "orange"); }
  else if (isNaN(pn) || pn < 1 || pn > PA.length) { say("no proposal " + p1 + ". COFFERS PROPOSED lists them.", "orange"); }
  else {
    var pp = PA[pn - 1];
    if (c === "accept") {
      // A goal under way grows by the proposal (#297, Ricardo): the start
      // point stays, so what's already earned counts. A reached goal (or
      // none) makes way for a fresh one counted from now.
      var aw = curWealth();
      var aEarned = (aw && CO.goal > 0 && CO.goalBase >= 0) ? aw[0] + aw[1] - CO.goalBase : 0;
      if (aw && CO.goal > 0 && CO.goalBase >= 0 && !CO.goalDone && aEarned < CO.goal) {
        CO.goal += pp.amount;
        var aSrc = CO.goalSrc ? CO.goalSrc.split(" + ") : [];
        if (aSrc.indexOf(pp.src) < 0) aSrc.push(pp.src);
        CO.goalSrc = aSrc.join(" + ");
        save("coffers_goal", String(CO.goal)); save("coffers_goal_src", CO.goalSrc);
        say("added " + F.n(pp.amount) + " gold (from " + pp.src + ") to your goal: now " + F.n(CO.goal) + ", " + F.n(Math.max(0, aEarned)) + " earned since " + F.date(CO.goalT) + ", " + F.n(CO.goal - Math.max(0, aEarned)) + " to go.", "lime");
        PA.splice(pn - 1, 1); CO.saveProposals(); render();
      } else if (setGoal(pp.amount, pp.src, 0)) { PA.splice(pn - 1, 1); CO.saveProposals(); render(); }
    } else {
      PA.splice(pn - 1, 1);
      // Stays away until its source withdraws it, i.e. its condition clears.
      CO.dismissed[pp.src + "|" + pp.key] = true;
      CO.saveProposals();
      say("dismissed: earn " + F.n(pp.amount) + " gold (from " + pp.src + ").", "lime");
      render();
    }
  }
}
else if (c === "graph") {
  var which = p1;
  var mode = p2;
  if (which === "on" || which === "off") { mode = which; which = ""; }
  if (which === "" || which === "session") {
    CO.graphSess = mode === "on" ? true : (mode === "off" ? false : !CO.graphSess);
    save("coffers_graph_sess", CO.graphSess ? "1" : "0");
  }
  if (which === "" || which === "long") {
    CO.graphLong = mode === "on" ? true : (mode === "off" ? false : !CO.graphLong);
    save("coffers_graph_long", CO.graphLong ? "1" : "0");
  }
  say("session graph " + (CO.graphSess ? "shown" : "hidden") + ", day-by-day graph " + (CO.graphLong ? "shown" : "hidden") + ".", "lime");
  render();
}
else if (c === "size") {
  var sz = parseInt(p1, 10) || 0;
  if (!sz) { say("graph height is " + CO.chartH + ". Usage: COFFERS SIZE 40-400 (default 105)."); }
  else if (sz < 40 || sz > 400) { say("pick a height between 40 and 400.", "orange"); }
  else { CO.chartH = sz; save("coffers_graph_h", String(sz)); say("graph height set to " + sz + ".", "lime"); render(); }
}
else if (c === "span") {
  var sv = parseInt(p2, 10) || 0;
  if (p1 !== "session" && p1 !== "long") { say("windows: session " + CO.mins + " min, long " + CO.daySpan + " days. Usage: COFFERS SPAN SESSION 15-720 | COFFERS SPAN LONG 7-365."); }
  else if (p1 === "session" && (sv < 15 || sv > 720)) { say("session window must be 15-720 minutes.", "orange"); }
  else if (p1 === "long" && (sv < 7 || sv > 365)) { say("long window must be 7-365 days.", "orange"); }
  else {
    if (p1 === "session") { CO.mins = sv; save("coffers_span_mins", String(sv)); }
    else { CO.daySpan = sv; save("coffers_span_days", String(sv)); }
    say(p1 + " window set to " + sv + (p1 === "session" ? " minutes." : " days.") + " Older points drop off at the next prompt.", "lime");
    render();
  }
}
else if (c === "gap") {
  var gv = parseInt(p1, 10) || 0;
  if (!gv) { say("a session closes after " + CO.gap + " minutes without a prompt. Usage: COFFERS GAP 5-240."); }
  else if (gv < 5 || gv > 240) { say("gap must be 5-240 minutes.", "orange"); }
  else { CO.gap = gv; save("coffers_gap", String(gv)); say("sessions now close after " + gv + " silent minutes.", "lime"); }
}
else if (c === "bigcoin") {
  var bv = p1 === "off" ? 0 : amt(p1);
  if (p1 === "") { say(CO.big > 0 ? "single changes of " + F.n(CO.big) + "+ gold are announced. COFFERS BIGCOIN OFF silences them." : "big-coin announcements are off. Usage: COFFERS BIGCOIN 1000 (or 1k)."); }
  else if (bv < 0) { say("could not read '" + p1 + "' as an amount.", "orange"); }
  else { CO.big = bv; save("coffers_bigcoin", String(bv)); say(bv > 0 ? "announcing single changes of " + F.n(bv) + "+ gold." : "big-coin announcements off.", "lime"); }
}
else if (c === "recoup") {
  // COFFERS RECOUP [<amount>|DAY|OFF] (#234): a single spend this large proposes a goal to earn it back.
  var rcDesc = function () {
    if (CO.recoup === 0) return "recoup proposals are off";
    var ln = CO.recoupLine();
    return "a single spend of " + F.n(ln) + "+ gold proposes a goal to earn it back (" + (CO.recoup > 0 ? "a fixed amount" : (CO.perDay() ? "your average gold per day" : "20,000 until your average per day is known")) + ")";
  };
  var rv = p1 === "off" ? 0 : (p1 === "day" ? -1 : amt(p1));
  if (p1 === "") { say(rcDesc() + (CO.recoupBase > 0 ? "; pending: back to " + F.n(CO.recoupBase) : "") + ". COFFERS RECOUP <amount>, DAY or OFF to change it."); }
  else if (rv < -1 || (rv < 0 && p1 !== "day")) { say("could not read '" + p1 + "' as an amount.", "orange"); }
  else {
    CO.recoup = rv;
    if (rv < 0) { try { delete_variable("coffers_recoup"); } catch (e) {} } else save("coffers_recoup", String(rv));
    if (rv === 0) CO.recoupClear();
    say(rcDesc() + ".", "lime");
  }
}
else if (c === "csv") {
  var cw2 = p1 || "days";
  if (cw2 === "session") {
    plain("datetime,unix,gold,bank,wealth");
    for (var ci = 0; ci < CO.min.length; ci++) { var mp = CO.min[ci]; plain(csvTime(mp[0]) + "," + mp[0] + "," + mp[1] + "," + mp[2] + "," + (mp[1] + mp[2])); }
  } else if (cw2 === "sessions") {
    plain("start,end,seconds,wealth_start,wealth_end,in,out,net,biggest_gain");
    for (var cj = 0; cj < CO.sessions.length; cj++) { var so = CO.sessions[cj]; plain(csvTime(so.s) + "," + csvTime(so.e) + "," + (so.e - so.s) + "," + so.w0 + "," + so.w1 + "," + so.inn + "," + so.out + "," + (so.inn - so.out) + "," + (so.big || 0)); }
  } else {
    plain("date,unix,gold,bank,wealth,in,out,net");
    for (var ck = 0; ck < CO.days.length; ck++) { var dp = CO.days[ck]; plain(csvTime(dp[0]).slice(0, 10) + "," + dp[0] + "," + dp[1] + "," + dp[2] + "," + (dp[1] + dp[2]) + "," + (dp[3] || 0) + "," + (dp[4] || 0) + "," + ((dp[3] || 0) - (dp[4] || 0))); }
  }
}
else if (c === "wipe") {
  if (p1 !== "confirm") { say("this burns the whole ledger: buffers, sessions, records, the moves, the goal and every proposal. Type COFFERS WIPE CONFIRM to proceed.", "orange"); }
  else {
    CO.min = []; CO.days = []; CO.sessions = []; CO.rec = {}; CO.sess = null;
    CO.moves = []; CO.queue = []; CO.strays = []; save("coffers_moves", "[]");
    save("coffers_min", "[]"); save("coffers_days", "[]"); save("coffers_sessions", "[]"); save("coffers_rec", "{}"); save("coffers_sess", "");
    // Everything goes: the goal, pending proposals and dismissals. A source
    // whose reason still holds may propose again later.
    CO.goal = 0; CO.goalBase = -1; CO.goalT = 0; CO.goalDone = false; CO.goalSrc = "";
    save("coffers_goal", "0"); save("coffers_goal_base", "-1"); save("coffers_goal_t", "0"); save("coffers_goal_done", "0"); save("coffers_goal_src", "");
    CO.proposals = []; CO.dismissed = {}; CO.saveProposals();
    CO.recoupBase = 0; CO.recoupSave();
    CO.force = true;
    say("ledger burned. Fresh books open at the next prompt.", "orange");
    render();
  }
}
else if (c === "reset") {
  // COFFERS RESET (#137; REBUILD, its old name, went in Loom 1.1).
  CO.f = undefined;
  if (!client.loom || !client.loom.coffers || !client.loom.coffers.f) run_function("coffers_setup", [], "coffers");
var CO = client.loom.coffers;
  say("reset: helpers and rank table rebuilt from the code; your books are untouched.", "lime");
  render();
}
else if (c === "debug") {
  say("accounts: " + (CO.moves || []).length + " move(s) kept, " + (CO.queue || []).length + " label(s) waiting " + JSON.stringify(CO.queue || []) + ", strays " + JSON.stringify(CO.strays || []) + ", view " + CO.view + "/" + CO.period + ".");
  say("live: " + JSON.stringify(CO.live));
  say("open session: " + JSON.stringify(CO.sess));
  say("buffers: " + CO.min.length + " minute point(s), " + CO.days.length + " day(s), " + CO.sessions.length + " closed session(s).");
  say("settings: span " + CO.mins + "m/" + CO.daySpan + "d, gap " + CO.gap + "m, bigcoin " + CO.big + ", recoup " + (CO.recoup < 0 ? "day=" + CO.recoupLine() : CO.recoup) + (CO.recoupBase > 0 ? " to " + CO.recoupBase : "") + ", goal " + CO.goal + " from " + CO.goalBase + ", height " + CO.chartH + ".");
}
else if (c === "help") { run_function("coffers_help", [], "coffers"); }
else { say("unknown command '" + c + "'. COFFERS HELP for commands.", "orange"); }