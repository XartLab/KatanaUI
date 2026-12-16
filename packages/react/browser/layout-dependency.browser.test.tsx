// SPDX-License-Identifier: MIT
// 选中块只在换项时滑，尺寸变化直接落位（#503）。
// 选中块（ToggleGroup 的 pill、Pagination 的当前页底块、FloatingNavbar 的底块、ThemeSelector 的环、AiArtifact 的页签指示、PixelBrushCanvas 的工具底块）都是 motion 的 layoutId 元素：
// 没写 layoutDependency 时每次重渲染都量一遍，父级改宽度、挪位置而重渲染时，选中块从旧位置「飞」过去，中途是「选中项黑字、没底色」。
// 这里只量几何：改容器宽 / 挪位置后两帧内，选中块相对选中项的偏移回到静止时的值；换选中项时中途帧既不在起点也不在终点（滑动还在）。
// 只查行为、不截图（fast 按文件里有没有那个主题名认截图文件，所以这里的主题选项不用那个名字）。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { AiArtifact, FloatingNavbar, Pagination, ThemeSelector, ToggleGroup, ToggleGroupItem } from '../src/index.ts'
import { PixelBrushCanvasUsage } from '../gallery/usage/PixelBrushCanvasUsage.tsx'
import type { ThemeOption } from '../src/index.ts'
import { mount } from './render.tsx'

// render.tsx 在根上写 data-motion="system"；量的是默认的完整动效，每条先删、测完还原。
beforeEach(() => {
  delete document.documentElement.dataset.motion
})
afterEach(() => {
  document.documentElement.dataset.motion = 'system'
})

const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector)
  if (!el) throw new Error(`没找到 ${selector}`)
  return el
}
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** 把外层的 setState 交给测试；在 effect 里交出去，渲染里不碰外面的变量。 */
function controlled<T>(initial: T, render: (value: T) => ReactNode) {
  const handle: { set?: Dispatch<SetStateAction<T>> } = {}
  function Host() {
    const [value, setValue] = useState(initial)
    useLayoutEffect(() => {
      handle.set = setValue
    }, [])
    return <>{render(value)}</>
  }
  return {
    node: <Host />,
    set: (v: T) => {
      if (!handle.set) throw new Error('还没挂载')
      handle.set(() => v)
    },
  }
}

type Case = {
  name: string
  /** 外层状态 shift（0 或 1）改容器宽或左边距，件随之重渲染、位置变了，选中值不变。 */
  render: (shift: number) => ReactNode
  /** 选中块。 */
  pill: () => HTMLElement
  /** 选中块该贴着的那一项。 */
  host: () => HTMLElement
  /** 点了会换选中项的那一项。 */
  next: () => HTMLElement
}

/** 选中块相对所贴那一项的偏移（左、上、宽、高）。静止时是个常数，飞的时候不是。 */
const offset = (c: Case) => {
  const p = c.pill().getBoundingClientRect()
  const h = c.host().getBoundingClientRect()
  return [p.left - h.left, p.top - h.top, p.width - h.width, p.height - h.height]
}

async function landsOnResize(c: Case) {
  const h = controlled<number>(0, c.render)
  await mount(h.node)
  await wait(600) // 首屏的进场（Pagination 的页码错开、导航条）走完
  const rest = offset(c)
  const before = c.host().getBoundingClientRect().left
  h.set(1)
  await frame()
  await frame()
  const moved = c.host().getBoundingClientRect().left - before
  expect(Math.abs(moved), '选中项确实挪了位置（否则这条测不到东西）').toBeGreaterThan(20)
  const now = offset(c)
  for (const [i, v] of now.entries())
    expect(Math.abs(v - rest[i]!), `两帧内选中块贴回选中项（第 ${i} 维）`).toBeLessThan(1)
}

async function slidesOnSelect(c: Case) {
  await mount(<>{c.render(0)}</>)
  await wait(600)
  const start = c.pill().getBoundingClientRect().left
  c.next().click()
  const lefts: number[] = []
  const until = performance.now() + 700
  while (performance.now() < until) {
    await frame()
    lefts.push(c.pill().getBoundingClientRect().left)
  }
  const end = c.pill().getBoundingClientRect().left
  expect(Math.abs(end - start), '起点和终点不同').toBeGreaterThan(20)
  const lo = Math.min(start, end) + 2
  const hi = Math.max(start, end) - 2
  const between = lefts.filter((x) => x > lo && x < hi)
  expect(
    between.length,
    `中途帧在起点 ${start} 与终点 ${end} 之间（采样 ${lefts.map(Math.round).join(',')}）`,
  ).toBeGreaterThan(0)
}

const THEME_COLORS = { rail: '#111', panel: '#181818', line: '#333', strong: '#eee', muted: '#888', tile: '#222' }
const THEMES: readonly ThemeOption[] = [
  { value: 'dark', label: '深色', colors: THEME_COLORS },
  { value: 'dim', label: '暗灰', colors: THEME_COLORS },
]

function ToggleHost({ width }: { width: number }) {
  const [value, setValue] = useState('c')
  return (
    <div style={{ width }}>
      <ToggleGroup size="sm" fullWidth value={value} onValueChange={setValue} aria-label="周期">
        <ToggleGroupItem value="a">1分</ToggleGroupItem>
        <ToggleGroupItem value="b">5分</ToggleGroupItem>
        <ToggleGroupItem value="c">日线</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

function PaginationHost({ pad }: { pad: number }) {
  const [page, setPage] = useState(2)
  return (
    <div style={{ paddingLeft: pad }}>
      <Pagination
        page={page}
        totalPages={5}
        onPageChange={setPage}
        labels={{ nav: '分页', previous: '上一页', next: '下一页', page: (n) => `第 ${n} 页` }}
      />
    </div>
  )
}

const CASES: Case[] = [
  {
    name: 'ToggleGroup（sm）',
    render: (shift) => <ToggleHost width={shift ? 220 : 380} />,
    pill: () => q('[data-slot="toggle-group-pill"]'),
    host: () => q('[data-slot="toggle-group-pill"]').parentElement!,
    next: () => q('[data-slot="toggle-group-item"]'),
  },
  {
    name: 'Pagination',
    render: (shift) => <PaginationHost pad={shift ? 120 : 0} />,
    pill: () => q('[aria-current="page"] > span:first-child'),
    host: () => q('[aria-current="page"]'),
    next: () => q('[aria-label="第 4 页"]'),
  },
  {
    name: 'FloatingNavbar',
    render: (shift) => (
      <div style={{ position: 'relative', height: 80, width: shift ? 300 : 460 }}>
        <FloatingNavbar
          label="报告章节"
          hideOnScroll={false}
          items={[
            { id: 'summary', label: '摘要' },
            { id: 'risk', label: '风险' },
            { id: 'trades', label: '成交' },
          ]}
        />
      </div>
    ),
    pill: () => q('[data-slot="floating-navbar"] li > span'),
    host: () => q('[data-slot="floating-navbar"] li > span').parentElement!,
    next: () => q('[data-slot="floating-navbar"] li:last-child button'),
  },
  {
    name: 'ThemeSelector',
    render: (shift) => (
      <div style={{ paddingLeft: shift ? 120 : 8, paddingTop: 8 }}>
        <ThemeSelector themes={THEMES} label="主题" defaultValue="dark" />
      </div>
    ),
    pill: () => q('[data-slot="theme-selector-ring"]'),
    host: () => q('[data-slot="theme-selector-ring"]').parentElement!,
    next: () => q('[data-slot="theme-selector-item"][aria-checked="false"]'),
  },
  {
    name: 'AiArtifact',
    render: (shift) => (
      <div style={{ width: shift ? 260 : 440 }}>
        <AiArtifact
          title="策略参数"
          labels={{ preview: '预览', code: '代码', views: '视图' }}
          preview="快线 12 日 · 慢线 30 日"
          code={'{ "fast": 12, "slow": 30 }'}
        />
      </div>
    ),
    pill: () => q('[data-slot="ai-artifact-tab"][aria-selected="true"] > span:first-child'),
    host: () => q('[data-slot="ai-artifact-tab"][aria-selected="true"]'),
    next: () => q('[data-slot="ai-artifact-tab"][aria-selected="false"]'),
  },
  {
    name: 'PixelBrushCanvas（工具条）',
    render: (shift) => (
      <div style={{ paddingLeft: shift ? 120 : 0 }}>
        <PixelBrushCanvasUsage />
      </div>
    ),
    pill: () => q('[aria-pressed="true"][aria-keyshortcuts] > span:first-child'),
    host: () => q('[aria-pressed="true"][aria-keyshortcuts]'),
    next: () => q('[aria-pressed="false"][aria-keyshortcuts]'),
  },
]

const caseOf = (name: string) => CASES.find((c) => c.name === name)!

describe('选中块：尺寸变化直接落位，换项才滑（#503）', () => {
  // test 名写成字面量：截图覆盖的解析器（scripts/shot-coverage.mjs）认不出模板名和循环里的 describe。
  test('ToggleGroup（sm）：选中值不变、容器变了，两帧内选中块贴回选中项', () =>
    landsOnResize(caseOf('ToggleGroup（sm）')))
  test('ToggleGroup（sm）：换选中项时中途帧在起点与终点之间', () => slidesOnSelect(caseOf('ToggleGroup（sm）')))
  test('Pagination：选中值不变、容器变了，两帧内选中块贴回选中项', () => landsOnResize(caseOf('Pagination')))
  test('Pagination：换选中项时中途帧在起点与终点之间', () => slidesOnSelect(caseOf('Pagination')))
  test('FloatingNavbar：选中值不变、容器变了，两帧内选中块贴回选中项', () => landsOnResize(caseOf('FloatingNavbar')))
  test('FloatingNavbar：换选中项时中途帧在起点与终点之间', () => slidesOnSelect(caseOf('FloatingNavbar')))
  test('ThemeSelector：选中值不变、容器变了，两帧内选中块贴回选中项', () => landsOnResize(caseOf('ThemeSelector')))
  test('ThemeSelector：换选中项时中途帧在起点与终点之间', () => slidesOnSelect(caseOf('ThemeSelector')))
  test('AiArtifact：选中值不变、容器变了，两帧内选中块贴回选中项', () => landsOnResize(caseOf('AiArtifact')))
  test('AiArtifact：换选中项时中途帧在起点与终点之间', () => slidesOnSelect(caseOf('AiArtifact')))
  test('PixelBrushCanvas（工具条）：选中值不变、容器变了，两帧内选中块贴回选中项', () =>
    landsOnResize(caseOf('PixelBrushCanvas（工具条）')))
  test('PixelBrushCanvas（工具条）：换选中项时中途帧在起点与终点之间', () =>
    slidesOnSelect(caseOf('PixelBrushCanvas（工具条）')))
})
