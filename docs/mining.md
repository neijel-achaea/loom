# Mining

*Times your prospects, picks the stronghold from the clan log, and drafts the clan log lines.*

<!-- loom:version mining -->
*This page describes mining 0.3.2.*
<!-- /loom:version -->

## What it is

Mining clans find lodes by hiring prospecting crews at strongholds (`PROSPECT HIRE`). The game never tells you when the crew's report is in, and a general crew can only be hired once an hour, so most of mining is watching `COOLDOWNS` and remembering to write the clan log. Mining does that part for you.

When you hire a crew, Mining notes where (from the room: it knows every stronghold's room, and spots "a stronghold" in rooms it doesn't know) and when. When the crew comes back ("Your prospecting crew returns to the mining camp…", about 15 minutes later for a general crew, 5 for a specific one) the line is highlighted and Mining drafts the report line from it. It tells you once when you can prospect again (an hour, or 20 minutes), and suggests `PROSPECT REPORTS` if the crew's return was missed. Walk into a stronghold while you're free to prospect and it says so. `COOLDOWNS` keeps it in step if you hired without it.

It also drafts your lines for the clan log, following the Cyrenian Mining Guild's logging protocol, each with the stronghold in brackets first: a prospect only counts toward the reward tiers when its start says "initiated" or "initiating", and the report gives the lodes found, the mines built, and the type of any lode left with who claimed it:

- on hiring: `[Dakhota Hills] Initiating a general prospect.`
- when the crew returns with every lode built on: `[Dun Valley] Prospect Report: 2 lodes found, with 2 built, none available.`
- when some are free, after `PROSPECT REPORTS` and `PROSPECT HERE`, with `MINING REPORT 5 4 1 carbon available, claimed as city mine`: `[Dakhota Hills] Prospect Report: 5 lodes found, with 4 built, and 1 carbon available, claimed as city mine.` (Count your own new mine among those built; if you give a lode away or have no slots left, `MINING REPORT 5 4 1 carbon available`.)

By default the lines are only shown, as a `WRITELOG CMG …` command to copy. With `MINING AUTOREPORT ON` Mining writes them to the log itself (never while Loom is paused).

## Where to prospect

A stronghold's lodes come back about 12 hours after a prospect (the clan's rule of thumb), so the place to go is the one left alone longest. `MINING WHERE` reads the clan log (`READLOG CMG 0 1` and `READLOG CMG`: yesterday and today, answers hidden) and lists every stronghold, the one with the oldest prospect first: its room, whether its lodes should be back ("ready", or "in 3h 20m"), who prospected it last and when, and the last report after that. The first one is named as the place to go. The Fissure comes last: only ice spawns there, so no generals.

Clan members write the log in their own ways (`[Dakhota Hills] General prospect initiated.`, `GP started GHE …`, `Initiating a prospect for general in Mhojave Desert.`), so a prospect is any line with "general" or "GP" and "prospect", "initiated" or "started", and the stronghold is found by any of its names (GHE, Siroccians, SV N…). A report goes with its writer's last prospect. A line that looks like a prospect but names no stronghold is counted, not guessed. What's read is kept, so strongholds prospected before the last two days keep their dates; your own hires count too. `MINING WHERE CACHED` lists from what was read before, without reading.

Mining walks nowhere and hires nothing: you choose the stronghold, walk there (`ATLAS GO <room>`) and type `PROSPECT HIRE`.

Coming next: reading `PROSPECT REPORTS` and `PROSPECT HERE` to judge lodes, and following your mines to their collapse.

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
| `MINING REPORT <found> <built> [note]` | the report line for your last prospect; note: the type left and its claim (1 coal available, claimed as city mine) |
| `MINING AUTOREPORT [ON\|OFF]` | write log lines to the clan log yourself, or let Mining (default OFF) |
| `MINING WHERE [CACHED]` | reads the clan log (yesterday and today) and ranks the strongholds, longest left alone first; CACHED uses what was read |
| `MINING STRONGHOLDS` | every stronghold, its room, and your last prospect there |
| `MINING RESET` | forget the prospect under way, the cooldown and a clan log read in progress (history kept) |
| `MINING DEBUG` | internal state |
| **PROSPECT HIRE at a stronghold starts the clock: the report comes 15 minutes later (5 for a specific crew), and you can hire again after an hour (20 minutes). The crew's return is announced: Mining drafts the report line from it (and writes it when no lode is free), and says when you can hire again. COOLDOWNS sets the cooldown if you hired without Mining. A stronghold's lodes come back about 12 hours after a prospect.** | |
<!-- /loom:commands -->
