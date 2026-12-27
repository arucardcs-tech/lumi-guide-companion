# Changelog
Dates are in-project dates. "Confirmed" means seen working in game by the maintainer.

## 0.12.0 - 2026-12-27
**Renamed**
- The mod is now `lumi-guide-companion` (was `guide-companion`). Remove the old one before installing.

**New**
- Rebirth (transcendence) guide in Job quests: requirements, your current step and the reborn path. Highlighted from Base 90.
- NPC shops tab: every shop, what it sells and the price, with search and a current-area filter.
- Monster sprites and card art from your own game client.
- Colour switch: Lumi blue or your own UI colours.

**Changed**
- Lumi needs no other mod or setting. Optional town bounty boards are listed only if your server has them.

**Checked**
- Server script loads with no other mods; tabs pass in a simulated browser. Pictures, rebirth and shops are not yet tested in game.

## 0.11.0 - 2026-12-27 (not released; included in 0.12.0)
- Sprites, card art and colour switch.

## 0.10.0 - 2026-12-27 (confirmed working)
**New**
- One Lumi window that stays open until closed: Job quests, Leveling, Zeny profits, Gear, Cards and Server.
- *Only my current area* filter for zeny, leveling and cards.
- Job quests: your next jobs first, your current step, materials you carry, and the wiki address.
- Cards: every card with its in-game description, filters and drop sources, including bosses and MVPs.

**Changed**
- The NPC-dialog version of Lumi is gone. `@guide`, `@money` and the other commands open the window.

**Fixed**
- Cards from monsters outside field and dungeon maps (such as Zerom) showed no source.
- Re-tracking a place hidden in the quest tracker now shows it again.

**Upgrading**
- Before installing, use *Clear tracked places* in the old version: earlier Lumi quests are not recognised.

**Checked**
- All tabs pass in a simulated browser and the script loads on the server. Not yet tested in game.

## 0.9.0 - 2026-12-26 (Zeny window confirmed working)
**New**
- Lumi button opens a hub window: you can walk and fight with it open.
- Zeny Profits: item icons; filters for name, sell price, drop rate, monster level, map, spawn amount and item type; sorting both ways.
- Track button on every row.

**Changed**
- Jobs, leveling, gear, cards and server info are behind a button in the hub.

**Limits**
- Drop and spawn data is built from the app's rAthena version; other mods' changes to them are not reflected. Server rates and your Overcharge are applied.
- No monster sprites or card art yet.

**Checked**
- Filters and tracking pass in a simulated browser; the script loads on the server. Not yet tested in game.

## 0.8.0 - 2026-12-26 (confirmed working)
**Fixed**
- Zeny views showed 0z and no drops.

**New**
- Job quest stage tracking for most jobs, read from each quest script (Taekwon not covered).
- *Top profitable drops*: 20 items from level 1 up to yours, ranked by price, drop chance, spawns and kill speed.

**Changed**
- "Make zeny" is now "Zeny profits"; the near-my-level list and safety rating are gone from the ranking.
- Wiki addresses show as plain text, since the client cannot open them as links.

## 0.7.0 - 2026-12-26
**New**
- Click a blue link and the place is added to your quests at once, with a confirmation message. Lumi closes so the server can take it.
- Warlock quest: shows your current step, where to go and what to bring.

**Changed**
- Links no longer open the Navigation window; use the arrow in the quest tracker.
- No level penalty is applied to drop chances. "Full drop rate at my level" is now "Monsters near my level".
- Data is built from the rAthena version the app ships.
- Lumi does not open over another NPC window.

**Fixed**
- Removed leftover code from the old tracking option.

**Checked**
- The script loads on a server built from the app's rAthena version with no errors. Buttons and tracking are not yet tested in game.

## 0.6.2 - 2026-12-26 (confirmed working)
**Fixed**
- Removed Alt+L: the game uses it for the Emotions window. Open Lumi with her button or `@guide`.

**Removed**
- The command-line updater. Updates are manual until the mod is listed in the app's mod registry.

**Changed**
- The mod's description shows where to find new releases.

## 0.6.1 - 2026-12-26 (not released)
**Fixed**
- The updater failed with "item is in use" when run from inside the mod folder. It now copies over the installed files and never deletes the folder.

**Changed**
- `update-lumi.cmd` is beside the README; its script is in `updater/`.

## 0.6.0 - 2026-12-26 (not released; included in 0.6.1)
**New**
- Movable Lumi button and Alt+L hotkey.
- Make zeny: *Current area* or *Monsters near my level*; 1, 10 and 100 unit prices.
- Good cards for your role, with drop source and this server's drop rate.
- This server: EXP and drop rates.
- Larger dialog window, colour coding and spacing.
- One-click updater (`tools/update-lumi.cmd`).

**Changed**
- Drop percentages in job materials use this server's rates.
- "Make zeny, easy monsters" and `@money easy` were removed.

**Known limits**
- The renewal level penalty is assumed; a script cannot detect whether it is disabled or changed.
- The button is dragged on its own; it is not part of another UI mod's Edit layout.
- Alt+L opens the window; close it with Close or Cancel.

## 0.5.0 - 2026-12-26 (not released; included in 0.6.1)
### Added
- First, extended, second, transcendent and third job quests: requirements, start NPC and materials.
- `@quest next` and `@quest list` understand reborn, third and extended classes, including rebirth rules.
- Job menu grouped into First, Extended, Second, Transcendent and Third.
### Limits
- New materials are what a quest may ask for; random or branching lists are not tracked per character.
- No step-by-step stage tracking. Fourth jobs and Summoner quests are not included.
- Star Emperor and Soul Reaper: no quest script found.
- Some start NPCs are on internal maps and have no navigation link.

## 0.4.0 - 2026-12-26 (confirmed working)
### Added
- Eden mission boards and town bounty boards as the leveling guide.
- Job requirements and an iRO Wiki link per job.
- Menu entry "Where to get <job> materials" for the last job viewed.
- README, changelog, GPL-3.0 license and the generator (tools/build.py).
### Fixed
- Cancel could leave the character unable to move or use hotkeys.
- Map links opened navigation with no route ("no open cell near that place").
- Materials and sources are each on their own line.
### Removed
- "Track a place from this page". Level areas picked from monster levels.
### Changed
- New quest IDs (7200000-7299999).

## 0.3.0 - 2026-12-25
### Added
- A clicked map link is tracked as a quest after the window closes.
### Known bugs (addressed in 0.4.0)
- Cancel freeze; "@lumitrack" appearing in chat; empty map links.

## 0.2.0 - 2026-12-25
### Added
- One dialog window with a menu, navigation links and trackable quests.
### Known bugs
- Map-only links had no route. "Clear tracked places" seemed to do nothing until relog.

## 0.1.0 - 2026-12-25
### Added
- @quest, @level area, @gear next and @money, answering in chat. Confirmed.
### Known bugs (addressed in 0.2.0)
- Long answers filled the chat and combat log.

# To solve
- [ ] Test 0.12.0 in game.
- [ ] Fourth job quests.
- [ ] Story and side quest tracking.
- [ ] Open the wiki article inside the window.
- [ ] Spawn, drop and shop data does not reflect other mods.
- [ ] Listing in the app's mod registry, for update notices in the launcher.
- [ ] No companion character that follows you.
