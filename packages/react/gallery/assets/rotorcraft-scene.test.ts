// SPDX-License-Identifier: MIT
// 旋翼机与风场对得上（#470）：用场景真正画桨毂的那条路径（hubScreen），桨毂画在风眼正上方——水平位置等于涡心，
// 竖直上移正好是发动机舱顶层的层高 + 抬高 + 拆层位移；拆层时桨毂跟着那一层走。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { sliceLayerOffset } from '../../src/lib/slice-model.ts'
import { flightAt, rotorsOf, WIND_PERIOD_S, WIND_ROTOR } from '../../src/lib/wind-model.ts'
import type { WindFrame } from '../../src/motion/background/wind-field.tsx'
import { hubScreen, LIFT, poseFor } from './rotorcraft-scene.tsx'
import { HUB, TILTROTOR, TILTROTOR_LAYERS } from './tiltrotor.ts'

const frameAt = (t: number): WindFrame => {
  const flight = flightAt(880, 380, t)
  const vortices = rotorsOf(flight, WIND_ROTOR)
  return { time: t, width: 880, height: 380, flight, rotorSpan: WIND_ROTOR.span, vortices }
}

describe('旋翼机与风眼', () => {
  it('任何时刻：画出来的桨毂在风眼正上方，上移量 = 顶层层高 + 抬高 + 拆层（右手侧桨毂对正环量那个眼）', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: WIND_PERIOD_S, noNaN: true }), (t) => {
        const frame = frameAt(t)
        const hubs = hubScreen(frame)
        const rise = sliceLayerOffset(HUB.layer, poseFor(frame))
        frame.vortices.forEach((eye, i) => {
          expect(hubs[i]![0]).toBeCloseTo(eye.center[0], 6)
          expect(hubs[i]![1] - eye.center[1]).toBeCloseTo(rise, 6)
        })
        if (frame.vortices[0]!.circulation !== 0) expect(frame.vortices[0]!.circulation).toBeGreaterThan(0)
      }),
    )
  })

  it('拆层时桨毂的上移比合拢时多，多出的就是顶层相对支点的拆层位移', () => {
    const t = 13.4
    const frame = frameAt(t)
    expect(frame.flight.explode).toBeGreaterThan(0.5)
    const closed = { ...frame, flight: { ...frame.flight, explode: 0 } }
    const delta = hubScreen(frame)[0]![1] - hubScreen(closed)[0]![1]
    const pose = poseFor(frame)
    const gap = pose.explodeGap * frame.flight.explode * (HUB.layer - pose.explodePivot)
    const liftBack = frame.flight.altitude * LIFT * 0.75 * frame.flight.explode
    expect(delta).toBeCloseTo(-gap + liftBack, 6)
  })

  it('切片：14 层、每层 56 × 56；桨毂所在那层的毂位置上有发动机舱', () => {
    expect(TILTROTOR).toHaveLength(TILTROTOR_LAYERS)
    for (const layer of TILTROTOR) {
      expect(layer).toHaveLength(56)
      for (const row of layer) expect(row).toHaveLength(56)
    }
    const top = TILTROTOR[HUB.layer]!
    expect(top[28 + HUB.y]![28 + HUB.x]).not.toBe('.')
    expect(top[28 - HUB.y]![28 + HUB.x]).not.toBe('.')
  })
})
