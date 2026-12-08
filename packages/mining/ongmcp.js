// Mining follows the room, what's in it, and the prompt.
var miM = String(args.gmcp_method || "");
if (miM == "Room.Info" || miM == "Char.Vitals" || /^Char\.Items\.(List|Add|Remove|Update)$/.test(miM)) {
  if (!client.loom || !client.loom.mining || !client.loom.mining.times) run_function("mining_setup", [], "mining");
  var MI = client.loom.mining;
  var miG = (args.gmcp_args && typeof args.gmcp_args == "object") ? args.gmcp_args : {};
  if (miM == "Room.Info") MI.enter(miG);
  else if (miM == "Char.Vitals") {
    // The prompt's health and mana, to know the prompt line that ends a READLOG answer.
    if (miG.hp !== undefined && miG.mp !== undefined) MI.vitHM = [String(miG.hp).replace(/\D/g, ""), String(miG.mp).replace(/\D/g, "")];
    MI.tick();
  }
  else if (miG.location == "room") MI.itemsSeen(miM, miG);
}
