# Numpad movement

*Walk with the number pad, and look, check your score and your inventory with one key.*

<!-- loom:version numpad_movement -->
*This page describes numpad_movement 1.1.0.*
<!-- /loom:version -->

## What it is

Keys on the number pad, laid out as a compass:

| | | |
| :---: | :---: | :---: |
| **7** northwest | **8** north | **9** northeast |
| **4** west | **5** up | **6** east |
| **1** southwest | **2** south | **3** southeast |
| **0** down | **.** look | |

And beside them:

| Key | Sends |
| :---: | --- |
| **+** | `in` |
| **-** | `out` |
| **/** | `score` |
| **\*** | `inventory` |

## Commands

None: it's only the keys.

## Setting it up

1. **Import `numpad_movement.nxs`** (see [Getting started](getting-started.md)).
2. **Turn Num Lock on**, so the number pad sends numbers.

## Working with other packages

With [atlas](atlas.md) and loom installed, the **.** (look) key also stops a walk on Atlas's own route (`ATLAS WALK CUSTOM`) before it looks: an easy way to stop (link `atlas-numpad`, `LOOM LINK atlas-numpad off` to turn it off). Typing `LOOK` doesn't stop it.

## Troubleshooting

- **The keys type numbers into the input line.** Check the package is imported and enabled in Nexus's reflexes.
- **The keys do nothing.** Num Lock is off.
