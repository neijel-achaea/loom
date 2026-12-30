# Saved variables

Every variable Loom's packages save: what it holds, the release it first appeared in, and what it was called before (#134). `tools/upgrade.py` reads this page ([Testing](testing.md#3-upgrade-test)): every variable the current build uses must be listed, and every setting must survive an upgrade from every release since 0.2.

**Kinds**

- **setting**: the player chose it. Keeps its value through every upgrade, or is migrated (its old name under *Was*).
- **data**: built up by play (logs, sessions, records). Still there after an upgrade; its value changes as you play.
- **state**: the package's own bookkeeping (your name and class from GMCP, the pause). Rewritten at any time.
- **legacy**: an old name. Read at setup to migrate it into the row that names it under *Was*, then deleted (a few are still read as a fallback, as noted). Listed for as long as the code that reads it is there.

**Rules**

- Renaming or reshaping a variable: the package copies the old one into the new name once on load (only when the new one is empty), then deletes the old one. Add both rows here: the old one as *legacy*, the new one naming it under *Was*.
- A downgrade may start a package fresh, but must never throw.
- `<class>` and `<group>` in a name stand for a family (`self_want_druid`).
- *Since* is the first release whose build used the name. A version after the latest release means it isn't released yet.

## Shared

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `pauseTriggers` | state | 0.1 | "on" while triggers are paused (LOOM PAUSE, or a package waiting on the game) |  |
| `tar` | state | 0.1 | your target, shared with your own aliases |  |
| `debug` | setting | 0.1 | "on" for extra notices from loom, hunting, fishing and basher |  |
| `activeClass` | legacy | 0.1 | the class before hunting_class; still read when hunting_class is empty |  |

## archive

The archive itself is kept in the browser's IndexedDB (`loom_archive`: entries and days), not in variables.

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `archive_orgs` | setting | 1.2 | the organisations read (READLOG's words, upper case) |  |
| `archive_auto` | setting | 1.2 | "off" when logs aren't read at login (default on) |  |
| `archive_keep` | setting | 1.2 | days of entries kept (0: everything) |  |
| `archive_ran` | data | 1.2 | per organisation, when it was last read in full (ms) |  |
| `archive_last` | data | 1.2 | per organisation, the last whole day read ("YYYY-MM-DD") |  |
| `archive_labels` | setting | 1.2 | your own short names for organisations (ARCHIVE NAME) |  |
| `archive_strip` | setting | 1.2 | "closed" when the Archive tab's day strip is folded (open by default) |  |
| `archive_repair` | state | 1.2 | "1" once entries kept with HTML entities ("&amp;gt;") were rewritten as plain text |  |
| `archive_name` | state | 1.2 | your name, from GMCP (shown in yellow in the tab) |  |
| `archive_time` | setting | 1.2 | "local" when the tab shows times in the computer's time zone (default: as the game prints them) |  |
| `archive_offset` | setting | 1.2 | the game clock's hours from UTC, for ARCHIVE TIME LOCAL (default 0) |  |
| `archive_names` | state | 1.2 | per organisation, its full name from READLOG's header |  |
| `archive_export` | data | 1.2 | when the archive was last exported as JSON (ms) |  |
| `archive_persist` | state | 1.2 | "yes"/"no": whether the browser agreed to keep the archive through disk pressure |  |

## atlas

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `atlas_fog` | setting | 1.1 | `off` while fog of war is off (absent: on) |  |
| `atlas_walk` | setting | 1.2 | `custom` while clicks walk Atlas's own route (absent: the game's PATH FIND) |  |
| `atlas_exits` | setting | 1.2 | `off` while routes leave the crowdmap's special exits out (absent: used) |  |
| `atlas_wings` | setting | 1.2 | `{ duanatharic: { item } }` for the wings you have; absent: none |  |
| `atlas_hourglass` | setting | 1.2 | `on` while routes may start with TOUCH HOURGLASS (absent: left out) |  |
| `atlas_veil` | setting | 1.2 | `off` while routes leave PIERCE THE VEIL out (absent: used in dragonform) |  |
| `atlas_worms` | setting | 1.2 | `on` while Atlas's routes take wormholes (absent: left out) |  |
| `atlas_wild` | setting | 1.1 | `off` while the wilderness map stays in the main window (absent: Atlas shows it) |  |
| `atlas_wild_style` | setting | 1.1 | `text` for the wilderness map as the game's letters (absent: tiles) |  |
| `atlas_counts` | data | 1.1 | per area: rooms on the community map you've explored there, from the game's lists |  |
| `atlas_tags` | setting | 1.1 | per area: your tags for the Areas tab |  |
| `atlas_hidden` | setting | 1.1 | areas kept out of the Areas tab and its totals |  |
| `atlas_folded` | setting | 1.1 | Areas tab groups folded or opened (`unvisited` and `hidden` folded unless opened) |  |
| `atlas_uncounted` | data | 1.1 | areas you walked into whose room information came without an explored list (the game keeps no record of exploring them) |  |
| `atlas_marks` | data | 1.1 | your marks on rooms: room → [icon, note] |  |
| `atlas_sort` | setting | 1.1 | Areas tab order: `pct`, `pct-desc` or `left` (absent: by name) |  |

The map itself isn't a Nexus variable: it's kept in the browser's IndexedDB (database `loom-atlas`), shared by every character on that browser.

## basher

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `basher_priorities` | setting | 0.6 | kill order per area: which mobs are active, in order; places with no area (the Mnemosyne) under `(no area)` (1.1); `chase: true` on a type flagged as a chaser (1.6) |  |
| `basher_rage` | setting | 0.6 | battlerage use (BASHER RAGE) |  |
| `basher_rage_keep` | setting | 1.7 | rage battlerage never spends below (BASHER RAGE KEEP); 0 keeps none |  |
| `basher_raze` | setting | 0.6 | raze shielded targets (BASHER RAZE) |  |
| `basher_heal` | setting | 1.5 | DRAGONHEAL on lingering fractures (BASHER HEAL) |  |
| `basher_interrupt` | setting | 1.0 | finish the fight and stop when someone shows up (BASHER INTERRUPT) |  |
| `basher_flee_health` | setting | 0.6 | health percent that steps you back (wimpy) |  |
| `basher_flee_mana` | setting | 0.6 | mana percent that steps you back (wimpy) |  |
| `basher_flee_dir` | setting | 0.6 | the direction wimpy steps you |  |
| `basher_name` | state | 0.6 | your name, from GMCP |  |

## chronicle

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `chronicle_days` | data | 1.2 | the record: the last 30 days played, each a list of entries |  |
| `chronicle_anchor` | state | 1.2 | the last date read, and when (every other day is worked out from it) |  |
| `chronicle_channels` | setting | 1.2 | channels kept or left out by hand |  |
| `chronicle_ignore` | setting | 1.2 | people left out of the record (lower case) |  |
| `chronicle_name` | state | 1.2 | your name, from GMCP |  |
| `chronicle_char` | state | 1.2 | race, class, age, city, house, order from Char.Status (race kept from out of dragonform) |  |
| `chronicle_voice` | setting | 1.2 | your notes on the character, for summaries |  |
| `chronicle_person` | setting | 1.2 | "third" (default) or "first" |  |
| `chronicle_model` | setting | 1.2 | the model, "" for the default |  |
| `chronicle_auto` | setting | 1.2 | "off" stops the automatic summaries |  |
| `chronicle_usage` | data | 1.2 | summaries written and tokens used |  |
| `chronicle_annals` | data | 1.2 | month and year summaries, and their failed tries |  |
| `chronicle_view` | state | 1.2 | the tab's view: days, months or years |  |

The API key is in the browser's localStorage (`loom_chronicle_key`), never in a variable.


## civic

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `civic_aide_on` | setting | 0.2 | on or off duty as ambassador aide |  |
| `civic_aide_title` | setting | 0.2 | your aide title |  |
| `civic_aide_clan` | setting | 0.2 | the novice clan you help in |  |

## coffers

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `coffers_goal` | setting | 0.2 | the gold goal | `gc_goal` |
| `coffers_bigcoin` | setting | 0.2 | single gains or losses worth announcing | `gc_bigcoin` |
| `coffers_gap` | setting | 0.2 | minutes without a prompt that close a session | `gc_gap` |
| `coffers_graph_sess` | setting | 0.2 | session graph shown | `gc_graph_sess` |
| `coffers_graph_long` | setting | 0.2 | day-by-day graph shown | `gc_graph_long` |
| `coffers_graph_h` | setting | 0.2 | graph height | `gc_graph_h` |
| `coffers_span_mins` | setting | 0.2 | minutes the session graph covers | `gc_span_mins` |
| `coffers_span_days` | setting | 0.2 | days the long graph covers | `gc_span_days` |
| `coffers_goal_base` | data | 0.2 | fortune when the goal was set | `gc_goal_base` |
| `coffers_goal_t` | data | 0.2 | when the goal was set | `gc_goal_t` |
| `coffers_goal_done` | data | 0.2 | goal reached | `gc_goal_done` |
| `coffers_goal_src` | data | 0.5 | the package that proposed the goal |  |
| `coffers_min` | data | 0.2 | fortune readings, per minute | `gc_min` |
| `coffers_days` | data | 0.2 | fortune per day | `gc_days` |
| `coffers_sess` | data | 0.2 | the open session | `gc_sess` |
| `coffers_sessions` | data | 0.2 | closed sessions | `gc_sessions` |
| `coffers_rec` | data | 0.2 | records | `gc_rec` |
| `coffers_proposals` | data | 0.5 | goals other packages proposed |  |
| `coffers_dismissed` | data | 0.5 | proposals dismissed until withdrawn |  |
| `coffers_recoup` | setting | 1.1 | single spend that proposes earning it back (0 = OFF; absent = DAY: average gold per day, 20,000 until known) |  |
| `coffers_recoup_base` | data | 1.1 | fortune before the big spend a pending recoup proposal aims back to |  |
| `coffers_moves` | data | 1.2 | the last changes of fortune with their sources, and the game lines kept with unknown ones |  |
| `coffers_view` | setting | 1.2 | the tab's view: "accounts" (absent: Wealth) |  |
| `coffers_period` | setting | 1.2 | the Accounts view's period: "today" or "week" (absent: session) |  |
| `coffers_rules` | setting | 1.2 | your own money lines (`[{ c: source, p: pattern, s: 1 in / -1 out }]`); absent when there are none |  |
| `gc_min` | legacy | 0.1 | old name of coffers_min |  |
| `gc_days` | legacy | 0.1 | old name of coffers_days |  |
| `gc_sessions` | legacy | 0.1 | old name of coffers_sessions |  |
| `gc_rec` | legacy | 0.1 | old name of coffers_rec |  |
| `gc_sess` | legacy | 0.1 | old name of coffers_sess |  |
| `gc_graph_sess` | legacy | 0.1 | old name of coffers_graph_sess |  |
| `gc_graph_long` | legacy | 0.1 | old name of coffers_graph_long |  |
| `gc_graph_h` | legacy | 0.1 | old name of coffers_graph_h |  |
| `gc_span_mins` | legacy | 0.1 | old name of coffers_span_mins |  |
| `gc_span_days` | legacy | 0.1 | old name of coffers_span_days |  |
| `gc_gap` | legacy | 0.1 | old name of coffers_gap |  |
| `gc_bigcoin` | legacy | 0.1 | old name of coffers_bigcoin |  |
| `gc_goal` | legacy | 0.1 | old name of coffers_goal |  |
| `gc_goal_base` | legacy | 0.1 | old name of coffers_goal_base |  |
| `gc_goal_t` | legacy | 0.1 | old name of coffers_goal_t |  |
| `gc_goal_done` | legacy | 0.1 | old name of coffers_goal_done |  |

## comms

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `comms_cap` | setting | 0.4 | lines kept per channel |  |
| `comms_muted` | setting | 0.4 | muted channels |  |
| `comms_saved` | data | 0.4 | the lines shown, kept across reloads |  |
| `comms_name` | state | 0.4 | your name, from GMCP |  |

## conjuration

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `conjuration_ouroboros` | setting | 0.2 | the ouroboros the reagents go into |  |
| `conjuration_sigil_from` | setting | 0.2 | the ouroboros the sigil is taken from |  |

## defcon

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `defcon_levels` | setting | 0.3 | DEFCON level per class table | `defcon_level` |
| `defcon_autoinit` | setting | 0.3 | DEFCON INIT at login (INIT AUTO) | `defcon_autoup` |
| `defcon_custom` | setting | 0.3 | your changes to the class tables |  |
| `defcon_retired` | state | 0.3 | retired defences already reset, per table |  |
| `defcon_class` | state | 0.2 | the class table in use |  |
| `defcon_level` | legacy | 0.1 | one level for every class, before per-class levels |  |
| `defcon_autoup` | legacy | 0.2 | old name of defcon_autoinit |  |

## dmgchart

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `dmgchart_gap` | setting | 0.2 | quiet seconds that end a fight | `dc_gap` |
| `dmgchart_window` | setting | 0.3 | seconds health lasts looks back over |  |
| `dmgchart_warn` | setting | 0.4 | warn when health lasts drops below this |  |
| `dmgchart_sessions` | data | 0.2 | saved recordings | `dc_sessions` |
| `dmgchart_open` | data | 0.2 | the recording under way | `dc_open` |
| `dc_gap` | legacy | 0.1 | old name of dmgchart_gap |  |
| `dc_sessions` | legacy | 0.1 | old name of dmgchart_sessions |  |
| `dc_open` | legacy | 0.1 | old name of dmgchart_open |  |

## fishing

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `fishing_bait` | setting | 0.2 | the bait | `bait` |
| `fishing_ding` | setting | 0.2 | party ding on a record |  |
| `fishing_rebait` | setting | 1.0 | bait the hook again after a catch |  |
| `bait` | legacy | 0.1 | old name of fishing_bait |  |

## fishingstats

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `fishingstats_gap` | setting | 0.2 | idle minutes that file a session | `fsh_gap` |
| `fishingstats_me` | setting | 0.2 | your angler name, if set by hand | `fsh_me` |
| `fishingstats_colours` | setting | 0.2 | anglers' colours | `fsh_colours` |
| `fishingstats_area` | setting | 0.2 | the pinned area | `fsh_area` |
| `fishingstats_session` | data | 0.2 | this session | `fsh_session` |
| `fishingstats_log` | data | 0.2 | filed sessions | `fsh_log` |
| `fishingstats_records` | data | 0.2 | yearly records | `fsh_records` |
| `fsh_session` | legacy | 0.1 | old name of fishingstats_session |  |
| `fsh_log` | legacy | 0.1 | old name of fishingstats_log |  |
| `fsh_records` | legacy | 0.1 | old name of fishingstats_records |  |
| `fsh_me` | legacy | 0.1 | old name of fishingstats_me |  |
| `fsh_colours` | legacy | 0.1 | old name of fishingstats_colours |  |
| `fsh_area` | legacy | 0.1 | old name of fishingstats_area |  |
| `fsh_gap` | legacy | 0.1 | old name of fishingstats_gap |  |

## gathering

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `gathering_default_min` | setting | 1.1 | default minimum per material (500) |  |
| `gathering_min` | setting | 1.1 | minimum per material |  |
| `gathering_map` | data | 1.1 | material name to rift name |  |
| `gathering_stock` | data | 1.1 | rift stock last read |  |

## transmutation

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `transmutation_default_min` | setting | 1.2 | default minimum per mineral (500) |  |
| `transmutation_min` | setting | 1.2 | minimum per mineral |  |
| `transmutation_areas` | data | 1.2 | area to its mineral ("" for none) |  |
| `transmutation_stock` | data | 1.2 | rift stock of minerals last seen |  |
| `transmutation_arg` | state | 1.2 | argument of AREAS, deleted at once |  |
| `transmutation_balance_max` | setting | 1.2 | most reactants one BALANCE run spends (200) |  |
| `transmutation_balance_skip` | setting | 1.2 | minerals left out of balancing (true) or put in (false) |  |

## remedies

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `remedies_pot` | setting | 1.1 | the pot to brew in (its id) |  |
| `remedies_targets` | setting | 1.1 | your own targets per remedy (defaults otherwise) |  |
| `remedies_stock` | data | 1.1 | the rift's elixirs and salves as last read |  |
| `remedies_caps` | data | 1.1 | the most the rift took of each, learnt from short pours |  |

## shopping

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `shopping_list` | data | 1.1 | the list: each item's description, the word looked up, quantity, every shop the directory listed (price, stock), the one it's under, and the area |  |
| `shopping_skip` | setting | 1.1 | shops left out with `SHOPPING SKIP` |  |
| `shopping_goal` | data | 1.1 | the list's gold already made a coffers goal with GOAL (deleted when the list empties) |  |
| `shopping_rooms` | data | 1.1 | the room number of each shop, learnt from its room's name or set with `SHOPPING HERE` |  |
| `shopping_min` | setting | 1.1 | your minimum per rift item (`SHOPPING MIN`) |  |
| `shopping_rift` | data | 1.1 | the last rift reading: each item's count and category, kept current by store/remove lines |  |
| `shopping_rift_at` | data | 1.1 | when the rift was last read |  |
| `shopping_picks` | data | 1.1 | the directory item picked for each rift name during RESTOCK |  |
| `shopping_words` | setting | 1.1 | the game's word for rift items whose rift name differs (`SHOPPING WORD`) |  |
| `shopping_wares` | data | 1.1 | each commodity shop's last WARES: its area and room, and per commodity the price to you (0: not sold there) and stock |  |
| `shopping_prices` | setting | 1.1 | the price table folded and/or showing SELL, and the market section folded ("folded", "sell", "mfold", comma-separated); absent: all open, BUY |  |
| `shopping_market` | data | 1.1 | the market's cheapest offers per commodity from the last CM LIST: price and amount, up to 12, and when |  |
| `shopping_market_hist` | data | 1.1 | per commodity, one entry per local day a listing was read: that day's lowest, highest and last best offer and the amount at it; 45 days kept |  |
| `shopping_mkt_city` | setting | 1.1 | the Delos market section's shop BUY/SELL from one commodity shop only (its shop name, e.g. `Cyrene commodity shop`); absent: the best of every shop read (`SHOPPING MARKET`) |  |
| `shopping_watch` | setting | 1.1 | rift categories where harvesting's and gathering's minimums count (`SHOPPING WATCH`) |  |

## harvesting

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `harvesting_on` | state | 0.2 | harvest as you walk; set off at every load (1.1) | `hv_on` |
| `harvesting_default_min` | setting | 0.2 | default minimum per plant |  |
| `harvesting_min` | setting | 0.2 | minimum per plant | `hv_min` |
| `harvesting_map` | data | 0.2 | plant name to rift name | `hv_map` |
| `harvesting_stock` | data | 0.2 | rift stock last read | `hv_stock` |
| `hv_on` | legacy | 0.1 | old name of harvesting_on |  |
| `hv_min` | legacy | 0.1 | old name of harvesting_min |  |
| `hv_map` | legacy | 0.1 | old name of harvesting_map |  |
| `hv_stock` | legacy | 0.1 | old name of harvesting_stock |  |

## hunting

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `hunting_dragon_mode` | setting | 0.2 | dragon attack mode | `dragonMode` |
| `hunting_dragon_attack` | setting | 0.2 | dragon attack | `dragonAttack` |
| `hunting_autogold` | setting | 0.2 | pick up and put away gold | `autogold` |
| `hunting_parry` | setting | 1.2 | auto-parry the most-hurt limb ("on"/"off") |  |
| `hunting_after_form` | setting | 0.2 | command sent when dragonform rises or falls |  |
| `hunting_party_target` | setting | 0.2 | party target announcements |  |
| `hunting_highlight` | setting | 1.1 | F-keys light when ready ("off": never; absent = on) |  |
| `hunting_mains` | setting | 0.3 | main attack per class, chosen by hand |  |
| `hunting_mains_added` | setting | 0.3 | extra main attacks added by hand |  |
| `hunting_class` | state | 0.2 | your class, from GMCP |  |
| `hunting_name` | state | 0.3 | your name, from GMCP |  |
| `hunting_toggles` | state | 0.3 | toggle keys; cleared at every load |  |
| `hunting_pk` | data | 1.1 | your PK MODE keys per class: {Class: {"3": [label, command]}} |  |
| `dragonMode` | legacy | 0.1 | old name of hunting_dragon_mode |  |
| `dragonAttack` | legacy | 0.1 | old name of hunting_dragon_attack |  |
| `autogold` | legacy | 0.1 | old name of hunting_autogold |  |
| `rage_costs` | legacy | 0.1 | pre-Loom rage tracking, deleted |  |
| `rage_slots` | legacy | 0.1 | pre-Loom rage tracking, deleted |  |
| `rage_cd` | legacy | 0.1 | pre-Loom rage tracking, deleted |  |
| `rage_global` | legacy | 0.1 | pre-Loom rage tracking, deleted |  |

## huntstats

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `huntstats_party` | state | 0.4 | the party, by hand; cleared at every load (1.1) |  |
| `huntstats_weights` | setting | 0.4 | HUNTSTATS SUGGEST weights |  |
| `huntstats_splittell` | setting | 0.4 | also send the split to party tell |  |
| `huntstats_tank` | setting | 0.5 | max health a second you heal back (colours damage taken) |  |
| `huntstats_log` | data | 0.2 | filed hunts | `hs_log` |
| `huntstats_areas` | data | 0.2 | totals per area | `hs_areas` |
| `huntstats_open` | data | 0.2 | the hunt under way | `hs_open` |
| `huntstats_companions` | data | 1.1 | everyone you've hunted with: hunts, time, last hunt and area, the last 30 days' hunts (150 at most) |  |
| `huntstats_view` | setting | 1.1 | the Stats tab's lower view: recent hunts or companions |  |
| `huntstats_name` | state | 0.4 | your name, from GMCP |  |
| `huntstats_button` | legacy | 0.2 | an old button setting, deleted |  |
| `hs_log` | legacy | 0.1 | old name of huntstats_log |  |
| `hs_areas` | legacy | 0.1 | old name of huntstats_areas |  |
| `hs_open` | legacy | 0.1 | old name of huntstats_open |  |

## ledger

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `ledger_debug` | setting | 0.2 | debug notices | `lg_debug` |
| `ledger_items` | data | 0.2 | the items | `lg_items` |
| `ledger_seq` | data | 0.2 | the last item number | `lg_seq` |
| `ledger_dismissed` | data | 0.5 | generated items done or dropped by hand |  |
| `ledger_day` | state | 0.2 | the Achaean day last read | `lg_day` |
| `ledger_goals` | data | 1.2 | goals: id, text, created, done (the day achieved) |  |
| `ledger_goal_seq` | data | 1.2 | the last goal number |  |
| `lg_items` | legacy | 0.1 | old name of ledger_items |  |
| `lg_seq` | legacy | 0.1 | old name of ledger_seq |  |
| `lg_day` | legacy | 0.1 | old name of ledger_day |  |
| `lg_debug` | legacy | 0.1 | old name of ledger_debug |  |

## levelgraph

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `levelgraph_graph_long` | setting | 0.2 | day-by-day graph shown | `lvl_graph_long` |
| `levelgraph_graph_sess` | setting | 0.2 | session graph shown | `lvl_graph_sess` |
| `levelgraph_graph_h` | setting | 0.2 | graph height | `lvl_graph_h` |
| `levelgraph_span_mins` | setting | 0.2 | minutes the session graph covers | `lvl_span_mins` |
| `levelgraph_span_days` | setting | 0.2 | days the long graph covers | `lvl_span_days` |
| `levelgraph_gap` | setting | 1.0 | minutes without a prompt that close a session |  |
| `levelgraph_sess` | data | 1.0 | the open session |  |
| `levelgraph_deaths` | data | 1.1 | deaths within the minute graph's span: [[unix seconds, killer], …] |  |
| `levelgraph_goal` | setting | 1.1 | a goal of your own: target, start, when set, reached |  |
| `levelgraph_min` | data | 0.2 | level readings, per minute | `lvl_min` |
| `levelgraph_day` | data | 0.2 | level per day | `lvl_day`, `lvl_hist` |
| `lvl_min` | legacy | 0.1 | old name of levelgraph_min |  |
| `lvl_day` | legacy | 0.1 | old name of levelgraph_day |  |
| `lvl_graph_long` | legacy | 0.1 | old name of levelgraph_graph_long |  |
| `lvl_graph_sess` | legacy | 0.1 | old name of levelgraph_graph_sess |  |
| `lvl_graph_h` | legacy | 0.1 | old name of levelgraph_graph_h |  |
| `lvl_span_days` | legacy | 0.1 | old name of levelgraph_span_days |  |
| `lvl_span_mins` | legacy | 0.1 | old name of levelgraph_span_mins |  |
| `lvl_hist` | legacy | 0.1 | older history, folded into levelgraph_day |  |

## loom

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `loom_autoupdates` | setting | 0.3 | check for updates at login |  |
| `loom_links_off` | setting | 0.5 | integrations switched off |  |
| `loom_theme` | setting | 1.0 | tab theme |  |
| `loom_hunt_tally` | state | 1.1 | time hunted with each person in the last 7 days, toward the huntstats-standings suggestion (#534) |  |
| `loom_aims` | state | 1.1 | today's daily aims in the ledger, per source: day, start, target, reached |  |
| `loom_city` | state | 1.0 | your city, from GMCP (for the auto theme) |  |
| `loom_updates_mode` | state | 0.3 | whether the update check is the automatic one |  |
| `currentRoomId` | legacy | 0.1 | pre-Loom room tracking, deleted |  |
| `currentRoomName` | legacy | 0.1 | pre-Loom room tracking, deleted |  |
| `currentArea` | legacy | 0.1 | pre-Loom room tracking, deleted |  |
| `currentEnvironment` | legacy | 0.1 | pre-Loom room tracking, deleted |  |

## magi

Crystalism's and artificing's settings, merged into magi in 0.1.0 (the old names are migrated once the old packages are uninstalled).

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `magi_staff` | setting | 1.0 | the staff attack STAFF CAST uses | `artificing_staff` `staffAttack` |
| `magi_pearls` | setting | 1.0 | pick up pearls (MAGI PEARLS) | `crystalism_pearls` |
| `magi_portal` | setting | 1.0 | open portals on request (MAGI PORTAL) | `crystalism_portal` |
| `magi_min` | setting | 1.0 | minimum per shape (MAGI MIN) | `crystalism_min` |
| `magi_default_min` | setting | 1.0 | default minimum | `crystalism_default_min` |
| `magi_rift` | data | 1.0 | rift counts last read | `crystalism_rift` |
| `artificing_staff` | legacy | 0.2 | old name of magi_staff; hunting and the basher still read it while magi isn't installed |  |
| `staffAttack` | legacy | 0.1 | artificing's pre-0.2 name of the staff attack; hunting still reads it while magi isn't installed |  |
| `crystalism_pearls` | legacy | 0.2 | old name of magi_pearls |  |
| `crystalism_portal` | legacy | 0.2 | old name of magi_portal |  |
| `crystalism_min` | legacy | 0.5 | old name of magi_min |  |
| `crystalism_default_min` | legacy | 0.5 | old name of magi_default_min |  |
| `crystalism_rift` | legacy | 0.5 | old name of magi_rift |  |

## mining

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `mining_accept` | setting | 1.2 | per commodity, the smallest lode worth taking (default ironore and coal medium; carbon, silverore, goldore small) |  |
| `mining_autoclt` | setting | 1.2 | "on" when report lines with free lodes are told on the clan's channel (default off) |  |
| `mining_autoreport` | setting | 1.2 | "on" when log lines are written to the clan log (default off) |  |
| `mining_prospect` | data | 1.2 | the prospect under way: when, crew type, place, room |  |
| `mining_next` | data | 1.2 | when the next prospect can be hired (ms) |  |
| `mining_mines` | data | 1.2 | your mines, by MINE LIST id: room, size, commodity, lode size, upkeep, squads |  |
| `mining_warehouse` | data | 1.2 | the operational warehouse WAREHOUSE LIST last showed (tag, org, state, months, commodities), or none |  |
| `mining_squads` | data | 1.2 | your squads as LEGION LIST last showed them: type, name, level, strength, status |  |
| `mining_rift` | data | 1.2 | the rift's commodities as last read (RIFT COMMODITIES, store/remove lines) |  |
| `mining_collapses` | data | 1.2 | the last 50 collapse messages read: what came out and where it went |  |
| `mining_log` | data | 1.2 | your own prospects, the last 200: when, type, place, found, taken |  |
| `mining_camps` | data | 1.2 | mining camp room names learnt from crews' returns, to their stronghold |  |
| `mining_fed` | data | 1.2 | per source a link fed the clan log from (archive), the newest log time taken |  |
| `mining_seen` | data | 1.2 | per stronghold, the last prospect started and the last report, as read from the clan log |  |

## partycomms

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `partycomms_on` | setting | 0.2 | reporting on | `party_on` |
| `partycomms_name` | state | 0.2 | your name, from GMCP | `party_me` |
| `partycomms_class` | state | 0.2 | your class, from GMCP |  |
| `partycomms_level` | state | 1.0 | your level, from GMCP |  |
| `party_on` | legacy | 0.1 | old name of partycomms_on |  |
| `party_me` | legacy | 0.1 | old name of partycomms_name |  |
| `party_data` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_last_send` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_last_sent` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_last_render` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_ih` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_ih_at` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `party_ih_tail` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `tarname` | legacy | 0.1 | pre-Loom party state, deleted |  |
| `tarname_for` | legacy | 0.1 | pre-Loom party state, deleted |  |

## patrolling

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `patrolling_on` | setting | 0.2 | silent PLANTS check on entering a room |  |
| `patrolling_clan` | setting | 0.2 | clan that hears reports |  |
| `patrolling_gods` | setting | 0.5 | god stances | `patrolling_god` |
| `patrolling_lightning_ignore` | setting | 1.1 | areas whose lightning strikes aren't reported |  |
| `patrolling_last` | data | 0.2 | the last report | `patrol_last` |
| `patrolling_god` | legacy | 0.2 | one god before stances |  |
| `patrol_last` | legacy | 0.1 | old name of patrolling_last |  |

## ripples

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `ripples_poll` | setting | 1.2 | seconds between quiet WADE STATUS reads in a ripple, or "off" (30) |  |
| `ripples_share` | setting | 1.2 | party tells about your wade, on or off (off) (since ripples 0.7) |  |
| `ripples_names` | setting | 1.2 | your names for places, by the line before GO! |  |
| `ripples_runs` | data | 1.2 | finished runs, newest last (60 kept): ripples, boon screens, renown; class and race waded as (since ripples 0.5) |  |
| `ripples_run` | data | 1.2 | the run under way, saved after each ripple, claim and status |  |
| `ripples_codex` | data | 1.2 | every boon and affix seen, with what it does; the classes and races each boon was offered to, and every class and race waded as (since ripples 0.5) |  |
| `ripples_who` | data | 1.2 | your class and race as Ripples keys them (Magi and Tsol'aa, joined by a bar; dragons are Dragon), kept as the game sends them only at login and on a change (since ripples 0.5.1) |  |

## room

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `room_desc` | setting | 0.4 | description folded or open |  |
| `room_probe` | setting | 1.0 | probe each new mob once for loyals |  |
| `room_loyal_ignore` | setting | 1.0 | owners that are places, not loyals |  |
| `room_loyals` | data | 1.1 | loyals found, remembered across sessions (500 at most) |  |
| `room_kinds` | data | 1.1 | denizens loyal to a place, by name and area (400 at most), so the next one isn't probed |  |
| `room_city` | state | 1.1 | your city, from GMCP, for your own city's denizens in green |  |
| `room_newbies` | data | 0.5 | players seen with newbie titles |  |
| `room_novice_titles` | setting | 1.1 | the newbie titles that get the leaf (JSON list; absent = Uaithne, Ithin, Tuqad) |  |
| `room_name` | state | 0.4 | your name, from GMCP |  |
| `room_mark` | state | 1.0 | the remembered room (REMEMBER / GO BACK), with when (since 1.1) |  |

## questbook

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `questbook_list` | data | 1.1 | the quests you've written: name, area, repeat, rewards and steps |  |
| `questbook_state` | data | 1.1 | per quest: the current step, kills counted, when last done and how many times |  |
| `questbook_folded` | setting | 1.1 | areas folded in the tab |  |
| `questbook_filter` | setting | 1.1 | `ready` or `waiting` when the tab lists only those (absent: all) |  |
| `questbook_midnight` | setting | 1.1 | the game's midnight as `hh:mm` on your clock, when monthly quests reset (absent: 02:00) |  |
| `questbook_year` | data | 1.1 | when an Achaean year began (ms), from the game's date line |  |

## roleplay

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `roleplay_emotes` | setting | 1.1 | your ambient emotes per list (general, race:<Race>, class:<Class>), with weights |  |
| `roleplay_seeded` | state | 1.1 | which lists have taken their starting emotes, so an emptied one stays empty |  |
| `roleplay_aem_time` | setting | 1.1 | minutes between ambient emotes, "min max" (ROLEPLAY AEM TIME) |  |
| `roleplay_gender` | setting | 1.1 | your pronouns for {he} {him} {his} (ROLEPLAY GENDER); absent = from the game |  |
| `roleplay_quiet` | setting | 1.1 | defences and afflictions that hold the emotes back (ROLEPLAY QUIET); absent = the defaults |  |
| `roleplay_game_gender` | state | 1.1 | your gender as SCORE shows it, as pronouns (he, she, fae), for ROLEPLAY GENDER AUTO |  |
| `roleplay_name` | state | 1.1 | your name, from GMCP |  |
| `roleplay_race` | state | 1.1 | your race, from GMCP (a dragon's is left out) |  |
| `roleplay_class` | state | 0.2 | your class, from GMCP (Loom's old roleplay kept it too) |  |
| `roleplay_aem_on` | setting | 0.2 | ambient emotes on ("1") or off ("0"), remembered across sessions (ROLEPLAY AEM ON\|OFF) | `aem_on` |
| `aem_on` | legacy | 0.1 | older name of the ambient emote switch; copied into roleplay_aem_on once, then deleted |  |

## security

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `security_antitheft` | setting | 0.2 | anti-theft on | `antitheft` |
| `security_backpack` | setting | 0.2 | your backpack | `backpack` |
| `security_backpack_desc` | setting | 0.2 | its description |  |
| `security_items` | setting | 0.2 | worn items antitheft watches |  |
| `security_house` | setting | 0.2 | your house state commands |  |
| `antitheft` | legacy | 0.1 | old name of security_antitheft |  |
| `backpack` | legacy | 0.1 | old name of security_backpack; hunting still reads it when security is absent |  |
| `my_selfishness` | legacy | 0.1 | pre-Loom selfishness flag, deleted |  |

## self

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `self_want_<class>` | setting | 0.1 | watched defences, per class | `self_want` |
| `self_keep` | setting | 0.1 | defences always kept |  |
| `self_name` | setting | 0.2 | name in the tab title, if set by hand | `my_name` |
| `self_want` | legacy | 0.1 | watched defences before per-class lists; still the start for a class with none |  |
| `my_name` | legacy | 0.1 | old name of self_name |  |

## sigils

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `sigils_on` | setting | 0.2 | SIGILS WATCH | `mono_on` |
| `sigils_threshold` | setting | 0.2 | months left that flag a sigil | `mono_threshold` |
| `sigils_ignored` | setting | 0.2 | rooms ignored | `mono_ignore` |
| `sigils_cost_monolith` | setting | 0.2 | monolith sigil cost | `mono_cost_monolith` |
| `sigils_cost_flame` | setting | 0.2 | flame sigil cost | `mono_cost_flame` |
| `sigils_flagged` | data | 0.2 | rooms flagged | `mono_bad` |
| `mono_on` | legacy | 0.1 | old name, see sigils |  |
| `mono_threshold` | legacy | 0.1 | old name, see sigils |  |
| `mono_bad` | legacy | 0.1 | old name, see sigils |  |
| `mono_ignore` | legacy | 0.1 | old name, see sigils |  |
| `mono_cost_monolith` | legacy | 0.1 | old name, see sigils |  |
| `mono_cost_flame` | legacy | 0.1 | old name, see sigils |  |

## social

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `social_lists` | setting | 0.2 | people per group | `hlFamily`, `hlEnemies`, `hlOrder`, `hlHouse`, `hlCity`, `hlAllies`, `hlFriends` |
| `social_colors` | setting | 0.2 | group colours | `hlColor_<group>` |
| `social_tags` | data | 1.2 | tags put on people by hand (`{ name: [novice, lead, kos] }`); absent when none |  |
| `social_watch` | setting | 0.2 | groups watched in Online | `wlWatch` |
| `social_poll` | setting | 0.2 | QW polling | `wlEnabled` |
| `social_poll_every` | setting | 1.0 | seconds between polls |  |
| `social_debug` | setting | 0.2 | debug notices | `wlDebug` |
| `social_offline` | setting | 0.4 | offline section shown |  |
| `social_sync_enemies` | setting | 1.0 | CITY ENEMIES replaces the city's share of the enemies group |  |
| `social_sync_house` | setting | 1.4 | HOUSE ENEMIES replaces the house's share of the enemies group |  |
| `social_enemy_src` | data | 1.4 | where each enemy came from (`{ name: [city, house, manual] }`); absent when there are no enemies |  |
| `social_colour_by` | setting | 0.5 | colour names by group or standing |  |
| `social_seen` | data | 0.4 | when watched people were last seen |  |
| `hlFamily` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlEnemies` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlOrder` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlHouse` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlCity` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlAllies` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlFriends` | legacy | 0.1 | old list, migrated into social_lists |  |
| `hlColor_<group>` | legacy | 0.1 | old group colour, migrated into social_colors |  |
| `wlEnabled` | legacy | 0.1 | old name of social_poll |  |
| `wlDebug` | legacy | 0.1 | old name of social_debug |  |
| `wlWatch` | legacy | 0.1 | old name of social_watch |  |

## standings

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `standings_db` | data | 0.2 | people, events and scores | `st_db` |
| `standings_cal` | data | 0.2 | event weights | `st_cal` |
| `st_db` | legacy | 0.1 | old name of standings_db |  |
| `st_cal` | legacy | 0.1 | old name of standings_cal |  |

## talpieces

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `talpieces_graph` | setting | 0.2 | graph shown | `tal_graph_on` |
| `talpieces_graph_h` | setting | 0.2 | graph height | `tal_graph_h` |
| `talpieces_combine` | setting | 0.2 | queue TALISMAN COMBINE when you list |  |
| `talpieces_goal` | setting | 1.1 | a goal of your own: pieces to collect, start, when set, reached |  |
| `talpieces_span_days` | setting | 1.2 | days the graph shows, or `all` (default 30); the history is kept whole |  |
| `talpieces_view` | setting | 1.3 | the Talismans tab's view: `needed` (default) or `surplus` |  |
| `talpieces_pieces` | data | 0.2 | pieces owned | `tal_pieces` |
| `talpieces_hist` | data | 0.2 | history | `tal_hist` |
| `tal_graph_on` | legacy | 0.1 | old graph switch (1/0) |  |
| `tal_graph_h` | legacy | 0.1 | old name of talpieces_graph_h |  |
| `tal_pieces` | legacy | 0.1 | old name of talpieces_pieces |  |
| `tal_hist` | legacy | 0.1 | old name of talpieces_hist |  |

## vials

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `vials_map` | setting | 0.2 | which vial holds which elixir |  |
| `vials_info` | data | 0.4 | what VIALS LEARN read |  |

## vision

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `vision_on` | setting | 0.2 | read alertness reports |  |
| `vision_hide` | setting | 0.2 | hide reports about your city's members |  |
| `vision_alert` | setting | 0.2 | tell the party when an enemy comes near |  |
| `vision_channel` | setting | 0.2 | channel for alerts |  |

## waypoints

| Variable | Kind | Since | Holds | Was |
|---|---|---|---|---|
| `waypoints_list` | data | 1.1 | saved rooms: number, name, note, tags, and the game's room name, area and environment |  |
| `waypoints_folded` | setting | 1.1 | areas and tags (`tag:<tag>`) folded in the tab |  |
| `waypoints_view` | setting | 1.1 | `tag` when the tab groups by tag (absent: by area) |  |
