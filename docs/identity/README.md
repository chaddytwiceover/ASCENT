# ASCENT visual identity: The Working Chart

**Status:** approved and used throughout the game since 27 December 2026. The screens in `screens/` are the original mockups. Sound, vibration and camera shake were added on 28 December 2026.

ASCENT is a career RPG about building and launching rockets for a fictional civilian flight agency. It looks like the agency's working paper in daylight, and one magenta mark always means _you_.

## Three rules that settle arguments

- **Your call.** The player's decisions are the most visible thing on screen. Before each launch they call an altitude; `call` marks it until the debrief shows how close they were.
- **Working paper.** Every line, tick and tint carries a value, a state or a boundary. If removing it loses nothing, remove it.
- **Readable first.** Legibility beats atmosphere.

## Colour

- Hub, hangar and debrief use the Day theme: `canvas` behind, `surface` for sheets, `ink` for text.
- Flight always puts Night plates over the 3D scene. Set `data-theme="dark"` on the plate layer. Players may choose Night everywhere.
- `call` belongs to the player: their call, their rank, their main action. Never use it for warnings, links or ornament. One `call` button a screen.
- `nominal`, `caution` and `failure` always come with a symbol and a word: ✓ Met, ▲ Low margin, ✕ Missed.
- `tint-1` to `tint-5` show quantity, such as altitude steps.

## Type

- Special Gothic for headings, contract titles and ranks. Never for codes: its I and l look alike.
- Atkinson Hyperlegible Next for everything people read: `body` on desktop, `body-phone` on phones.
- B612 Mono for live telemetry and the player's called altitude, so digits never shift. Panel figures such as mass and points use Atkinson with tabular figures. B612 Mono needs its extra glyph file for Δ, → and Greek letters.
- Sentence case. Nothing below 14px. Everything must survive 200% text size.

## The tracking band

Five blocks split black and white, one of them magenta. It is the logo, the rank badge, the altitude scale and the paint on the rocket. It always measures something. The game has five ranks, so the lit block is the player's rank.

## Layout

Same parts, three arrangements. Test height first.

| Space            | Arrangement                                                               |
| ---------------- | ------------------------------------------------------------------------- |
| Under 480px high | Landscape phone: controls at the thumbs                                   |
| Under 600px wide | Portrait phone: tabs below, parts in a tray, controls in the bottom third |
| 840px and wider  | Desktop: left rail, two or three columns                                  |

Between 600 and 840px, use the portrait arrangement with wider gutters. Every drag also works by tapping. Hover only adds detail. No screen asks the player to rotate.

## Motion, sound and touch

| Moment         | Motion                                  | Sound            | Vibration (Android only) |
| -------------- | --------------------------------------- | ---------------- | ------------------------ |
| Tap            | 90ms press                              | None             | None                     |
| Panel or tray  | 150 to 240ms slide                      | None             | None                     |
| Call locked in | 240ms, line snaps to the band           | Pencil on board  | 20ms                     |
| Contract met   | 400ms, result line meets the call       | Two rising notes | 30ms                     |
| Promotion      | 900ms, band steps up a block, skippable | Four-note motif  | Short pattern            |
| Failed flight  | 240ms, no flash, no shake               | One low note     | One pulse                |

With reduced motion on, show the end state at once. Sound and vibration never carry information alone.

## Voice

Dry, competent and kind. Clients talk like people: "Pad survived. Now I want one in the air." Buttons say what happens: Sign and accept, Go to the pad. Jokes stay with the characters, never in warnings.

## Icons

Plain 24px outlines, 2px stroke, always with a word beside or below. The game already uses Lucide; the few drawn in these screens stand in for it.

## Focus and touch

Focus is a solid 3px `ink` ring, offset 3px. Controls are at least 48px tall, 64px for launch and abort on phones, with `space-2` or more between them.
