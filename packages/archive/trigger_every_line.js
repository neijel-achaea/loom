// Every line: only does anything while an answer to READLOG is awaited (archive_setup's A.line).
if (!client.loom || !client.loom.archive || !client.loom.archive.line) run_function("archive_setup", [], "archive");
if (client.loom.archive.cap) client.loom.archive.line(args[0]);
