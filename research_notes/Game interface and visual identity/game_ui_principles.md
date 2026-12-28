# Modern game UI/UX principles for a career-simulation RPG with rocket building and 3D launches

**Evidence status (applies to every citation below).** Direct page fetches were blocked by this environment's network (learn.microsoft.com, w3.org and gameaccessibilityguidelines.com all refused). **Every cited fact here was seen only in web-search excerpts/summaries, not on the full page.** Numbers from W3C, Microsoft and GAG came from domain-restricted searches of the official sites, so confidence is high; opinion and press items are medium; forum items are player opinion, not measured evidence. Work marked **[older]** predates 2020 or is undated foundational work. "Inferences" are this researcher's design advice, not sourced facts.

## 1. What are the established frameworks, and what do practitioners say works and fails?

### Takeaway
Use the four-type model (diegetic, non-diegetic, spatial, meta) as a choice made per piece of information, not a style to adopt wholesale. The strongest evidence supports moderate, action-linked feedback, short contextual help the player pulls up, and clear separation of actions from information.

### Cited Findings

**Diegetic / non-diegetic / spatial / meta**
- Two questions (is it in the fiction? is it in the 3D space?) produce four classes: non-diegetic, diegetic, spatial, meta. The approach traces to the Chalmers thesis "Beyond the HUD" **[older]** — [Game Developer](https://gamedeveloper.com/design/user-interface-design-in-video-games)
- Classic corner HUD elements are non-diegetic; meta elements communicate through the screen itself rather than through a world object — [Unity](https://unity.com/blog/video-game-ui-ux-basics)
- Well-executed diegetic elements enhance narrative, but classification is fuzzy, and legibility, consistency and seamlessness are the recurring constraints **[older]** — [Game Developer](https://gamedeveloper.com/design/user-interface-design-in-video-games)
- Controlled FPS study (Peacocke et al., 2018) **[older]**: the best display depends on the information. Ammo was best diegetic/spatial; health was significantly better on a HUD; navigation was best as a spatial path line, with HUD mini-maps competitive — [York University](https://www.yorku.ca/mack/ec2018.pdf)
- Dead Space **[older]** is the canonical diegetic case: video calls and inventory are holograms from the suit, upgrades happen at machines, and the RIG keeps focus mid-screen — [Giant Bomb deep dive](https://www.giantbomb.com/profile/gamer_152/blog/markers-i-a-deep-dive-into-dead-spaces-ui/249377/), [PC Gamer](https://pcgamer.com/ea-was-a-bit-freaked-out-the-making-of-dead-space). Its lead UI designer gave a GDC 2013 talk on the iterations — [Game Developer](https://gamedeveloper.com/design/video-designing-i-dead-space-i-s-immersive-user-interface)
- A diegetic screen can still break the fourth wall when it looks like a conventional menu — source among [this search set, likely TheGamer](https://www.thegamer.com/dead-space-horror-ui/) (exact attribution not verified)

**Theme carried by menus**
- Menus are usually built for practicality and rarely reflect theme. Killer7's **[older game]** health indicator is an eye that closes as health drops, tied to the game's imagery; the author also proposes menus as in-world terminals — [Game Developer, Kolakowski](https://www.gamedeveloper.com/design/thematic-storytelling-through-menu-design)

**Information hierarchy and progressive disclosure**
- Progressive disclosure: show only a few of the most important options first. NN/g says this improves learnability, efficiency and error rate, and that mere presence on the first display signals importance **[older, foundational]** — [NN/g](https://nngroup.com/articles/progressive-disclosure/)
- Victoria 3's three UX pillars: right information at the right time; clear feedback about cause and effect; clear separation of actions from information — [Paradox Dev Diary #29](https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/page-2)
- Buttons should be identifiable as either *navigation* (opens another screen) or *action* (changes the world) — [Paradox Dev Diary #30](https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-30-user-interface-overview.1507166/page-2)

**Game feel and feedback**
- Four otherwise identical versions of an action RPG, n = 3,018: *none* and *extreme* juiciness both significantly reduced play time, player experience, intrinsic motivation and performance versus *medium* and *high* (Kao, 2020) — [Improbable Research summary](https://improbable.com/tag/rpg/)
- Later work: amplified feedback becomes "too much of a good thing" where it hides cause and effect or flattens gradations of success — [KIT repository paper](https://publikationen.bibliothek.kit.edu/1000171104/152952099) (attribution inferred from the search summary)
- Haptic feedback, at both "low juicy" and "high juicy" levels, improved player-experience measures in a 38-participant Breakout study — [University of Waterloo](https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve)

**Onboarding**
- Up-front walkthroughs are overused and frequently skipped; contextual "pull" help is preferred, with walkthroughs reserved for genuinely novel interactions (app evidence, not games) — [NN/g](https://www.nngroup.com/articles/onboarding-tutorials/)
- Crusader Kings III's original tutorial had 67 sequential explanatory text boxes, described as intimidating in length and density — [Game Developer deep dive](https://gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux)
- KSP2 at early access was judged suitable "only for seasoned astronauts" — [PC Gamer headline](https://pcgamer.com/kerbal-space-program-2s-early-access-launch-is-only-for-seasoned-astronauts)
- Celia Hodent adapts Nielsen's heuristics into "Seven Usability Pillars for Game UX", and argues games also need engagement because people play for pleasure, not task completion — [IxDF](https://ixdf.org/literature/article/design-for-joy-why-games-break-traditional-ux-rules), [GDC podcast](https://www.gamedeveloper.com/design/games-psychology-and-ux-with-celia-hodent---gdc-podcast-ep-8)

### Inferences (what this means per screen)
- **Launch HUD:** keep critical, continuously read values (altitude, velocity, fuel, stage state) as a stable screen-space HUD. Put trajectory, apoapsis and target on spatial markers. Use meta effects (shake, vignette, glow) only as a second channel, never the sole warning.
- **Hub / career screens:** diegetic framing pays off most here because no reading happens under time pressure. The desk, badge, mission board and memos can be fiction; the text inside them must obey normal legibility rules.
- **Build screen:** always show the few numbers that decide whether the rocket flies; put full part data one interaction deeper. Show the predicted effect of a part *before* it is placed (cause and effect).
- **Results:** scale celebration to achievement. If every launch gets fireworks, a first orbit has nothing left (the "flattened gradations" finding).
- **Dialogue:** visually separate a reply that only asks from a reply that commits (accepts a contract, spends money).
- **Onboarding:** teach through a first contract with a nearly finished rocket, plus glossary links on terms. No opening slideshow. This suits a career game: help comes from colleagues and tools, not lessons.

### Gaps
- No full GDC talk or transcript was accessible. Hodent's individual pillars could not be confirmed.
- No controlled study was found on diegetic versus HUD display for simulation or launch vehicles; the Peacocke result is from shooters.

## 2. How do well-regarded management, sim and RPG games structure hubs, progression, rewards, contracts and data?

### Takeaway
The repeated success pattern is layered detail on demand, content grouped by the player's current context, and a hub with some identity but fast access. The repeated failure is burying routine information behind cards, pop-ups and extra clicks.

### Cited Findings

**Dense information**
- CK3 highlights important terms; hovering explains them, and tooltips can contain further tooltips so each stays short. Two lock modes (timer lock by default, action lock for experienced players) — [CK3 Dev Diary #16](https://admin-forum.paradoxplaza.com/forum/developer-diary/ck3-dev-diary-16-tutorials-and-tooltips-and-encyclopedias-oh-my.1345581), [PC Gamer](https://pcgamer.com/the-crusader-kings-3-team-is-working-hard-to-make-the-game-easier-to-learn)
- Victoria 3 puts only context-essential facts in the first tooltip and leaves the rest to nested ones — [Dev Diary #29](https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/page-2)
- Two Point Museum's UI sorts set dressing by room so players need not trawl unrelated menus — [TechRadar review](https://www.techradar.com/gaming/two-point-museum-review)
- **Cautionary case, Football Manager 26 (2025):** sidebars were replaced by tiles and cards; critics reported core screens split into pop-ups and about twice as many clicks for everyday tasks — [Digitec/Galaxus](https://www.digitec.ch/en/page/football-manager-26-is-floundering-in-an-interface-labyrinth-40507), [Top Gear review, "tangled mess" of menus](https://www.topgear.com/car-news/gaming/football-manager-26-review-fantastic-match-engine-tangled-mess-menus). Steam reviews fell to "Mostly Negative" at launch (several causes, not UI alone) — [PC Gamer](https://www.pcgamer.com/games/sim/football-manager-26-launches-straight-into-a-relegation-battle-as-steam-reviews-plummet-to-mostly-negative-been-playing-since-1993-and-this-is-the-worst-one)
- The studio's stated aim had been *fewer* clicks and more approachability — [Football Manager](https://www.footballmanager.com/features/total-football-total-control-fm26s-reimagined-user-interface). Later patches overhauled navigation and added drop-downs (26.1.2, Jan 2026) — [Operation Sports](https://www.operationsports.com/fm-26-26-1-2-patch-brings-navigation-enhancements-and-stability-fixes) — and restored sorting and improved filter memory (26.3) — [Operation Sports](https://www.operationsports.com/fm26-update-26-3-focuses-on-youth-development-ui-fixes-and-database-changes). A beta update let players toggle or slow screen transitions — [search set incl. Khel Now](https://khelnow.com/gaming/football-manager-26-update-steam-202511) (exact page not verified)
- A specific player request was a clear, consistent back and home route — [FRVR](https://frvr.com/blog/news/9-things-football-manager-26-needs-to-fix-immediately-to-get-back-on-side)

**Hubs**
- For: Towerborne's director chose a place over a mission-select menu, saying a well-handled hub is more than the sum of its parts — [Xbox Wire](https://news.xbox.com/en-us/2024/06/28/towerborne-belfry). Zenless Zone Zero's Sixth Street doubles as start menu and lived-in home — [Game Developer](https://gamedeveloper.com/design/level-design-postmortem-sixth-street-zenless-zone-zero-)
- Against: Kotaku criticised hubs that could have been menus — [Kotaku](https://kotaku.com/enough-with-the-social-hub-in-video-games-1846456448). One developer dropped a hub after the prototype made them miss the map menu — [C.T. Matthews](https://buttondown.com/ctmatthews/archive/what-happened-to-my-new-games-hub-area). A world designer says a hub has failed if players quickly fall back to the menu instead of the space — [World Designer Notebook](https://worlddesignernotebook.substack.com/p/just-passing-through)

**Contracts and career progression (closest genre evidence)**
- KSP1 career mode **[older; forum opinion]**: complaints about weak contract implementation, rejecting many contracts to get a wanted one, and *hoping the right contract generates* instead of directing one's own program — [KSP forum](https://forum.kerbalspaceprogram.com/topic/109278-some-thoughts-on-the-state-of-career-mode), [KSP forum](https://forum.kerbalspaceprogram.com/topic/128847-what-is-the-deal-with-these-contracts/page/2)
- Defenders liked contracts because outside constraints pushed them to plans they would not have tried (same forum set) — [KSP forum](https://forum.kerbalspaceprogram.com/topic/128847-what-is-the-deal-with-these-contracts/page/2)
- KSP's First Contract update made reputation grow with success and fulfilled contracts **[older]** — [PC Gamer](https://pcgamer.com/kerbal-space-program-first-contract-hands-on-career-mode-gets-missions)
- Juno: New Origins (PC and mobile rocket builder): career contracts pay money and research points; aggregated reviews list a steep learning curve, UI issues and a disappointing career mode — [Impulse Gamer](https://www.impulsegamer.com/juno-new-origins-pc-review/), [Vaporlens review summary](https://vaporlens.app/app/870200/juno_new_origins) (aggregator, weak)

**Rocket build screens**
- KSP2 feedback: cramped workspace, camera thrown off by accidental middle-click, parts manager seen as worse than KSP1's, less information in the assembly building — [forum: UI/UX suggestions](https://forum.kerbalspaceprogram.com/topic/218338-a-few-suggestions-regarding-uiux-in-the-vab-and-in-flight), [UI/UX megathread](https://forum.kerbalspaceprogram.com/topic/221025-ui-ux-feedback-megathread), [Steam](https://steamcommunity.com/app/954850/discussions/0/3772365358797995618)
- Positive: PC Gamer found the assembly building turned loose concepts into functional rockets — [PC Gamer](https://pcgamer.com/kerbal-space-program-2s-early-access-launch-is-only-for-seasoned-astronauts) — and reported that Blueprint mode makes rocket building more accessible — [PC Gamer](https://www.pcgamer.com/uk/kerbal-space-program-2s-new-blueprint-mode-makes-rocket-building-more-accessible-even-if-youre-just-as-likely-to-crash/)

**Results and rewards**
- A results screen has two jobs, celebrate and show how the player performed; a flat stat list is the main failure — [Bugnet](https://bugnet.io/blog/how-to-design-a-results-or-victory-screen) (vendor blog)
- REMATCH's end-of-match flow was revised to a condensed, faster reward sequence that leaves more time to consider earnings — [designer portfolio](https://xarden.artstation.com/projects/4NmOL4)
- Player complaints on one mobile game: a long parade of currencies, and bonuses added outside the main results — [Gems of War forum](https://community.gemsofwar.com/t/pvp-rewards-screen-not-an-improvement/86643)

**Dialogue**
- Disco Elysium **[2019]** rejected the usual lower-third box for a vertical column at the right, modelled on Twitter: short, snappy entries — [GamerMatters](https://gamermatters.com/disco-elysiums-text-box-design-is-inspired-by-how-we-use-computers-and-twitter/). Choices return punchy, short responses, so text rarely overwhelms — [Kotaku](https://kotaku.com/disco-elysiums-dialogue-system-is-as-addictive-as-any-s-1841046831)
- The character's skills speak inside the dialogue, making stats part of the conversation — [post45](https://post45.org/?p=23211) (attribution likely, not verified)

### Inferences
- **Hub:** one persistent illustrated or 3D place (office, hangar) with 4–6 labelled destinations, *plus* a permanent nav bar reaching the same destinations in one step. The place gives mood; the bar gives speed. On phones the bar comes first.
- **Contracts:** present as a curated board, few at a time, with client, objective, constraints, pay, reputation and deadline in the same position each time. Add a player-chosen goal or "pinned ambition" so contracts serve a direction. No random-roll-and-reject loop.
- **Navigation:** stable location for Back and Home; remember filters and scroll; no pop-up on top of pop-up; routine tasks within two steps.
- **Tooltips on touch:** hover does not exist, so nested tooltips become tap-to-open definitions in a bottom sheet with its own back step.
- **Build screen:** keep the rocket the largest thing on screen; parts tray docked to an edge and collapsible; status strip always visible; default to an orthographic blueprint view with a one-tap 3D view; lock or gate accidental camera moves; offer undo and "reset view".
- **Results order:** outcome (one line) → key moment → contract terms met/missed → money, reputation, rank change shown together → next action. Skippable; everything remains on one final summary. A failed launch gets the same quality of screen, showing cause and what survived.
- **Dialogue:** desktop as a side column with scrollable history; phone as a bottom sheet with at most 3–4 choices. Show stat- or rank-gated options with the reason.

### Gaps
- No developer source found on XCOM's base, Hades' house, or Two Point UI. No dedicated mobile review of Juno's touch controls. KSP2 "For Science" mission UI not covered in results.
- Reward-screen evidence is thin: blogs, portfolios and one forum. No controlled study found.

## 3. What do accessibility guidelines require numerically?

### Takeaway
Safe baseline for a desktop web and mobile game: text at least 18 px (desktop, 1080p) and scalable to 200%; contrast 4.5:1 for text and 3:1 for large text and meaningful graphics; touch targets 44 × 44 CSS px (24 × 24 is the AA floor); never colour alone; shake and motion can be turned off; no more than three flashes per second.

### Cited Findings

| Topic | Number | Source |
|---|---|---|
| Text, PC/VR | ≥ 18 px at 1080p; 36 px at 4K (raised from 29) | [XAG 101](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101), [version history](https://learn.microsoft.com/en-us/xbox/accessibility/xag-version-history) |
| Text, console | ≥ 26 px at 1080p; 52 px at 4K (raised from 44) | same |
| Text, mobile/streaming | ≥ 18 px at 100 DPI, 36 px at 200 DPI, 72 px at 400 DPI (linear) | [XAG 101](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101) |
| Text scaling | up to 200% of those minimums without loss of content or function; icon text meets the same minimums | [XAG 101](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101) |
| Text, general games | 28 px at 1080p as a floor (derived from Amazon TV 10-foot guidance); adjustable preferred | [GAG](https://gameaccessibilityguidelines.com/use-an-easily-readable-default-font-size/) |
| Subtitles | ≥ 46 px at 1080p with solid or semi-opaque backing | [GAG](https://gameaccessibilityguidelines.com/if-any-subtitles-captions-are-used-present-them-in-a-clear-easy-to-read-way/) |
| Text contrast | 4.5:1; large text 3:1 (large = 18 pt, or 14 pt bold) — WCAG AA | [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Text contrast, games | 4.5:1 for gameplay-relevant text, or an option to reach it; 3:1 large text/visuals; 3:1 inactive elements (was 2.5:1) | [XAG 102 via version history](https://learn.microsoft.com/en-us/xbox/accessibility/xag-version-history) |
| High-contrast mode | ≥ 7:1 for all UI text | [XAG guidelines](https://learn.microsoft.com/en-us/xbox/accessibility/guidelines) |
| Non-text contrast | 3:1 for component boundaries, focus indicators, necessary graphics; no rounding (2.999 fails) — AA | [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| Target size, minimum | 24 × 24 CSS px, or a 24 px circle of clear spacing — AA | [W3C 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Target size, enhanced | 44 × 44 CSS px — AAA; larger recommended | [W3C 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| Colour | never the only carrier of meaning — WCAG Level A | [WCAG 2.2, 1.4.1](https://www.w3.org/TR/WCAG22/) |
| Flashing | ≤ 3 flashes in any one second — Level A | [WCAG 2.2, 2.3.1](https://www.w3.org/TR/WCAG22/) |
| Flashing, games | flash = 10% luminance change; failure roughly > 3 per second over ~20%+ of the screen; test every game | [XAG 118](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/118) |
| Interaction motion | can be disabled unless essential — AAA; colour, blur and opacity changes do not count as motion | [WCAG 2.2, 2.3.3](https://www.w3.org/TR/WCAG22/) |

- Colour-coded critical information needs at least one more signifier (shape, pattern, icon, label) or adjustable colours — [Microsoft publishing guide](https://learn.microsoft.com/en-us/gaming/game-publishing/concepts/metadata-accessibility). GAG says the same and advises a colour-deficiency simulator — [GAG](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/)
- Camera shake and bobbing should be absent or switchable — [XAG version history (117)](https://learn.microsoft.com/en-us/xbox/accessibility/xag-version-history)
- Controls should be large and well spaced, especially on small or touch screens (no number) — [GAG Basic](https://gameaccessibilityguidelines.com/basic/)
- All UI should work with each supported input type; navigation order should update when layout changes — [XAG 112](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112), [version history](https://learn.microsoft.com/en-us/xbox/accessibility/xag-version-history)
- Game-specific jargon and abbreviations should be defined on screen; critical text should not need more than lower-secondary reading level (from a translated copy) — [XAG version history, Swedish](https://learn.microsoft.com/sv-se/xbox/accessibility/xag-version-history)

**Conflict to note:** default text minimums differ: Xbox gives 18 px for PC at 1080p; GAG gives 28 px for general use, derived from TV viewing distance. For a desk and phone game the 18 px figure is the closer match.

### Inferences
- **Mobile text conversion (arithmetic, not in the guideline):** XAG's mobile figure is in physical pixels. 72 px at 400 DPI on a 3× display is 24 CSS px, much bigger than the 16 px web default. Suggested compromise: 16 CSS px absolute floor for body, 18 or more for dialogue and briefings, a text-size setting to 200%. State honestly that 16 px does not meet XAG 101's default on phones.
- **Launch HUD over 3D:** contrast changes as the sky goes from bright to black, so text needs its own semi-opaque plate. Check against the brightest frame (daylight, exhaust).
- **Status colours:** pair each with a word or glyph: NOMINAL ✓, CAUTION ▲, ABORT ✕.
- **Launch effects:** shake slider including off, plus honouring the operating system's reduced-motion setting; explosions and staging flashes under three per second; no full-screen white strobes.
- **Touch:** 44 px minimum, larger for stage, throttle and abort; separate abort spatially and require hold or confirm.
- **Small caps labels, micro-telemetry and thin mono type**, common in space styling, are the likeliest violations.

### Gaps
- Full XAG 103, 114, 116 texts not seen; no XAG touch-target number found. WCAG 2.5.7 (dragging alternatives), 1.4.10 and 1.4.12 were not confirmed in excerpts, though 2.5.7 likely matters for drag-and-drop building: verify it.
- High-contrast 7:1 was reported in the search summary without a specific page; XAG 102 is the likely origin.

## 4. What are common criticisms of recent game UI, and how do games avoid them?

### Takeaway
Two opposite failures dominate: menus that look like a streaming app (generic tiles, wasted space, extra clicks) and menus so styled they cannot be read. Games praised for identity keep one strong idea and discipline everything else around reading order.

### Cited Findings

**Too generic / web-like**
- Call of Duty: Modern Warfare 2 (2022) was attacked for "Hulu-like" menus: horizontal tiles for everything from gun barrels to camo, with modes lumped together; players preferred the simpler 2019 interface — [Kotaku](https://kotaku.com.au/2022/10/call-of-duty-modern-warfare-2-players-abhor-the-new-hulu-like-menus). PC Gamer called it almost iPad-like — [PC Gamer](https://www.pcgamer.com/players-are-so-sick-of-modern-warfare-2s-ui-that-theyre-dreaming-up-alternatives)
- The Escapist said Battlefield 2042's and Modern Warfare II's UIs looked like the work of the same designer — [Escapist](https://escapistmagazine.com/video-game-ui-has-gotten-so-bad-the-week-in-review)
- Football Manager 26's tile-and-card redesign is the management-genre equivalent (Section 2) — [Digitec/Galaxus](https://www.digitec.ch/en/page/football-manager-26-is-floundering-in-an-interface-labyrinth-40507)

**Too styled / unreadable**
- Marathon (2026): called the "first ever fontslop game" — [GamesRadar](https://www.gamesradar.com/games/fps/the-first-ever-fontslop-game-marathon-players-are-already-sick-of-looking-at-the-upcoming-bungie-shooters-eye-sore-ui); players could not tell where they were or what they were looking at — [PC Gamer](https://www.pcgamer.com/games/fps/an-absolute-eyesore-marathons-biggest-issue-seems-to-be-its-poor-ui-design-thats-confusing-players-i-have-no-idea-where-im-at-what-im-looking-at)
- Bungie acknowledged UI feedback and sought more on mid-fight readability — [GamesRadar](https://www.gamesradar.com/games/fps/bungie-wants-more-feedback-on-marathons-controversial-ui-to-make-sure-players-can-read-whats-happening-mid-fight-which-seems-like-the-bare-minimum-for-an-fps) — while its UI designer said the "sauce" would stay — [PC Gamer](https://www.pcgamer.com/games/fps/marathon-ui-designer-declares-himself-the-fontslop-merchant-and-promises-bungie-will-never-remove-the-sauce-from-the-ui)
- KSP2, the closest thematic comparison: players found small pixel-font titles hard to read, tonally wrong for an interstellar game, and worse at non-native resolutions; one proposed smooth type for small sizes and pixel type only for large — [forum thread on the new UI](https://forum.kerbalspaceprogram.com/topic/210240-the-new-ui-for-ksp2-improvements-and-regressions-from-previous-concepts), [megathread](https://forum.kerbalspaceprogram.com/topic/221025-ui-ux-feedback-megathread). White text also washed out over bright terrain, and dense navball markings obscured pitch angles (opinion on the navball was mixed) — [navball text accessibility thread](https://forum.kerbalspaceprogram.com/topic/212674-nav-ball-text-accessibility-general-ui-views)

**How strong identities stay usable**
- Persona 5 **[2016–17]**: red as the one accent, with no sub-colours except on HP/MP; central lines, angle and contrast steer the eye (CEDEC 2017) — [Siliconera](https://www.siliconera.com/atlus-reveals-design-secrets-behind-persona-5s-distinctive-ui/)
- Its director says the menus were "impossible to read at first" — [GamesRadar](https://www.gamesradar.com/games/jrpg/persona-director-and-jrpg-veteran-says-the-amazing-menus-in-metaphor-refantazio-were-really-annoying-to-make-just-as-persona-5s-were-impossible-to-read-at-first) — and that separate designs and programs per menu are costly and "really annoying" to make — [PC Gamer](https://www.pcgamer.com/games/rpg/persona-series-director-says-atluss-flashy-menus-are-actually-really-annoying-to-design)
- Persona 5 Tactica used a calmer layout and more readable font, improving accessibility — [Inverse](https://inverse.com/gaming/persona-5-tactica-user-interface)

### Inferences
- **Anti-generic test:** remove the logo. If the screen could be a streaming app or SaaS dashboard, it fails. Warning signs: equal-size rounded cards in a grid, horizontal carousels, everything the same visual weight, blue-purple gradients on dark navy.
- **Anti-clutter test:** at each flight phase, name the one decision the player faces; whatever does not serve it fades or collapses. Tie HUD contents to phase (pre-launch, ascent, staging, coast, landing).
- **One signature, many quiet parts:** pick a single accent and a single structural motif drawn from the fiction (e.g. flight-plan lines, mission patches, checklists, stamped paperwork). Spend expressive layouts on low-frequency, high-emotion screens (title, promotion, first orbit) and keep high-frequency ones (build, contracts, HUD) plain.
- **Display type large only.** Characterful face for headings; a legible text face for body; tabular figures for telemetry.
- **Objects over cards:** a contract looks like a contract, a part like a tagged component, a promotion like a badge. This differentiates content types by shape and answers the "everything is a tile" complaint.
- **Share the system, not the layout, across devices:** FM26 and MW2 show the cost of one tile layout serving every input. Desktop can be dense with side panels; phone gets one task per screen with bottom controls.

### Gaps
- Criticism evidence is press and player reaction, not measured usability. Whether Bungie's readability changes shipped was not found, nor any official KSP2 response on its font.
- No evidence found on Hades/Supergiant UI process, or on Interface In Game / Game UI Database pages (not returned in searches).
