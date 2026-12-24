// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import {
  aimAt,
  cellAspect,
  cellCenter,
  contrast,
  FLY_ZOOM,
  hitBar,
  labelEdges,
  mixCamera,
  orbit,
  peakHeight,
  PLANE_CAMERA,
  readableOn,
  TERRAIN_CAMERA,
  terrainBars,
  terrainProjector,
  TILT_RANGE,
  type TerrainCamera,
} from './heat-terrain-model.ts'

const GRID = { rows: 6, cols: 5, aspect: 1.6 }
const [W, H] = [600, 320]
const PAD = { left: 40, right: 40, top: 10, bottom: 24 }
const flat = new Array<number>(30).fill(0)
const full = new Array<number>(30).fill(1)
const project = (camera: TerrainCamera) => terrainProjector(GRID, camera, W, H, PAD)
const points = (camera: TerrainCamera, heights: number[]) =>
  terrainBars(GRID, project(camera), heights).flatMap((bar) => bar.faces.flatMap((face) => face.points))

describe('HeatTerrain 的几何（#554）', () => {
  it('平面：格子横平竖直、一样大，次序是行从上到下、列从左到右', () => {
    const bars = terrainBars(GRID, project(PLANE_CAMERA), full)
    const box = (row: number, col: number) => bars.find((b) => b.row === row && b.col === col)!.faces.at(-1)!.points
    const [a, b, c, d] = box(0, 0)
    expect(a![1]).toBeCloseTo(b![1])
    expect(b![0]).toBeCloseTo(c![0])
    expect(c![0] - d![0]).toBeCloseTo(b![0] - a![0])
    expect(box(0, 4)[0]![0]).toBeGreaterThan(box(0, 0)[0]![0])
    expect(box(5, 0)[0]![1]).toBeGreaterThan(box(0, 0)[0]![1])
    // 有数的格子压平后也只剩顶面看得见的大小：侧面没有面积。
    for (const bar of bars) expect(bar.faces.filter((face) => face.kind !== 'top')).toHaveLength(0)
  })

  it('转到哪个角度，整张图连同最高的柱子都在框里', () => {
    for (let yaw = -180; yaw <= 180; yaw += 20)
      for (const tilt of TILT_RANGE)
        for (const [x, y] of points({ ...TERRAIN_CAMERA, yaw: (yaw * Math.PI) / 180, tilt }, full)) {
          expect(x).toBeGreaterThanOrEqual(PAD.left - 0.5)
          expect(x).toBeLessThanOrEqual(W - PAD.right + 0.5)
          expect(y).toBeGreaterThanOrEqual(PAD.top - 0.5)
          expect(y).toBeLessThanOrEqual(H - PAD.bottom + 0.5)
        }
  })

  it('近的后画：相邻两根高柱，点在交叠处命中的是近的那根', () => {
    const bars = terrainBars(GRID, project(TERRAIN_CAMERA), full)
    const P = project(TERRAIN_CAMERA)
    for (let i = 1; i < bars.length; i += 1) {
      const depth = (bar: { row: number; col: number }) => P.depth(...cellCenter(GRID, bar.row, bar.col))
      expect(depth(bars[i]!)).toBeGreaterThanOrEqual(depth(bars[i - 1]!))
    }
    const front = cellCenter(GRID, 5, 2)
    const at = P.point(front[0], front[1], peakHeight(GRID))
    expect(hitBar(bars, ...at)).toMatchObject({ row: 5, col: 2 })
    expect(hitBar(bars, 0, 0)).toBeNull()
  })

  it('没有值的格子只有一块地砖，没有侧面', () => {
    for (const bar of terrainBars(GRID, project(TERRAIN_CAMERA), flat)) expect(bar.faces).toHaveLength(1)
  })

  it('点中的柱子推近后落在框的正中', () => {
    // 同一个 at，框的尺寸和格子宽高比变了也还对准那一格。
    const camera = { ...TERRAIN_CAMERA, zoom: FLY_ZOOM, focus: 1, at: aimAt(GRID, 1, 3, 0.8) }
    for (const [aspect, width] of [
      [1, 300],
      [1.6, W],
      [3, 1200],
    ] as const) {
      const grid = { ...GRID, aspect }
      const [x, y] = terrainProjector(grid, camera, width, H, PAD).point(
        ...cellCenter(grid, 1, 3),
        0.4 * peakHeight(grid),
      )
      expect(x).toBeCloseTo(PAD.left + (width - PAD.left - PAD.right) / 2)
      expect(y).toBeCloseTo(PAD.top + (H - PAD.top - PAD.bottom) / 2)
    }
  })

  it('拖动：倒的角度有上下限；过渡的两端就是两个镜头本身', () => {
    expect(orbit(TERRAIN_CAMERA, 0, 9999).tilt).toBe(TILT_RANGE[0])
    expect(orbit(TERRAIN_CAMERA, 0, -9999).tilt).toBe(TILT_RANGE[1])
    expect(mixCamera(PLANE_CAMERA, TERRAIN_CAMERA, 0)).toEqual(PLANE_CAMERA)
    expect(mixCamera(PLANE_CAMERA, TERRAIN_CAMERA, 1)).toEqual(TERRAIN_CAMERA)
  })

  it('格内的字对底色至少 4.5:1：从地砖到最深，橙、涨红、跌绿三种颜色都查', () => {
    const [white, black] = [
      [255, 255, 255],
      [0, 0, 0],
    ] as const
    for (const tone of [
      [232, 90, 18],
      [242, 96, 124],
      [95, 174, 140],
      [180, 35, 24],
    ])
      for (let t = 0; t <= 1; t += 0.05) {
        const color = tone.map((v) => 16 + (v - 16) * t) as [number, number, number]
        expect(contrast(readableOn(color, [white, black]), color)).toBeGreaterThanOrEqual(4.5)
      }
    // 默认主题最大值那一格（--series-1）：白字只有 3.56，要用黑字。
    expect(contrast(white, [232, 90, 18])).toBeCloseTo(3.56, 1)
    expect(readableOn([232, 90, 18], [white, black])).toBe(black)
  })

  it('行名列名标在近的那条边；格子宽高比夹在 1–3', () => {
    expect(labelEdges(PLANE_CAMERA)).toEqual({ u: -1, v: 1 })
    expect(labelEdges({ ...TERRAIN_CAMERA, yaw: Math.PI / 4 })).toEqual({ u: 1, v: 1 })
    expect(labelEdges({ ...TERRAIN_CAMERA, yaw: Math.PI * 0.75 })).toEqual({ u: 1, v: -1 })
    expect(cellAspect(30, 5, 900, 300)).toBe(3)
    expect(cellAspect(5, 30, 300, 900)).toBe(1)
    expect(cellAspect(0, 5, 300, 900)).toBe(1)
  })
})
