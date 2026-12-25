# Safety and fair play

*What the game allows, what Loom does on its own, and how to stay on the right side of the rules.*

## The game's rules come first

Achaea's rules on triggers and automation are in its help file **[15.8 Triggers, Automation, and Auto](https://achaea.com/game/helpview?id=490)** (`HELP 15.8` in game). Read it before using any package that acts for you. In short:

- Triggers are allowed in most cases.
- **Automating anything you use to gain gold or experience is not**: the help file names auto ratting, fishing, questing, prospecting and hunting among its examples.
- Triggered actions that **someone else can call on you to perform** are not allowed either.
- Summary: if your character can carry on after you walk away from the computer, there's a problem.
- Breaking these rules is treated as a very serious violation, and can cost you your character for good.

Loom can't decide for you what the game allows. The help file is the authority, and the game's administrators are the ones to ask when you're unsure. **You are responsible for how you use these packages.**

## Where Loom stops, and why

Loom is reflexes, not a bot. Every package answers something **you** started, finishes that one thing, and stops. Nothing in Loom keeps you earning gold or experience while you're away from the keyboard, and that's deliberate: it's the line the game draws, and Loom is built to stay on the right side of it.

What that means in practice:

| Loom does | Loom never does |
| --- | --- |
| Reels in the fish you cast for, then stops | Cast again on its own, or fish on in a loop |
| Keeps attacking in the room where **you** started the fight, then stops | Start a fight, walk to the next room, or clear an area on its own |
| Takes one step back when you're badly hurt | Walk anywhere else |
| Harvests and gathers in the rooms **you** walk into | Walk a route for you |
| Sends the game's `PATH FIND` once when **you** click a waypoint or GO BACK; or, with `ATLAS WALK CUSTOM`, walks to the one room **you** click or name in Atlas, a step at a time, and stops there (or as soon as you leave the route) | Chain destinations, or set off on its own |
| Runs a ritual or a refine you asked for, then stops | Start one again on its own |

On top of that:

- The basher finishes the fight in progress and starts no new one when another player arrives, tells you something, or names you on your city channel: someone may want your attention. You can turn this off with `BASHER INTERRUPT OFF`; the basher still needs you there, since every run starts with your own attack and ends when the room is empty. `BASHER` says when interruptions are off.
- Everything that sends commands stops at once with `LOOM PAUSE ON`; the basher has its own kill switch, `BASHER STOP`.
- The basher, harvesting, gathering and transmutation always load **off**, so a reload never leaves them running.
- One package repeats on a timer: **roleplay**'s ambient emotes, an emote every few minutes while you've switched them on. It sends only emotes, earns nothing and moves you nowhere: flavour, not automation of anything you gain from. It holds back while you're hidden, asleep or fighting. Unlike the others it stays as you left it across sessions, and says so when it loads.

### Don't take it further

**Please don't extend Loom past these limits**: no recasting loop for fishing, no walking route for the basher, harvesting, gathering or transmutation, no restart that keeps a run going on its own, no trigger that turns a single action into an endless one. Each of those turns a reflex into a bot, which is exactly what the game forbids and what Loom is built not to be. A modified package that does any of this is no longer Loom, and the risk to your character is yours alone.

The same goes for using the packages as they are: stay at the keyboard while the basher, fishing, harvesting, gathering or transmutation is on, and switch them off when you step away.

## What acts on its own

The packages below send commands without you typing each one. Check them against the rules before relying on them, and never leave them on while you're away.

| Package | What it does by itself | When it stops |
| --- | --- | --- |
| [basher](basher.md) | After your first attack: attacks on each recovery, fires battlerage, razes shields, picks the next target in the room, flees one step when hurt, asks for `DIAGNOSE` | room empty of targets; after the current fight when someone arrives, tells you or names you (unless `BASHER INTERRUPT OFF`); at once with `BASHER STOP` |
| [fishing](fishing.md) | After your cast: teases, jerks and reels on the game's cues | the fish is landed or lost |
| [harvesting](harvesting.md) | While on: harvests and stores what's short in each room you enter | `HARVESTING OFF` |
| [gathering](gathering.md) | While on: gathers and stores what's short in each room you enter | `GATHERING OFF` |
| [transmutation](transmutation.md) | While on: extracts and stores the area's mineral when short, in each mountain or underground room you enter; sends `MINERALS` once in an area it doesn't know | `TRANSMUTATION OFF` |
| [hunting](hunting.md) | Autogold picks up gold from your kills (if set); auto-parry guards the limb a blow damaged (if set), a defence like the game's own curing choosing what to cure | `HUNTING AUTOGOLD OFF`, `HUNTING PARRY OFF` |
| [magi](magi.md) | Picks up pearls; a refine run sends `REFINE` until done; **opens a sonic portal when a city member tells you "Gate."** (off by default) | `MAGI PEARLS OFF`, `REFINE STOP`, `PORTAL OFF` |
| [civic](civic.md) | **Accepts lesson requests** from others (not enemies) | `LOOM PAUSE ON` |
| [conjuration](conjuration.md) | A ritual's steps, one after another | the ritual ends, `CONJURATION STOP` |
| [remedies](remedies.md) | After `REMEDIES BREW`: brews and pours each remedy up to its target, one after another | everything topped up, a problem it can't solve, `REMEDIES STOP` |
| [shopping](shopping.md) | Reads your rift with `IR` (hidden, `MORE` for each page; once at login if you keep minimums); after `RESTOCK`, a `DIRECTORY` lookup per item; after `SCAN`, a `CM LIST` per commodity, one at a time; `INR` for what you bought for a minimum; **answers the market's AGREE**, only right after its own `CM BUY` and within the price it showed you | the reading or list is done; `SHOPPING SCAN STOP` |
| [roleplay](roleplay.md) | An ambient emote every few minutes while `ROLEPLAY AEM` is on (see above) | `ROLEPLAY AEM OFF` |
| [talpieces](talpieces.md) | Queues `TALISMAN COMBINE` for each row of your listing (on by default) | `TALPIECES COMBINE OFF` |
| [defcon](defcon.md) | Sets curing priorities; raises insomnia when it clears; a pear when you choke underwater; setup commands at login | `DEFCON INIT AUTO OFF` for the login part |
| [security](security.md) | Puts back watched items and backpack gold that are taken | `SECURITY ANTITHEFT OFF` |
| [social](social.md) | Polls `QW` every 5 seconds (hidden) | `SOCIAL POLL OFF` |
| [ripples](ripples.md) | While you wade: `WADE STATUS` after `GO!`, after kills and every 30 seconds in a ripple, and `BOON CLAIMED` after each claim (both hidden). With `RIPPLES SHARE ON` (off by default), a party tell at each step of the wade. Questions and party tells only: it never acts in the Mnemosyne | the run ends; `RIPPLES POLL OFF`, `RIPPLES SHARE OFF` |
| [sigils](sigils.md), [patrolling](patrolling.md) | Probe or check each room you enter; patrolling reports lightning to your clan | `SIGILS WATCH OFF`, `PATROLLING OFF` |
| [vision](vision.md), [partycomms](partycomms.md) | Tell your party about enemies nearby; share your vitals | `VISION ALERT OFF`, `PARTYCOMMS OFF` |
| [loom](loom.md) | Agrees to convert up to 100 bound credits into lessons when you ask the game to | — |

Shopping's bold item agrees only to a purchase you just clicked, never to anything else the game asks. The two other bold items answer **other people's requests** (a portal for someone who asks, a lesson someone requests), much like the "tap me" requests city channels already share. They do one thing per request and nothing more.

## Good habits

- **Stay at the keyboard** whenever the basher, fishing, harvesting, gathering or transmutation is on.
- **Switch them off** before you step away: `BASHER STOP`, `HARVESTING OFF`, `GATHERING OFF`, `TRANSMUTATION OFF`, or simply `LOOM PAUSE ON`.
- **When unsure, ask** the game's administration rather than assuming.
- Curing is not part of Loom: use the game's own server-side curing (`CURING ON`).
