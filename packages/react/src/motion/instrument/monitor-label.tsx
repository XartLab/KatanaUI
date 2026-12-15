// SPDX-License-Identifier: MIT
// 显示器标签（#488）：2.5px 方框带光晕、压窄的大写字。title 是标题加副行，counter 是小标题、细线、大号表格数字，status 是小标题加状态词。
// 入场（83ms 一帧）：框先画两条边再合上，小标题、正文依次切进来，counter 的数字逐位滚停。blink 时一帧亮一帧灭（42ms），30 帧一轮：前 18 帧闪、后 12 帧常亮；减少动态效果时常亮、直接是终态。
import { useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { blinkOn, FRAME_1S, FRAME_2S } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { digitCount, LABEL_BOX_FRAMES, labelFrames, rollDigits } from './instrument-sequence.ts'

export type MonitorLabelKind = 'title' | 'counter' | 'status'
export type MonitorLabelTone = 'signal' | 'ok' | 'alert'
export type MonitorLabelBlink = 'off' | 'blink'

export type MonitorLabelProps = {
  /** title: big caps with a sub-line under it; counter: caption, rule and a large tabular number; status: caption over a state word. */
  kind?: MonitorLabelKind
  /** signal (orange), ok (mint) or alert (black text on a deep red fill). */
  tone?: MonitorLabelTone
  /** blink: one 42 ms frame on, one off, in bursts; holds steady under reduced motion. */
  blink?: MonitorLabelBlink
  /** The small line: the sub-line under a title, the caption above a counter or status. */
  caption?: ReactNode
  /** The main text or number. */
  children: ReactNode
  /** enter (default) / loop: the box draws, then the text cuts in and a counter rolls its digits; still: drawn. */
  play?: InstrumentPlay
  /** Extra classes for the box. */
  className?: string
}

export function MonitorLabel({
  kind = 'title',
  tone = 'signal',
  blink = 'off',
  caption,
  children,
  play = 'enter',
  className,
}: MonitorLabelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rolling = kind === 'counter' && (typeof children === 'string' || typeof children === 'number')
  const text = rolling ? String(children) : ''
  const { frame, tick } = useInstrumentPlay(ref, play, {
    frames: labelFrames(rolling ? digitCount(text) : 0),
    frameMs: FRAME_2S,
    hold: 36,
    tickMs: blink === 'blink' ? FRAME_1S : undefined,
    tickIn: 'always',
  })
  const hidden = blink === 'blink' && !blinkOn(tick)
  return (
    <div
      className={cn('k-monitor-label', className)}
      data-blink={blink === 'blink' ? (hidden ? 'off' : 'on') : undefined}
      data-kind={kind}
      data-slot="monitor-label"
      data-step={Math.min(frame, LABEL_BOX_FRAMES)}
      data-tone={tone}
      ref={ref}
    >
      {kind === 'title' ? null : caption ? <span className="k-monitor-label-caption">{caption}</span> : null}
      <span className="k-monitor-label-main">{rolling ? rollDigits(text, frame) : children}</span>
      {kind === 'title' && caption ? <span className="k-monitor-label-caption">{caption}</span> : null}
    </div>
  )
}
