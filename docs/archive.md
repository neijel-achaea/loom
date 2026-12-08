# Archive

*Your organisations' logs (READLOG), read when you log in and kept for good.*

<!-- loom:version archive -->
*This page describes archive 0.4.0.*
<!-- /loom:version -->

## What it is

Every city, house, order and clan keeps a log: donations, credit sales, promotions, offices, upkeep. The game shows each one with `READLOG <org>`, but only for the last 10 days. Archive reads them for you a little after you log in, and keeps every entry for good, so months later you can still see who donated, who was promoted and when.

What you get:

- **Reading by itself.** About ten seconds after you log in, Archive reads each organisation you've listed: every whole day since its last read (up to the 10 the game keeps), then today so far. The game's answers are hidden; one line tells you what's new: `[archive] 14 new: Cyrene 12, Merchants 2. Nothing new from Emnia.`
- **Nothing kept twice.** Reading a day again adds nothing, so Archive can safely read a day more than it strictly needs.
- **Gaps shown.** If you're away for more than 10 days, the days in between are gone from the game. Archive says so (`4 days missed for every organisation (21–24 Nov): older than the game keeps.`) and remembers them as missed, so a gap never looks like a quiet day.
- **The Archive tab** (below).
- **The `ARCHIVE` table**: per organisation, the last day read, the entries kept, quiet days and missed days, with the archive's size and when you last exported it.
- **Export and import.** `ARCHIVE EXPORT` downloads everything as JSON (a full backup) or CSV (to read in a spreadsheet). `ARCHIVE IMPORT` takes an export back, or log text you saved yourself: READLOG output copied into a text file, or a Nexus log.

### The Archive tab

<img src="img/archive.png" width="380" alt="The Archive tab: the last 14 days per organisation as a strip of cells, the organisation filter and search box, and the entries of the last days, newest first.">

- **Last 14 days**: one row per organisation, one cell per day. Filled cells had entries (the brighter, the busier), outlined ones were quiet, hatched orange ones are missed (older than the game kept when Archive got there), and the dashed one is today so far. Hover a cell for its count. Click the heading to fold the strip away on a small screen; folded, it still says how many days are missed. It's open on a new install, and stays as you leave it.
- **Filters**: an organisation dropdown, and **find**: clicking it puts `archive search ` in your input line, so you type the words there and press Enter (× clears the search). Nexus redraws tabs as new lines arrive, which would close an ordinary dropdown or wipe what you were typing in the tab; the dropdowns here stay open, and the typing happens where nothing redraws. A kind dropdown (donations, credit sales, promotions…) appears once entries are sorted into kinds (#558).
- **Entries**: your own name in yellow wherever it appears; newest first, grouped by day, with each day's count per organisation and how many were quiet. 200 at a time; **more** shows the next 200.
- **Times** are shown as the game prints them (its clock runs on GMT). `ARCHIVE TIME LOCAL`, or a click on the time-zone note at the bottom, shows them in your computer's time zone instead, summer time included; entries then group by your days. If the game's clock turns out not to be GMT, `ARCHIVE TIME OFFSET <hours>` corrects it. What's kept and exported always stays in the game's time.
- **export** and **import** at the bottom do what `ARCHIVE EXPORT` and `ARCHIVE IMPORT` do; with one organisation picked in the dropdown, **export** exports only that one.

### Reading a log yourself

`READLOG` still works as always: you see the whole answer. Archive keeps what it shows too, without hiding anything, and says `[archive] kept 3 new from Cyrene.` when something was new (nothing when it wasn't). Reading a whole past day (`READLOG CYRENE 0 3`) also counts that day as read: a quiet day shows as quiet, and a day shown as missed is filled in. While Archive is reading by itself after login, a `READLOG` you type just goes to the game.

### Sharing with another member

Missed a few days? Someone else in the organisation who uses Archive may have them. They type `ARCHIVE EXPORT CYRENE` (or pick Cyrene in the tab and click **export**) and send you the file; your `ARCHIVE IMPORT` adds the entries you don't have, nothing twice, and their days fill in the ones yours shows as missed. A day you read yourself is never overwritten. Keep in mind an organisation's log is its members' business: share it with members.

### Where it's kept

The archive lives **in this browser on this computer** (its IndexedDB storage), not in your Nexus settings, so years of logs fit without slowing anything down: twenty thousand entries, about ten years of a busy city's log, take around 10 MB and are searched in a fraction of a second. Two consequences:

- Playing from another computer or browser starts another archive there. Export from one and import into the other to join them (nothing is doubled).
- Clearing the browser's data for the Nexus site deletes the archive. Archive asks the browser to keep it even when the disk runs low (`persistent storage` in the `ARCHIVE` table; `ARCHIVE PERSIST` asks again), but **`ARCHIVE EXPORT` now and then is your backup**. The table reminds you when the last export is more than a month old.

## Commands

Everything goes through one command, `ARCHIVE`. Commands aren't case-sensitive. This is the list `ARCHIVE HELP` prints:

<!-- loom:commands archive -->
| Command | What it does |
|---|---|
| `ARCHIVE` | what's kept: per organisation, last day, entries, quiet and missed days |
| `ARCHIVE ADD <org> [org...]` | read this organisation's log too (the word READLOG takes: CYRENE) |
| `ARCHIVE REMOVE <org>` | stop reading it (what's kept stays) |
| `ARCHIVE ORGS` | the organisations read |
| `ARCHIVE NAME [org] [name\|CLEAR]` | your own short name for one (MARINERSGUILD Mariners); bare: all |
| `ARCHIVE SEARCH [text]` | show only entries with this text in the Archive tab (bare: clear) |
| `ARCHIVE FETCH` | read the logs now: the days missing since the last read, and today |
| `ARCHIVE AUTO [ON\|OFF]` | read them by itself a little after you log in (default ON) |
| `ARCHIVE KEEP <days>\|ALL` | let entries older than that go (default ALL: keep everything) |
| `ARCHIVE EXPORT [JSON\|CSV] [org]` | download it all, or one organisation's: JSON for IMPORT, CSV for reading |
| `ARCHIVE IMPORT` | pick a file: an export (yours or another member's), READLOG text or a Nexus log |
| `READLOG <org> [0 <n>]` | the game's command, shown as always; what it shows is kept too |
| `ARCHIVE TIME [LOCAL\|GAME]` | times in your computer's time zone, or as the game prints them (default) |
| `ARCHIVE TIME OFFSET <hours>` | the game clock's hours from GMT, if it isn't on GMT (default 0) |
| `ARCHIVE PERSIST` | ask the browser again to keep the archive even when the disk runs low |
| `ARCHIVE DEBUG` | internal state |
| `ARCHIVE RESET` | stop a read in progress and rebuild the helpers (nothing kept is lost) |
| `ARCHIVE WIPE CONFIRM` | throw the whole archive away (organisations and settings stay) |
| **The Archive tab: the last 14 days per organisation (click its heading to fold it), filters,** | |
| **and the entries newest first. Make a custom tab named Archive to see it.** | |
| **The game keeps 10 days of each log; Archive keeps them in this browser (IndexedDB), where** | |
| **years fit. A day missed for longer than 10 days is gone for good, and shown as missed.** | |
| **The archive stays on this computer and browser: ARCHIVE EXPORT now and then keeps a copy.** | |
<!-- /loom:commands -->

## Setting it up

1. **Import `archive.nxs`** (see [Getting started](getting-started.md)).
2. **List your organisations** with the word `READLOG` takes for each: `ARCHIVE ADD CYRENE MERCHANTS`. Clans too: try `READLOG <word>` in the game if you're not sure of one.
3. **Make a custom tab called `Archive`** to see it (see [Getting started](getting-started.md#3-create-the-tabs)).
4. **Optionally, short names**: `ARCHIVE NAME MARINERSGUILD Mariners` shows that organisation as "Mariners" in notices, the table and the tab.
5. **`ARCHIVE FETCH`** reads the 10 days the game still has (or wait for your next login). With several organisations that's many commands, sent one at a time; it takes under a minute.

## Daily use

Nothing: it reads when you log in, and the tab shows what came in. `ARCHIVE` shows what's kept per organisation. Export now and then.

`ARCHIVE AUTO OFF` stops the reading at login, if you'd rather type `ARCHIVE FETCH` yourself. Reading pauses while triggers are paused (`LOOM PAUSE`) and goes on when they're back.

## Working with other packages

Archive works on its own. Loom's integrations add to it; each is a link, on as soon as both packages are installed; `LOOM LINKS` lists them, `LOOM LINK <id> OFF` switches one off.

| Link | With | What it does |
| --- | --- | --- |
| `archive-mining` | mining | The clan log kept here dates Mining's strongholds beyond the two days its own `MINING WHERE` reads (only the clan Mining reads, and only entries newer than the last feed). |
| `social-archive` | social | Names in the Archive tab's entries in their social group's colour (or their standing's colour, with `SOCIAL COLOURS STANDINGS`). |

Links to chronicle, standings, ledger and achievements are planned (#559). Archive offers other packages a read of its entries (`look.entries({ org, since, until, kind, limit })`, oldest first, a promise), which those links will use too.

## Troubleshooting

- **The tab is empty.** Make a custom tab named exactly `Archive` (reset the UI layout if it doesn't appear).

- **"no such organisation: X".** That word isn't one READLOG knows, or you've left that organisation. `ARCHIVE REMOVE X`; what's kept of it stays.
- **"no answer to readlog …".** The game didn't answer within 20 seconds, or answered with a line Archive doesn't know. That organisation is read again next time; please send us the line the game printed (a [bug report](https://github.com/neijel-achaea/loom/issues/new/choose)).
- **Lines of a log show, or a line that wasn't part of it is missing.** Archive knows where an answer ends by your prompt line. With a custom prompt that doesn't show your health and mana as numbers, it falls back on the game's prompt signal, which is less exact. A standard prompt, or one with health and mana, fixes it.
- **"can't open the archive in this browser".** The browser refuses IndexedDB (a private window often does). Use a normal window.
