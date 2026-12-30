// SPDX-License-Identifier: MIT
// 单个元素的「真被截断时补 title」（#485）：跟 truncation-title.ts 同一个判断（isTruncated），不靠应用装全局委托。
// 每次渲染后量一次，元素尺寸变了（容器变窄）再量；放得下就摘掉 title，免得没截断的字也冒提示。全文取元素的 textContent。
import { useLayoutEffect, useRef } from 'react'
import { isTruncated } from './truncation-title.ts'

/** Sets or clears the element's title so it carries the full text only while the text is cut with an ellipsis. */
export function markTruncated(el: HTMLElement): void {
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
  const cut = isTruncated({
    textOverflow: getComputedStyle(el).textOverflow,
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
  })
  if (cut && text) el.title = text
  else el.removeAttribute('title')
}

/** Ref for an ellipsis element: its title is the full text while (and only while) it is truncated. */
export function useTitleWhenTruncated<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    if (ref.current) markTruncated(ref.current)
  })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => markTruncated(el))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}
