// SPDX-License-Identifier: MIT
// 旋翼机与风场对得上（#470）：在地面、合拢时，两个桨毂按飞机姿态落在的位置就是两个风眼的中心；拆层时桨毂跟着发动机舱顶层走。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { sliceLayerOffset, sliceToScreen } from '../../src/lib/slice-model.ts'
import { flightAt, rotorPair, WIND_PERIOD_S } from '../../src/lib/wind-model.ts'
import { HUB, TILTROTOR, TILTROTOR_LAYERS } from './tiltrotor.ts'

const ROTOR = { span: 120, circulation: 220, core: 46, outflow: 80 }
const scale = ROTOR.span / (2 * HUB.y)

describe('旋翼机与风眼', () => {
  it('不计层高与抬高时，桨毂的屏幕位置 = 风眼中心（右手侧是正环量那个）', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: WIND_PERIOD_S, noNaN: true }), (t) => {
        const flight = flightAt(880, 380, t)
        const pose = { angle: Math.atan2(flight.heading[1], flight.heading[0]), scale }
        const [right, left] = rotorPair(880, 380, t, ROTOR)
        const hubRight = sliceToScreen([HUB.x, HUB.y], 0, pose, flight.mid)
        const hubLeft = sliceToScreen([HUB.x, -HUB.y], 0, pose, flight.mid)
        expect(hubRight[0]).toBeCloseTo(right!.center[0], 6)
        expect(hubRight[1]).toBeCloseTo(right!.center[1], 6)
        expect(hubLeft[0]).toBeCloseTo(left!.center[0], 6)
        expect(hubLeft[1]).toBeCloseTo(left!.center[1], 6)
      }),
    )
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

  it('拆层时桨毂跟着那一层上下走', () => {
    const p = { angle: 0, scale, explodePivot: (TILTROTOR_LAYERS - 1) / 2, explodeGap: scale * 4.2 }
    const closed = sliceToScreen([HUB.x, HUB.y], HUB.layer, { ...p, explode: 0 }, [0, 0])
    const open = sliceToScreen([HUB.x, HUB.y], HUB.layer, { ...p, explode: 1 }, [0, 0])
    expect(open[1] - closed[1]).toBeCloseTo(
      sliceLayerOffset(HUB.layer, { ...p, explode: 1 }) - sliceLayerOffset(HUB.layer, { ...p, explode: 0 }),
      9,
    )
    expect(open[0]).toBeCloseTo(closed[0], 9)
  })
})
