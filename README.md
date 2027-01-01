# Paws and Pans

A rhythm combat and cooking game. No build step, no install.

## Put it online with GitHub Pages
1. Make a new repository on GitHub.
2. Upload every file in this folder to the top level of the repository (`index.html` must not be inside a subfolder).
3. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, pick `main` and `/ (root)`, then Save.
4. After a minute or two the page shows your address: `https://YOUR-NAME.github.io/REPOSITORY/`.

Anyone who has that address can open it, so share it only with people you want to play.

## On a phone
- Open the address. Tapping Start turns the game sideways and full screen (hold the phone sideways).
- For a true full screen, use the browser menu → **Add to Home Screen** and open it from that icon. This is the way to do it on an iPhone.
- Phone layout can be forced on or off in Settings.

## On a computer
The interface grows to fill the window. **Settings → Screen size** can fix it at 100% to 200% instead.

## Smoothness and data
Both are automatic and can be changed in **Settings → Speed and data**.
- **Smoothness**: the game picks High quality, Balanced or Fastest from the device (memory, processor, low battery), and moves to a lighter one if frames stay slow while you play.
- **Data saver**: turns on for a connection the browser reports as metered or slow (2G or 3G). The web font and the 1.4 MB Sunshine song are then not downloaded unless you pick the song. Some browsers, iPhone's included, do not report the connection, so turn it on by hand there.

The connection only matters while loading. Notes are drawn and timed on the device, so a slow connection does not make them lag.

## Minigame tools
- **Sudoku**: press a number to see where it is and where it cannot go. Pencil marks, erase and unlimited undo (N and Z on a keyboard).
- **Undo** in the sliding puzzle, Lights Out, Paint Bowl, Lantern Lines, Spice Jars and Paw Picture.
- **Press and hold** (or right-click) to flag a mine, cross a picture square or lock a pipe. Drag to paint a line in Paw Picture.

## Artifact secrets
The Artifacts screen shows which friend knows each one. A good meal (2★ or more) earns the riddle; cooking for them again earns the exact steps.

Friends also have codes. Reach friendship level 1 with one, then ask in **Talk**.

## Updating
Upload **all** the files, then reload the page. `soundworker.js` is no longer used; delete it from the repository if it is there.

## Saves
Progress is stored in each browser, so every player has their own save. Clearing site data erases it.

## Themes

**Settings → Theme** changes the look of the whole game. **Cozy** is the cats and bright colours. **Azure Depths**, **Amber Ruins** and **Crimson Thorn** are an inked, cel-shaded fantasy in blue, gold and scarlet, with hooded travellers in place of cats, and wolves, drakes, golems and wraiths in place of cartoon monsters. Their font is Crimson Text (see CrimsonText-OFL.txt). The page reloads when you pick one.

## RPG mode

The **RPG** button on the home screen opens a top-down world. It has its own save, gold and levels.

- **Walk**: W A S D or arrows. **Dash**: Space. **Talk or use**: E. **Menu**: Esc, Tab or ☰. **Map**: M. Keys can be changed in the menu. On a phone, drag to walk.
- **Battles**: monsters stay where they are. Walk up to one and press **E** (or tap **Fight**) when you want to fight. Its notes play on D F J K. The difficulty is the one picked on the home screen.
- **Songs**: a monster's first song is 80 seconds and a boss's is 120. Each time the foe outlasts it, the next is longer: ×1.2 for monsters, ×1.4 for bosses. The battle ends as soon as the foe falls.
- **Actives**: 3 slots, used with **1 2 3** or the on-screen buttons. A slot holds up to 20 of one item and each use spends one. Every active lasts a number of notes, has no cooldown, and each press adds time. 19 kinds in 3 grades. Monsters drop them, and Brewer Yuzu sells grade I of the ones you have unlocked.
- **Passives**: 3 slots. They add stats and a special trick. 16 kinds in 3 grades.
- **Synergies**: the right class with the right passives, or full active stacks, give large bonuses. All are listed under **Menu → Skills**.
- **Safe points**: every land has a **Station** and a **Class Chest** near its crossroads, with no monsters close by. Gear, relics, actives and passives can only be changed at a Station.
- **Class looks**: each class has its own colours, headgear, back piece, weapon and attack effect. The look grows with the tier: a ring underfoot at 3, circling sparks at 4, a burst of light at 5.
- **Class abilities**: every tier adds an ability (chain stacks, guard, burning, bullets, bleeding, souls and more). The class screens spell out each one and its typical damage. Damage classes go from about ×1.2 at tier 1 to ×1.55 at tier 5; healers and guards deal less and keep you alive.
- **Classes**: free at their statue. The Class Chest keeps 3 of them (one in use) and lets you switch. A 4th slot costs 500 coins, and each after that 1.1 times more. A class you remove keeps its tier if you take it again.
- **Far lands**: monsters there are far stronger, have abilities (shown before the fight) and drop more, with better odds of rare items.
- **Fruit trees**: touch a ripe one to eat its fruit. It grows back after a while.
- **World**: Whisker Market and 11 lands, with no level limits. The level shown for a land is how strong its monsters are. 33 monsters, 19 bosses (8 hidden), 20 classes with 5 tiers, 12 relics, shops, quests, and a day and night cycle with special moons.
- **Ferries**: every land from Sardine Shore onward has a boat at its crossroads that takes you back to any earlier land.
- **Secrets**: a wall with a thin crack can be walked through.

Files: `rpgdata.js` (everything in the world), `rpgcore.js` (map and rules), `rpg.js` (walking, menus, battles).
