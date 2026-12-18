---
name: wrapped-card-design
description: Design or implement reusable, expressive year-in-review cards with grainy dark backgrounds, iridescent light, bold typography, statistics, rankings, collages, and collectible visuals. Use when asked for Wrapped-style story cards, a card mode listed below, or a matching set of data-driven recap cards.
---

# Wrapped-style card design

Create self-contained cards inspired by the supplied recap screenshots. The card is the entire visual canvas, not a phone screen. Apply the system to any subject: GitHub activity, music, fitness, finance, portfolios, or other user-provided data.

## Scope and workflow

1. Identify the card's message, real data, output medium, aspect ratio, and requested mode. Use the exact tag below if specified. If none is specified, choose the most suitable mode and state your choice briefly. Treat tags as design variants, not functional commands.
2. Adapt labels, copy, imagery, and colors to the product. Use only supplied or verifiable data; never invent statistics, ranks, percentages, images, or brands. A mockup may use clearly labeled placeholder data.
3. Build the requested card in the project's existing stack and conventions. For an image/design request, apply the same composition and styling without assuming code is wanted. Keep the card usable as a standalone unit and as one card in a collection.
4. Review the result at its intended size: verify hierarchy, clipping, text contrast, variable data, and alignment. For code, verify responsive rendering and any relevant existing checks.

Exclude screenshot chrome: system status bar, dynamic island, phone frame, Spotify logo or playback bar, back arrow, volume, next/previous arrows, pagination dots, share buttons, and connection messages. These are not part of any mode. Add a control only when specifically requested for the card's own content.

## Shared visual language

- **Canvas:** deep charcoal / near-black, e.g. #121214 or #171719. A card can be a full-bleed rectangle; use rounded corners only if requested or needed by its host layout. Default to portrait 4:5 for a standalone card; use 9:16 for story output, or the user's requested aspect ratio. Never include a device frame.
- **Color:** choose one main text accent per card: lavender #A9A0F5, coral #F29293, or acid lime #C3E966. Use an accessible light neutral if needed. Accent colors may change between cards while the dark base remains consistent.
- **Light:** create soft, irregular iridescent streaks, arches, halos, or ribbons near edges. Layer cyan, electric blue, violet, green, and warm coral; blur and feather the bands into the black. Preserve a calm dark region behind the message. Avoid clean rainbow stripes, uniform gradients, or overpowering the content.
- **Texture:** add subtle fine film grain across background and glow, like a printed, slightly dusty surface. In code use a lightweight SVG noise filter or a small local noise texture with low opacity; hide decorative layers from assistive technology and keep them pointer-transparent. Avoid heavy noise on text or photos.
- **Typography:** use a wide, bold, slightly quirky geometric sans for headlines and numbers, with tight leading and restrained tracking. Use an available/licensed wide display font or a sensible sans fallback; never assume a proprietary font is present. Supporting text uses a clean sans, regular or medium. Strong numerical emphasis can use a heavier weight or much larger size.
- **Composition:** work with generous negative space, one dominant idea, clear visual hierarchy, and intentional alignment. Center most statement and statistic cards; use left-aligned rows where scanning matters. Background graphics bleed beyond edges but foreground content stays comfortably within a safe inset, roughly 6–9% of card width.
- **Imagery:** use supplied, licensed, or deliberately generated assets. Square covers, round portraits, or glossy 3D objects can overlap; don't imply an unavailable asset exists. Use relevant fallbacks or placeholders with meaningful alt text when content is unknown. Decorative images have empty alt text.
- **Motion:** only if requested or appropriate to the existing product, use restrained fades or subtle slow glow movement; content remains readable and static under reduced-motion preferences.

## Card mode tags

Tags identify both content structure and a distinct composition. Follow the exact mode the user requests; adjust content and colors without changing its identity. Variants marked *adapted* are extrapolations from the screenshot style.

| Tag | Purpose and layout |
| --- | --- |
| `sentencehighlight_1` | Center a short, bold multiline statement with a smaller subline inside a tall black rounded-arch void; surround its perimeter with a soft neon halo. |
| `sentencehighlight_2` | Center one short statement and optional subline on a dark, open canvas; frame it with loose iridescent streaks at the top and bottom. |
| `sentencehighlight_3` | Center a short statement and subline in open space, with several glossy 3D objects floating above and below; imagery supports rather than obscures copy. |
| `sentencehighlight_4` | Use a centered statement and optional subline with a subtle violet corner glow; optionally show a cropped, relevant teaser visual near the bottom. |
| `numberhighlight_1` | Place a short label above an enormous centered number and concise explanation below; use soft concentric, mirrored glow bands around the number. |
| `numberhighlight_2` | Stack a small celebratory eyebrow, giant number, and bold unit/label; keep ample black space with iridescent edge accents. |
| `numberhighlight_3` | Place a bold number inline within a centered sentence, with a smaller explanatory subline; frame the composition with abstract edge ribbons. |
| `numberhighlight_4` | *Adapted:* make a huge number the main foreground element, with a small context label and subtle glow behind it; suited to a single metric. |
| `rankedlist_1` | Show a title followed by numbered rows; each row pairs a square image, bold primary label, and smaller secondary label. Allow the first image to be larger if space permits. |
| `rankedlist_2` | Show a title and a compact numbered list of large bold labels separated by thin horizontal rules. For a static card, omit play icons and selection states. |
| `rankedlist_3` | Place a loose collage of square covers above a centered numbered list. Let covers overlap at different sizes while preserving the list's reading order. |
| `rankedlist_4` | Place a staggered cover collage above a left-aligned numbered list; each entry has a bold title and smaller secondary line. |
| `rankedlist_5` | Use a dark inset panel with a soft violet glow, a cluster of differently sized circular portraits at the top, and a centered numbered list underneath. No carousel controls. |
| `featurevisual_1` | Show a small category label, large status or title, one central glossy 3D hero object with a soft halo, and a short explanation below. |
| `featurevisual_2` | Build a collectible-style feature: title and short context above an inset ticket or profile card containing a large portrait, prominent name, and a small metric grid; use restrained floating decorative shapes. |
| `featurevisual_3` | *Adapted:* use one large square or circular image as the hero, with a short title and optional descriptive line; preserve the same dark, grainy glowing treatment. |

## Data and layout behavior

- Keep exact values and units together. Format numbers according to the user's locale or supplied format. Never compute a percentile or rank from insufficient data.
- Accept optional headline, subline, label, value, unit, items, image sources, theme colors, and ratio as appropriate for the mode. Don't render empty placeholder labels or unused image slots in production.
- Support arbitrary but reasonable data lengths. Wrap headlines intentionally; allow long labels to wrap or truncate with full text accessible. Don't make text so small that it becomes unreadable. For lists, vary spacing or number of rows based on the available content; never invent filler.
- For web implementations, keep visual layers within an isolated, clipped card container; use responsive sizing with `clamp()` and container-relative dimensions where supported. Keep actual text as semantic HTML, use an ordered list for rankings, and keep data in reading order. Preserve adequate text contrast against the rendered background. Avoid fixed viewport heights and user-agent-specific chrome.
- Use CSS gradients, blurred shapes and an optional noise overlay for lightweight backgrounds. For complex glossy 3D assets, use supplied/licensed images or a deliberately generated asset instead of pretending CSS can reproduce an exact object. Do not fetch unapproved copyrighted assets or assume network availability.

## Prompt examples

- “Using `numberhighlight_2`, create a card for 1,842 GitHub commits, lavender text, 4:5.”
- “Use `rankedlist_1` for my top five repositories. Use the names, descriptions and images I provide.”
- “Create a set using `sentencehighlight_1`, `numberhighlight_1`, and `rankedlist_3`. Keep the visual identity consistent but vary the accent colors.”
