// SPDX-License-Identifier: MIT
// 分段贡献条的几何（KatanaUI #484）：每段占多长、从哪开始、超满分怎么截、负贡献怎么记、读屏名怎么拼。纯函数，件只管画。
// 来自 KATANAview c094a44 的 src/analysis/adapters/ContributionBar.tsx（同一作者，按 KatanaUI #316 的先例以 MIT 收进来）；
// 原件只有「value / max 的百分比、最多 100%」一条规则，超满分时每段各自截到 100%、整根会溢出，负数直接不画。这里改成：
//   - 段按顺序首尾相接，累计到满分为止，越过满分的那段截短、后面的不画，整根记 overflow；
//   - 负贡献不画成段（长度不能是负的），合计成 deduction：条上从正贡献的末端往回盖一段斜纹，实心部分的长度 = 净分；
//   - null、NaN、±Infinity 都算缺：不画、不占长度，读屏念「缺」。

/** One item of the bar. */
export type ContributionPart = {
  /** Stable key; also what `active` and `onActive` speak. */
  key: string
  /** Name read by screen readers and shown by callers next to the bar. */
  label: string
  /** Points this item contributes; `null` (or a non-finite number) means missing: not drawn, takes no length. */
  value: number | null
  /** Segment color, a CSS value (use tokens: `var(--series-2)`, or `TONE_SAFE_SERIES`). */
  color: string
}

/** A drawn segment, in fractions of the full bar (0–1). */
export type ContributionSegment = {
  key: string
  label: string
  color: string
  value: number
  /** Where the segment starts, 0–1 of the bar. */
  start: number
  /** Drawn length, 0–1 of the bar (cut at the end of the bar when the total is over the full score). */
  width: number
  /** The segment was cut short by the end of the bar. */
  clipped: boolean
}

export type ContributionLayout = {
  segments: ContributionSegment[]
  /** Sum of the positive, finite values (what the colored segments add up to before clipping). */
  positive: number
  /** Sum of the negative values, as a positive number (0 when none). */
  deduction: number
  /** Net score: positive − deduction. */
  net: number
  /** The positive sum is over the full score: the bar is full and the rest is cut off. */
  overflow: boolean
  /** The hatched part that the negatives take back, 0–1 of the bar; `null` when there are no negatives. */
  deducted: { start: number; width: number } | null
  /** Keys of missing parts (null or not finite). */
  missing: string[]
  /** Keys of parts that are on the bar's data but have no drawn length (zero, negative, or past the end). */
  hidden: string[]
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Lays the parts out end to end on a bar whose full length is `max` points. A `max` that is not a positive finite number draws nothing. */
export function layoutContribution(parts: readonly ContributionPart[], max: number): ContributionLayout {
  const valid = Number.isFinite(max) && max > 0
  const segments: ContributionSegment[] = []
  const missing: string[] = []
  const hidden: string[] = []
  let positive = 0
  let deduction = 0
  for (const part of parts) {
    const value = part.value
    if (value === null || !Number.isFinite(value)) {
      missing.push(part.key)
      continue
    }
    if (value <= 0) {
      if (value < 0) deduction -= value
      hidden.push(part.key)
      continue
    }
    const start = valid ? positive / max : 0
    positive += value
    if (!valid || start >= 1) {
      hidden.push(part.key)
      continue
    }
    const end = positive / max
    segments.push({
      key: part.key,
      label: part.label,
      color: part.color,
      value,
      start,
      width: Math.min(end, 1) - start,
      clipped: end > 1,
    })
  }
  const net = positive - deduction
  const deducted =
    deduction > 0 && valid
      ? (() => {
          const end = clamp01(positive / max)
          const start = clamp01(net / max)
          return { start, width: Math.max(0, end - start) }
        })()
      : null
  return { segments, positive, deduction, net, overflow: valid && positive > max, deducted, missing, hidden }
}

/** Words for the bar's accessible name; every string comes from the caller (the defaults are English). */
export type ContributionBarLabels = {
  /** One item that has a value: name and formatted points. */
  part: (label: string, value: string) => string
  /** One missing item. */
  missing: (label: string) => string
  /** Joins the whole bar's name and the items. */
  join: (label: string, items: readonly string[]) => string
}

export const defaultContributionBarLabels: ContributionBarLabels = {
  part: (label, value) => `${label} ${value}`,
  missing: (label) => `${label} missing`,
  join: (label, items) => (items.length === 0 ? label : `${label}: ${items.join('; ')}`),
}

/** Default number format for the accessible name: one decimal, no trailing `.0`. */
export const formatContribution = (value: number): string => {
  const rounded = Math.round(value * 10) / 10
  return Object.is(rounded, -0) ? '0' : String(rounded)
}

/** The accessible name: the bar's own name, then every item in order with its points (missing ones say so). */
export function describeContribution(
  label: string,
  parts: readonly ContributionPart[],
  labels: ContributionBarLabels = defaultContributionBarLabels,
  format: (value: number) => string = formatContribution,
): string {
  const items = parts.map((part) =>
    part.value === null || !Number.isFinite(part.value)
      ? labels.missing(part.label)
      : labels.part(part.label, format(part.value)),
  )
  return labels.join(label, items)
}
