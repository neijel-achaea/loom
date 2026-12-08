// The collapse message: "Your large carbon mine at Atop a narrow ridge collapsed, depleted of resources. 5000 carbon were placed in your rift and …"
if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
client.loom.mining.collapsed(args[1], args[2], args[3], args[4], args[5]);
