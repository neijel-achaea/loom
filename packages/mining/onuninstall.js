// The mining_* variables are left intact.
if (client.loom && client.loom.registry) {
  if (typeof client.loom.gone == "function") client.loom.gone("mining");
  else delete client.loom.registry.mining;
}
