// SPDX-License-Identifier: MIT
// 占位模型（纯函数，不碰 DOM）：「一个元素在它能处的每个状态下占同样的位置」的算术部分。
// 出处：kubai（@kubai087）《999 个小技巧》第 028 期「消除界面里的布局偏移」的原则二、四与「数字」「标签与导航」两节，
// 这里把「先占位」「同一位置同样大小」还原成可证明的两条：占位取各状态的最大值；数字的占位由取值范围算出，不凭印象写 min-width。
// 性质测试在 room.property.test.ts。

/**
 * 占位取各状态尺寸的最大值（028 原则二）。没有状态就没有占位，返回 0。
 * 为什么是最大值：占位小于任何一个状态，换到那个状态时就要撑开、推走旁边的东西；大于最大值只是留白。
 */
export const reserve = (sizes: readonly number[]): number => sizes.reduce((max, size) => (size > max ? size : max), 0)

export type DigitRoomOptions = {
  /** 小数位数，固定显示（价格 2、币价 8）。默认 0。 */
  decimals?: number
  /** 带千分位逗号。默认否。 */
  grouping?: boolean
}

/**
 * 一个数在 [min, max] 里取值、按 decimals 位小数固定显示时，最多占几个字符位（等宽数字下 1 位 = 1ch）。
 * 比 `String(max).length` 稳的地方有三处（都是性质测试或评审逮出来的写法错误）：
 * - 四舍五入会进位：999.96 在 1 位小数时显示 1000.0，比 999.9 多一位；
 * - 进位按显示端的规则算：9.995 的二进制值略小于 9.995，`Math.round(9.995 * 100)` 得 999，Intl 却显示 10.00。
 *   所以端点直接交给 Intl.NumberFormat 格式化再数字符，不自己乘除取整；
 * - 负号只算在负的那一端：区间 [-5, 1000] 最宽是 1000（4 位），不是「负号加 1000」的 5 位；负零也带负号（Intl 显示「-0」）。
 * 要求 min ≤ max 且都是有限数、decimals 是 0–100 的整数（Intl 的上限）；其余输入返回 0（没有可显示的值）。
 */
export function digitRoom(min: number, max: number, { decimals = 0, grouping = false }: DigitRoomOptions = {}): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) return 0
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 100) return 0
  const format = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouping,
  })
  // 位数随绝对值单调不减，所以区间里最宽的一定在某个端点。
  return Math.max(format.format(min).length, format.format(max).length)
}

export type LabelRowsInput = {
  /** 等分的总宽（px）。 */
  width: number
  /** 列数。 */
  columns: number
  /** 列间空（px）。 */
  gap: number
  /** 每个标签的宽（px），取最宽的那个。 */
  label: number
  /** 标签分几行交替排：1 是一行；2 是奇偶列各占一行，同一行里相邻的标签隔一列。 */
  rows: 1 | 2
  /** 同一行相邻两个标签之间至少留的空（px）。 */
  space: number
}

/** 一列与它顶上那个标签的横向位置（px，从外框左边量）。 */
export type LabelSpan = { columnStart: number; columnEnd: number; labelStart: number; labelEnd: number }

/**
 * 等分成 columns 列、每列顶上一个宽 label 的标签时，各列与各标签的横向位置。纯函数，不碰 DOM。
 * 标签在本列居中；rows = 2（错开两行）时两头的标签不探出外框：第一列左对齐、最后一列右对齐（与样式里两头列的 align-self 一致）。
 * 列宽不是正数返回空数组。
 */
export function labelSpans({ width, columns, gap, label, rows }: Omit<LabelRowsInput, 'space'>): LabelSpan[] {
  if (!(columns >= 1) || !(width > 0) || !(label >= 0)) return []
  const column = (width - gap * (columns - 1)) / columns
  if (!(column > 0)) return []
  return Array.from({ length: columns }, (_, index) => {
    const columnStart = index * (column + gap)
    const centered = columnStart + column / 2 - label / 2
    const labelStart = rows === 2 && columns > 1 ? Math.min(Math.max(centered, 0), width - label) : centered
    return { columnStart, columnEnd: columnStart + column, labelStart, labelEnd: labelStart + label }
  })
}

/**
 * 等分成 columns 列、每列顶上一个居中标签时，标签放不放得下（同一行里相邻两个不挨上、也不叠）。纯函数，不碰 DOM。
 * - 一行（rows = 1）：相邻两列的标签中心隔「列宽 + 列间空」，所以标签宽 ≤ 列宽 + 列间空 − space 就放得下；
 *   两头的标签照样居中，最多探出外框 (列间空 − space) / 2，不另外收。
 * - 两行交替（rows = 2）：同一行相邻的标签隔一列，中心距翻倍；两头的标签贴着外框排（见 labelSpans），
 *   于是两头那一对比中间挤，要逐对比。标签比外框还宽当然放不下。
 * 列宽不是正数（列太多、外框没量到）返回 false。
 */
export function labelsFit({ width, columns, gap, label, rows, space }: LabelRowsInput): boolean {
  const spans = labelSpans({ width, columns, gap, label, rows })
  if (spans.length === 0) return false
  if (rows === 1) return label <= spans[0]!.columnEnd - spans[0]!.columnStart + gap - space
  if (label > width) return false
  for (let index = 0; index + rows < columns; index += 1) {
    if (spans[index]!.labelEnd + space > spans[index + rows]!.labelStart) return false
  }
  return true
}
