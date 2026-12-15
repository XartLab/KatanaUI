// SPDX-License-Identifier: MIT
// 显示器标签（#488）：2.5px 方框带光晕、压窄的大写字。title 是标题加副行，counter 是小标题、细线、大号表格数字，status 是小标题加状态词。
// blink 时一帧亮一帧灭（42ms），30 帧一轮：前 18 帧闪、后 12 帧常亮；减少动态效果时常亮。
import { useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { blinkOn, FRAME_1S } from './instrument-geometry.ts'
import { useFrameSteps } from './instrument-hooks.ts'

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
  /** Extra classes for the box. */
  className?: string
}

export function MonitorLabel({
  kind = 'title',
  tone = 'signal',
  blink = 'off',
  caption,
  children,
  className,
}: MonitorLabelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { frame, reduced } = useFrameSteps(ref, FRAME_1S, blink === 'off')
  const hidden = blink === 'blink' && !reduced && !blinkOn(frame)
  return (
    <div
      className={cn('k-monitor-label', className)}
      data-kind={kind}
      data-slot="monitor-label"
      data-tone={tone}
      data-blink={blink === 'blink' ? (hidden ? 'off' : 'on') : undefined}
      ref={ref}
    >
      {kind === 'title' ? null : caption ? <span className="k-monitor-label-caption">{caption}</span> : null}
      <span className="k-monitor-label-main">{children}</span>
      {kind === 'title' && caption ? <span className="k-monitor-label-caption">{caption}</span> : null}
    </div>
  )
}
