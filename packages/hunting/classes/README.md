# Hunting class files

One file per class. Adding a class, or fixing one after the game rewords an
attack, means editing only these files and rebuilding.

The entry is named exactly as GMCP sends the class (`Magi`, `Black Dragon`).
A class with no file gets the generic keys (Stats, Diag, Shield) and HUNTING
HELP says it isn't configured yet.

```js
HU.classes["Magi"] = {
  keys: [ ... ],    // F1 to F12
  rage: { ... },    // battlerage costs
  razes: [ ... ],   // the shieldbreak: no cooldown, no global cooldown
  razeAttack: "...", // optional: a balance attack that also breaks a shield
  lines: [ ... ]    // your attack lines: highlighted, tagged, and cooldowns
};
```

## keys

Twelve rows, F1 first: `[label, command]`, or `[label, command, "main"]` for a
key that lights whenever you have balance and equilibrium (your basic attack).
When the label is an abbreviation, put the ability's name third so its rage
highlight still works: `["SBP", huQ + "sbp @tar", "Spinningbackfist"]`.

- `huQ` is the queue prefix for battlerage abilities: `huQ + "cast windlash at @tar"`.
- A key whose label is in `rage` lights when that ability is ready: off
  cooldown, no global battlerage cooldown, enough rage.
- Placeholders: `{stats}` the huntstats key (empty without huntstats),
  `{staff}` the staff attack, `{target}` the party target, `{dragon}` /
  `{DRAGON}` gut or incantation, `{MODE}` the dragon mode.
- `["", ""]` leaves a key empty.

## mains

The main attacks F1 can use, by name. Put `["{main}", ""]` as F1: it shows
the one in use, lit on balance and equilibrium.

```js
mains: {
  overhand: ["Overhand", "queue add b!wu!t!p weave overhand @tar"],
  charge: ["Charge", "queue add b!wu!t!p weave charge @tar"]
},
specMain: { "Two Handed": "slaughter" },  // optional: default per spec
morphMain: { "Wolf": "bite" }             // optional: default per morph
```

In game, `HUNTING MAIN` lists them, `HUNTING MAIN CHARGE` switches (kept per
class), and `HUNTING MAIN DEATHBLOW = weave deathblow @tar` adds one without
editing this file, handy while testing. The default is the one picked, else
the spec's or morph's, else the first. Changing spec or morph drops the
hand-picked one, so F1 follows.

## toggles (optional)

Things a key switches on and off, such as the Serpent's sneaking:

```js
toggles: {
  sneak: { label: "Sneak", on: ["hide", "conjure cloak"], off: ["emerge", "dispel self"],
           renew: [/^Your shroud dissipates/, "conjure cloak"] }
}
```

Put `["{toggle:sneak}", ""]` in `keys`: the key reads "Sneak ON" or "Sneak
OFF" (not lit, so it isn't mistaken for a ready ability) and runs `HUNTING TOGGLE SNEAK`. `renew` is optional:
while the toggle is on, seeing that line sends the command again. `seen` is
optional too: `[/now on/, /now off/]`, the game's lines for each state, so the
key follows however it was switched (typed, or dropped on its own).

## pauses (optional)

Abilities that break if anything is sent while they happen, such as a
Sentinel's morph: `[/starts/, /finishes/]`. The first line sets
`pauseTriggers` on, so other packages hold back; the second sets it off.
When it can end more than one way (a Runewarden's empowerment completes or
is ceased), the second pattern takes them all as alternatives.

```js
pauses: [
  [/^You begin to morph/, /^You have finished morphing/]
]
```

A third field is a command sent once paused (the Monk's `ok` to a grading),
a fourth one a command sent on resuming. The Runewarden's empowerment turns
sipping off and back on: `[/starts/, /ends/, "curing sipping off", "curing sipping on"]`.

For a morph, the second pattern is optional: the `Morph:` change in
charstats also ends the pause. A third field is a command sent once paused:
the Monk's Tekura grading answers the tutor with `"ok"`.

## gags (optional)

Lines to hide: `gags: [/^You connect!$/]` (the Monk's combo prints it after
every hit).

## weapons (optional)

`weapons: true` for the knight classes (Infernal, Paladin, Runewarden,
Unnamable). Their main attacks depend on the Weaponmastery specialisation, and
a spec's attacks print the same lines whichever class uses it, so they live
once in `hunting_weapons.js`: per spec, its main attacks, its default for F1
and its lines. Every weapons class gets all of them after its own `mains` and
`lines`, and F1 follows `Spec:` from charstats. A class's own first main stays
the default while it has no spec (Paladin's Doubleslash).

## specKeys (optional)

For classes whose attacks depend on the specialisation in `charstats`
(`Spec: Two Handed`): keys that replace the defaults for that spec, by F-key.

```js
specKeys: {
  "Two Handed": { 1: ["Slaughter", "queue add b!wu!t!p slaughter @tar", "main"] }
}
```

Hunting redraws the keys when the spec changes. Lines don't need this: put
every spec's attack lines in `lines`, only the one you use will ever show.
For the main attack, `specMain` (above) is simpler.

## rage

`{ Ability: cost }`, named as the game names it in "You can use Windlash
again", which is always the skill's own name (Temperance, not TEMPER). Costs belong to the class, so two classes may share an ability name
with different costs.

## razes

The class's shieldbreak, which costs rage but has no cooldown of its own and
doesn't start the global battlerage cooldown: `razes: ["Disintegrate"]`. The
game never says it is ready again, so its attack line only tags and
highlights, and its key lights whenever the global cooldown is clear and you
have the rage. Without this, using it would leave every rage key dark.

## razeAttack

Optional: a balance attack that also breaks a shield, named by its key's
label: `razeAttack: "Blast"` (every dragon). Hunting itself doesn't use it.
The **basher** sends it on recovery at a shielded target when the class has
no shieldbreak in `razes` on a key.

## bash

Optional: the order in which the **basher** package fires battlerage
abilities. Hunting itself doesn't use it. Without it the basher builds a
default from `rage` and `keys`: the 36-rage hit, then the 14-rage hit, then
the 25-rage hit only while the 36 stays affordable after it (when two
abilities share a cost, the one on the lower F-key; razes never). Write it
only when the class needs something else:

```js
bash: [
  ["Firefall", { when: ["clumsiness"] }],   // only on a target with one of these afflictions
  ["Squeeze"],
  ["Windlash"],
  ["Stormbolt", { keep: "Squeeze" }]        // only if Squeeze is still affordable after it
],
```

Each time the global battlerage cooldown clears, the basher fires the first
row that is off cooldown, affordable and meets its condition. The command is
the ability's own key, so an ability needs a key to be fired. Affliction
names are the basher's (it knows `clumsiness` so far, from the target's
lines; others are added as their lines are captured).

## pkPad (optional)

PK MODE's numpad: Ctrl+numpad keys and the command each sends, with `@tar`
for your target. They only work in PK MODE; outside it a key says PK MODE
is off. The package has keybinds for Ctrl+Numpad 1, 3, 4, 5, 6 and 8.

```js
pkPad: { "8": "queue add eb!wu!t!p rend @tar head", "5": "queue add eb!wu!t!p rend @tar torso" }
```

Every dragon colour shares `HU.dragonPkPad` (hunting_classes.js): REND at
a limb, laid out like a body.

## lines

One row per message you see when you hit with an attack:
`[/pattern/, "TAG", "Ability"]`. The ability is optional.

- The line is highlighted and gets `[TAG] ` in front of it.
- `"Ability"` names a battlerage ability: seeing the line starts its cooldown
  and the global battlerage cooldown (unless it is in `razes`).
- Patterns are ordinary JavaScript regular expressions: `(.*)` for the
  target, `\.` for a full stop, `^` and `$` to anchor the whole line.

**The ++ versions** (an ability's stronger effect when the target already
has certain afflictions) mostly can't be captured. So an ability with a ++
version gets two rows: its plain line, then a pattern matching only the
line's opening, which tags any other ending (the ++ one) with the same tag
and starts the same cooldown. Rows are checked in order and the first match
wins:

```js
[/^You quickly combine and throw the virulent pathogen at (.*)\. The chemical seeps through (\w+) skin but (\w+) is able to fight off the worst of its effects\.$/, "PATHOGEN", "Pathogen"],
[/^You quickly combine and throw the virulent pathogen at /, "PATHOGEN", "Pathogen"]
```

Only the current class's lines are checked, so patterns can't collide across
classes. Lines that are the same for every class (Provoke) live once in
`HU.sharedLines`, at the end of `hunting_classes.js`, and are checked after the
class's own.
