// Tab icon: pure CSS keyed on the tab button's title (a pick), so Nexus's
// own redraws cannot undo it.
var miTabs = [["Mining", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M2 5 Q8 0 14 5" fill="none" stroke="#d6a35c" stroke-width="1.6"/><path d="M8 3 L8 15" stroke="#7a5a2e" stroke-width="1.8"/></svg>']];
for (var miI = 0; miI < miTabs.length; miI++) {
  var miId = "tabicon-" + miTabs[miI][0].toLowerCase();
  if (!document.getElementById(miId)) {
    var miSel = '.flexlayout__tab_button[title="' + miTabs[miI][0] + '" i]';
    var miSt = document.createElement("style");
    miSt.id = miId;
    miSt.textContent = miSel + ' > * { display: none !important; } ' + miSel + '::before { content: ""; display: block; width: 20px; height: 20px; margin: auto; background: url("data:image/svg+xml,' + encodeURIComponent(miTabs[miI][1]) + '") center / contain no-repeat; }';
    document.head.appendChild(miSt);
  }
}
run_function("mining_setup", [], "mining");
run_function("mining_render", [], "mining");
