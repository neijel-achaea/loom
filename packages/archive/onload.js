// Tab icon: pure CSS keyed on the tab button's title, so Nexus's own
// redraws (selecting, dragging, layout resets) cannot undo it. An archive box.
var tiTabs = [["Archive", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="4" rx="0.8" fill="#9db4c8"/><path d="M2 6.5 H14 V13.2 A0.8 0.8 0 0 1 13.2 14 H2.8 A0.8 0.8 0 0 1 2 13.2 Z" fill="#4f6378"/><rect x="5.5" y="8" width="5" height="1.6" rx="0.8" fill="#dde3e9"/></svg>']];
for (var tiI = 0; tiI < tiTabs.length; tiI++) {
  var tiId = "tabicon-" + tiTabs[tiI][0].toLowerCase();
  if (!document.getElementById(tiId)) {
    var tiSel = '.flexlayout__tab_button[title="' + tiTabs[tiI][0] + '" i]';
    var tiSt = document.createElement("style");
    tiSt.id = tiId;
    tiSt.textContent = tiSel + ' > * { display: none !important; } ' + tiSel + '::before { content: ""; display: block; width: 20px; height: 20px; margin: auto; background: url("data:image/svg+xml,' + encodeURIComponent(tiTabs[tiI][1]) + '") center / contain no-repeat; }';
    document.head.appendChild(tiSt);
  }
}
// A fresh page (nothing of archive's in memory yet, unlike a reimport):
// Nexus loads a character's packages from its settings after logging in,
// so the login's Char.Name has already gone by. The login read then starts
// at the first prompt instead (archive_gmcp, A.pendingLogin).
var arFresh = !(client.loom && client.loom.archive && client.loom.archive.line);
run_function("archive_setup", [], "archive");
run_function("archive_gmcp", [], "archive");
run_function("archive_render", [], "archive");
if (arFresh) client.loom.archive.pendingLogin = true;
client.loom.archive.repair().then(function () { client.loom.archive.reload(); });
