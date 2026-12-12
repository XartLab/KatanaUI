# @katana-ui/dots

Dot-matrix animation engine for Katana UI: 29 patterns × 7 layouts × 8 dot shapes, with 14 presets named after workbench states (`connecting`, `syncing`, `thinking`, `streaming`, `live`, `progress`, `done`, `error`, `departures`…). The core is framework-free (`createDotField` drives a `<canvas>`); the React component lives in `@katana-ui/dots/react` and is also re-exported by `@katana-ui/react`.

```tsx
import { DotField } from '@katana-ui/dots/react'

<DotField preset="connecting" label="Connecting to exchange" />
<DotField preset="progress" value={0.62} label="Backfilling history" />
```

- One shared `requestAnimationFrame` for every field on the page; off-screen fields don't paint.
- Dots snap to device pixels; colors come from tokens and follow the theme.
- 15 display looks in one prop (`look="vfd"`): LED red / amber / green, VFD, nixie, LCD, e-ink, CRT with scanlines, neon, scoreboard, blueprint, halftone, mosaic, braille — plus the default signature.
- `DotAgent`: 14 agent states (thinking, planning, searching, reading, running tools, writing, awaiting approval, queued, retrying, done, error…) as an icon, pill or card with plan steps.
- Readouts and identity: `DotNumber` (only changed digits decode and flash up/down), `DotIdenticon` (symmetric glyph per id), `DotCountdown` (ring + time), `calendar` heatmap pattern.
- Feed real data: `bars` / `line` take a series, `matrix` a 2-D grid, `wall` a list of statuses (connections, bots); negatives switch to the down color.
- Extras: pointer ripples (`interactive`), timelines (`useDotSequence`), image to dots (`imageToGrid` with Bayer / Floyd–Steinberg dithering).
- Presets serialize to JSON (`toPresetJson` / `fromPresetJson`); write your own pattern with `definePattern`.
- Respects `prefers-reduced-motion`; `role=status`, or `role=progressbar` when `value` is given.

Docs site with a playground: `pnpm --filter @katana-ui/dots dev:site`. Agent skill: `skills/dots/SKILL.md`.

Inspired by [Dots Engine](https://dotsengine.dev) (public pages only; no code read or copied). MIT.
