# Mining

*Times your prospects, knows the strongholds, and drafts the clan log lines.*

<!-- loom:version mining -->
*This page describes mining 0.1.0.*
<!-- /loom:version -->

## What it is

Mining clans find lodes by hiring prospecting crews at strongholds (`PROSPECT HIRE`). The game never tells you when the crew's report is in, and a general crew can only be hired once an hour, so most of mining is watching `COOLDOWNS` and remembering to write the clan log. Mining does that part for you.

When you hire a crew, Mining notes where (from the room: it knows every stronghold's room, and spots "a stronghold" in rooms it doesn't know) and when. It tells you once when the report should be in (15 minutes for a general crew, 5 for a specific one) and once when you can prospect again (an hour, or 20 minutes). Walk into a stronghold while you're free to prospect and it says so. `COOLDOWNS` keeps it in step if you hired without it.

It also drafts your lines for the clan log, in the format the Cyrenian Mining Guild's minister uses:

- on hiring: `Initiating a prospect for general in Dakhota Hills.`
- after `PROSPECT REPORTS`, with `MINING REPORT 5 3 medium coal at 10418`: `Prospect Report: 5 lodes found, 3 taken, leaving 2 lodes available. medium coal at 10418`

By default the lines are only shown, as a `WRITELOG CMG …` command to copy. With `MINING AUTOREPORT ON` Mining writes them to the log itself (never while Loom is paused).

Mining walks nowhere and hires nothing: you choose the stronghold and type `PROSPECT HIRE`.

Coming next: where to prospect from the clan log (read through [archive](archive.md)), reading `PROSPECT REPORTS` and `PROSPECT HERE` to judge lodes, and following your mines to their collapse.

## Commands

<!-- loom:commands mining -->
| Command | What it does |
|---|---|
| `MINING` | status: the prospect under way, the next one, and the stronghold here |
| `MINING REPORT <found> <taken> [note]` | the report line for your last prospect (note: lodes left) |
| `MINING AUTOREPORT [ON\|OFF]` | write log lines to the clan log yourself, or let Mining (default OFF) |
| `MINING STRONGHOLDS` | every stronghold, its room, and your last prospect there |
| `MINING RESET` | forget the prospect under way and the cooldown (history kept) |
| `MINING DEBUG` | internal state |
| **PROSPECT HIRE at a stronghold starts the clock: the report comes 15 minutes later (5 for a specific crew), and you can hire again after an hour (20 minutes). Mining says when each is due. COOLDOWNS sets the cooldown if you hired without Mining.** | |
<!-- /loom:commands -->
