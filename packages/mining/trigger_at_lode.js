// Room description: "Consulting your report, you note that there should be a coal lode here."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.atLode(args[1]);
