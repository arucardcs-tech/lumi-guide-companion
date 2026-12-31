Lumi Guide Companion 0.19.0 - TEST PROJECT

An in-game guide window for Ragnarok Offline. 

Mod is standalone: needs no other mod, does not edit or interfere with any, and works alongside them.

Requirements
Ragnarok Offline app 1.4.3 or newer.
Renewal only. Pre-renewal is not supported.
Pictures and music come from your own game client. No game files are included.
Install
Download lumi-guide-companion.v0.19.0.zip from Releases, not "Source code".
Unzip it. In the app, use Mods > Add mod from folder and pick the lumi-guide-companion folder. On Windows you can instead extract it into %APPDATA%\Ragnarok Offline\state\mods.
Press Apply & restart server, then reopen the game.

Updating: remove the old version first, then install the new one. If you had the older guide-companion mod, remove it too.

Open Lumi
Click the Lumi button. Drag it anywhere.
Or type @guide, @quest, @gear, @level, @money, @cards, @music or @server.
A hotkey is optional: set your own under Server. None is set by default.

The window stays open while you play and remembers its size, last tab and filters.

Features
Tab	What it does
Job quests	Your next jobs first, current step, materials you carry and where to get them, rebirth (transcendence)
Story	New World arc, Episodes 13.1 to 13.3: requirements, progress and current step
Gear path	Eden Group equipment sets at Base 12, 26 and 40, with progress and what you are wearing
Leveling	Monsters by level, map and spawn amount, with hunting boards
Zeny profits	One card per item with its best sources, filtered and sorted by price, drop rate, level and map
NPC shops	Every NPC seller, indoors included, with items and prices
Cards	Art, description, drop sources; filters for slot, boss and MVP
Mobs	Animated sprites, locations, level, race, size and element
MVPs	Locations and respawn times
Music	Play any track your client's maps use, everywhere or in one area
Server	EXP and drop rates, quest cleanup, warp and hotkey settings

Also: Only my current area filters, automatic refresh when you change maps, four view sizes, and a choice between Lumi blue and your own UI colours.

Getting around
Track adds the place to your quests and marks the way on your minimap, one portal at a time.
Warp takes you there, unless a map forbids warping. Turn the buttons off under Server.
The minimap route follows portals only. Places reached through an NPC need Warp, a Kafra or that NPC.
Close NPC windows first: the server takes no commands during a dialog.
Before you remove Lumi

Use Server > Remove all Lumi quests. Tracked places are saved on your character.

Known limits
Drop, spawn and shop changes made by other mods are not reflected. Server rates are.
Quest steps are read from the server's scripts and may point to the wrong NPC.
Zeny values are NPC sale estimates, not timed runs.
MVP alive or dead status is not shown: the server cannot report it for empty maps.
A chosen music track may follow a moment of the area's own music, and in some areas a short second sound plays.
No 4th job quests, side quests, or story episodes outside 13.1 to 13.3 yet.

Newer features have had less testing in game. Please report what looks wrong, with a screenshot and your class and level.


*Baseline starts at v0.12.0; previous versions were deleted and will undergo changes for the lumi classic window model.*


=============================================================================================================================================================================================================================


<img width="777" height="867" alt="image" src="https://github.com/user-attachments/assets/bb4ace61-2298-4527-9083-417fe11895fd" />







<img width="778" height="870" alt="image" src="https://github.com/user-attachments/assets/06b51711-eaf8-4543-a918-6981c60e0bf2" />







<img width="839" height="946" alt="image" src="https://github.com/user-attachments/assets/4ea9ca04-1ec1-44bf-8962-873b1884da7a" />







<img width="843" height="944" alt="image" src="https://github.com/user-attachments/assets/d8d1f97b-f39b-4b12-942f-a4cd54a70ba5" />







<img width="843" height="946" alt="image" src="https://github.com/user-attachments/assets/c0aa7cad-5776-4a3b-8a92-8475179bcbf1" />







<img width="841" height="941" alt="image" src="https://github.com/user-attachments/assets/b74bc1f6-9ab8-4520-a422-bef913fbf751" />







<img width="841" height="951" alt="image" src="https://github.com/user-attachments/assets/92bb57b8-cd4b-4b9d-b45e-e19d916fe214" />

=============================================================================================================================================================================================================================

Rebuild the data
git clone https://github.com/Flux159/rathena
git clone https://github.com/Flux159/roBrowserLegacy
# optional town-board listings: see NOTICE.md
pip install pyyaml
python tools/build.py

Check out the commits listed in the app's config/VENDOR_PINS. The RATHENA, ROBROWSER and WSE environment variables set the folder locations. client/data.js, npc/, db/ and System/ are generated; the rest is written by hand.

Version history

See CHANGELOG.md for every version's additions, fixes and open bugs.

License and credits

GPL-3.0, open source. Data sources are listed in NOTICE.md. Written with Claude. Ragnarok Online belongs to Gravity.
