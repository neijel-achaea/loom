# Social

*Names coloured by who they are to you, notices when the people you watch come and go, and the Online tab.*

<!-- loom:version social -->
*This page describes social 1.4.0.*
<!-- /loom:version -->

## What it is

Social keeps your lists of people (family, order, house, city, enemies, friends, allies) and does three things with them:

- **Colours their names** wherever they appear in the game's text, each group in its own colour, and your own name in yellow.
- **Tells you when they log in or out**: "Ana has awoken." and "Ana has drifted into slumber.", in their group's colour.
- **Draws the Online tab**: the people you watch who are online, how long they've been on, and below, the ones who are offline with when you last saw them.

<img src="img/online.png" width="380" alt="The Online tab: watched people online in their group colours, standings icons, and one offline.">

It finds out who's online by asking the game's `QW` every 5 seconds (`SOCIAL POLL EVERY` changes that) and hiding the reply, so the main window stays clean. Your city's and your house's enemies lists fill the enemies group from the game's own lists (`SOCIAL SYNC` switches that).

## Commands

<!-- loom:commands social -->
| Command | What it does |
|---|---|
| `SOCIAL` | status: list sizes, polling, watched groups |
| `SOCIAL ADD <group> <name>` | add a name to a group (an enemy added by hand stays through every sync) |
| `SOCIAL DEL <group> <name>` | remove it |
| `SOCIAL CLEAR <group> CONFIRM` | remove every name from a group |
| `SOCIAL LIST [group]` | names in a group (no group: counts); enemies show where each came from |
| `SOCIAL COLOR <group\|self> [#rrggbb]` | highlight colour (no colour: back to the default) |
| `SOCIAL COLOURS [GROUPS\|STANDINGS]` | colour names by group (default) or by standing band |
| `SOCIAL TAG <tag> <name>` | mark someone with an icon after their name: novice, lead (org lead), loom (Loom user), kos (kill on sight) |
| `SOCIAL UNTAG <tag> <name>` | take the mark off |
| `SOCIAL TAGS [tag]` | who carries which tag |
| `SOCIAL WATCH [group]` | announce when that group's names log in or out (no group: show) |
| `SOCIAL OFFLINE [ON\|OFF]` | show or fold the Online tab's offline section (clicking its heading flips it too) |
| `SOCIAL UNWATCH <group>` | stop announcing it |
| `SOCIAL POLL ON\|OFF\|NOW` | the QW poll behind the announcements |
| `SOCIAL POLL EVERY [seconds]` | time between polls, 3 to 600 (default 5; no number: show) |
| `SOCIAL SYNC [CITY\|HOUSE] [ON\|OFF]` | load enemies from your city's and house's enemies lists (both ON by default; no CITY/HOUSE: both; no word: show) |
| `SOCIAL RESET` | reload the lists, re-prime the watchlist |
| `SOCIAL DEBUG [ON\|OFF]` | internal state; ON shows each poll |
| **Groups, highest priority first: family, order, house, city, enemies, friends, allies.** | |
| **With SYNC on, CITY ENEMIES and HOUSE ENEMIES each replace only the enemies they brought; enemies you add by hand are never touched.** | |
<!-- /loom:commands -->

### Lists

Names go in a group with `SOCIAL ADD <group> <name>`, for example `SOCIAL ADD friends Ana`. Case doesn't matter. Someone in two groups takes the colour of the first in priority order (family, then order, then house, then city, and so on).

`SOCIAL LIST` gives the size of each group; `SOCIAL LIST friends` lists its names.

**The enemies list** comes from three places, and Social remembers which one brought each name:

- **city**: your city's enemies, reloaded whenever the game shows them (`CITY ENEMIES`, for instance);
- **house**: your house's enemies, reloaded whenever the game shows them (`HOUSE ENEMIES`);
- **hand**: the names you add yourself with `SOCIAL ADD enemies <name>`.

When the game shows one of the lists, only the names that list brought are replaced: someone who's been dropped from your city's list leaves the enemies group unless your house's list or your own hand put them there too. Names you added by hand are never touched by a sync. Social says how many names it loaded, who's new and who's off the enemies list. `SOCIAL LIST enemies` shows where each enemy came from, e.g. `artanis (city, house)`. Only your own city's and house's lists count (the city and house the game names for you); order and other organisations' lists are left alone.

`SOCIAL SYNC CITY OFF` or `SOCIAL SYNC HOUSE OFF` stops one list from changing the group (the names it already brought stay, frozen); `SOCIAL SYNC OFF` stops both, and `ON` brings them back. The settings are saved.

`SOCIAL DEL enemies <name>` takes a name off whatever brought it; if it's still on your city's or house's list, it comes back the next time the game shows that list.

**Emptying a group.** `SOCIAL CLEAR <group> CONFIRM` removes every name from it at once; without `CONFIRM` it only says how many names would go. Clearing enemies while sync is on lasts until the game next shows your city's or house's list.

### Colours

| Group | Default |
| --- | --- |
| family | `#30c4ff` |
| enemies | `#ff5f5f` |
| order | `#e0b8ff` |
| house | `#b8ff29` |
| city | `#27f5c5` |
| allies | `#ff9f4f` |
| friends | `#ffd77f` |
| self (your own name) | `#fdff4d` |

`SOCIAL COLOR friends #88ccff` changes one; `SOCIAL COLOR friends` puts the default back.

`SOCIAL COLOURS STANDINGS` colours names by your standing with each person instead (see [Working with other packages](#working-with-other-packages)); `SOCIAL COLOURS GROUPS` goes back.

### Tags

A tag is a mark you put on someone by hand: a small icon after their name in the Online tab, and in Here and Comms when room and comms are installed. Unlike groups, tags don't colour a name, and a person can carry several. The set is fixed:

| Tag | Icon | For |
| --- | --- | --- |
| `novice` | green leaf | a novice, in a city whose newbies carry no title (Cyrene) |
| `lead` | gold crown | an org lead: a minister, a house or order leader |
| `loom` | lilac weave | a fellow Loom user (set by hand; nothing detects it) |
| `kos` | red crosshair | kill on sight: an especially nasty enemy |

`SOCIAL TAG novice Mealla` puts one on, `SOCIAL UNTAG novice Mealla` takes it off, `SOCIAL TAGS` lists who carries which (`SOCIAL TAGS kos` just one). Hover the icon for the tag's name. Tags stay until you take them off. People tagged `kos` are always in the Online tab (and its offline section), whether or not their group is watched, in their group's colour (the enemies colour if they're in no group); they still bring no login notices unless their group is watched. Room still gives the same leaf to anyone it sees wearing a newbie title, so tag only the ones it can't spot.

### Watching

Every group but enemies is watched on a new install (enemies are still coloured, and vision and the basher still flag them). `SOCIAL UNWATCH city` stops the login and logout notices for your city (useful in a big city), and its people leave the Online tab; their names are still coloured. `SOCIAL WATCH city` brings them back; `SOCIAL WATCH` alone shows which groups are watched.

`SOCIAL POLL OFF` stops the `QW` poll altogether: no notices, no Online updates. `SOCIAL POLL NOW` polls once right away and reports what it found. `SOCIAL POLL EVERY 10` polls every 10 seconds instead of 5 (3 to 600; remembered across loads; `SOCIAL POLL EVERY 5` goes back to the default). A longer gap means arrivals and departures show up a little later.

## Setting it up

1. **Import `social.nxs`** (see [Getting started](getting-started.md)).
2. **Create the tab.** Add a custom tab named exactly **`Online`**. If it doesn't appear, reset the UI layout. Its icon shows after a page reload.
3. **Fill your lists.** `SOCIAL ADD family <name>`, `SOCIAL ADD friends <name>`… and look at your city's enemies once (`CITY ENEMIES`) to load that list.

The first poll after login only takes note of who's online ("primed with N names"); notices start with the next one, so logging in doesn't flood you with everyone already on.

If you used the older highlight and watchlist reflexes (`hl*` and `wl*` variables), Social carries their lists, colours and settings over the first time it loads.

## Daily use

- **Reading the game.** Names you know stand out in every line: says, emotes, who's in the room, channel talk.
- **Who's on.** The Online tab lists the watched people who are online, alphabetically, in their group's colour (hover a name for its group) with their tags, with how long they've been on. Someone who just arrived glows for a few seconds; someone who just left stays greyed for as long. At the bottom, how many people `QW` showed, how many more it can't fully sense (hidden), and how many are online in all.
- **Who isn't.** The **offline** section below lists the other watched people, most recently seen first, with when you last saw them. Click its heading to fold it (or `SOCIAL OFFLINE OFF` to keep it folded).
- **Notices.** "Ana has awoken." when a watched person logs in, "Ana has drifted into slumber." when they leave.

## Working with other packages

Social works on its own. Other packages read its lists when they're installed: **vision** (to hide city members and flag enemies), **magi** (whose portal answers your city) and **standings**. Through Loom's integrations it also shows what other packages know. Each is a link, on as soon as both packages are installed; `LOOM LINKS` lists them, `LOOM LINK <id> OFF` switches one off.

| Link | With | What it does |
| --- | --- | --- |
| `standings-online` | standings | A column in Online with your standing with each person: the band's icon in its colour, an arrow when it moved in the last few days; band, score and recent dealings on hover. Empty for people not on your books. |
| `standings-login` | standings | The band's icon in the login notice: "Ana ☺ has awoken." |
| `standings-social` | standings | With `SOCIAL COLOURS STANDINGS`, names take their standing band's colour everywhere (game text, Online, and Here and Comms). Groups are ignored in this mode: people not on your books stay plain. |
| `ledger-online` | ledger | A quill ✎ in Online on people your open ledger items name (as a capitalised word), with the count when there are several: red when one is overdue, amber when one is due within 5 days. The items on hover. |
| `ledger-login` | ledger | Those items after the login notice: "Ana has awoken. · ledger: #1 Return the book (in 1d)", three at most, then "+N more". |
| `room-social` | room | A green leaf on people last seen with a newbie title (`ROOM NOVICE`; Uaithne, Ithin, Tuqad by default). |

Social also feeds others:

| Link | With | What it does |
| --- | --- | --- |
| `social-room` | room | Players in Here in their group colour, the group on hover, and their tags. |
| `social-comms` | comms | Talkers and the people in Tells in their group colour, and their tags. |
| `social-archive` | archive | Names in the Archive tab's entries in their group colour. |
| `social-huntstats` | huntstats | Companions, the hunt's party and recent hunts' "with …" in the Stats tab in their group colour. |
| `social-basher` | basher | An enemy arriving during a basher run makes the fight in progress the last one. |

## Troubleshooting

- **No login notices.** Check that polling is on (`SOCIAL`) and the person's group is watched (`SOCIAL WATCH`). The first poll after login only primes the list.
- **`QW` output shows up in the main window.** The capture ends on `QW`'s last line ("Plus another N…"). If your game shows something else there, report it with `SOCIAL DEBUG ON` output.
- **"city enemies loaded: 40 / 42 (count mismatch)"** (or house). Some names didn't match the shape Social expects. Report the list as the game showed it.
- **HOUSE ENEMIES loads nothing.** `SOCIAL DEBUG ON`, then `HOUSE ENEMIES`: Social says which header it saw and which house it knows you by. Report both.
- **Standing colours don't show.** `SOCIAL COLOURS STANDINGS` needs standings installed and the `standings-social` link on (`LOOM LINKS`). Until then names stay plain.
