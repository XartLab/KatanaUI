// SPDX-License-Identifier: MIT
// motion 的滚动区间写法换成 ScrollTrigger 的 start / end（#409）：件的 offset 属性保持 motion 的写法不变（不破坏接口），
// 'start 0.9' = 目标的顶边碰到视口 90% 处 = ScrollTrigger 的 '0% 90%'；数对 [0, 0.9] 同义。纯函数。

type Edge = string | number

const edge = (value: Edge): string | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? `${value * 100}%` : null
  const v = value.trim()
  if (v === 'start') return '0%'
  if (v === 'center') return '50%'
  if (v === 'end') return '100%'
  if (/^-?\d*\.?\d+$/.test(v)) return `${Number(v) * 100}%`
  if (/^-?\d*\.?\d+(px|%)$/.test(v)) return v
  return null
}

/** 一条 motion 区间（'start 0.9' 或 [0, 0.9]）换成 ScrollTrigger 的位置串；认不出的写法给 null。 */
export function scrollTriggerPosition(intersection: string | readonly Edge[]): string | null {
  const parts = typeof intersection === 'string' ? intersection.trim().split(/\s+/) : [...intersection]
  if (parts.length !== 2) return null
  const target = edge(parts[0]!)
  const viewport = edge(parts[1]!)
  return target && viewport ? `${target} ${viewport}` : null
}
