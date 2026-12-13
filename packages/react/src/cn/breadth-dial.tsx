// SPDX-License-Identifier: MIT
import { cn } from '../lib/cn.ts'
import {
  BREADTH_VIEW,
  breadthArc,
  breadthPercent,
  breadthSegments,
  type BreadthCounts,
  type BreadthShape,
} from './breadth-model.ts'
import { cnLabelsZh, type BreadthDialLabels } from './labels.ts'
import { DASH, readCnValue } from './value.ts'

// 上涨占比表盘（#434）：上涨、平盘、下跌三段铺满一个半圆（或整环），中间大数是上涨占比。功能取自复盘吧看盘工作台首屏（只看功能），样子是我们的：
// 7px 粗的平头弧，段间 1° 的缝从段里扣；上涨读 --pnl-up、下跌读 --pnl-down（跟 data-updown 换红绿），平盘读中性的 --k-tone-flat-foreground；
// 底轨是 --k-container-track-background，取不到时只剩底轨、中间写「—」。行情面高频刷新，不加动效：数变了直接画新弧。
// MarketPulse 的表盘就是它（shape="half"）。

export type BreadthDialProps = {
  /**
   * Rising, flat and falling counts; each a number or { value, reason }.
   * 上涨、平盘、下跌家数；各自是数或 { value, reason }。
   */
  counts: BreadthCounts
  /**
   * Overrides the share in the middle (0 to 1); the segments still come from the counts. Null writes a dash.
   * 盖掉中间的占比（0 到 1），三段照旧按家数画；null 写「—」。
   */
  share?: number | null
  /**
   * half (default): a half dial 96px wide; ring: a full ring 96px square.
   * 半圆（默认，96px 宽）或整环（96px 见方）。
   */
  shape?: BreadthShape
  /**
   * Write the three counts under the dial (rising, flat, falling with their color dots).
   * 在表盘下写三个家数（带色点）。
   */
  showCounts?: boolean
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: BreadthDialLabels
  /** Extra class names. */
  className?: string
}

/** 段间缝：半圆 1°（1/180），整环 1°（1/360），两头各扣一半。 */
const GAP: Record<BreadthShape, number> = { half: 0.5 / 180, ring: 0.5 / 360 }

export function BreadthDial({
  counts,
  share: shareProp,
  shape = 'half',
  showCounts = false,
  labels = cnLabelsZh.breadthDial,
  className,
}: BreadthDialProps) {
  const { share: computed, segments } = breadthSegments(counts)
  const share = shareProp === undefined ? computed : shareProp
  const percent = breadthPercent(share)
  const view = BREADTH_VIEW[shape]
  const drawn = segments.filter((segment) => segment.to - segment.from > 0)
  const text = (key: keyof BreadthCounts) => {
    const value = readCnValue(counts[key]).value
    return value === null ? DASH : value.toLocaleString('en-US')
  }
  const reasons = (['rising', 'flat', 'falling'] as const)
    .map((key) => readCnValue(counts[key]).reason)
    .filter(Boolean)
    .join('；')
  return (
    <div
      className={cn('k-breadth', className)}
      data-slot="breadth-dial"
      data-shape={shape}
      data-unavailable={share === null ? 'true' : undefined}
      role="img"
      aria-label={labels.aria(percent, text('rising'), text('flat'), text('falling'))}
      title={share === null ? reasons || labels.unavailable : undefined}
    >
      <div className="k-breadth-face">
        <svg viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden="true">
          <path className="k-breadth-track" d={breadthArc(0, 1, shape)} />
          {drawn.map((segment) => (
            <path
              key={segment.key}
              className="k-breadth-seg"
              data-key={segment.key}
              d={breadthArc(segment.from, segment.to, shape, drawn.length > 1 ? GAP[shape] : 0)}
            />
          ))}
        </svg>
        <b className="k-breadth-share" data-slot="breadth-share">
          {percent}
        </b>
        <span className="k-breadth-caption">{labels.caption}</span>
      </div>
      {showCounts && (
        <dl className="k-breadth-counts" data-slot="breadth-counts">
          {(['rising', 'flat', 'falling'] as const).map((key) => (
            <div key={key} data-key={key}>
              <dt>
                <i aria-hidden="true" />
                {labels.counts[key]}
              </dt>
              <dd>{text(key)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
