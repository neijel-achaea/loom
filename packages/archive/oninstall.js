run_function("archive_setup", [], "archive");
run_function("archive_gmcp", [], "archive");
client.loom.archive.repair().then(function () { client.loom.archive.reload(); });
display_notice("[archive] installed: keeps your organisations' logs (READLOG) for good, read when you log in. Tell it which: ARCHIVE ADD <org> (the word READLOG takes, e.g. ARCHIVE ADD CYRENE MERCHANTS). Make a custom tab called Archive to see them; ARCHIVE HELP for commands.", "lime");
