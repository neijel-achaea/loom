// The work is in archive_gmcp (#136: this runs on every GMCP message, so it stays short).
var arH = client.loom && client.loom.hooks && client.loom.hooks.archive;
if (!arH || !arH.gmcp) { run_function("archive_gmcp", [], "archive"); arH = client.loom.hooks.archive; }
arH.gmcp(args);
