// READLOG <org> [0 <n>]: a wrapper around the game's command (as security's
// GIVE): sent as typed and shown in full; archive keeps what it shows.
if (!client.loom || !client.loom.archive || !client.loom.archive.manual) run_function("archive_setup", [], "archive");
client.loom.archive.manual(args[0], args[1], args[2] !== undefined && args[2] !== "" ? parseInt(args[2], 10) : 0);
