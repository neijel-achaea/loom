// "You construct a large mine."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.built(args[1]);
