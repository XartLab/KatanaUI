// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { MOTION_TOKENS, STAGGER_MAX, staggerMs } from '../lib/motion-driver/tokens.ts'
import { Beeswarm, type BeeswarmDatum } from './beeswarm.tsx'
import { nearestSwarmDot, nextSwarmDot, normalizedRange, selectedItems, swarmLayout } from './beeswarm-model.ts'
import { swarmTransition } from './beeswarm-motion.ts'

const ack = { key: 'ack', label: '确认耗时', format: (n: number) => n + 'ms' }
const cost = { key: 'cost', label: '费用' }
const point = (id: string, value: number, venue = 'A'): BeeswarmDatum => ({
  id,
  label: id,
  category: venue,
  values: { ack: value, cost: -value },
  groups: { venue },
})
const data = [point('late', 125, 'B'), point('tie-b', 25), point('fast', 10, 'B'), point('tie-a', 25)]
const groups = { by: 'venue', order: { venue: ['B', 'A'] } }
const layout = swarmLayout(data, ack, groups, [], 612, 288)
const props = {
  label: '回报',
  metrics: [ack, cost],
  metric: ack.key,
  data,
  categories: [
    { key: 'A', label: '甲' },
    { key: 'B', label: '乙' },
  ],
}

describe('Beeswarm', () => {
  it('按同一横轴比较各行，键盘跨行取最近值，在相同耗时内也能逐笔走', () => {
    expect(layout.rows.map(({ label }) => label)).toEqual(['B', 'A'])
    expect(nextSwarmDot(layout, null, 'Home')?.item.id).toBe('fast')
    expect(nextSwarmDot(layout, 'fast', 'ArrowDown')?.item.id).toBe('tie-a')
    expect(nextSwarmDot(layout, 'tie-a', 'ArrowRight')?.item.id).toBe('tie-b')
    expect(nextSwarmDot(layout, 'tie-b', 'ArrowUp')?.item.id).toBe('fast')
    expect(nextSwarmDot(layout, null, 'End')?.item.id).toBe('late')
    expect(nextSwarmDot(layout, 'fast', 'ArrowLeft')?.item.id).toBe('fast')
    expect(layout.dots[1]!.x).toBe(layout.dots[2]!.x)
    expect(layout.dots[1]!.y).not.toBe(layout.dots[2]!.y)
  })

  it('隐藏一类后保持横轴范围和类别计数，逆向拖选两端都计入，返回原始对象', () => {
    const filtered = swarmLayout(data, ack, groups, ['B'], 612, 288)
    expect(filtered.counts.get('B')).toBe(2)
    expect(filtered.dots.map((dot) => dot.x)).toEqual(layout.dots.slice(1, 3).map((dot) => dot.x))
    expect(selectedItems(filtered.dots, normalizedRange([30, 25]))).toEqual([data[3], data[1]])
    expect(selectedItems(filtered.dots, null)[0]).toBe(data[3])
    expect(filtered.all.filter((dot) => dot.r === 0)).toHaveLength(2)
    expect(normalizedRange([NaN, 3])).toBeNull()
  })

  it('按屏幕当前位置找最近点，目标点与移动中点不同，超过 24px 不命中', () => {
    const poses = new Map([['fast', { x: 47, y: 90 }]])
    expect(nearestSwarmDot(layout.dots, 47, 114, poses)?.item.id).toBe('fast')
    expect(nearestSwarmDot(layout.dots, 47, 115, poses)).toBeUndefined()
  })

  it('窄面板、同值密集与零值保持每笔独立，圆不相交，不删点，不改动横轴', () => {
    const many = Array.from({ length: 96 }, (_, i) => point(String(i), i % 3 === 0 ? 0 : i % 17))
    const { dots, plotHeight, position } = swarmLayout(many, ack, undefined, [], 172, 76)
    expect(dots).toHaveLength(many.length)
    for (const [i, dot] of dots.entries()) {
      expect(dot.r).toBeGreaterThan(0)
      expect(dot.y - dot.r).toBeGreaterThanOrEqual(0)
      expect(dot.y + dot.r).toBeLessThanOrEqual(plotHeight)
      expect(dot.x).toBe(position(dot.value))
      for (const other of dots.slice(0, i)) {
        expect(Math.hypot(other.x - dot.x, other.y - dot.y)).toBeGreaterThanOrEqual(other.r + dot.r)
      }
    }
  })

  it('对数轴排除无效数与非正值，反算最左最右不丢边界成交', () => {
    const inputs = [point('a', 0), point('b', 0.003), point('c', 311), point('d', NaN), point('e', -1)]
    const log = swarmLayout(inputs, { ...ack, scale: 'log' }, undefined, [], 612, 288)
    expect(log.dots.map(({ value }) => value)).toEqual([0.003, 311])
    expect(log.valueAt(log.dots[0]!.x)).toBe(0.003)
    expect(log.valueAt(log.dots[1]!.x)).toBe(311)
    expect(log.valueAt(log.position(1))).toBeCloseTo(1)
    expect(swarmLayout(inputs, undefined, undefined, [], 180, 90).dots).toEqual([])
  })

  it('不同横坐标依次起步，中途重排不跳到旧终点，转向后在新目标停下', () => {
    const initial = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }
    const later = { ...initial }
    const first = swarmTransition(initial, layout.dots[0]!, 0)
    const last = swarmTransition(later, layout.dots.at(-1)!, 1)
    const dt = staggerMs(STAGGER_MAX) / 2
    first(dt)
    last(dt)
    expect(initial.x).toBeGreaterThan(0)
    expect(later.x).toBe(0)
    const previous = { ...initial }
    const target = layout.dots[2]!
    const retargeted = swarmTransition(initial, target, 1)
    expect(initial).toEqual(previous)
    expect(retargeted(MOTION_TOKENS.gentle.ms + 1)).toBe(false)
    expect(initial).toEqual({ x: target.x, y: target.y, r: target.r, vx: 0, vy: 0, vr: 0 })
  })

  it('受控选区和清空均更新摘要与读屏表，紧凑图可省去图例', () => {
    const presentation = {
      summarize: (shown: BeeswarmDatum[], brushed: boolean) => (brushed ? '已选' : '全部') + shown.length,
    }
    const html = renderToStaticMarkup(
      <Beeswarm {...props} presentation={presentation} interaction={{ brush: [25, 25] }} />,
    )
    expect(html).toContain('已选2')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('k-beeswarm-brush')
    expect(html).toContain('<td>125ms</td><td>-125</td>')
    expect(html.indexOf('fast')).toBeLessThan(html.indexOf('late'))
    const cleared = renderToStaticMarkup(
      <Beeswarm
        {...props}
        presentation={{ ...presentation, variant: 'compact' }}
        interaction={{ brush: null, hiddenCategories: ['A'] }}
      />,
    )
    expect(cleared).toContain('全部2')
    expect(cleared).not.toContain('k-beeswarm-brush')
    expect(cleared).not.toContain('aria-pressed')
    expect(cleared).toContain('var(--series-2)')
  })

  it('全部隐藏仍保留恢复入口和空态', () => {
    const html = renderToStaticMarkup(
      <Beeswarm
        {...props}
        presentation={{ emptyLabel: '暂无逐笔' }}
        interaction={{ defaultHiddenCategories: ['A', 'B'] }}
      />,
    )
    expect(html).toContain('暂无逐笔')
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(2)
  })
})
