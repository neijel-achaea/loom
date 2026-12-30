# Transmutation

*Extracts the minerals your rift is short of as you walk the mountains, stores them, and balances them in a laboratory.*

<!-- loom:version transmutation -->
*This page describes transmutation 0.2.0.*
<!-- /loom:version -->

## What it is

Transmutation is Loom's package for the Transmutation trade skill. It does two things: extraction, and balancing (below). It extracts the way [harvesting](harvesting.md) does herbs and [gathering](gathering.md) does materials. With it on, every **mountain** or **underground** room (natural or constructed) you enter is checked: if the area's mineral is **below its minimum** in your rift, it is extracted (`EXTRACT CALAMINE`) and put straight into the rift (`INR`).

Every area gives one mineral, and it never changes. Transmutation keeps a map of them: in an area it doesn't know yet, it sends `MINERALS` once in the room you're in, and remembers what it says (a `MINERALS` you type counts too). Rooms don't get worked out, so a `MINERALS` that lists nothing means the whole area has none, and it isn't asked again there. `TRANSMUTATION AREAS` lists what it knows; `TRANSMUTATION AREAS calamine` tells you where to go for one.

It knows your stock from your rift: `TRANSMUTATION ON` (or `TRANSMUTATION STOCK`) reads it with `IR MINERALS`, and every "You store N …" and "You remove N …" line keeps it up to date.

Every mineral has a minimum: 500 by default, or one you set for it.

A room can't be extracted from again for a while, so a room extracted this session isn't tried again for an hour. The `INR` follows only an extraction that worked (it waits in the game's queue for the balance `EXTRACT` takes); one that brings nothing moves on at the next prompts. Transmutation waits for balance and equilibrium, and while another package has a command out, so in an underground room gathering's lumic and dust come first.

### Balancing

`TRANSMUTATION BALANCE` evens out your minerals with `TRANSMUTATE`, the fill-the-bucket way: the mineral your rift holds most of is poured into the others, lowest first, until they all stand at one level and it keeps at least that much itself. It reads your rift first (`IR MINERALS`, hidden), works the plan out and runs it. `TRANSMUTATION PREVIEW` does the same reading and shows the plan without sending anything: how much goes into each mineral, the level they end at, and the free transmutations the game last said were left in your stipend.

Reactants are limited (the city stipend is 200 a month, more cost gold at the alchemists), so a run spends at most `BALANCE MAX` reactants (200 by default), or the free transmutations the game said are left in your stipend when that's fewer (from the last hour), filling the lowest first; the plan says when that's what held the level down. `TRANSMUTATION BALANCE MAX 1000` raises it.

Balancing works on the minerals seen in your rift. `TRANSMUTATION BALANCE SKIP antimony` leaves one out; `BALANCE USE quartz` puts one in though you hold none, or puts back one left out; `BALANCE SKIP` lists both. A mineral the game says you don't have the skill to transmutate into is left out by itself, from then on, and the run goes on: `BALANCE USE` it once you've learnt it.

A run sends one `TRANSMUTATE <n> <most> TO <mineral>` per mineral filled, each when balance and equilibrium are back (2.75 seconds of balance and 100 mana each). Stand in a transmutation laboratory: "You must be in a transmutation lab" stops the run at once. Any other transmutation that neither worked nor took balance has failed (the game says why above, often reactants or mana); the run names it and goes on, and two in a row stop it. At the end it stores what it made, which the game leaves in your inventory (`INR ALL`, so anything else you carry that the rift takes goes in too), and reads your rift again for the real counts. `TRANSMUTATION BALANCE STOP` (or `TRANSMUTATION OFF`) stops it after the transmutation out. Balancing doesn't need `TRANSMUTATION ON`, and nothing is extracted while it runs.

It sends nothing while Loom is paused (`LOOM PAUSE ON`), and it loads off: every session starts with `TRANSMUTATION ON`.

## Commands

<!-- loom:commands transmutation -->
| Command | What it does |
|---|---|
| `TRANSMUTATION` | status: the area here and what is below its minimum |
| `TRANSMUTATION ON\|OFF` | ON also reads your rift (IR MINERALS); loads OFF |
| `TRANSMUTATION MIN <n>` | default minimum for every mineral (default 500) |
| `TRANSMUTATION MIN <mineral> <n>` | minimum for one mineral (DEFAULT to go back to the default) |
| `TRANSMUTATION AREAS [mineral]` | the areas known, by mineral (or where to find one) |
| `TRANSMUTATION FORGET HERE\|<area>` | look the area's mineral up again (CONFIRM) |
| `TRANSMUTATION PREVIEW` | the balance plan: your rift's most abundant mineral into its others, lowest first, to one level |
| `TRANSMUTATION BALANCE` | work the plan out afresh and run it, in a transmutation laboratory |
| `TRANSMUTATION BALANCE STOP` | stop a balance run |
| `TRANSMUTATION BALANCE MAX <n>` | most reactants one run spends (default 200, the monthly stipend) |
| `TRANSMUTATION BALANCE SKIP\|USE <mineral>` | leave a rift mineral out, or put one in you hold none of (SKIP alone lists) |
| `TRANSMUTATION STOCK` | re-read your rift now |
| `TRANSMUTATION RESET` | clear what's out and the rooms extracted this session, reload saved state |
| `TRANSMUTATION DEBUG` | internal state |
| **Extracts in mountain and underground (natural or constructed) rooms. Each area gives one mineral: it sends MINERALS once in an area it doesn't know (yours count too) and remembers it.** | |
<!-- /loom:commands -->

`TRANSMUTATION` shows the area you're in, its mineral, and what's below its minimum among the minerals of the areas you know. `TRANSMUTATION MIN 800` sets the default minimum; `TRANSMUTATION MIN calamine 1000` sets one mineral's; `TRANSMUTATION MIN calamine DEFAULT` puts it back on the default.

`TRANSMUTATION FORGET HERE CONFIRM` (or `FORGET <area> CONFIRM`) drops what it knows of an area, so the next room there is looked up again: for an area marked empty by mistake.

`TRANSMUTATION RESET` clears what's out, forgets the rooms extracted this session, and reloads the saved state.

## Setting it up

1. **Import `transmutation.nxs`** (see [Getting started](getting-started.md)). It needs the Extraction ability of Transmutation.
2. **Set your minimums**: a default, and any mineral you need more or less of.
3. **`TRANSMUTATION ON`**: it reads your rift and starts with the next mountain or underground room you enter.

## Daily use

Turn it on when you go out to extract, walk the areas whose mineral you need, and turn it off when you're done. Back in your laboratory, `TRANSMUTATION PREVIEW` shows how `TRANSMUTATION BALANCE` would even out what you brought home.

## Working with other packages

Transmutation reads nothing from other packages. It waits its turn while any other package has a command out, which keeps it apart from **gathering** and **harvesting** in the same room.

## Troubleshooting

- **It extracts nothing.** Check it's on (`TRANSMUTATION`), the room is a mountain or underground one, the area's mineral is known (`TRANSMUTATION AREAS`) and short. `TRANSMUTATION DEBUG` shows what it wants and, in `waitingOn`, a package it's waiting for.
- **An area shows "no minerals" but has some.** `TRANSMUTATION FORGET HERE CONFIRM` and walk on.
- **A mineral isn't balanced any more.** The game said you lacked the skill for it, so it was left out: `TRANSMUTATION BALANCE SKIP` lists it, `BALANCE USE <mineral>` puts it back.
- **A balance run stops early.** Check you're in a transmutation laboratory with reactants and mana; the game's lines above say which.
- **It keeps extracting something you have plenty of.** The stock it knows may be old: `TRANSMUTATION STOCK`.
