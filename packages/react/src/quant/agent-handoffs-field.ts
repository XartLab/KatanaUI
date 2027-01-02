// SPDX-License-Identifier: MIT
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { MAX_DPR } from '../lib/canvas-runtime.ts'
import type { HandoffCursor, HandoffTimeline } from './agent-handoffs-model.ts'

type Dot = { x: number; y: number; ratio: number; distance: number }
type Band = { forward: boolean; dots: Dot[]; route: string }
type Palette = { out: string; back: string; future: string; light: string }

// 中心与 CSS 的 98% 网格、节点行对齐。沿两段直线、两个等半径四分圆和横段按弧长取点。
// 外轨增加半径，内轨减小半径，转弯处的点距与直线相同。
export function handoffBands(model: HandoffTimeline, width: number, height: number) {
  const compact = width < 480
  const cell = (width * 0.98) / Math.max(1, model.count)
  const mid = height * 0.568
  const pitch = compact ? 4.5 : 6
  return model.legs.map(({ from, to, density }): Band => {
    const forward = to > from
    const sign = forward ? 1 : -1
    const distance = Math.abs(to - from)
    const anchor = Math.min(20, cell * 0.18)
    const lead = width * 0.01 + (from + 0.5) * cell + anchor * sign
    const span = distance * cell - 2 * anchor
    const rise =
      (forward ? mid - 24 : height - mid - 20) *
      (0.32 + 0.68 * Math.min(1, distance / Math.max(1, (model.count - 1) * 0.75)))
    const corner = Math.min(22, span / 2, rise - 18)
    const lanes = Math.min(
      1 + Math.round(density * (compact ? 2 : 3)),
      Math.max(1, 1 + Math.floor((corner * 1.6) / pitch)),
    )
    const dots: Dot[] = []
    const route = from + '>' + to
    if (!(corner > 0)) return { forward, route, dots }
    const vertical = rise - corner - 16
    const horizontal = span - 2 * corner
    for (let lane = 0; lane < lanes; lane++) {
      const offset = (lane - (lanes - 1) / 2) * pitch
      const radius = corner + offset
      const bend = (Math.PI * radius) / 2
      const length = vertical * 2 + horizontal + 2 * bend
      const intervals = Math.max(1, Math.round(length / (pitch + 0.65)))
      for (let i = 0; i <= intervals; i++) {
        const ratio = i / intervals
        const distance = ratio * length
        const arc = Math.min(distance, length - distance)
        let x = -offset
        let y = 16 + arc
        if (arc >= vertical + bend) {
          x = corner + arc - vertical - bend
          y = rise + offset
        } else if (arc > vertical) {
          const angle = (arc - vertical) / radius
          x = corner - Math.cos(angle) * radius
          y = rise - corner + Math.sin(angle) * radius
        }
        dots.push({ x: lead + sign * (ratio > 0.5 ? span - x : x), y: mid - sign * y, ratio, distance })
      }
    }
    return { forward, route, dots }
  })
}

function renderBands(
  ctx: CanvasRenderingContext2D,
  bands: Band[],
  palette: Palette,
  cursor: HandoffCursor,
  runtime: number,
  reduced: boolean,
) {
  const active = bands[cursor.index]
  if (!active) return
  const drawn = new Set([active.route])
  const ink = (band: Band) => (band.forward ? palette.out : palette.back)
  // 多次往返仍共用一条路线，已走过的路径优先于未来步骤，同一条不叠加亮度。
  for (let i = cursor.index - 1; i >= 0; i--) background(i, true)
  for (let i = cursor.index + 1; i < bands.length; i++) background(i, false)
  function background(index: number, past: boolean) {
    const band = bands[index]
    if (drawn.has(band.route)) return
    drawn.add(band.route)
    ctx.fillStyle = past ? ink(band) : palette.future
    ctx.globalAlpha = past ? 0.43 : 0.23
    ctx.beginPath()
    for (const { x, y } of band.dots) {
      ctx.moveTo(x + 1.4, y)
      ctx.arc(x, y, past ? 1.4 : 1.1, 0, Math.PI * 2)
    }
    ctx.fill()
  }
  // 第一批点穿过弯道，接收方仍在处理时，后续小包沿原路径继续流动。
  const front = reduced ? 1 : Math.min(1, cursor.phase * 2.5)
  const travel = cursor.progress * runtime * 105
  for (const dot of active.dots) {
    const beyond = dot.ratio > front
    const head = front < 1 ? Math.max(0, 1 - Math.abs(front - dot.ratio) * 24) : 0
    const packet = reduced ? 0 : Math.max(0, Math.cos(((dot.distance - travel) * Math.PI) / 33)) ** 7
    const hot = beyond ? 0 : Math.max(packet * 0.68, head)
    ctx.fillStyle = beyond ? palette.future : hot > 0.73 ? palette.light : ink(active)
    ctx.globalAlpha = beyond ? 0.26 : 0.7 + 0.3 * hot
    ctx.beginPath()
    ctx.arc(dot.x, dot.y, beyond ? 1.1 : 1.5 + hot * 0.75, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function useHandoffField(ref: RefObject<HTMLCanvasElement | null>, model: HandoffTimeline, reduced: boolean) {
  const paint = useRef<(cursor: HandoffCursor) => void>(() => {})
  useLayoutEffect(() => {
    const canvas = ref.current
    if (!canvas || typeof CanvasRenderingContext2D === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let last: HandoffCursor | undefined
    let bands: Band[] = []
    let colors: Palette
    let resolution: MediaQueryList | undefined
    const draw = (cursor: HandoffCursor) => {
      last = cursor
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      renderBands(ctx, bands, colors, cursor, model.runtime, reduced)
    }
    const update = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const ratio = Math.min(MAX_DPR, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      const css = window.getComputedStyle(canvas)
      const color = (name: string) => css.getPropertyValue(name).trim() || css.color
      colors = {
        out: color('--k-ah-out'),
        back: color('--k-ah-back'),
        future: color('--k-content-secondary-foreground'),
        light: css.color,
      }
      bands = handoffBands(model, width, height)
      if (last) draw(last)
    }
    const watchRatio = () => {
      resolution?.removeEventListener('change', watchRatio)
      resolution = window.matchMedia?.('(resolution: ' + window.devicePixelRatio + 'dppx)')
      resolution?.addEventListener('change', watchRatio)
      update()
    }
    paint.current = draw
    const resize = new ResizeObserver(update)
    resize.observe(canvas)
    const theme = new MutationObserver(update)
    for (let ancestor: HTMLElement | null = canvas; ancestor; ancestor = ancestor.parentElement)
      theme.observe(ancestor, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    watchRatio()
    return () => {
      paint.current = () => {}
      resolution?.removeEventListener('change', watchRatio)
      resize.disconnect()
      theme.disconnect()
    }
  }, [ref, model, reduced])
  return paint
}
