// SPDX-License-Identifier: MIT
// 涨 / 平 / 跌三段占比条（KatanaUI #484）：一根 4px 的细条，按家数占比从左到右画涨、平、跌。
// 来自 KATANAview c094a44 src/analysis/adapters/BoardStrengthView.tsx 两榜每行的 .kc-bs-split 与 board-strength.css（同一作者，按 KatanaUI #316 的先例以 MIT 收进来）。
// 收进来时改了：
//   - 颜色读 characteristics 的涨跌色调（--k-tone-up / down / flat-foreground，lib/tone.ts），跟着 data-updown 换红绿；原件直接读 --pnl-* 与 --ink-400；
//   - 原件 aria-hidden，读屏什么都听不到；这里默认 role="img"，读屏名带三个数与占比（文字由 labels 写，默认英文）；旁边已经写了数的地方传 variant="decorative" 关掉；
//   - 三个数都是 0（或不是有限数、负数）时只画空轨道，不除以 0；占比四舍五入到整数并保证三项加起来 100（最大余数法），读屏不会念出 99% 或 101%。
// 不加动效：行情表会频繁刷新。皮肤在 ../theme/up-flat-down-bar.css。
import type { CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'
import { toneColor, type Tone } from '../lib/tone.ts'

export type UpFlatDownCounts = { up: number; flat: number; down: number }

/** Words for the accessible name (defaults are English). Shares are whole percents that add up to 100 (0 each when the total is 0). */
export type UpFlatDownBarLabels = {
  summary: (counts: UpFlatDownCounts, shares: UpFlatDownCounts) => string
  /** Puts `label` in front of the summary. */
  named: (label: string, summary: string) => string
}

export const defaultUpFlatDownBarLabels: UpFlatDownBarLabels = {
  summary: (c, s) => `Up ${c.up} (${s.up}%), flat ${c.flat} (${s.flat}%), down ${c.down} (${s.down}%)`,
  named: (label, summary) => `${label}: ${summary}`,
}

export type UpFlatDownBarProps = {
  /** Number of rising members. */
  up: number
  /** Number of unchanged members. */
  flat: number
  /** Number of falling members. */
  down: number
  /** Prefix of the accessible name (e.g. the board's name); the counts and shares follow. */
  label?: string
  /** Words for the accessible name. */
  labels?: Partial<UpFlatDownBarLabels>
  /** `data` (default) is read by screen readers as an image named by `label` and the counts; `decorative` hides it from screen readers when the numbers are already written next to the bar. */
  variant?: 'data' | 'decorative'
  /** Extra class on the root element. */
  className?: string
  /** Inline style on the root element. */
  style?: CSSProperties
}

const count = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0)

/** Whole-percent shares that add up to exactly 100 (largest remainder); all 0 when the total is 0. */
export function upFlatDownShares(counts: UpFlatDownCounts): UpFlatDownCounts {
  const clean = { up: count(counts.up), flat: count(counts.flat), down: count(counts.down) }
  const total = clean.up + clean.flat + clean.down
  if (total === 0) return { up: 0, flat: 0, down: 0 }
  const keys = ['up', 'flat', 'down'] as const
  const exact = keys.map((key) => (clean[key] / total) * 100)
  const floors = exact.map(Math.floor)
  let left = 100 - floors.reduce((a, b) => a + b, 0)
  const order = keys.map((_, i) => i).toSorted((a, b) => exact[b]! - floors[b]! - (exact[a]! - floors[a]!))
  for (const i of order) {
    if (left <= 0) break
    floors[i]! += 1
    left -= 1
  }
  return { up: floors[0]!, flat: floors[1]!, down: floors[2]! }
}

const SEGMENTS: readonly Tone[] = ['up', 'flat', 'down']

export function UpFlatDownBar({
  up,
  flat,
  down,
  label,
  labels,
  variant = 'data',
  className,
  style,
}: UpFlatDownBarProps) {
  const decorative = variant === 'decorative'
  const counts = { up: count(up), flat: count(flat), down: count(down) }
  const total = counts.up + counts.flat + counts.down
  const shares = upFlatDownShares(counts)
  const words = { ...defaultUpFlatDownBarLabels, ...labels }
  const summary = words.summary(counts, shares)
  const name = label ? words.named(label, summary) : summary
  return (
    <span
      className={cn('k-ufd', className)}
      style={style}
      data-slot="up-flat-down-bar"
      data-empty={total === 0 || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {total === 0
        ? null
        : SEGMENTS.map((tone) =>
            counts[tone] === 0 ? null : (
              <span
                key={tone}
                className="k-ufd-seg"
                data-tone={tone}
                style={{ width: `${(counts[tone] / total) * 100}%`, background: toneColor(tone) }}
              />
            ),
          )}
    </span>
  )
}
