// SPDX-License-Identifier: MIT
// 切片叠层 SliceStack（#470）：俯视像素切片从下往上叠，转个角度就有体积；explode 把层拉开给人看结构。
// prepareSlices 把切片按调色板与层明暗预先画成离屏画布；drawSliceStack / drawSliceShadow 画到任意 2D 画布上，
// 风场草地那类场景在自己的帧回调里调它。组件 SliceStack 是静态的：属性变了重画一次。
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import {
  fillCopies,
  sliceLayerOffset,
  layerShade,
  sliceSize,
  transparentCell,
  type SliceLayer,
  type SlicePose,
} from '../../lib/slice-model.ts'
import { MAX_DPR, resolveCssColors, type Rgb } from '../shared.ts'

export type { SliceLayer, SlicePose }

export interface PreparedSlices {
  layers: HTMLCanvasElement[]
  /** 每层的轮廓（外缘一圈像素），拆层时叠上去，让每一片看得出是一片。 */
  outlines: HTMLCanvasElement[]
  /** 所有层叠在一起的剪影（黑），画影子用。 */
  silhouette: HTMLCanvasElement
  width: number
  height: number
}

const GREY: Rgb = [128, 128, 128]

/** 按调色板（CSS 颜色或自定义属性名）把切片画成离屏画布；颜色从 host 上解析。 */
export function prepareSlices(
  layers: readonly SliceLayer[],
  palette: Readonly<Record<string, string>>,
  host: HTMLElement = document.documentElement,
  outline = '--k-content-secondary-foreground',
): PreparedSlices {
  const keys = Object.keys(palette)
  const rgb = resolveCssColors([...keys.map((k) => palette[k]!), outline], host, [
    ...keys.map(() => GREY),
    [220, 220, 220],
  ])
  const color = new Map(keys.map((k, i) => [k, rgb[i]!]))
  const edge = rgb[keys.length]!
  const { width, height } = sliceSize(layers)
  const canvas = () =>
    Object.assign(document.createElement('canvas'), { width: Math.max(1, width), height: Math.max(1, height) })
  const silhouette = canvas()
  const shadow = silhouette.getContext('2d')!.createImageData(silhouette.width, silhouette.height)
  const out = layers.map((layer, i) => {
    const c = canvas()
    const image = c.getContext('2d')!.createImageData(c.width, c.height)
    const shade = layerShade(i, layers.length)
    layer.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x]
        if (transparentCell(ch)) continue
        const [r, g, b] = color.get(ch!) ?? GREY
        const k = (y * c.width + x) * 4
        image.data.set([r * shade, g * shade, b * shade, 255], k)
        shadow.data[k + 3] = 255
      }
    })
    c.getContext('2d')!.putImageData(image, 0, 0)
    return c
  })
  silhouette.getContext('2d')!.putImageData(shadow, 0, 0)
  const filled = (layer: SliceLayer, x: number, y: number) => !transparentCell(layer[y]?.[x])
  const outlines = layers.map((layer) => {
    const c = canvas()
    const image = c.getContext('2d')!.createImageData(c.width, c.height)
    for (let y = 0; y < c.height; y += 1)
      for (let x = 0; x < c.width; x += 1)
        if (
          filled(layer, x, y) &&
          !(filled(layer, x - 1, y) && filled(layer, x + 1, y) && filled(layer, x, y - 1) && filled(layer, x, y + 1))
        )
          image.data.set([...edge, 255], (y * c.width + x) * 4)
    c.getContext('2d')!.putImageData(image, 0, 0)
    return c
  })
  return { layers: out, outlines, silhouette, width, height }
}

function blit(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  prepared: PreparedSlices,
  pose: SlicePose,
  x: number,
  y: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(pose.angle)
  const w = prepared.width * pose.scale
  const h = prepared.height * pose.scale
  ctx.drawImage(source, -w / 2, -h / 2, w, h)
  ctx.restore()
}

/** 在 at（落点，CSS px）画整叠：从下往上，每层画 fillCopies 份填缝。 */
export function drawSliceStack(
  ctx: CanvasRenderingContext2D,
  prepared: PreparedSlices,
  pose: SlicePose,
  at: readonly [number, number],
) {
  ctx.imageSmoothingEnabled = false
  const copies = fillCopies(pose)
  const spacing = pose.spacing ?? pose.scale
  const explode = pose.explode ?? 0
  prepared.layers.forEach((layer, i) => {
    const y = at[1] + sliceLayerOffset(i, pose)
    for (let c = 0; c < copies; c += 1) blit(ctx, layer, prepared, pose, at[0], y + (c * spacing) / copies)
    if (explode > 0) {
      ctx.save()
      ctx.globalAlpha = Math.min(1, explode * 1.5)
      blit(ctx, prepared.outlines[i]!, prepared, pose, at[0], y)
      ctx.restore()
    }
  })
}

/** 在落点画剪影影子（不随 lift 抬高），透明度 alpha。 */
export function drawSliceShadow(
  ctx: CanvasRenderingContext2D,
  prepared: PreparedSlices,
  pose: SlicePose,
  at: readonly [number, number],
  alpha: number,
) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.imageSmoothingEnabled = false
  blit(ctx, prepared.silhouette, prepared, pose, at[0], at[1])
  ctx.restore()
}

export interface SliceStackProps {
  /** Slices from bottom to top; each is rows of characters, `.` or space is empty. */
  layers: readonly SliceLayer[]
  /** Character → CSS colour or custom property name. */
  palette: Readonly<Record<string, string>>
  /** The pose: `angle` facing in radians (0 points right), `scale` CSS px per pixel, `explode` 0 stacked to 1 fully pulled apart, `explodeGap` extra px between layers when fully exploded (defaults to 4 × scale). */
  pose?: { angle?: number; scale?: number; explode?: number; explodeGap?: number }
  /** `shadow` (default) draws a soft silhouette shadow under the stack; `flat` does not. */
  variant?: 'shadow' | 'flat'
  /** Extra classes for the canvas. */
  className?: string
  /** Inline styles merged over the computed canvas size. */
  style?: CSSProperties
  /** Accessible name; without it the drawing is decorative. */
  label?: string
}

export const SliceStack = ({ className, label, layers, palette, pose, variant = 'shadow', style }: SliceStackProps) => {
  const { angle = 0, explode = 0, explodeGap, scale = 4 } = pose ?? {}
  const shadow = variant === 'shadow'
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteKey = JSON.stringify(palette)
  const { width, height } = sliceSize(layers)
  const diagonal = Math.hypot(width, height) * scale
  const gap = explodeGap ?? 4 * scale
  const boxWidth = Math.ceil(diagonal)
  const boxHeight = Math.ceil(diagonal + (layers.length - 1) * (scale + gap))
  const [prepared, setPrepared] = useState<PreparedSlices | null>(null)

  // 切片与调色板变了、或换主题时重新解析颜色并预画（layout effect：首帧就画上）；姿态变了只重画。
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const prepare = () =>
      setPrepared(
        prepareSlices(
          layers,
          JSON.parse(paletteKey) as Record<string, string>,
          canvas.parentElement ?? document.documentElement,
        ),
      )
    prepare()
    const observer = new MutationObserver(prepare)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    return () => observer.disconnect()
  }, [layers, paletteKey])

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!(canvas && ctx && prepared)) return
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.round(boxWidth * dpr)
    canvas.height = Math.round(boxHeight * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, boxWidth, boxHeight)
    const pose: SlicePose = { angle, scale, explode, explodeGap: gap }
    const at = [boxWidth / 2, boxHeight - diagonal / 2] as const
    if (shadow) drawSliceShadow(ctx, prepared, pose, at, 0.28)
    drawSliceStack(ctx, prepared, pose, at)
  }, [prepared, angle, scale, explode, gap, shadow, boxWidth, boxHeight, diagonal])

  return (
    <canvas
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn('block', className)}
      data-slot="slice-stack"
      ref={canvasRef}
      role={label ? 'img' : undefined}
      style={{ width: boxWidth, height: boxHeight, ...style }}
    />
  )
}
