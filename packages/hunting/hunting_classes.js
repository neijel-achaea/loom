// hunting_classes -- the per-class tables, one file per class in classes/,
// joined after this header by tools/build.py. Run from hunting_setup on every
// load, so the tables are session data, never variables.
// Each class file adds one entry: HU.classes["<class as GMCP names it>"].
var HU = client.loom.hunting;
// Prefix for battlerage keys: queued, so they fire as soon as you can act.
var huQ = "queue add !wu!t!p ";
HU.classes = {};
// PK MODE's numpad for every dragon colour (Ricardo, 2026-11-08): Ctrl+numpad
// rends a limb, laid out like a body (head on 8, arms on 4 and 6, torso on
// 5, legs on 1 and 3). Each dragon file points its pkPad here.
HU.dragonPkPad = {
  "8": "queue add eb!wu!t!p rend @tar head",
  "4": "queue add eb!wu!t!p rend @tar leftarm",
  "6": "queue add eb!wu!t!p rend @tar rightarm",
  "5": "queue add eb!wu!t!p rend @tar torso",
  "1": "queue add eb!wu!t!p rend @tar leftleg",
  "3": "queue add eb!wu!t!p rend @tar rightleg"
};
// Auto-parry for every dragon colour (#484, HUNTING PARRY): CLAWPARRY takes
// no balance. @limb is the limb as the game writes it ("left leg", "head").
HU.dragonParry = "clawparry @limb";
// Lines every class shares (Provoke, level 100, is the same for all), checked
// after the current class's own lines.
HU.sharedLines = [
  [/^Your back snaps straight as you unleash a fierce bellow at (.*)\.$/, "PROVOKE", "Provoke"],
  // A rage shieldbreak (Caustic, Shiver, Jacks...) on a target with no shield:
  // tagged, but no ability named, so no cooldown starts.
  [/^Your rage is wasted as (.*) is not protected by a shield\.$/, "NO SHIELD"]
];
