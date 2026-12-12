// SPDX-License-Identifier: MIT
// 减少动态效果（#409）：驱动层替各引擎统一判断。规则与 lib/motion-preference.tsx 一致：最近的 data-motion 祖先（MotionPreference 写的、
// 或根元素上的）定档，full 不减少、reduce 减少、system 跟系统；都没有是 full。减少时各引擎的动画直接落到终态。
import { isReduced, type MotionPreferenceValue } from '../motion-preference.tsx'

const QUERY = '(prefers-reduced-motion: reduce)'

const valueAt = (element: Element | null | undefined): MotionPreferenceValue => {
  const raw = element?.closest('[data-motion]')?.getAttribute('data-motion')
  return raw === 'reduce' || raw === 'system' ? raw : 'full'
}

/** 这个元素这里要不要减少动态效果。 */
export function reducedAt(element: Element | null | undefined): boolean {
  return isReduced(valueAt(element), globalThis.matchMedia?.(QUERY).matches ?? false)
}
