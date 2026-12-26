---
name: wrapped-card-animation
description: Animate the 16 card modes defined in cardskill.md using layered ambient light, deliberate typography reveals, eased count-ups, sequential rankings, floating imagery and collectible reveals. Use when implementing or refining animated recap cards, particularly GitHub Wrapped.
---

# Wrapped Card Animation System

Read alongside `cardskill.md` (supplied as `cardskill(2).md`). Keep its modes, static layouts, colors, type hierarchy, content, image assets and safe areas intact. Apply this guide to the card surface only. Create original motion and visuals for the host project's brand; do not import reference artwork, branding or media.

## Contents

1. Reference observations
2. Global motion rules and timing tokens
3. Background light, grain, typography, numbers and particles
4. Mode-specific choreography (all 16 modes)
5. React/Motion implementation
6. Accessibility, lifecycle, performance and review

## 1. Reference observations

The supplied 86.52-second portrait recording is the motion reference (60 fps source, 288 × 640 recording). The following observations are based on timestamped visual samples, including denser samples during numeric and profile reveals. Timestamps refer to the recording, not to card-local animation time. Several cards are interrupted by swipes; do not mistake swipe movement for text animation, loading states for deliberate darkness, or music-selection interactions for normal card choreography. The source does not expose its animation code, exact durations, easing curves, fonts, or particle engine. All implementation values in this guide are proposed, reference-informed defaults, not extracted source settings.

| Video time | Visible behavior | Applicable modes |
| --- | --- | --- |
| 0–3s | Soft mirrored luminous arcs near both ends move through the frame; center logo dims; a short bold statement appears in a quiet dark center. | sentencehighlight_2, numberhighlight_1 |
| 7.5–9.1s; 11–13s | Edge lights travel and swell; a headline becomes readable first, then the small supporting line. | sentencehighlight_2 |
| 9.22–10.22s | A giant numeric count increases visibly (1, 25, 86, 211, 325, 398, 445 in sampled frames); eyebrow and unit fade into view while count runs. The card is swiped away before the final total is visible. | numberhighlight_2 |
| 13.30–15.10s | Large digits rise from 0 toward 32, with acceleration then deceleration: 0, 2, 6, 12, 19, 24, 28, 30, 31, 32. The number is visually anchored; explanatory text appears near the end. | numberhighlight_1 |
| 16–17s; 32–35s; 45s; 56–57s | Sentence and inline metric present as a coherent text block; support follows; edge ribbons or restrained violet wash continue moving. | numberhighlight_3, sentencehighlight_4 |
| 18–25s | Title and ranked rows become readable top to bottom; rule lines follow rows. Later color and active-row changes are tied to the reference's media interface, not required for static recap lists. | rankedlist_2 |
| 26–27s | Glossy objects expand/spread into upper and lower groups from smaller, darker positions while headline clarifies. | sentencehighlight_3 |
| 28–31s; 73.3–74s | Diffuse colored glow resolves into a large, clearly defined hero object; it holds while ambient light shifts. | featurevisual_1 (hero behavior; full heading layout adapted) |
| 36–43s | Small cover tiles vary in opacity and size; a selected cover expands into focus, then a ranking appears in sequence with thumbnails. | rankedlist_1, optional featurevisual_3 reveal |
| 46.7–47s | Covers assemble over a luminous elliptical background; list becomes readable from top to bottom. | rankedlist_3 |
| 49–50s | Cover stack rises, followed by staggered cover collage and two-line list entries. | rankedlist_4 |
| 51–53s | Tall dark arch with a very thin colorful inner edge and broader outside glow; centered copy appears and subline follows. | sentencehighlight_1 |
| 57–60s | Foil-like pack rises; top strip separates, angled, then collectible cards are revealed. | featurevisual_2 (optional advanced reveal) |
| 64–67s | Collectible silhouette rotates in perspective, light blooms behind it; small colored decorations drift in, then title, portrait, larger glossy accents and name emerge. | featurevisual_2 |
| 67.4–68s | Inset ranking panel and clustered circular portraits become visible, followed by a compact list. Horizontal panel displacement is also affected by story navigation. | rankedlist_5 |
| 69s; 71–73s | Quiet corner glow with bold sentence; later a large teaser visual rises from below. | sentencehighlight_4 |
| 75–76s | Image-focused content with crisp title and secondary line. | featurevisual_3 (adapted) |
| 77–78s | Slender elongated luminous droplets radiate near the edges, leaving center dark. | optional celebratory light motif |
| 81–86s | Final shareable recap cards remain readable as complete compositions; host carousel moves externally. | all modes: stable capture state |

## 2. Global motion direction

Motion should feel like light projected onto a slightly grainy surface: fluid, soft, organic, confident, never like a generic dashboard animation.

- Choreograph layers, not a single animation applied to the full card. Light establishes mood; headline/metric becomes the focal point; supporting details arrive last.
- Keep the center readable, preserve the exact final composition from the card design skill, and reserve all text/image geometry before starting.
- Use a small amount of movement with deliberate acceleration and smooth deceleration. No elastic text, wobbling digits, bouncing every row, rapid flashing, constant hue cycling, or per-character typewriter effects.
- Entrance motion is finite. Ambient motion is slow and continuous, with seamless endpoints. After entrance, foreground content becomes still unless a mode calls for very subtle floating ornaments.
- Do not animate phone chrome, progress/navigation buttons, media controls, entire page/carousel, or sharing UI. A host may move cards; this file controls only their internal animation.
- Make each mode data-driven. Use the real provided value, correct units and final order. Never invent intermediate data as if it is another real metric; counting is decorative.
- Use existing project theme colors and fonts. Do not copy any reference-specific graphics, typeface, branding or media.

### 2.1 Shared easing tokens

Use the same few easing curves across the collection. Arrays are cubic Bézier control points compatible with CSS and Motion. All times in the tables below are milliseconds; convert to seconds for Motion.

| Token | Curve | Use |
| --- | --- | --- |
| `reveal` | [0.22, 1, 0.36, 1] | Text, headings, images, panel reveal; fast initial progress, long gentle settle |
| `flow` | [0.45, 0, 0.55, 1] | Background drift, breathing, orbit or oscillation; balanced acceleration/deceleration |
| `count` | [0.45, 0, 0.55, 1] | Numeric interpolation: start slowly, accelerate, approach final value slowly |
| `settle` | [0.16, 1, 0.3, 1] | Hero and collage arrival, no bounce or overshoot |
| `fade` | [0.33, 0, 0.67, 1] | Gentle opacity-only support/decoration |
| `exit` | [0.4, 0, 1, 1] | Optional internal fade-out when host explicitly asks |

Use a cubic Bézier evaluator for numeric progress (solve the curve's x-coordinate), not interpolation of the raw four parameters. For continuous repeated rotation use linear easing only if it genuinely represents uniform rotation. For a loop with reversing motion use `flow` or a smooth sinusoid, not an abrupt reset.

### 2.2 Card-local timing tokens

Time zero is when the card's active entrance starts, not component mount or recording time.

| Layer/action | Typical duration | Typical delay from active start |
| --- | ---: | ---: |
| Initial ambient light emergence | 650–1100 | 0 |
| Ambient loop (one complete cycle) | 6000–12000 | after initial emergence |
| Main headline / label | 420–650 | 120–300 |
| Major hero arrival | 650–1000 | 150–400 |
| Big count-up | 1400–1800 | 100–250 |
| Supporting copy | 350–550 | 550–1000 (numeric explanation may start later) |
| Individual ranking row | 350–500 | 240–500 + stagger |
| Row / image stagger | 90–150 per item | by index |
| Inset panel or collectible | 650–1100 | 100–300 |
| Decorative particle burst | 650–1100 | aligned with hero's settlement |
| Optional exit fade | 180–280 | only when requested by host |

Typical simple card completes its entry in 1.0–1.4s; number card in 1.8–2.2s; rich composition in 2.0–3.2s. Hold completed content for at least 1.8s when designing an automatic timeline; extend based on reading length and host requirements. Never hard-code auto-advance inside a card.

### 2.3 Composition and layer order

Use an isolated relative container with overflow clipped to existing border radius. Use separate independent transform wrappers for entrance, ambient loop and object-specific motion. Combining entrance transform and loop transform on one node can override animation and cause jumps.

| z-index (relative ordering) | Layer | Behavior |
| ---: | --- | --- |
| 0 | Dark base | Static (#121214 or existing theme) |
| 1 | Ambient color field | Slow shift, breathing, blur gradients |
| 2 | Iridescent arcs/ribbons/halos | Slow directional movement, scale, opacity |
| 3 | Fine grain | Fixed texture over lighting only |
| 4 | Contrast mask / dark center | Static or softly breathing; protect text |
| 5 | Inset panel and distant ornaments | Finite entry, stable panel |
| 6 | Core hero/image/collage | Finite entry |
| 7 | Text, metrics and ranking rows | Finite entry, remain fully legible |
| 8 | Sparse foreground sparkles | Restricted to outside text safe areas |

Decorative elements are pointer-events:none and hidden from assistive technology. Avoid blend modes on text or essential data. Clip motion at the card boundary, not at the text box.

## 3. Animation primitives

### 3.1 Living background and lighting

The reference's characteristic visual is motion *within* the light: broad color bands seem to slide, bend and breathe while the central text region stays dark. Do not move the entire black background with the glow.

**Build the light:** use layered blurred radial/elliptical gradients, softly feathered rings or original SVG/CSS glow shapes. Add a concentrated cyan/blue core, violet outer haze and a contrasting green or coral band selected from the existing card palette. Use partially overlapping shapes with irregular sizes and soft edges rather than uniform rainbow stripes.

- Start with a dim but visible field (opacity 0.25–0.45); increase to the designed opacity over 700–1000ms with `reveal`.
- Make oversized gradient layers 125–160% of their intended region so movement never reveals a rectangular edge. Prefer transforming the layer rather than animating expensive blur or gradient stops every frame.
- Animate translation by 3–8% of card width/height, scale by about 1.04–1.12, or rotate by 3–8 degrees. On the broad open-edge modes a deliberate one-time sweep may use 12–20% travel.
- Use unequal loop lengths (e.g. 7.5s and 10.5s) and phase offsets (0.8–2s) so independent light layers do not look mechanically synchronized. All loops must return smoothly to their starting state.
- For a pulse, use a modest opacity variation of about 0.10–0.18 absolute around the designed intensity; do not make the card go black every cycle.
- Soft blur: start around 2–6% of card width for narrow bands and 8–16% for diffuse ambient bloom; adjust to actual art, not screen pixels. Keep blur constant while transforming a cached layer where possible.
- Preserve the dark area behind text with a base-colored radial mask or a dark overlay. A large light should remain around the border of the reading area, never wash out labels.
- Preserve a card's chosen color identity. Avoid looping hue-rotate on the entire card. If palette transition is explicitly required, crossfade two independent light layers over 600–900ms; keep foreground contrast stable.

| Motif | Motion recipe |
| --- | --- |
| Mirrored wave bands | Independent top/bottom groups of 2–4 nested arcs; drift vertically 4–7%, breathe 1→1.08→1, offset phases by ~1s. Maintain mirror composition, not perfectly synchronous oscillation. |
| Loose edge ribbons | Oversized curved shapes at top/bottom or diagonal corners; shift laterally 5–8%, rotate ±4°, stretch slightly along their long axis. |
| Arch halo | Keep the dark capsule cutout geometrically fixed. Move a broad light field behind it; breathe only the colored rim and outer halo (opacity ±0.10). No animated arch shape crossing text. |
| Violet corner glow | Two soft corner pools with very low intensity; drift 3–5%, scale 1–1.08 over 9–12s. Leave most surface charcoal. |
| Elliptical collage swirl | Broad elliptical band behind image cluster; slow lateral shift plus ≤6° rotation, not a fast spinning wheel. |
| Hero halo | Bloom under hero from 0.82→1.15 scale and 0.2→designed opacity over ~900ms; settle into gentle 8–12s breathing. |
| Celebratory rays | A few narrow, blurred, tapered light streaks move outward from the perimeter of the dark reading region; brief one-time flourish, not a perpetual tunnel. |

### 3.2 Grain and texture

Use a small static tiling noise image or a lightweight SVG noise filter, with opacity about 0.035–0.075 depending on the existing dark theme. Apply to the light layers only or place beneath text/images. Grain must appear consistent as lights move; never animate random noise at 60 fps. Avoid strong animated film flicker. Keep noise disabled on low-power devices if it becomes expensive.

### 3.3 Text, typography and font

Use the actual static headline display font and body sans from `cardskill.md` and the project. Typography provides the visual weight; movement should not deform it.

- Headline: opacity 0→1; translateY from +0.035–0.055 card widths to 0; optionally scale 0.98→1. Duration 500–600ms, `reveal`. At 360px width that is roughly 13–20px of movement.
- Reveal multiline copy as one group, retaining intended wrapping and emphasis. If a line reveal is explicitly needed, stagger whole lines by 65–90ms; do not stagger individual letters. Never animate tracking, line-height or font size frame by frame.
- Small supporting copy: opacity 0→1 and translateY +0.015–0.025 card widths→0; 400–500ms, `fade` or `reveal`. Start 250–450ms after headline start.
- Eyebrow is lighter and smaller; headline and number are bold; unit remains legible. Avoid a blur-to-focus effect on every glyph. If desired, use a very mild initial blur (2px maximum) only on a major non-numeric headline, and remove it early.
- Keep font weight, kerning and alignment constant. For a variable font use its final weights/widths; do not morph axes unless the design expressly asks for an original variable-font effect.
- Preload the fonts and reserve final sizes/line breaks. Use a compatible fallback if loading fails; font swap must not alter the active animation layout. No unnecessary delay while waiting indefinitely for a font.
- Preserve semantic HTML with real text. Avoid converting text to animated images.

### 3.4 Numeric reveal / count-up

Use a numerical progression (not rolling individual digit wheels) for standalone metric cards. The sampled age sequence rises slowly, speeds up around its midpoint and decelerates near its result. The inline statistics, in contrast, are already embedded in their sentences and do not visibly cycle.

- For a valid nonnegative metric, count from 0 to the real final value using `count`. Typical duration: 1600ms. Start at 100–200ms, settle exactly by ~1800ms.
- A negative, fractional or currency metric must preserve sign, precision, unit and the final formatted string. Count from zero only if it is meaningful for the data; otherwise use a simple group reveal. Do not animate identifiers, date strings, labels or percentage ranks unless counting is semantically sensible.
- Use monotonic progression with no overshoot. For integers use floor for increasing nonnegative values and force the exact target at completion. Round fractional output consistently to the intended precision.
- Format using the project's locale, reserve a box wide enough for the final formatted value and use tabular numerals if supported. Center-align within that box; digit count must not push labels or adjacent content.
- The number itself remains visually anchored. Prefer stable font size and weight; an initial group rise of 8–14px equivalent may settle within 400ms. Do not scale digits with their values.
- Eyebrow/unit may begin during the count; begin longer explanation near 65–80% of the count timeline, not during its initial acceleration.
- On reduced motion, inactive preview, exporting, or immediately revisiting a completed card, show the exact final value. Provide screen readers the real final value, not each intermediate frame.
- Use count-up sparingly: one dominant count per card. Compact metrics inside lists, tickets or summaries should normally fade in as their final values.

### 3.5 Images, 3D objects and collage composition

- Hero image: opacity 0→1, scale 0.88–0.95→1, translateY +0.05 card widths→0; use `settle` over 650–950ms. Start halo first.
- Image group: each image travels from a contracted position toward its precomputed final placement. Use a fixed arrangement, final rotation defined by design, initial delta 10–24px equivalent and 0.88–0.96 scale. Stagger 80–130ms. Do not randomly change arrangement during render.
- For floating ornaments: after entry, use independent 4–7s slow oscillations with translations of 4–12px equivalent and rotations ±2–5°. Maintain the center safe zone. Slight differences in depth and speed give parallax without camera movement.
- Reserve intended aspect ratios and cropped regions. Do not alter the user's portraits or other image content. Keep the actual hero stable after reveal; animate its surrounding halo instead.
- When a real 3D asset is supplied, use slow lighting or orientation changes only when they preserve recognition. For CSS/2D assets use restrained 2.5D perspective, not simulated full 3D models.

### 3.6 Sparkles, gleams and decorative objects

Reference evidence: near 65.8–66.8s, tiny colored accents arrive around a collectible as it rotates; larger glossy decorations appear beside the portrait afterward. These are sparse solid ornamental shapes, not a uniform full-screen confetti shower.

- Use on featurevisual_2 and selected celebratory hero cards only. Other modes should default to no particles.
- For an original visual language, use supplied or generic abstract gleams, tiny stars, dots, small prism fragments, or purpose-built brand motifs. Do not reuse reference-specific ornaments.
- Use 6–12 small particles and optionally 2–3 larger decorations. Small size 0.9–2.2% of card width; larger elements 6–10%. Keep all away from names, ranking rows and metric blocks.
- Start small particles 100–250ms before or at hero settlement. Opacity 0→1→0 and scale 0.5→1→0.8; distribute delays 50–120ms. Drift out/up 3–8% card width over 700–1100ms using `reveal` then gentle fade.
- For floating large ornaments, fade/scale in over 450–650ms and slowly float ±6–10px equivalent with different phases. Never flicker rapidly or change colors at high frequency.
- Use deterministic seeds and fixed particle positions, with an exclusion region around text. Keep particles clipped and pointer-transparent.
- Optional foil gleam: one soft diagonal highlight sweep over the ticket border in 650–900ms, clipped away from text and portrait; never an infinite aggressive shimmer.
- End the burst; keep foreground data still. Under reduced motion, hide nonessential particles or show a static sparse arrangement.

## 4. Mode-specific choreography

All times below are card-local milliseconds. A notation like 150–700 describes start and end, not duration. Use the named easing tokens; leave all unused optional layers absent. Initiate slow background loops once their entrance completes. Each mode retains its exact static design from `cardskill.md`.

### 4.1 Sentence highlights

| Mode | Background | Foreground timeline | Finish |
| --- | --- | --- | --- |
| `sentencehighlight_1` | Arch halo: 0–900 glow fades in; diffuse outer light drifts behind fixed dark arch, 9s loop. | 180–760 headline rises/fades as one group; 620–1080 optional subline. | 1100ms full read state. No particles. |
| `sentencehighlight_2` | Edge ribbons: 0–850 first soft sweep in from outside edges, opposite-direction top and bottom loops of 8s/10s. | 200–750 central statement; 600–1050 subline. | 1100ms. Keep center empty of light. |
| `sentencehighlight_3` | Violet/colored corner light 0–900, 10s breathing. | 100–800 object groups expand outward into final positions: above/below, stagger 90ms; 250–800 headline; 700–1150 subline. | ~1500ms all objects in place; then slow independent floating, no collision with copy. |
| `sentencehighlight_4` | Quiet violet corner glow 0–800, 10–12s loop. | 150–700 headline; 550–1000 subline. Optional cropped teaser enters from below with scale 0.93→1 and y +0.12W→0 at 450–1250, using `settle`. | 1050ms without teaser; 1300ms with it. Freeze teaser in designed crop. |

For sentence modes, the main idea is the statement. Do not count inline numbers by default or make the background brighter than the headline. Do not add ornaments to a minimal sentence mode.

### 4.2 Number highlights

| Mode | Background | Foreground timeline | Finish |
| --- | --- | --- | --- |
| `numberhighlight_1` | Mirrored concentric bands 0–800, then 8s/10s independent breathing. | 100–550 label; 120–1720 count 0→final value (`count`); value group becomes opaque by 400ms; 1250–1800 explanation. | 1800ms, number is fixed; continue only the background. |
| `numberhighlight_2` | Loose iridescent edge accents 0–850; black center. | 100–500 eyebrow; 150–1750 count; 250–650 bold unit/label; any small context 1300–1800. | 1800ms. Preserve ample spacing and no reflow even on large currency totals. |
| `numberhighlight_3` | Abstract edge ribbons 0–850; long slow loop. | 180–750 whole sentence with inline metric in final emphasized font weight; 650–1100 smaller explanation. | 1100ms. Do not split sentence or animate the inline value separately. |
| `numberhighlight_4` (adapted) | Subtle light bloom behind hero metric 0–1000; keep dark contrast mask. | 200–1800 count; 120–700 small context label (or 1250–1800 if placed after metric in final hierarchy). | 1850ms. Minimal movement and no particles by default. |

For `numberhighlight_1` and `numberhighlight_2`, reserve final metric width, use monotonic counter interpolation and keep the number fixed in its layout. For `numberhighlight_2` currency cards such as Git Money, animate the numeric value only while preserving the currency prefix and exact final decimal format.

### 4.3 Ranked lists

Use the same rank order throughout. Animate each row as a semantic group containing rank, image (if present), label, secondary line, and separator. Row uses opacity 0→1, y +0.035W→0, `reveal`, 420ms duration. The secondary line may lag its main label by 40–70ms (not a separate slow wave). Animate rules as opacity or scaleX 0.92→1 from their intended origin, 300ms; keep row geometry unchanged.

| Mode | Background and imagery | Foreground timeline | Finish |
| --- | --- | --- | --- |
| `rankedlist_1` | Edge glow 0–800; each row thumbnail arrives with its row, scale 0.94→1. Respect larger first image if designed. | 120–650 title; rows start at 360ms, stagger 125ms. Each row 420ms. | 1280ms for 5 rows. |
| `rankedlist_2` | Top/bottom ribbon 0–900; leave text dark region. | 120–650 title; rows start 330ms, stagger 130ms, 420ms each. Thin separators reveal with rows. | 1270ms for 5 rows. No automatic active-row or color cycling unless independently requested. |
| `rankedlist_3` | Elliptical glow behind covers 0–850; original image collage assembles at 200ms + 100ms per cover, duration 550ms. | 100–620 title; centered rank lines start 650ms, stagger 105ms, 420ms each. | 1490ms for 5 covers/rows. |
| `rankedlist_4` | Directional streaks with fixed staggered cover layout; covers assemble from 180ms + 110ms per cover, duration 600ms. | 120–650 title; left-aligned row groups start 650ms, stagger 125ms, 450ms each. | 1600ms for 5 rows, preserving both text lines. |
| `rankedlist_5` | Violet ambience 0–900; inset panel fades/scales 0.96→1 at 150–800. Circular portraits arrive from 350ms + 90ms per portrait, 550ms each; largest portrait first. | 100–600 title; compact centered lines start 800ms, stagger 100ms, 400ms each. | 1600ms for 5 entries. Keep panel and portraits fixed after arrival. |

For lists of N items, calculate completion from actual stagger and duration. If more than 7 items, reduce stagger to 60–85ms or reveal logical groups so low ranks do not wait excessively. Keep a meaningful reading hold. For missing items, animate only existing ones.

**Collage optional prelude:** when explicitly requested for a featured cover, begin with a faint sparse grid of user-provided images and scale the chosen image to its final hero slot while dimming the others. Use a single 750–1100ms focus transition; do not invent images or require the prelude for normal lists.

### 4.4 Feature visuals

#### `featurevisual_1` — central glossy hero
Reference: diffuse glow → defined standalone hero (28–31s) is observed; the complete title/label/explanation layout follows the design skill.

| Time | Action |
| --- | --- |
| 0–850 | Establish a soft halo at hero position; bloom 0.82→1.15 scale, then breathe. |
| 120–580 | Small category label fades/rises. |
| 250–800 | Status/title appears with `reveal`. |
| 250–1150 | Hero fades in and scales from 0.88 to 1 with `settle`; final image sharp. |
| 850–1400 | Explanatory line fades in. |
| After 1400 | Hero stays stable; only halo drifts. Optional tiny celebratory gleams if appropriate. |

If hero is a large data visualization, preserve its exact labels and animate the visual group, not the values.

#### `featurevisual_2` — collectible / profile
Reference: rotating card, ambient bloom, small particles, then portrait and text reveal (64–67s). Keep the existing application's own ticket shape, side label, metrics, name and portrait arrangement. Do not import any reference pack art or identical decorative elements.

Default reveal (fast enough for a typical recap story):
| Time | Action |
| --- | --- |
| 0–850 | Violet/cyan ambient light blooms behind card. |
| 100–600 | Category/title and context begin to appear. Keep context subordinate. |
| 150–1000 | Ticket silhouette or profile panel emerges at scale 0.90→1, y +0.08W→0, optionally a slight perspective turn from rotateY(-25deg) to 0deg. Use `settle`. |
| 650–1150 | Portrait or hero image fades and scales 0.95→1 within its existing mask. |
| 700–1450 | Sparse sparkles appear around the panel, then fade; large decorative assets may gently settle at edges. |
| 900–1400 | Name fades/rises as one group; fixed display font. |
| 1100–1700 | Metrics and labels fade in two or three groups, stagger 90ms. Display final data. |
| After 1700 | Panel, portrait, name and metric grid remain still; background and optional floating accents continue. |

Optional theatrical reveal (only when specifically wanted): 0–800ms pack/panel rises, 600–1400ms original foil strip/cover separates or silhouette makes a smooth perspective turn, 1200–2200ms portrait/title/name/metrics appear in that order, with small accents from ~1500ms. Finish with a stable front face by 2400ms; allow at least 2s of reading hold. Use separate front/back faces with perspective and backface-visibility:hidden only if real back content exists; otherwise just use a modest tilt. No hidden or mirrored text visible during turn. Never require flipping/swiping gestures for normal content access.

#### `featurevisual_3` — image hero (adapted)
| Time | Action |
| --- | --- |
| 0–850 | Subtle dark, grainy halo. |
| 100–600 | Title or category (if positioned above hero). |
| 200–950 | Large image enters with a soft fade + scale 0.92→1, slight vertical rise, original mask and crop. |
| 650–1150 | Title (if positioned below hero) and optional description, separated by 120ms. |
| After 1300 | All foreground still; only light moves. |

Optional sparse cover-grid focus prelude may be used if there are real supplied assets. Avoid unnecessary 3D turn or particles for a plain photo.

## 5. Implementation guidance — Next.js, React, TypeScript, Tailwind, Motion

Follow the project's current conventions. A possible architecture:
- `AnimatedCardShell`: absolute visual layers, clip/isolation, reduced-motion and active state.
- `AmbientLight`: mode-specific motif with isolated entrance and loop wrappers; original gradients/assets.
- `RevealGroup`: reusable opacity/translate variants accepting time, easing and displacement.
- `AnimatedValue`: cancellable numeric interpolation with locale formatting.
- `RankedItems`: deterministic stagger, stable keys.
- `FloatingDecoration` / `Sparkles`: seeded layout, bounded count and independent animation.
- `animationPresets`: typed mapping from every existing mode to theme motif, timings and primitives.

Use explicit card-active state from the host. Do not start every card's timeline when the entire carousel mounts. Gate looping animations separately from entrance. Use scale/translation proportional to a card's width or its own size, not the viewport. Use CSS container units if already supported by the app. No external animation dependency is required beyond the project's existing Motion library.

### Recommended shared token example
```ts
import type { Transition } from "motion/react";

export const EASE = {
  reveal: [0.22, 1, 0.36, 1],
  flow: [0.45, 0, 0.55, 1],
  count: [0.45, 0, 0.55, 1],
  settle: [0.16, 1, 0.3, 1],
  fade: [0.33, 0, 0.67, 1],
  exit: [0.4, 0, 1, 1],
} satisfies Record<string, [number, number, number, number]>;

export const revealTransition = (startMs: number, durationMs: number): Transition => ({
  delay: startMs / 1000,
  duration: durationMs / 1000,
  ease: EASE.reveal,
});

export const rise = (distance: number) => ({
  hidden: { opacity: 0, y: distance },
  visible: { opacity: 1, y: 0 },
});

export const ambientLoop = {
  x: ["-3%", "3%", "-3%"],
  y: ["1%", "-2%", "1%"],
  scale: [1, 1.08, 1],
  opacity: [0.75, 0.9, 0.75],
  transition: {
    duration: 9,
    times: [0, 0.5, 1],
    ease: EASE.flow,
    repeat: Infinity,
  },
};
```

The ambient example uses equal first/last keyframes and a symmetric ease. Apply to an oversized decorative child, not to text or the entire card. Use independent opacity wrapper for initial entrance. Start the loop from a compatible visual state to avoid snapping at the handoff.

### Counter algorithm
1. Keep final target and formatted final string as the data source.
2. On first activation, begin a cancellable animation after the preset delay. Use Motion's numeric animate or requestAnimationFrame with the cubic Bézier count easing and elapsed time.
3. For each frame, compute clamped progress in [0,1], interpolate from start to target and apply consistent rounding. Update an isolated visual text node; never rerender the full carousel per frame.
4. Always commit the exact final formatted string on completion or forced finish. When deactivated mid-count, cancel and finalize; do not leave an intermediate number as the card's resting state.
5. Provide static final value to assistive technology; mark intermediate visual digits aria-hidden. Avoid aria-live on a rapidly changing counter.

### lifecycle and timing
- Default behavior: first activation plays once; revisiting a completed card shows its settled state and resumes ambient decoration only.
- If replay requested, use a new activation key and reset all finite timelines at once. Never let old delayed animations continue.
- Inactive/offscreen: pause loops and cancel pending work; do not unmount or reset real data just to hide the motion. On deactivation, leave stable final foreground.
- Dynamic data: render a correct new final value and new layout. Only replay count when the host intentionally begins a new card experience.
- Clean up animations, timers, observers and requestAnimationFrame on unmount, deactivation and preference changes. Avoid duplicate effects in React Strict Mode.
- Exports/screenshot/share cards: force final metric, opacity 1 for essential text, final image positions and a representative still light frame. Never capture at a random point during intro.

## 6. Accessibility, performance and review

- Use reduced-motion detection, including `prefers-reduced-motion: reduce` through CSS or Motion's hook. Render final foreground immediately, suppress perspective turns, count-up, floating decorations and light movement; optionally use a short opacity fade when appropriate. Essential content must not require animation.
- Maintain readable contrast throughout the timeline; target at least 4.5:1 for normal text and 3:1 for large text. Check actual composited light, not merely theme hex values.
- Keep layout semantic, meaningful text in DOM reading order and all decorative layers hidden from assistive technology.
- Prefer GPU-friendly opacity and transforms. Avoid continuously animating box-shadow, blur, filter, background-position of giant images, or layout properties when simple cached transforms suffice.
- Limit simultaneously animated glow groups to 2–4 and keep decorative particle counts low. Animate only active cards; suspend on document hidden. Use lightweight local assets and optimized image sizes.
- Use will-change only on actively animated layers and remove when settled. Reduce blur surface size, image count and particle count if frame rate drops.
- Test entrance and final state at actual phone sizes as well as responsive layouts. Ensure nothing changes text wrapping, image aspect ratios or rank order.
- Inspect each mode near t=0, 250ms, 600ms, 1000ms and its settlement time. For counts additionally sample near 10%, 50%, 90% and 100%. Verify no sudden jumps at loop restart or entrance-to-loop handoff.
- Verify the count reaches the actual final value, no row disappears, support appears on time, and no particle crosses a key label.
- Test swipe-away mid-entrance, rapid reactivation, low-power devices, reduced motion and screenshot/export mode. A recording is not a substitute for testing the implementation.

**Acceptance checklist:** correct mode tag; unchanged final card composition; independent lighting and foreground; consistent ease/timing; restrained continuous ambient light; correct final digits; text remains stable and readable; no global UI motion; no added unrequested controls; no missing data; clean lifecycle. Use the reference timestamps to evaluate the pacing and relative layer order, not to claim identical implementation curves or artwork.
