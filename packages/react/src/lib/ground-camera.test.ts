// SPDX-License-Identifier: MIT
// ground-camera 与原版 camera.cjs / terrain.cjs / grid.cjs（design-pipeline d65bff7）对账；透视地面的灭点与焦距关系。
import { describe, expect, it } from 'vite-plus/test'
import { focalLength, gridLines, groundBounds, projector, type Box } from './ground-camera.ts'

// 原版输出：400×240 盒子，透视 tilt 60 fov 50 与正交 tilt 30 的投影、闭合路径、视线、可见地面范围；方格 pitch 70 offset [13, −9]。
// prettier-ignore
const ORIGINAL = {"persp":[[200,120],[239.39418512891498,88.48465189686803],[49.63967294669314,157.5900817633267],[200,-20.24121743749086]],"perspPath":"M125.2 82.6L274.8 82.6L350.7 195.4L49.3 195.4Z","perspRay":{"origin":[0,222.86369661033766,128.6704152305735],"dir":[-0.6334012356605397,-0.6892170834006685,-0.8062409941056061]},"ortho":[[200,120],[250,50.717967697244916],[80,171.96152422706632]],"bounds":[-1125.0612913638242,-1333.0356045793476,1125.0612913638242,217.95742720752582],"grid":{"columns":[3,73,143,213,283,353],"rows":[41,111,181]}} as const

const BOX: Box = [0, 0, 400, 240]

describe('ground-camera：与原版同输出', () => {
  it('透视与正交投影、路径、视线、地面范围、方格线位置', () => {
    const P = projector({ cx: 200, cy: 120, tilt: 60, fov: 50, box: BOX })
    expect(
      [
        [0, 0, 0],
        [50, -80, 0],
        [-120, 60, 0],
        [0, -5000, 0],
      ].map((p) => P.point(p as [number, number, number])),
    ).toEqual(ORIGINAL.persp)
    expect(
      P.path(
        [
          [-100, -100, 0],
          [100, -100, 0],
          [100, 100, 0],
          [-100, 100, 0],
        ],
        true,
      ),
    ).toBe(ORIGINAL.perspPath)
    expect(P.ray(37, 211)).toEqual(ORIGINAL.perspRay)
    const O = projector({ cx: 200, cy: 120, tilt: 30, box: BOX })
    expect(
      [
        [0, 0, 0],
        [50, -80, 0],
        [-120, 60, 0],
      ].map((p) => O.point(p as [number, number, number])),
    ).toEqual(ORIGINAL.ortho)
    expect(groundBounds(P, BOX, 0)).toEqual(ORIGINAL.bounds)
    expect(gridLines(BOX, 70, [13, -9])).toEqual(ORIGINAL.grid)
  })
})

describe('ground-camera：透视地面', () => {
  for (const [tilt, fov] of [
    [60, 50],
    [45, 70],
    [72, 30],
  ] as const)
    it(`tilt ${tilt}° fov ${fov}°：焦距 f = 短边/2 ÷ tan(fov/2)，朝远处的平行线汇到灭点 (中心 x, 中心 y − f·cot tilt)`, () => {
      const P = projector({ cx: 200, cy: 120, tilt, fov, box: BOX })
      const f = 120 / Math.tan((fov * Math.PI) / 360)
      expect(P.focal).toBeCloseTo(f, 9)
      expect(focalLength(BOX, fov)).toBeCloseTo(f, 9)
      const vanishing = [200, 120 - f / Math.tan((tilt * Math.PI) / 180)]
      for (const u of [-300, -40, 0, 90, 500]) {
        const far = P.point([u, -1e9, 0])!
        expect(far[0]).toBeCloseTo(vanishing[0]!, 3)
        expect(far[1]).toBeCloseTo(vanishing[1]!, 3)
      }
    })

  it('焦距越长灭点越高（离中心越远），tilt 越大灭点越近中心', () => {
    const vy = (tilt: number, fov: number) =>
      projector({ cx: 200, cy: 120, tilt, fov, box: BOX }).point([0, -1e9, 0])![1]
    expect(vy(60, 30)).toBeLessThan(vy(60, 60))
    expect(vy(70, 50)).toBeGreaterThan(vy(50, 50))
  })

  it('正交（fov 0）：平行线保持平行，等距的线投影后仍等距', () => {
    const O = projector({ cx: 200, cy: 120, tilt: 50, box: BOX })
    const xs = (v: number) => [-60, 0, 60].map((u) => O.point([u, v, 0])![0])
    expect(xs(-500)).toEqual(xs(400))
    const ys = [-100, 0, 100].map((v) => O.point([0, v, 0])![1])
    expect(ys[1]! - ys[0]!).toBeCloseTo(ys[2]! - ys[1]!, 9)
  })

  it('镜头后面的部分被切掉：跨过近平面的线只剩镜头前的一段', () => {
    const P = projector({ cx: 200, cy: 120, tilt: 60, fov: 50, box: BOX })
    const runs = P.runs([
      [0, -400, 0],
      [0, 5000, 0],
    ])
    expect(runs).toHaveLength(1)
    expect(runs[0]!.length).toBe(2)
    expect(runs[0]!.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))).toBe(true)
  })
})
