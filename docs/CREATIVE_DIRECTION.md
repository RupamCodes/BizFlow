# BizFlow Creative Direction — Premium UI/UX Redesign

## Intent

BizFlow becomes a composed operating desk rather than a generic admin dashboard, while Saffron & Salt becomes an editorial hospitality experience rather than a conventional restaurant template. The redesign keeps every existing business interaction intact and makes state change easier to perceive.

## Reference principles

- Product surfaces borrow the restraint of Linear and Vercel: information hierarchy is earned, navigation recedes once orientation is established, and structure is felt rather than over-drawn.
- Hospitality surfaces use cinematic editorial pacing: oversized serif type, selected photographic moments, irregular composition, and generous negative space instead of repeated cards.
- Motion is explanatory. Operational transitions are short and interruptible; public-site motion creates atmosphere without delaying access to content.

## Visual systems

### BizFlow — Atelier Operations

- **Palette:** ink, bone, oxidized teal, mineral grey, and a restrained saffron signal for moments that need attention.
- **Type:** Inter supplies compact operational reading; Geist Mono marks data, codes, and quantitative values.
- **Composition:** a dark, architectural navigation rail anchors a light working canvas. Primary information is placed in a strong asymmetric field; supporting information uses quieter, flatter surfaces.
- **Signature detail:** thin positional rules, a moving active-route line, and compact numeric tiles with a subtle live pulse only when state actually changes.

### Saffron & Salt — Coastal Editorial

- **Palette:** warm paper, pepper-black, kiln red, curry-leaf green, and coffee brown.
- **Type:** Instrument Serif carries expressive titles; DM Sans remains the practical reading voice.
- **Composition:** image masks, interrupted grids, and type-led openings make the restaurant feel authored rather than assembled.
- **Signature detail:** a vertical spice-red rule and image-window reveals carry the eye through the story.

## Motion language

| Use                                           | Technology           | Behaviour                                                       |
| --------------------------------------------- | -------------------- | --------------------------------------------------------------- |
| Dashboard state, drawers, filters, navigation | Motion               | 140–260ms, restrained springs or ease-out, always interruptible |
| Editorial hero, image masks, scroll story     | GSAP + ScrollTrigger | 500–900ms with scoped cleanup; disabled under reduced motion    |
| Hover, focus, colour/border feedback          | CSS                  | Explicit transform/opacity/colour properties only               |

Motion tokens use `--motion-micro`, `--motion-ui`, `--motion-editorial`, `--ease-out-expo`, and `--ease-editorial`. `prefers-reduced-motion` replaces transforms and scroll effects with immediate or opacity-only changes.

## Design guardrails

- Do not use gradients, ornamental glows, generic bento-card grids, or perpetual decorative animation.
- No animation may block menu reading, form completion, keyboard navigation, or QR scanning.
- Keep dashboard scrolling native; Lenis is deliberately excluded unless it provides a measurable benefit for a later public-site treatment.
- Reuse current semantic components, validation, tenant boundaries, and in-memory demonstration state.
