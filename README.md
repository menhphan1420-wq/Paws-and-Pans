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

## Saves
Progress is stored in each browser, so every player has their own save. Clearing site data erases it.

## RPG mode

The **RPG** button on the home screen opens a top-down world. It has its own save, gold and levels.

- **Walk**: W A S D or arrows. **Dash**: Space. **Talk or use**: E. **Menu**: Esc, Tab or ☰. **Map**: M. Keys can be changed in the menu. On a phone, drag to walk.
- **Battles**: go near a monster. A short piece of music plays with its notes (D F J K), and repeats until the monster falls or you do. The difficulty is the one picked on the home screen.
- **World**: Spoonhaven and 11 lands, each with a level needed to enter. 33 monsters, 19 bosses (8 hidden), 20 classes with 5 tiers, 12 relics, shops, quests, and a day and night cycle with special moons.
- **Secrets**: a wall with a thin crack can be walked through.

Files: `rpgdata.js` (everything in the world), `rpgcore.js` (map and rules), `rpg.js` (walking, menus, battles).
