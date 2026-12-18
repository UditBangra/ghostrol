# Decisions

Each entry: what we decided, why, and what we gave up. Newest last.

### D1. Emulate through the public Gamepad API, not xCloud internals
We replace `navigator.getGamepads()` in the page, the same layer ModernKit has used for years. Better xCloud instead patches xCloud's minified code to reach its private input channel, which broke for weeks in March 2026 (Better xCloud issue #909). The public API is stable, and a real USB pad goes through the same path. We give up nothing measurable: the site polls the pad every frame anyway.

### D2. Expose exactly one controller
xCloud opens a "local multiplayer not supported" dialog when more than one standard pad is connected (read from its web bundle). The shim shows only the virtual pad while emulating and only real pads otherwise, switching to whichever was used most recently.

### D3. Compute controller state on demand
The engine has no timers. Input handlers record events; `sample(now)` advances ramps and smoothing by elapsed time when the site polls. This keeps CPU near zero, adds no latency, and makes the logic a pure, testable function of input and time.

### D4. Measure mouse speed per millisecond
ModernKit divides each animation frame's movement by a sensitivity, so a 144 Hz screen feels different from a 60 Hz one. We average movement over a 24 ms window, which gives the same stick for the same hand speed on any setup, then apply a curve, an anti-deadzone lift and time-based smoothing.

### D5. Ease keys in, with a precision hold
Users complained they could only move at full speed, could not sneak, and could not lockpick in Kingdom Come. Keys now drive ramped levels (instant by default, eased for racing and flight) and a precision key scales sticks and triggers.

### D6. Stand by in games with native mouse support
ModernKit users reported their extension fighting Xbox's own mouse mode in Fortnite. We mark native games from Microsoft's own "Play with mouse and keyboard" collection and also detect at runtime when the site requests Pointer Lock itself. In those cases we pass through and say so, and the user can switch to us per game.

### D7. Presets for every game: genre layouts plus tuned layouts
Hand-tuning thousands of games is not possible, and guessing a layout is worse than a good generic one. Every catalog game maps to one of 11 genre layouts through its store categories. Popular games get tuned presets, but only when a source confirms the controller layout. Unconfirmed games (Marvel Rivals, Dead by Daylight, The Witcher 3) stay on genre layouts until verified.

### D8. No network requests at runtime
The catalog is generated at build time from Microsoft's public endpoints and shipped with the extension. No analytics, no remote config. This is both a privacy promise and a selling point, since ModernKit sends usage events with game names and payment status.

### D9. Sync storage with a local fallback, plus backups
Presets follow the user through Chrome sync. Each preset is its own key so no item passes the 8 KB limit, and a full sync area falls back to local storage instead of failing. Users reported settings disappearing in other tools, so there is a one-click backup and restore.

### D10. Key codes, not key characters
Bindings use `KeyboardEvent.code` (physical position), so presets work on AZERTY and QWERTZ boards. The interface shows the user's own letters through `navigator.keyboard.getLayoutMap()`.

### D11. Preact and esbuild, no heavier stack
The popup and Studio need components; Preact gives that in a few kilobytes. esbuild builds everything in under a second. TypeScript runs in strict mode.

### D12. A visual language from keyboards
The interface is built from keycaps: graphite surfaces, a skirt drawn with inset shadow, bone legends, and one honey accent where a keyboard puts its single accent key. One type family (Archivo) at two widths. This was checked against common AI-generated design tells. See `DESIGN.md`.

### D13. Show the virtual controller only while playing
On catalog pages a phantom controller would switch the site's menus into controller mode. The shim stays hidden until the URL is a stream or Remote Play session.

### D15. Every press lasts long enough to be seen
The site reads the controller about once per frame. A quick key tap can start and end between two reads and vanish, which showed up as "the back button does not work" in the first real test. A release is now held back until the press has been read at least once and has lasted 60 ms. Holding keys is unaffected; only taps shorter than 60 ms are stretched.

### D14. MIT license (replaced by D28)
MIT was the working assumption until the owner chose GPL-3.0 on 2026-11-16. See D28.

### D16. Exclusive mode when the user picks Ghostrol in a game with its own mouse support
In full screen xCloud streams every key and pointer event to such games (see RESEARCH.md), so the game kept switching to mouse and keyboard while the virtual controller was active, as reported in Blue Prince. When the user has chosen Ghostrol for one of these games, the page hides all key, pointer and wheel events from the site, claims the site's own Pointer Lock requests, and handles Esc itself because the stream locks it. Browser shortcuts still work because nothing is cancelled, only hidden. Controller-only games keep the old behavior: unbound keys pass through.

### D17. Ramps ease out, and racing throttle is instant
A linear 100 ms trigger ramp gave about 16% throttle in the first frame, which felt like input delay in Forza Horizon 6. Ramps now follow an ease-out curve that covers most of the distance right after the press and reaches 95% at the ramp time. Racing throttle and brake are instant; only steering eases (150 ms), so full lock does not spin the car. The gamepad object is also reused until the state changes, since the stream asks for it every 4 ms.

### D18. Shortcuts are caught in the page too, and the page decides on duplicates
In full screen the stream can take keys before Chrome sees them. The page reads Chrome's own shortcut text (`core/shortcuts.ts`) and handles those keys itself. Chrome may still deliver the same press as a command, so the bridge forwards Chrome commands to the page, which ignores any it already handled in the last 1.5 s. A time window in the bridge alone was flaky because the service worker can be slow to wake.

### D19. The controls panel: hold to peek, tap to keep open
Holding the shortcut shows the panel while the key is down, with the game running and the mouse still captured, like a scoreboard. A tap keeps it open and frees the mouse so the preset switcher and mouse speed can be clicked. Hold time uses event timestamps, because drawing the panel can delay the key up. The overlay moves into whatever element is in full screen, since the stream only draws its own container there.

### D20. Nothing blurred over the game
Soft shadows on fading elements over a playing video cost hundreds of milliseconds per frame without fast graphics (measured in headless Chromium). The overlay uses hard keycap skirts only.

### D21. Fire around the popup, at the owner's request
The owner asked for realistic animated flames around the popup. This breaks the "no glow" and "motion only answers the user" rules in DESIGN.md on purpose. A small WebGL shader draws it at reduced resolution, blended additively so it never hides text. It pauses when hidden, shows a still frame for reduced motion, and can be turned off in Settings. It burns with the controller: full while playing, low when idle, embers when off. The same shader sits under the welcome keyboard.

### D22. Final name: Ghostrol
Chosen by the owner on 2026-10-26. Old `fauxpad.preset` and `fauxpad.backup` files still import. See NAMING.md.


### D23. A ghost theme to match the name
On 2026-10-26 the owner asked for the look to live up to the name: a dark, supernatural wordmark in the spirit of Death Note's lettering (without copying it), a skull and crossbones logo in an old 80s and 90s illustration style, and more ghost and horror mood throughout without hurting use.

- **Wordmark:** UnifrakturMaguntia, an open-licensed (OFL) blackletter, bundled with the extension since the extension makes no network requests. Picked from 14 dark display faces rendered side by side; it has the sharpest gothic drama and stays readable as one word. Used only for the name, because blackletter slows reading in longer text. A pale copy rising off the word every 7 seconds was tried and removed at the owner's request on 2026-10-27; the wordmark is still.
- **Logo:** first drawn in code, then replaced on 2026-10-27 by artwork the owner generated with an AI image model (`assets/skull-art.png`). It has the engraved, archival look the drawn one lacked. Raw, it turned to speckle at 16 and 32 px with the eyes lost, so `scripts/make-icons.mjs` prepares the small sizes separately: more contrast, an ink outline, and the eyes painted back in. Later that day the owner generated a second version with a thick black outline, a square canvas and brighter eyes (prompts in `STORE_LISTING.md`). It replaced the first: clearly better at 48 px and up. Its outline is under a pixel wide at 32 px, so the small-size treatment stays. The drawn skull survives as `assets/mark.svg`, the overlay's fallback when a page blocks the icon image. AI-generated art may not be protected by copyright, so others could reuse it; the owner should keep the generator's terms on file.
- **The G:** UnifrakturMaguntia's fraktur G read like a C. On 2026-10-27 the owner picked Pirata One's G from six options; a font face limited to U+0047 swaps in just that letter.
- **Materials:** a warm ink-black case with print grain was tried and reverted at the owner's request on 2026-10-27. The graphite palette stays.
- **Ghost fire:** the popup fire can burn in pale, cold spectral colors. Ember stays the default.
- **In game:** the overlay shows the skull, built node by node from the SVG file, because sites can forbid `innerHTML` through Trusted Types. It adds about 4 KB to the page script.

Given up: some of the calm, neutral look D12 aimed for. The owner wants a product with character, and the theme is kept to the brand and the edges.

### D24. "Fighting" after action or role playing is a side tag
The owner found the mouse dead in Where Winds Meet, with no prompt to capture it. Its store categories are Role playing, Action & adventure, Fighting, and the genre rules checked Fighting first, so it got the fighting layout, which has no mouse. An audit of the catalog found the same for NARAKA: BLADEPOINT, Chivalry 2, Sifu, DC Universe Online, Party Animals and Mistfall Hunter. The store uses Fighting for combat in action games as well as for one-on-one fighters, and lists categories main one first. Real fighters list Fighting first (Mortal Kombat, Guilty Gear) or after Sports (UFC 5, WWE 2K26). So Fighting now only picks the fighting layout when neither Action & adventure nor Role playing comes before it. 2D brawlers tagged that way (Streets of Rage 4) move to the action layout, which plays them fine with E and F to attack.

As a safety net for any game that still lands on a keys-only preset, clicking the game says so once ("Fighting layout plays with keys only, so the mouse stays free") and points to the controls panel, and the popup no longer says "Click the game to use your mouse" for such presets. Only the sports, fighting and platformer layouts and NBA 2K are keys-only.

### D25. The popup fire never blocks the popup
Measured on the owner's Intel laptop with Direct3D 11, compiling the fire shader froze the popup for 2.7 to 4.1 s on every open, which was the lag the owner noticed. Two changes: the value noise reads a 256 by 256 texture of random bytes instead of hashing (the same smooth curve, through the linear filter), which cut the compile to about 0.2 s; and the shader compiles in the background through KHR_parallel_shader_compile, with nothing on the page asking the GPU about it until it reports done. The popup now shows content in under 0.3 s with no long tasks, and the fire fades in once its first frame is drawn. Side by side renders show the same flames.

### D26. Built-in presets show their controls locked
Sliders on built-in presets looked adjustable but were read-only, so a drag snapped back. They are now visibly locked (grey track, no grab cursor, disabled for assistive tech), and the Mouse and Keys as sticks panels say "Built-in presets stay as they are" with a Make a copy to edit button. Sliders on the user's own presets were never broken; the end-to-end test now drags one and checks the saved value.

### D27. Choices glide, and the Studio scrolls smoothly with Lenis
At the owner's request, the chosen option in every segmented control and the current section in the sidebar are one highlight that slides to the new place (340 ms, ease out), and settings that a choice brings in open to their height instead of popping in. The Studio uses Lenis (MIT, bundled) for wheel scrolling. Lenis does not check whether a wheel event was already used, so it is told to skip wheel turns that were cancelled (binding the wheel to a control) or that happen while the mouse is captured (Try it). It stands down when the system asks for less motion, and lists that scroll on their own keep their own scrolling. A new section now starts at the top. The popup and the game overlay do not use Lenis.

### D28. GPL-3.0, no contributor agreement
On 2026-11-16 the owner chose the GNU General Public License, version 3 (GPL-3.0-only), with the copyright held by Udit Bangra. The owner wants Ghostrol open for anyone to read, change and improve, but not repackaged as a closed paid extension. A license that forbids selling (PolyForm Noncommercial) would stop it from being open source, which is part of the pitch against ModernKit. Under the GPL a copy must stay GPL with its full source, and anyone who gets it may share it for free, so closed or paid clones break the license and can be taken down. The owner does not plan to move Ghostrol into a company, so there is no CLA: contributions come in under the same GPL. Given up: changing the license later, or selling commercial licenses, would need every contributor's agreement. The full license text ships in the zip as LICENSE.txt. Preact and Lenis notices ship in THIRD-PARTY-NOTICES.txt.

### D29. Personal accounts, no trademark for now
The owner will publish from a personal Google account and a personal GitHub account, as a non-trader, and has bought ghostrol.com (Hostinger). No trademark filing and no company for now; the AI-generated logo stays as it is. Given up: moving the store listing to a separate account later is harder than handing over an account used only for Ghostrol.

### D30. Faster background start and checked page messages
The background worker restarts after every idle period. It used to build the whole game catalog index on each start (about 17 ms measured in Node); now the catalog ships as a JSON.parse string and the index is built on the first game lookup, so starts that only handle a shortcut or the badge take about 5 ms. The bridge now accepts a preset pick from the page only if it is one of the offered choices (or Automatic), and only real shortcut commands, since any script on xbox.com can post to it. URL changes come from the Navigation API (66 ms in the browser checks) with a 3 s safety check instead of a 500 ms poll.

### D31. Lint and CI
oxlint (pinned, no configuration) runs in `npm run check` with warnings as errors. It needs no TypeScript plugin, so it keeps working with TypeScript 7. GitHub Actions runs formatting, types, lint, unit tests, build and the browser checks on every push and pull request, and Dependabot proposes dependency updates.


### D32. A goodbye page on uninstall, with feedback through GitHub
On 2026-11-19 the owner asked for a page that opens when someone removes Ghostrol. The background calls `chrome.runtime.setUninstallURL('https://ghostrol.com/uninstalled')` on install and update. Chrome opens that page after removal; the extension itself sends nothing, and the address carries no version, ID or other detail. The page has no script (the site's CSP is `script-src 'none'`), so each reason is a link to the `uninstall.yml` GitHub issue form with the reason filled in, labelled `uninstall`. Feedback therefore arrives as GitHub issues the owner already watches, and nothing new is collected or stored. Given up: people without a GitHub account cannot send a reason. A no-account form would need a form service or a Vercel function with storage, and a privacy page change, so it waits for the owner's decision. The privacy page describes this.

### D33. Uninstall feedback without an account
On 2026-11-19 the owner asked for feedback that does not need a GitHub account. The uninstall page is now a plain HTML form (no script) that posts to a Vercel Function on ghostrol.com (`site/api/feedback.js`). It accepts only posts from https://ghostrol.com, ignores bots that fill a hidden field, keeps the reason to a fixed list and caps the game at 80 and the text at 2,000 characters, then opens an issue labelled `uninstall` in the private repository UditBangra/ghostrol-feedback with a fine-grained token (Vercel variable `GHOSTROL_FEEDBACK_TOKEN`, Issues read and write on that repository only). No IP address, browser details or cookies are stored, and GitHub emails the owner for each answer. A form service (Formspree, Tally) was turned down because it would hand the answers to another company and need another account; the site CSP now allows `form-action 'self'`. If the function fails, a page offers the GitHub form from D32 instead. The extension is unchanged and still sends nothing.

### D34. Search setup for ghostrol.com, and the video as a link
On 2026-11-20 the owner asked for the strongest technical SEO the site can have. ghostrol.com now has robots.txt (keeping /api and /uninstalled out), a sitemap with the intro video, canonical tags, a 1200 by 630 share image, Open Graph and Twitter tags, larger icons for search results, a web manifest, a 404 page, HSTS, and one JSON-LD graph (WebSite, SoftwareApplication, VideoObject, FAQPage) that matches what the page shows. A short FAQ on the home page answers the questions people search for. The intro video is a poster linking to YouTube, not an embedded player, because an embed would load YouTube scripts and cookies and break "loads nothing from other sites". A meta keywords tag was added at the owner's request with a short list; Google ignores it and long lists can read as spam, so it stays short.

### D35. Remote Play remembers a picked preset, and GTA 6 presets
On 2026-11-21 players on Reddit reported that GTA 6 through Remote Play ignored the preset they had set for it. Remote Play URLs carry only the console ID, so the game cannot be detected, and Remote Play always fell back to the default preset with no way to switch (Alt+Period and the panel need a game). Remote Play now stands in for a game: `describeGame` returns a Remote Play entry with the key `:remote-play` (no normalized title can contain a colon), so the existing per-game choice, Alt+Period, the panel picker, the popup and mouse speed copies all work there. Nothing is picked automatically: until the player chooses, it is their default preset, never a genre guess. The choices list every preset (theirs, then games, then genres), and the picked game's other presets come right after it, so Alt+Period flips between GTA 6 on foot and driving. One choice for all Remote Play, not one per console or per game, because the page gives nothing to tell games apart. The panel's preset list now scrolls past about nine entries.

GTA 6 is console only and not on Xbox Cloud Gaming, so its presets are marked `consoleOnly` and skip the catalog check. The game has no PC version, so keys follow GTA V's PC defaults where the actions match (Shift run, Space jump, Ctrl duck, F enter vehicle, Q cover, Tab for the weapon loadout, R melee, M map, up arrow phone). The controller has one set of buttons for walking and driving, and W cannot be both "walk forward" and "accelerate", so driving is a second preset (`game:gta-6:driving`) with W and S on the triggers and the mouse on the camera, as GTA V PC players expect. On foot, the triggers stay on the mouse buttons, so driving there works with left and right click.

### D36. Send the site's event-driven gamepad events too
On 2026-11-23 the rebuilt xbox.com player turned out to support Chrome's event-driven gamepad input, an origin trial that xbox.com enables, behind a remote setting (RESEARCH, the rebuilt site). With it on, the player never asks `getGamepads()` for changes, so the virtual pad would freeze for anyone Xbox switches over. While playing, the shim now looks for changes every 4 ms and, where `gamepadrawinputchanged` exists, sends that event with the virtual pad whenever its state changes. A real controller's raw events are held back while the virtual pad stands in, unless that controller is taking over, the same as `getGamepads()` already hides it. Where the event does not exist nothing is sampled, so a press still counts as seen only once the site could read it. Rejected: changing the player's settings to force polling, because that reaches into the site's internals and would break with any rename.

### D37. Hold Playwright at 1.64.1
Windows Smart App Control is on on the owner's laptop. It only runs unsigned native files that Microsoft already knows, and Playwright's Chromium builds are unsigned. The build Playwright 1.65 uses (chromium-1255, Chrome for Testing 159.0.8154.6) was blocked on 2026-11-16 and still on 2026-11-23 ("An Application Control policy has blocked this file", CodeIntegrity events 3033 and 3077), so `npm run e2e` cannot run there. Playwright stays pinned at exactly 1.64.1 (chromium-1248), and Dependabot ignores 1.65 and newer. To retry, install a newer Playwright, run `node node_modules/playwright/cli.js install chromium` and `npm run e2e`; if it starts, lift the pin and the Dependabot ignore together. `playwright install` deletes browser builds no installed Playwright uses, so after going back, install Chromium again. Rejected: turning Smart App Control off, because it is the owner's security setting and Windows does not let it be turned back on without a reset.

### D38. Combo keys press the trigger or bumper first
On 2026-11-25 a Reddit player bound one key to LT and Y. The corner display showed LT + Y, but the game did nothing. The engine switched every control of a key on in the same instant, and games that treat LT as a modifier only read LT + Y when LT is already held as Y goes down; both arriving in one frame reads as a plain Y, or nothing. Network jitter can also bunch packets a few milliseconds apart into one game frame, so a one-poll gap is not enough. Now a key bound to a trigger or bumper (LT, RT, LB, RB) plus any other control presses the trigger or bumper first and the rest after the preset's combo delay, `analog.comboDelayMs`, 100 ms by default (the gap the player asked for), 0 to 300, and 0 presses everything together. Everything releases together. A quick tap still plays the whole combo: the release waits until the second part has been read and held for `MIN_PRESS_MS`, and a wheel notch gets its full pulse after the delay. Keys bound only to triggers and bumpers, or to one of them plus precision or recenter, are not delayed. The delay is in the engine, measured against sample times, so it needs no timer and works with the event-driven input of D36. Warframe's 1 to 5 (LB plus a face button) use the same path. Rejected for now: a macro editor with free sequences and waits, which needs a new editor and storage format and can read as automation in online games; this covers the request as asked.

### D39. UFC 5 keeps the strikes under the right hand and the modifiers under the left
On 2026-11-27 a YouTube viewer asked whether the defaults suit UFC 5, and another asked for Genshin Impact. UFC 5 got the fighting layout, which leaves the right stick unbound and puts LB, RB, LT and RT on U, O, ; and P, next to the strike keys. UFC uses the right stick for head movement, clinch defense and grapple transitions, and nearly every move holds a modifier while pressing a face button, so one hand cannot do both. The UFC 5 preset keeps the hands and legs on I, J, K and L in the face button pattern, moves the modifiers and block to the left hand (Q technical, E signature, Shift body, Space block) and puts the right stick on the arrow keys. A few keys press two buttons, because the game uses those pairs: U is X + A (clinch), O is Y + B, and Ctrl is LT + RT (low block, leg catch, takedown defense), so Shift with U or O gives the single and double leg takedowns. It stays keys-only like the fighting layout.

Genshin Impact already got the role playing layout and plays with the mouse. Its preset follows the PC keys (E skill, Q burst, 1 to 4 to switch, Shift or right click to sprint, F to pick up) on the controller buttons the game uses. 5 is LB + Y, the controller's switch to party member 5, so it is a combo key (D38).

### D40. Hold Vite at 8.3.8
Vite is the peer of Vitest that npm installs on its own, and Vite 8.4 needs rolldown 1.3. On 2026-11-30, with Dependabot's Vitest 5.1.2 update (PR #9), Smart App Control blocked rolldown 1.3.4's native file (`rolldown-binding.win32-x64-msvc.node`, "An Application Control policy has blocked this file"), so `npm test` could not start on the owner's laptop. CI on Linux passed. Vite is now a direct dev dependency pinned at exactly 8.3.8, which uses rolldown 1.2.19, a file Windows still runs; Vitest 5.1.2 accepts any Vite 8. Dependabot ignores Vite 8.4 and newer. To retry, install a newer Vite and run `npm test`; if it starts, lift the pin and the Dependabot ignore together, or drop Vite from `devDependencies` so Vitest picks it again. Rejected: an npm override of rolldown below what Vite 8.4 asks for, and turning Smart App Control off (D37).

### D41. The mouse shows on the stick rows it moves
On 2026-12-10 a player reported (issue #13) that copying the Action adventure layout unbound the mouse from the right stick, and that Add key would not take mouse movement to bind it back. The mouse had not moved: copying, saving and the engine all keep `mouse.target`, and only the Mouse panel changes it. But built-in presets list only rows with keys, so the right stick directions were hidden, and a copy lists every row, so the same four rows appeared saying "Not bound", far from the Mouse panel that says "The mouse moves: Right stick". Now each stick direction the mouse moves (`mouseDirections`: all four in camera mode, left and right in wheel mode) shows a Mouse key, in built-in presets and copies alike, and those rows count as used, so nothing changes on a copy. Clicking it does not remove it, as clicking a key does; it brings the Mouse panel into view, where the mouse can go to the other stick or be turned off. Keys can still be added to those rows, and they add to the mouse. Rejected: making mouse movement a binding that Add key captures, because the mouse already has one place with its own settings (stick, mode, speed, curve), and a second way to set it would need a new input code and could disagree with the first.

### D42. A key added to a second control says what else it presses
On 2026-12-12 a YouTube viewer asked about Tekken 8 and said they play fighters with Q, W and E plus Space to move and the numpad to attack. Tekken 8 is not on Xbox Cloud Gaming, not even through "stream your own game" (the full cloud list, 3,822 titles that day, has no Tekken), so Remote Play is the only way. Setting that layout up on a copy of the fighting layout runs into a trap: Add key only adds, so W stays on Left stick up when added to Left stick down, and holding it presses up and down, which cancel to nothing; Q and E stay on the stick clicks. Now, when a key added in the Studio is already on other controls, a note opens under that row: "W also presses Left stick up.", with Move it here (takes the key off the others, `onlyOn`) and Keep both (or Keep all). The note closes by itself if the key comes off this row or off every other one. Rejected: moving the key without asking, as game presets do when built (`gamePreset`), because one key on two controls is how combo keys work (D38) and UFC 5 relies on it; and a lasting mark on every shared key, which would flag intentional combos forever.

### D43. GTA 5, GTA 4, Bully and Red Dead Redemption presets for Remote Play
On 2026-12-16 a YouTube viewer asked for tuned presets for GTA 4, Bully and Red Dead Redemption, and on 2026-12-18 the owner asked for GTA 5 as well. None of the four is in the cloud catalog (no Rockstar game is, as of the 2026-11-16 list), but all are backward compatible or native on Xbox, so players reach them through Remote Play from their own console. They are marked `consoleOnly` like GTA 6 (D35), and a player picks one once for Remote Play.

Each follows its own PC version's default keys on the controller button that does the same thing, so a PC player of that game feels at home. That gives Bully its odd PC keys (Shift attacks, Alt sprints), which are kept rather than "fixed", because they are what Bully PC players know. All four put pause on P, since Escape frees the mouse, and Enter on A and Backspace on B so the phone and menus work from the keyboard.

GTA 5 and GTA 4 get a driving preset each, for the same reason as GTA 6: W cannot be both walk forward and accelerate. Bully gets a riding preset because its bikes and go-karts pedal with A and brake with X, which the PC game puts on W and S. Red Dead Redemption needs no second preset: the horse uses the same stick, spurs with A (Shift) and jumps with X (Space). The one gap is stopping the horse, which is RB (Q) on the controller but Ctrl on PC, where Ctrl also crouches on foot; Q stops it and the preset note says so. GTA 5's special ability is both stick clicks, so Caps Lock, its PC key, is bound to both. GTA 5's drive-by is LB to aim and LB with RB to fire in one source and LB to fire in two; right click on LB and left click on RB (the handbrake) works for both readings, as long as right click is held first, which is how PC players aim anyway.
