// PROSPECT HERE: "You determine that there is a small lode of coal here."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.here(args[1], args[2], args[3]);
