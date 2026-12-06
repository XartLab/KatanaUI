// SPDX-License-Identifier: MIT
// 减少动态效果的开关（用户 2026-12-06 定：支持跟随系统，但默认不减少）。三档：full（默认，不看系统）、reduce（减少）、system（跟系统的 prefers-reduced-motion）。
// CSS 侧在 tokens.css 的 data-motion 块：任意祖先上写 data-motion，往下继承，弹簧退化为 120ms 线性、位移乘 --k-motion 归零。
// JS 侧（motion/react 的弹簧、RollingText、跑马灯）用这里：<MotionPreference value> 同时写 data-motion、给 motion/react 配 MotionConfig.reducedMotion、
// 给 useMotionReduced() 提供上下文；没有 Provider 时 useMotionReduced 读根元素（<html>）上的 data-motion，都没有就是 full。
// 退化规则照 design/katana-console/project/motion.md §6 与 gamefeel.md §1：所有弹簧退化为 120ms 的透明度与位移，生命动效全关，功能一致。
import { MotionConfig } from 'motion/react'
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'

export type MotionPreferenceValue = 'full' | 'reduce' | 'system'

const MotionPreferenceContext = createContext<MotionPreferenceValue | null>(null)

/** motion/react 的 reducedMotion：full 不看系统（never），reduce 一律减少（always），system 跟系统（user）。纯函数。 */
export const reducedMotionOf = (value: MotionPreferenceValue): 'never' | 'always' | 'user' =>
  value === 'reduce' ? 'always' : value === 'system' ? 'user' : 'never'

const asValue = (raw: string | undefined | null): MotionPreferenceValue =>
  raw === 'reduce' || raw === 'system' ? raw : 'full'

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribeSystem = (notify: () => void) => {
  const query = globalThis.matchMedia?.(QUERY)
  query?.addEventListener('change', notify)
  return () => query?.removeEventListener('change', notify)
}
const systemNow = () => globalThis.matchMedia?.(QUERY).matches ?? false

const subscribeRoot = (notify: () => void) => {
  const root = globalThis.document?.documentElement
  if (!root || typeof MutationObserver === 'undefined') return () => {}
  const observer = new MutationObserver(notify)
  observer.observe(root, { attributes: true, attributeFilter: ['data-motion'] })
  return () => observer.disconnect()
}
const rootNow = (): MotionPreferenceValue => asValue(globalThis.document?.documentElement.dataset.motion)

/** 最近的 MotionPreference 的档；不在任何 MotionPreference 里是 null（OverlayPortal 用它把档带进 Portal）。 */
export const useMotionPreferenceValue = (): MotionPreferenceValue | null => useContext(MotionPreferenceContext)

/** 这一档在当前系统设置下算不算「减少」。纯函数。 */
export const isReduced = (value: MotionPreferenceValue, systemReduce: boolean): boolean =>
  value === 'reduce' || (value === 'system' && systemReduce)

/**
 * Whether motion is reduced here: the nearest MotionPreference, else data-motion on the root element, else full (not reduced).
 * 这里要不要减少动态效果：先看最近的 MotionPreference，没有就看根元素上的 data-motion，都没有是 full（不减少）。
 */
export function useMotionReduced(): boolean {
  const own = useContext(MotionPreferenceContext)
  const root = useSyncExternalStore(subscribeRoot, rootNow, () => 'full' as const)
  const system = useSyncExternalStore(subscribeSystem, systemNow, () => false)
  return isReduced(own ?? root, system)
}

export type MotionPreferenceProps = {
  /**
   * full (default): full motion, ignoring the system setting; reduce: reduced motion; system: follow prefers-reduced-motion.
   * full（默认）：完整动效，不看系统；reduce：减少；system：跟系统。
   */
  value?: MotionPreferenceValue
  /** The content that follows this preference. 跟这一档走的内容。 */
  children?: ReactNode
}

/**
 * Sets the reduced-motion preference for everything inside: writes data-motion (CSS), configures motion/react and feeds useMotionReduced.
 * 给里面所有件定「减少动态效果」：写 data-motion（CSS 读）、配 motion/react 的 MotionConfig、给 useMotionReduced 上下文。外面包一层 display: contents，不占排版。
 */
export function MotionPreference({ value = 'full', children }: MotionPreferenceProps) {
  return (
    <MotionPreferenceContext value={value}>
      <MotionConfig reducedMotion={reducedMotionOf(value)}>
        <div data-motion={value} data-slot="motion-preference" style={{ display: 'contents' }}>
          {children}
        </div>
      </MotionConfig>
    </MotionPreferenceContext>
  )
}
