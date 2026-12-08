// "Your prospecting crew returns to the mining camp located at <room>,
// having discovered 2 lodes, with 2 having had mines already built on them."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.returned(args[1], args[2] == "no" ? 0 : args[2], args[3] === undefined || args[3] == "none" || args[3] == "no" ? 0 : args[3]);
