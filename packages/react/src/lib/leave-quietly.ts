// SPDX-License-Identifier: MIT
// 带 layoutId 的滑块随整块界面一起拆掉时，不量它的位置。
// Motion 在滑块卸载时会先记下它在哪，好让下一个同 layoutId 的滑块从那里滑过来。换选中项时要这样；
// 整组都拆了就没有下一个，但那时 React 正在删 DOM，量一次就逼浏览器把整页重算一遍（切页时每组一次）。
import { useLayoutEffect, type RefObject } from 'react'
import { visualElementStore } from 'motion/react'

/** Motion 15 投影节点上用到的几样；它的类型没有从包里导出。 */
type Node = {
  willUpdate?: unknown
  options: { layoutId?: string }
  root?: { sharedNodes?: Map<string, { members: unknown[] }>; stacksChanged?: number }
}

/** 放在滑块所在的那一组上：组卸载时（React 先跑组的清理，再拆里面的滑块）让滑块安静地走。换选中项不受影响。 */
export function useLeaveQuietly(pill: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    // 严格模式会先清理再装一遍：同一个滑块还在，把盖住的方法放回来。
    const back = nodeOf(pill.current)
    if (back) delete back.willUpdate
    return () => {
      // oxlint-disable-next-line react/exhaustive-deps -- 换选中项会换一个滑块，要的就是卸载那一刻的那个
      const node = nodeOf(pill.current)
      if (!node) return
      // 盖在这个实例上，不动 Motion 的原型；它马上就被拆掉。
      node.willUpdate = () => {}
      queueMicrotask(() => release(node))
    }
  }, [pill])
}

/** Motion 量完那一次会顺带清掉没有成员的组；这里没量，就自己清这一个，不然它一直拿着拆掉的滑块。 */
function release({ root, options }: Node): void {
  const id = options.layoutId
  if (id === undefined || root?.sharedNodes?.get(id)?.members.length !== 0) return
  root.sharedNodes.delete(id)
  root.stacksChanged = (root.stacksChanged ?? 0) + 1
}

function nodeOf(el: HTMLElement | null): Node | undefined {
  return el ? (visualElementStore.get(el)?.projection as unknown as Node | undefined) : undefined
}
