// SPDX-License-Identifier: MIT
// 量 SVG 里文字的实际宽高（用户坐标单位）：Dimension 的截断留白、Leader 的标签框、ScaleBar 的刻度字间隔都按量到的数算，不按字数猜。
// 在 layout effect 里量（画到屏上之前），字体加载完再量一次。量不到（服务端、没有 getBBox 的环境）时用 estimateTextBox，只当首帧的占位。
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

export type TextBox = { width: number; height: number }

/** 量不到时的估算：拉丁字与数字按 0.62em，CJK 与全角按 1em，行高 1.3em。区段端点写 \u 转义：字面字形大半生僻，混在源码里会冒充正文的字被截图字体对账误报。 */
export function estimateTextBox(text: string, fontSize = 11): TextBox {
  let em = 0
  for (const ch of text)
    em += /[\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7AF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/u.test(ch) ? 1 : 0.62
  return { width: em * fontSize, height: fontSize * 1.3 }
}

/**
 * 量 root 里所有 `text[data-measure]` 的宽高，按 data-measure 的值做键。key 变了（文字变了）重量。
 * 没量到的键不在返回的表里，调用方用 estimateTextBox 兜底。
 */
export function useTextBoxes(root: RefObject<SVGGElement | null>, key: string): ReadonlyMap<string, TextBox> {
  const [boxes, setBoxes] = useState<ReadonlyMap<string, TextBox>>(new Map())
  useIsomorphicLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const read = () => {
      const next = new Map<string, TextBox>()
      for (const text of node.querySelectorAll<SVGTextElement>('text[data-measure]')) {
        if (typeof text.getBBox !== 'function') continue
        const box = text.getBBox()
        next.set(text.dataset.measure!, { width: box.width, height: box.height })
      }
      setBoxes((previous) => (same(previous, next) ? previous : next))
    }
    read()
    let live = true
    const again = () => live && read()
    const fonts = typeof document === 'undefined' ? undefined : document.fonts
    fonts?.addEventListener('loadingdone', again)
    void fonts?.ready.then(again)
    return () => {
      live = false
      fonts?.removeEventListener('loadingdone', again)
    }
  }, [root, key])
  return boxes
}

function same(a: ReadonlyMap<string, TextBox>, b: ReadonlyMap<string, TextBox>): boolean {
  if (a.size !== b.size) return false
  for (const [k, v] of a) {
    const w = b.get(k)
    if (!w || w.width !== v.width || w.height !== v.height) return false
  }
  return true
}

/** 量到的优先，量不到用估算。 */
export const boxOf = (boxes: ReadonlyMap<string, TextBox>, id: string, text: string): TextBox =>
  boxes.get(id) ?? estimateTextBox(text)

/** 缺值（null、undefined、空串）画成「—」，同 Lcd。 */
export const shownText = (text: string | null | undefined): string =>
  text === null || text === undefined || text === '' ? '—' : text
