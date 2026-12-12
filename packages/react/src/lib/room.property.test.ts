// SPDX-License-Identifier: MIT
// lib/room.ts 的性质测试：占位取最大值；数字占位能装下区间里任何一个显示出来的数。
// 期望值用 Intl.NumberFormat 的实际输出量，不经被测函数。用例数默认每条 300，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { digitRoom, reserve } from './room.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const show = (value: number, decimals: number, grouping: boolean) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouping,
  }).format(value)

/** 区间 [min, max] 与它里面的一个取值；值域含小数、负数、接近进位的数。 */
const caseArb = fc
  .record({
    a: fc.double({ min: -1e9, max: 1e9, noNaN: true }),
    b: fc.double({ min: -1e9, max: 1e9, noNaN: true }),
    t: fc.double({ min: 0, max: 1, noNaN: true }),
    decimals: fc.integer({ min: 0, max: 8 }),
    grouping: fc.boolean(),
  })
  .map(({ a, b, t, decimals, grouping }) => {
    const min = Math.min(a, b)
    const max = Math.max(a, b)
    return { min, max, value: min + (max - min) * t, decimals, grouping }
  })

describe('占位模型：性质（fast-check）', () => {
  it('reserve 取最大值：不小于任何一个状态，且就是其中某一个', () => {
    fc.assert(
      fc.property(fc.array(fc.double({ min: 0, max: 1e6, noNaN: true }), { minLength: 1, maxLength: 12 }), (sizes) => {
        const room = reserve(sizes)
        expect(sizes.every((size) => size <= room)).toBe(true)
        expect(sizes).toContain(room)
      }),
      params,
    )
  })

  it('reserve 与状态顺序无关，加一个状态只会变大或不变', () => {
    fc.assert(
      fc.property(
        fc.array(fc.double({ min: 0, max: 1e6, noNaN: true }), { minLength: 1, maxLength: 12 }),
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        (sizes, extra) => {
          expect(reserve([...sizes].reverse())).toBe(reserve(sizes))
          expect(reserve([...sizes, extra])).toBeGreaterThanOrEqual(reserve(sizes))
        },
      ),
      params,
    )
  })

  it('reserve 没有状态时是 0', () => {
    expect(reserve([])).toBe(0)
  })

  it('digitRoom 装得下区间里任何一个值显示出来的样子（含四舍五入进位、负号、千分位）', () => {
    fc.assert(
      fc.property(caseArb, ({ min, max, value, decimals, grouping }) => {
        const room = digitRoom(min, max, { decimals, grouping })
        expect(show(value, decimals, grouping).length).toBeLessThanOrEqual(room)
      }),
      params,
    )
  })

  it('digitRoom 不浪费：最大那一端显示出来恰好占满（没有多留的位）', () => {
    fc.assert(
      fc.property(caseArb, ({ min, max, decimals, grouping }) => {
        const room = digitRoom(min, max, { decimals, grouping })
        const widest = Math.max(show(min, decimals, grouping).length, show(max, decimals, grouping).length)
        expect(room).toBe(widest)
      }),
      params,
    )
  })

  it('digitRoom 区间放宽只会变大或不变', () => {
    fc.assert(
      fc.property(caseArb, fc.double({ min: 0, max: 1e9, noNaN: true }), ({ min, max, decimals, grouping }, grow) => {
        const base = digitRoom(min, max, { decimals, grouping })
        const wider = digitRoom(min - grow, max + grow, { decimals, grouping })
        expect(wider).toBeGreaterThanOrEqual(base)
      }),
      params,
    )
  })

  it('负零的反例钉死：Intl 显示「-0」，占 2 位；-0.4 保留 0 位小数同样显示「-0」', () => {
    expect(digitRoom(-0, 0)).toBe(2)
    expect(show(-0, 0, false)).toBe('-0')
    expect(digitRoom(-0.4, 0)).toBe(2)
    expect(show(-0.4, 0, false)).toBe('-0')
  })

  it('进位的反例钉死：999.96 保留 1 位小数显示 1000.0，占 6 位', () => {
    expect(digitRoom(0, 999.96, { decimals: 1 })).toBe(6)
    expect(show(999.96, 1, false)).toBe('1000.0')
  })

  it('十进制进位边界的反例钉死（评审 #320）：9.995 的二进制值略小，乘 100 取整得 999，Intl 却显示 10.00，占 5 位', () => {
    expect(show(9.995, 2, false)).toBe('10.00')
    expect(digitRoom(0, 9.995, { decimals: 2 })).toBe(5)
    expect(digitRoom(0, 0.995, { decimals: 2 })).toBe(4)
    expect(digitRoom(-9.995, 0, { decimals: 2 })).toBe(6)
  })

  it('Intl 收不下的小数位数返回 0，不抛错', () => {
    expect(digitRoom(0, 1, { decimals: 101 })).toBe(0)
    expect(digitRoom(0, 1, { decimals: 1.5 })).toBe(0)
  })
})
