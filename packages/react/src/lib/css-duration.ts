// SPDX-License-Identifier: MIT
// 从元素的计算样式读时长令牌（--dur-*、--stagger）成秒，给 JS 驱动的动效用：令牌跟着主题与减少动态效果走，JS 不再抄一份数。
const MS_PER_SECOND = 1000

/** 读 name（如 --dur-settle）成秒；读不到或不是数用 fallback。 */
export function cssSeconds(host: Element, name: string, fallback: number): number {
  const raw = getComputedStyle(host).getPropertyValue(name).trim()
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) return fallback
  return raw.endsWith('ms') ? value / MS_PER_SECOND : value
}
