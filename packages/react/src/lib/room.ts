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
