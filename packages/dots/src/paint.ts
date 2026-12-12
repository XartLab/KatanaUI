// SPDX-License-Identifier: MIT
// 画一帧：每个点按设备像素取整，方点边缘落在整像素上，不糊。不碰 React，也不读 DOM（颜色由调用方先解析好）。
import type { DotLattice, DotShape } from './model.ts'

export type DotLook = {
  shape: DotShape
  /** 不亮的点的不透明度，0 就不画。 */
  ghost: number
  /** 亮度映射到不透明度还是点的大小。 */
  render: 'alpha' | 'size'
  /** 点边（CSS 像素）。 */
  size: number
  /** 辉光 0 到 1：亮过一半的点加一圈同色的模糊。 */
  glow: number
  /** 扫描线 0 到 1：每三条设备像素压暗一条。 */
  scanlines?: number
  /** 亮点芯偏白 0 到 1。 */
  core?: number
}

const coreCache = new Map<string, string>()
/** 把解析好的 rgb() 颜色往白偏 k（0 到 1）；认不出的格式原样返回。 */
export function towardWhite(color: string, k: number): string {
  const key = `${color}|${k}`
  const hit = coreCache.get(key)
  if (hit) return hit
  const m = /rgba?\(([^)]+)\)/.exec(color)
  let out = color
  if (m) {
    const [r, g, b] = m[1].split(/[\s,/]+/).map(Number)
    if ([r, g, b].every(Number.isFinite)) {
      const mix = (x: number) => Math.round(x + (255 - x) * k)
      out = `rgb(${mix(r)} ${mix(g)} ${mix(b)})`
    }
  }
  if (coreCache.size > 256) coreCache.clear()
  coreCache.set(key, out)
  return out
}

/**
 * 画一帧。ink 是单色；palette（两个以上解析好的颜色）给了就按亮度从低到高取色；
 * hueAt 给了，返回 1 起的格子用 colors 里对应的颜色（涨跌、状态）。
 * valueAt(i) 返回第 i 格（与 lattice.cells 同序）的亮度 0 到 1。
 */
export function paintLattice(
  ctx: CanvasRenderingContext2D,
  lattice: DotLattice,
  ratio: number,
  ink: string,
  look: DotLook,
  valueAt: (index: number) => number,
  palette: readonly string[] = [],
  hueAt?: (index: number) => number,
  colors: readonly string[] = [],
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  const full = Math.max(1, Math.round(look.size * ratio))
  const ghost = Math.min(1, Math.max(0, look.ghost))
  const glow = Math.min(1, Math.max(0, look.glow)) * full * 1.6
  const core = Math.min(1, Math.max(0, look.core ?? 0))
  // hue 1 起取 colors；0 是主色（给了 palette 就按亮度取）。
  const colorFor = (v: number, hue: number) =>
    hue > 0 && colors[hue - 1]
      ? colors[hue - 1]
      : palette.length > 1
        ? palette[Math.round(v * (palette.length - 1))]
        : ink
  for (let i = 0; i < lattice.cells.length; i++) {
    const cell = lattice.cells[i]
    const v = valueAt(i)
    const cx = cell.x * ratio
    const cy = cell.y * ratio
    const hue = hueAt ? hueAt(i) : 0
    const lit = colorFor(v, hue)
    if (look.render === 'size') {
      if (ghost > 0) {
        ctx.shadowBlur = 0
        ctx.globalAlpha = ghost
        ctx.fillStyle = ctx.strokeStyle = hue > 0 ? lit : palette.length > 1 ? palette[0] : ink
        drawDot(ctx, look.shape, cx, cy, full)
      }
      const side = Math.round(full * v)
      // 不足一个设备像素的点不画：会变成一层雾。
      if (side < 1) continue
      ctx.globalAlpha = 1
      ctx.fillStyle = ctx.strokeStyle = lit
      setGlow(ctx, glow, v, lit)
      drawDot(ctx, look.shape, cx, cy, side)
    } else {
      const alpha = ghost + (1 - ghost) * v
      if (alpha < 0.02) continue
      ctx.globalAlpha = alpha
      ctx.fillStyle = ctx.strokeStyle = lit
      setGlow(ctx, glow, v, lit)
      drawDot(ctx, look.shape, cx, cy, full)
      // 亮点芯：亮过 0.55 的点中间再画一个约一半大、偏白的芯（不带辉光）。
      if (core > 0 && v > 0.55 && full >= 3) {
        ctx.shadowBlur = 0
        ctx.globalAlpha = Math.min(1, (v - 0.55) / 0.45) * core
        ctx.fillStyle = ctx.strokeStyle = towardWhite(lit, 0.65)
        drawDot(ctx, look.shape, cx, cy, Math.max(1, Math.round(full * 0.5)))
      }
    }
  }
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
  const scan = Math.min(1, Math.max(0, look.scanlines ?? 0))
  if (scan > 0) {
    // 擦掉一部分像素（destination-out），透明底上也成立，底板的颜色会透出来。
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = `rgb(0 0 0 / ${scan})`
    const step = Math.max(2, Math.round(ratio * 1.5))
    for (let y = 0; y < ctx.canvas.height; y += step * 2) ctx.fillRect(0, y, ctx.canvas.width, step)
    ctx.globalCompositeOperation = 'source-over'
  }
}

function setGlow(ctx: CanvasRenderingContext2D, glow: number, v: number, color: string) {
  if (glow > 0 && v > 0.5) {
    ctx.shadowBlur = glow * v
    ctx.shadowColor = color
  } else if (ctx.shadowBlur) ctx.shadowBlur = 0
}

export function drawDot(ctx: CanvasRenderingContext2D, shape: DotShape, cx: number, cy: number, side: number): void {
  const x0 = Math.round(cx - side / 2)
  const y0 = Math.round(cy - side / 2)
  const thin = Math.max(1, Math.round(side / 3))
  switch (shape) {
    case 'square':
      ctx.fillRect(x0, y0, side, side)
      return
    case 'round':
      ctx.beginPath()
      ctx.arc(x0 + side / 2, y0 + side / 2, side / 2, 0, Math.PI * 2)
      ctx.fill()
      return
    case 'diamond':
      ctx.beginPath()
      ctx.moveTo(x0 + side / 2, y0)
      ctx.lineTo(x0 + side, y0 + side / 2)
      ctx.lineTo(x0 + side / 2, y0 + side)
      ctx.lineTo(x0, y0 + side / 2)
      ctx.closePath()
      ctx.fill()
      return
    case 'plus': {
      const offset = Math.round((side - thin) / 2)
      ctx.fillRect(x0, y0 + offset, side, thin)
      ctx.fillRect(x0 + offset, y0, thin, side)
      return
    }
    case 'cross':
      ctx.lineWidth = thin
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + side, y0 + side)
      ctx.moveTo(x0 + side, y0)
      ctx.lineTo(x0, y0 + side)
      ctx.stroke()
      return
    case 'ring': {
      const line = Math.max(1, Math.round(side / 4))
      ctx.fillRect(x0, y0, side, line)
      ctx.fillRect(x0, y0 + side - line, side, line)
      ctx.fillRect(x0, y0 + line, line, side - 2 * line)
      ctx.fillRect(x0 + side - line, y0 + line, line, side - 2 * line)
      return
    }
    case 'tick':
      ctx.fillRect(x0 + Math.round((side - thin) / 2), y0, thin, side)
      return
    case 'dash':
      ctx.fillRect(x0, y0 + Math.round((side - thin) / 2), side, thin)
      return
  }
}
