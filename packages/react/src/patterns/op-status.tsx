// SPDX-License-Identifier: MIT
// 来自 KATANAview 1083262 的 src/ui/OpStatus.tsx，同一作者（#485，照 #316 的先例以 MIT 收进本包）。
// 收进来时改了：行高在五种语气下都一样（原件进行中多出进度条那一行，整件长 4px）；长文本只在真被截断时补 title；
// 颜色读 characteristics（原件读 --signal-*），完成不染绿（A 股红涨绿跌下绿色会被读成跌，见文档站 op-status 页）。
import { cn } from '../lib/cn.ts'
import { useTitleWhenTruncated } from '../lib/use-title-when-truncated.ts'
import { Progress } from '../primitives/progress.tsx'

/** Tone of an operation status line: idle, busy (running), ok (done), warn, danger (failed). */
export type OpStatusTone = 'idle' | 'busy' | 'ok' | 'warn' | 'danger'

export type OpStatusProps = {
  /** Where the operation is: idle, busy, ok, warn or danger. Drives the text color; the words carry the meaning. */
  tone: OpStatusTone
  /**
   * One sentence: how far it got, the result, or why it failed. May be omitted when idle; the line keeps its height either way.
   * A long sentence is cut with an ellipsis and the full text shows on hover (title) only when it is actually cut.
   */
  text?: string
  /** Steps done and total. A thin bar is drawn under the text when tone is busy and total is above 0. */
  progress?: { done: number; total: number }
  /** Accessible name of the progress bar. */
  label: string
  /** Extra class on the root. */
  className?: string
}

/** 计数：负数、NaN、无穷当 0。 */
const count = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0)

/**
 * The in-place status line of one operation: a sentence saying how far it got, the result, or why it failed,
 * with a 2px progress bar under it while it runs and the total is known. The line has the same height in every tone,
 * so buttons and content around it never move when a status appears or clears.
 * 操作的就地状态行：一句话写进行到哪、结果或失败原因；进行中且知道总数时下面一条 2px 细进度条。五种语气下高度相同（字一行加进度条一行，进度条不在时也留着），旁边的按钮与下面的内容不跳。
 */
function OpStatus({ tone, text, progress, label, className }: OpStatusProps) {
  const textRef = useTitleWhenTruncated<HTMLSpanElement>()
  // 负数、NaN 当 0；done 夹在 0 到 total（done > total 画满）。
  const total = progress ? count(progress.total) : 0
  const showBar = tone === 'busy' && total > 0
  // 进度条一直挂着（不显示时 visibility: hidden，读屏也读不到）：第一次出现时从 0 滑到当前进度，走 Progress 自己的 --dur-snappy。
  const done = showBar && progress ? Math.min(total, count(progress.done)) : 0
  return (
    <div
      data-slot="op-status"
      data-tone={tone}
      data-bar={showBar || undefined}
      className={cn('k-op-status', className)}
    >
      <span ref={textRef} className="k-op-status-text" role="status" aria-live="polite">
        {text ?? ''}
      </span>
      <Progress
        className="k-op-status-bar h-(--space-hair)"
        value={done}
        max={Math.max(total, 1)}
        tone="neutral"
        aria-label={label}
        aria-hidden={showBar ? undefined : true}
      />
    </div>
  )
}

export { OpStatus }
