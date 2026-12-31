// SPDX-License-Identifier: MIT
// cuvii 下保留原站 COPY 源码，出处和使用许可见 NOTICE。
import { BlinkyEffect } from './cuvii/blinky.tsx'
import { GlitchEffect } from './cuvii/glitch.tsx'
import { TrailEffect } from './cuvii/trail.tsx'
import { StrokeNFillEffect } from './cuvii/stroke-n-fill.tsx'
import { ShuffleEffect } from './cuvii/shuffle.tsx'
import { CrashNBlinkEffect } from './cuvii/crash-n-blink.tsx'
import { SlideNBlinkEffect } from './cuvii/slide-n-blink.tsx'
import { ColorFlashEffect } from './cuvii/color-flash.tsx'
import { BuildOnEffect } from './cuvii/build-on.tsx'
import { ScaleNBlinkEffect } from './cuvii/scale-n-blink.tsx'
import { StrokeNFadeEffect } from './cuvii/stroke-n-fade.tsx'
import { ScannerEffect } from './cuvii/scanner.tsx'
import { TotalRecallEffect } from './cuvii/total-recall.tsx'
import { SliceInEffect } from './cuvii/slice-in.tsx'
import { VoltronEffect } from './cuvii/voltron.tsx'
import { PortalEffect } from './cuvii/portal.tsx'
import { ChromaWipeEffect } from './cuvii/chroma-wipe.tsx'
import { BlippityOnEffect } from './cuvii/blippity-on.tsx'

export const signalEffects = {
  blinky: BlinkyEffect,
  glitch: GlitchEffect,
  trail: TrailEffect,
  'stroke-n-fill': StrokeNFillEffect,
  shuffle: ShuffleEffect,
  'crash-n-blink': CrashNBlinkEffect,
  'slide-n-blink': SlideNBlinkEffect,
  'color-flash': ColorFlashEffect,
  'build-on': BuildOnEffect,
  'scale-n-blink': ScaleNBlinkEffect,
  'stroke-n-fade': StrokeNFadeEffect,
  scanner: ScannerEffect,
  'total-recall': TotalRecallEffect,
  'slice-in': SliceInEffect,
  voltron: VoltronEffect,
  portal: PortalEffect,
  'chroma-wipe': ChromaWipeEffect,
  'blippity-on': BlippityOnEffect,
}

export default function SignalFrames({ variant }: { variant: keyof typeof signalEffects }) {
  const Effect = signalEffects[variant]
  return <Effect style={variant === 'blinky' ? undefined : { width: '100%', height: '100%' }} />
}
