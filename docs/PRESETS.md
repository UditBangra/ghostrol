# Presets

## Format

A preset (`src/core/preset.ts`) has:

- `bindings`: target to a list of inputs, up to 8 per target. One input may drive several targets, which is how chords work (Warframe's 1 presses LB and A). When those include a trigger or bumper and another control, the trigger or bumper goes down first and the rest after `analog.comboDelayMs` (D38).
- `labels`: what each target does in this game, shown next to the key.
- `toggles`: buttons that latch on press.
- `mouse`: `target` (right, left or none), `mode` (camera or wheel), `sensitivity` 1 to 100, `yRatio`, `invertY`, `curve`, `antiDeadzone`, `smoothing`, `wheelReturn`.
- `analog`: `stickRampMs`, `triggerRampMs`, `precision`, `comboDelayMs` (0 to 300, default 100, 0 presses a combo key's controls together). Ramps ease out: most of the travel comes right after the press, and the ramp time is when they reach 95%. Keep throttle and fire buttons at 0 (instant); ease only steering and movement that needs it.

Targets are the 17 standard buttons (`a b x y lb rb lt rt view menu ls rs dpadUp dpadDown dpadLeft dpadRight guide`), 8 stick directions (`lsUp` and so on), and two actions: `precision` (scale sticks and triggers while held) and `recenter` (center the wheel in wheel mode).

Inputs are `KeyboardEvent.code` values, `Mouse0` to `Mouse4`, and `WheelUp`, `WheelDown`, `WheelLeft`, `WheelRight`. `Escape` is reserved because it releases the mouse.

Shared files use `{ "format": "ghostrol.preset", "version": 1, "preset": { ... } }`.

## Where presets come from

1. **Genre layouts** (`src/data/archetypes.ts`): shooter, action adventure, role playing, racing, sports, fighting, platformer, strategy and sim, flight, top-down, and puzzle and casual. Every catalog game maps to one through its store categories (`archetypeForGenres` in `src/data/catalog.ts`). Fighting only counts when Action & adventure or Role playing is not listed before it, because the store also tags action games with combat as Fighting (D24). Five presets are keys-only: the sports, fighting and platformer layouts, NBA 2K and UFC 5.
2. **Tuned presets** (`src/data/games.ts`): a genre layout plus game-specific keys and labels.
3. **User presets**: copies and imports, stored in sync storage.

## Tuned games and sources

Keys follow each game's own PC defaults where the game has a PC version, so PC players feel at home.

| Preset | Titles matched | Controller layout source |
| --- | --- | --- |
| Forza Horizon | Forza Horizon 6, Forza Horizon 5 | keymap.io (verified 2026-09-21), techwiser.com, magicgameworld.com; menu keys follow the 14 community Forza presets in ModernKit's library (arrows for the D-pad, Q and E for bumpers, Backspace for back) |
| Call of Duty | Black Ops 6 and 7, Modern Warfare II and III, Warzone, Vanguard | thegamer.com, volx.jp (Xbox default), keymap.io |
| Helldivers 2 | HELLDIVERS 2 | spottis.com, whatifgaming.com, keymap.io |
| Cyberpunk 2077 | Cyberpunk 2077 | outsidergaming.com, CD PROJEKT RED support, keymap.io |
| ARC Raiders | ARC Raiders | keymap.io |
| Warframe | Warframe | keymap.io |
| The Finals | THE FINALS | keymap.io |
| Rust Console Edition | Rust Console Edition | keymap.io |
| Palworld | Palworld | keymap.io |
| Black Myth: Wukong | Black Myth: Wukong | keymap.io |
| Hollow Knight: Silksong | Hollow Knight: Silksong | keymap.io |
| Stardew Valley | Stardew Valley | keymap.io |
| Skyrim | Skyrim Special Edition | Xbox 360 manual (same layout), UESP control names |
| Fallout 4 | Fallout 4 | Fextralife wiki, the official game manual |
| NBA 2K | NBA 2K27, NBA 2K26 | keymap.io (controller only; keys follow the sports layout) |
| Genshin Impact | Genshin Impact | volx.jp (table of the in-game controller settings), 10scopes.com, 10pcg.com, wikihow.com, bittopup.com; all agree on every button. D-pad: four sources give up, right, left, down for party members 1 to 4 and shortcutposters.com gives down for 3 and left for 4, so the majority is used. Party member 5 is LB + Y (10scopes.com, 10pcg.com). Keys follow the PC defaults (keymap.io, Genshin Impact wiki, game8.co). keymap.io's controller table disagrees with every other source and is not used |
| UFC 5 | UFC 5, Deluxe and Ultimate editions | realsport101.com controls guide (updated 2026-06-17), ginx.tv, ufc5guide.wiki (from EA's Xbox controls page), dexerto.com for blocking; all agree on every default button. Key placement in D39 |
| GTA 6 (on foot) and GTA 6 (driving) | Grand Theft Auto VI (console only, for Remote Play) | gtabase.com controls guide (from the in-game control screens, updated 2026-11-20), insider-gaming.com (2026-11-18); both agree on every default button. Checked again on 2026-12-20 against shacknews.com (default scheme, 2026-11-18) and gtabase.com (updated 2026-12-10): every binding matches, only the hold actions in the labels were filled in. No PC version, so keys follow GTA V's PC defaults (D35) |
| GTA 5 (on foot) and GTA 5 (driving) | Grand Theft Auto V, Grand Theft Auto Online (console only, for Remote Play) | gtaboom.com Xbox and PC tables, GameFAQs guide by RARusk (Xbox 360), cheatcodes.com Xbox One FAQ, eurogamer.pl; all agree on every button used. Sources split on A in a car (handbrake and answer phone in three, duck in one) and on drive-by (LB fires in two, LB aims and LB + RB fires in gtaboom), so the preset aims with right click and shoots with left click while aiming, which works either way. Keys are the PC defaults from gtaboom.com (D43) |
| GTA 4 (on foot) and GTA 4 (driving) | Grand Theft Auto IV, Episodes from Liberty City (console only) | GameFAQs guides by Foppe and RARusk (Standard layout), supercheats.com Xbox 360 controls, gta.wiki; all agree. PC keys from StrategyWiki, gta.wiki and magicgameworld.com (D43) |
| Bully and Bully (riding) | Bully: Scholarship Edition (console only) | The official Xbox 360 manual (on foot, bike, vehicle), GameFAQs guides by RARusk and pie_man00; all agree. PC keys from Rockstar Support and the PC manual, which put attack on Shift and sprint on Alt (D43) |
| Red Dead Redemption | Red Dead Redemption, Undead Nightmare (console only) | The official Xbox 360 manual, supercheats.com, GameFAQs guides by Shotgunnova and GhostOfLegault, RDRwiki; all agree. PC keys of the 2024 port from keybindr.app and pedialicious.web.id, which agree; Dead Eye is middle click (D43) |
| Red Dead Redemption 2 | Red Dead Redemption 2, Red Dead Online (console only) | shacknews.com Xbox One controls table (2018). PC keys from StrategyWiki and steamah.com, which agree with each other and with the console layout; Caps Lock presses both stick clicks for Eagle Eye, as on PC (D44) |
| Elden Ring | ELDEN RING (console only) | fextralife.com controls page (edited 2026-08) and shacknews.com (2022) agree on every button. Keys follow the PC defaults after the Shadow of the Erdtree update, which moved jump to Space and dodge to Shift (fextralife). Attacks on the mouse, as on PC (D44) |
| EA Sports FC | EA SPORTS FC 26, EA SPORTS FC 25 (console only) | fifplay.com (Classic controls) and realsport101.com, which agree. The game has no PC keyboard scheme worth copying, so keys stay on the sports layout and only the labels are new (D44) |
| Tekken 8 | TEKKEN 8 (console only) | magicgameworld.com (X, Y, A, B are 1 to 4) and Bandai Namco's official guide (RB Heat, RT Rage Art, LB Special Style). PC keyboard defaults are reported differently by different sites, so the keys use the arcade order: U I for 1 2, J K for 3 4 (D44) |
| Street Fighter 6 | Street Fighter 6 (console only) | dexerto.com Classic controls (X LP, Y MP, RB HP, A LK, B MK, RT HK, LT parry, LB impact) and gfinity.net, which agree on the bumpers and triggers. Keys follow the game's PC keyboard defaults: U I O punches, J K L kicks, H parry, Y impact (D44) |

## Waiting for verification

These are popular but sources disagree on their controller layouts, so they use genre layouts for now:

- **Marvel Rivals**: sources disagree on the ultimate (LB+RB or both stick clicks) and on abilities 2 and 3.
- **Dead by Daylight**: survivor and killer use the same buttons for different things. It needs two presets once confirmed.
- **The Witcher 3**: one source swaps fast and strong attacks with sign casting.
- **Starfield, Kingdom Come: Deliverance II, Gang Beasts, Fallout 76**: not yet researched.

## Menus count too

Players spend a lot of time in menus, which games navigate with the D-pad, A, B and the bumpers. Every layout keeps those reachable: arrow keys on the D-pad, Space or Enter to select, Backspace to go back, and Q and E for the bumpers where the game uses them for tabs. Check menus as well as gameplay when adding a game.

## Adding a game

1. Find the game's default Xbox controller layout from at least one reliable source, plus its PC keyboard defaults if it has a PC version.
2. Add a `GameSpec` to `GAMES` in `src/data/games.ts`. Pick the closest `base` layout, then set only what differs. Keys you use are removed from other base targets automatically, so a key never does two things by accident.
3. Use the game's own words for labels, at most 40 characters.
4. List every store title the preset should match in `titles`. Editions match automatically. A game that is not on Xbox Cloud Gaming (played through Remote Play) sets `consoleOnly: true`; players pick its preset by hand there.
5. Run `npm test`. A test fails if any title does not match a catalog game, any key is invalid, or any label points at an unbound control.
6. Add the game and its source to the table above.
