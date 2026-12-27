# VVulfmann's Encounter Calculator

Dynamically calculate an encounter difficulty by selecting tokens on the map. Supports the D&D 5.5e (2024) encounter budget mechanics.

## Installation

In Foundry's **Add-on Modules** tab, choose **Install Module** and paste this manifest URL:

```
https://github.com/vvulfmann/vvulfmanns-encounter-calculator/releases/latest/download/module.json
```

Requires Foundry VTT v14 and the dnd5e system 6.0 or newer.

## Usage

1. Turn on the module, open the **VVulfmann's Encounter Calculator** compendium, and drag the
   **VVulfmann's Encounter Calculator** macro to your hotbar.
2. On a map scene, select one or more friendly character tokens and one or more monster tokens.
3. Run the macro.

If no characters are selected, it asks for the party size and level.

The window shows the total monster XP, the Low, Moderate and High budgets for your party, and each creature
counted. A fight over the High budget shows as **Extreme**. Run the macro again after you change your
selection.

A few things to know:

- Friendly NPCs are not counted as monsters. Tick **Add allies' XP to the budgets** to add the XP of each
  selected friendly NPC to the budgets.
- Hostile, neutral and secret NPCs are counted as monsters.
- Vehicles, groups and characters on hostile tokens are listed as not counted.
- Monsters missing CR are not counted in the XP budget, and the window says so.
- Only the GM can use it.

If you dragged the macro to your hotbar before an update, drag it again to get the newest version.

## License

The code is MIT licensed. The rules material below has its own license.

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
