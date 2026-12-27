# One game interface for desktop web and phone browser (as of 27 December 2026)

**How to read the evidence labels.** Unlabelled findings were read directly in the source file or page. **[excerpt]** means seen only as a search-result excerpt, because the host was blocked; treat the wording and context as unconfirmed. Browser versions come from MDN's browser-compat-data (BCD), read on 27 Dec 2026, when it listed Safari on iOS 27.3 (14 Dec 2026) as current and 27.4 as beta ([BCD iOS releases](https://github.com/mdn/browser-compat-data/blob/main/browsers/safari_ios.json)). Numbers under "Inferences" are this researcher's proposals, not sourced rules. Not tested on real devices.

## 1. What do Apple HIG, Material Design 3 and WCAG 2.2 say about touch targets, spacing, thumb reach, safe areas and text size?

### Takeaway
Use 44 px as the smallest routine touch control and 48 px as the default, with 8–12 px between controls. 24 px is only the WCAG AA legal floor, not a comfortable size. Apple's game-specific advice is the most useful single source: frequent controls near the thumbs, menus at the top, floating stick, drag directly for the camera, and visible press states.

### Cited Findings
**Target size**
- Apple's table for iOS gives a default control size of 44x44 pt and a minimum of 28x28 pt; for macOS it is 28x28 pt default and 20x20 pt minimum — [Apple HIG, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- For games, frequently used controls should be at least 44x44 pt and less important controls such as menus at least 28x28 pt — [Apple HIG, Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- Android: touch targets of at least 48x48 dp, "larger is even better" — [Android Developers, accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps)
- Google's accessibility help adds about 8 dp of separation, and notes that a 24 dp icon can have a 48 dp target through padding — [excerpt] [Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858)
- WCAG 2.2 SC 2.5.8 (AA): pointer targets at least 24x24 CSS px. Smaller ones pass only if a 24 px circle centred on each does not touch another target or circle, or under the equivalent, inline, user-agent or essential exceptions — [W3C, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- WCAG SC 2.5.5 (Enhanced): at least 44x44 CSS px, with larger recommended when a control is used often, cannot easily be undone, sits near a screen edge or is part of a sequence — [W3C, 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)

**Spacing**
- About 12 pt of padding works well around elements with a bezel, and about 24 pt around the visible edge of elements without one — [Apple HIG, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

**Thumbs and touch controls**
- Put frequent buttons near a player's thumb but outside the regions used for movement and camera; put secondary controls such as menus at the top; do not overlap the Home indicator or Dynamic Island — [Apple HIG, Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- Movement is expected on the left and camera on the right. Show the virtual stick where the thumb lands, not in a fixed place. Pan the camera by direct touch, not with a second stick — [same](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- Always show a press state that is visible with a finger covering the control (for example a glow), combined with sound and haptics. Hide controls that are not relevant now. Fold multi-button actions into one control. Use pictures of the action, not labels such as A or R1 — [same](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- Observation study of 1,333 people (2013): 49% one-handed, 36% cradled, 15% two-handed; thumbs drive about 75% of interactions — [excerpt] [UXmatters](https://uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php), [A List Apart](https://alistapart.com/1-2-phone-grips-jpg/). It is old and predates today's larger phones.

**Dragging, keys and gestures**
- WCAG 2.2 SC 2.5.7: any drag action needs a single-pointer alternative, for example tapping the slider track; a text field is also acceptable — [W3C, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
- Offer an on-screen alternative to every gesture, such as a button as well as swipe-to-dismiss — [Apple HIG, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- WCAG SC 2.1.4 (A): single-character shortcuts must be possible to turn off, remap, or be active only on focus — [W3C, 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts)
- For desktop games Apple favours single-key commands, keys close to WASD, and player-customisable bindings — [Apple HIG, Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls)

**Safe areas and orientation**
- A safe area is the part of a window not covered by hardware features or bars — [Apple HIG, Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- Choose layout from available space (size class), not device type or orientation — [same](https://developer.apple.com/design/human-interface-guidelines/layout)
- WCAG "Orientation": do not lock content to portrait or landscape, because some people have fixed, mounted devices — [W3C, 1.3.4](https://www.w3.org/WAI/WCAG22/Understanding/orientation)

**Text and contrast**
- iOS text: 17 pt default, 11 pt minimum. macOS: 13 pt default, 10 pt minimum. The same table appears on the games page — [Apple HIG, Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games)
- Avoid Ultralight, Thin and Light weights, especially at small sizes — [Apple HIG, Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
- Text contrast at least 4.5:1 (3:1 for large text) — [W3C, 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum); control outlines, states and meaningful graphics at least 3:1 — [W3C, 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- Text must reflow at a width equivalent to 320 CSS px without two-way scrolling; content that needs two dimensions, such as tables and maps, is excepted — [W3C, 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow)

**Breakpoints used by Android/Material**
- Width: compact under 600 dp (99.96% of phones in portrait), medium 600–839, expanded 840–1199, large 1200–1599, extra large 1600+. Height: compact under 480 dp (99.78% of phones in landscape), medium 480–899, expanded 900+ — [Android Developers, window size classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)

### Inferences
- One pt or dp maps to about one CSS px when the page uses `width=device-width`, so these numbers can be used directly in CSS.
- Proposed tokens: `--tap-min: 44px`, `--tap: 48px`, primary flight action 64–72 px, gaps 8 px minimum and 12 px preferred. Under `(pointer: fine)`, controls may shrink to 28–32 px high, never under 24 px.
- Proposed type floor: 11 px for telemetry unit labels only, 13 px secondary, 16–17 px body on phones; 12–13 px is acceptable for dense desktop telemetry.
- A height test matters as much as a width test: a phone in landscape is wide enough to trigger a tablet layout but has under 480 px of height.

### Gaps
- m3.material.io was blocked. Material figures come from Android's own docs or excerpts. The Material 3 navigation bar "3 to 5 destinations" rule and the 640 dp maximum sheet width could not be confirmed.
- No recent, large study of thumb reach on current phone sizes was found.

## 2. How do cross-platform games adapt desktop interfaces to phones, and what do developers report?

### Takeaway
Developer accounts agree on redesigning the phone interface instead of shrinking the desktop one: less text, larger icons and touch zones, fewer simultaneous controls. Evidence for portrait versions of complex simulation games is thin; almost everything here was seen only in search excerpts.

### Cited Findings
- **The Elder Scrolls: Blades** supports both orientations. The team saw portrait as the sensible choice for play on the move (nicknamed "meeting mode"), and paper tests drew more confident responses in portrait — [excerpt] [UESP copy of Bethesda's article](https://content2.uesp.net/wiki/General:Building_the_Interface_of_The_Elder_Scrolls:_Blades_in_Landscape_and_Portrait)
- **Hearthstone**: the team did not want the phone version to be a straight port, and it shipped about a year after the tablet version; progress and matchmaking stay shared — [excerpt] [GamesBeat](https://gamesbeat.com/how-hearthstones-tech-team-tackled-making-an-online-game-that-runs-on-pc-and-mobile/)
- **FlyCorp**: the first step was a full interface redesign, with less text, more and larger icons, larger press zones and less wasted menu space — [excerpt] [PocketGamer.biz](https://pocketgamer.biz/bringing-a-pc-game-to-the-mobile-market)
- **World War Armies** (real-time strategy): the team accepted giving up part of the PC control heritage to fit the phone — [excerpt] [Hypemasters](https://medium.com/hypemasters/mobile-rts-interface-the-story-of-how-hypemasters-rediscovered-the-genre-dc7fbaa5b05c)
- **Descenders**: controls and in-game UX took the most time. One trick button plus a stick gave 8 tricks, and 8 separate buttons would have cluttered the screen. Many layouts were tried, testers disagreed, and the team kept the full move set — [excerpt] [Game Developer](https://www.gamedeveloper.com/game-platforms/deep-dive-creating-the-touch-controls-for-descenders-on-mobile)
- **Train Valley 2**: deleting rail one section at a time was tiring on touch; a drag-to-erase mode replaced it — [excerpt] [Unity](https://unity.com/blog/refining-size-controls-and-monetization-for-train-valley-2-mobile-port)
- **Spirit of the Island**: enlarged UI elements and fonts for readability and touch — [excerpt] [Unity](https://unity.com/blog/inside-spirit-of-the-island-cross-platform-mobile-port)
- **Scritchy Scratchy**: built for widescreen PC. Landscape phones translated fairly naturally and the iPad's shape was harder; the goal was to feel native on each device — [excerpt] [Unity](https://unity.com/blog/scaling-scritchy-scratchy-across-platforms)
- **Subnautica: Below Zero** mobile lets players pick a fixed or floating stick — [excerpt] [Playdigious help](https://playdigious.helpshift.com/hc/en/35-subnautica-below-zero/faq/687-how-do-the-touch-controls-work)
- Portrait implies play with one hand, which is hard to combine with many controls — [excerpt] [GameAnalytics](https://www.gameanalytics.com/blog/mobile-desktop-ui-design)
- Some PC players dislike oversized buttons left over from mobile layouts — [excerpt] [itch.io thread](https://itch.io/post/1886024). One forum opinion.
- Apple: in-game menus must stay legible across shapes such as 16:10, 19.5:9 and 4:3, and in both orientations where supported — [Apple HIG, Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games)
- Bottom sheets: iOS defines a full-height ("large") and roughly half-height ("medium") resting position. The medium one suits progressive disclosure. Include a grabber that can also be tapped to change height — [Apple HIG, Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- Material: content in a bottom sheet on mobile can move to a side sheet on larger screens — [excerpt] [Material, bottom sheets](https://material.io/components/sheets-bottom)

### Inferences: recommended patterns per screen
Shared approach: one set of state, components and visual tokens, with **different arrangements** for three shapes: *portrait phone* (width under 600), *landscape phone* (height under 480), and *desktop* (width 840+; use portrait patterns or a narrow side panel between 600 and 839).

| Screen | Desktop | Portrait phone | Landscape phone |
|---|---|---|---|
| **Hub** | Navigation rail or top bar; 2–3 columns; hover adds detail | One scrolling column; current contract and one primary action first; bottom navigation with safe-area padding | Two columns, navigation as a left rail |
| **Build** | Parts list left, 3D vehicle centre, stats right; drag or click to add | 3D vehicle in the top 45–55%; key stats in a thin strip; parts in a bottom sheet at peek, half and full heights; **tap part, then tap slot** | Vehicle left, scrolling parts panel right |
| **Flight** | Full-screen 3D; telemetry at edges; keyboard shortcuts shown on controls | Full-screen 3D; 3–4 key readings at top; controls in the bottom third; remaining telemetry in a pull-up sheet | Throttle at left edge, main action at right edge, readings at top centre |
| **Results** | Outcome, chart and breakdown side by side | Outcome and reward first, then breakdown cards, chart at full width; "Continue" fixed at the bottom | Outcome left, scrolling details right |

- **Drag alternatives:** every drag needs a tap version (WCAG 2.5.7). Tap-to-select then tap-to-place is also easier than dragging out of a scrolling list. Throttle: slider plus −/+ steps, or preset stops (0, 50, 100%).
- **Phone flight controls:** aim for at most one continuous control and two buttons at once. Show a "Stage" button only when staging is possible. Place abort away from frequent buttons and use hold-to-confirm. That needs a non-timed alternative, such as tap then confirm.
- **Do not depend on landscape** for the full flight view: it cannot be forced on iPhone and WCAG advises against locking.
- **Desktop must not inherit phone sizing:** tie density to `(pointer: fine)` and to available space.
- **Hover** can only add extra detail; anything needed to play must also be reachable by tap and by keyboard focus.

### Gaps
- No full developer write-up of a portrait port of a PC build-and-fly simulation was found; searches for Spaceflight Simulator's phone interface returned only store listings.
- No measured data (completion or error rates) comparing separate layouts with one scaled layout was found.

## 3. Which web platform features matter, what is supported, and what are the iOS Safari limits?

### Takeaway
Layout features (dynamic viewport units, safe areas, container queries, pointer events, view transitions) are safe to build on. Device-control features are not: on iPhone there is **no element fullscreen, no orientation lock, no web vibration, no install prompt event and no pointer lock**, even in iOS 27.3. Design for these being absent and use them as extras on Android and desktop.

### Cited Findings
**Support table** (minimum versions; from [MDN browser-compat-data](https://github.com/mdn/browser-compat-data), files under `api/`, `css/` and `manifests/`)

| Feature | iOS Safari | Chrome Android | Desktop Firefox | Note |
|---|---|---|---|---|
| `svh` / `lvh` / `dvh` | 15.4 | 108 | 101 | |
| `env(safe-area-inset-*)` | 11.1 | 69 | 65 | |
| Container size queries | 16 | 105 | 110 | |
| Container style queries (custom properties) | 18 | 111 | 151 | |
| View Transitions, same document | 18 | 111 | 144 | |
| `@view-transition`, cross-document | 18.2 | 126 | 162 | Very recent in Firefox |
| Element-scoped `startViewTransition` | **No** | 147 | No | |
| Pointer events, `setPointerCapture` | 13 | 55 | 59 | |
| `getCoalescedEvents` | 18.2 | 58 | 59 | Smoother drag input |
| `touch-action: none` | 13 | 36 | 52 | `manipulation` since iOS 9.3 |
| `overscroll-behavior` | 16, partial | 144 full (63 partial) | 150 full (59 partial) | iOS: no effect where nothing overflows |
| Unprefixed `user-select` | 27.3 | 54 | 69 | Keep `-webkit-user-select` |
| Unprefixed `backdrop-filter` | 18 | 76 | 103 | `-webkit-` before 18 |
| `prefers-reduced-motion` | 10.3 era (Safari 10.1) | 74 | 63 | |
| `prefers-contrast` | 14.5 era (Safari 14.1) | 96 | 101 | |
| `prefers-reduced-transparency` | **No** | 118 | Behind flag | |
| **Element fullscreen** | **iPad only** (16.4) | 71 | 64 | See below |
| **Orientation lock** | **No** | 38 | 144 | Desktop Chrome always throws |
| **Vibration** | **No** | 32 | No (removed) | Firefox Android returns `true` but does nothing |
| **`beforeinstallprompt`** | **No** | 44 | No | |
| Pointer lock | **No** | 144 | 50 | |
| Screen wake lock | 18.4 fully | 84 | 126 | 16.4–18.3 broken in home-screen apps |
| WebGL 2 | 15 | 58 | 51 | |
| WebGL 2 on OffscreenCanvas | 17 | 69 | 105 | |
| WebGPU | 26 | 121 | 141, Windows only | Not in Firefox Android |
| `navigator.deviceMemory` | **No** | 63 | No | |
| Battery Status | **No** | 38 | No (removed) | |

"Era" versions are the iOS releases paired with the Safari version that BCD records.

**Viewport**
- `svh` is stable and never hidden by browser bars; `lvh` (the same as plain `vh`) can be covered by them; `dvh` always fits, but changes size as bars move, which MDN warns can degrade the interface and cost performance — [MDN, length](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length)
- `safe-area-inset-*` values change as browser UI retracts, while `safe-area-max-inset-*` are constant maximums. Example pattern: `padding-bottom: calc(1em + env(safe-area-inset-bottom))` — [MDN, env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env)
- Safari 26.1 fixed a bottom gap that appeared with viewport-sized fixed containers on iOS — [Safari 26.1 notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_1-release-notes)
- Safari 27.3 added `interactive-widget` in the viewport meta tag, controlling how the page reacts to the on-screen keyboard — [Safari 27.3 notes](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes)

**Fullscreen, install and orientation**
- BCD on iOS element fullscreen: only iPad, not iPhone; it shows an overlay button that cannot be removed, and swiping down exits, "making it unsuitable for some use cases like games" — [BCD, Element](https://github.com/mdn/browser-compat-data/blob/main/api/Element.json)
- A March 2026 WebKit bug says only video can go fullscreen on iPhone; it was closed as a duplicate of a 2020 bug — [excerpt] [WebKit 310661](https://bugs.webkit.org/show_bug.cgi?id=310661)
- **Conflict:** one news site says iOS 26 brought full-screen browser gaming to Safari, without technical detail — [excerpt] [Gaming on Phone](https://gamingonphone.com/news/apple-brings-full-screen-browser-gaming-to-safari-with-ios-26). BCD and the WebKit bug are the stronger sources.
- iOS 26 lets any website be added as a web app — [Safari 26 notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes). On iOS 16.4+, installing works from the Share menu in Safari, Chrome, Edge and Firefox — [MDN, installable PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- Manifest `display`: iOS honours it since 11.3 (so `standalone` is the iPhone route to a chrome-free screen), but the `fullscreen` value is not supported on iOS — [BCD, display](https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/display.json)
- Manifest `orientation`: Chrome 39+ and Firefox Android 79+; **not supported on iOS** — [BCD, orientation](https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/orientation.json)
- `screen.orientation.lock()` typically works only on mobile and in fullscreen — [MDN, lock()](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock)

**Haptics**
- Chrome on Android requires a user gesture for `vibrate()` since version 60 — [BCD, Navigator](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json)
- A workaround that toggled a hidden `<input type="checkbox" switch>` reportedly worked on iOS 17.4–26.4 and stopped in 26.5; a real tap on a switch still gives feedback — [excerpt] [iOS Haptics Tester](https://rapidtoolset.com/en/tool/ios-haptics-tester). No Apple confirmation was found.

**Preferences**
- WCAG 2.3.3 (AAA): motion triggered by interaction can be turned off unless essential — [W3C, 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions)
- Apple: make motion optional, never the only carrier of information, and cancellable — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

### Inferences
- **Viewport recipe:** `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Game root `height: 100dvh` with `overflow: hidden` (no page scroll means the bars rarely move, which limits `dvh` resizing). Use `100svh` for scrolling pages. Do not disable zoom on text screens.
- **Safe areas:** pad the HUD on all four sides with `max(12px, env(safe-area-inset-…))` and let the 3D canvas run edge to edge. Landscape puts the cutout on the left or right, under a thumb.
- **Input recipe:** one pointer-event code path for mouse, pen and touch. `touch-action: none` on the canvas and virtual controls only, and `touch-action: manipulation` on ordinary buttons. Call `setPointerCapture` when a drag starts, release controls on `pointercancel` and `blur`, and track by `pointerId` so throttle and camera can be used together.
- **Container queries over device checks:** the same telemetry panel can be a side column, a strip or a sheet depending on its container. Use media queries for `pointer`, `hover`, height and preferences.
- **View Transitions:** suitable for hub → build → results, as an enhancement with an instant fallback and turned off for reduced motion. Test with the canvas live; Safari 26 fixed a canvas disappearing for one frame ([notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes)).
- **Haptics** are Android-only extras. Visual press state and sound must carry the feedback.
- **Install:** on Android and desktop Chrome show an install button from `beforeinstallprompt`; on iPhone show short "Share → Add to Home Screen" help, offered after a first flight, not on arrival. The game must fully work in an ordinary tab.
- **Transparency:** because iOS does not expose `prefers-reduced-transparency`, offer an in-game "solid panels" setting, also switched on by `prefers-contrast: more`.

### Gaps
- webkit.org, caniuse and web.dev were blocked. BCD is the same class of data caniuse shows, but behaviour on a physical iPhone was not tested.
- How much height Safari 26/27's floating bars take from a game canvas is not documented in the sources reached.

## 4. What performance practices and budgets matter for WebGL on phones?

### Takeaway
The best-supported practices are: limit pixels drawn, use one WebGL context, draw only when needed, and make the simulation independent of frame rate. There is **no authoritative published draw-call or triangle budget for phones**; the budgets below are proposals to test.

### Cited Findings
**Pixels and resolution**
- Three.js: top phones have a pixel ratio of 3; on displays with fractional scaling, assuming full resolution can cause excess GPU load and power use, so the manual shows capping total drawing-buffer pixels — [Three.js manual, Responsive](https://threejs.org/manual/#en/responsive)
- MDN: rendering to a smaller back buffer and upscaling is a common, easy way to trade quality for speed — [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- Community advice: cap pixel ratio at 2, or 1.5 on mobile; adjusting it at run time from measured frame rate is an active forum topic — [excerpt] [Three.js forum, best practices](https://discourse.threejs.org/t/what-are-your-best-practices-for-keeping-three-js-scenes-performant-on-mobile-devices/95775), [adaptive pixel ratio](https://discourse.threejs.org/t/adaptive-pixel-ratio-on-phones-step-up-only-what-the-device-sustains/96534)

**Draw calls, textures and memory**
- MDN: batch draw calls, use compressed textures (they save memory bandwidth, "precious on mobile"), use mipmaps, budget video memory conservatively, and prefer work in the vertex shader — [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- One reported case: cutting triangles from 600k to 400k helped little; over 800 state changes and pixel fill were the bottleneck — [excerpt] [Juejin](https://juejin.cn/post/7721655856929292297)

**Contexts**
- Three.js: browsers limit WebGL contexts, "typically around 8"; creating a ninth loses the oldest, and resources cannot be shared between contexts — [Three.js manual, Multiple scenes](https://threejs.org/manual/#en/multiple-scenes)
- **Conflict:** a WebKit report reproduces the loss on the 17th context (limit 16); another saw it drop to 8 — [excerpt] [WebKit Bugzilla search results, e.g. 290623](https://bugs.webkit.org/show_bug.cgi?id=290623). Which bug holds which figure was not confirmed.
- Reports of "context lost" after sending Safari to the background on iOS 16.7, with a fix noted in 17.1, and of a 384 MB total canvas memory warning — [excerpt] [WebKit 261331](https://bugs.webkit.org/show_bug.cgi?id=261331), [WebKit 195325](https://bugs.webkit.org/show_bug.cgi?id=195325), [Apple forum](https://developer.apple.com/forums/thread/737042). Attribution to individual bug numbers was not confirmed.
- Resizing a WebGL canvas leaked memory on iOS 14.2, apparently fixed in 14.3 — [excerpt] [Apple forum](https://developer.apple.com/forums/thread/668999)

**Frame rate, battery and heat**
- Apple: a consistent 30 to 60 fps typically feels smooth, and players should be able to trade visuals for battery life — [Apple HIG, Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- At 60 fps the browser has 16.7 ms per frame for everything — [MDN, animation performance](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate)
- iOS Low Power Mode intentionally limits `requestAnimationFrame` to about 30 fps — [excerpt] [WebKit 215745](https://bugs.webkit.org/show_bug.cgi?id=215745). Safari defaults to about 60 fps even on 120 Hz screens; reports about iPhone Pro conflict — [excerpt] [WebKit 173434](https://bugs.webkit.org/show_bug.cgi?id=173434)
- Rendering continuously when nothing changes wastes battery — [Three.js manual, Rendering on demand](https://threejs.org/manual/#en/rendering-on-demand)
- Most browsers stop `requestAnimationFrame` in hidden tabs — [MDN, Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)

**backdrop-filter**
- A Babylon.js user traced a slowdown to `blur(5px)` on a small navigation bar over a live 3D scene — [excerpt] [Babylon.js forum](https://forum.babylonjs.com/t/any-tricks-for-reducing-photodome-cpu-usage/18495). Anecdotal; no controlled phone benchmark was found.
- Apple says to use its glass material sparingly and not in the content layer — [Apple HIG, Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

**Fonts and load size**
- `font-display` controls block and swap periods: `swap` gives an extremely small block and unlimited swap, `optional` gives no swap period (so no late change of font) — [MDN, font-display](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/font-display)
- `size-adjust` scales a fallback font's metrics to match the web font, reducing layout movement — [MDN, size-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/size-adjust)
- Web game load targets: under 20 MB total per Defold's Poki guidance, and an initial bundle under 3 MB per Facebook Instant Games — [excerpt] [Defold](https://defold.com/extension-poki-sdk/best-practices), [Meta](https://developers.facebook.com/documentation/games/build/game-performance)

### Inferences: starting budgets to test, not sourced limits
| Item | Phone | Desktop |
|---|---|---|
| Pixel ratio cap | 1.5 to start; range 1.0–2.0, adjusted | 2, plus a total pixel cap |
| Frame target | Steady 60; playable at 30 | 60+ |
| Scene work (JS and GPU, each) | under 8–10 ms, leaving room for UI | under 10 ms |
| Draw calls | under about 100 | under about 300 |
| WebGL contexts | 1 shared by build and flight | 1 |
| Live `backdrop-filter` over 3D | 0 | 0–1 small panel |
| React updates of telemetry | 5–10 per second | 10–20 per second |
| Font files | 2–4 WOFF2 files, subset | same |

- **Why the ratio matters:** a 402x874 CSS px screen at ratio 3 is about 3.2 million pixels; at 2, 1.4 million; at 1.5, 0.8 million. Going from 3 to 1.5 draws a quarter of the pixels. HTML text stays sharp because only the canvas is reduced.
- **Heat:** no web API reports temperature, and iOS exposes neither battery nor memory. Measure frame time over several seconds, lower quality in steps (ratio, then shadows and effects, then particles), and raise it slowly to avoid flicker. Test for 10–15 minutes, not 30 seconds.
- **Frame-independent simulation:** use a fixed physics step with an accumulator, so flight lasts the same time at 30, 60 or 120 fps. Clamp the step and pause on `visibilitychange`.
- **Context loss:** handle `webglcontextlost` and `webglcontextrestored`, keep all game state outside the renderer, and reuse one renderer across screens instead of creating one per React mount.
- **Draw on demand** in the build screen and hub; loop only in flight or during a camera move.
- **Panels over 3D:** use near-opaque solid panels (roughly 85–95%). This is cheaper than blur and keeps contrast predictable over smoke and sky.
- **Telemetry:** write fast numbers straight to DOM nodes through refs, not through React state on every frame. Use tabular figures so digits do not shift.
- **Fonts:** self-host, preload the one or two needed for first paint, and use `swap` with a `size-adjust` fallback for headings. Wait for fonts before drawing any text into canvas textures.

### Observations in the current code (quick text search only, not an audit)
- `src/hangar.ts` and `src/launch.ts` already cap pixel ratio at 2, but each sets it on its own renderer.
- `index.html` lacks `viewport-fit=cover`, and a search of `src` found no `safe-area` or `touch-action` use. Reduced motion is handled in `style.css` and `FlightView.tsx`.

### Gaps
- No authoritative phone draw-call, triangle or memory budget was found, and no measured data on iPhone heat throttling in WebGL.
- No controlled measurement of `backdrop-filter` over a live WebGL canvas on a phone was found.
