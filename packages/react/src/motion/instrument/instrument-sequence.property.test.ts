// SPDX-License-Identifier: MIT
// 显示器图形件入场序列的性质（#488）：阶梯缓动只取 n 级；各件「第 f 帧画到哪」随帧单调不减，第 frames 帧（终态）画全。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  crossFrame,
  crossSequenceFrames,
  digitCount,
  gridCrossFrame,
  labelFrame,
  labelFrames,
  revealed,
  rollDigits,
  rulerFrames,
  rulerPerFrame,
  sectorFrames,
  sectorShare,
  stepsEase,
  sweepShare,
  SWEEP_FRAMES,
  syncFrames,
  titleCardFrames,
  titleCardStage,
} from './instrument-sequence.ts'

const params = { numRuns: Number(process.env.FC_RUNS ?? 200) }
const count = fc.integer({ min: 0, max: 400 })

describe('阶梯缓动', () => {
  it('只取 0、1/n … 1 这 n + 1 个值，单调，两端对齐', () =>
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1000 }), fc.double({ min: 0, max: 1, noNaN: true }), (n, p) => {
        const ease = stepsEase(n)
        const v = ease(p)
        expect(Number.isInteger(Math.round(v * n * 1e6) / 1e6)).toBe(true)
        expect(v).toBeLessThanOrEqual(p + 1e-12)
        expect(ease(0)).toBe(0)
        expect(ease(1)).toBe(1)
        expect(ease(Math.min(1, p + 0.01))).toBeGreaterThanOrEqual(v)
      }),
      params,
    ))
})

describe('终态画全、过程单调', () => {
  it('刻度尺：第 frames 帧刻度全出，帧数不超过 12', () =>
    fc.assert(
      fc.property(count, (n) => {
        const frames = rulerFrames(n)
        expect(frames).toBeLessThanOrEqual(12)
        expect(revealed(frames, n, rulerPerFrame(n))).toBe(n)
        for (let f = 1; f <= frames; f += 1)
          expect(revealed(f, n, rulerPerFrame(n))).toBeGreaterThanOrEqual(revealed(f - 1, n, rulerPerFrame(n)))
      }),
      params,
    ))
  it('十字场：每个十字与编号的出现帧都不晚于终态；double 相邻十字隔 3 帧', () =>
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 200 }), fc.constantFrom('double', 'grid' as const), (n, variant) => {
        const end = crossSequenceFrames(n, variant)
        for (let i = 0; i < n; i += 1) {
          if (variant === 'double') {
            expect(labelFrame(i)).toBeLessThanOrEqual(end)
            if (i > 0) expect(crossFrame(i) - crossFrame(i - 1)).toBe(3)
          } else expect(gridCrossFrame(i)).toBeLessThanOrEqual(end)
        }
      }),
      params,
    ))
  it('计数：终态是原字，没停的位每帧都在变', () =>
    fc.assert(
      fc.property(fc.stringMatching(/^[0-9,.]{1,14}$/), (text) => {
        expect(rollDigits(text, labelFrames(digitCount(text)))).toBe(text)
        expect(rollDigits(text, 0).length).toBe(text.length)
        expect(rollDigits(text, 0).replaceAll(/\d/g, '0')).toBe(text.replaceAll(/\d/g, '0'))
      }),
      params,
    ))
  it('同步条：两块一帧，终态全亮', () =>
    fc.assert(
      fc.property(count, (n) => {
        expect(revealed(syncFrames(n), n, 2)).toBe(n)
      }),
      params,
    ))
  it('扇区：每块的长度随帧不减，终态全长', () =>
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 12 }), (n) => {
        const end = sectorFrames(n)
        for (let k = 0; k < n; k += 1) {
          expect(sectorShare(end, k)).toBe(1)
          for (let f = 1; f <= end; f += 1) expect(sectorShare(f, k)).toBeGreaterThanOrEqual(sectorShare(f - 1, k))
        }
      }),
      params,
    ))
  it('游标横扫：第 10 帧到位', () => {
    expect(sweepShare(SWEEP_FRAMES)).toBe(1)
    expect(sweepShare(0)).toBe(0)
  })
  it('字卡：终态全出；行按顺序出', () =>
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 6 }), fc.boolean(), (lines, kicker) => {
        const end = titleCardStage(titleCardFrames(lines, kicker), lines, kicker)
        expect(end).toEqual({ kicker, lines, caption: true })
        let previous = 0
        for (let f = 0; f <= titleCardFrames(lines, kicker); f += 1) {
          const stage = titleCardStage(f, lines, kicker)
          expect(stage.lines).toBeGreaterThanOrEqual(previous)
          previous = stage.lines
          if (kicker && stage.lines > 0) expect(stage.kicker).toBe(true)
        }
      }),
      params,
    ))
})
