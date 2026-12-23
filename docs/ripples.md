# Ripples

*The Mnemosyne's wades, ripple by ripple: places, boons, affixes and runs, in the Ripples tab.*

<!-- loom:version ripples -->
*This page describes ripples 0.7.0.*
<!-- /loom:version -->

## What it is

Ripples follows your wades in the Mnemosyne, the roguelike trials beside the whirlpool in ancient Seleucar. It needs nothing from you: it notices the wade starting, each ripple's countdown and `GO!`, each boon screen and claim, and the way out, and keeps a record of every run.

The **Ripples** tab has five views:

- **Wade**, the run under way: the ripple and its place with how often you've survived ripples there (every run, greyed under 3), your lives, the objective and wave progress with a guess at the denizens left, the affixes (each with how often you've survived it), this ripple's and this run's time, kills, xp and gold an hour and damage taken, the damage by type at this place (what it dealt you in earlier ripples, every run, with this ripple's added as it comes, so you know what's coming), the boons you've claimed (the four rarest, then the most stacked, then the latest; hover the heading for the rest) beside your **close calls** (lowest health in this ripple and in the run, the basher's flees, lives lost), and each ripple's time against your **personal best** for that place at that depth (gold: a new best). While a ripple is under way, the line under its name shows your best there and the time left to beat it (or how far over it you are); clearing it faster says so in the main window too. Experience lost to a death comes off the xp and xp an hour (hover them for how much), and a death makes the ripple's lowest health 0%.
- **Ripples**: the run ripple by ripple (with the lowest health and the basher's flees in each); every place you've met (click one to rename it) (depths, how often you came out without losing a life, xp an hour); your **personal bests**, place by depth (gold: set in the run shown; hover a time for its date and your median there); and a chart of time and damage taken by depth.
- **Boons**: what's on offer now, with what each option did for you before; every boon offered, taken and passed, and the median depth of runs that held it; how much of the codex you've met. The boons on offer depend on the class and race you wade as (every dragon shares one set, whatever its colour), so the list shows by default only the boons that could be offered to you now: ones met with your class and race, or with two or more classes (or races). **show: all** lists every boon. A boon met with only one class so far is tagged "Magi only so far" (a race tag, "Tsol'aa only so far", once two classes have met it): a guess from what you've seen, not read from the boon's text. Runs from before 0.5 don't know who you were, so their boons are never filtered out.
- **Affixes**: each affix seen, from what depth, how often you survived it, and how that compares with every other ripple at the same depths, so a deep affix isn't blamed for the depth.
- **Runs**: your deepest ripple, totals, renown and threads (from the message that comes a minute or so after you leave, credited to the last run), how far runs get (the share that reached each ripple), and the list of runs and how they ended.

![The Wade view, mid-run on ripple 7](img/ripples.png)

A personal best is the fastest **cleared** ripple at that place and depth, every run: a ripple you left or died in isn't a time, but one where you lost a life on the way still counts. Naming an unnamed ripple after a place brings its time into that place's bests.

Damage taken a second is coloured as the Stats tab colours it: green under half of what you heal back, yellow up to it, red above (`HUNTSTATS TANK` when huntstats is installed, else 3% of your max health a second).

The denizens left are a guess: the kills by the last `WADE STATUS`, divided by its wave progress, less the kills since.

Wide tables scroll sideways when the tab is narrow, and keep their place when the tab redraws.

When a boon screen comes up, the main window also gets a line per option: how many times you took it out of how many it was offered, or that it's new.

### What it asks the game

Two things the game only says when asked:

- **`WADE STATUS`** gives the lives, wave progress, objective and the affixes (affixes aren't printed anywhere else). Ripples asks it a moment after `GO!`, after kills, and every 30 seconds in a ripple (`RIPPLES POLL` changes that or turns it off).
- **`BOON CLAIMED`**: the line that says you claimed a boon doesn't name it, so Ripples asks once after each claim. Its table (boon, echoes, rarity) tells which option you took, and gives each boon's rarity for the Boons view.

### Sharing with your party

`RIPPLES SHARE ON` sends a short party tell, starting `[Ripples]`, as things happen in your wade:

- **a new ripple**: its place with your personal best there at that depth, its affixes with how often you survived each, and the objective (`[Ripples] Ripple 5: Arcadia (my best: 8:12). Affixes: Steel Skin (63% survived, 5/8), Famine. Objective: defeat 1 wave of enemies.`);
- **progress**: when the Wade view's progress bar passes 25%, 50% or 75%, with a guess at the denizens left (`[Ripples] Ripple 5: wave past 50%, about 6 denizens left.`). A jump past two at once tells only the higher;
- **a close call**, when your health drops below 25% (`[Ripples] Close call in ripple 5: down to 18% health!`), told again only after you've been back to 75%;
- **a life lost**, and how many are left;
- **a ripple cleared**, with its time, and the old one when it's a new personal best;
- **the boon you claimed**, with its rarity and echoes, and the median depth your finished runs with it reached;
- **the end of the run**: how deep, how long, the renown.

A record you don't have yet is left out: a first visit, a new affix or a new boon. It's off until you turn it on, and then stays on across sessions. Affixes, progress and lives come from `WADE STATUS`, so with `RIPPLES POLL OFF` the party gets only the place at `GO!`, unless you type `WADE STATUS`. Turned on mid-ripple, it tells the ripple you're in. If the game answers that you're in no party, nothing more is shared until your next wade, or `RIPPLES SHARE ON`.

### What it hides

Only the answers themselves are hidden (the status from its first line to its last, the boon table from its header to its closing rule); a `WADE STATUS` you type yourself is shown as usual (and read too). No question is sent between ripples, and nothing at all while Loom is paused (`LOOM PAUSE ON`), or after you start leaving.

## Commands

<!-- loom:commands ripples -->
| Command | What it does |
|---|---|
| `RIPPLES` | status: the run under way, or the last one |
| `RIPPLES VIEW <view>` | WADE, RIPPLES, BOONS, AFFIXES or RUNS in the tab (or click them) |
| `RIPPLES POLL <seconds>\|OFF` | how often WADE STATUS is asked quietly in a ripple (default 30) |
| `RIPPLES SHARE ON\|OFF` | tell your party each ripple and its affixes, wave progress, close calls, lives lost and boons (default OFF) |
| `RIPPLES NAME <name>\|DEFAULT` | name the place of this ripple (or the last one) |
| `RIPPLES NAME <place> = <name>` | rename any place, for every ripple there (or click it in Ripples) |
| `RIPPLES TOOK <boon>` | set the last boon claimed, when it couldn't tell |
| `RIPPLES END [DIED]` | close the run under way by hand |
| `RIPPLES WIPE` | forget every run, boon and affix (CONFIRM) |
| `RIPPLES RESET` | clear what it's reading, reload runs from saved variables |
| `RIPPLES DEBUG` | internal state |
| **Create a UI tab named 'Ripples'. While you wade it asks WADE STATUS after GO!, after kills and every POLL seconds, and BOON CLAIMED after each claim, and hides only those answers. With SHARE ON it also sends party tells. It sends nothing while Loom is paused.** | |
<!-- /loom:commands -->

`RIPPLES NAME the old monastery` names the place of the ripple you're in (or the last one); `RIPPLES NAME the fey lake = Fey Lake` renames any place as it's shown, and clicking a place in the Ripples view does the same. Names are kept by the line the game prints before `GO!`, so every later ripple there takes the name. Some ripples print no such line: they show as "unnamed" with their depth and start time, and a name you give one (by clicking it in the Wade header, the run's ripples or Places, or `RIPPLES NAME` while you're in it) stays with that ripple alone. Name it after a place you know and it counts with that place from then on. The places met so far already have names. `RIPPLES TOOK Paean` fixes a claim it couldn't tell. `RIPPLES END` closes a run by hand, if the way out was missed.

## Setting it up

1. **Import `ripples.nxs`** (see [Getting started](getting-started.md)).
2. **Create a UI tab named `Ripples`.**
3. Wade. The tab fills itself from the first boon screen.

## Working with other packages

Ripples works on its own. Two of loom's links add to it, each on as soon as both packages are installed:

| Link | With | What it does |
| --- | --- | --- |
| `huntstats-ripples` | huntstats | Damage taken coloured against `HUNTSTATS TANK` (without it: 3% of max health a second) |
| `basher-ripples` | basher | The basher's flees, per ripple and per run |

**Atlas** sketches the ripples' rooms and the **basher** keeps one kill order for them; both notice the boon screen themselves. **Huntstats** files a whole wade under "the ruins of Seleucar"; Ripples is where it's split by ripple.

## Troubleshooting

- **Lives, objective or affixes show "?".** `WADE STATUS` hasn't been read in this ripple: check `RIPPLES POLL` isn't off and Loom isn't paused.
- **A boon shows as "?".** The `BOON CLAIMED` table didn't show which option grew: `RIPPLES TOOK <boon>`, and please report the table.
- **A run never ended.** `RIPPLES END` (or `RIPPLES END DIED`) closes it.
- **A place shows as the game's line.** It's a place not met before: `RIPPLES NAME <name>`.
- **A ripple shows as "unnamed (R2, 16:20)".** The game printed no place line for it (or it couldn't be told from other lines): click it, or `RIPPLES NAME <name>` while you're in it.
