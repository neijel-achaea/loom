# Mining

*Times your prospects, picks the stronghold from the clan log, and drafts the clan log lines.*

<!-- loom:version mining -->
*This page describes mining 0.7.0.*
<!-- /loom:version -->

## What it is

Mining clans find lodes by hiring prospecting crews at strongholds (`PROSPECT HIRE`). The game never tells you when the crew's report is in, and a general crew can only be hired once an hour, so most of mining is watching `COOLDOWNS` and remembering to write the clan log. Mining does that part for you.

When you hire a crew, Mining notes where (from the room: it knows every stronghold's room, and spots "a stronghold" in rooms it doesn't know) and when. When the crew comes back ("Your prospecting crew returns to the mining camp…", about 15 minutes later for a general crew, 5 for a specific one) the line is highlighted and Mining drafts the report line from it. It tells you once when you can prospect again (an hour, or 20 minutes), and suggests `PROSPECT REPORTS` if the crew's return was missed. Walk into a stronghold while you're free to prospect and it says so. `COOLDOWNS` keeps it in step if you hired without it.

It also drafts your lines for the clan log, following the Cyrenian Mining Guild's logging protocol, each with the stronghold in brackets first: a prospect only counts toward the reward tiers when its start says "initiated" or "initiating", and the report gives the lodes found, the mines built, and the type of any lode left with who claimed it:

- on hiring: `[Dakhota Hills] Initiating a general prospect.`
- when the crew returns with every lode built on: `[Dun Valley] Prospect Report: 2 lodes found, with 2 built, none available.`
- when some are free: `[Sarave Foothills] Prospect Report: 5 lodes found, with 3 built, and 1 small coal and 1 small carbon available.` with `MINING REPORT 5 3`, once you've checked them (below). *Built* is the mines already there, the crew's count; a lode you take yourself stays among those available, with its claim: `…, and 1 medium coal available, claimed as city mine.` If you give a lode away or have no slots left, leave it unclaimed.

By default the lines are only shown, as a `WRITELOG CMG …` command to copy. With `MINING AUTOREPORT ON` Mining writes them to the log itself (never while Loom is paused).

## Lodes

When the crew finds free lodes, `PROSPECT REPORTS` lists them (commodity and room); Mining reads the table and says which are on your list. In a lode's room, `PROSPECT HERE` gives its size, and Mining says whether it's worth taking: by default **ironore and coal medium and up, carbon, silver and gold small and up** (Thundarsa: the city doesn't take small coal or most small lodes, and never passes carbon, silver or gold unless tiny). Walking into a lode's room (the game notes "there should be a coal lode here"), Mining reminds you to `PROSPECT HERE`. A lode you give away with `PROSPECT YIELD <id> TO <name>` (in its room) is noted, goes into the report as "yielded to …", and Mining reminds you to message the minister for your finder's fee. With AUTOREPORT on, Mining says when the scribe has recorded its line. `MINING ACCEPT coal small` or `MINING ACCEPT rawstone medium` changes the list, `MINING ACCEPT carbon OFF` takes one off. A partly mined lode (a % in the line) is flagged for you to judge.

`MINING LODES` shows the free lodes of your last prospect with their sizes and verdicts. `MINING CLAIM <id> CITY|PERSONAL` (the ID from `PROSPECT REPORTS`) marks the one you take, and `MINING REPORT <found> <built>` then writes the lodes left for you, claim included. `MINING CLAIM <id> SKIP` marks a lode you're passing on: it's left out of the report's list of lodes, and when every lode left is skipped, the line stops at the mines built (`…, with 3 built.`). With `MINING AUTOCLT ON`, a report with free lodes is also told on the clan's channel (`CLAN CMG TELL`, which leaves your current clan channel alone).

## The Mining tab

Make a custom tab called **Mining**. It has four views, like Ripples, under a header that always shows when you can prospect next and what building a mine needs, in one row: **Gold**, **Stone**, **Iron** and **Warehouse**, each with ✓, ✕ or ? (not known yet: `RIFT COMMODITIES` for stone and iron, `WAREHOUSE LIST` for the warehouse); hover one for its numbers.

![The Mining tab](img/mining.png)

- **Prospect**: the prospect under way (report and next-prospect bars), its free lodes with their verdicts and a city / personal / skip to click (a skipped lode is greyed out and left out of the report), and the report line as it stands, with **write to the log** and **tell the clan** buttons. With nothing under way, it names the stronghold to go to next.
- **Where**: every stronghold as a chip, as many per row as fit, the one left alone longest first, each with a clock that fills as its lodes come back (hover for who prospected it last and the last report); all / mainland / Meropis. Click one to walk there (with Atlas); **read the log** reads the clan log again.
- **Mines**: your mines (lode, upkeep, squads) and the last collapses. The ✕ on a mine takes it off the list (one that collapsed while Mining didn't see the message); the ✕ on a collapse clears it.
- **Legions**: your squads from `LEGION LIST` (and `MORE`), miners first, then soldiers grouped by type. Inside your mine, the tab says where you are, and a free squad's tile deploys it with one click (`LEGION DEPLOY SQUAD <n>`): miners at the end of the tunnel, soldiers at the entrance.

The tab moves on its own only three times: to Prospect when a crew returns, to Legions when you enter your mine, and back when you leave.

## Mines

`MINE LIST` and `MINE SHOW <id>` are read as you type them: `MINING MINES` then shows each mine with the lode it sits on (a large mine on a small lode is still a small lode), its upkeep (MINE SHOW's "daily" upkeep is paid every Achaean day, a real hour; the ministry refunds city mines') and its squads. `CONSTRUCT` notes a new mine on the lode in the room until `MINE LIST` gives it a number.

`MINING READY` checks what building needs, with ✓ and ✗: **1,100 stone and 460 iron** in the rift (the clan guide: 550 stone and 230 iron, twice over; read from `RIFT COMMODITIES` and kept up to date by every "You store" and "You remove"), and **100,000** in the bank. After a build, Mining says what's short now.

A collapse arrives as a message. When you read it (`MESSAGES`), Mining notes what came out and where it went (the rift, and the warehouse when the rift is full: "261 coal were transferred to warehouse #1"), adds it up ("1,917 coal: 1,656 in your rift, 261 in your warehouse #1"), takes the mine off the list (matched by its room's name, also when `MINE LIST` cut that name short), and reminds you: rare minerals are yours; for a city mine, forward the message to the minister and hand the commodities to an aide. Commodities sent to your inventory decay, and Mining says so. A mine that collapsed without Mining seeing it stays listed until the next `MINE LIST`, the ✕ in the tab, or `MINING MINES REMOVE <id>`.

## Where to prospect

A stronghold's lodes come back about 12 hours after a prospect (the clan's rule of thumb), so the place to go is the one left alone longest. `MINING WHERE` reads the clan log (`READLOG CMG 0 1` and `READLOG CMG`: yesterday and today, answers hidden) and lists every stronghold, the one with the oldest prospect first: its room, whether its lodes should be back ("ready", or "in 3h 20m"), who prospected it last and when, and the last report after that. The first one is named as the place to go. The Fissure comes last: only ice spawns there, so no generals.

Clan members write the log in their own ways (`[Dakhota Hills] General prospect initiated.`, `GP started GHE …`, `Initiating a prospect for general in Mhojave Desert.`), so a prospect is any line with "general" or "GP" and "prospect", "initiated" or "started", and the stronghold is found by any of its names (GHE, Siroccians, SV N…). A report goes with its writer's last prospect. A line that looks like a prospect but names no stronghold is counted, not guessed. What's read is kept, so strongholds prospected before the last two days keep their dates; your own hires count too. `MINING WHERE CACHED` lists from what was read before, without reading.

Mining walks nowhere and hires nothing: you choose the stronghold, walk there (`ATLAS GO <room>`) and type `PROSPECT HIRE`.



## Working with other packages

Mining works on its own. Loom's integrations add to it; each is a link, on as soon as both packages are installed; `LOOM LINKS` lists them, `LOOM LINK <id> OFF` switches one off.

| Link | With | What it does |
| --- | --- | --- |
| `archive-mining` | archive | The clan log Archive keeps (when it reads your mining clan: `ARCHIVE ADD CMG`) dates the strongholds beyond the two days `MINING WHERE` reads itself, from the moment the link is on: a fresh install already knows every stronghold Archive has seen prospected. Switched off, what it brought is taken back out. |

## Commands

<!-- loom:commands mining -->
| Command | What it does |
|---|---|
| `MINING` | status: the prospect under way, the next one, and the stronghold here |
| `MINING REPORT <found> <built> [note]` | the report line for your last prospect; built: the mines already there; the note defaults to the lodes left |
| `MINING LODES` | the free lodes of your last prospect, with size and verdict |
| `MINING ACCEPT [<commodity> <size>\|OFF]` | the smallest lode worth taking per commodity (default ironore and coal medium; carbon, silver, gold small) |
| `MINING CLAIM <id> CITY\|PERSONAL\|SKIP\|NONE` | who a free lode goes to, for the report line; SKIP leaves it out of the report |
| `MINING AUTOCLT [ON\|OFF]` | tell report lines with free lodes on the clan's channel (default OFF) |
| `MINING AUTOREPORT [ON\|OFF]` | write log lines to the clan log yourself, or let Mining (default OFF) |
| `MINING WHERE [CACHED]` | reads the clan log (yesterday and today) and ranks the strongholds, longest left alone first; CACHED uses what was read |
| `MINING MINES` | your mines (from MINE LIST and MINE SHOW): lode, upkeep, squads; the last collapse |
| `MINING MINES REMOVE <id>` | take a mine off the list (one that collapsed while Mining didn't see it) |
| `MINING READY` | what building needs: 1,100 stone and 460 iron in the rift (RIFT COMMODITIES), 100,000 in the bank |
| `MINING STRONGHOLDS` | every stronghold, its room, and your last prospect there |
| `MINING RESET` | forget the prospect under way, the cooldown and a clan log read in progress (history kept) |
| `MINING DEBUG` | internal state |
| **PROSPECT HIRE at a stronghold starts the clock: the report comes 15 minutes later (5 for a specific crew), and you can hire again after an hour (20 minutes). The crew's return is announced: Mining drafts the report line from it (and writes it when no lode is free), and says when you can hire again. COOLDOWNS sets the cooldown if you hired without Mining. A stronghold's lodes come back about 12 hours after a prospect.** | |
<!-- /loom:commands -->
