// SPDX-License-Identifier: MIT
// #387 第二批（B）的数学先于视觉：尾尖原点、按下位移 = 阴影差、离场补位高度守恒、五种滚动映射的端点与单调、
// 显影阈值单调且终点全亮、描边长度 = 路径长度。
import { describe, expect, it } from 'vite-plus/test'
import {
  bubbleOutline,
  bubbleRadii,
  hasTail,
  outlinePath,
  popFrame,
  scaleAbout,
  tailTip,
  TAIL_W,
  type BubblePosition,
  type BubbleSide,
} from './bubble-shape.ts'
import {
  CARD_EXIT_VARIANTS,
  exitFrame,
  exitPhases,
  shatterDots,
  SHATTER_PITCH,
  stackLayout,
} from './card-exit-model.ts'
import {
  luminance,
  revealAmount,
  revealedCount,
  revealKey,
  revealThreshold,
  waitLevel,
  WAIT_MAX,
  WAIT_MIN,
  WAVE_HZ,
} from './dot-reveal-model.ts'
import {
  cardKeyframes,
  PARALLAX_STEP,
  SCROLL_CARDS_MODES,
  scrollCardFrame,
  STACK_PEEK,
  STACK_SCALE,
  type ScrollCardsMode,
} from './scroll-card-maps.ts'
import { drawProgress, shapeLength, strokeDash } from './stroke-draw.ts'
import { shadowDirection, tactileFrame, TACTILE_PRESETS, type TactileVariant } from './tactile-light.ts'

const SIDES: BubbleSide[] = ['start', 'end']
const POSITIONS: BubblePosition[] = ['single', 'first', 'middle', 'last']
const close = (a: readonly [number, number], b: readonly [number, number]) => {
  expect(a[0]).toBeCloseTo(b[0], 9)
  expect(a[1]).toBeCloseTo(b[1], 9)
}

describe('MessageBubble 几何', () => {
  for (const side of SIDES)
    for (const position of POSITIONS)
      it(`${side} · ${position}：轮廓首尾相接、闭合，尾巴有无跟位置走`, () => {
        for (const [w, h] of [
          [120, 36],
          [40, 24],
          [260, 140],
        ] as const) {
          const tail = hasTail(position)
          const segs = bubbleOutline(w, h, bubbleRadii(position, side), side, tail)
          for (let i = 1; i < segs.length; i += 1) close(segs[i]!.from, segs[i - 1]!.to)
          close(segs.at(-1)!.to, segs[0]!.from)
          const tip = tailTip(side, w, h)
          const ends = segs.map((s) => s.to)
          expect(ends.some(([x, y]) => x === tip[0] && y === tip[1])).toBe(tail)
          expect(outlinePath(segs).endsWith('Z')).toBe(true)
        }
      })

  it('尾尖是弹出原点：轮廓上的尖点与 transform-origin 重合，缩放任意倍尖点不动', () => {
    for (const side of SIDES) {
      const [w, h] = [150, 48]
      const tip = tailTip(side, w, h)
      const segs = bubbleOutline(w, h, bubbleRadii('single', side), side, true)
      const sharp = segs.find((s) => s.kind === 'cubic' && s.to[0] === tip[0] && s.to[1] === tip[1])
      expect(sharp, '有一段贝塞尔落在尖点').toBeDefined()
      expect(tip[1]).toBe(h)
      expect(side === 'start' ? tip[0] : tip[0] - w).toBe(side === 'start' ? -TAIL_W : TAIL_W)
      for (const s of [0.4, 0.7, 1]) close(scaleAbout(tip, tip, s), tip)
      // 尖点是整条轮廓在尾巴那一侧最外的点。
      const xs = segs.flatMap((seg) => [seg.from[0], seg.to[0]])
      expect(side === 'start' ? Math.min(...xs) : Math.max(...xs)).toBe(tip[0])
    }
  })

  it('连续消息合并圆角：同侧相邻的两个角是小圆角，另一侧永远是大圆角', () => {
    for (const side of SIDES) {
      const group = (['first', 'middle', 'middle', 'last'] as const).map((p) => bubbleRadii(p, side))
      for (let i = 1; i < group.length; i += 1) {
        const [upper, lower] = [group[i - 1]!, group[i]!]
        if (side === 'start') {
          expect(upper.bl).toBeLessThan(upper.br)
          expect(lower.tl).toBeLessThan(lower.tr)
        } else {
          expect(upper.br).toBeLessThan(upper.bl)
          expect(lower.tr).toBeLessThan(lower.tl)
        }
      }
      for (const r of group) expect(side === 'start' ? [r.tr, r.br] : [r.tl, r.bl]).toEqual([16, 16])
      expect(Object.values(bubbleRadii('single', side))).toEqual([16, 16, 16, 16])
    }
  })

  it('弹出帧：0 是起始比例且透明，1 是原大不透明，缩放单调', () => {
    expect(popFrame(0).opacity).toBe(0)
    expect(popFrame(1)).toEqual({ scale: 1, opacity: 1 })
    for (let s = 1; s <= 50; s += 1) expect(popFrame(s / 50).scale).toBeGreaterThan(popFrame((s - 1) / 50).scale)
  })
})

describe('TactilePress 光照', () => {
  const VARIANTS = Object.keys(TACTILE_PRESETS) as TactileVariant[]
  for (const variant of VARIANTS)
    it(`${variant}：按下位移 = 阴影高度差，影子落点不动，光照方向不变`, () => {
      for (const light of [0, 45, 135, 200, 330]) {
        const f = tactileFrame(variant, light)
        const { rest, pressed } = TACTILE_PRESETS[variant]
        expect(Math.hypot(f.press.x, f.press.y)).toBeCloseTo(rest - pressed, 3)
        expect(f.press.x + f.pressed.x).toBeCloseTo(f.rest.x, 3)
        expect(f.press.y + f.pressed.y).toBeCloseTo(f.rest.y, 3)
        const d = shadowDirection(light)
        // 位移沿影子方向（与光源相背）。
        expect(f.press.x * d.x + f.press.y * d.y).toBeCloseTo(rest - pressed, 3)
        // 外投影子（非内阴影）的方向与 d 同向。
        for (const layer of [...f.restLayers, ...f.pressedLayers].filter((l) => !l.inset && l.color !== 'light'))
          if (layer.x || layer.y) expect(layer.x * d.y - layer.y * d.x).toBeCloseTo(0, 3)
      }
    })

  it('光从正上方来时影子朝正下，从左上来时朝右下', () => {
    expect(shadowDirection(0)).toEqual({ x: 0, y: 1 })
    const d = shadowDirection(315)
    expect(d.x).toBeGreaterThan(0)
    expect(d.y).toBeGreaterThan(0)
  })
})

describe('CardExit', () => {
  const HEIGHTS = [72, 120, 48, 96]
  const GAP = 8
  for (const variant of CARD_EXIT_VARIANTS)
    it(`${variant}：0 是原样，1 看不见，不透明度单调不增`, () => {
      expect(exitFrame(variant, 0)).toEqual({ opacity: 1, scale: 1, x: 0, y: 0 })
      expect(exitFrame(variant, 1).opacity).toBe(0)
      for (let s = 1; s <= 40; s += 1)
        expect(exitFrame(variant, s / 40).opacity).toBeLessThanOrEqual(exitFrame(variant, (s - 1) / 40).opacity)
    })

  it('邻居补位：离场后总高度 = 去掉那张的列表，每一帧总高度 = 原高 − p·(h + gap)，单调不增', () => {
    for (let index = 0; index < HEIGHTS.length; index += 1) {
      const before = stackLayout(HEIGHTS, GAP)
      const without = stackLayout(HEIGHTS.toSpliced(index, 1), GAP)
      const after = stackLayout(HEIGHTS, GAP, index, 1)
      expect(after.total).toBeCloseTo(without.total, 9)
      // 下面的邻居补到去掉那张后的位置；上面的不动。
      const kept = after.tops.filter((_, i) => i !== index)
      kept.forEach((top, k) => expect(top).toBeCloseTo(without.tops[k]!, 9))
      for (let i = 0; i < index; i += 1) expect(after.tops[i]).toBe(before.tops[i])
      let last = Infinity
      for (let s = 0; s <= 40; s += 1) {
        const p = s / 40
        const now = stackLayout(HEIGHTS, GAP, index, p)
        expect(now.total).toBeCloseTo(before.total - p * (HEIGHTS[index]! + GAP), 9)
        expect(now.total).toBeLessThanOrEqual(last + 1e-9)
        last = now.total
      }
    }
  })

  it('两段时序：折叠同时走，其余先离场后收高；两段都单调、终点都是 1', () => {
    for (const variant of CARD_EXIT_VARIANTS) {
      expect(exitPhases(variant, 0)).toEqual({ face: 0, collapse: 0 })
      expect(exitPhases(variant, 1)).toEqual({ face: 1, collapse: 1 })
      let prev = exitPhases(variant, 0)
      for (let s = 1; s <= 40; s += 1) {
        const now = exitPhases(variant, s / 40)
        expect(now.face).toBeGreaterThanOrEqual(prev.face)
        expect(now.collapse).toBeGreaterThanOrEqual(prev.collapse)
        // 收高开始时卡面已经走完（折叠除外）：邻居补位时不会被还看得见的卡面压住。
        if (variant !== 'collapse' && now.collapse > 0) expect(now.face).toBe(1)
        prev = now
      }
    }
  })

  it('碎裂点阵：铺满卡面、都在卡内、向外飞、同种子同输出', () => {
    const [w, h] = [300, 80]
    const dots = shatterDots(w, h)
    expect(dots).toHaveLength(Math.ceil(w / SHATTER_PITCH) * Math.ceil(h / SHATTER_PITCH))
    for (const d of dots) {
      expect(d.x).toBeGreaterThan(0)
      expect(d.x).toBeLessThanOrEqual(w)
      expect(d.y).toBeLessThanOrEqual(h)
      expect((d.x - w / 2) * d.dx).toBeGreaterThanOrEqual(0)
    }
    expect(shatterDots(w, h, SHATTER_PITCH, 3)).toEqual(shatterDots(w, h, SHATTER_PITCH, 3))
    expect(shatterDots(w, h, SHATTER_PITCH, 3)).not.toEqual(shatterDots(w, h, SHATTER_PITCH, 4))
  })
})

describe('ScrollCards 五种映射', () => {
  const SIZE = { width: 400, height: 300, card: 220 }
  const N = 5
  const frames = (mode: ScrollCardsMode, p: number) =>
    Array.from({ length: N }, (_, i) => scrollCardFrame(mode, p, i, N, SIZE))

  it('端点：P = 0 时第一张在位，P = 1 时最后一张在位', () => {
    for (const mode of SCROLL_CARDS_MODES) {
      const [first] = frames(mode, 0)
      const lastCard = frames(mode, 1).at(-1)!
      if (mode === 'parallax') continue
      if (mode !== 'fan') {
        expect(first!.x, mode).toBeCloseTo(0, 9)
        expect(first!.y, mode).toBeCloseTo(0, 9)
        expect(first!.z, mode).toBeCloseTo(0, 9)
      }
      if (mode !== 'fan') expect(lastCard.x, mode).toBeCloseTo(0, 9)
      expect(lastCard.z, mode).toBeCloseTo(0, 9)
      expect(lastCard.opacity, mode).toBe(1)
    }
    // stack：开头只有第一张在舞台里，其余在舞台底下；结尾全部压好，越靠下的缩得越多。
    frames('stack', 0)
      .slice(1)
      .forEach((f) => expect(f.y).toBe(SIZE.height))
    frames('stack', 1).forEach((f, i) => {
      expect(f.scale).toBeCloseTo(1 - STACK_SCALE * (N - 1 - i), 9)
      expect(f.y).toBeCloseTo(-STACK_PEEK * (N - 1 - i), 9)
    })
    // fan：开头叠成一摞，结尾左右对称张开。
    frames('fan', 0).forEach((f) => expect([f.rotate + 0, f.x + 0]).toEqual([0, 0]))
    const open = frames('fan', 1)
    expect(open[0]!.rotate).toBeCloseTo(-open[N - 1]!.rotate, 9)
    expect(open[2]!.rotate).toBe(0)
    // parallax：P = 0.5 时全部对齐；两端按层速度成比例。
    frames('parallax', 0.5).forEach((f) => expect(f.y).toBeCloseTo(0, 9))
    const top = frames('parallax', 0)
    expect(top[2]!.y / top[0]!.y).toBeCloseTo(1 + 2 * PARALLAX_STEP, 9)
    // parallax 的横向错开不超出舞台：最左卡左边 ≥ 0，最右卡右边 ≤ 舞台宽。
    for (const width of [180, 266, 400, 1200]) {
      const size = { width, height: 300, card: Math.min(180, width) }
      const row = Array.from({ length: N }, (_, i) => scrollCardFrame('parallax', 0.5, i, N, size))
      const half = (size.width - size.card) / 2
      expect(row[0]!.x).toBeGreaterThanOrEqual(-half - 1e-9)
      expect(row[N - 1]!.x).toBeLessThanOrEqual(half + 1e-9)
    }
    // depth：开头远处的越远越糊，结尾越过镜头的都淡没了。
    const far = frames('depth', 0)
    for (let i = 1; i < N; i += 1) expect(far[i]!.blur).toBeGreaterThan(far[i - 1]!.blur)
    frames('depth', 1)
      .slice(0, -1)
      .forEach((f) => expect(f.opacity).toBe(0))
  })

  it('单调：主通道随 P 单调（stack 的 y 与 scale 不增、fan 的 |角度| 不减、depth 的 z 增、carousel 的 x 减、parallax 的 y 减）', () => {
    const channel: Record<ScrollCardsMode, (f: ReturnType<typeof scrollCardFrame>, i: number) => number> = {
      stack: (f) => -f.y,
      fan: (f) => Math.abs(f.rotate),
      depth: (f) => f.z,
      carousel: (f) => -f.x,
      parallax: (f) => -f.y,
    }
    for (const mode of SCROLL_CARDS_MODES)
      for (let i = 0; i < N; i += 1) {
        let prev = -Infinity
        let prevScale = Infinity
        for (let s = 0; s <= 200; s += 1) {
          const f = scrollCardFrame(mode, s / 200, i, N, SIZE)
          const v = channel[mode](f, i)
          expect(v, `${mode} #${i} @${s}`).toBeGreaterThanOrEqual(prev - 1e-9)
          expect(f.scale).toBeLessThanOrEqual(prevScale + 1e-9)
          prev = v
          prevScale = f.scale
        }
      }
  })

  it('关键帧落在折点上：采样的首尾等于端点帧，offset 从 0 到 1 递增', () => {
    for (const mode of SCROLL_CARDS_MODES) {
      const keys = cardKeyframes(mode, 1, N, SIZE)
      expect(keys[0]!.offset).toBe(0)
      expect(keys.at(-1)!.offset).toBe(1)
      for (let k = 1; k < keys.length; k += 1) expect(keys[k]!.offset!).toBeGreaterThan(keys[k - 1]!.offset!)
      expect(keys.some((k) => k.offset === 0.25)).toBe(true)
    }
  })
})

describe('DotReveal', () => {
  it('显影阈值随进度严格单调下降：起点高于最亮，终点低于最暗', () => {
    expect(revealThreshold(0)).toBeGreaterThan(1)
    expect(revealThreshold(1)).toBeLessThan(0)
    for (let s = 1; s <= 100; s += 1) expect(revealThreshold(s / 100)).toBeLessThan(revealThreshold((s - 1) / 100))
  })

  it('显影的点数单调不减，起点 0 个，终点全亮（含纯黑与纯白）', () => {
    const lums = Float32Array.from({ length: 400 }, (_, i) => (i % 2 ? i / 399 : 1 - i / 399))
    lums[0] = 0
    lums[1] = 1
    for (const order of ['dark-first', 'bright-first'] as const) {
      expect(revealedCount(lums, 0, order)).toBe(0)
      expect(revealedCount(lums, 1, order)).toBe(lums.length)
      let prev = 0
      for (let s = 0; s <= 100; s += 1) {
        const n = revealedCount(lums, s / 100, order)
        expect(n).toBeGreaterThanOrEqual(prev)
        prev = n
      }
    }
    // 默认从暗到亮：同一时刻暗的那点显影程度不低于亮的；bright-first 反过来。
    const th = revealThreshold(0.4)
    expect(revealAmount(revealKey(0.2), th)).toBeGreaterThan(revealAmount(revealKey(0.9), th))
    expect(revealAmount(revealKey(0.9, 'bright-first'), th)).toBeGreaterThan(
      revealAmount(revealKey(0.2, 'bright-first'), th),
    )
  })

  it('等待波：不透明度在 [WAIT_MIN, WAIT_MAX]，周期 1 / WAVE_HZ', () => {
    for (let ix = 0; ix < 12; ix += 1)
      for (const t of [0, 0.37, 1.9]) {
        const v = waitLevel(ix, 3, 6, 4, t)
        expect(v).toBeGreaterThanOrEqual(WAIT_MIN - 1e-12)
        expect(v).toBeLessThanOrEqual(WAIT_MAX + 1e-12)
        expect(waitLevel(ix, 3, 6, 4, t + 1 / WAVE_HZ)).toBeCloseTo(v, 9)
      }
  })

  it('亮度：黑 0、白 1、绿比蓝亮', () => {
    expect(luminance(0, 0, 0)).toBe(0)
    expect(luminance(255, 255, 255)).toBeCloseTo(1, 9)
    expect(luminance(0, 200, 0)).toBeGreaterThan(luminance(0, 0, 200))
  })
})

describe('IconMotionCard 描边', () => {
  it('图元长度的闭式解', () => {
    expect(shapeLength({ kind: 'line', x1: 0, y1: 0, x2: 3, y2: 4 })).toBe(5)
    expect(shapeLength({ kind: 'circle', r: 10 })).toBeCloseTo(20 * Math.PI, 9)
    expect(shapeLength({ kind: 'rect', width: 4, height: 6 })).toBe(20)
    expect(
      shapeLength({
        kind: 'polyline',
        closed: true,
        points: [
          [0, 0],
          [4, 0],
          [4, 3],
        ],
      }),
    ).toBe(12)
  })

  it('dasharray = 路径长度；进度 0 时 offset = 长度（全藏），1 时 0（画完），每条单调', () => {
    const lengths = [12, 31.4, 5, 80]
    expect(strokeDash(lengths, 0).map((d) => [d.array, d.offset])).toEqual(lengths.map((l) => [l, l]))
    expect(strokeDash(lengths, 1).map((d) => d.offset)).toEqual([0, 0, 0, 0])
    for (let s = 1; s <= 60; s += 1) {
      const now = strokeDash(lengths, s / 60)
      const prev = strokeDash(lengths, (s - 1) / 60)
      now.forEach((d, i) => {
        expect(d.array).toBe(lengths[i])
        expect(d.offset).toBeLessThanOrEqual(prev[i]!.offset)
      })
    }
    // 先画的不落后于后画的。
    expect(drawProgress(0.3, 0, 4)).toBeGreaterThanOrEqual(drawProgress(0.3, 1, 4))
  })
})
