// SPDX-License-Identifier: MIT
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import {
  nearestSwarmDot,
  nextSwarmDot,
  normalizedRange,
  selectedItems,
  type BeeswarmDatum,
  type SwarmLayout,
  type SwarmRange,
} from './beeswarm-model.ts'

export type SwarmInteraction = {
  brush?: SwarmRange | null
  defaultBrush?: SwarmRange | null
  onBrushChange?: (range: [number, number] | null, selected: BeeswarmDatum[]) => void
  hiddenCategories?: readonly string[]
  defaultHiddenCategories?: readonly string[]
  onHiddenCategoriesChange?: (keys: string[]) => void
  selectedId?: string | null
  onSelect?: (item: BeeswarmDatum) => void
}

type Drag = { id: number; start: number; last: number; brushing: boolean; previous: SwarmRange | null }
type PointEvent = PointerEvent<HTMLDivElement>

export function useSwarmControls(
  layout: SwarmLayout,
  metric: string,
  interaction: SwarmInteraction,
  poses: RefObject<ReadonlyMap<string, { x: number; y: number }>>,
) {
  const [local, setLocal] = useState<SwarmRange | null>(interaction.defaultBrush ?? null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  const anchor = useRef<number | null>(null)
  const metricRef = useRef(metric)
  const brush = normalizedRange(interaction.brush === undefined ? local : interaction.brush)
  const active = layout.dots.find((dot) => dot.item.id === activeId)

  function select(range: SwarmRange | null) {
    const next = normalizedRange(range)
    if (interaction.brush === undefined) setLocal(next)
    interaction.onBrushChange?.(next, selectedItems(layout.dots, next))
  }

  function reset() {
    drag.current = null
    anchor.current = null
    setDragging(false)
    setActiveId(null)
    select(null)
  }

  useEffect(() => {
    if (metricRef.current !== metric) {
      metricRef.current = metric
      reset()
    }
    if (!brush) anchor.current = null
  })

  function pointAt(event: PointEvent) {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) * layout.width) / (box.width || layout.width)
    const y = ((event.clientY - box.top) * layout.height) / (box.height || layout.height)
    return { x, y }
  }

  function onPointerDown(event: PointEvent) {
    if (event.button !== 0 || drag.current || !layout.dots.length) return
    const { x } = pointAt(event)
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    anchor.current = null
    drag.current = { id: event.pointerId, start: x, last: x, brushing: false, previous: brush }
  }

  function updateDrag(d: Drag, x: number) {
    if ((!d.brushing && Math.abs(x - d.start) < 4) || d.last === x) return
    d.brushing = true
    d.last = x
    setDragging(true)
    setActiveId(null)
    select([layout.valueAt(d.start), layout.valueAt(x)])
  }

  function onPointerMove(event: PointEvent) {
    const { x, y } = pointAt(event)
    const d = drag.current
    if (d) {
      if (event.pointerId === d.id) updateDrag(d, x)
    } else if (event.pointerType !== 'touch') {
      setActiveId(nearestSwarmDot(layout.dots, x, y, poses.current)?.item.id ?? null)
    }
  }

  function onPointerUp(event: PointEvent) {
    const d = drag.current
    if (!d || event.pointerId !== d.id) return
    const { x, y } = pointAt(event)
    updateDrag(d, x)
    drag.current = null
    setDragging(false)
    if (d.brushing) return
    const dot = nearestSwarmDot(layout.dots, x, y, poses.current)
    if (!dot) reset()
    else {
      setActiveId(dot.item.id)
      interaction.onSelect?.(dot.item)
    }
  }

  function cancel(event: PointEvent) {
    const d = drag.current
    if (!d || event.pointerId !== d.id) return
    if (d.brushing) select(d.previous)
    drag.current = null
    setDragging(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      reset()
      return
    }
    if ((event.key === 'Enter' || event.key === ' ') && active && interaction.onSelect) {
      event.preventDefault()
      interaction.onSelect(active.item)
      return
    }
    const next = nextSwarmDot(layout, activeId, event.key)
    if (!next) return
    event.preventDefault()
    if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      anchor.current ??= active?.value ?? next.value
      select([anchor.current, next.value])
    } else anchor.current = null
    setActiveId(next.item.id)
  }

  return {
    brush,
    active,
    dragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onPointerLeave(event: PointEvent) {
        if (event.pointerType !== 'touch' && !drag.current) setActiveId(null)
      },
      onDoubleClick: reset,
      onKeyDown,
      onFocus() {
        if (!drag.current) setActiveId(interaction.selectedId ?? layout.dots[0]?.item.id ?? null)
      },
      onBlur() {
        setActiveId(null)
        anchor.current = null
      },
    },
  }
}
