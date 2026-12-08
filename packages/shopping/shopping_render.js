// shopping_render -- the Shopping tab, in the house style shared with Here
// and Waypoints: ink panel, serif small-caps headings, monospace rows.
//   - title: items, shops and the likely total
//   - a "which one?" box while DIRECTORY found different items for a word
//   - the list by shop: shop name and subtotal, then each item with its
//     quantity, unit price and line total; × on hover removes the item
if (!client.loom || !client.loom.shopping || !client.loom.shopping.list) run_function("shopping_setup", [], "shopping");
var SH = client.loom.shopping;
var TH = (client.loom && client.loom.theme) || {};
var AMBER = TH.acc || "#e0b46c";
var DEEP = TH.deep || "#7a5f33";
var TXT = TH.txt || "#e8e2d6";
var MUTED = TH.muted || "#8f877a";
var DIM = TH.dim || "#6d665b";
var RULE = TH.rule || "#2b2620";
var BG = TH.bg || "#13110e";
var GOLD = "#e8c65a";
var SERIF = "Georgia,'Palatino Linotype','Book Antiqua',serif";
var MONO = "Consolas,'DejaVu Sans Mono',monospace";
var SYM = "'Segoe UI Symbol','DejaVu Sans',sans-serif";
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

var groups = SH.byShop();
SH.shopsDrawn = groups.map(function (x) { return x.shop; });
var inShop = SH.shopHere();
var total = SH.total();
var nItems = SH.list.length;
// GOAL: with coffers (link coffers-shopping), the gold not yet a goal.
var goalChip = '';
if ((total.gp || 0) > 0 && SH.goalLink()) {
  var goalNew = total.gp - SH.goalAdded;
  goalChip = goalNew > 0
    ? '<span onclick="window.loomShopping&&window.loomShopping.goal()" title="make ' + esc(SH.money(goalNew)) + ' a goal in coffers' + (SH.goalAdded ? ' (' + esc(SH.money(SH.goalAdded)) + ' added already)' : '') + '" style="cursor:pointer;margin-left:8px;padding:0 5px;border:1px solid ' + GOLD + ';color:' + GOLD + ';letter-spacing:0.08em;font-size:9px;vertical-align:1px;">GOAL</span>'
    : '<span title="the list\'s gold is in your coffers goal" style="margin-left:8px;padding:0 5px;border:1px solid ' + DEEP + ';color:' + DIM + ';letter-spacing:0.08em;font-size:9px;vertical-align:1px;">&#10003; GOAL</span>';
}

var html = '<div id="loom-shopping" style="font-family:' + MONO + ';font-size:10px;color:' + TXT + ';background:' + BG + ';border:1px solid ' + RULE + ';padding:7px 8px 8px;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;">';

// Title.
html += '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;border-bottom:1px solid ' + DEEP + ';padding-bottom:3px;">';
html += '<span style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:2px;font-size:15px;color:' + AMBER + ';">Shopping</span>';
html += '<span style="color:' + MUTED + ';">' + (nItems ? nItems + (nItems === 1 ? ' item' : ' items') + ' &middot; ' + groups.length + (groups.length === 1 ? ' shop' : ' shops') + ' &middot; ' : '') +
  '<span style="color:' + (nItems ? GOLD : MUTED) + ';font-size:12px;" title="at the prices the directory listed; a shopkeeper\'s own policy can change them">~' + esc(SH.sumText(total)) + '</span>' + goalChip + '</span></div>';

// Under its minimum (#440): a RESTOCK chip, from the last rift reading.
var shortN = SH.riftAt ? SH.shortList().length : 0, hasMins = false;
for (var mk in SH.mins) if (SH.mins.hasOwnProperty(mk)) { hasMins = true; break; }
if (shortN || hasMins || SH.queue.length) {
  html += '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:5px;font-family:' + SERIF + ';font-size:12px;color:' + MUTED + ';">';
  html += '<span>' + (SH.r ? '<i>Reading your rift…</i>' : SH.queue.length ? '<i>Restocking: ' + SH.queue.length + ' more to look up…</i>' : shortN ? '<span style="color:#ff9a4c;">' + shortN + (shortN === 1 ? ' item' : ' items') + ' under minimum</span>' : 'Everything at its minimum') + '</span>';
  html += '<span onclick="window.loomShopping&&window.loomShopping.restock()" title="read your rift and put everything under its minimum on the list (SHOPPING RESTOCK)" style="cursor:pointer;padding:0 5px;border:1px solid ' + AMBER + ';color:' + AMBER + ';letter-spacing:0.08em;font-family:' + MONO + ';font-size:9px;">RESTOCK</span></div>';
}

// Looking something up.
if (SH.q) {
  html += '<div style="margin-top:6px;font-family:' + SERIF + ';font-style:italic;font-size:12px;color:' + MUTED + ';">Reading the directory for ' + esc(SH.q.word) + '…</div>';
}

// Different items for one word: pick one.
var C = SH.choices;
if (C) {
  html += '<div style="margin-top:6px;padding:4px 6px;border:1px dotted ' + AMBER + ';">';
  html += '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;"><span style="font-family:' + SERIF + ';font-size:13px;color:' + TXT + ';">Which ' + esc(C.word) + '? <span style="color:' + MUTED + ';font-size:11px;font-style:italic;">' + C.n + ' wanted</span></span>';
  html += '<span onclick="window.loomShopping&&window.loomShopping.cancel()" title="never mind" style="cursor:pointer;padding:0 5px;border:1px solid ' + DEEP + ';color:' + DIM + ';letter-spacing:0.08em;">CANCEL</span></div>';
  for (var c = 0; c < C.opts.length; c++) {
    var o = C.opts[c], low = SH.cheapest(o);
    html += '<div class="loom-sh-pick" onclick="window.loomShopping&&window.loomShopping.pick(' + c + ')" title="put ' + esc(o.desc) + ' on the list (SHOPPING PICK ' + (c + 1) + ')" style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;padding:2px 2px;border-bottom:1px dotted ' + RULE + ';">';
    var onl = SH.optOnList(o);
    html += '<span style="min-width:0;font-family:' + SERIF + ';font-size:13px;"><span style="color:' + MUTED + ';font-family:' + MONO + ';font-size:10px;margin-right:5px;">' + (c + 1) + '.</span>' + esc(o.desc) + (onl ? ' <span style="font-family:' + SYM + ';color:' + AMBER + ';" title="sold at ' + esc(onl) + ', already on your list">&#9873;</span>' : '') + '</span>';
    html += '<span style="flex:none;white-space:nowrap;color:' + MUTED + ';">' + o.rows.length + (o.rows.length === 1 ? ' shop' : ' shops') + ' &middot; from <span style="color:' + GOLD + ';">' + esc(SH.money(low.price, low.cur)) + '</span></span></div>';
  }
  html += '</div>';
}

// The list, by shop.
var num = 0;
for (var g = 0; g < groups.length; g++) {
  var G = groups[g];
  html += '<div class="loom-sh-row" style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:8px 0 2px;border-top:1px solid ' + RULE + ';padding-top:5px;">';
  html += '<span style="min-width:0;font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.1em;font-size:13px;color:' + AMBER + ';"><span style="font-family:' + SYM + ';color:' + DEEP + ';margin-right:4px;">&#9873;</span>' + esc(G.shop) + (G.shop === inShop ? ' <span style="font-family:' + MONO + ';font-variant:normal;letter-spacing:0.08em;font-size:9px;color:' + AMBER + ';">&#9673; HERE</span>' : '') + '</span>';
  html += '<span style="flex:none;white-space:nowrap;color:' + GOLD + ';">' + esc(SH.sumText(G.sum)) + (G.shop === inShop ? '' :
    '<span onclick="window.loomShopping&&window.loomShopping.walk(' + g + ')" title="walk to ' + esc(G.shop) + ' (' + esc(SH.walkCmd) + ' ' + esc(G.shop) + ')" style="cursor:pointer;margin-left:8px;padding:0 5px;border:1px solid ' + AMBER + ';color:' + AMBER + ';letter-spacing:0.08em;font-size:9px;vertical-align:1px;">WALK</span>') +
    '<span class="loom-sh-x" onclick="window.loomShopping&&window.loomShopping.skip(' + g + ')" title="skip ' + esc(G.shop) + ': its items move to their next cheapest shops (SHOPPING UNSKIP to undo)" style="cursor:pointer;margin-left:6px;color:#ff9a4c;">&times;</span></span></div>';
  if (G.area) html += '<div style="font-family:' + SERIF + ';font-style:italic;font-size:11px;color:' + DIM + ';padding-left:17px;margin-top:-2px;">' + esc(G.area) + '</div>';
  if (SH.skip[G.shop]) html += '<div style="font-family:' + SERIF + ';font-style:italic;font-size:11px;color:#ff9a4c;padding-left:17px;">skipped, but these are sold nowhere else</div>';
  for (var k = 0; k < G.items.length; k++) {
    var it = G.items[k];
    // Hover: every shop the directory listed, cheapest first.
    var others = it.shops.slice().sort(function (a, b) { return a.p - b.p; }).map(function (o) { return (o.s === it.shop ? '• ' : '  ') + o.s + ': ' + SH.money(o.p, o.c) + (o.k >= 0 ? ' (' + SH.n(o.k) + ' in stock)' : ''); });
    var short = it.stock >= 0 && it.stock < it.n;
    var also = (short ? 'only ' + SH.n(it.stock) + ' in stock here\n' : '') + others.join('\n');
    html += '<div class="loom-sh-row" title="' + esc(also) + '" style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:2px 4px 2px 17px;border-bottom:1px dotted ' + RULE + ';">';
    // ⚠ when its shop asks far more than the others do (Ricardo); low stock as a note.
    var dearIt = it.price > 0 && SH.dear(it.price, it.shops.filter(function (o) { return o.s !== it.shop && o.c === it.cur; }).map(function (o) { return o.p; }));
    html += '<span style="min-width:0;font-family:' + SERIF + ';font-size:13px;"><span style="font-family:' + MONO + ';font-size:11px;color:' + TXT + ';margin-right:5px;">' + it.n + ' &times;</span>' + esc(it.desc) +
      (dearIt ? ' <span style="font-family:' + SYM + ';color:#ff9a4c;" title="far dearer here than elsewhere (hover the line for every shop)">&#9888;</span>' : '') +
      (short ? ' <span style="font-family:' + MONO + ';font-size:10px;color:#ff9a4c;" title="only ' + SH.n(it.stock) + ' in stock here">only ' + SH.n(it.stock) + '</span>' : '') + '</span>';
    html += '<span style="flex:none;white-space:nowrap;color:' + MUTED + ';">' + (it.n > 1 ? esc(SH.money(it.price, it.cur)) + ' ea &middot; ' : '') + '<span style="color:' + TXT + ';">' + esc(SH.money(it.n * it.price, it.cur)) + '</span>';
    if (G.shop === inShop) html += '<span onclick="window.loomShopping&&window.loomShopping.buy(' + num + ')" title="' + esc(SH.buyCmd(it)) + '" style="cursor:pointer;margin-left:8px;padding:0 4px;border:1px solid ' + DEEP + ';color:' + AMBER + ';letter-spacing:0.08em;font-size:9px;vertical-align:1px;">BUY</span>';
    html += '<span class="loom-sh-x" onclick="window.loomShopping&&window.loomShopping.remove(' + num + ')" title="remove ' + esc(it.desc) + ' from the list" style="cursor:pointer;margin-left:6px;color:#ff9a4c;">&times;</span></span></div>';
    num++;
  }
}
if (!nItems && !C && !SH.q) {
  html += '<div style="margin-top:8px;font-family:' + SERIF + ';font-style:italic;font-size:12px;color:' + MUTED + ';">Nothing on the list. In a city, SHOPPING ADD [n] &lt;item&gt; looks it up in the directory and puts it under its cheapest shop.</div>';
}
// Commodity prices (#473): every commodity shop read with WARES, side by
// side. BUY: their prices to you, cheapest green, dearest orange; SELL: what
// they pay you, highest green. Hover a cell for stock and when it was read;
// ↻ walks to a shop and reads its WARES again.
var wShops = SH.waresShops();
if (wShops.length) {
  var GREEN = "#8fd18f", ORANGE = "#ff9a4c";
  var ago = function (t) { var m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + "m" : (m < 2880 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"); };
  html += '<div style="margin-top:10px;border-top:1px solid ' + DEEP + ';padding-top:5px;display:flex;justify-content:space-between;align-items:baseline;gap:8px;">';
  html += '<span onclick="window.loomShopping&&window.loomShopping.pricesFold()" title="' + (SH.pricesFolded ? 'show' : 'fold') + ' the commodity prices" style="cursor:pointer;font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.1em;font-size:13px;color:' + AMBER + ';">' + (SH.pricesFolded ? '&#9656;' : '&#9662;') + ' Commodity prices <span style="font-family:' + MONO + ';font-size:10px;color:' + MUTED + ';font-variant:normal;letter-spacing:0;">' + wShops.length + (wShops.length === 1 ? ' shop' : ' shops') + '</span></span>';
  if (!SH.pricesFolded) {
    var modeChip = function (on, label, tip) { return '<span onclick="' + (on ? '' : 'window.loomShopping&&window.loomShopping.pricesMode()') + '" title="' + tip + '" style="cursor:' + (on ? 'default' : 'pointer') + ';padding:0 5px;border:1px solid ' + (on ? AMBER : DEEP) + ';color:' + (on ? AMBER : DIM) + ';letter-spacing:0.08em;font-size:9px;">' + label + '</span>'; };
    html += '<span style="white-space:nowrap;"><span onclick="window.loomShopping&&window.loomShopping.importOpen()" title="paste a WARES table copied from elsewhere (a city you can\'t enter)" style="cursor:pointer;padding:0 5px;border:1px solid ' + DEEP + ';color:' + DIM + ';letter-spacing:0.08em;font-size:9px;margin-right:6px;">IMPORT</span>' + modeChip(!SH.pricesSell, 'BUY', 'their prices to you (We Sell At)') + ' ' + modeChip(SH.pricesSell, 'SELL', 'what they pay you (We Buy At)') + '</span>';
  }
  html += '</div>';
  if (!SH.pricesFolded) {
    var comm = {}, order = [];
    for (var ws = 0; ws < wShops.length; ws++) { var Wi = SH.wares[wShops[ws]].items; for (var ck in Wi) if (Wi.hasOwnProperty(ck) && !comm[ck]) { comm[ck] = Wi[ck][2] || ck; order.push(ck); } }
    order.sort();
    var watched = {};
    for (var mi in SH.mins) if (SH.mins.hasOwnProperty(mi)) watched[SH.commodityOf(mi)] = mi;
    html += '<div style="overflow-x:auto;margin-top:4px;"><table style="border-collapse:collapse;width:100%;font-family:' + MONO + ';font-size:10px;">';
    html += '<tr><th style="text-align:left;font-weight:normal;color:' + MUTED + ';padding:2px 4px;border-bottom:1px solid ' + RULE + ';">' + (SH.pricesSell ? 'they pay' : 'they sell') + '</th>';
    for (var hs = 0; hs < wShops.length; hs++) {
      var WS = SH.wares[wShops[hs]], here = SH.here && WS.room && SH.here.id === WS.room;
      // The city is the button (Ricardo: the table gets tight): click to walk
      // there and read WARES; how old the reading is, on hover.
      // × on the header's hover forgets that shop's WARES (Ricardo, 2026-12-08).
      html += '<th class="loom-sh-col" style="text-align:right;font-weight:normal;padding:2px 4px;border-bottom:1px solid ' + RULE + ';white-space:nowrap;"><span class="loom-sh-fx" onclick="window.loomShopping&&window.loomShopping.forget(' + hs + ')" title="forget ' + esc(wShops[hs]) + '\'s WARES: out of the table until you read WARES there again" style="cursor:pointer;margin-right:3px;color:#ff9a4c;">&times;</span><span class="loom-sh-city" onclick="window.loomShopping&&window.loomShopping.refresh(' + hs + ')" title="' + esc(wShops[hs]) + ': ' + (WS.imported ? 'imported from text ' + esc(ago(WS.at)) + ' ago (not used by RESTOCK).' + (WS.room ? ' Click to walk there and read its WARES.' : '') : 'read ' + esc(ago(WS.at)) + ' ago. Click to ' + (here ? 'read its WARES again' : 'walk there and read its WARES on arrival') + '.') + '" style="cursor:pointer;font-family:' + SERIF + ';font-size:12px;color:' + (here ? AMBER : TXT) + ';border-bottom:1px dotted ' + DEEP + ';' + (WS.imported ? 'font-style:italic;' : '') + '">' + esc(WS.area || wShops[hs]) + (WS.imported ? '<span style="font-family:' + SYM + ';color:' + MUTED + ';font-style:normal;margin-left:2px;">&#8675;</span>' : '') + '</span></th>';
    }
    html += '</tr>';
    for (var oi = 0; oi < order.length; oi++) {
      var k = order[oi], vals = [];
      for (var vs = 0; vs < wShops.length; vs++) { var e = SH.wares[wShops[vs]].items[k]; var v = e ? (SH.pricesSell ? e[3] : e[0]) : 0; vals.push({ v: v, k: e ? e[1] : -1 }); }
      var live = vals.filter(function (x) { return x.v > 0 && (SH.pricesSell || x.k !== 0); }).map(function (x) { return x.v; });
      var best = live.length ? (SH.pricesSell ? Math.max.apply(null, live) : Math.min.apply(null, live)) : 0;
      var worst = live.length > 1 ? (SH.pricesSell ? Math.min.apply(null, live) : Math.max.apply(null, live)) : -1;
      // A row nobody sells (BUY) or buys (SELL) is left out; equal prices everywhere aren't coloured.
      if (!vals.some(function (x) { return x.v > 0; })) continue;
      if (best === worst) { best = -1; worst = -1; }
      var mine = watched[k];
      html += '<tr class="loom-sh-row"><td style="padding:2px 4px;border-bottom:1px dotted ' + RULE + ';font-family:' + SERIF + ';font-size:12px;color:' + (mine ? TXT : MUTED) + ';"' + (mine ? ' title="you keep a minimum of ' + esc(mine) + '"' : '') + '>' + esc(comm[k]) + (mine ? ' <span style="color:' + AMBER + ';">&bull;</span>' : '') + '</td>';
      for (var c2 = 0; c2 < vals.length; c2++) {
        var x = vals[c2], out = !SH.pricesSell && x.v > 0 && x.k === 0;
        var col = !x.v || out ? DIM : (live.length > 1 && x.v === best ? GREEN : (x.v === worst ? ORANGE : TXT));
        var tip = x.v ? (SH.pricesSell ? 'pays ' : 'sells at ') + SH.money(x.v) + (x.k >= 0 ? ' · stock ' + SH.n(x.k) : '') : (SH.pricesSell ? 'doesn\'t buy it' : 'doesn\'t sell it');
        // ⚠ on a price far above the row's others (BUY only).
        var dearC = !SH.pricesSell && x.v > 0 && SH.dear(x.v, vals.filter(function (y, yi) { return yi !== c2; }).map(function (y) { return y.v; }));
        if (dearC) tip += ' · far dearer than elsewhere';
        html += '<td title="' + esc(tip) + '" style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + col + ';white-space:nowrap;' + (out ? 'text-decoration:line-through;' : '') + '">' + (dearC ? '<span style="font-family:' + SYM + ';text-decoration:none;display:inline-block;margin-right:3px;color:' + ORANGE + ';">&#9888;</span>' : '') + (x.v ? SH.n(x.v) : '&mdash;') + '</td>';
      }
      html += '</tr>';
    }
    html += '</table></div>';
    html += '<div style="margin-top:3px;font-family:' + SERIF + ';font-style:italic;font-size:11px;color:' + MUTED + ';">Prices in gold, from each shop\'s last WARES. ' + (SH.pricesSell ? 'Green: pays the most; orange: the least.' : 'Green: cheapest; orange: dearest; &#9888; far dearer than elsewhere; struck out: none in stock.') + ' Commodities no shop ' + (SH.pricesSell ? 'buys' : 'sells') + ' aren\'t listed.' + ' &bull; a commodity you keep a minimum of. Click a city to walk to its shop and read WARES again (hover it for the reading\'s age); its &times; forgets that shop. &#8675; prices imported from text (IMPORT): compared here, never used by RESTOCK.</div>';
  }
}

// The commodities market in Delos (#473): its own section, since another
// column won't fit. Per commodity: the cheapest offer, how much sits at it,
// and the cheapest city shop to compare (the market's price green when it's
// cheaper, orange when a shop is). SCAN reads every commodity with CM LIST.
var mNames = SH.mktNames();
// A commodity's best offer over the last SH.histDays days (click its name):
// a dot per day read (its last best offer), a thin bar from the day's low to
// its high, joined by a line; the cheapest shop (BUY) and the best payer
// (SELL) as dashed lines when they're within reach of the chart.
var mktChart = function (key, shopBest, shopPays) {
  var H = (SH.mhist[key] || []), DAY = 86400000, now = Date.now();
  var from = SH.dayOf(now - (SH.histDays - 1) * DAY);
  var pts = H.filter(function (e) { return e[0] >= from; });
  var css = 'font-family:' + SERIF + ';font-style:italic;font-size:11px;color:' + MUTED + ';';
  if (!pts.length) return '<div style="padding:4px 6px;' + css + '">No readings in the last ' + SH.histDays + ' days: each SCAN (or CM LIST) adds today\'s.</div>';
  var GR = "#8fd18f";
  var W2 = 520, H2 = 120, L = 46, R = 8, T = 8, B = 18, iw = W2 - L - R, ih = H2 - T - B;
  var lo = Infinity, hi = 0;
  pts.forEach(function (e) { if (e[1] < lo) lo = e[1]; if (e[2] > hi) hi = e[2]; });
  // A shop line joins the scale only when it isn't far off (Targossas's 60,000s).
  var refs = [];
  if (shopBest) refs.push({ p: shopBest.p, c: TXT, t: 'shop BUY ' + SH.n(shopBest.p) + ' ' + shopBest.c });
  if (shopPays) refs.push({ p: shopPays.p, c: GR, t: 'shop SELL ' + SH.n(shopPays.p) + ' ' + shopPays.c });
  refs = refs.filter(function (r) { return r.p <= hi * 3 && r.p * 3 >= lo; });
  refs.forEach(function (r) { if (r.p < lo) lo = r.p; if (r.p > hi) hi = r.p; });
  var pad = Math.max(1, (hi - lo) * 0.1); lo = Math.max(0, lo - pad); hi = hi + pad;
  var day0 = new Date(from + 'T00:00:00').getTime();
  var xOf = function (d) { var i = Math.round((new Date(d + 'T00:00:00').getTime() - day0) / DAY); return L + (SH.histDays > 1 ? i * iw / (SH.histDays - 1) : iw / 2); };
  var yOf = function (v) { return T + ih - (v - lo) / (hi - lo) * ih; };
  var svg = '<svg viewBox="0 0 ' + W2 + ' ' + H2 + '" width="100%" style="display:block;max-width:' + W2 + 'px;" xmlns="http://www.w3.org/2000/svg">';
  svg += '<line x1="' + L + '" y1="' + (T + ih) + '" x2="' + (W2 - R) + '" y2="' + (T + ih) + '" stroke="' + RULE + '" stroke-width="1"/>';
  [hi, (hi + lo) / 2, lo].forEach(function (v) { svg += '<text x="' + (L - 4) + '" y="' + (yOf(v) + 3) + '" text-anchor="end" font-size="9" font-family="monospace" fill="' + MUTED + '">' + SH.n(Math.round(v)) + '</text>'; });
  svg += '<text x="' + L + '" y="' + (H2 - 4) + '" font-size="9" font-family="monospace" fill="' + MUTED + '">' + from.slice(5) + '</text>';
  svg += '<text x="' + (W2 - R) + '" y="' + (H2 - 4) + '" text-anchor="end" font-size="9" font-family="monospace" fill="' + MUTED + '">today</text>';
  refs.forEach(function (r) { var y = yOf(r.p); svg += '<line x1="' + L + '" y1="' + y + '" x2="' + (W2 - R) + '" y2="' + y + '" stroke="' + r.c + '" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"><title>' + esc(r.t) + '</title></line>'; });
  if (pts.length > 1) svg += '<polyline fill="none" stroke="' + AMBER + '" stroke-width="1.5" points="' + pts.map(function (e) { return xOf(e[0]).toFixed(1) + ',' + yOf(e[3]).toFixed(1); }).join(' ') + '"/>';
  pts.forEach(function (e) {
    var x = xOf(e[0]).toFixed(1);
    if (e[2] > e[1]) svg += '<line x1="' + x + '" y1="' + yOf(e[2]).toFixed(1) + '" x2="' + x + '" y2="' + yOf(e[1]).toFixed(1) + '" stroke="' + AMBER + '" stroke-width="3" opacity="0.35"/>';
    svg += '<circle cx="' + x + '" cy="' + yOf(e[3]).toFixed(1) + '" r="2.5" fill="' + AMBER + '"><title>' + esc(e[0] + ': best offer ' + SH.money(e[3]) + (e[2] > e[1] ? ' (' + SH.n(e[1]) + '–' + SH.n(e[2]) + ' that day)' : '') + (e[4] ? ', ' + SH.n(e[4]) + ' at it' : '')) + '</title></circle>';
  });
  svg += '</svg>';
  var first = pts[0][3], last = pts[pts.length - 1][3], mn = Infinity, mx = 0;
  pts.forEach(function (e) { if (e[1] < mn) mn = e[1]; if (e[2] > mx) mx = e[2]; });
  var ch = first ? Math.round((last - first) / first * 100) : 0;
  var sum = pts.length + (pts.length === 1 ? ' day' : ' days') + ' read · low ' + SH.n(mn) + ' · high ' + SH.n(mx) + ' · now ' + SH.n(last) + (pts.length > 1 ? ' (' + (ch > 0 ? '+' : '') + ch + '% since ' + pts[0][0].slice(5) + ')' : '');
  return '<div style="padding:4px 6px 6px;background:rgba(224,180,108,0.04);">' + svg +
    '<div style="margin-top:2px;' + css + '">' + esc(sum) + '. Dashed: ' + (refs.length ? refs.map(function (r) { return esc(r.t); }).join(', ') : 'no shop within the chart') + '. Each SCAN (or CM LIST) adds today\'s best offer.</div></div>';
};
if (mNames.length || wShops.length || SH.scan) {
  var GRN = "#8fd18f", ORG = "#ff9a4c";
  var agoM = function (t) { var m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + "m" : (m < 2880 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"); };
  var newest = 0, oldest = 0;
  for (var mn = 0; mn < mNames.length; mn++) { var tt = SH.market[mNames[mn]].at; if (tt > newest) newest = tt; if (!oldest || tt < oldest) oldest = tt; }
  var atMkt = SH.here && SH.here.id === SH.mktRoom;
  html += '<div style="margin-top:10px;border-top:1px solid ' + DEEP + ';padding-top:5px;display:flex;justify-content:space-between;align-items:baseline;gap:8px;">';
  html += '<span style="font-family:' + SERIF + ';font-variant:small-caps;letter-spacing:0.1em;font-size:13px;color:' + AMBER + ';"><span onclick="window.loomShopping&&window.loomShopping.marketFold()" title="' + (SH.marketFolded ? 'show' : 'fold') + ' the market" style="cursor:pointer;">' + (SH.marketFolded ? '&#9656;' : '&#9662;') + ' </span>' +
    '<span class="loom-sh-city" onclick="window.loomShopping&&window.loomShopping.market()" title="' + (atMkt ? 'you\'re in the market: BUY works here' : 'walk to the commodities market in Delos (room ' + SH.mktRoom + ')') + (newest ? '. Offers read ' + agoM(newest) + (oldest !== newest ? '–' + agoM(oldest) : '') + ' ago.' : '') + '" style="cursor:pointer;border-bottom:1px dotted ' + DEEP + ';color:' + AMBER + ';">Delos market</span>' +
    ' <span style="font-family:' + MONO + ';font-size:10px;color:' + MUTED + ';font-variant:normal;letter-spacing:0;">' + (SH.scan ? 'scanning ' + SH.scan.i + ' of ' + SH.scan.names.length + '…' : mNames.length + (mNames.length === 1 ? ' commodity' : ' commodities')) + '</span></span>';
  // The last scan's report in brief (SH.lastReport, this session).
  var LR = SH.lastReport;
  if (LR && !SH.scan && (LR.up || LR.down)) html += '<span title="the last SCAN (' + SH.agoText(LR.at) + ' ago): ' + LR.up + ' dearer, ' + LR.down + ' cheaper than before it; the report is in the main window" style="font-family:' + MONO + ';font-size:10px;margin-left:auto;margin-right:6px;white-space:nowrap;"><span style="color:' + ORG + ';">&#9650;' + LR.up + '</span> <span style="color:' + GRN + ';">&#9660;' + LR.down + '</span></span>';
  // Whose shop the shop BUY/SELL columns show: a chip opening a row of cities
  // (no form fields in tabs: Nexus redraws them).
  var mCity = SH.mktCityOf(), mCityName = mCity ? (SH.wares[mCity].area || mCity) : '';
  if (wShops.length && !SH.marketFolded) html += '<span onclick="window.loomShopping&&window.loomShopping.mktCityMenu()" title="whose commodity shop the shop BUY and shop SELL columns show" style="cursor:pointer;padding:0 5px;border:1px solid ' + (mCity ? AMBER : DEEP) + ';color:' + (mCity ? AMBER : DIM) + ';letter-spacing:0.08em;font-size:9px;white-space:nowrap;' + (LR && !SH.scan && (LR.up || LR.down) ? '' : 'margin-left:auto;') + 'margin-right:6px;">SHOPS: ' + esc(mCity ? mCityName.toUpperCase() : 'ALL') + ' ' + (SH.mktCityMenu ? '&#9652;' : '&#9662;') + '</span>';
  html += '<span onclick="window.loomShopping&&window.loomShopping.scan()" title="' + (SH.scan ? 'stop the scan' : 'CM LIST every commodity known, hidden, one at a time (works anywhere)') + '" style="cursor:pointer;padding:0 5px;border:1px solid ' + AMBER + ';color:' + AMBER + ';letter-spacing:0.08em;font-size:9px;">' + (SH.scan ? 'STOP' : 'SCAN') + '</span></div>';
  if (!SH.marketFolded && SH.mktCityMenu && wShops.length) {
    var cityChip = function (i, label, on) { return '<span onclick="window.loomShopping&&window.loomShopping.mktCity(' + i + ')" style="cursor:pointer;padding:0 6px;margin:2px 4px 0 0;display:inline-block;border:1px solid ' + (on ? AMBER : DEEP) + ';color:' + (on ? AMBER : TXT) + ';font-family:' + SERIF + ';font-size:11px;">' + esc(label) + '</span>'; };
    html += '<div style="margin-top:4px;text-align:right;">' + cityChip(-1, 'All shops (best)', !mCity) + wShops.map(function (w, i) { return cityChip(i, (SH.wares[w].area || w) + (SH.wares[w].imported ? ' \u21e3' : ''), w === mCity); }).join('') + '</div>';
  }
  if (!SH.marketFolded) {
    if (!mNames.length) html += '<div style="margin-top:4px;font-family:' + SERIF + ';font-style:italic;font-size:12px;color:' + MUTED + ';">No offers read yet: SCAN, or CM LIST a commodity.</div>';
    else {
      var wl = {}, inRift = {};
      for (var mi2 in SH.mins) if (SH.mins.hasOwnProperty(mi2)) wl[SH.commodityOf(mi2)] = mi2;
      // Your own stock: the rift's Commodities, by the commodity each one is.
      for (var ri in SH.rift) if (SH.rift.hasOwnProperty(ri) && SH.isCommodity(ri)) inRift[SH.commodityOf(ri)] = ri;
      html += '<table style="border-collapse:collapse;width:100%;margin-top:4px;font-family:' + MONO + ';font-size:10px;">';
      html += '<tr>' + ['commodity', 'best offer', 'stock', 'rift', mCity ? esc(mCityName) + ' BUY' : 'shop BUY', mCity ? esc(mCityName) + ' SELL' : 'shop SELL'].map(function (h, i) { return '<th style="text-align:' + (i ? 'right' : 'left') + ';font-weight:normal;color:' + MUTED + ';padding:2px 4px;border-bottom:1px solid ' + RULE + ';">' + h + '</th>'; }).join('') + '</tr>';
      for (var mr = 0; mr < mNames.length; mr++) {
        // shopBest: the cheapest shop to buy from (in stock); shopPays: the
        // shop paying the most for it (We Buy At), green when that beats the
        // market's best offer (buy here, sell there).
        // With a city chosen, only its shop counts; its price shows even
        // with none in stock (struck out, as in the price table).
        var key = mNames[mr], MK = SH.market[key], best = MK.asks[0], shopBest = null, shopPays = null, shopOut = null;
        for (var ws2 in SH.wares) if (SH.wares.hasOwnProperty(ws2)) {
          if (mCity && ws2 !== mCity) continue;
          var e2 = SH.wares[ws2].items[key];
          if (mCity && e2 && e2[0] > 0 && e2[1] === 0) shopOut = { p: e2[0], c: SH.wares[ws2].area || ws2 };
          if (e2 && e2[0] > 0 && e2[1] !== 0 && (!shopBest || e2[0] < shopBest.p)) shopBest = { p: e2[0], c: SH.wares[ws2].area || ws2 };
          if (e2 && e2[3] > 0 && (!shopPays || e2[3] > shopPays.p)) shopPays = { p: e2[3], c: SH.wares[ws2].area || ws2 };
        }
        var mcol = !shopBest ? TXT : (best[0] < shopBest.p ? GRN : (best[0] > shopBest.p ? ORG : TXT));
        var depth = MK.asks.slice(0, 6).map(function (a) { return SH.n(a[1]) + ' at ' + SH.money(a[0]); }).join('\n');
        var mine2 = wl[key];
        var mOpen = SH.mktOpen === key;
        html += '<tr class="loom-sh-row"><td onclick="window.loomShopping&&window.loomShopping.mktOpen(' + mr + ')" title="' + (mOpen ? 'hide' : 'show') + ' its best offer over the last ' + SH.histDays + ' days' + (mine2 ? '; you keep a minimum of ' + esc(mine2) : '') + '" style="cursor:pointer;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';font-family:' + SERIF + ';font-size:12px;color:' + (mine2 || mOpen ? TXT : MUTED) + ';"><span style="font-size:9px;color:' + (mOpen ? AMBER : DIM) + ';margin-right:3px;">' + (mOpen ? '&#9662;' : '&#9656;') + '</span>' + esc(MK.name) + (mine2 ? ' <span style="color:' + AMBER + ';">&bull;</span>' : '') + '</td>' +
          '<td title="' + esc('cheapest offers (read ' + agoM(MK.at) + ' ago):\n' + depth) + '" style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + mcol + ';">' + SH.n(best[0]) + '</td>' +
          '<td style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + MUTED + ';">' + SH.n(best[1]) + '</td>' ;
        var rk = inRift[key], rn = rk ? SH.rift[rk][0] : null, rmin = rk && SH.mins[rk] !== undefined ? SH.mins[rk] : null, rlow = rmin !== null && rn < rmin;
        html += '<td title="' + esc(rk ? rk + ' in your rift' + (rmin !== null ? ', minimum ' + SH.n(rmin) : '') : 'none in your rift (when it was last read)') + '" style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + (rn === null ? DIM : (rlow ? ORG : TXT)) + ';">' + (rn === null ? '&mdash;' : SH.n(rn)) + '</td>';
        var bTip = shopBest ? (mCity ? shopBest.c + ' sells at ' : 'cheapest city shop to buy from: ' + shopBest.c + ' sells at ') + SH.money(shopBest.p) : (shopOut ? shopOut.c + ' sells at ' + SH.money(shopOut.p) + ' but has none in stock' : (mCity ? mCityName + ' doesn\'t sell it' : 'no shop read sells it (in stock)'));
        var bShow = shopBest || shopOut;
        // The city's name is the column's header when one is chosen.
        html += '<td title="' + esc(bTip) + '" style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + (shopBest ? TXT : DIM) + ';white-space:nowrap;' + (!shopBest && shopOut ? 'text-decoration:line-through;' : '') + '">' + (bShow ? SH.n(bShow.p) + (mCity ? '' : ' <span style="font-family:' + SERIF + ';color:' + MUTED + ';">' + esc(bShow.c) + '</span>') : '&mdash;') + '</td>';
        var pcol = !shopPays ? DIM : (shopPays.p > best[0] ? GRN : TXT);
        html += '<td title="' + esc(shopPays ? (mCity ? '' : 'city shop paying the most: ') + shopPays.c + ' pays ' + SH.money(shopPays.p) + (shopPays.p > best[0] ? ', more than the market\'s best offer' : '') : (mCity ? mCityName + ' doesn\'t buy it' : 'no shop read buys it')) + '" style="text-align:right;padding:2px 4px;border-bottom:1px dotted ' + RULE + ';color:' + pcol + ';white-space:nowrap;">' + (shopPays ? SH.n(shopPays.p) + (mCity ? '' : ' <span style="font-family:' + SERIF + ';color:' + MUTED + ';">' + esc(shopPays.c) + '</span>') : '&mdash;') + '</td></tr>';
        if (mOpen) html += '<tr><td colspan="6" style="padding:0;border-bottom:1px dotted ' + RULE + ';">' + mktChart(key, shopBest, shopPays) + '</td></tr>';
      }
      html += '</table>';
      html += '<div style="margin-top:3px;font-family:' + SERIF + ';font-style:italic;font-size:11px;color:' + MUTED + ';">The cheapest offer per commodity, green when it beats ' + (mCity ? esc(mCityName) + '\'s shop' : 'every shop') + ', orange when ' + (mCity ? 'it\'s' : 'a shop is') + ' cheaper; hover it for the next offers. <i>Rift</i>: yours, orange under your minimum. ' + (mCity ? '<i>' + esc(mCityName) + ' BUY</i>: its shop\'s price to you (struck out: none in stock); <i>SELL</i>: what it pays you, green when more than the market\'s best offer. SHOPS chooses another city, or all.' : '<i>Shop BUY</i>: the cheapest city shop to buy from; <i>shop SELL</i>: the one paying the most, green when it pays more than the market\'s best offer. SHOPS narrows both to one city.') + ' Click a commodity for its best offer over the last ' + SH.histDays + ' days. Click <i>Delos market</i> to walk there: CM BUY works only in the market.</div>';
    }
  }
}

var skipped = SH.skipList();
if (skipped.length) {
  html += '<div style="margin-top:8px;font-family:' + SERIF + ';font-size:11px;color:' + MUTED + ';">Skipped: ';
  for (var sk = 0; sk < skipped.length; sk++) html += (sk ? ', ' : '') + '<span onclick="window.loomShopping&&window.loomShopping.unskip(' + sk + ')" title="click to use ' + esc(skipped[sk]) + ' again" style="cursor:pointer;text-decoration:line-through;color:' + DIM + ';">' + esc(skipped[sk]) + '</span>';
  html += ' <span style="font-style:italic;">(click one to use it again)</span></div>';
}
html += '<div style="margin-top:auto;padding-top:6px;font-family:' + SERIF + ';font-style:italic;font-size:11px;color:' + MUTED + ';">Prices are the directory\'s: a shopkeeper\'s policy can change them. Hover an item for every shop that sells it; ⚑ in a choice: sold at a shop already on the list; × removes an item, or on a shop\'s line skips that shop.</div>';
html += '</div>';

// The whole tab in the panel's colour (#355); the × shows on a row's hover.
try {
  var shSt = document.getElementById("loom-shopping-style");
  if (!shSt) { shSt = document.createElement("style"); shSt.id = "loom-shopping-style"; document.head.appendChild(shSt); }
  var shCss = '.flexlayout__tab:has(#loom-shopping) { background: ' + BG + ' !important; } .flexlayout__tab:has(#loom-shopping) > * { min-height: 100%; } ' +
    '#loom-shopping .loom-sh-x, #loom-shopping .loom-sh-fx { visibility: hidden; } #loom-shopping .loom-sh-row:hover .loom-sh-x, #loom-shopping .loom-sh-col:hover .loom-sh-fx { visibility: visible; } #loom-shopping .loom-sh-row:hover, #loom-shopping .loom-sh-pick:hover { background: rgba(224,180,108,0.06); } #loom-shopping .loom-sh-city:hover { color: #e0b46c !important; }';
  if (shSt.textContent !== shCss) shSt.textContent = shCss;
} catch (e) {}
try { set_custom_tab_html("Shopping", html); } catch (e) {}
