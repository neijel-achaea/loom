// "This mine can only have up to 480 troops deployed within it at once."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.full(args[1]);
