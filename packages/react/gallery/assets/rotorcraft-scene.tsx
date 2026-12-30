// SPDX-License-Identifier: MIT
// 文档站演示：倾转旋翼炮艇掠过风场草地（#470）。WindField 出风场与飞行时间线，这里在它的帧回调里画飞机：
// 影子落在地面投影点，机身按高度抬起，两个旋翼毂在两个风眼正上方；悬停时拆层。
import { useRef, useState } from 'react'
import {
  WindField,
  drawSliceShadow,
  drawSliceStack,
  prepareSlices,
  sliceToScreen,
  type PreparedSlices,
  type WindFrame,
} from '../../src/index'
import { MAX_DPR } from '../../src/motion/shared.ts'
import { HUB, TILTROTOR, TILTROTOR_LAYERS, TILTROTOR_PALETTE } from './tiltrotor.ts'

/** 巡航高度在屏幕上抬多少（px）。 */
export const LIFT = 64
const TAU = Math.PI * 2
/** 拆层描边与桨叶读主题令牌；草坡配色是演示素材色（根、梢、水、花），跟飞机调色板一样不随主题。 */
const OUTLINE = '--accent'
export const MEADOW = ['#2e4a2b', '#a9cf4f', '#1d3340', '#f2607c'] as const

export function poseFor(frame: WindFrame) {
  const { flight } = frame
  const scale = frame.rotorSpan / (2 * HUB.y)
  return {
    angle: Math.atan2(flight.heading[1], flight.heading[0]),
    scale,
    spacing: scale * 0.9,
    explode: flight.explode,
    explodeGap: scale * 4.2,
    explodePivot: (TILTROTOR_LAYERS - 1) / 2,
    // 拆层时降一点，让上下拉开的整叠留在画面里。
    lift: flight.altitude * LIFT * (1 - 0.75 * flight.explode),
  }
}

export interface RotorInk {
  disc: string
  blade: string
}

function readInk(element: Element): RotorInk {
  const style = getComputedStyle(element)
  return {
    disc: style.getPropertyValue('--k-content-secondary-foreground').trim() || 'gray',
    blade: style.getPropertyValue('--k-surface-sunken-background').trim() || 'black',
  }
}

function drawRotor(
  ctx: CanvasRenderingContext2D,
  frame: WindFrame,
  hub: readonly [number, number],
  spin: number,
  scale: number,
  ink: RotorInk,
) {
  const { flight } = frame
  const radius = HUB.radius * scale
  // 前倾时桨盘绕翼展轴转，俯视下沿航向的那一半轴变短。
  const along = Math.cos(flight.tilt * Math.PI * 0.45)
  ctx.save()
  ctx.translate(hub[0], hub[1])
  ctx.rotate(Math.atan2(flight.heading[1], flight.heading[0]))
  ctx.scale(along, 1)
  ctx.globalAlpha = 0.05 + 0.07 * flight.strength
  ctx.fillStyle = ink.disc
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 0.85
  ctx.strokeStyle = ink.blade
  ctx.lineWidth = Math.max(1.5, scale * 0.9)
  ctx.lineCap = 'round'
  for (let b = 0; b < 3; b += 1) {
    const a = spin + (b * TAU) / 3
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
    ctx.stroke()
  }
  ctx.restore()
}

/** 两个桨毂在屏幕上画在哪：发动机舱顶层，跟着朝向、层高、抬高、拆层走。 */
export function hubScreen(frame: WindFrame) {
  const pose = poseFor(frame)
  return ([1, -1] as const).map((side) => sliceToScreen([HUB.x, HUB.y * side], HUB.layer, pose, frame.flight.mid))
}

export function drawAircraft(ctx: CanvasRenderingContext2D, prepared: PreparedSlices, frame: WindFrame, ink: RotorInk) {
  const pose = poseFor(frame)
  const ground = frame.flight.mid
  drawSliceShadow(ctx, prepared, pose, ground, 0.34 * (1 - 0.35 * frame.flight.altitude))
  drawSliceStack(ctx, prepared, pose, ground)
  // 桨叶转角取当前转速 × 时间：不是严格积分，转速变化时只影响桨叶相位，够看。
  const spin = frame.time * TAU * 1.7 * frame.flight.strength
  hubScreen(frame).forEach((hub, i) => drawRotor(ctx, frame, hub, (i === 0 ? 1 : -1) * spin, pose.scale, ink))
}

export function RotorcraftScene({
  height = 360,
  paused = false,
  still,
}: {
  height?: number
  paused?: boolean
  still?: { time: number }
}) {
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const paint = useRef<{ prepared: PreparedSlices; ink: RotorInk; theme: string } | null>(null)
  const [time, setTime] = useState(0)
  const lastShown = useRef(-1)

  const onFrame = (frame: WindFrame) => {
    const canvas = overlayRef.current
    const ctx = canvas?.getContext('2d')
    if (!(canvas && ctx)) return
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    const w = Math.round(frame.width * dpr)
    const h = Math.round(frame.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const host = canvas.parentElement ?? document.documentElement
    // 主题换了就重新解析颜色：WindField 换主题时会立刻重画并回调这里，暂停与 still 下也跟得上。
    const root = document.documentElement
    const theme = `${root.dataset.theme ?? ''}|${root.className}`
    if (paint.current?.theme !== theme)
      paint.current = {
        prepared: prepareSlices(TILTROTOR, TILTROTOR_PALETTE, host, OUTLINE),
        ink: readInk(host),
        theme,
      }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, frame.width, frame.height)
    drawAircraft(ctx, paint.current.prepared, frame, paint.current.ink)
    const shown = Math.floor(frame.time * 10) / 10
    if (shown !== lastShown.current) {
      lastShown.current = shown
      setTime(shown)
    }
  }

  return (
    <div style={{ position: 'relative', height }} data-gallery-scene="rotorcraft" data-layers={TILTROTOR_LAYERS}>
      <WindField
        className="absolute inset-0"
        colors={MEADOW}
        features={{ flowers: 0.05 }}
        onFrame={onFrame}
        paused={paused}
        scene={{ seed: 5 }}
        still={still}
      >
        <span />
      </WindField>
      <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" ref={overlayRef} />
      <span
        className="gal-note"
        style={{ position: 'absolute', right: 10, bottom: 8, fontVariantNumeric: 'tabular-nums' }}
      >
        t = {time.toFixed(1)} s
      </span>
    </div>
  )
}
