// SPDX-License-Identifier: MIT
// 选区只在松手时提交，拖动过程中给柱子预览，避免外部表格在每一帧重算。
import { useRef, useState, type HTMLAttributes, type PointerEvent } from 'react'
import { scrubIndexAt, scrubKey } from '../lib/use-scrubber.ts'
import type { BrushWindow } from '../lib/chart/brush-model.ts'

/** 与 DistributionBars 的 bins.brush 配套，返回每一档的事件和选中状态。下标左闭右开，null 表示不限制。 */
export function useDistributionBrush(
  bins: readonly { key: string }[],
  value: BrushWindow | null,
  onValueChange: (value: BrushWindow | null) => void,
) {
  const [preview, setPreview] = useState<BrushWindow | null>(null)
  const anchor = useRef<{ keys: string; index: number } | null>(null)
  const drag = useRef<{ pointer: number; start: number; keys: string } | null>(null)
  const active = preview ?? value
  const range = (from: number, to: number): BrushWindow => [Math.min(from, to), Math.max(from, to) + 1]
  const commit = (next: BrushWindow) =>
    onValueChange(value && value[0] === next[0] && value[1] === next[1] ? null : next)
  const cancel = () => {
    drag.current = null
    setPreview(null)
  }
  const keys = JSON.stringify(bins.map((b) => b.key))
  function move(e: PointerEvent<HTMLDivElement>, end = false) {
    const state = drag.current
    if (!state || state.pointer !== e.pointerId) return
    if (state.keys !== keys) return cancel()
    const plot = e.currentTarget.parentElement!
    const { width, left } = plot.getBoundingClientRect()
    const gap = parseFloat(getComputedStyle(plot).columnGap) || 0
    const index = scrubIndexAt(e.clientX - left + gap / 2, width + gap, bins.length, 'band')
    if (index === null) return cancel()
    const next = range(state.start, index)
    if (!end) return setPreview((prev) => (prev && prev[0] === next[0] && prev[1] === next[1] ? prev : next))
    cancel()
    commit(next)
  }
  return (index: number): HTMLAttributes<HTMLDivElement> => ({
    role: 'button',
    'aria-pressed': !!active && index >= active[0] && index < active[1],
    onClick: (e) => {
      if (!e.detail) commit([index, index + 1])
    },
    onPointerDown(e) {
      if (e.button !== 0 || !e.isPrimary) return
      e.currentTarget.setPointerCapture(e.pointerId)
      const start = e.shiftKey && anchor.current?.keys === keys ? anchor.current.index : index
      anchor.current = { keys, index: start }
      drag.current = { start, pointer: e.pointerId, keys }
      setPreview(range(start, index))
    },
    onPointerMove: (e) => move(e),
    onPointerUp: (e) => move(e, true),
    onLostPointerCapture: cancel,
    onPointerCancel: cancel,
    onKeyDownCapture(e) {
      if (e.key === 'Escape' && (active || drag.current)) {
        e.preventDefault()
        e.stopPropagation()
        cancel()
        anchor.current = null
        onValueChange(null)
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        anchor.current = { keys, index }
        commit([index, index + 1])
      } else {
        const next = scrubKey(index, bins.length, e.key, false)
        if (next == null) return
        if (e.shiftKey) {
          if (anchor.current?.keys !== keys) anchor.current = { keys, index }
          onValueChange(range(anchor.current.index, next))
        } else anchor.current = { keys, index: next }
      }
    },
  })
}
