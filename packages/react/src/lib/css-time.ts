// SPDX-License-Identifier: MIT
// 把时长令牌（--dur-*，写成 ms 或 s）读成秒：JS 里要等动画结束、或按令牌时长驱动画布时用。读不到用 fallback。
const MS_PER_SECOND = 1000

export function parseCssSeconds(raw: string, fallback: number): number {
  const text = raw.trim()
  const value = Number.parseFloat(text)
  if (!Number.isFinite(value)) return fallback
  return text.endsWith('ms') ? value / MS_PER_SECOND : value
}

export const readCssSeconds = (el: Element, name: string, fallback: number) =>
  parseCssSeconds(getComputedStyle(el).getPropertyValue(name), fallback)
