// PROSPECT YIELD: "... hand it to Thundarsa to handle."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.yielded(args[1]);
