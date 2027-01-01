// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { skeletonWidths } from './loading-gate.ts'

/**
 * What is about to arrive: table rows, a curve, columns, a scatter of points, a row of figures (cards),
 * a row of names (strip), or one value inside a line of text (inline).
 */
export type SkeletonShape = 'rows' | 'line' | 'bars' | 'dots' | 'cards' | 'strip' | 'inline'

// 影子只求「像那一类」，不冒充数据：坐标写死，不随机，截图才稳。画布 120 × 60，横竖都拉满。
const CURVE = 'M0 44 C10 40 14 30 24 33 S38 48 48 42 S62 18 72 22 S86 36 96 26 S112 10 120 14'
const BARS = [22, 34, 28, 44, 38, 52, 46, 30, 40, 56, 48, 36]
const DOTS = [
  [12, 40],
  [20, 46],
  [27, 36],
  [33, 44],
  [40, 33],
  [46, 39],
  [52, 28],
  [59, 34],
  [64, 24],
  [71, 30],
  [78, 19],
  [84, 26],
  [91, 16],
  [98, 22],
  [106, 12],
] as const

/** 一样东西轮到第几个出场（0 到 1），画它的动画只认这一个数。 */
const turn = (i: number, count: number) => ({ '--k-turn': (i / count).toFixed(3) }) as CSSProperties

/**
 * 骨架本身：要来什么就画什么的影子，让人一眼知道这里会出什么。读屏读 label（调用方传，包里不带文字）。
 * 出现的时机由 LoadingGate 管。一屏有好几块在等时，只让一块动，其余给 motion="still"。
 * rows：撑满面板主体时每行占一个表格行高（样式里按 --row-base 排）。皮肤在 ../theme/loading.css。
 */
export function Skeleton({
  label,
  lines = 1,
  rows = false,
  shape = 'rows',
  motion = 'play',
}: {
  /** What screen readers read (required). */
  label: string
  /** How many rows, cards or names to draw; the other shapes ignore it. */
  lines?: number
  /** Fill the panel body with one table row height per line. */
  rows?: boolean
  /** The silhouette to draw; rows by default. */
  shape?: SkeletonShape
  /** still: draw it without motion, for all but one of several waiting areas. */
  motion?: 'play' | 'still'
}) {
  // 一行字里只差一个值：占住那个值的位置，不另起一块，也不单独播报（外面那块已经说过在取）。
  if (shape === 'inline')
    return (
      <span className="k-loading-inline" data-motion-state={motion}>
        <span className="sr-only">{label}</span>
      </span>
    )
  return (
    <div
      className={`k-loading${rows ? ' is-rows' : ''}`}
      data-shape={shape}
      data-motion-state={motion}
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      {shape === 'cards' || shape === 'strip' ? (
        Array.from({ length: lines }, (_, i) => (
          <span key={i} className="k-loading-card" aria-hidden="true" style={turn(i, lines)} />
        ))
      ) : shape === 'rows' ? (
        skeletonWidths(lines).map((width, i, all) => (
          <span
            key={i}
            className="k-loading-line"
            aria-hidden="true"
            style={{ width: rows ? undefined : `${width}%`, ...turn(i, all.length) }}
          />
        ))
      ) : (
        <svg className="k-loading-figure" viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true">
          {shape === 'line' && (
            <>
              <path d={CURVE} className="k-loading-trace" />
              <path d={CURVE} className="k-loading-draw" />
            </>
          )}
          {shape === 'bars' &&
            BARS.map((h, i) => (
              <rect key={i} x={i * 10 + 2} y={60 - h} width={6} height={h} style={turn(i, BARS.length)} />
            ))}
          {shape === 'dots' &&
            DOTS.map(([x, y], i) => (
              // 画布会被拉扁，圆点用零长的圆头线画，线宽不跟着拉。
              <path key={i} d={`M${x} ${y}h0`} className="k-loading-dot" style={turn(i, DOTS.length)} />
            ))}
        </svg>
      )}
    </div>
  )
}
