// SPDX-License-Identifier: MIT
// 像素生长（#387，灵感 Soumik 的 pixel daisy）：一张字符画按算出来的顺序一格一格长出来。
// 顺序在 lib/pixel-grow-model.ts（8 邻接广度优先，同一步按角度）；出场写成动效描述（pixelGrowMotion），经驱动层（anime）解释执行：
// 跟统一时钟，减少动态效果时全部直接出现。可选每格一声（WebAudio，五声音阶随步数升，按墙上时间排，不跟定格），默认关。
import { useEffectEvent, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import type { MotionDescription } from '../../lib/motion-driver/description.ts'
import { playDescription } from '../../lib/motion-driver/play.ts'
import { STAGGER_S } from '../../lib/motion-driver/tokens.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { growthOrder, parseArt, stepPitch, type GrowFrom } from '../../lib/pixel-grow-model.ts'

export type PixelGrowProps = {
  /** The picture as rows of characters; '.' and space are empty, every other character is a colour key. */
  art: readonly string[]
  /** Colour for each character: any CSS colour, preferably a token such as var(--accent). */
  palette: Readonly<Record<string, string>>
  /** Accessible description of the picture. */
  label: string
  /** Where growth starts: the cell nearest that edge, or the centre (default bottom). */
  from?: GrowFrom
  /** Cell size in CSS px (default 12). */
  cell?: number
  /** Multiplier on the --stagger token between two cells (default 1). */
  pace?: number
  /** Print each cell's place in the order on it, blueprint style. */
  showOrder?: boolean
  /** Draw the background grid. */
  grid?: boolean
  /** Play a short note per cell, pitch rising with the step (default off). */
  sound?: boolean
  /** Show the first fraction (0–1) of cells, fixed: for docs and screenshots. */
  still?: number
  /** Called once the last cell has appeared. */
  onGrown?: () => void
  /** Extra class on the frame. */
  className?: string
}

const DEFAULT_CELL = 12

/** 生长的动效描述：第 i 格晚 i × pace 个 --stagger（不封顶），从 0.6 长到 1（snappy），不透明度先到（hover）。 */
export const pixelGrowMotion = (pace = 1): MotionDescription => ({
  version: 1,
  name: 'pixel-grow',
  trigger: { kind: 'state', key: 'art' },
  tracks: [
    {
      target: 'pixel-grow-cell',
      property: 'scale',
      from: 0.6,
      to: 1,
      curve: 'snappy',
      stagger: { each: pace, max: null },
    },
    {
      target: 'pixel-grow-cell',
      property: 'opacity',
      from: 0,
      to: 1,
      curve: 'hover',
      stagger: { each: pace, max: null },
    },
  ],
})
const NOTE_S = 0.06
const NOTE_GAIN = 0.04

export function PixelGrow({
  art,
  palette,
  label,
  from = 'bottom',
  cell = DEFAULT_CELL,
  pace = 1,
  showOrder = false,
  grid = false,
  sound = false,
  still,
  onGrown,
  className,
}: PixelGrowProps) {
  const parsed = useMemo(() => parseArt(art), [art])
  const order = useMemo(() => growthOrder(parsed, from), [parsed, from])
  const reduced = useMotionReduced()
  const hostRef = useRef<HTMLDivElement>(null)
  const shown = still === undefined ? order.length : Math.round(Math.min(1, Math.max(0, still)) * order.length)
  const grown = useEffectEvent(() => onGrown?.())

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host || still !== undefined) return
    const played = playDescription(host, pixelGrowMotion(pace))
    let live = true
    void played.finished.then(() => live && grown())
    const step = reduced ? 0 : STAGGER_S * pace
    let audio: AudioContext | undefined
    if (sound && step > 0 && typeof AudioContext !== 'undefined') {
      audio = new AudioContext()
      const t0 = audio.currentTime + 0.02
      order.forEach((c, i) => {
        const osc = audio!.createOscillator()
        const gain = audio!.createGain()
        const at = t0 + i * step
        osc.type = 'triangle'
        osc.frequency.value = stepPitch(c.step)
        gain.gain.setValueAtTime(NOTE_GAIN, at)
        gain.gain.exponentialRampToValueAtTime(0.0001, at + NOTE_S)
        osc.connect(gain).connect(audio!.destination)
        osc.start(at)
        osc.stop(at + NOTE_S)
      })
    }
    return () => {
      live = false
      played.stop()
      void audio?.close()
    }
  }, [order, pace, sound, reduced, still])

  return (
    <div
      aria-label={label}
      className={cn('k-pixel-grow', className)}
      data-grid={grid ? '' : undefined}
      data-slot="pixel-grow"
      data-still={still === undefined ? undefined : ''}
      ref={hostRef}
      role="img"
      style={
        {
          '--k-in-pixel-cell': `${cell}px`,
          gridTemplateColumns: `repeat(${parsed.cols}, ${cell}px)`,
          gridTemplateRows: `repeat(${parsed.rows}, ${cell}px)`,
        } as CSSProperties
      }
    >
      {order.slice(0, shown).map((c, i) => (
        <span
          aria-hidden="true"
          className="k-pixel-grow-cell"
          data-role="pixel-grow-cell"
          key={`${c.x}:${c.y}`}
          style={
            {
              gridColumn: c.x + 1,
              gridRow: c.y + 1,
              background: palette[c.ch] ?? 'currentColor',
            } as CSSProperties
          }
        >
          {showOrder ? <span className="k-pixel-grow-n">{i + 1}</span> : null}
        </span>
      ))}
    </div>
  )
}
