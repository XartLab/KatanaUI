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
 * 比 `String(max).length` 稳的地方有三处（前两处是性质测试逮出来的写法错误）：
 * - 四舍五入会进位：999.96 在 1 位小数时显示 1000.0，比 999.9 多一位，所以先按显示位数取整再数位数；
 * - 负号只算在负的那一端：区间 [-5, 1000] 最宽是 1000（4 位），不是「负号加 1000」的 5 位；
 * - 千分位逗号按整数位数每三位一个。
 * 要求 min ≤ max 且都是有限数；其余输入返回 0（没有可显示的值）。
 */
export function digitRoom(min: number, max: number, { decimals = 0, grouping = false }: DigitRoomOptions = {}): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max || decimals < 0) return 0
  const scale = 10 ** decimals
  const fraction = decimals > 0 ? 1 + decimals : 0
  // 单个端点显示出来占几位：负号只算在负的那一端（区间里负的一端位数可能比正的一端少，合在一起算会多留）。
  const widthAt = (value: number) => {
    // 按显示精度取整：进位发生在这里。
    const integerDigits = Math.max(1, String(Math.floor(Math.round(Math.abs(value) * scale) / scale)).length)
    const separators = grouping ? Math.floor((integerDigits - 1) / 3) : 0
    // 负零也带负号：Intl 把 -0 与 -0.4（0 位小数）都显示成「-0」。
    return (value < 0 || Object.is(value, -0) ? 1 : 0) + integerDigits + separators + fraction
  }
  // 位数随绝对值单调不减，所以区间里最宽的一定在某个端点。
  return Math.max(widthAt(min), widthAt(max))
}
