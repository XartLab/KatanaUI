// SPDX-License-Identifier: MIT
// 图标按钮展开成菜单（morph，连续性 2026-12-06）：菜单第一帧落在触发按钮上，大小、圆角都跟按钮一样，再长成菜单；收起时缩回按钮。
// 照 Liquid Glass 的菜单按钮（用户举的例子）：按钮不是「弹出了一块」，而是自己变成了菜单。CSS 在 theme/continuity.css（kc-morph-in / out）。
// 这里只做两件事：量出按钮相对菜单的位移、缩放、圆角写成变量；菜单开着（含收起的那段）时给按钮挂 data-morph-source 让它透明。
// 量菜单用 Radix 的定位外壳（content 的父元素）：它不带动画，尺寸就是菜单的静止尺寸；外壳的 style 一变（定位好了）就重量一次，
// MutationObserver 的回调在这次提交之后、下一帧绘制之前跑，第一帧画出来时变量已经在了。
import { useCallback, useLayoutEffect, useState, type RefCallback } from 'react'

export type MorphVars = { x: number; y: number; sx: number; sy: number; rx: number; ry: number }

/** Where the trigger sits in the menu's own coordinates, as a translate + scale from the menu's top-left, plus the corner radius that undoes the scale. 纯函数。 */
export function morphVars(trigger: DOMRectReadOnly, menu: DOMRectReadOnly, radius: number): MorphVars {
  const sx = menu.width > 0 ? trigger.width / menu.width : 1
  const sy = menu.height > 0 ? trigger.height / menu.height : 1
  return {
    x: trigger.left - menu.left,
    y: trigger.top - menu.top,
    sx,
    sy,
    rx: sx > 0 ? radius / sx : radius,
    ry: sy > 0 ? radius / sy : radius,
  }
}

const triggerOf = (content: HTMLElement) =>
  content.id ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(content.id)}"]`) : null

/**
 * Morph a Radix menu out of its trigger: returns a ref for the content and the sideOffset that lays the menu over the trigger.
 * 返回给内容的 ref 和让菜单盖住按钮的 sideOffset（负的按钮高度：菜单的上沿对齐按钮的上沿，翻到上方时下沿对齐下沿）。
 */
export function useTriggerMorph(enabled: boolean): { ref: RefCallback<HTMLElement>; sideOffset: number | undefined } {
  const [content, setContent] = useState<HTMLElement | null>(null)
  const [lift, setLift] = useState<number | undefined>(undefined)
  // 内容挂上的那一刻量按钮高：菜单要往回压这么多才盖住按钮（在 ref 回调里记，提交前就有，Radix 定位时用上）。
  const ref = useCallback((node: HTMLElement | null) => {
    setContent(node)
    const trigger = node ? triggerOf(node) : null
    if (trigger) setLift(-trigger.getBoundingClientRect().height)
  }, [])
  useLayoutEffect(() => {
    if (!enabled || !content) return
    const trigger = triggerOf(content)
    if (!trigger) return
    trigger.setAttribute('data-morph-source', '')
    const shell = content.parentElement ?? content
    const place = () => {
      const radius = Number.parseFloat(getComputedStyle(trigger).borderTopLeftRadius) || 0
      const v = morphVars(trigger.getBoundingClientRect(), shell.getBoundingClientRect(), radius)
      content.style.setProperty('--k-morph-x', `${v.x}px`)
      content.style.setProperty('--k-morph-y', `${v.y}px`)
      content.style.setProperty('--k-morph-sx', String(v.sx))
      content.style.setProperty('--k-morph-sy', String(v.sy))
      content.style.setProperty('--k-morph-rx', `${v.rx}px`)
      content.style.setProperty('--k-morph-ry', `${v.ry}px`)
    }
    place()
    const moves = new MutationObserver(place)
    moves.observe(shell, { attributes: true, attributeFilter: ['style'] })
    return () => {
      moves.disconnect()
      // 菜单卸载（收起动画放完）时按钮才回来，正好接上缩回原位的那一帧。
      trigger.removeAttribute('data-morph-source')
    }
  }, [enabled, content])
  return { ref, sideOffset: enabled ? lift : undefined }
}
