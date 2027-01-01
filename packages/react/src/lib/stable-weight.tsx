// SPDX-License-Identifier: MIT
// 选中变粗不变宽：页签、导航、筛选这类「选中项加粗」的件，字重一变字宽跟着变，每次切换都会把后面的选项推开，点的那项自己也会挪。
// 出处：kubai（@kubai087）《999 个小技巧》第 028 期「标签与导航」：每项按加粗后的宽度占位，文字本身随状态变。
// 做法：文字外包一层，层上的伪元素用 attr(data-label) 复写一份粗体字，visibility:hidden、高度 0，只用来撑宽；
// 伪元素不进 DOM 文本、读屏读不到（visibility:hidden 不进无障碍树），textContent 与 getByText 都还是原来的字，不会变成「甲甲」。
// 宽度就是 reserve([常规宽, 加粗宽])，不用量字、不依赖字体；文字之外的子节点（图标）原样放过。算术部分见 lib/room.ts，视觉上由组件截图守着。
import { Children, type ReactNode } from 'react'

/** 把子节点里的文字换成「真字 + 伪元素里的不可见粗体字」；其他子节点原样返回。 */
export function stableWeight(children: ReactNode, boldClass = 'after:font-medium'): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child !== 'string' && typeof child !== 'number') return child
    const label = String(child)
    return (
      <span
        data-label={label}
        className={`inline-flex min-w-0 max-w-full flex-col after:invisible after:block after:h-0 after:overflow-hidden after:content-[attr(data-label)] ${boldClass}`}
      >
        <span className="truncate -my-[2px] py-[2px]">{label}</span>
      </span>
    )
  })
}
