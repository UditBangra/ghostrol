# Changelog

What changed in each release. Every store upload needs a higher version than the last.

## 0.1.8 (18 December 2026)

- New presets for GTA 5, GTA 4, Bully and Red Dead Redemption, for playing them through Remote Play from your Xbox. Each uses that game's own PC keys, so if you played it on PC your hands already know it. Pick one once in the popup or the in-game panel and Remote Play remembers it.
- GTA 5 and GTA 4 each have a driving preset with W and S on the gas and brake, and Bully has a riding preset for bikes and go-karts. Switch between them with Alt+Period.
- P pauses in all four games, since Esc frees the mouse. Red Dead Redemption puts Dead Eye on middle click and Q stops your horse.

## 0.1.7 (12 December 2026)

- The preset editor tells you when a key you add is already used by another control, for example "W also presses Left stick up". Pick Move it here to take it off the other control, or Keep both to press both with one key, like a combo. Before, the key stayed on both without a word: put W on Left stick down in a copy of the Fighting layout and holding it pressed up and down, so you did not move.

## 0.1.6 (10 December 2026)

- The preset editor shows Mouse on the stick the mouse moves. Before, a copy of a layout like Action adventure listed the right stick as "Not bound", which looked like the mouse had come off it. It never had. Click Mouse on those rows to jump to the Mouse settings, where you can move it to the other stick or turn it off. (Issue #13)

## 0.1.5 (27 November 2026)

- New UFC 5 preset. Strikes stay on I, J, K and L, the modifiers and block move to Q, E, Shift and Space, and the arrow keys are the right stick for head movement and grapple transitions. U and O press the clinch pairs, so Shift with U or O does the takedowns, and Ctrl blocks low and stops takedowns.
- New Genshin Impact preset with the PC keys: left click attacks, E for skill, Q for burst, 1 to 5 switch characters, Shift or right click sprints, F picks up and Tab opens the shortcut wheel.

## 0.1.4 (25 November 2026)

- Combo keys work in games. A key you add to two controls, like LT and Y, now presses LT first and Y 100 ms later, because many games only read LT + Y when LT is already held. Before, both went down at the same moment and the game often missed the combo. Change the delay in the Studio under Combo keys.
- Warframe's 1 to 5 cast abilities the same way: the ability button first, then the face button.

## 0.1.3 (23 November 2026)

- Remote Play works again. Xbox moved it to play.xbox.com/remoteplay, and Ghostrol did not recognize the new address, so the popup said "Pick a game" and no keys worked.
- Ready for a change Xbox is testing in its new player: reading the controller from events instead of asking for it. Ghostrol now sends those events too, so your keys keep working if Xbox turns it on for you.
- Game pages on play.xbox.com show that game in the popup again, so you can pick its preset before you start.
- The popup flame burns at full strength while you play through Remote Play, as it does for cloud games.

## 0.1.2 (21 November 2026)

- Remote Play from your own console now has its own preset choice. Pick any preset in the popup or the controls panel (Alt+C), or cycle with Alt+Period, and Ghostrol remembers it for the next session. Before, Remote Play always used your default preset and Alt+Period did nothing.
- New GTA 6 presets for Remote Play: one on foot, and one for driving with W and S. Alt+Period flips between them.
- The popup no longer says "Starts when you launch the game" while you are already playing through Remote Play.

## 0.1.1 (19 November 2026)

- Rate it in the popup now opens Ghostrol's own Chrome Web Store page. In 0.1.0 it opened the store's home page.
- Removing Ghostrol opens a short page at ghostrol.com asking why, with each reason linked to a pre-filled GitHub form. The extension still sends nothing.

## 0.1.0 (16 November 2026, on the Chrome Web Store 19 November)

First public release.

- A virtual Xbox controller for Xbox Cloud Gaming, driven by keyboard and mouse.
- Layouts for every cloud game by genre, plus tuned presets for popular games.
- Keys that ease in, a precision key, and mouse aim with speed, curve, dead zone push and smoothing.
- Stands by in games with their own mouse and keyboard support, with a per-game choice to use Ghostrol anyway.
- Controls panel over the game (Alt+C), key display, preset maker and the Studio.
- Report a problem in the popup opens a GitHub issue with the version, browser, game and preset filled in.
- No network requests, no analytics, no account.
- Free software under the GNU General Public License, version 3.
