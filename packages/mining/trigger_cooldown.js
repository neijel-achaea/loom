// COOLDOWNS: "Prospecting: 59 minutes and 1 second."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.cooldown(args[1]);
