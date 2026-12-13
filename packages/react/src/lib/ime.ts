// SPDX-License-Identifier: MIT
/**
 * 输入法组字判断的唯一实现：回车（选字）、Esc（取消候选词）、方向键、退格在组字时是输入法的，不是我们的。
 * Safari 上屏的那一下 keydown 已不是 isComposing、keyCode 仍是 229，两个都要判。
 * 接受 React 合成事件（读 nativeEvent）、原生事件与只带这几个字段的对象；`ime.guard.test.ts` 扫源码，不许再手写。
 */
export type ImeKeyEventLike = {
  isComposing?: boolean
  keyCode?: number
  nativeEvent?: { isComposing?: boolean; keyCode?: number }
}

export const IME_KEY_CODE = 229

export function isImeKey(event: ImeKeyEventLike): boolean {
  const native = event.nativeEvent
  if (native?.isComposing ?? event.isComposing) return true
  return (event.keyCode ?? native?.keyCode) === IME_KEY_CODE
}
