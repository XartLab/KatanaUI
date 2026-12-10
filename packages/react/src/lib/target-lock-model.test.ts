// SPDX-License-Identifier: MIT
// TargetLock：括号距离单调减且最终贴合目标盒、落在像素格上；光柱步进帧数 = 设定、行数单调到顶；帧号是整数；干扰确定。
import { describe, expect, it } from 'vite-plus/test'
import {
  beamRows,
  bracketGap,
  bracketRect,
  frameAt,
  glitchAt,
  lockFrames,
  lockPhase,
  LOCK_FRAME_MS,
  LOCK_PIXEL,
} from './target-lock-model.ts'

describe('target-lock', () => {
  for (const [steps, start] of [
    [6, 18],
    [4, 30],
    [10, 12],
    [1, 9],
  ] as const)
    it(`括号 ${steps} 步、起点 ${start}px：距离单调不增、落在像素格上、第 ${steps} 帧起贴合目标盒`, () => {
      let last = Infinity
      for (let k = 0; k <= steps + 3; k += 1) {
        const gap = bracketGap(k, steps, start)
        expect(gap).toBeLessThanOrEqual(last)
        expect(gap % LOCK_PIXEL).toBe(0)
        last = gap
      }
      expect(bracketGap(0, steps, start)).toBeGreaterThan(0)
      expect(bracketGap(steps, steps, start)).toBe(0)
      expect(bracketRect(bracketGap(steps, steps, start), 120, 80)).toEqual({ x: -0, y: -0, w: 120, h: 80 })
    })

  for (const beamSteps of [1, 5, 8, 13])
    it(`光柱 ${beamSteps} 步：亮着的帧数恰为 ${beamSteps}，行数严格增，最后一帧到顶`, () => {
      const height = 90
      const rows = Array.from({ length: 40 }, (_, k) => beamRows(k, 6, beamSteps, height))
      const lit = rows.filter((n) => n > 0)
      expect(lit).toHaveLength(beamSteps)
      for (let i = 1; i < lit.length; i += 1) expect(lit[i]!).toBeGreaterThan(lit[i - 1]!)
      expect(lit.at(-1)).toBe(Math.ceil(height / LOCK_PIXEL))
      expect(rows.slice(0, 6).every((n) => n === 0)).toBe(true)
    })

  it('阶段与总帧数：B 帧括号、S 帧光柱、之后锁定', () => {
    const phases = Array.from({ length: lockFrames(6, 8) }, (_, k) => lockPhase(k, 6, 8))
    expect(phases.filter((p) => p === 'bracket')).toHaveLength(6)
    expect(phases.filter((p) => p === 'beam')).toHaveLength(8)
    expect(phases.at(-1)).toBe('locked')
  })

  it('帧号是整数且按 LOCK_FRAME_MS 步进：同一帧内的时间点得同一帧', () => {
    expect(frameAt(0)).toBe(0)
    expect(frameAt(LOCK_FRAME_MS - 0.01)).toBe(0)
    expect(frameAt(LOCK_FRAME_MS)).toBe(1)
    expect(frameAt(LOCK_FRAME_MS * 7.5)).toBe(7)
    expect(frameAt(-50)).toBe(0)
  })

  it('偶发干扰：同帧同种子同结果，块落在像素格与目标盒内，且确实偶尔出现', () => {
    let seen = 0
    for (let k = 0; k < 400; k += 1) {
      const g = glitchAt(k, 7, 120, 60)
      expect(g).toEqual(glitchAt(k, 7, 120, 60))
      if (g.blocks.length) seen += 1
      for (const b of g.blocks) {
        expect(b.x % LOCK_PIXEL).toBe(0)
        expect(b.y % LOCK_PIXEL).toBe(0)
        expect(b.x).toBeLessThan(120)
        expect(b.y).toBeLessThan(60)
      }
    }
    expect(seen).toBeGreaterThan(10)
    expect(seen).toBeLessThan(120)
  })
})
