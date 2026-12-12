// SPDX-License-Identifier: MIT
// contour-math 与原版 contours.cjs（design-pipeline d65bff7）对账，外加等高线的数学性质：端点落在等级上、同种子同输出、相位连续。
import { describe, expect, it } from 'vite-plus/test'
import {
  contourLevels,
  hash,
  heightField,
  levelAt,
  sampleGrid,
  trace,
  type ContourPoint,
  type HeightGrid,
} from './contour-math.ts'

// 原版输出（node 跑 contours.cjs 得到）：hash 四组、高度四点、160×120 盒子 6 条等级 cell 8 的每条线（闭合、点数、首尾点）。
// prettier-ignore
const ORIGINAL = {"hash":[0.10328672919422388,0.4368218427989632,0.41641512303613126,0.7162690393161029],"height":[-0.04989728915274944,0.07460358974302135,0.03349735519654287,-0.054069156835632515],"lines":[{"level":0,"lines":[{"closed":false,"n":2,"first":[151.80208945839655,0],"last":[160,1.8773366954633077]},{"closed":false,"n":6,"first":[126.99851868458887,120],"last":[144.23321510184905,120]},{"closed":true,"n":8,"first":[100.42297450741202,32],"last":[102.90445988382909,40]},{"closed":true,"n":4,"first":[54.807432546989865,80],"last":[56,80.74227210251667]},{"closed":true,"n":4,"first":[125.40977360130834,96],"last":[128,99.02382883621185]}]},{"level":1,"lines":[{"closed":false,"n":3,"first":[0,6.027419260442928],"last":[0,21.136887440831917]},{"closed":false,"n":6,"first":[145.34841741655052,0],"last":[160,25.963812528490305]},{"closed":false,"n":2,"first":[0,116.67712993177123],"last":[5.417562139564743,120]},{"closed":false,"n":18,"first":[117.2016455314087,120],"last":[150.27478980632634,120]},{"closed":true,"n":4,"first":[45.33555293467001,8],"last":[48,8.315115060021906]},{"closed":true,"n":21,"first":[126.84475114773339,8],"last":[125.54411727069419,16]},{"closed":true,"n":4,"first":[22.53203236698097,24],"last":[24,26.770175881960558]},{"closed":true,"n":3,"first":[103.0154694005249,48],"last":[104,49.1308571439607]},{"closed":true,"n":11,"first":[44.20310045840501,72],"last":[40,79.11650542650543]}]},{"level":2,"lines":[{"closed":false,"n":37,"first":[6.110483791359285,0],"last":[0,34.52668162583339]},{"closed":false,"n":8,"first":[27.987689916017924,0],"last":[64.03795351185434,0]},{"closed":false,"n":2,"first":[87.92174421716807,0],"last":[89.04232033158472,0]},{"closed":false,"n":25,"first":[125.1469510102625,0],"last":[78.96647543197568,120]},{"closed":false,"n":3,"first":[131.40921799599008,0],"last":[137.61568551563172,0]},{"closed":false,"n":16,"first":[160,31.59136177928879],"last":[160,117.05563686528991]},{"closed":false,"n":4,"first":[0,107.52123572195968],"last":[11.975863275158162,120]}]},{"level":3,"lines":[{"closed":false,"n":26,"first":[70.9571107666407,0],"last":[82.8114746763477,0]},{"closed":false,"n":12,"first":[160,40.011237212010116],"last":[160,107.32285097220138]},{"closed":false,"n":18,"first":[0,60.67321295587013],"last":[0,83.93813484252613]},{"closed":false,"n":4,"first":[160,81.30117964691436],"last":[160,101.5720504136741]},{"closed":false,"n":3,"first":[19.349625170894306,120],"last":[28.160698190275596,120]},{"closed":false,"n":12,"first":[33.431797389149494,120],"last":[71.10692897563295,120]},{"closed":true,"n":4,"first":[20.028447178047973,8],"last":[24,12.03256497064896]},{"closed":true,"n":3,"first":[94.83588543691879,8],"last":[96,8.79611322493156]},{"closed":true,"n":4,"first":[11.753031996359823,16],"last":[16,17.794887898404312]},{"closed":true,"n":4,"first":[5.663599673039968,24],"last":[8,26.11345043410634]},{"closed":true,"n":4,"first":[21.691259857800304,56],"last":[24,61.23586676109255]}]},{"level":4,"lines":[{"closed":false,"n":7,"first":[160,45.866513795779234],"last":[160,75.17375919027728]},{"closed":false,"n":7,"first":[37.73772201011952,120],"last":[65.28572578934413,120]},{"closed":false,"n":3,"first":[52.848073347130295,120],"last":[58.27120157190909,120]},{"closed":true,"n":18,"first":[74.7223816947148,8],"last":[72,10.570962022634312]},{"closed":true,"n":6,"first":[63.82324498507516,48],"last":[64,48.575955579869536]},{"closed":true,"n":7,"first":[0.16683458913023208,72],"last":[2.7826262886235833,80]},{"closed":true,"n":4,"first":[70.52183086534603,104],"last":[72,108.58991583613796]}]},{"level":5,"lines":[{"closed":true,"n":4,"first":[5.388944863043405,72],"last":[8,77.2079629266127]}]}]} as const

const OPTS = {
  seed: 7,
  scale: 0.4,
  octaves: 4,
  roughness: 0.5,
  warp: 0.35,
  stretch: 1,
  angle: 0,
  offset: [0, 0] as const,
}
const field = (short: number, seed = 7) => heightField({ ...OPTS, seed, short })
const BOX = [0, 0, 160, 120] as const

describe('contour-math：与原版同输出', () => {
  it('hash 与高度场', () => {
    const pairs = [
      [0, 0, 1],
      [3, -7, 42],
      [-12, 99, 7],
      [123456, -654321, 2026],
    ] as const
    expect(pairs.map(([a, b, s]) => hash(a, b, s))).toEqual(ORIGINAL.hash)
    const f = field(120)
    expect(
      [
        [0, 0],
        [13.5, 7.25],
        [80, 40],
        [159, 119],
      ].map(([x, y]) => f(x!, y!)),
    ).toEqual(ORIGINAL.height)
  })

  it('6 条等级的每条线：闭合、点数、首尾点', () => {
    const ours = contourLevels(sampleGrid(BOX, 8, field(120)), 6)
    expect(
      ours.map((l) => ({
        level: l.level,
        lines: l.lines.map((x) => ({
          closed: x.closed,
          n: x.points.length,
          first: x.points[0],
          last: x.points.at(-1),
        })),
      })),
    ).toEqual(ORIGINAL.lines)
  })
})

/** 点所在的网格边上，两端高度线性插值到这一点的值。 */
function heightOnEdge(g: HeightGrid, [x, y]: ContourPoint): number {
  const fi = (x - g.x0) / g.step
  const fj = (y - g.y0) / g.step
  const at = (i: number, j: number) => g.grid[j * g.nx + i]!
  const i = Math.round(fi)
  const j = Math.round(fj)
  if (Math.abs(fi - i) < 1e-9) {
    const j0 = Math.min(Math.floor(fj), g.ny - 2)
    const t = fj - j0
    return at(i, j0) + (at(i, j0 + 1) - at(i, j0)) * t
  }
  const i0 = Math.min(Math.floor(fi), g.nx - 2)
  const t = fi - i0
  return at(i0, j) + (at(i0 + 1, j) - at(i0, j)) * t
}

/** 点到线段的距离。 */
function toSegment(p: ContourPoint, a: ContourPoint, b: ContourPoint): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const l2 = dx * dx + dy * dy
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}

describe('contour-math：等高线的性质', () => {
  const g = sampleGrid([0, 0, 320, 200], 6, field(200))

  it('每段端点都在网格边上，且边上插值的高度等于所在等级（|h − level| < 1e-9）', () => {
    for (let k = 0; k < 12; k += 1) {
      const level = levelAt(g.lo, g.hi, k, 12, 0.37)
      const lines = trace(g.grid, g.nx, g.ny, g.step, g.x0, g.y0, level)
      expect(lines.length).toBeGreaterThan(0)
      for (const { line } of lines)
        for (const p of line) expect(Math.abs(heightOnEdge(g, p) - level)).toBeLessThan(1e-9)
    }
  })

  it('同种子同输出，换种子不同', () => {
    const a = contourLevels(sampleGrid([0, 0, 200, 120], 5, field(120, 3)), 8, 0.2)
    const b = contourLevels(sampleGrid([0, 0, 200, 120], 5, field(120, 3)), 8, 0.2)
    const c = contourLevels(sampleGrid([0, 0, 200, 120], 5, field(120, 4)), 8, 0.2)
    expect(a).toEqual(b)
    expect(a).not.toEqual(c)
  })

  it('相位周期 1：phase 1 的等级集合与 phase 0 相同', () => {
    const at = (phase: number) =>
      Array.from({ length: 9 }, (_, k) => levelAt(g.lo, g.hi, k, 9, phase)).toSorted((x, y) => x - y)
    const p0 = at(0)
    const p1 = at(1)
    for (let k = 0; k < 9; k += 1) expect(p1[k]).toBeCloseTo(p0[k]!, 12)
  })

  it('相位连续：相位差 δ 时点到上一帧折线的最大距离随 δ 线性趋零（δ = 1e-5 时 < 0.05px，1e-6 时再小 5 倍以上）；新冒出的长度 < 1px 的小环不计', () => {
    const levels = 10
    const length = (line: ContourPoint[]) =>
      line.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - line[i - 1]![0], p[1] - line[i - 1]![1]) : 0), 0)
    const worst = (delta: number) => {
      let max = 0
      for (const phase of [0.1, 0.33, 0.71])
        for (let k = 0; k < levels; k += 1) {
          const before = trace(g.grid, g.nx, g.ny, g.step, g.x0, g.y0, levelAt(g.lo, g.hi, k, levels, phase))
          const after = trace(g.grid, g.nx, g.ny, g.step, g.x0, g.y0, levelAt(g.lo, g.hi, k, levels, phase + delta))
          const segments = before.flatMap(({ line, closed }) =>
            line.slice(closed ? 0 : 1).map((q, i) => [closed ? line.at(i - 1)! : line[i]!, q] as const),
          )
          for (const { line } of after) {
            if (length(line) < 1) continue
            for (const p of line) max = Math.max(max, Math.min(...segments.map(([a, b]) => toSegment(p, a, b))))
          }
        }
      return max
    }
    const coarse = worst(1e-5)
    expect(coarse).toBeLessThan(0.05)
    expect(worst(1e-6)).toBeLessThan(coarse / 5)
  })
})
