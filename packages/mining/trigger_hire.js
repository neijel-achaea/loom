// "You pay the 5000 gold sovereigns in order to hire a general purpose
// prospecting crew. ..."
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.hired(parseInt(String(args[1] || "0").replace(/,/g, ""), 10) || 0, String(args[2] || ""));
