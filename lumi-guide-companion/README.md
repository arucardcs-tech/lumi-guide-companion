# Guide Companion (Lumi) 0.12.0 - TEST PROJECT

An in-game guide window for [Ragnarok Offline](https://github.com/Flux159/ragnarokoffline.app): job quests,
leveling, zeny, shop gear, cards and server rates.

## Compatibility
- **Renewal only.** Data is built from the app's rAthena fork.
- Standalone: needs no other mod or setting, does not edit or interfere with any, and works alongside them.

## Install
1. Download `lumi-guide-companion.v0.12.0.zip` from [Releases](https://github.com/arucardcs-tech/guide_companion/releases) (not "Source code").
2. Extract it into `%APPDATA%\Ragnarok Offline\state\mods`, Apply & restart server, reopen the game.

Upgrading from a `guide-companion` install: remove that mod first.

Upgrading from 0.9.0 or older: clear Lumi's tracked places first.

## Use
Click the **Lumi** button (drag to move), or type `@guide`, `@quest`, `@level`, `@money`, `@gear`, `@cards` or `@server`. NPC shops and rebirth are tabs and sections inside the window.

- **Track** adds a place to your quests; use the arrow in the quest tracker for the route.
- **Server > Remove all Lumi quests** clears them. Do this before disabling the mod.
- Close NPC windows before using Lumi: the server takes no commands during a dialog.

## Limits
- Drop, spawn and shop changes made by other mods are not reflected. Server rates are.
- Quest steps are read automatically from the job scripts and may point to the wrong NPC.
- Zeny values are NPC sale estimates, not timed runs.

## Rebuild the data
    git clone https://github.com/Flux159/rathena
    # optional town-board listings: see NOTICE.md
    pip install pyyaml
    python tools/build.py

Use the rAthena commit listed in the app's `config/VENDOR_PINS`. `client/index.js`, `client/hub.js`,
`mod.json` and the documents are written by hand; the rest is generated.

Version history and open bugs: [CHANGELOG.md](CHANGELOG.md).

## License and credits
GPL-3.0. Data derived from [rAthena](https://github.com/Flux159/rathena) (GPL-3.0). Other sources are listed in [NOTICE.md](NOTICE.md). Written with Claude.
Ragnarok Online belongs to Gravity; this mod includes no game client files.
