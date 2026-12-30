// SPDX-License-Identifier: MIT
// 来自 KATANAview 1083262 的 src/ui/BatchProgress.tsx，同一作者（#485，照 #316 的先例以 MIT 收进本包）。
// 收进来时改了：「第几条」按总数的位数占位（等宽数字），9 → 10、99 → 100 时后面的进度条与按钮不挪；
// 负数、NaN、done > total 夹进 0 到 total；标题一行放不下截断并补 title；颜色读 characteristics。
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useTitleWhenTruncated } from '../lib/use-title-when-truncated.ts'
import { digitRoom } from '../lib/room.ts'
import type { Severity } from '../lib/severity.ts'
import { Progress } from '../primitives/progress.tsx'

export type BatchProgressProps = {
  /** What the batch does, one short line. The bar shrinks to its minimum first; only then is the title cut with an ellipsis. */
  title: ReactNode
  /** Items finished so far. Clamped to 0..total. */
  done: number
  /** Items in the batch. Negative or not a number counts as 0. */
  total: number
  /** Fill color of the bar (default neutral). Say good or bad in the summary text too, not only by color. */
  tone?: Severity
  /** Extra lines in the row: `summary` is one line under the bar (how many succeeded and failed, written by you), `actions` are the buttons at the end of the row (pause, cancel, retry). */
  slots?: { summary?: ReactNode; actions?: ReactNode }
  /** Accessible name of the group and of the progress bar. */
  progressLabel: string
  /** Writes a count (done and total), e.g. with a thousands separator. Default is the plain number. */
  formatCount?: (value: number) => string
  /** Extra class on the root. */
  className?: string
}

/** 计数：负数、NaN、无穷当 0，小数取整。 */
const count = (n: number) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0)

/**
 * A batch operation with progress: title and "done / total" on the left, a thin bar in the middle, buttons on the right,
 * and a summary line under it. The count reserves room for the widest number, so the bar and buttons never move as it counts up.
 * 带进度的批量操作条：左边标题与「第几条 / 共几条」，中间细进度条，右边按钮；下面一行小结。计数按总数的位数占位，数字变宽时后面不挪。
 */
function BatchProgress({
  title,
  done,
  total,
  tone = 'neutral',
  slots,
  progressLabel,
  formatCount = String,
  className,
}: BatchProgressProps) {
  const { summary, actions } = slots ?? {}
  const all = count(total)
  const finished = Math.min(all, count(done))
  // 「第几条」在 0 到 total 之间走：读数随位数单调变宽，最宽的是 total 本身。占位取 formatCount(total) 把数字换成 0
  // （等宽数字下每位一样宽，千分位逗号照原样留着）；没有 formatCount 时等于 lib/room 的 digitRoom(0, total) 个 0。
  const room = formatCount(all).replace(/\d/g, '0') || '0'.repeat(Math.max(1, digitRoom(0, all)))
  const titleRef = useTitleWhenTruncated<HTMLSpanElement>()
  return (
    <div
      data-slot="batch-progress"
      role="group"
      aria-label={progressLabel}
      className={cn('k-batch-progress', className)}
    >
      <div className="k-batch-progress-head">
        <span ref={titleRef} className="k-batch-progress-title">
          {title}
        </span>
        <span className="k-batch-progress-count" data-slot="batch-progress-count">
          {/* 占位与读数叠在同一格（grid），占位不显示、读屏不读：等宽数字下宽度只看位数。 */}
          <span className="k-batch-progress-done">
            <span aria-hidden="true" className="k-batch-progress-room">
              {room}
            </span>
            <span>{formatCount(finished)}</span>
          </span>
          {' / '}
          {formatCount(all)}
        </span>
        <Progress
          className="k-batch-progress-bar"
          value={finished}
          max={Math.max(all, 1)}
          tone={tone}
          aria-label={progressLabel}
        />
        {actions ? <span className="k-batch-progress-actions">{actions}</span> : null}
      </div>
      {summary ? (
        <div className="k-batch-progress-summary" role="status">
          {summary}
        </div>
      ) : null}
    </div>
  )
}

export { BatchProgress }
