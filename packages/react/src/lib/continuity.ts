// SPDX-License-Identifier: MIT
// 连续性（2026-12-06 用户定：状态变化时元素怎么过渡，靠注意力的惯性完成切换）的共用小件，规则写在文档站「基础 · 时长与动效 · 连续性」。
// 键盘触发的展开即时：Enter / Space 按下的展开、收起、切换不播过渡（Emil Kowalski：键盘操作一天几百次，动画只会让它显得慢）；
// 指针按下就恢复动画。做法是在宿主元素上挂 data-instant，CSS 对 [data-instant] 下的过渡写 none（theme/motion.css）。
import type { KeyboardEvent, PointerEvent } from 'react'

const KEYS = new Set(['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])

/**
 * Handlers that mark the host (the closest `selector` ancestor of the event target) as keyboard-driven, so its transitions are skipped.
 * 返回一对处理函数：键盘按下时给宿主（事件目标最近的 selector 祖先）挂 data-instant，指针按下时摘掉。
 */
export function keyboardInstant(selector: string) {
  const host = (target: EventTarget) => (target instanceof Element ? target.closest<HTMLElement>(selector) : null)
  return {
    onKeyDown(event: KeyboardEvent) {
      if (KEYS.has(event.key)) host(event.currentTarget)?.setAttribute('data-instant', '')
    },
    onPointerDown(event: PointerEvent) {
      host(event.currentTarget)?.removeAttribute('data-instant')
    },
  }
}

/** Runs both handlers, the caller's first; skips ours when the caller prevented the default. 先调调用方的，它 preventDefault 了就不再挂。 */
export function chain<E extends { defaultPrevented: boolean }>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void,
): (event: E) => void {
  return (event) => {
    theirs?.(event)
    if (!event.defaultPrevented) ours(event)
  }
}
