# Basher

*An attended basher: you start each fight, it keeps attacking on balance and equilibrium, fires battlerage, breaks shields and steps back when you're hurt.*

<!-- loom:version basher -->
*This page describes basher 1.7.0.*
<!-- /loom:version -->

## What it is

Basher takes the repetition out of hunting while you stay at the keyboard. Once it's primed, your own first attack starts a **run**: from then on it sends your class's main attack at your target each time balance and equilibrium come back, until the room has no more of what you're hunting. Then it waits, primed, for your next attack.

<img src="img/basher.png" width="380" alt="The Basher tab: two mob types active in the kill order for the Western Ithmia.">

It is **attended by design**:

- It never starts a fight on its own. You attack first; it carries on.
- It never walks. Its only move is a single step back the way you came when your health or mana runs low.
- It attacks only living mobs in your room, never a player.
- It stands down when someone turns up: another player arriving, a tell to you, or your city channel naming you makes the fight in progress the last one. `BASHER INTERRUPT OFF` turns that off (remembered across loads); enemies still count while the `social-basher` link is on.
- It always loads switched off, and `BASHER STOP` stops it at once.

Along the way it fires battlerage on its own clock, razes a shielded target, asks for a `DIAGNOSE` when a venom confuses you, snaps a dragon free of bindings with `DRAGONFLEX`, purges lingering fractures with `DRAGONHEAL`, and keeps a kill order for each area in the **Basher** tab.

**Basher needs the [hunting](hunting.md) package**: it uses hunting's class data for your main attack, battlerage and shieldbreak, and sends nothing without it.

**Curing is not part of Loom.** Use the game's server-side curing (`CURING ON`) or your own curing system while bashing. `BASHER ON` reminds you of this.

## Commands

<!-- loom:commands basher -->
| Command | What it does |
|---|---|
| `BASHER` | status: off, primed or running, and why it isn't attacking |
| `BASHER ON` | prime it: your next attack starts a run of hunting's main attack on tar |
| `BASHER STOP` | stop at once and stand down (the kill switch); BASHER OFF does the same |
| `BASHER END` | end the run in progress at once, staying primed (F1 during a run) |
| `BASHER WIMPY` | show when it flees |
| `BASHER WIMPY HEALTH\|MANA <1-90\|OFF>` | during a run, flee below this health or mana (health 40, mana 20 by default) |
| `BASHER WIMPY DIR <direction\|OFF>` | where to flee when the way back isn't known |
| `BASHER RAZE [ON\|OFF]` | raze a shielded target with your class's shieldbreak (default ON); no word: show it |
| `BASHER RAGE [ON\|OFF]` | battlerage during a run (default ON), in the class's order; no word: show it |
| `BASHER RAGE KEEP <1-200\|OFF>` | never spend battlerage below this much rage, say 30 to keep a fear ready (default OFF, remembered); razes still spend it |
| `BASHER HEAL [ON\|OFF]` | dragons: DRAGONHEAL when cracked ribs or a skull fracture last 6s, with half your mana or more (default ON); no word: show it |
| `BASHER INTERRUPT [ON\|OFF]` | players arriving, tells and your city channel end the run after this fight (default ON, remembered); no word: show it |
| `BASHER DEBUG` | internal state: the run, its target and why, the room |
| **The Basher tab (create a custom tab named Basher) keeps a kill order per area: new mob types join ignored; ACTIVE ones are targeted by priority, then room order. While primed the basher sets your target to the top one whenever that changes; in a run it takes the next after each kill and ends when none are left. With no active types in an area it follows your own target as before.** | |
| **Another player arriving during a run, a tell to you, or a line on your city channel that names you makes the fight in progress the last: it finishes, nothing new starts, the basher waits primed. BASHER INTERRUPT OFF turns all three off. With social, enemies are named as such and still count with interruptions off (loom link social-basher).** | |
| **In dragonform, while on, being entangled, webbed or bound sends DRAGONFLEX on the next recovery (instant, where WRITHE takes a while); two that don't free you leave it to your curing.** | |
| **Loom has no client-side curing: the basher relies on the game's server-side curing (CURING ON) or your own curing system.** | |
| **A shielded target is razed with your class's shieldbreak when you have the rage (BASHER RAZE); dragons Blast it on recovery while their dragonbreath is up; otherwise attacks wait for the shield to fade.** | |
| **While on, "You are confused as to the effects of the venom." sends DIAGNOSE on the next recovery, once per confusion.** | |
| **It attacks only a living mob in the room (never a player), one attack per recovery; with ACTIVE mobs in the area's kill order (Basher tab) it goes on down it while the room has some, without them it finishes the fight it started with; then the run ends (still primed), and sends nothing while pauseTriggers is on. It always loads OFF. Its only move is wimpy's one step back the way you came; then the run is over and it stays primed.** | |
<!-- /loom:commands -->

### Starting and stopping

`BASHER ON` primes it. Attack your target as you normally would (your F1 key, say): that starts the run. The main window says what it's doing: "[basher] running: STAFF on a forest rat until the room runs out of them."

When the room runs out of targets the run ends and the basher stays primed: "run over, still primed. Attack something to start again."

`BASHER STOP` (or `BASHER OFF`) stops everything at once. While a run lasts, **F1 becomes a lit STOP key** that sends `BASHER END`: the run ends at once and the basher stays primed, so your next attack starts a new one. When the run ends, however it ends, F1 goes back to your main attack. `BASHER` alone says whether it's off, primed or running, and if it's waiting, why (no balance, a shield, low health…). Raising your own shield mid-run (`TOUCH SHIELD`, F12) ends the run the same way, since the next attack would drop it. The shield a kill gives you in the Mnemosyne (the Shattered Glass boon, "A magical shield springs up around you in the wake of your triumph.") doesn't: the run goes on.

<img src="img/fkeys.png" alt="The F-key bar during a run: F1 has become the STOP key.">

The basher also ends the run after 3 attacks in a row that took no balance: something is wrong (no target, a wrong command), and it won't keep sending blindly. It stays primed, so your next attack starts a new run. It sends nothing at all while `pauseTriggers` is on (`LOOM PAUSE ON`).

### The main attack

The attack is hunting's main attack for your class (`HUNTING MAIN`); for dragons, the F1 attack. It's sent bare when balance and equilibrium return, not through the game's queue, with `@tar` replaced by your target. A dragon in `AUTO` mode attacks with incantation instead of gut while an arm is broken or badly damaged, since gut needs both arms; gut comes back once the arm mends.

### Wimpy

During a run, if your health falls below 40% or your mana below 20%, the basher flees: one step back the way you came, on the next balance and equilibrium. The run is then over and it stays primed.

| Command | What it does |
| --- | --- |
| `BASHER WIMPY HEALTH 50` | flee below 50% health (`OFF` to never flee for health) |
| `BASHER WIMPY MANA OFF` | never flee for mana |
| `BASHER WIMPY DIR south` | where to go when the way back isn't known (you arrived by other means) |

If there's no way back and no direction set, it doesn't move: it ends the run and says so.

### Battlerage

On by default (`BASHER RAGE OFF` leaves it to you). During a run, rage abilities go out on their own clock, since they need no balance, in your class's order:

- by default, the 36-rage hit, then the 14-rage hit, then the 25-rage hit while the 36 stays affordable;
- a class can set its own order with conditions. Magi, for instance, cast Firefall first on a clumsy target, then Squeeze, Windlash and Stormbolt.

`BASHER RAGE KEEP <n>` holds some rage back: the basher fires only abilities that leave you at least that much, so `BASHER RAGE KEEP 30` keeps a fear ready, and `BASHER RAGE KEEP 100` holds 100 for a boon that pays per rage held (it spends only what you gain above it). `BASHER RAGE KEEP OFF` spends down to zero again. It's remembered across loads. Razes don't keep it: a shield stops the run, so the shieldbreak goes out whenever you can afford it.

`BASHER RAGE` shows the order for your class, and the rage kept. The basher notes clumsiness (and a few other afflictions) on mobs as their lines come in, for those conditions.

### Shields

When your target raises a shield ("A nearly invisible magical shield forms around…"), attacks hold. With `BASHER RAZE ON` (the default) the basher razes it with your class's shieldbreak as soon as you have the rage, and tries again after 2.5 seconds if the shield is still up. Dragons Blast it on the next recovery while their dragonbreath is up.

Some classes have no shieldbreak key yet: Alchemist (Caustic), Runewarden (Fragment) and Unnamable (Sunder). For them, and with `BASHER RAZE OFF`, attacks wait for the shield to fade. `BASHER` says which it's doing.

### Venom confusion

While the basher is on, "You are confused as to the effects of the venom." sends `DIAGNOSE` on the next recovery, once per confusion, so your curing can see what to cure. With [self](self.md) installed, only self's notice shows ("a venom's effects are unknown"); the basher sends the `DIAGNOSE` all the same.

In dragonform, cracked ribs or a skull fracture that your curing hasn't cured within 6 seconds send `DRAGONHEAL` on the next recovery (`BASHER HEAL`, on by default). Both keep making new afflictions while you carry them, and their cure (applying health to the torso or head) loses to sipping health or mana, so they can linger. To keep it conservative, it goes out only with half your mana or more, at most once every 21 seconds, and never while paused. `DRAGONHEAL` costs equilibrium and 1500 mana and clears a few afflictions, not all of them. Your own F11 counts toward the wait. A server-side curing scenario that runs `PRIOAFF` on these fractures (`CURING SCENARIO`) helps first; this is the backstop.

In dragonform, being entangled, webbed or bound sends `DRAGONFLEX` on the next recovery, before anything else (fleeing included): it frees you at once, where the curing's `WRITHE` takes a while. If two don't free you, the basher says so and leaves the binding to your curing.

## The Basher tab: kill order per area

The **Basher** tab lists the mob types of the area you're in, in kill order.

- Every new mob type you meet in an area joins the list **ignored** (marked NEW).
- Click **ACTIVE** to make a type a target; ▲▼ move it up and down the order.
- Click **»** to flag a type that chases (follows you when you leave the room); it lights orange. Active or ignored, a flagged type shows an orange » after its name in Here (link `basher-room`), so you see who will follow you out. Click it again to unflag. Like the kill order, the flag belongs to the area.
- While primed, the basher keeps your target on the top active mob in the room, using the game's own `settarget`, but only when that changes (a mob arrives, dies or leaves, or you edit the list). A target you pick yourself stays until then. It never attacks on its own.
- In a run, after each kill it takes the next one: active types by the list's order, then the room's order. When none are left, the run ends.

An area with no active types works without the list: the basher follows your own target, finishes that fight, and ends the run (still primed); attack again for the next one, even another mob of the same name.

**Places with no area.** Some places come with no area name: the Mnemosyne, where each wade is your own instance and each ripple brings its own enemies. They share one kill order, kept across visits under *no area (an instance)*. So it never turns into a wall of every enemy you've ever met there, the tab shows only the types you've met since you came in, or since the last ripple ended (the boon screen); the others keep their place in the order, out of sight, until they turn up again. New types join ignored, as anywhere else, so rank a type once (a healer first, say) and it stays ranked in every later wade where it appears.

Named NPCs are best left ignored.

## Setting it up

1. **Import `hunting.nxs` and `basher.nxs`** (see [Getting started](getting-started.md)). Check your class's main attack with `HUNTING MAIN`.
2. **Create the tab.** Add a custom tab named exactly **`Basher`**. If it doesn't appear, reset the UI layout. The training-dummy icon shows after a page reload.
3. **Turn on curing**: `CURING ON` for the game's server-side curing, or your own system.
4. **In a hunting area**, open the Basher tab and switch the mob types you want to ACTIVE, in the order you want them.

## Daily use

1. Walk into a room, `BASHER ON`.
2. Attack the first mob yourself. The basher takes over: attacks, rage, shields, next target.
3. When the room is clear, walk on and attack the next one. The basher is still primed.
4. If someone arrives, it finishes the current fight and waits ("[basher] Ana is here: finishing a forest rat, nothing new after it."). Say hello, then carry on.
5. `BASHER STOP` when you're done, or need your keys back.

## Working with other packages

| Package | How |
| --- | --- |
| hunting | Required: the main attack, battlerage costs and keys, shieldbreak and attack lines all come from hunting's class data (read only). |
| room | Link `basher-room`: Here numbers each living mob in the kill order (filled on your target, outlined in gold on the next), dims the types this area ignores, and shows the basher's state beside the room name (⚔ PRIMED, RUNNING, FLEEING), and puts an orange » after the name of each mob type you flagged as a chaser. |
| social | Link `social-basher`: an enemy arriving during a run is named as such when the basher finishes the fight ("[basher] Grulk (enemy) is here: finishing a forest rat, nothing new after it."). |
| ripples | Link `basher-ripples`: the Ripples tab counts the basher's flees in each ripple of the Mnemosyne. |

Each link is on as soon as both packages are installed; `LOOM LINKS` lists them, `LOOM LINK <id> OFF` switches one off.

## Troubleshooting

- **`BASHER ON` is refused with "PK MODE is on".** PK MODE (Ctrl+F12, [hunting](hunting.md#pk-mode)) is for adventurers; switch it off first.
- **`BASHER ON` but nothing happens.** It waits for your own first attack. `BASHER` says why it isn't attacking.
- **It stopped attacking with "attacks took no balance or equilibrium".** Three attacks took no balance in a row, so the run ended (still primed): check your target is a mob here and `HUNTING MAIN` is the right attack, then attack again. Attacks that bounce off being stunned or knocked down ("You are too stunned…", "You must be standing first.") don't count: they go again on the next recovery.
- **Blackout, or anything that hides your own lines.** Some attacks (a throat thrust that chokes you) black you out for a few seconds: the game stops showing what *you* do. The basher reads balance, equilibrium and rage from the game's data, not from those lines, so it keeps going; a shieldbreak or battlerage ability whose line was hidden counts as used when its rage is seen spent (and a battlerage ability the game refuses as "again so soon" waits for its cooldown).
- **It never razes.** Check `BASHER RAZE`, your rage, and whether your class has a shieldbreak key (see above).
- **It stopped after someone arrived.** That's the design: it finishes the fight in progress and waits primed. Attack again to carry on. If you'd rather it kept going (a busy hunting ground, a long tell conversation), `BASHER INTERRUPT OFF`; `BASHER` reminds you while it's off.
- **A mob type isn't targeted.** New types join ignored; switch them ACTIVE in the Basher tab.
