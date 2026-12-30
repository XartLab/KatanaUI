// SPDX-License-Identifier: MIT
// 带 layoutId 的滑块随整块界面一起拆掉时，不量它的位置。
// Motion 在滑块卸载时会先记下它在哪，好让下一个同 layoutId 的滑块从那里滑过来。换选中项时要这样；
// 整组都拆了就没有下一个，但那时 React 正在删 DOM，量一次就逼浏览器把整页重算一遍（切页时每组一次）。
import { useLayoutEffect, type RefObject } from 'react'
import { visualElementStore } from 'motion/react'

/** Motion 投影节点上用到的那一个方法；它的类型没有从包里导出。 */
type Measured = { willUpdate?: unknown }

/** 放在滑块所在的那一组上：组卸载时（React 先跑组的清理，再拆里面的滑块）让滑块安静地走。换选中项不受影响。 */
export function useLeaveQuietly(pill: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    // 严格模式会先清理再装一遍：同一个滑块还在，把盖住的方法放回来。
    const back = nodeOf(pill.current)
    if (back) delete back.willUpdate
    return () => {
      // oxlint-disable-next-line react/exhaustive-deps -- 换选中项会换一个滑块，要的就是卸载那一刻的那个
      const node = nodeOf(pill.current)
      // 盖在这个实例上，不动 Motion 的原型；它马上就被拆掉。
      if (node) node.willUpdate = () => {}
    }
  }, [pill])
}

function nodeOf(el: HTMLElement | null): Measured | undefined {
  return el ? (visualElementStore.get(el)?.projection as Measured | undefined) : undefined
}
