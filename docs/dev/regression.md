# Regression checklist

One pass through everything Loom does, in game. Run it before a release, and whenever a change touches several packages. It was built from the in-game checklists of every merged pull request up to the 1.0 candidate (#139), with duplicates, version checks and behaviour that has since changed taken out.

## How to run it

- **Copy this page** into a new issue titled "Regression run: <version>", so each box can be ticked there.
- **Use the release candidate**: every package from `dist/` on the branch or tag being tested.
- **Each failure becomes a bug** in the current milestone, linked from the run's issue. Note the package, the step and what happened.
- **Characters:** at least one main (with dragonform if you have it), and an alt of another class. Sections marked *(alt)* want a second character; *(party)* a second player.
- **Keep it current:** when a pull request adds an in-game checklist, add its lasting steps here in the same PR. The per-class rows in section 3 are generated from hunting's class files by `tools/docs.py`: change the class file, not the rows.

## 1. Install and load

- [ ] **Fresh profile, one package:** import it alone. No errors, its install notice shows, `LOOM` isn't needed for it to work, its `HELP` prints. Repeat for each package (or a sample of five, including one with a tab).
- [ ] **Everything:** import every package. `LOOM` lists them all with versions and commands; `LOOM LINKS` lists every link as on.
- [ ] **The basher without hunting:** an orange notice says hunting is needed; nothing is sent.
- [ ] **Reimport over itself:** reimport any package without reloading. Its settings stay, no duplicate timers (no doubled notices).
- [ ] **Upgrade:** import the previous release, change a few settings in several packages, then import the candidate over it. Nothing reset.
- [ ] **Page reload:** every tab redraws; toggles that should load off (basher, harvesting, gathering, transmutation) are off.
- [ ] **`LOOM UPDATES`:** lists what's out of date ("up to date" in lime otherwise). At login on a current profile: nothing. `LOOM UPDATES AUTO OFF`, relog: no check.
- [ ] **Uninstall:** uninstall a package another one shows (social): `LOOM` drops it at once, and Here loses its name colours without a reload. Reinstall: the colours are back.
- [ ] **Retired packages:** with one of Loom's retired packages still installed (crystalism, artificing, elementalism), `LOOM` names it in orange; uninstall it and the line goes without a reload. Your own packages that aren't Loom's: no line, and nothing at the login check.

## 2. Every package

For each package:

- [ ] `<PACKAGE> HELP`: a monospace table, columns aligned, `<…>` visible.
- [ ] Bare `<PACKAGE>` and `<PACKAGE> STATUS`: the same status, in cyan.
- [ ] A typo'd subcommand: orange, pointing to HELP.
- [ ] A setting changed: lime.
- [ ] `<PACKAGE> DEBUG`: its internal state, in cyan.
- [ ] A command that throws away recorded data (`WIPE`, `CLEAR`, `DISCARD`, `FORGET`): without `CONFIRM` it says what would be lost, in orange; with it, done.
- [ ] `<PACKAGE> RESET` (where it exists): working state rebuilt, the player's records kept. The old spelling `REBUILD` (coffers, standings, ledger, dmgchart) is an unknown command.
- [ ] Its tab (if any): the panel colour reaches the bottom of the tab, also after resizing it; the icon shows after a reload.

And for the suite:

- [ ] `LOOM PAUSE ON`: nothing is sent by any package (walk with harvesting, patrolling and sigils on; fish; hunt with the basher primed). `LOOM PAUSE OFF`: all resume.
- [ ] Sleep and meditate: Loom pauses on its own and resumes when you wake or finish.
- [ ] `SHIPRETURN GO` (in a room with mobs not yet probed): Loom pauses at "You stand still…", no probe answers or QW list show during the call, Loom resumes on arrival at the ship. Interrupt one (move): "Thoughts of the vast ocean… fade", `LOOM` no longer paused.
- [ ] `QUIT` mid-hunt: the hunt is filed, herbs go to the rift, gold to the backpack, then you quit.
- [ ] **Themes:** at login the tabs take your city's theme (`LOOM THEME` says which and why). `LOOM THEME MHALDOR`, then `CYRENE`: every open tab changes at once, whole background included; targets, afflictions, plant, standing and group colours read the same in each. `LOOM THEME OFF`: each tab's own colours; `AUTO`: your city's. A cityless character: `LOOM THEME` says so.
- [ ] **`LOOM PERF`:** `LOOM PERF DATA` prints sizes per package at once; `LOOM PERF 60` while hunting or walking prints its report by itself, with package names and trigger patterns; `LOOM PERF 30` then `STOP` prints early, and nothing feels different afterwards.

## 3. Hunting

- [ ] `HUNTING` shows your class, main attack, dragon mode and autogold. On a class with no layout: generic keys and "(not configured yet)".
- [ ] F1 lights on balance and equilibrium; a rage key lights only when ready (off cooldown, global cooldown clear, enough rage).
- [ ] Using a rage ability: its line is tagged (`[WINDLASH]`), its key and the others go dark (global cooldown); they relight on "You can use another Battlerage ability again" and "You can use Windlash again".
- [ ] Using the shieldbreak: tagged, and the other rage keys you can afford **stay lit**. On an unshielded mob: `[NO SHIELD]`.
- [ ] `HUNTING MAIN` lists the main attacks; switching one changes F1 and survives a reload. `HUNTING MAIN TEST = say hello` adds one; `HUNTING MAIN TEST =` removes it.
- [ ] Criticals highlighted by tier; your own only.
- [ ] `HUNTING AUTOGOLD ON`: gold from your kill is picked up (into the backpack with security); someone else's kill: left. `ALL`: anyone's. `OFF`: none.
- [ ] *Dragon:* `HUNTING PARRY ON`; a mob that damages a limb ("...you perceive that he has dealt 30.0% damage to your left leg."): one `CLAWPARRY leftleg`, confirmed, never sent twice; hits on two legs switch it every other blow; `HUNTING` shows the limb. `OFF`: nothing sent.
- [ ] Change class or form: keys and rage costs switch; `HUNTING RAGE` shows only the new class's abilities, cooldowns empty.
- [ ] *Dragon:* F8 cycles PHY → MAG → AUTO; in AUTO, F1 flips between Gut and Incantation as endurance and willpower drain. `HUNTING AFTERFORM DEFCON INIT`, then dragonform: nothing is sent during the transformation (triggers paused, elder dragons too), init after the roar and after it melts. Start dragonform and interrupt it: "dragonform interrupted: Loom resumes.", `LOOM` no longer paused.
- [ ] *Dragon:* use a rage ability, shift form, shift back: the rage keys light again (the shared cooldown never stays stuck), and the basher fires rage.
- [ ] Toggles (Sneak, Weave, Block): the key reads ON/OFF without lighting; typed by hand, the key follows; reload: OFF.
- [ ] `HUNTING HIGHLIGHT OFF`: every key goes dark at once and stays dark (rage, F1, the basher's STOP); the basher still fires rage. `ON`: keys light again. Survives a reload.
- [ ] PK MODE: `HUNTING PK SET F3 Test say pk test`; Ctrl+F12: F3 reads Test (unlit), the other keys unchanged, the basher switches OFF and `BASHER ON` is refused; every tab turns magenta (LOOM THEME says so); Ctrl+F12 again: hunting keys and your theme back. Reload: PK MODE off, the PK key kept (`HUNTING PK LIST`).
- [ ] F8–F12 need Button Count 12; the install notice and `HUNTING HELP` say so.
- [ ] *Command separator* (#410): set Nexus's separator to `;`, `HUNTING BUTTONS`: as Druid, Maul sends wreathe then maul (two commands); the basher's run does the same; a key of your own written `a;b` works by hand and in the basher. Back to `|`: the same.

### Every class

For each class you can play (one row each; the ones you can't, skip): F1 attacks and is tagged; each rage ability is tagged, goes dark after use and relights on its "You can use X again"; the shieldbreak works on a shielded mob; F11 and toggles do what their label says.

<!-- Generated from hunting's class files by tools/docs.py; edit the class file, not these rows. -->
<!-- loom:classes all -->
- [ ] **Alchemist**: F1 Iron; rage: Miasma, Magnesium, Pathogen, Cadmium, Hypnotic, Provoke; shieldbreak: Caustic (on a shielded mob); F11: Tin
- [ ] **Apostate**: F1 Bleed; rage: Convulsions, Burrow, Bloodlet, Possess, Horrify, Provoke; shieldbreak: Pierce (on a shielded mob); F11: Horrify; toggle: Sneak
- [ ] **Bard**: F1 Jab; rage: Moulinet, Howlslash, Cyclone, Trill, Charm, Provoke; shieldbreak: Resonance (on a shielded mob)
- [ ] **Black Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Dragonspit, Dragonsting, Override, Corrode, Dragonfear, Provoke; shieldbreak: Dissolve (on a shielded mob); F11: Dragonheal
- [ ] **Blademaster**: F1 Drawslash, Multislash; rage: Leapstrike, Spinslash, Headstrike, Daze, Nerveslash, Provoke; shieldbreak: Shatter (on a shielded mob)
- [ ] **Blue Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Dragonchill, Glaciate, Frostwave, Ague, Override; shieldbreak: Frostrive (on a shielded mob); F11: Dragonheal
- [ ] **Depthswalker**: F1 Cull; rage: Drain, Lash, Erasure, Curse, Boinad, Provoke; shieldbreak: Nakail (on a shielded mob); F11: Kail
- [ ] **Druid**: F1 Maul; rage: Strangle, Redeem, Ravage, Sear, Glare; shieldbreak: Vinecrack (on a shielded mob); F11: Barrier
- [ ] **Gold Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Overwhelm, Deaden, Psiblast, Psistorm, Psidaze; shieldbreak: Psishatter (on a shielded mob); F11: Dragonheal
- [ ] **Green Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Dragonspit, Scour, Override, Slaver, Dragonsap; shieldbreak: Deteriorate (on a shielded mob); F11: Dragonheal
- [ ] **Infernal**: F1 by weapon specialisation; rage: Ravage, Spike, Hellstrike, Deathlink, Soulshield, Provoke; shieldbreak: Shiver (on a shielded mob); F11: Soulshield
- [ ] **Jester**: F1 Bop; rage: Noogie, Ensconce, Befuddle, Dustthrow, Rap, Provoke; shieldbreak: Jacks (on a shielded mob); F11: Fool
- [ ] **Magi**: F1 Staff; rage: Windlash, Dilation, Squeeze, Firefall, Stormbolt; shieldbreak: Disintegrate (on a shielded mob); F11: Reflection
- [ ] **Monk**: F1 Combo; rage: Spinningbackfist, Tornadokick, Mindblast, Scramble, Ripplestrike, Provoke; shieldbreak: Splinterkick (on a shielded mob); F11: Block toggle
- [ ] **Occultist**: F1 Warp; rage: Harry, Chaosgate, Fluctuate, Temperance, Stagnate, Provoke; shieldbreak: Ruin (on a shielded mob); F11: Simulacrum; toggle: Sneak
- [ ] **Paladin**: F1 Doubleslash; rage: Harrow, Shock, Punishment, Recovery, Provoke, Regeneration; shieldbreak: Faithrend (on a shielded mob); F11: Regeneration
- [ ] **Pariah**: F1 Wrack; rage: Boil, Feast, Spider, Wail, Symphony, Provoke; shieldbreak: Scour (on a shielded mob); F11: Symphony
- [ ] **Priest**: F1 Smite; rage: Torment, Desolation, Hammer, Incense, Horrify, Provoke; shieldbreak: Crack (on a shielded mob); F11: Horrify
- [ ] **Psion**: F1 Overhand; rage: Barbedblade, Devastate, Whirlwind, Regrowth, Terror, Provoke; shieldbreak: Pulverise (on a shielded mob); F11: Indomitability
- [ ] **Red Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Overwhelm, Dragontaunt, Dragonblaze, Flamebath, Scorch; shieldbreak: Melt (on a shielded mob); F11: Dragonheal
- [ ] **Runewarden**: F1 by weapon specialisation; rage: Collide, Onslaught, Etch, Safeguard, Bulwark, Provoke; shieldbreak: Fragment (on a shielded mob); F11: Bulwark
- [ ] **Sentinel**: F1 Doublestrike, Bite, Claw, Maul; rage: Pester, Skewer, Swarm, Tame, Goad, Provoke; shieldbreak: Bore (on a shielded mob)
- [ ] **Serpent**: F1 Garrote; rage: Thrash, Throatrip, Snare, Flagellate, Obliviate, Provoke; shieldbreak: Excoriate (on a shielded mob); F11: Weave toggle; toggle: Sneak
- [ ] **Shaman**: F1 Bleed; rage: Corruption, Haemorrhage, Vurus, Cesaret, Korkma, Provoke; shieldbreak: Vulnerability (on a shielded mob); F11: Korkma
- [ ] **Silver Dragon**: F1 Gut or Incantation, by the F8 mode; rage: Overwhelm, Sizzle, Dragonspark, Stormflare, Galvanize; shieldbreak: Splinter (on a shielded mob); F11: Dragonheal
- [ ] **Sylvan**: F1 Thornrend; rage: Torrent, Sandstorm, Stonevine, Leechroot, Rockshot; shieldbreak: Thornpierce (on a shielded mob); F11: Reflection
- [ ] **Unnamable**: F1 Doublewhirl; rage: Shriek, Destroy, Onslaught, Entropy, Dread, Provoke; shieldbreak: Sunder (on a shielded mob); F11: Dread
<!-- /loom:classes -->

## 4. Basher

- [ ] `BASHER`: OFF, with your class's main attack. `BASHER ON`: primed, the curing reminder once, nothing sent until you attack.
- [ ] Your first attack starts the run (lime). One attack per recovery, no double sends.
- [ ] Several mobs of the same name (no ACTIVE mobs in the area's list), also with a word target (`tar rat`): it kills the one you attacked, then "run over, still primed"; attack again: the next one. Attack in the next room: starts again.
- [ ] Target a player by name: nothing sent.
- [ ] `BASHER STOP` mid-fight: stops at once.
- [ ] **F1:** primed, F1 is unchanged; once a run starts, F1 is a lit STOP key. Pressing it ends the run, the basher stays primed and F1 is the main attack again; the next attack starts a new run. A run that ends by itself (room cleared, wimpy): F1 back too.
- [ ] Three attacks that took no balance: the run ends with an orange notice, still primed (`BASHER` says PRIMED); your next attack starts a new run. Stunned or knocked down mid-run: no miss counted, it carries on after.
- [ ] Blacked out (a throat thrust) while the target shields: the raze goes out unseen, then "shield razed (its rage spent)" and attacks resume; a battlerage ability used while blacked out isn't sent again until "You can use X again."
- [ ] Venom confusion: one `DIAGNOSE` on the next recovery. With self installed only self's notice shows; without it, the basher's.
- [ ] **Own shield:** `TOUCH SHIELD` mid-run ends the run ("you shielded yourself"), still primed. In the Mnemosyne with Shattered Glass, a kill's shield ("in the wake of your triumph") doesn't end it: the next target is attacked.
- [ ] *Dragon, AUTO mode:* an arm broken mid-run ("Your left arm breaks with a loud crack."): incantation goes out until "The bones in your left arm mend.", then gut again.
- [ ] **Rage:** `BASHER RAGE` shows the order (Blue Dragon: Ague > Override > Dragonchill > Frostwave, keeping Override); during a run abilities go out on their own, one per global cooldown, without delaying the main attack. `BASHER RAGE OFF` stops it; the keys still light.
- [ ] **Shields:** a shield holds attacks; with the rage, the shieldbreak goes out at once ("shield razed") and attacks resume; without it, the notice says what's missing. No double raze. *Dragon:* Blast on recovery while dragonbreath is up; without breath, "no dragonbreath" and it waits.
- [ ] **Wimpy:** `BASHER WIMPY` shows 40% health / 20% mana. Drop below in a run: one step back the way you came, "fled", still primed. After a login (no way back) and no `WIMPY DIR`: it says so and doesn't move.
- [ ] **Interruptions:** another player walks in, a tell to you, or your city channel names you, mid-run: orange notice, the current mob dies, nothing new starts. Your own tells and city lines change nothing. An enemy (with social): named as one. Starting with people already there: normal run. `BASHER INTERRUPT OFF`: arrivals and tells don't end the run, `BASHER` says interruptions are off, and it's kept after a reimport; `ON` brings them back.
- [ ] **Kill order:** in a new area its mob types join IGNORED with NEW. Make two ACTIVE and reorder them: Here's badges follow at once. Primed: your target jumps to the top mob when mobs arrive or die; a target you pick stays until the queue changes; no "Your target is now" spam. A run goes through the active mobs in order and stops when only ignored ones are left.

## 5. Defences: DEFCON and Self

- [ ] `DEFCON`: your level (or "5, not applied yet") and class. `DEFCON LIST` by tier, your changes marked `*`.
- [ ] `DEFCON 4` then `DEFCON 3`: only the difference is sent, priority lines hidden. `DEFCON 3` again: full resync.
- [ ] Each class and dragonform keep their own level; switching form says which level applies.
- [ ] Log in: `DEFCON INIT` runs once by itself (`DEFCON INIT AUTO OFF`, relog: nothing). Init order: common commands first, the class's after; a morph's follow-ups after the morph.
- [ ] On an alt missing a skill defence of its table (Vision without Nightsight): `DEFCON INIT` opens no skill popups and says "not learned yet, left out of curing: nightsight…"; `DEFCON INIT` on an alt without Insomnia: no `insomnia` sent, the init notice says "left out, not learned yet: insomnia"; `DEFCON LIST` marks unlearned defences `not learned`; at a level that wants it, its priority is reset and curing doesn't try it. Look up a skill yourself (`AB VISION NIGHTSIGHT` in the client's skills window): its popup still opens. Learn one of them: "<defence> learned: back in curing at DEFCON 4.", its priority sent, gone from the list. On a character who knows everything: no notice.
- [ ] `DEFCON ADD` a defence at a kept tier: priority set at once. `REMOVE` a default: reset; `RESET` it: back. Relog: changes kept. `DEFCON EXPORT` prints a readable table.
- [ ] Insomnia cleared: raised again (not while paused). Choking underwater: pear from the rift.
- [ ] **Self tab:** name, class, level, afflictions and defences fill after `DIAG` and `DEF`; ranks after `SCORE`. One background all the way down, also while resizing; Condition in three columns; ranks stay aligned with or without a ▲/▼.
- [ ] Lose a watched (`SELF WANT`) defence: announced and red; struck through for two minutes. Each class has its own `SELF WANTS`.
- [ ] `SELF KEEP` an affliction: gone from the row and the count.
- [ ] Venom confusion: yellow "diag" chip until `DIAG`.
- [ ] Explorer or XP rank moves: green ▲ / red ▼ against the page load; a new character shows `-` until its first rank.
- [ ] *With DEFCON:* the Defences heading names the level; missing DEFCON defences amber, `SELF WANT` ones red; a stripped DEFCON defence raises no notice. Change level: the watched set follows.

## 6. Room, people and talk

- [ ] **Here:** moving fills the name, with area and environment on the line under it, tags, exits, number, description (folded; click unfolds and it stays so; `ROOM DESC OPEN`). With `BASHER ON`, its chip sits top right, in short and long room names alike.
- [ ] **Remember a room:** REMEMBER in Here's title, walk a few rooms, GO BACK: `PATH FIND` walks you back, "back in …" on arrival, and the button reads REMEMBER again. Reload with a room remembered: still GO BACK. In the remembered room: "remembered"; a click forgets it.
- [ ] Players come and go (yourself left out), full title on hover; flying up leaves, landing joins.
- [ ] Mobs one row each in the room's order; a corpse greyed; picking something up removes it; items merged with a count; fixtures (shrines, benches, monoliths) before things you can take.
- [ ] **Loyals:** stand 3 seconds in a room with someone's loyal: no probe text and no notice show, Here shows ♞ and (owner), group-coloured if social knows them; your own loyal is green with no owner. With the basher installed, a room of mobs ACTIVE in its list sends no probe (`ROOM PROBE DEBUG`); IGNORED ones are still probed. Rooms of ordinary mobs: nothing shows, no line goes missing (`ROOM PROBE DEBUG`: ended by holding or prompt, not timeout). With sigils, harvesting or patrolling on, their answers all show and loyals are still marked. `ROOM PROBE` lists the loyals; `ROOM PROBE OFF` stops probing. Reload the page and walk back in: the knight shows at once, with no probe; `ROOM PROBE FORGET` asks for CONFIRM, then the next visit probes again. `ROOM PROBE IGNORE Qurnok` in Qurnok: the knights' marks go at once; `UNIGNORE` brings them back; a real player's loyal is still marked.
- [ ] Probe kinds: in an Eleusis room with several earthen elementalists, one probe goes out, not one each; Here shows them all green with "loyal to The Verdant Wilds of Eleusis" on hover. Relog, come back: no probe. Another city's guards: probed once per kind, not green. `ROOM PROBE` counts the kinds; `ROOM PROBE FORGET CONFIRM` forgets them too.
- [ ] **Nothing lost to a probe:** walk quickly, and follow someone, through rooms where new mobs appear: nothing is probed in rooms you pass through, every room's title and description show, and no probe answer ("What do you wish to examine?") shows; in a room where mobs attack on arrival, nothing is probed while you're being hit; someone saying something or sending a tell while you move: shown. `ROOM PROBE DEBUG` after a probe lists only the mob's own lines.
- [ ] Targeting (click, `ST`, an alias, `tar`): the right mob glows with its health, at once; after it dies the glow moves to the next row. Target a player: red glow; `ST RAT` afterwards moves it to a rat.
- [ ] A small room fills the whole tab.
- [ ] Newbies (Uaithne, Ithin, Tuqad): green leaf, title on hover. `CWHO` teaches the list. `ROOM NOVICE ADD <another city's title>`: its players get the leaf; `REMOVE Ithin`: Ithin leaves go (Here, Online, Comms); `ROOM NOVICE RESET` and a reload: the three again.
- [ ] **Social:** names coloured in every line, your own in yellow. `SOCIAL ADD friends <someone in the room>`: colour changes at once. `SOCIAL LIST`, `DEL`.
- [ ] Watched people logging in and out: "has awoken" / "has drifted into slumber". No `QW` output in the main window, even lagged, and no "(N total)." line when nobody is hidden.
- [ ] `SOCIAL POLL EVERY 15`: Online's "last poll" moves every 15 s, kept after a reimport; `EVERY 2` refused; `EVERY 5` back to the default.
- [ ] `SOCIAL CLEAR friends` warns with the count; `SOCIAL CLEAR friends CONFIRM` empties it, Online updates.
- [ ] `CITY ENEMIES`: "city enemies loaded n / n". `SOCIAL SYNC OFF` (kept after a reload), `CITY ENEMIES`: no notice, enemies group unchanged; `SYNC ON` loads it again.
- [ ] `HOUSE ENEMIES`: "house enemies loaded n / n". `SOCIAL ADD enemies <name>` then `CITY ENEMIES` and `HOUSE ENEMIES`: the hand-added name stays; `SOCIAL LIST enemies` shows each name's sources (city, house, hand). `SOCIAL SYNC HOUSE OFF` (kept after a reload), `HOUSE ENEMIES`: no notice, group unchanged.
- [ ] **Online tab:** watched people online with colours and "online for"; arrivals glow, departures grey then go; OFFLINE with "last seen" (survives a reload), folds on click or `SOCIAL OFFLINE OFF`. `WATCH`/`UNWATCH` updates it at once.
- [ ] **Atlas find:** `ATLAS FIND crossroads`: a list with your own area first; a name clicked shows that room in the Atlas tab ringed in blue, **walk** goes there. `ATLAS FIND bank IN ashtan` looks in that area only; `ATLAS FIND` alone takes the rings off.
- [ ] **Waypoints:** custom tab `Waypoints`. `WAYPOINTS ADD Rat spot` in a room: it appears under its area, highlighted with HERE; Here shows `⚑ Rat spot`. Elsewhere ⊕ ADD HERE saves the room under its title (its number added when the name is taken). `WAYPOINTS NOTE rat spot quiet at night`, `RENAME rat spot Big rats`: the tab and Here's hover follow. Click the row in another room: `PATH FIND` walks there. Click an area header: folds (names on the header), kept after a reload. × on hover removes it at once. `WAYPOINTS TAG rat spot hunting quiet`: two chips on its row; TAG in the title (or `WAYPOINTS VIEW TAG`) groups by tag, untagged last, line 2 shows the area; `UNTAG … ALL`; `WAYPOINTS TAGS`; the view is kept after a reload. REMEMBER in Here: pinned at the top with GO BACK; FORGET while in it; nothing remembered: REMEMBER HERE.
- [ ] **Questbook backup:** `QUESTBOOK EXPORT <quest>` with a quest whose steps hold quotes, accents and `|`: a `QB1…` code under the notice (one click selects it), on the clipboard. `QUESTBOOK IMPORT <code>`: a new quest with the same steps, its name numbered, open and not followed, with the orange warning. IMPORT in the tab takes a pasted code wrapped over lines. A code with its end cut off: refused, nothing added.
- [ ] **Questbook area:** open a quest, walk to another area, `QUESTBOOK AREA`: it moves under that area's heading, steps and record unchanged. `QUESTBOOK AREA <an existing area in other capitals>`: joins that group, not a new one.
- [ ] **Questbook + NEW:** click **+ NEW** above the list: `questbook new ` in the input line, cursor at the end; type a name and send: the quest opens.
- [ ] **Comms:** says, tells both ways, party, clan and city lines in All, in the same colours as the main window, tagged; date and time on hover; names of people in social's groups coloured anywhere in a line; unread counts on filters, cleared on viewing; Tells newest first, click opens the conversation; click a name → `t <name> `; mute from the tab and `COMMS MUTE`, kept after a reload; header stays at the top.
- [ ] **Comms filters:** Say, Tell, Party, Yell, Shout, City, House, HNT, Clans, then the rest alphabetically. Your clans under **Clans** with one badge; a tag opens one clan, ← clans returns; mute one clan. Emotes, deathsight and partycomms' `[PARTY]` reports never appear (not in All, not counted on Party); ordinary party talk does.
- [ ] **Comms scrolling:** through a busy stretch (well past 200 lines) All stays on the newest line, no jumping. Scroll up to read: the tab stays put while lines come in. Back at the bottom: it follows again. After a reload it opens at the newest lines; switching views starts at the newest.
- [ ] `COMMS CLEAR` asks; `COMMS CLEAR <channel> CONFIRM` clears that channel only.
- [ ] **Standings:** a nudge and `UNDO`; `STANDINGS <name>` shows history, tags, social chips; `SET`; `TAG` and `@tag`; `REVIEW`, `OK`, `SKIP`.
- [ ] **Vision:** a city member in alertness range: line hidden (`VISION HIDE OFF` shows it); an enemy: line coloured, party alert on the set channel.
- [ ] **PartyComms** *(party)*: `PARTYCOMMS TEST` shows two chips with levels, `CLEAR` removes them; `PARTYCOMMS` says "as Name (Class level)" (after a `SCORE` or a relog); in a party, chips for each member with class, level, bars, rage and target (green when shared); no reports or IH lines in the main window; leaving the party switches sharing off with a notice. Reload with members showing: the tab is empty until their next reports, and Here shows no party targets meanwhile.

## 7. Hunting records

- [ ] **Huntstats:** hunt a few minutes: `HUNTSTATS` shows the area, rates, kills, next level, Dragonhood (not on a dragon). The Stats tab's top shows the hunt under way, updating after each kill.
- [ ] Refresh mid-hunt: "resumed hunt in …". Leave the area: filed with a notice; in `HUNTSTATS LOG`, `AREAS` and the tab.
- [ ] A visit under a minute: nothing filed.
- [ ] `HUNTSTATS PARTY ADD Ana Bor`, then reload: `HUNTSTATS PARTY` says no party.
- [ ] Following: someone begins to follow you: "… is in this hunt's party while following", the Stats tab's party row shows them; walk into another area together: the new hunt has them. Lose them (`LOSE <name>`): still in this hunt, not in the next area's. `FOLLOW <name>`, then walk off on your own: `HUNTSTATS PARTY` no longer lists them as following. `HUNTSTATS PARTY DEL <name>` while they follow: out, and their moves don't bring them back until they begin to follow again.
- [ ] Companions: file a hunt with someone in the party: the Stats tab's switch shows COMPANIONS 1; click it: Last 30 days and Lifetime boxes with their name, time together and 1 hunt, the last hunt together on hover; the view is kept after a reload. `HUNTSTATS COMPANIONS` prints the same. `HUNTSTATS WIPE CONFIRM` empties it.
- [ ] `HUNTSTATS SUGGEST`: ten areas; one just hunted says "last today". `SUGGEST WEIGHTS 50 50 0` reorders and survives a reload.
- [ ] *(party)* Party kills: a party member's kill ("… has been slain by <name>.") shows as **party** in This hunt, `HUNTSTATS` and, once filed, the notice ("N kills (party M)"), Last hunt, Lifetime and Recent hunts; a kill by someone outside the party: not counted.
- [ ] *(party)* `PARTY ADD`; people walking through aren't listed; `SPLIT` mid-hunt and at the end; a bystander picking up gold changes nothing; `SPLIT REPORT` reaches party tell; `SPLIT TELL ON` sends it at the end.
- [ ] **DmgChart:** a fight fills both donuts and the rates; crits in the right tier rows (a party member's not counted); bleeding is its own slice and doesn't keep the fight going; a new denizen starts a new fight.
- [ ] Health lasts appears while health falls (after a couple of hits), lengthens on a sip, absent in an easy fight. Below 10 s: one orange warning; recover and drop again: a second one. `DMGCHART WARN 15` / `OFF`, kept after a reload.
- [ ] `DMGCHART START test`, fights, `END`: saved; `LIST`, `SHOW <n>`, `LIVE`. A reload mid-recording resumes it; `DMGCHART RESET` mid-recording clears the live fight and the recording carries on.
- [ ] **LevelGraph:** `LEVELGRAPH` level with decimals and rates, the session (since when, how long) and the time to the next level; the minute graph moves once a minute; `GRAPH LONG OFF`/`ON`, `SIZE 140`.
- [ ] Sessions: the Level tab's "This session" counts from your first prompt; `LEVELGRAPH NEW` restarts it; more than 30 minutes logged off starts a new one at login; `LEVELGRAPH GAP 60` kept after a reload.
- [ ] Die (or let a denizen kill you): a red skull and dashed line on the minute graph at that time; hover: "Slain by <killer> at HH:MM"; still there after a reload; gone once older than the graph's span or after `WIPE CONFIRM`.
- [ ] **Ripples, sharing** *(party)*: `RIPPLES SHARE ON`, wade: each ripple's place and affixes, wave progress, clears and boons go to party tell, once each. In no party: one "You are not the member of any party." and an orange notice, then quiet until the next wade. `SHARE OFF`: nothing.

## 8. Money, items and calendar

- [ ] **Coffers:** "the books are open" within a prompt or two of login. Deposit/withdraw: no change to the session. Pick up or spend: counted. Big gain: lime "Ka-ching"; big loss: orange.
- [ ] Recoup: `COFFERS RECOUP` names the threshold (your /day figure, or 20,000 before it's known); spend more than that in one go: "coffers proposes a goal: earn N gold — earn back…"; a second big spend raises the same proposal; earn it back (fortune at the old level): it goes away. `COFFERS RECOUP OFF` withdraws a pending one; `COFFERS RECOUP 50k` kept after a reload.
- [ ] `COFFERS SESSIONS`, `DAYS`, `CSV`; `GOAL 10k` and its bar; `WIPE` warns; `WIPE CONFIRM` clears books, goal and proposals.
- [ ] Proposals: accepted while a goal is under way, it adds to that goal (earned so far kept, both sources in the tab); with the goal reached, a fresh goal from now; `COFFERS GOAL 50k` replaces whatever goal there was.
- [ ] **Ledger:** the digest prints at login, `DATE` lines hidden; dates read "12th Valnuary". `LEDGER ADD test @ +1 days`, `DONE`; a repeating one moves to its next date; `DROP`; `TOUCH` a standing item. An item another package adds right after login reads "fresh" once the date is known (never "untouched 12280mo").
- [ ] **TalPieces:** a found piece counted and highlighted; listing your pieces reads every page and rebuilds the tab, combines queued (`COMBINE OFF`: none); `NEED` and `RATE` agree with the tab. The graph shows the last 30 days, scaled to them; `SPAN 90` widens it, `SPAN ALL` shows the whole history against the full set, and survives a reload.
- [ ] **Vials:** `VIALS LEARN` hides the table and sets the vials with sips; `VIALS REFILL <elixir>` fills the right one; `ELIXLIST` typed by hand still shows.
- [ ] **Security:** antitheft on, remove a watched item: put back with the red warning. `GG 500`: you get 500, nothing put back, no warning, `SECURITY` still says antitheft ON; `GG`: everything; `PG` puts it back. Gold taken out by hand (`get 10 sovereign from <pack>`): put back with the red warning. With selfishness up, `GIVE` something: selfishness drops and comes back. Autogold fills the backpack.

## 9. Gathering and the city

- [ ] **Fishing:** `CL <direction>` baits and casts; nibble → tease, strike → jerk, hooked → reel, stages marked [1/4]–[4/4]; a new yearly record tells the party "Ding fish!". `FISHING BAIT` changes the bait. It never casts again by itself. Bait turning to dust is hidden.
- [ ] **Fishing bait:** with a bare hook, `CL` baits, then casts once balance is back (no "must regain balance"). After reeling in by hand, `CL` throws no bait away. `FISHING REBAIT ON`: every way a catch ends, and a snapped line, re-baits on balance with a notice, and the next `CL` only casts; `OFF`: CL baits every cast. No pole wielded: the game's complaint makes it wield one.
- [ ] **FishingStats:** your casts, hooks and catches under your name, others' under theirs; the area follows the game; `RANKINGS FISHING` read and a record catch flagged; a session files itself after the gap.
- [ ] **Harvesting:** walk a forest with `HARVESTING ON`: harvests and stores only what's short; rift totals update, and go down when you take plants out (`OUTR 1 <plant>`, then `HARVESTING`); `HARVESTING MIN 500` shrinks the list; reload: off. With one plant's rift slot full ("You may not store any more of that type of thing.") and another short in the same room, `HARVESTING` shows the full one at its real total, not the other's, and it isn't harvested again in the next room.
- [ ] **Remedies:** `REMEDIES POT <your pot>`; `REMEDIES CHECK`: the IR listings hidden, "to brew: …" matches what's below target; `REMEDIES BREW`: brew → pour per remedy, a 30-unit shortfall in two rounds (20 + 10), a remedy without ingredients skipped, the closing "brewed …" line; a pot that wasn't empty is poured first; a rift that fills up stops the run with the sips left in the pot and `REMEDIES CAPS` shows the limit; `REMEDIES STOP` mid-run.
- [ ] **Shopping:** custom tab `Shopping`. In a city, `SHOPPING ADD 3 health`: the DIRECTORY table hidden, the item under its cheapest shop with 3 × price and the total in the title. `SHOPPING ADD 2 vial` with several kinds: the choices listed (notices and a box in the tab); click one or `SHOPPING PICK 1`. An item sold by several shops at one price goes to a shop already on the list. Adding the same item again adds to its quantity. `SHOPPING ADD xyzzy`: "lists nothing" after the game's answer. WALK on a shop's line sends `WALKTO <shop>`, inside a shop its heading reads ◉ HERE and its items show BUY (`BUY <n> <word>`); the "You pay … and receive …" line takes the item off (part of it when fewer came), elsewhere no BUY; `SHOPPING HERE <shop>` ties a differently named room (both refused while paused); × on hover and `SHOPPING REMOVE 1 2` take items off; × on a shop's line skips it (items move on, those sold nowhere else stay, marked), the skipped shop listed under the list, a click brings it back; `SHOPPING CLEAR` asks for CONFIRM; the list is kept after a reload.
- [ ] **Gathering:** `GATHERING ON` reads `IR INGREDIENTS` hidden; walk a jungle, garden, grasslands, valley, forest, underground and river room: only what's short is gathered and stored (seeds and clay's gold flakes too); a room with herbs and materials harvests first, then gathers, never both at once; a failed gather moves on at the next prompt; `GATHERING MIN olive 1000`; reload: off.
- [ ] **Transmutation:** `TRANSMUTATION ON` reads `IR MINERALS` hidden; a mountain room in an area not known yet sends `MINERALS` once and names the area's mineral; in that area only a short mineral is extracted (the line highlighted) and stored, nothing stored after a failed extract, a room extracted this session isn't tried again for an hour; an area whose MINERALS lists nothing is marked empty at once; a forest sends nothing; an underground room with gathering on gathers first, then extracts; `TRANSMUTATION AREAS`; `TRANSMUTATION PREVIEW` reads the rift hidden and shows a plan from the most abundant mineral, held to `BALANCE MAX`; `TRANSMUTATION BALANCE` outside a lab stops at "You must be in a transmutation lab"; in one it sends one `TRANSMUTATE` per mineral, a mineral without the skill is left out from then on and the run goes on, and at the end `INR ALL` stores what was made and the rift is read again; reload: off.
- [ ] **Patrolling:** `PATROLLING ON`, walk: one notice per room and nothing of `PLANTS` shows (a road: one notice too); no shrine notices (shrines show in Here); `SUGGEST`, `STAMP`; replanting logged to the clan with the date.
- [ ] **Sigils:** `SIGILS WATCH ON` in your city: low monoliths flagged with their months, a missing one "no monolith"; walking back in doesn't repeat it; `SIGILS REPORT` with costs; `IGNORE HERE` silences a room; `CLEAR` asks, `CLEAR CONFIRM` empties the flagged list.
- [ ] **Sigils with Here's probes:** walk briskly through rooms where mobs come and go, with watching on: no "no monolith" for a room that has one (the monolith answer would show after it); `SIGILS DEBUG` shows a probe waiting on room, then sent at the next prompt.
- [ ] **Magi (crystals):** `MAGI REFINE 10`: plan line, a REFINE every 1.5 s, rift put away at the end; `REFINE STOP` mid-run; a pearl from a corpse picked up; with `PORTAL ON`, a city member's "Gate." gets a portal, someone else the polite no; attuning pauses Loom until the crystal calls.
- [ ] **Conjuration:** `CONJURATION FLAME`: no "must regain balance" spam, the sigil ends in your inventory; `CONJURATION` shows progress; `STOP` abandons.
- [ ] **Civic:** `CIVIC AIDE ON`/`OFF` sends the duty commands and the clan line; `CIVIC GREET <name>` (and `CT`/`CLT`); a lesson request accepted (not from an enemy); a new citizen escaping is added to social's city group.
- [ ] **Magi (staff and treaties):** `MAGI STAFF FROST`: the staff key casts horripilation after the next prompt; a treaty pauses and resumes with sipping back on.
- [ ] **Magi (upgrade):** a flooded room's line is highlighted cyan; with crystalism or artificing still installed, the warning at load and no pearl picked up twice; after uninstalling them and reloading, `MAGI` shows the old settings.
- [ ] **Numpad movement:** walk on the number pad; 5 goes up, 0 down.
- [ ] **Roleplay:** after login `ROLEPLAY` names your race, class and pronouns; `ROLEPLAY AEM LIST` shows general + race + class with chances adding to 100%. `AEM ADD CLASS 5 <text>`, `EDIT`, `WEIGHT`, `TEST`, `REMOVE` by LIST number. `AEM TIME 1 2` and `AEM ON`: an emote within two minutes, never the same twice running. Hidden (`HIDE` or a shroud), asleep, just hit, or attacking without taking damage: nothing sent, `ROLEPLAY AEM` says what holds it. Say something: the next one a minute later. In dragonform, `LIST` shows only the dragon's list. Reload: AEM as it was, lists and settings kept.

## 10. Integrations

With every package installed, each link does its part, and switching it off (`LOOM LINK <id> OFF`) removes exactly that part and nothing else; `ON` brings it back.

- [ ] `social-room`: players in Here in group colours, group on hover. Off: plain names in Here, Comms unaffected.
- [ ] `social-comms`: talkers, Tells and the conversation header coloured. Off: game colours, Here unaffected.
- [ ] `social-huntstats`: companions, This hunt's party and Recent hunts' "with …" in group colours. Off: plain names, Here and Comms unaffected.
- [ ] `standings-online`: band icon column in Online, arrow after a recent nudge, details on hover.
- [ ] `standings-comms`: standing on hover in Comms only.
- [ ] `standings-login`: "Ana ☺ has awoken." (a Friend; an Acquaintance shows the handshake emoji)
- [ ] `standings-social`: with `SOCIAL COLOURS STANDINGS`, band colours everywhere; people not on the books plain. A nudge across a band changes the colour.
- [ ] `ledger-online` and `ledger-login`: an item naming a watched person puts an amber quill on their Online row (red when overdue, a count for several), and the items after their "has awoken". `DONE`: the quill goes at once.
- [ ] `room-social` and `room-comms`: the newbie leaf in Online and Comms.
- [ ] `patrolling-room`: shrines and totems in Here by their god's stance: friendly green, hostile orange with a tinted row and "⚠ hostile shrine" in the header, an unsorted god plain with the shrine icon (hover: neutral).
- [ ] `sigils-room`: ▮ on monoliths; "⚠ no monolith" in a city room without one (not on a road named after a city, not on an ignored room).
- [ ] `harvesting-room` *(with patrolling on)*: the plants line under the description, green/yellow/red, "⚠ N plants missing"; hidden in rooms not checked.
- [ ] `basher-room`: kill-order badges, the next one outlined, ignored types dimmed, ⚔ state by the room name.
- [ ] `waypoints-room`: a saved room's ⚑ tag in Here, note on hover. Off: no tag, the Waypoints tab unaffected.
- [ ] `room-waypoints`: the remembered room at the top of Waypoints; GO BACK walks, arriving forgets it. Off: no box, Here's button unaffected.
- [ ] `room-basher`: a mob that is someone's loyal has no kill-order number and is never targeted; mobs arriving mid-run are probed after the run.
- [ ] `magi-room`: oysters and dropped pearls green with ◉, hover "drops pearls"; a targeted oyster glows yellow with ◉ kept; with a kill order, badge and ◉ side by side.
- [ ] `partycomms-room` *(party)*: members' names after ◂ on the mobs they target, in the mob names' font and size, moving as they retarget; a member who leaves or stops reporting is gone within ~30 s.
- [ ] `social-basher`: an enemy arriving mid-run is named as one.
- [ ] `harvesting-ledger`: "Harvest run" when a plant is under 90% of its minimum; gone when all are back. `DROP` keeps it away until then.
- [ ] Talismans tab: *surplus* shows only pieces beyond each type's need (kept back highest level first), *needed* returns; the view survives a reload. `TALPIECES SURPLUS` prints the same as one line.
- [ ] `talpieces-ledger`: a complete colour, and spares at 16+; no flicker during a listing.
- [ ] `levelgraph-ledger`: "Reach level N at P%" at the day's first prompt; reaching it: lime "✓ Aim reached", item gone; a reload the same day doesn't bring it back; `DROP` it: back the next day.
- [ ] Aims' progress (#460): both aim items show `x/N` or `P%` and a small bar before "fresh", moving as you play; the Level tab shows the aim (tick, band, line); the Talismans tab its goal bar. `DROP` an aim: it leaves the tab too. `LEVELGRAPH GOAL` / `TALPIECES GOAL` replace the aim in their tab; `OFF` brings it back.
- [ ] `talpieces-aim-ledger`: "Collect N talisman pieces" (the tab's 7-day pace +10%); the Nth piece found: lime notice, item gone. Off: the set and spares reminders stay.
- [ ] `coffers-aim-ledger`: "Earn N gold" at the day's first prompt (7-day net gold a day +10%, two figures); the Coffers tab shows it under the rank bar; a spend moves it back; reached: lime "✓ Aim reached", item gone, tab "reached ✓"; the graphs draw it as a dashed amber "aim N" line (or "aim ↑ N" on the top edge when far); `COFFERS GOAL` replaces it in the tab and on the graphs ("goal N"); `LOOM LINK coffers-aim-ledger OFF` takes it from both. While the aim is unreached, no huntstats or recoup proposals (shopping's GOAL still works); after reaching it, they come again.
- [ ] `magi-ledger`: "Collect N pearls" below 90%; `LEDGER DISMISSED` / `RESTORE magi`.
- [ ] `sigils-ledger`: one "Sigil patrol" item with a due date; a monolith closer to expiry moves the date; `SIGILS CLEAR CONFIRM` takes it back.
- [ ] `self-ledger`: an explorer rank drop adds "Explore a new area"; it stays after recovery and reload; a later drop brings a new one.
- [ ] `huntstats-coffers`: starting a hunt in a known area proposes a goal (~10% over the average); `COFFERS ACCEPT` keeps it after the hunt; not accepted, leaving takes it back; a new area: none.
- [ ] `shopping-ledger`: "Restock" when one of your own minimums is under 90%; gone when all are back. Packages' minimums in watched categories don't add to it.
- [ ] `harvesting-shopping` / `gathering-shopping`: with `SHOPPING WATCH herbs ON`, RESTOCK includes herbs under harvesting's minimums that have no shopping minimum; a shopping minimum wins. Watch off, or link off: only your own minimums.
- [ ] `coffers-shopping`: GOAL by Shopping's total sets (or adds to) the coffers goal; ✓ GOAL until items are added, then GOAL adds only the new gold. Off: no GOAL, `SHOPPING GOAL` refused.
- [ ] `coffers-standings`: 5,000+ gold from someone outside your party suggests a +; less, or from the party: nothing.
- [ ] `huntstats-standings` *(party)*: a 30-minute party hunt suggests a + with each member; shorter: nothing.
- [ ] `dmgchart-huntstats`: the filing notice ends "took N/s (max hit M)"; Stats tab and `AREAS` show it, coloured by `HUNTSTATS TANK`. Reload mid-hunt: no damage figures for that hunt.
- [ ] `defcon-self`: see section 5.

## 11. Docs

- [ ] `python3 tools/docs.py --check` reports the docs up to date.
- [ ] Each package's page still matches what it does (spot-check the packages that changed in this release); a tab that changed has a fresh screenshot (`python3 tools/screens.py`).
