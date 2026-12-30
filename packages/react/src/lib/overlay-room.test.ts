// SPDX-License-Identifier: MIT
// lib/overlay-room.ts 的纯函数（#382，vibedesign 026「浮层避让」）：可用范围、固定栏、渐隐、跟随光标的回差。
// 属性式：随机输入下性质恒成立；期望值不经被测函数算。用例数默认每条 300，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  FOLLOW_HYSTERESIS,
  OVERLAY_EDGE,
  OVERLAY_OFFSET,
  anchorDetached,
  availableRoom,
  collisionPaddingOf,
  followLine,
  followSide,
  pickPlacement,
  placedBox,
  type Side,
  insetsOf,
  insideRoom,
  overflowFade,
  roomHeight,
  type FollowSide,
  type OverlayBar,
  uniformPadding,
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

  it('只溢出 2px、正滚在中间：两头各藏 1px，都在容差里，哪头都不出', () => {
    expect(overflowFade({ scrollTop: 1, scrollHeight: 42, clientHeight: 40 })).toEqual({ top: false, bottom: false })
  })

  it('任意尺寸：没溢出就都不出；溢出超过两倍容差时至少有一头出', () => {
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
          // 两头各有 1px 容差：溢出不超过 2px 时，可以两头都不出（上一条用例）。
          if (extra > 2) expect(out.top || out.bottom).toBe(true)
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

describe('followLine：换边线按气泡实际宽算', () => {
  it('光标右侧剩余 < 气泡宽 + 16 才翻：线 = 绘图区宽 - 气泡宽 - 16', () => {
    expect(followLine(800, 120)).toBe(664)
    // 线上刚好放得下（右侧剩 136 = 120 + 16）不翻，再右一点翻
    expect(followSide('right', 664, followLine(800, 120))).toBe('right')
    expect(followSide('right', 665, followLine(800, 120))).toBe('left')
  })

  it('绘图区窄到左右都放不下：退回正中', () => {
    expect(followLine(200, 150)).toBe(100)
  })

  it('任意尺寸：线在 [宽/2, 宽] 之内；气泡越宽线越靠左（不超过）；右侧放得下时光标在线上不翻', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 2000 }),
        fc.integer({ min: 20, max: 600 }),
        fc.integer({ min: 20, max: 600 }),
        (width, a, b) => {
          const [narrow, wide] = a <= b ? [a, b] : [b, a]
          const line = followLine(width, narrow)
          expect(line).toBeGreaterThanOrEqual(width / 2)
          expect(line).toBeLessThanOrEqual(width)
          expect(followLine(width, wide)).toBeLessThanOrEqual(line)
          // 光标在线上或线左：气泡（光标右 + 气泡宽）没有出绘图区右沿，除非线被拉回了正中
          if (width - narrow - 16 >= width / 2) expect(line + narrow + 16).toBeLessThanOrEqual(width)
        },
      ),
      params,
    )
  })
})

describe('pickPlacement：Tooltip 的方位择优', () => {
  const SIDES: Side[] = ['top', 'bottom', 'left', 'right']
  const VP = fc.record({ width: fc.integer({ min: 240, max: 1600 }), height: fc.integer({ min: 160, max: 1000 }) })
  const arbitrary = fc
    .record({
      vp: VP,
      bar: fc.record({ top: fc.integer({ min: 0, max: 80 }), bottom: fc.integer({ min: 0, max: 80 }) }),
      size: fc.record({ width: fc.integer({ min: 20, max: 420 }), height: fc.integer({ min: 14, max: 260 }) }),
      tsize: fc.record({ width: fc.integer({ min: 12, max: 160 }), height: fc.integer({ min: 12, max: 60 }) }),
      fx: fc.double({ min: 0, max: 1, noNaN: true }),
      fy: fc.double({ min: 0, max: 1, noNaN: true }),
      side: fc.constantFrom(...SIDES),
    })
    .map(({ vp, bar, size, tsize, fx, fy, side }) => {
      const left = Math.round(fx * Math.max(0, vp.width - tsize.width))
      const top = Math.round(fy * Math.max(0, vp.height - tsize.height))
      return {
        room: availableRoom(vp, collisionPaddingOf(bar)),
        trigger: { top, left, right: left + tsize.width, bottom: top + tsize.height },
        size,
        side,
      }
    })

  // 期望值不经被测函数：这一侧主轴上还剩多少、交叉轴上可用多宽，都在这里直接算。
  const space = (
    c: {
      trigger: { top: number; left: number; right: number; bottom: number }
      room: { top: number; left: number; right: number; bottom: number }
    },
    s: Side,
  ) =>
    ({
      top: c.trigger.top - 8 - c.room.top,
      bottom: c.room.bottom - c.trigger.bottom - 8,
      left: c.trigger.left - 8 - c.room.left,
      right: c.room.right - c.trigger.right - 8,
    })[s]
  const fitsSide = (c: Parameters<typeof space>[0] & { size: { width: number; height: number } }, s: Side) => {
    const horizontal = s === 'left' || s === 'right'
    const main = horizontal ? c.size.width : c.size.height
    const crossRoom = horizontal ? c.room.bottom - c.room.top : c.room.right - c.room.left
    const cross = horizontal ? c.size.height : c.size.width
    const near = {
      top: c.trigger.top - 8 <= c.room.bottom,
      bottom: c.trigger.bottom + 8 >= c.room.top,
      left: c.trigger.left - 8 <= c.room.right,
      right: c.trigger.right + 8 >= c.room.left,
    }[s]
    return space(c, s) >= main && cross <= crossRoom && near
  }
  const visibleArea = (c: Parameters<typeof fitsSide>[0], s: Side) => {
    const horizontal = s === 'left' || s === 'right'
    const main = horizontal ? c.size.width : c.size.height
    const cross = horizontal ? c.size.height : c.size.width
    const crossRoom = horizontal ? c.room.bottom - c.room.top : c.room.right - c.room.left
    return Math.min(main, Math.max(0, space(c, s))) * Math.min(cross, Math.max(0, crossRoom))
  }
  const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

  it('有放得下的 side：选中的一定放得下，平移推回范围后整个在可用范围内、离触发器 8px', () => {
    fc.assert(
      fc.property(arbitrary, (c) => {
        const out = pickPlacement(c)
        if (!SIDES.some((s) => fitsSide(c, s))) return
        expect(out.fits).toBe(true)
        expect(fitsSide(c, out.side)).toBe(true)
        // 按选中的 side / align 放，交叉轴上被 Radix 平移推回范围（这里直接夹进去）以后，整个在范围内
        const box = placedBox(c.trigger, c.size, out)
        const horizontal = out.side === 'left' || out.side === 'right'
        const pushIn = (lo: number, hi: number, roomLo: number, roomHi: number) =>
          lo < roomLo ? roomLo - lo : hi > roomHi ? roomHi - hi : 0
        const dx = horizontal ? 0 : pushIn(box.left, box.right, c.room.left, c.room.right)
        const dy = horizontal ? pushIn(box.top, box.bottom, c.room.top, c.room.bottom) : 0
        const shifted = { top: box.top + dy, bottom: box.bottom + dy, left: box.left + dx, right: box.right + dx }
        expect(shifted.top).toBeGreaterThanOrEqual(c.room.top - 1e-6)
        expect(shifted.bottom).toBeLessThanOrEqual(c.room.bottom + 1e-6)
        expect(shifted.left).toBeGreaterThanOrEqual(c.room.left - 1e-6)
        expect(shifted.right).toBeLessThanOrEqual(c.room.right + 1e-6)
        const gap = {
          top: c.trigger.top - box.bottom,
          bottom: box.top - c.trigger.bottom,
          left: c.trigger.left - box.right,
          right: box.left - c.trigger.right,
        }[out.side]
        expect(gap).toBeCloseTo(8, 6)
      }),
      params,
    )
  })

  it('偏好顺序：给定 side 放得下就用它；否则对面；再否则两个侧轴之一', () => {
    fc.assert(
      fc.property(arbitrary, (c) => {
        const out = pickPlacement(c)
        if (fitsSide(c, c.side)) expect(out.side).toBe(c.side)
        else if (fitsSide(c, OPPOSITE[c.side])) expect(out.side).toBe(OPPOSITE[c.side])
        else if (SIDES.some((s) => fitsSide(c, s))) expect(out.side).not.toBe(c.side)
      }),
      params,
    )
  })

  it('align：能不平移放下就选 center → start → end 里第一个不用平移的，否则 center', () => {
    fc.assert(
      fc.property(arbitrary, (c) => {
        const out = pickPlacement(c)
        if (!out.fits) return
        const inside = (align: 'start' | 'center' | 'end') => {
          const b = placedBox(c.trigger, c.size, { side: out.side, align })
          return b.top >= c.room.top && b.left >= c.room.left && b.right <= c.room.right && b.bottom <= c.room.bottom
        }
        const first = (['center', 'start', 'end'] as const).find(inside)
        expect(out.align).toBe(first ?? 'center')
      }),
      params,
    )
  })

  it('四个 side 都放不下：选可见面积最大的（面积相同按偏好顺序），fits 为 false', () => {
    fc.assert(
      fc.property(arbitrary, (c) => {
        const out = pickPlacement(c)
        if (SIDES.some((s) => fitsSide(c, s))) return
        expect(out.fits).toBe(false)
        for (const s of SIDES) expect(visibleArea(c, out.side)).toBeGreaterThanOrEqual(visibleArea(c, s) - 1e-6)
      }),
      params,
    )
  })

  it('例：上下都放不下、右边放得下 → 换到右边；够放时用偏好的 side', () => {
    const room = availableRoom({ width: 480, height: 320 }, collisionPaddingOf())
    const trigger = { left: 20, right: 64, top: 146, bottom: 174 }
    expect(pickPlacement({ trigger, size: { width: 120, height: 250 }, room, side: 'top' })).toMatchObject({
      side: 'right',
      fits: true,
    })
    expect(pickPlacement({ trigger, size: { width: 120, height: 40 }, room, side: 'top' })).toMatchObject({
      side: 'top',
      align: 'start',
      fits: true,
    })
  })
})

describe('uniformPadding：UI SDK 的 collisionPadding 只收一个数', () => {
  it('没有固定栏时就是 16', () => {
    expect(uniformPadding(collisionPaddingOf())).toBe(16)
  })
  it('取四边最大：任何一边都不比分边的留白少（只会离边更远、不会更近）', () => {
    fc.assert(
      fc.property(fc.nat(400), fc.nat(400), (top, bottom) => {
        const padding = collisionPaddingOf({ top, bottom })
        const one = uniformPadding(padding)
        expect(one).toBe(16 + Math.max(top, bottom))
        for (const side of [padding.top, padding.right, padding.bottom, padding.left])
          expect(one).toBeGreaterThanOrEqual(side)
      }),
      params,
    )
  })
})

describe('anchorDetached：触发器滚走就藏（补 UI SDK 没有的 hideWhenDetached）', () => {
  const room = availableRoom({ width: 480, height: 400 }, collisionPaddingOf({ top: 48, bottom: 0 }, 0))
  const box = (top: number, height = 28, left = 200, width = 44) => ({
    top,
    bottom: top + height,
    left,
    right: left + width,
  })
  it('整个在吸顶栏下面才藏；露出一点不藏', () => {
    expect(anchorDetached(box(8), room)).toBe(true)
    expect(anchorDetached(box(20), room)).toBe(true)
    expect(anchorDetached(box(20, 29), room)).toBe(false)
    expect(anchorDetached(box(200), room)).toBe(false)
  })
  it('滚出视窗底、左、右也藏', () => {
    expect(anchorDetached(box(400), room)).toBe(true)
    expect(anchorDetached(box(100, 28, -60), room)).toBe(true)
    expect(anchorDetached(box(100, 28, 480), room)).toBe(true)
  })
  it('性质：藏 ⇔ 与范围没有交集', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -600, max: 1000 }),
        fc.integer({ min: -600, max: 1000 }),
        fc.integer({ min: 1, max: 200 }),
        (top, left, size) => {
          const t = box(top, size, left, size)
          const overlaps = t.bottom > room.top && t.top < room.bottom && t.right > room.left && t.left < room.right
          expect(anchorDetached(t, room)).toBe(!overlaps)
        },
      ),
      params,
    )
  })
})
