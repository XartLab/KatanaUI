// SPDX-License-Identifier: MIT
// 文档站演示：倾转旋翼炮艇掠过风场草地（#470）。WindField 出风场与飞行时间线，这里在它的帧回调里画飞机：
// 影子落在地面投影点，机身按高度抬起，两个旋翼毂正好在两个风眼上方；悬停时拆层。
import { useEffect, useRef, useState } from 'react'
import {
  WindField,
  drawSliceShadow,
  drawSliceStack,
  prepareSlices,
  sliceToScreen,
  type PreparedSlices,
  type WindFrame,
} from '../../src/index'
import { HUB, TILTROTOR, TILTROTOR_LAYERS, TILTROTOR_PALETTE } from './tiltrotor.ts'

/** 巡航高度在屏幕上抬多少（px）。 */
const LIFT = 64
const TAU = Math.PI * 2

const OUTLINE = '#eebd30'

export const MEADOW = ['#2f4a2c', '#c9c25a', '#1d3340', '#f2607c'] as const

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

function drawRotor(
  ctx: CanvasRenderingContext2D,
  frame: WindFrame,
  hub: readonly [number, number],
  spin: number,
  scale: number,
) {
  const { flight } = frame
  const radius = HUB.radius * scale
  // 前倾时桨盘绕翼展轴转，俯视下沿航向的那一半轴变短。
  const along = Math.cos(flight.tilt * Math.PI * 0.45)
  const angle = Math.atan2(flight.heading[1], flight.heading[0])
  ctx.save()
  ctx.translate(hub[0], hub[1])
  ctx.rotate(angle)
  ctx.scale(along, 1)
  ctx.globalAlpha = 0.05 + 0.07 * flight.strength
  ctx.fillStyle = '#c9ced1'
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 0.85
  ctx.strokeStyle = '#2a2d30'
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

export function drawAircraft(ctx: CanvasRenderingContext2D, prepared: PreparedSlices, frame: WindFrame) {
  const pose = poseFor(frame)
  const ground = frame.flight.mid
  drawSliceShadow(ctx, prepared, pose, ground, 0.34 * (1 - 0.35 * frame.flight.altitude))
  drawSliceStack(ctx, prepared, pose, ground)
  // 桨叶转角：按时间与转速积出来的近似（转速随时间平滑变化，这里取当前转速 × 时间，够看）。
  const spin = frame.time * TAU * 1.7 * frame.flight.strength
  for (const side of [1, -1] as const) {
    const hub = sliceToScreen([HUB.x, HUB.y * side], HUB.layer, pose, ground)
    drawRotor(ctx, frame, hub, side * spin, pose.scale)
  }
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
  const preparedRef = useRef<PreparedSlices | null>(null)
  const [time, setTime] = useState(0)
  const lastShown = useRef(-1)

  useEffect(() => {
    preparedRef.current = prepareSlices(TILTROTOR, TILTROTOR_PALETTE, undefined, OUTLINE)
  }, [])

  const onFrame = (frame: WindFrame) => {
    const canvas = overlayRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(frame.width * dpr)
    const h = Math.round(frame.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    preparedRef.current ??= prepareSlices(TILTROTOR, TILTROTOR_PALETTE, undefined, OUTLINE)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, frame.width, frame.height)
    drawAircraft(ctx, preparedRef.current, frame)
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
        flowers={0.05}
        onFrame={onFrame}
        paused={paused}
        seed={5}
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
