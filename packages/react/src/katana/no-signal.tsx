// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'
import { ArcadePixel } from './arcade-pixel.tsx'

// 「没取到」的像素牌：像素屏的字库只有拉丁字母，「无信号」三个字按 11×11 点阵自己画。

const GLYPHS: readonly (readonly string[])[] = [
  [
    '.#########.',
    '.....#.....',
    '.....#.....',
    '###########',
    '.....##....',
    '....#.#....',
    '....#.#....',
    '...#..#....',
    '...#..#...#',
    '..#...#...#',
    '##.....####',
  ],
  [
    '..#...#....',
    '..#....#...',
    '.#.########',
    '.#.........',
    '##..######.',
    '.#.........',
    '.#..######.',
    '.#.........',
    '.#..######.',
    '.#..#....#.',
    '.#..######.',
  ],
  [
    '..#######..',
    '..#.....#..',
    '..#######..',
    '...........',
    '###########',
    '...#.......',
    '..########.',
    '.........#.',
    '.........#.',
    '........#..',
    '.....###...',
  ],
]

const NO_SIGNAL = GLYPHS[0]!.map((_, row) =>
  GLYPHS.map((glyph) => glyph[row]!)
    .join('..')
    .split('')
    .map((dot) => (dot === '#' ? 1 : 0)),
)
const PALETTE = ['transparent', 'var(--k-status-warn-foreground)']

/** Decorative pixel sign behind the timeout text; the text itself carries the meaning. */
export default function NoSignal({ small }: { small: boolean }): ReactNode {
  return (
    <ArcadePixel
      sprite={NO_SIGNAL}
      palette={PALETTE}
      pixelSize={small ? 2 : 4}
      gap={1}
      animate="wipe"
      glow={0.35}
      crt
      scanlines
    />
  )
}
