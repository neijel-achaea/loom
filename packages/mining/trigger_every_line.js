// Every line: only does anything while a READLOG answer is awaited (mining_setup's MI.line).
if (client.loom && client.loom.mining && client.loom.mining.cap) client.loom.mining.line(args[0]);
