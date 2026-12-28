# Put the player's call on the chart

ASCENT should look like the working paper of a flight agency in daylight, with one magenta mark that always means *you*: your called altitude, your rank, your next action. That is the recommended identity, named here **The Working Chart**. It uses a cool, pale chart ground for the career and build screens, near-black instrument plates over the 3D launch, and one signature device: a five-block black-and-white tracking band with a magenta block at the player's position. The direction follows from what modern game UI evidence supports: show only what the current decision needs, answer actions with clear but moderate feedback, keep routine paths short, and spend style on rare moments. It also moves the game off its present look, cyan on dark navy, which is close to the best-documented cliché in sci-fi interfaces. Desktop and phone should share colours, type, components and the band, but not layouts. The biggest risk is that paper reads as homework in a game that must feel like a career, so documents have to behave like objects with consequences. None of this has been tested with players or on physical phones.

**How to read the evidence.** A plain link means the researchers opened the source. A dagger (†) means the claim was seen only in a search excerpt; check the page before quoting it. **[measured]** means we calculated or inspected it ourselves. **[repo]** means it comes from the ASCENT code. "Our call" marks judgement, and everything in the recommendation section is our call unless it carries a link or tag. Notes tagged as researcher recall, mainly visual descriptions of rival games, are left out and need a screenshot check.

## Modern game UI rewards clarity first and spectacle rarely

**Place each piece of information where it works, rather than choosing one interface style.** Designers sort interface elements by two questions: is it part of the fiction, and does it sit in the 3D space ([Game Developer](https://gamedeveloper.com/design/user-interface-design-in-video-games))†. A 2018 shooter study found that the best answer varied by item: ammunition worked best on or near the weapon, health worked best on a fixed overlay, and navigation worked best as a line in the world ([York University](https://www.yorku.ca/mack/ec2018.pdf))†. That result comes from shooters, so applying it to rockets is our inference. For ASCENT it points to fixed readouts for altitude and speed, a marker in the scene for the called altitude, and in-fiction documents where nobody is reading against the clock.

**Show the deciding facts first and keep routine tasks short.** Progressive disclosure, showing a few key options and deferring the rest, is credited with improving learnability, efficiency and error rate ([NN/g](https://nngroup.com/articles/progressive-disclosure/))†. Victoria 3's team set three similar pillars: the right information at the right time, clear cause and effect, and actions kept separate from information ([Paradox](https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/page-2))†. Football Manager 26 shows the cost of getting this wrong. It replaced sidebars with tiles and cards, and critics reported split screens and **about twice as many clicks for everyday tasks** ([Digitec](https://www.digitec.ch/en/page/football-manager-26-is-floundering-in-an-interface-labyrinth-40507))†, although the studio had aimed for fewer ([Football Manager](https://www.footballmanager.com/features/total-football-total-control-fm26s-reimagined-user-interface))†.

**Feedback should be moderate and tied to real achievement.** In an experiment with **3,018 players**, both no visual embellishment and extreme embellishment reduced play time, motivation and performance compared with medium and high levels ([Kao 2020](https://www.x-mol.com/paper/1307980428882448384))†. A later study of 1,699 players found that amplified feedback lowered players' sense of competence, and its authors favour feedback tied to legible outcomes ([Imperial](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d))†. Both used action RPGs, so transfer to a slower career game is an assumption. The practical reading is simple: if every launch gets fireworks, a promotion has nothing left.

**A strong identity uses one loud idea and many quiet parts.** Persona 5 kept red as its only accent outside health and magic meters ([Siliconera](https://www.siliconera.com/atlus-reveals-design-secrets-behind-persona-5s-distinctive-ui/))†, yet its director said the menus were "impossible to read at first" ([GamesRadar](https://www.gamesradar.com/games/jrpg/persona-director-and-jrpg-veteran-says-the-amazing-menus-in-metaphor-refantazio-were-really-annoying-to-make-just-as-persona-5s-were-impossible-to-read-at-first))†. Players of Kerbal Space Program 2, the closest thematic comparison, called its small pixel lettering hard to read ([KSP forum](https://forum.kerbalspaceprogram.com/topic/221407-pixelated-fonts-are-hard-to-read))†. The opposite failure is anonymity: Modern Warfare 2's tiles were mocked as "Hulu-like" ([Kotaku](https://kotaku.com.au/2022/10/call-of-duty-modern-warfare-2-players-abhor-the-new-hulu-like-menus))†. These are press and player reactions, not usability measurements.

## The open territory is working paper, not another dark cockpit

**The current build sits in crowded visual space.** Its page background is `#080f19`, its accent is cyan `#56e1fb`, and its headings and data use Barlow Condensed and IBM Plex Mono [repo]. A survey of screen science fiction found its interfaces "overwhelmingly" blue, with a trend that "everything glows"; the cause was film lighting and colour correction, not usability ([Kill Screen, probable source](https://killscreen.com/computers-future-will-not-be-pain-ass))†. The build also has a specific defect: default button borders reach only **about 1.6:1** against their fill [measured], below the 3:1 that WCAG asks of graphics needed to identify a control ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)). The page title still reads "Vertical Flight Lab" [repo], which suggests a teaching tool, not a career RPG.

**The obvious alternative, retro NASA, is occupied and legally awkward.** Starfield's team coined "NASA-Punk" for its grounded look ([NME](https://www.nme.com/news/starfield-developers-share-details-on-the-games-nasa-punk-style-3165137))†, and Outer Wilds was described by its creative director as NASA meeting camping ([GamesBeat](https://gamesbeat.com/?p=154166))†. NASA says its insignia and logotype need explicit permission ([NASA](https://www.nasa.gov/nasa-brand-center/brand-guidelines))†, and US law bars using its name or initials to imply a connection that does not exist ([Cornell LII](https://www.law.cornell.edu/uscode/text/51/20141))†. This is research, not legal advice.

**Real agencies offer a less-used layer: working graphics.** Bands and checkers on launch vehicles exist so observers can judge roll ([Popular Science](https://www.popsci.com/why-was-saturn-v-black-and-white/))†, and Artemis I carried marks for cameras tracking booster separation ([Fox 35](https://www.fox35orlando.com/news/artemis-rocket-black-and-white-photogrammetric-markings))†. Aviation charts layer contours, tints and symbols on one sheet ([FAA](https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/))†. Even the restored Apollo control room has green-mint consoles and tan carpet, not dark blue ([KSL](https://www.ksl.com/article/news/features/science-and-tech/restored-mission-control-comes-alive-50-years-after-apollo/46583662))†. No game in our small sample was found using a civil agency's working paper as its main interface language. That is an absence in a sample, not proof of a gap. Mars Horizon 2, presented from mission control's perspective, is the rival to watch ([Space.com](https://www.space.com/mars-horizon-2-the-search-for-life-2024-release))†.

**The game already contains the idea that makes this ownable.** Before each launch the player must "Call your altitude at T+10 s", and the panel then confirms "Your call is locked in" [repo]. The core emotional question is therefore *how close was I?* The identity should draw that question on every screen.

## Recommended direction: The Working Chart

### Pillars and voice

Three pillars decide disputes. **Your call:** the player's decisions are the most visible thing on screen. **Working paper:** every line, tick and tint carries a value, a state or a boundary; if removing it loses nothing, remove it. **Readable first:** legibility beats atmosphere whenever they conflict. The voice is dry, competent and kind, with jokes confined to mission patches and margin notes.

### Signature device: the tracking band

The band is five stacked blocks, each split into black and white halves that alternate, like markings on a turning cylinder. **One block turns magenta to show where you are.** ASCENT has five ranks [repo], so the band is the rank insignia without alteration. It is also the contract progress bar, the loading state, the altitude scale beside the rocket and the livery on the vehicle. The logo is the same band standing upright beside the name, with the fourth block lit: one step left to climb. If the proposed engineering, science and operations paths are built, vary how the blocks are split, not the hue.

In flight, a magenta line crosses the scene at the called altitude. In the debrief, that line stays and the actual result is drawn beside it in ink. The gap between them is the story of the flight, and the image players would share. Retire the present cyan mark of two rising peaks, because upward shapes are a familiar space-agency convention; ISRO's mark, for one, is an upward arrow ([HandWiki](https://handwiki.org/wiki/Astronomy:ISRO))†. Draw an original block pattern, not any real vehicle's paint layout, and get a trademark check on both names and the mark.

### Colour

The ground is cool and slightly green, which keeps it away from cream-paper nostalgia. Light is the default on the ground; flight always uses dark plates; an optional "night shift" setting applies the dark set everywhere.

| Role | Light: hub, build, debrief | Dark: flight plates, night shift |
|---|---|---|
| Canvas / surface | `#E3ECE8` / `#F7FAF8` | `#0C1518` / `#142024` |
| Text / muted text | `#14222B` 15.5:1 / `#4A5A63` 6.8:1 | `#EAF1EF` 14.5:1 / `#A6B6B8` 7.9:1 |
| Control border | `#6B7C84` 4.1:1 | `#6E8388` 4.2:1 |
| **Your call (signature)** | **`#A0148C` 6.7:1** | **`#F08FDD` 7.7:1** |
| Nominal ✓ | `#0E5445` 8.4:1 | `#8FF0D2` 12.3:1 |
| Caution ▲ | `#7C630D` 5.5:1 | `#FCD948` 12.0:1 |
| Failure ✕ | `#7E1206` 10.1:1 | `#FF6A5C` 5.9:1 |
| Quantity tints | `#DDEBE5` `#BDD8CD` `#93BFB0` `#639F8E` `#3A7A6B` | Same hue, lightest means most |

Ratios are against the surface colour [measured]. Magenta is for the player's call, position and primary action, never for a warning. White text on the light magenta button reaches 7.1:1 [measured]. We chose magenta over the orange proposed in the research notes because orange sits too close to caution and failure. **Colour alone still fails some players:** under simulated red-green colour blindness, the light nominal and failure colours fall to an OKLab distance of 8 (×100), from about 20 in normal vision [measured]. Every status therefore needs its symbol and word. Carbon similarly requires at least three of symbol, shape, colour and type ([Carbon](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx)).

### Type

| Job | Face | Why |
|---|---|---|
| Wordmark, headings, rank names | **Special Gothic**, variable width | [Early 20th-century Gothic model](https://github.com/google/fonts/tree/main/ofl/specialgothic); industrial, not sci-fi |
| Everything read | **Atkinson Hyperlegible Next** | [Built for low-vision legibility](https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext); I, l and 1 differ |
| Telemetry, money, contract codes | **B612 Mono** | [Designed and tested for cockpit screens](https://github.com/polarsys/b612); digits keep equal width |

All three are open licensed and available from npm. One Latin file each for the first two, plus two weights of B612 Mono, totals **about 138 KB** [measured]. The notes ranked Saira first for display; Special Gothic wins here because it sounds less like a spaceship. Never set codes in it, because its I and l are nearly identical. Atkinson lacks arrows, µ, σ and θ [measured], so equations and symbols belong in B612 Mono with its extra glyph files loaded. Use sentence case, tabular figures on every changing number, and no thin weights.

### Layout: one system, three arrangements

Developers who moved PC games to phones report redesigning the interface instead of shrinking it, with less text and larger press zones ([PocketGamer.biz](https://pocketgamer.biz/bringing-a-pc-game-to-the-mobile-market))†. Choose the arrangement from available space, not device name, as [Apple advises](https://developer.apple.com/design/human-interface-guidelines/layout). Android's size classes supply useful edges: **under 600 wide** is a portrait phone, **under 480 high** is a landscape phone, and **840 or wider** is expanded ([Android](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)). Test height first, or a landscape phone receives the tablet layout. The current CSS has no height or orientation query [repo].

| Screen | Desktop | Portrait phone | Landscape phone |
|---|---|---|---|
| **Hub** | Left rail; active contract as a large sheet; badge and flight log at right | Active contract and one primary action first; badge strip above; bottom bar with four destinations | Left rail; contract left, badge and log scrolling right |
| **Build** | Parts left, rocket centre, live figures right; drag or click | Rocket in the top half; figure strip; parts in a bottom sheet; tap part, then slot | Rocket left, parts panel right, figures along the top |
| **Flight** | Full 3D; altitude band at left; readouts at lower edge; key hints on controls | Full 3D; T+, altitude and speed at top; band down the left edge; controls in the bottom third | Readouts top centre; main action at right thumb, camera at left |
| **Debrief** | Call-versus-actual chart left; terms, pay and rank right | Outcome, chart, terms, pay; Continue fixed at the bottom | Outcome and chart left; details scroll right |

Hub, Contracts, Hangar and Log should be reachable in one step from any ground screen. Contracts look like sheets, parts like tagged components and ranks like badges, so shape identifies the content before the label does. Three rules prevent desktop habits from breaking phones. **Every drag needs a single-pointer alternative** ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)). Hover may only add detail. No screen may demand rotation, because iPhone Safari offers no orientation lock or element fullscreen ([orientation data](https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/orientation.json), [fullscreen data](https://github.com/mdn/browser-compat-data/blob/main/api/Element.json)).

Extend the canvas edge to edge and pad controls with safe-area insets; the page currently lacks `viewport-fit=cover` [repo]. Use near-opaque plates over 3D, not blur. At 95% opacity over pure white, all text and status colours stay at **5.1:1 or better** [measured]. Start phones at a pixel ratio cap of 1.5, share one renderer between build and flight, and draw only on change outside flight. Those are starting budgets to test; no authoritative phone limit was found.

### Motion, sound and haptics

Carbon separates *productive* motion for tasks from *expressive* motion for significant moments ([Carbon](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx)). ASCENT should make that split strict.

| Moment | Motion | Sound | Android vibration | Reduced motion |
|---|---|---|---|---|
| Tap | 90 ms press state | Off by default | None | Colour change |
| Panel or sheet | 150–240 ms slide | None | None | Instant |
| Call locked in | 240 ms; magenta line snaps to the band | Firm pencil-on-board click | 20 ms | Line appears |
| Contract met | 400 ms; result line meets the call | Two rising notes | 30 ms | Final chart |
| Promotion | 900 ms; band steps up one block; skippable | Full four-note motif | Short pattern | Still card, sound kept |
| Failed flight | 240 ms; no red flash or added shake | One low note | One pulse | Same card, static |

Build the four-note motif first and derive the other cues from it. Start audio after a player action, because browsers block audible autoplay ([MDN](https://github.com/mdn/content/blob/main/files/en-us/web/media/guides/autoplay/index.md)). Treat vibration as an Android extra, since iOS Safari does not support it ([MDN data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json)). Sound and vibration never carry information alone. A failed launch deserves a debrief as carefully designed as a success.

### Accessibility targets

| Area | ASCENT target | Reference |
|---|---|---|
| Text size | Reading text 18 px desktop, 17 px phone; nothing below 14 px; scales to 200% | Xbox: 18 px on PC at 1080p, scalable to 200% ([XAG 101](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101))†; iOS default 17 pt ([Apple](https://developer.apple.com/design/human-interface-guidelines/typography)) |
| Contrast | 4.5:1 text; 3:1 controls and meaningful graphics | [W3C text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [W3C graphics](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) |
| Touch targets | 48 px default, 44 px minimum, 64 px or more for launch and abort; gaps of 8 px or more | [Android 48 dp](https://developer.android.com/guide/topics/ui/accessibility/apps), [W3C 44 px enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) |
| Motion | Follow the system setting, plus in-game shake and motion controls | [W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions) |
| Flashing | Never more than three per second; no full-screen white strobes | [WCAG](https://www.w3.org/TR/WCAG22/)† |
| Input | Full play by keyboard, mouse or touch; single-key shortcuts can be changed or turned off | [W3C](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts) |

Two honest gaps remain. The 14 px floor for labels misses Xbox's 18 px PC minimum. The phone sizes also miss Xbox's mobile guidance, which works out at about 24 CSS px on a 400 DPI, 3× screen†. The text-size control is therefore a launch feature, not a later addition.

## Five risks could sink this direction

**Paper can feel like homework.** This is the most serious risk, because ASCENT is a career RPG and must not drift towards worksheets. Give documents physical behaviour: a contract is signed, a patch is earned, a part tag moves from shelf to rocket. Keep named people on every sheet. If early testers describe the hub as "forms", increase character art and reduce visible fields before touching the palette.

**Magenta may split opinion, and it is the piece most worth testing.** It is distinctive because it is unusual in this setting, by our judgement. Test it against one alternative in the actual hub, not on a swatch sheet. **The jump from pale hub to dark flight plates may also feel like two games;** the band, the magenta line and the type must appear in the same positions on both sides of launch.

**The band could become decoration.** Once it appears where it measures nothing, it turns into the ornamental sci-fi trim this direction rejects. **Finally, phone behaviour is unproven.** No measured comparison of separate and scaled layouts was found, and no developer account of a portrait build-and-fly simulation. Performance, glare, thumb reach and heat need sessions of 10–15 minutes on a real iPhone and a mid-range Android phone.

## Conclusion

The useful shift is from asking what space games look like to asking what this game is about. ASCENT is about making a call and standing behind it, and that gives it a visual idea no style label can supply. It also makes the identity cheap to judge: cover the logo on any screen, and the player should still find their magenta mark and know what it says about them.

Prove it on one loop before repainting everything: contract, call, launch and debrief, at 1440 px wide, 390 px portrait and landscape phone height. If a new player can explain the magenta line after one flight without being told, extend the system to the hangar and workshop. If they cannot, the device has failed, and no amount of polish on the rest will rescue it.
