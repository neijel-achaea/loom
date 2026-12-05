// The archive itself (IndexedDB) and the archive_* variables are left intact.
if (client.loom && client.loom.archive && client.loom.archive.stop) client.loom.archive.stop();
// Leave LOOM and the integrations at once, not at the next load (#137).
if (client.loom && client.loom.registry) {
  if (typeof client.loom.gone == "function") client.loom.gone("archive");
  else delete client.loom.registry.archive;
}
