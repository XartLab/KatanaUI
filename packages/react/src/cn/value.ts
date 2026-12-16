// SPDX-License-Identifier: MIT
// 第 0 层（#110）：「取不到写 —」规则的公共写法。数可以带上取不到的原因（悬停时写），不写 0（KATANAview decisions.md 2026-11-11）。

/** 一个读数：数，或取不到（null / undefined），或带原因的数。 */
export type CnValue = number | null | undefined | { value: number | null | undefined; reason?: string }

/** 拆成数与原因；非有限数当作取不到。 */
export function readCnValue(input: CnValue): { value: number | null; reason: string | undefined } {
  const raw = typeof input === 'object' && input !== null ? input.value : input
  const reason = typeof input === 'object' && input !== null ? input.reason : undefined
  return { value: typeof raw === 'number' && Number.isFinite(raw) ? raw : null, reason }
}

export const DASH = '—'

/** 写出来的字里没有 1–9 就是 0（-0、浮点 0 舍入成的 0.00）：这种读数不带号、不着色（#501）。 */
export const isWrittenZero = (text: string): boolean => !/[1-9]/.test(text)

/** 写出来是 0 的去掉前面的正负号（-0.00 → 0.00、−0 → 0）；不是 0 的原样。 */
export const unsignedZero = (text: string): string => (isWrittenZero(text) ? text.replace(/^[-+−]/, '') : text)

/** 家数写千分位；-0 写 0。 */
export const writeCount = (value: number): string => (value === 0 ? 0 : value).toLocaleString('en-US')
