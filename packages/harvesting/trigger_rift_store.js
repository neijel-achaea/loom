if (!client.loom || !client.loom.harvesting || !client.loom.harvesting.plants) run_function("harvesting_setup", [], "harvesting");
var H = client.loom.harvesting;
H.stock[args[2]] = parseInt(args[3].replace(/,/g, ""), 10);
// Learn a plant's rift name (myrrh -> "myrrh gum") only from its own INR.
// The INR of one plant and the HARVEST of the next go on the same balance,
// so a store line can come after the next plant's harvest: it is the
// previous plant's, and must not teach the new one its name (myrrh ->
// ginseng made myrrh read ginseng's stock and be harvested forever).
if (H.inrFor && H.riftNameFits(H.inrFor, args[2])) {
  H.map[H.inrFor] = args[2];
  H.inrFor = null;
}
run_function("harvesting_save", [], "harvesting");
