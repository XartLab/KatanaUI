// SPDX-License-Identifier: MIT
// lib/overlay-room.ts 的纯函数（#382，vibedesign 026「浮层避让」）：可用范围、固定栏、渐隐、跟随光标的回差。
// 属性式：随机输入下性质恒成立；期望值不经被测函数算。用例数默认每条 300，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  FOLLOW_HYSTERESIS,
  OVERLAY_EDGE,
  OVERLAY_OFFSET,
  availableRoom,
  collisionPaddingOf,
  followSide,
  insetsOf,
  insideRoom,
  overflowFade,
  roomHeight,
  type FollowSide,
  type OverlayBar,
} from './overlay-room.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

describe('常量', () => {
  it('边距 16、离触发器 8、回差 24（issue #382 的判定表）', () => {
    expect(OVERLAY_EDGE).toBe(16)
    expect(OVERLAY_OFFSET).toBe(8)
    expect(FOLLOW_HYSTERESIS).toBe(24)
  })
})

describe('insetsOf：固定栏占去的高度', () => {
  it('吸顶栏取它的下沿、吸底栏取视窗高减它的上沿，同一边多根取最大', () => {
    const bars: OverlayBar[] = [
      { side: 'top', top: 0, bottom: 48 },
      { side: 'top', top: 0, bottom: 72 },
      { side: 'bottom', top: 760, bottom: 800 },
    ]
    expect(insetsOf(bars, 800)).toEqual({ top: 72, bottom: 40 })
  })

  it('没有栏、栏没高度（display:none 量出来全 0）、栏滚出视窗：都是 0', () => {
    expect(insetsOf([], 800)).toEqual({ top: 0, bottom: 0 })
    expect(insetsOf([{ side: 'bottom', top: 0, bottom: 0 }], 800)).toEqual({ top: 0, bottom: 0 })
    expect(insetsOf([{ side: 'top', top: -60, bottom: -10 }], 800)).toEqual({ top: 0, bottom: 0 })
    expect(insetsOf([{ side: 'bottom', top: 900, bottom: 960 }], 800)).toEqual({ top: 0, bottom: 0 })
  })

  it('任意栏：结果在 0 到视窗高之间，且不小于单根栏占去的', () => {
    const bar = fc
      .record({
        side: fc.constantFrom<'top' | 'bottom'>('top', 'bottom'),
        top: fc.integer({ min: -400, max: 1200 }),
        height: fc.integer({ min: 0, max: 300 }),
      })
      .map(({ side, top, height }): OverlayBar => ({ side, top, bottom: top + height }))
    fc.assert(
      fc.property(fc.array(bar, { maxLength: 6 }), fc.integer({ min: 200, max: 1400 }), (bars, vh) => {
        const out = insetsOf(bars, vh)
        expect(out.top).toBeGreaterThanOrEqual(0)
        expect(out.bottom).toBeGreaterThanOrEqual(0)
        expect(out.top).toBeLessThanOrEqual(vh)
        expect(out.bottom).toBeLessThanOrEqual(vh)
        for (const one of bars) {
          const alone = insetsOf([one], vh)
          expect(out.top).toBeGreaterThanOrEqual(alone.top)
          expect(out.bottom).toBeGreaterThanOrEqual(alone.bottom)
        }
      }),
      params,
    )
  })
})

describe('collisionPaddingOf / availableRoom：可用范围', () => {
  it('没有固定栏：四边各 16', () => {
    expect(collisionPaddingOf()).toEqual({ top: 16, right: 16, bottom: 16, left: 16 })
  })

  it('固定栏：上下在 16 的基础上加栏高', () => {
    expect(collisionPaddingOf({ top: 48, bottom: 32 })).toEqual({ top: 64, right: 16, bottom: 48, left: 16 })
  })

  it('可用范围 = 视窗四边内缩；高 = 视窗高 - 32 - 栏高（不会是负的）', () => {
    const room = availableRoom({ width: 1000, height: 700 }, collisionPaddingOf({ top: 48, bottom: 0 }))
    expect(room).toEqual({ top: 64, left: 16, right: 984, bottom: 684 })
    expect(roomHeight(room)).toBe(620)
    expect(roomHeight(availableRoom({ width: 100, height: 40 }, collisionPaddingOf()))).toBe(8)
    expect(roomHeight(availableRoom({ width: 100, height: 20 }, collisionPaddingOf()))).toBe(0)
  })

  it('矩形在范围内 ⇔ 离四边都 ≥ 16（容差 1）', () => {
    const room = availableRoom({ width: 800, height: 600 }, collisionPaddingOf())
    expect(insideRoom({ top: 16, left: 16, right: 784, bottom: 584 }, room)).toBe(true)
    expect(insideRoom({ top: 15.5, left: 16, right: 784, bottom: 584 }, room)).toBe(true)
    expect(insideRoom({ top: 14, left: 16, right: 784, bottom: 584 }, room)).toBe(false)
    expect(insideRoom({ top: 16, left: 16, right: 786, bottom: 584 }, room)).toBe(false)
  })
})

describe('overflowFade：哪一头渐隐', () => {
  it('内容没溢出：哪头都不渐隐', () => {
    expect(overflowFade({ scrollTop: 0, scrollHeight: 200, clientHeight: 200 })).toEqual({ top: false, bottom: false })
    expect(overflowFade({ scrollTop: 0, scrollHeight: 200.5, clientHeight: 200 })).toEqual({
      top: false,
      bottom: false,
    })
  })

  it('溢出：在顶 → 只有底下；中间 → 两头；滚到底 → 只有顶上', () => {
    expect(overflowFade({ scrollTop: 0, scrollHeight: 500, clientHeight: 200 })).toEqual({ top: false, bottom: true })
    expect(overflowFade({ scrollTop: 100, scrollHeight: 500, clientHeight: 200 })).toEqual({ top: true, bottom: true })
    expect(overflowFade({ scrollTop: 300, scrollHeight: 500, clientHeight: 200 })).toEqual({ top: true, bottom: false })
  })

  it('任意尺寸：没溢出就都不出；溢出时至少有一头出；顶与底不会同时没有', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 40, max: 800 }),
        fc.integer({ min: 0, max: 2000 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (clientHeight, extra, at) => {
          const scrollHeight = clientHeight + extra
          const scrollTop = Math.round((scrollHeight - clientHeight) * at)
          const out = overflowFade({ scrollTop, scrollHeight, clientHeight })
          if (extra <= 1) expect(out).toEqual({ top: false, bottom: false })
          else expect(out.top || out.bottom).toBe(true)
          expect(out.top).toBe(extra > 1 && scrollTop > 1)
          expect(out.bottom).toBe(extra > 1 && scrollTop + clientHeight < scrollHeight - 1)
        },
      ),
      params,
    )
  })
})

describe('followSide：跟随光标的气泡换边，带回差', () => {
  const LINE = 400

  it('默认右边；越过换边线翻到左边；退回线左边不够 24px 不换回，再多退才换回', () => {
    expect(followSide('right', 300, LINE)).toBe('right')
    expect(followSide('right', 400, LINE)).toBe('right') // 正在线上还不翻
    expect(followSide('right', 401, LINE)).toBe('left')
    expect(followSide('left', 390, LINE)).toBe('left')
    expect(followSide('left', 376, LINE)).toBe('left') // 退了 24px 整，还不换回
    expect(followSide('left', 375.9, LINE)).toBe('right')
  })

  it('死区 [线 - 24, 线]：光标在里面怎么来回，气泡都不换边（两个起点都一样）', () => {
    const inBand = fc.array(fc.integer({ min: LINE - FOLLOW_HYSTERESIS, max: LINE }), { minLength: 1, maxLength: 40 })
    for (const start of ['left', 'right'] as const) {
      fc.assert(
        fc.property(inBand, (xs) => {
          let side: FollowSide = start
          for (const x of xs) {
            side = followSide(side, x, LINE)
            expect(side).toBe(start)
          }
        }),
        params,
      )
    }
  })

  it('线两侧各 24px 内来回（右侧 > 线 会翻）：翻一次以后在 [线 - 24, 线 + 24] 里来回不再换', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: LINE - FOLLOW_HYSTERESIS, max: LINE + FOLLOW_HYSTERESIS }), {
          minLength: 2,
          maxLength: 60,
        }),
        (xs) => {
          let side: FollowSide = 'right'
          let flips = 0
          for (const x of xs) {
            const next = followSide(side, x, LINE)
            if (next !== side) flips += 1
            side = next
          }
          // 区间里最多翻一次（右 → 左）：翻到左以后，区间的最左端正好是死区边界，到不了「线 - 24 - 1」。
          expect(flips).toBeLessThanOrEqual(1)
        },
      ),
      params,
    )
  })

  it('远离换边线时与没有回差的朴素判断一致（x > 线 ⇒ 左，x < 线 - 24 ⇒ 右），不管上一次在哪', () => {
    fc.assert(
      fc.property(fc.constantFrom<FollowSide>('left', 'right'), fc.integer({ min: -2000, max: 2000 }), (prev, x) => {
        if (x > LINE) expect(followSide(prev, x, LINE)).toBe('left')
        if (x < LINE - FOLLOW_HYSTERESIS) expect(followSide(prev, x, LINE)).toBe('right')
      }),
      params,
    )
  })

  it('不是有限数时保持原样', () => {
    expect(followSide('left', Number.NaN, LINE)).toBe('left')
    expect(followSide('right', 10, Number.NaN)).toBe('right')
  })
})
