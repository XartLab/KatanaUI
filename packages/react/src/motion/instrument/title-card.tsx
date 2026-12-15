// SPDX-License-Identifier: MIT
// 字卡（#488）：黑底、明朝特粗压扁到 62%（TV 版标题卡），剧场版拉宽到 1.45；英文副行用窄体全大写。字号随卡宽（容器查询单位）走。
// 排法照字体包 @katana-icons/fonts 的 eva.css（.kt-eva-title / .kt-eva-wide / .kt-eva-caps）；仓库里没有这个包，字体栈是 --font-eva（Shippori Mincho B1）。
// 入场：每 4 帧（83ms 一帧）硬切一次，先竖排话数单独一张，再一行行标题，最后英文行。
import { useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { FRAME_2S } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { titleCardFrames, titleCardStage } from './instrument-sequence.ts'

export type TitleCardVariant = 'card' | 'header' | 'wide'

export type TitleCardProps = {
  /** card: the full black title card; header: one squeezed line over a rule; wide: the stretched theatrical setting, centred. */
  variant?: TitleCardVariant
  /** The title; a line break starts a new line. */
  title: string
  /** Short text set vertically at the left of a card (an episode or chapter number); ignored by header and wide. */
  kicker?: string
  /** The narrow caps line under the title. */
  caption?: ReactNode
  /** enter (default): number card, then the title line by line, then the caption, a cut every 4 frames; loop: repeat; still: all shown. */
  play?: InstrumentPlay
  /** Extra classes for the card; it sizes its type from its own width. */
  className?: string
}

export function TitleCard({ variant = 'card', title, kicker, caption, play = 'enter', className }: TitleCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const lines = title.split('\n')
  const hasKicker = variant === 'card' && Boolean(kicker)
  const { frame } = useInstrumentPlay(ref, play, {
    frames: titleCardFrames(lines.length, hasKicker),
    frameMs: FRAME_2S,
    hold: 36,
  })
  const stage = titleCardStage(frame, lines.length, hasKicker)
  const hide = (shown: boolean) => (shown ? undefined : ({ visibility: 'hidden' } as const))
  return (
    <div
      className={cn('k-title-card', className)}
      data-frame={frame}
      data-slot="title-card"
      data-variant={variant}
      ref={ref}
    >
      {hasKicker ? (
        <span className="k-title-card-kicker" style={hide(stage.kicker)}>
          {kicker}
        </span>
      ) : null}
      <div className="k-title-card-title">
        {lines.map((line, i) => (
          <span className="k-title-card-line" key={i} style={hide(i < stage.lines)}>
            {line}
          </span>
        ))}
      </div>
      {caption ? (
        <div className="k-title-card-caption" style={hide(stage.caption)}>
          {caption}
        </div>
      ) : null}
    </div>
  )
}
