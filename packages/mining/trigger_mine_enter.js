// "You step into the darkened entrance of your coal mine."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.enterMine();
