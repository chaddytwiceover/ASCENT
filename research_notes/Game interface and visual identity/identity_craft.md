# Visual identity craft: identity system, type, colour, motion, sound

**How to read the evidence tags**
- **[read]**: source file opened directly (GitHub or the npm registry).
- **[excerpt]**: seen only in a search excerpt; the page itself was not opened (host blocked). Check before quoting verbatim.
- **[measured]**: my own check on 2026-12-27. I downloaded the package tarballs from npm and inspected the latin-subset font files with fontTools, plus one rendered specimen in Chromium. Colour figures were calculated in OKLab and WCAG relative luminance, with Machado-type colour-vision simulation matrices. These are my measurements, not published claims.

Project context: the current app uses Barlow Condensed 600 for headings, IBM Plex Mono for data, Arial for body, cyan `#56e1fb` on `#101b2a`, and `#ffbd67` for warnings (from the built CSS in `dist/`).

## How do studios and design systems define identity so it carries from logo to HUD?

### Takeaway
The strongest examples pick about three pillars and one or two ownable devices (a shape, a stripe, a single hue), then reuse them everywhere. Starfield's four-colour stripe and Beastieball's parallelogram are the clearest models. Persona 5 shows both the payoff and the legibility cost of a loud identity.

### Cited Findings

**Pillars and UI art bible**
- A UI art director's guide recommends starting with three pillars that explain the UI. One is usually accessibility; the other two are often borrowed from the game design document or art bible. It also lists references, standard colours, patterns and shapes that imply item states, common motion patterns, and common sizes and spacing, and advises keeping it short enough to be used. [excerpt] — [How to… write a UI art bible](https://designcaitlin.substack.com/p/how-to-write-a-ui-art-bible)
- A GDC Art Direction Summit session is about establishing a game's art pillars and building its visual identity from them. [excerpt] — [GDC Vault](https://gdcvault.com/play/1028731/Art-Direction-Summit-Building-a)
- DICE LA's "Art Direction for AAA UI" talk aims to take the guesswork out of consistent UI art; how cognition shapes visual direction is central to it. [excerpt] — [GDC Vault](https://gdcvault.com/play/1025052/Art-Direction-for-AAA), [Game Developer](https://gamedeveloper.com/art/video-art-direction-advice-for-crafting-triple-a-game-ui)

**Examples that carry from brand to interface**
- **Starfield (closest genre match).** AKQA's identity is described as built on scientific accuracy, warmth, optimism and boldness, and as extending into the game's own look. [excerpt] — [Love The Work](https://lovethework.com/work-awards/entries/718164)
  - The starmap and a gravitational wave were visual anchors. A stripe of four earthy colours became the emblem linking in-game graphics with marketing. [excerpt] — [LBB](https://lbbonline.com/work/109745?edition=usa)
  - "NASA-punk" was coined early in development to guide the overall look, towards a sci-fi universe "a little more grounded and relatable". [excerpt] — [NME](https://www.nme.com/news/starfield-developers-share-details-on-the-games-nasa-punk-style-3165137)
- **Beastieball (one shape, one meaning).** Its UI theme is "all parallelograms", chosen as the "sportiest" shape. [excerpt] — [Game Developer deep dive](https://gamedeveloper.com/art/deep-dive-developing-a-clear-and-consistent-visual-language-in-the-ui-of-beastieball)
- **Persona 5 (one hue).** Atlus used no sub-colours outside HP/MP elements, to keep its red distinctive. [excerpt] — [Siliconera, CEDEC+KYUSHU 2017 report](https://www.siliconera.com/atlus-reveals-design-secrets-behind-persona-5s-distinctive-ui/)
  - The cost: its director said the angular black, red and white boxes were hard to read until heavily iterated. [excerpt] — [GamesRadar](https://www.gamesradar.com/games/jrpg/persona-director-and-jrpg-veteran-says-the-amazing-menus-in-metaphor-refantazio-were-really-annoying-to-make-just-as-persona-5s-were-impossible-to-read-at-first)
- **Hardspace: Shipbreaker (space job as identity).** Retrofuturist "cassette futurism", with a mostly diegetic UI modelled on early monochrome computers and a helmet HUD based on fighter-jet displays. [excerpt] — [Unity case study](https://unity.com/case-study/shipbreaker), [GDC session](https://www.gdconf.com/news/go-behind-fully-diegetic-ui-hardspace-shipbreaker-gdc-2021)
- **Destiny.** Coverage of the GDC talk singles out the free cursor, and how "sticky" elements feel under it, as the most distinctive interface choice. Interaction feel can be part of identity. [excerpt] — [Kotaku](https://kotaku.com/watch-the-evolution-of-destiny-s-user-interface-1782289001)

**Design systems: assign roles, not values**
- IBM Carbon defines two motion styles: *productive* (efficient, subtle, for tasks) and *expressive* (vibrant, for significant moments), and says to reserve expressive motion for occasional, important moments. [read] — [Carbon motion](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx)
- Material 3 separates *spatial* springs (position, slight overshoot, damping 0.9) from *effects* springs (colour and opacity, damping 1, no overshoot). [read] — [Material motion docs](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)
- Radix gives each of 12 colour steps a job: 1–2 app backgrounds, 3–5 component states, 6–8 borders, 9–10 solids, 11–12 text. [read] — [Radix scale](https://github.com/radix-ui/website/blob/main/data/colors/docs/palette-composition/understanding-the-scale.mdx)

**Icon libraries (licence verified on npm)** [read]
- Lucide 1.96.0, ISC (family already used in the app's CSS) — [registry](https://registry.npmjs.org/lucide/latest)
- Phosphor 2.1.10, MIT — [registry](https://registry.npmjs.org/@phosphor-icons%2freact/latest)
- Tabler 3.62.0, MIT — [registry](https://registry.npmjs.org/@tabler%2ficons-react/latest)

### Inferences
- A workable set for an aerospace **career** game: *Earned* (progress looks like credentials, patches and stamps), *Engineered* (grid, tolerances, real units), *Readable first* (accessibility pillar).
- Pick one shape derived from the logo, such as an ascending chamfer or an arc at one fixed angle. Reuse it as the logo cut, card corner, progress-bar end, rank insignia and screen-transition direction. One CSS token (`--cut-angle` or `--arc`) can drive all of them.
- Use a stripe as rank/employer code. It scales from favicon to list-row edge to full-screen promotion. Do not copy Starfield's four-earth-tone stripe or NASA marks.
- Reserve one "signature" hue for the brand and the primary action. Cyan on navy is a very common sci-fi default (my judgement), so a warm signature would separate the game more than another blue.
- Keep a stock icon set for utility actions and draw only 12–20 custom icons (ranks, departments, vehicle parts) on the same grid and stroke. This is the cheapest route to an ownable set.
- Illustration: technical line drawing plus flat fills can be built as SVG and coloured by the same tokens, so it follows the theme automatically.

### Gaps
- GDC talk recordings and slides could not be opened, so there are no first-hand quotes from them.
- No source gave Starfield's typefaces or colour values.
- No controlled study was found linking identity consistency with game outcomes. This section is practitioner evidence.

## Which open-licensed typefaces suit an aerospace career game?

### Takeaway
Best overall fit: **Saira** (variable width and weight) for display, **Atkinson Hyperlegible Next** for text, and **B612 Mono** or **Atkinson Hyperlegible Mono** for telemetry. For a less "sci-fi" voice, swap Saira for **Special Gothic**. All are SIL OFL and on npm.

### Cited Findings

**Package verification.** Every package in the tables exists on registry.npmjs.org at version 6.0.0 with licence field `OFL-1.1`. [read] Registry pattern: [`@fontsource-variable/saira`](https://registry.npmjs.org/@fontsource-variable%2fsaira/latest). Packages with no variable version returned 404 under `@fontsource-variable`; use `@fontsource/` for those.

Size is one latin upright WOFF2 [measured]. "Tabular" means digits measured equal width.

**Display**

| Family (package) | Character | Axes / weights | Tabular figures | Small-size notes | Size |
|---|---|---|---|---|---|
| **Saira** (`@fontsource-variable/saira`) | Squared technical sans; [Omnibus-Type superfamily](https://github.com/google/fonts/tree/main/ofl/saira) | wght 100–900, wdth 50–125, italic | Yes, needs `tnum` | Good at 13px; 0/O close in shape | 102 KB |
| **Special Gothic** (`@fontsource-variable/special-gothic`) | [Contemporary take on early 20th-century Gothics](https://github.com/google/fonts/tree/main/ofl/specialgothic); industrial, not sci-fi | wght 400–700, wdth 75–125 | Yes, `tnum` | I and l nearly identical | 70 KB |
| **Special Gothic Expanded One / Condensed One** (`@fontsource/…`) | Logo or poster weight | 400 only | Yes, `tnum` | Display only | 23 / 22 KB |
| **Hubot Sans** (`@fontsource-variable/hubot-sans`) | [Geometric, technical, "idiosyncratic"](https://github.com/google/fonts/tree/main/ofl/hubotsans) | wght 200–900, wdth 75–125, italic | Yes, `tnum` | Slashed zero, serifed I: unusually clear. File defaults to its narrow width, so set `font-stretch` | 90 KB |
| **Sofia Sans Condensed** (`@fontsource-variable/sofia-sans-condensed`) | [Technical sans, space-saving, generous x-height](https://github.com/google/fonts/tree/main/ofl/sofiasanscondensed) | wght 1–1000, italic | Yes, `tnum` | Closest replacement for Barlow Condensed | 39 KB |
| **Big Shoulders** (`@fontsource-variable/big-shoulders`) | [Tall American Gothic, rooted in Chicago rail history](https://github.com/google/fonts/tree/main/ofl/bigshoulders) | wght 100–900, opsz 10–72 | **No** | Headlines only | 56 KB |
| **Oxanium** (`@fontsource-variable/oxanium`) | [Square, futuristic; described for spaceship HUDs](https://github.com/google/fonts/tree/main/ofl/oxanium) | wght 200–800 | Yes, by default | Reads as generic sci-fi | 13 KB |
| **Tektur** (`@fontsource-variable/tektur`) | [Octagonal outlines, rectangular counters](https://github.com/google/fonts/tree/main/ofl/tektur) | wght 400–900, wdth 75–100 | Yes, `tnum` | Strong flavour; headings only | 18 KB |
| **Michroma** (`@fontsource/michroma`) | [1960s-future genre of Microgramma/Eurostile](https://github.com/google/fonts/tree/main/ofl/michroma) | 400 only | **No** (some digits differ) | Very wide; wordmark only | 17 KB |

**Text**

| Family | Character | Axes | Tabular | Small-size notes | Size |
|---|---|---|---|---|---|
| **Atkinson Hyperlegible Next** (`@fontsource-variable/…`) | [Developed to increase legibility for low-vision readers; unambiguous forms](https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext) | wght 200–800, italic | Yes, `tnum` | Slashed zero; I, l and 1 distinct | 32 KB |
| **B612** (`@fontsource/b612`) | ["Designed and tested to be used on aircraft cockpit screens"](https://github.com/polarsys/b612), from an Airbus/ENAC/Toulouse research project | 400, 700, italic | Yes, by default | High x-height (0.55 em); I, l, 1 distinct | 20 KB |
| **Instrument Sans** (`@fontsource-variable/…`) | [Precise, slightly playful neo-grotesque](https://github.com/google/fonts/tree/main/ofl/instrumentsans) | wght 400–700, wdth 75–100, italic | Yes, `tnum` | I and l nearly identical; subset lacks ² ³ ± | 55 KB |
| **Overpass** (`@fontsource-variable/…`) | [Interpretation of US Highway Gothic, tuned for small screen sizes](https://github.com/google/fonts/tree/main/ofl/overpass) | wght 100–900, italic | Yes, `tnum` | Signage voice; I/l alike | 37 KB |
| **Red Hat Text** (`@fontsource-variable/…`) | [Geometric, Highway Gothic influence](https://github.com/google/fonts/tree/main/ofl/redhattext) | wght 300–700, italic | Yes, `tnum` | Friendly, corporate | 29 KB |

**Data / numerals**

| Family | Character | Axes | Notes | Size |
|---|---|---|---|---|
| **B612 Mono** (`@fontsource/b612-mono`) | [Same cockpit family](https://github.com/polarsys/b612) | 400, 700, italic | Best story. Wide (0.65 em); comma and full stop sit in loose space; plain zero | 18 KB |
| **Atkinson Hyperlegible Mono** (`@fontsource-variable/…`) | [Low-vision legibility](https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblemono) | wght 200–800, italic | Slashed zero; pairs with the text face | 17 KB |
| **Martian Mono** (`@fontsource-variable/…`) | ["Brutal and eye-catching"](https://github.com/google/fonts/tree/main/ofl/martianmono) | wght 100–800, wdth 75–112.5 | Very wide by default (0.75 em) but its width axis helps on phones; high x-height (0.60) | 37 KB |
| **Spline Sans Mono** (`@fontsource-variable/…`) | [Purpose-built for UI](https://github.com/google/fonts/tree/main/ofl/splinesansmono) | wght 300–700, italic | Calm; ordinary width (0.60 em) | 35 KB |
| **Sometype Mono** (`@fontsource-variable/…`) | [For coding and tabular layout](https://github.com/google/fonts/tree/main/ofl/sometypemono) | wght 400–700, italic | Narrowest here (0.58 em); lower x-height | 15 KB |

**Traps found by measuring the files** [measured]
- **No tabular figures at all** in the shipped latin files: static `saira-condensed` and `saira-semi-condensed`, `big-shoulders`, `chakra-petch`, `rajdhani`, `orbitron`. Use variable Saira at a narrow width instead of Saira Condensed.
- **National Park** lists a `tnum` feature, but digits still rendered at different widths. Do not use it for numbers.
- **Barlow Condensed** does support `tnum`, but only if CSS asks for it; default digits are proportional.
- **Engineering symbols** such as Δ → ← ₂ σ θ π ≈ ≤ ≥ √ are absent from the latin subset of every shortlisted font. Fontsource carries some in other subset files. B612 and B612 Mono covered every one tested across their subsets; Saira and Special Gothic lack σ and θ; both Atkinson families lack arrows, ₂, µ, σ and θ. A latin-only import will silently fall back to another font for these.

**How common they are**
- The 2025 Web Almanac names Roboto (about 10–10.7% of pages), Poppins (5.8–6.0%), Open Sans (5.0–5.6%) and Montserrat (3.3–3.9%) as the leading text families, with Inter also in its popular group. None of the shortlisted fonts appear among the leaders it names. [read] — [Web Almanac 2025, Fonts](https://github.com/HTTPArchive/almanac.httparchive.org/blob/main/src/content/en/2025/fonts.md)
- Recent Google Fonts arrivals: Hubot Sans (Oct 2024), Atkinson Hyperlegible Next (Jan 2025), Special Gothic (Mar 2025). Saira dates from 2016 and B612 from 2018. [read] — [google/fonts METADATA files](https://github.com/google/fonts/tree/main/ofl)

### Inferences

**Recommended pairings**

| | Display | Text | Data | Voice |
|---|---|---|---|---|
| **A. Flight deck** (recommended) | Saira, wdth 75–125 | Atkinson Hyperlegible Next | B612 Mono | Technical, credible, very legible |
| **B. Contractor** | Special Gothic + Expanded One for the logo | Atkinson Hyperlegible Next | Atkinson Hyperlegible Mono | Mid-century industrial, least "sci-fi" |
| **C. Smallest change** | Sofia Sans Condensed | B612 | B612 Mono | Close to today's look, real cockpit link |

- Overuse, my judgement: Oxanium and Michroma signal "sci-fi" quickly and feel familiar; Saira is moderately used in sport and tech; Special Gothic, Hubot Sans and B612 are the least familiar.
- Imports: for width plus weight use `@fontsource-variable/saira/standard.css` (family name "Saira Variable"); `wght.css` gives weight only at a smaller size. The package's CSS splits glyphs by `unicode-range`, so symbols load only when used. [measured]
- Budget: pairing A is about 170 KB for one upright latin file each at the widths tested (102 + 32 + 2×18). Preload only the text face; use a static Saira instance if 102 KB is too much on phones.
- Put `font-variant-numeric: tabular-nums` on every changing number, credit total and table column. Keep telemetry at 13px or larger on phones.
- Set codes such as contract IDs in the data face, because several display fonts confuse I/l and 0/O.

### Gaps
- npm download counts (api.npmjs.org) and Google Fonts popularity were blocked, so overuse rankings are judgement except for the Almanac figures.
- No independent legibility trial comparing these fonts was found. The Atkinson and B612 claims come from their makers.
- The specimen was viewed on one desktop renderer, not on real phones.
- Reserved Font Name terms in each OFL file were not checked. That matters only if the team modifies and redistributes a font.

## What are good methods for accessible colour and semantic tokens?

### Takeaway
Define colour in OKLCH, expose only semantic names to components, and test every text/background pair against WCAG 2 AA in CI. Status must always combine colour with an icon or shape and a label, because even a careful palette collapses for some viewers.

### Cited Findings

**Contrast targets**
- WCAG AA: 4.5:1 for normal text; 3:1 for large text (about 24px, or 18.5px bold). These are thresholds and must not be rounded up. [read] — [WCAG 1.4.3](https://github.com/w3c/wcag/blob/main/understanding/20/contrast-minimum.html)
- Meaningful graphics and controls need 3:1. Thin lines can render fainter than their CSS value, so exceed the minimum for them. Inactive controls are exempt. [read] — [WCAG 1.4.11](https://github.com/w3c/wcag/blob/main/understanding/21/non-text-contrast.html)
- Radix guarantees its text steps 11 and 12 reach APCA Lc 60 and Lc 90 on a step-2 background of the same scale. [read] — [Radix](https://github.com/radix-ui/website/blob/main/data/colors/docs/palette-composition/understanding-the-scale.mdx)
- The npm APCA package has a restrictive "Limited W3 License", so check terms before shipping it. [read] — [registry](https://registry.npmjs.org/apca-w3/latest)

**Status and data colour**
- Carbon says at least three of four elements (symbol, shape, colour, type) must be present in a status indicator, which it ties to WCAG compliance. [read] — [Carbon status pattern](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/patterns/status-indicator-pattern/index.mdx)
- Carbon's convention: red danger, orange serious warning, yellow regular warning, green normal. It uses a purple–teal diverging scale for data without a temperature meaning. In dark themes the lightest colour denotes the largest value. [read] — [Carbon data palettes](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/data-visualization/color-palettes/index.mdx)
- Okabe-Ito palette: `#E69F00 #56B4E9 #009E73 #F0E442 #0072B2 #D55E00 #CC79A7 #000000`. [excerpt] — [NYU Siegal Lab](https://siegal.bio.nyu.edu/color-palette/)
- A colour-blind-safe LaTeX package warns that information carried only by colour is never truly colour-blind safe. [excerpt] — [CTAN colorblind](https://ctan.math.illinois.edu/macros/latex/contrib/colorblind/documentation.pdf)
- About 8% of men and 0.5% of women have a colour vision deficiency. [excerpt, secondary source without a citation] — [ConceptViz](https://conceptviz.app/blog/okabe-ito-palette-hex-codes-complete-reference)

**Tokens**
- The Design Tokens spec reached its first stable version, 2025.10, on 28 October 2025, with support for OKLCH, Display P3 and all CSS Color 4 spaces. It is a Community Group report. [excerpt] — [W3C Community Group](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)
- The format defines types including color, dimension, fontFamily, fontWeight, duration and cubicBezier, and composites including typography, shadow, border and transition (duration + delay + timingFunction). [read] — [types](https://github.com/design-tokens/community-group/blob/main/technical-reports/format/types.md), [composites](https://github.com/design-tokens/community-group/blob/main/technical-reports/format/composite-types.md)
- Tooling on npm: Style Dictionary 5.8.1 (Apache-2.0), Culori 4.0.2 (MIT), Color.js 0.7.1 (MIT), Radix Colors 3.0.0 (MIT), Leonardo 1.1.0 (Apache-2.0). [read] — [style-dictionary](https://registry.npmjs.org/style-dictionary/latest), [culori](https://registry.npmjs.org/culori/latest), [colorjs.io](https://registry.npmjs.org/colorjs.io/latest), [Radix Colors](https://registry.npmjs.org/@radix-ui%2fcolors/latest), [Leonardo](https://registry.npmjs.org/@adobe%2fleonardo-contrast-colors/latest)

### Inferences

**Example starter palette** [measured]. My proposal, all inside sRGB. Contrast is against the theme's `surface`.

| Role | Dark OKLCH → hex | Contrast | Light OKLCH → hex | Contrast |
|---|---|---|---|---|
| canvas | .17 .025 250 → `#07101a` | – | .965 .008 85 → `#f6f3ed` | – |
| surface | .215 .028 250 → `#0f1a26` | – | .99 .004 85 → `#fdfcf9` | – |
| raised | .26 .03 250 → `#192532` | – | not defined | – |
| text | .95 .01 250 → `#eaeff5` | 15.2 | .24 .03 250 → `#14202d` | 16.1 |
| text-muted | .75 .025 250 → `#a2b0be` | 7.9 | .47 .03 250 → `#4e5c6b` | 6.7 |
| control border | .56 .035 250 → `#657689` | 3.8 | .60 .03 250 → `#738292` | 3.8 |
| accent (signature) | .76 .16 55 → `#fd923e` | 7.8 | .55 .15 45 → `#b64e10` | 5.0 |
| info | .74 .11 235 → `#5eb6e6` | 7.8 | .48 .12 245 → `#02629c` | 6.3 |
| success | .80 .13 168 → `#58d8ae` | 9.9 | .50 .10 165 → `#117555` | 5.5 |
| caution | .88 .16 95 → `#f9d544` | 12.2 | .58 .12 80 → `#9f7100` | **4.2** (icons/large text only) |
| failure | .66 .20 28 → `#f45246` | 5.1 | .46 .18 27 → `#a50e15` | 7.7 |

- **What the simulation shows:** info and success fall to an OKLab distance (×100) of 6.3 on dark and 2.8 on light under simulated tritanopia. On light, success/caution (protanopia) and success/failure (deuteranopia) fall to 8.0. Icon plus label is therefore required, not optional.
- **Risk in this palette:** an orange signature sits near caution and failure. Keep the accent for brand and primary action, never for a warning. The app's present warning colour (`#ffbd67`) would have to change.
- **Current app:** cyan and muted text already pass comfortably (11.2:1 and 7.9:1). The weak spot is the button border `#334355` on `#152131`, about 1.6:1. If the border is what identifies a control, that falls short of 3:1.
- **Okabe-Ito on the dark surface:** all chromatic values reach 3:1 or more, but blue `#0072B2` (3.4) and vermillion `#D55E00` (about 4.5) are for lines and marks, not small text. Drop black on dark.
- **Token layers:** primitive (`navy-900`) → semantic (`surface-raised`, `text-muted`, `status-caution`) → component only where needed. React components use semantic names only.
- **Theming:** ship dark as default and add light as a semantic remap. A warm paper-like light theme could serve contracts and career documents, giving two moods from one system.
- **Minimum tokens for a small team:** about 12 colour roles, 6 type styles, 6 spacing steps, 2 radii/cuts, 5 durations, 3 easings, 6 sound names.

```css
:root{color-scheme:dark;
  --surface:oklch(.215 .028 250); --text:oklch(.95 .01 250); --accent:oklch(.76 .16 55);
  --font-display:"Saira Variable",sans-serif; --font-text:"Atkinson Hyperlegible Next Variable",sans-serif;
  --font-data:"B612 Mono",monospace;
  --dur-tap:90ms; --dur-state:150ms; --dur-panel:240ms; --dur-scene:400ms; --dur-reward:900ms;
  --ease-move:cubic-bezier(.2,0,.38,.9); --ease-enter:cubic-bezier(0,0,.38,.9); --ease-exit:cubic-bezier(.2,0,1,.9)}
[data-theme=light]{color-scheme:light;--surface:oklch(.99 .004 85);--text:oklch(.24 .03 250);--accent:oklch(.55 .15 45)}
```

### Gaps
- The original Okabe-Ito page and a primary prevalence study were not opened.
- Palette tests cover simulated full dichromacy only. No testing with real players or outdoor phone glare.
- Current support for OKLCH across the target browsers was not checked; test on the oldest phone supported.

## What motion guidelines are evidence-based, and what role do sound and haptics play?

### Takeaway
Keep routine UI motion at roughly 70–300 ms and save 400–1000 ms for rare milestones. The best evidence on rewards says moderate feedback beats both none and extreme, and that feedback should track real success. Sound is a useful second channel; haptics are Android-only on the web in practice.

### Cited Findings

**Durations and easing**
- Carbon durations: 70 ms (button, toggle), 110 (fade), 150 (small expansion), 240 (expansion, toast), 400 (large expansion, important notifications), 700 (background dimming). [read] — [Carbon motion](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx)
- Carbon easings. Productive: standard `(0.2,0,0.38,0.9)`, entrance `(0,0,0.38,0.9)`, exit `(0.2,0,1,0.9)`. Expressive: standard `(0.4,0.14,0.3,1)`, entrance `(0,0,0.3,1)`, exit `(0.4,0.14,1,1)`. [read] — [same](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx)
- Material 3 durations run from 50 ms to 1000 ms in 16 steps: short 50–200, medium 250–400, long 450–600, extra long 700–1000. [read] — [Material motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)
- NN/g: about 100 ms for simple feedback, 200–300 ms for modals, 100–400 ms for most cases; 400 ms is already very slow. [excerpt] — [NN/g](https://nngroup.com/articles/animation-duration)

**Reward moments ("juice")**
- Experiment with 3,018 players of an action RPG at four levels of juiciness: *none* and *extreme* both gave significantly lower play time, player experience, intrinsic motivation and performance than *medium* and *high*. [excerpt of abstract] — [Kao 2020, Entertainment Computing](https://www.x-mol.com/paper/1307980428882448384)
- Pre-registered CHI 2024 experiment (1,699 participants, action RPG): curiosity was the strongest predictor of enjoyment and the only predictor of playtime; the authors support tying feedback to legible outcomes. Amplified feedback *reduced* effectance and competence. [excerpt] — [Imperial repository](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d), [KIT full text](https://publikationen.bibliothek.kit.edu/1000171104/152952099)
  - Conflict: a [Substack summary](https://psych.substack.com/p/the-juicy-factor-the-science-of-making) says curiosity played no significant role. Prefer the paper's abstract.

**Reduced motion and safety**
- Motion can cause nausea, migraine and dizziness in people with vestibular disorders. WCAG's options: avoid it, offer an off control, or honour the system reduce-motion setting. [read] — [WCAG 2.3.3](https://github.com/w3c/wcag/blob/main/understanding/21/animation-from-interactions.html)
- Flashing content can trigger seizures, and people are more sensitive to red flashing. The criterion's name sets the limit: three flashes or below threshold. [read] — [WCAG 2.3.1](https://github.com/w3c/wcag/blob/main/understanding/20/three-flashes-or-below-threshold.html)
- Carbon: always provide a way to communicate the same message statically. [read] — [Carbon motion](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx)

**Sound**
- Player-health sounds still mattered for conveying information, and the type of sound affected player experience. [excerpt] — [Robb et al. 2017](https://researchportal.port.ac.uk/en/publications/the-impact-of-health-related-user-interface-sounds-on-player-expe/)
- A 12-person thesis found no significant performance difference between visual, audio and mixed HUD feedback, though most participants preferred setups with audio. Small sample. [excerpt] — [KTH thesis 2024](https://www.diva-portal.org/smash/get/diva2:1881833/FULLTEXT01.pdf)
- Automatically played audio needs a pause/stop or volume control independent of system volume, because it interferes with screen readers. [read] — [WCAG 1.4.2](https://github.com/w3c/wcag/blob/main/understanding/20/audio-control.html)
- Browsers apply autoplay blocking to audible media, so audio should start after a player action. [read] — [MDN autoplay](https://github.com/mdn/content/blob/main/files/en-us/web/media/guides/autoplay/index.md)
- Sound tools on npm, all MIT: Howler 2.2.4 (playback), Tone 15.1.22 (synthesis), ZzFX 1.4.0 (tiny generated effects). [read] — [howler](https://registry.npmjs.org/howler/latest), [tone](https://registry.npmjs.org/tone/latest), [zzfx](https://registry.npmjs.org/zzfx/latest)

**Haptics**
- `navigator.vibrate` works in Chrome for Android and needs a user gesture. Firefox for Android returns `true` but does not vibrate; desktop Firefox removed it in version 129. [read] — [MDN compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json)
- Safari on iOS is listed as unsupported through 26.5, and WebKit opposes the API. [excerpt] — [Can I use](https://caniuse.com/vibration), [W3C implementation report](https://w3c.github.io/vibration/reports/implementation.html)
  - One [GitHub issue](https://github.com/mdn/browser-compat-data/issues/29166) claims it now works on iOS; uncorroborated.
  - A checkbox `switch` workaround on iOS is mentioned in a [W3C list post](https://lists.w3.org/Archives/Public/public-device-apis-log/2026Mar/0000.html) [excerpt]. Do not depend on it.
- `web-haptics` 0.0.6 (MIT) offers a React hook with named patterns such as `trigger("success")`. Very early version number. [read] — [repository](https://github.com/lochie/web-haptics)

### Inferences

**Suggested motion, sound and haptic scale** (my synthesis of the sources above)

| Moment | Motion | Sound | Haptic (Android) | Reduced motion |
|---|---|---|---|---|
| Tap, toggle | 70–110 ms, colour/scale | Optional soft click, off by default | none or ~10 ms | Colour change only |
| Panel, tab | 150–240 ms, short slide + fade | none | none | Fade or instant |
| Contract accepted | 240–400 ms, stamp | Short "stamp" | ~20 ms | Static stamp |
| Objective met | 400 ms, number count + check | Two-note rise | ~30 ms | Final value at once |
| Promotion, launch | 700–1000 ms sequence, skippable | Full logo motif | short pattern | Still card, sound kept |
| Failure | 240 ms, no shake or red flash | Low, brief, not punishing | one pulse | Same, static |

- Copy Carbon's split: productive motion for the workplace UI, expressive only for career milestones. It matches the reward evidence and makes promotion feel rare.
- Scale the reward to the achievement. Daily pay gets a small response; a new rank gets the full one.
- Build a three-to-five-note logo motif and derive the success, promotion and failure cues from it, so the sound identity follows the logo.
- Give sound tokens semantic names (`sfx.confirm`, `sfx.promote`) next to motion tokens, and trigger both from one `feedback("promote")` helper so visuals, audio and haptics stay in step.
- Never put information only in sound or vibration. Provide in-game controls for sound, music, haptics and motion, with motion defaulting to `prefers-reduced-motion`.

### Gaps
- No reliable figure was found for how many mobile players mute audio. Design as if many do, but do not quote a number.
- No controlled study was found that sets exact UI durations for games. The numbers are design-system and practitioner guidance.
- Both juice studies used action RPGs; transfer to a slower career RPG is an assumption.
- No experimental evidence on web haptics in games was found.
- Licences for ready-made sound packs were not verified.
