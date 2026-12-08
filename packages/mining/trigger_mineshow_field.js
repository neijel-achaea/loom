// MINE SHOW: Location/Size/Storage/Daily upkeep/Deployed squads.
if (client.loom && client.loom.mining && client.loom.mining.mshow) {
  var miK = String(args[1]).toLowerCase();
  client.loom.mining.showField(miK == "daily upkeep" ? "upkeep" : miK == "deployed squads" ? "squads" : miK, args[2]);
}
