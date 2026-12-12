// SPDX-License-Identifier: MIT
// 浮层避让的几何不变量（#382，vibedesign 026「浮层避让」，文档站「设计决策 · 浮层避让」）：能算的先算，手感另做视觉验收。
// 只量几何（getBoundingClientRect），不截图；单独一个文件，改了 lib/overlay-room.ts 或它接线的浮层件时 fast 只跑这一个（scripts/shot-coverage.mjs 的 BEHAVIOR_COVERS）。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RichPopover,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Toast,
  ToastViewport,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../src/index.ts'
import { LcdTooltip } from '../src/lib/chart/chart-kit/lcd-tooltip.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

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

/** 把组件内部的 setState 交给测试。 */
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

// ---------------------------------------------------------------------------------------------------------------------
// #382 浮层避让（vibedesign 026）：能算的先算——几组视口 × 触发器贴四边 / 四角，浮层矩形离视窗四边 ≥ 16px、离触发器 8px（翻转后同样）、
// 超长时高 ≤ 可用高度且内部可滚；Dialog 超长时标题与操作行都在视窗内；跟随光标的气泡在换边线上有 24px 回差；固定栏、Toast、滚走即藏。
// 容差 ±1px（亚像素取整）。手感与视觉归用户验收，这里只量几何。
// 触发器贴边留 2px：mount 把鼠标停在 (0,0)，贴着 (0,0) 会让悬停类浮层在测试开始前就开了。
// ---------------------------------------------------------------------------------------------------------------------

const EDGE = 16
const OFFSET = 8
const TOL = 1
const VIEWPORTS: readonly (readonly [number, number])[] = [
  [480, 320],
  [1000, 700],
]
const TRIGGER = { width: 44, height: 28 } as const
/** 触发器的八个落脚处（贴四边、贴四角），inset 是离视窗边的距离。 */
function spots(vw: number, vh: number) {
  const inset = 2
  const right = vw - TRIGGER.width - inset
  const bottom = vh - TRIGGER.height - inset
  const midX = Math.round((vw - TRIGGER.width) / 2)
  const midY = Math.round((vh - TRIGGER.height) / 2)
  return {
    'top-left': { left: inset, top: inset },
    top: { left: midX, top: inset },
    'top-right': { left: right, top: inset },
    left: { left: inset, top: midY },
    right: { left: right, top: midY },
    'bottom-left': { left: inset, top: bottom },
    bottom: { left: midX, top: bottom },
    'bottom-right': { left: right, top: bottom },
  } as const
}
type Spot = keyof ReturnType<typeof spots>
const triggerStyle = (spot: { left: number; top: number }) =>
  ({ position: 'fixed', left: spot.left, top: spot.top, width: TRIGGER.width, height: TRIGGER.height }) as const

const viewportSize = () => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
})
/** 矩形离视窗四边的距离。 */
function edgeGaps(r: DOMRect) {
  const { width, height } = viewportSize()
  return { top: r.top, left: r.left, right: width - r.right, bottom: height - r.bottom }
}
/** 浮层与触发器在主轴上的间隔（按 Radix / UI SDK 写在内容上的 data-side 判断浮层在哪一边）。 */
function gapToTrigger(content: Element, trigger: Element) {
  const c = content.getBoundingClientRect()
  const t = trigger.getBoundingClientRect()
  switch (content.getAttribute('data-side')) {
    case 'top':
      return t.top - c.bottom
    case 'bottom':
      return c.top - t.bottom
    case 'left':
      return t.left - c.right
    case 'right':
      return c.left - t.right
    default:
      throw new Error('内容上没有 data-side')
  }
}

/** 逐个视口、逐个落脚处：挂上、打开、等静止，再交给 check 量；失败信息带上视口与落脚处。 */
async function sweepOverlay(
  contentSelector: string,
  build: (spot: { left: number; top: number }) => ReactNode,
  open: (trigger: HTMLElement) => Promise<void>,
  check: (content: HTMLElement, trigger: HTMLElement, where: string) => void,
) {
  // 量的是落点，不是入场动画：减少动态效果（120ms 线性）让每一格几十个挂载快一些。
  document.documentElement.dataset.motion = 'reduce'
  for (const [vw, vh] of VIEWPORTS) {
    await page.viewport(vw, vh)
    for (const [name, spot] of Object.entries(spots(vw, vh))) {
      // 大视口里四边的落脚处与小视口里的同一类（贴边、居中），只留四个角：贴边的几何小视口里已经全量；快速模式一分钟的预算。
      if (vw > 600 && !name.includes('-')) continue
      const where = `${vw}x${vh} ${name as Spot}`
      await mount(build(spot))
      const trigger = q('[data-testid="anchor"]')
      await open(trigger)
      await settled({ frames: 1 })
      check(q(contentSelector), trigger, where)
    }
  }
}

/** 通用判定：四边 ≥ 16、离触发器 8、高度不超过可用高度。 */
function expectRoomAndOffset(content: HTMLElement, trigger: HTMLElement, where: string) {
  const r = content.getBoundingClientRect()
  const gaps = edgeGaps(r)
  for (const [edge, gap] of Object.entries(gaps)) {
    expect(gap, `${where}：浮层离视窗${edge}边 ${gap}px，要 ≥ 16`).toBeGreaterThanOrEqual(EDGE - TOL)
  }
  expect(
    Math.abs(gapToTrigger(content, trigger) - OFFSET),
    `${where}：离触发器 ${gapToTrigger(content, trigger)}px，要 8`,
  ).toBeLessThanOrEqual(TOL)
  expect(r.height, `${where}：高 ${r.height} 超过可用高度`).toBeLessThanOrEqual(viewportSize().height - 2 * EDGE + TOL)
}

const click = (trigger: HTMLElement) => userEvent.click(trigger)
const hover = (trigger: HTMLElement) => userEvent.hover(trigger)
const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => <p key={i}>第 {i + 1} 行：浮层里的一行说明文字</p>)

describe('浮层避让：几组视口 × 触发器贴四边与四角，离视窗 ≥ 16px、离触发器 8px', () => {
  test('Popover：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="popover-content"]',
      (spot) => (
        <Popover>
          <PopoverTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </PopoverTrigger>
          <PopoverContent>{lines(3)}</PopoverContent>
        </Popover>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('DropdownMenu：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="dropdown-menu-content"]',
      (spot) => (
        <DropdownMenu>
          <DropdownMenuTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {['一', '二', '三', '四', '五'].map((name) => (
              <DropdownMenuItem key={name}>菜单项{name}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('Tooltip：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="tooltip-content"]',
      (spot) => (
        <TooltipProvider delayDuration={0} skipDelayDuration={0}>
          <Tooltip>
            <TooltipTrigger data-testid="anchor" style={triggerStyle(spot)}>
              开
            </TooltipTrigger>
            <TooltipContent>这是一句比触发器宽得多的提示文字，用来逼出平移</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      hover,
      expectRoomAndOffset,
    ))

  test('Select：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="select-content"]',
      (spot) => (
        <Select>
          <SelectTrigger data-testid="anchor" style={{ ...triggerStyle(spot), minWidth: 0 }}>
            <SelectValue placeholder="选" />
          </SelectTrigger>
          <SelectContent>
            {['甲', '乙', '丙', '丁'].map((name) => (
              <SelectItem key={name} value={name}>
                选项{name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('HoverCard：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="hover-card-content"]',
      (spot) => (
        <HoverCard openDelay={0} closeDelay={0}>
          <HoverCardTrigger data-testid="anchor" aria-label="开" style={triggerStyle(spot)}>
            开
          </HoverCardTrigger>
          <HoverCardContent>{lines(2)}</HoverCardContent>
        </HoverCard>
      ),
      hover,
      expectRoomAndOffset,
    ))
})

describe('浮层避让：放不下时限高、内部滚动，截断边渐隐', () => {
  test('Popover 超长内容：高 ≤ 可用高度、能滚、底下渐隐，滚到底换成顶上渐隐', async () => {
    await page.viewport(480, 320)
    await mount(
      <Popover>
        <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </PopoverTrigger>
        <PopoverContent>{lines(60)}</PopoverContent>
      </Popover>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    expect(content.scrollHeight, '内容比浮层高，要能滚').toBeGreaterThan(content.clientHeight + 100)
    expect(content.getAttribute('data-overlay-fade'), '在顶：只有底下渐隐').toBe('bottom')
    expect(getComputedStyle(content).maskImage).not.toBe('none')
    content.scrollTop = content.scrollHeight
    await frame()
    await frame()
    expect(content.getAttribute('data-overlay-fade'), '滚到底：只有顶上渐隐').toBe('top')
    content.scrollTop = 100
    await frame()
    await frame()
    expect(content.getAttribute('data-overlay-fade'), '在中间：两头渐隐').toBe('top bottom')
  })

  test('Popover 内容不溢出：没有渐隐属性、没有 mask', async () => {
    await page.viewport(1000, 700)
    await mount(
      <Popover>
        <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </PopoverTrigger>
        <PopoverContent>{lines(2)}</PopoverContent>
      </Popover>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    expect(content.hasAttribute('data-overlay-fade')).toBe(false)
    expect(getComputedStyle(content).maskImage).toBe('none')
  })

  test('DropdownMenu 超长：高 ≤ 可用高度、内部可滚', async () => {
    await page.viewport(480, 320)
    await mount(
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {Array.from({ length: 40 }, (_, i) => (
            <DropdownMenuItem key={i}>菜单项 {i + 1}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="dropdown-menu-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight + 100)
    expect(content.getAttribute('data-overlay-fade')).toBe('bottom')
    expect(Math.abs(gapToTrigger(content, q('[data-testid="anchor"]')) - OFFSET)).toBeLessThanOrEqual(TOL)
  })

  test('Select 超长：高 ≤ 可用高度、内部可滚', async () => {
    await page.viewport(480, 320)
    await mount(
      <Select>
        <SelectTrigger data-testid="anchor" style={{ ...triggerStyle({ left: 200, top: 140 }), minWidth: 0 }}>
          <SelectValue placeholder="选" />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: 40 }, (_, i) => (
            <SelectItem key={i} value={String(i)}>
              选项 {i + 1}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="select-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    const viewport = q('[data-radix-select-viewport]')
    expect(viewport.scrollHeight, '内容比浮层高，视口里要能滚').toBeGreaterThan(viewport.clientHeight + 100)
    expect(viewport.getAttribute('data-overlay-fade')).toBe('bottom')
  })
})

describe('浮层避让：Tooltip 平移时箭头对准触发器中心', () => {
  test('Tooltip 开了 arrow：触发器贴右边把提示挤得平移，箭头中心仍在触发器中心 ±1px', async () => {
    await page.viewport(480, 320)
    const spot = { left: 480 - TRIGGER.width - 2, top: 140 }
    await mount(
      <TooltipProvider delayDuration={0} skipDelayDuration={0}>
        <Tooltip>
          <TooltipTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </TooltipTrigger>
          <TooltipContent arrow>这是一句比触发器宽得多的提示文字，用来逼出平移</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    await userEvent.hover(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="tooltip-content"]')
    const trigger = q('[data-testid="anchor"]').getBoundingClientRect()
    const arrow = q('[data-slot="tooltip-arrow"]').getBoundingClientRect()
    const c = content.getBoundingClientRect()
    expect(c.right, '提示被推回视窗内').toBeLessThanOrEqual(480 - EDGE + TOL)
    expect(c.left + c.width / 2, '提示确实被平移过（中心不在触发器中心）').toBeLessThan(
      trigger.left + trigger.width / 2 - 20,
    )
    expect(Math.abs(arrow.left + arrow.width / 2 - (trigger.left + trigger.width / 2))).toBeLessThanOrEqual(TOL + 0.5)
  })
})

describe('浮层避让：Tooltip 在四个 side 里按剩余空间择优', () => {
  const tallTip = (side?: 'top' | 'bottom' | 'left' | 'right', top = 146) => (
    <TooltipProvider delayDuration={0} skipDelayDuration={0}>
      <Tooltip>
        <TooltipTrigger data-testid="anchor" style={triggerStyle({ left: 20, top })}>
          开
        </TooltipTrigger>
        <TooltipContent side={side}>
          <div style={{ width: 120, height: 250 }}>很高的提示</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )

  test('上下都放不下：换到放得下的右边，离触发器 8、四边 ≥ 16', async () => {
    await page.viewport(480, 320)
    await mount(tallTip())
    await userEvent.hover(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="tooltip-content"]')
    expect(content.getAttribute('data-side')).toBe('right')
    expectRoomAndOffset(content, q('[data-testid="anchor"]'), '480x320 触发器居左中')
  })

  test('偏好的 top 放不下、对面放得下：翻到下面', async () => {
    await page.viewport(480, 520)
    await mount(tallTip('top'))
    await userEvent.hover(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="tooltip-content"]')
    expect(content.getAttribute('data-side'), '触发器在上半，上面放不下 250 高的提示').toBe('bottom')
    expectRoomAndOffset(content, q('[data-testid="anchor"]'), '480x520 触发器靠上')
  })

  test('偏好的 top 放得下：不换', async () => {
    await page.viewport(480, 800)
    await mount(tallTip('top', 400))
    await userEvent.hover(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="tooltip-content"]')
    expect(content.getAttribute('data-side')).toBe('top')
    expectRoomAndOffset(content, q('[data-testid="anchor"]'), '480x800 触发器居中偏下')
  })
})

describe('浮层避让：RichPopover 限高时滚动在内层，尖角不被裁', () => {
  test('RichPopover 超长说明：外层高 ≤ 视窗高 − 32 且不裁剪，内层可滚，尖角在外层里、露在外沿', async () => {
    await page.viewport(480, 320)
    await mount(
      <RichPopover
        trigger={
          <button type="button" data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
            开
          </button>
        }
        title="标题"
        description={<div>{lines(60)}</div>}
        actionLabel="去看看"
        side="bottom"
      />,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const outer = q('[data-slot="rich-popover-content"]')
    const inner = q('[data-slot="rich-popover-body"]')
    const r = outer.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    expect(getComputedStyle(outer).overflowY, '外层不裁剪').toBe('visible')
    expect(inner.scrollHeight, '内层比可见高').toBeGreaterThan(inner.clientHeight + 100)
    expect(getComputedStyle(inner).overflowY).toBe('auto')
    expect(inner.getAttribute('data-overlay-fade')).toBe('bottom')
    // UI SDK 的 PopoverArrow 是外层的直接子节点（一个 div），不在滚动层里。
    const arrow = [...outer.children].find((el) => el !== inner)!
    expect(arrow, '尖角在外层里、不在滚动层里').toBeTruthy()
    expect(arrow.parentElement).toBe(outer)
    expect(inner.contains(arrow)).toBe(false)
    // 尖角画在外层靠触发器那条边的外面（至少露出 3px）
    const a = arrow.getBoundingClientRect()
    const trigger = q('[data-testid="anchor"]').getBoundingClientRect()
    const side = outer.getAttribute('data-side')
    if (side === 'bottom') expect(a.top).toBeLessThan(r.top - 3 + 1)
    else expect(a.bottom).toBeGreaterThan(r.bottom + 3 - 1)
    expect(trigger.height).toBeGreaterThan(0)
  })
})

describe('浮层避让：Dialog 弹窗上下各留 16px，标题与操作行固定', () => {
  function Tall({ count }: { count: number }) {
    return (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标题</DialogTitle>
            <DialogDescription className="sr-only">说明</DialogDescription>
          </DialogHeader>
          <DialogBody>{lines(count)}</DialogBody>
          <DialogFooter>
            <Button>取消</Button>
            <Button variant="primary">确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  test('Dialog 内容从 2 行到 200 行、视口 320 与 700 高：标题与操作行都在视窗内且离边 ≥ 16', async () => {
    for (const [vw, vh] of VIEWPORTS) {
      for (const count of [2, 30, 200]) {
        await page.viewport(vw, vh)
        await mount(<Tall count={count} />)
        await settled()
        const where = `${vw}x${vh} ${count} 行`
        const dialog = q('[data-slot="dialog-content"]').getBoundingClientRect()
        for (const [name, el] of [
          ['标题栏', q('[data-slot="dialog-header"]')],
          ['操作行', q('[data-slot="dialog-footer"]')],
          ['弹窗', q('[data-slot="dialog-content"]')],
        ] as const) {
          const gaps = edgeGaps(el.getBoundingClientRect())
          expect(gaps.top, `${where} ${name}离上沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.bottom, `${where} ${name}离下沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.left, `${where} ${name}离左沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.right, `${where} ${name}离右沿`).toBeGreaterThanOrEqual(EDGE - TOL)
        }
        expect(dialog.height, where).toBeLessThanOrEqual(vh - 2 * EDGE + TOL)
      }
    }
  })

  test('Dialog 正文滚进标题下：标题底下才出现 1px 分隔线，滚回顶又收掉', async () => {
    await page.viewport(1000, 400)
    await mount(<Tall count={80} />)
    await settled()
    const head = q('[data-slot="dialog-header"]')
    const body = q('[data-slot="dialog-body"]')
    const line = () => {
      const style = getComputedStyle(head)
      return { width: style.borderBottomWidth, color: style.borderBottomColor }
    }
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
    expect(line().width, '分隔线是 1px').toBe('1px')
    expect(line().color, '没滚：不画线').toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    body.scrollTop = 60
    await frame()
    await frame()
    expect(line().color, '滚进标题下：画线').not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    body.scrollTop = 0
    await frame()
    await frame()
    expect(line().color, '滚回顶：收掉').toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
  })
})

describe('浮层避让：跟随光标的气泡让出光标、右侧放不下才翻左、换回有 24px 回差', () => {
  const PLOT_W = 400
  const followHarness = (value = '1.2345') =>
    controlled(100, (x) => (
      <div data-testid="plot" style={{ position: 'relative', width: PLOT_W, height: 120 }}>
        <LcdTooltip
          side="auto"
          style={{ left: `${(x / PLOT_W) * 100}%`, top: 0 }}
          title="2026-12-10"
          rows={[{ key: 'a', label: '净值', value }]}
        />
      </div>
    ))
  const sideAt = async (set: (x: number) => void, x: number) => {
    set(x)
    await frame()
    await frame()
    return q('[data-slot="lcd-tooltip"]').getAttribute('data-side')
  }
  /** 换边线：光标右侧剩余 < 气泡宽 + 16 才翻，即 x > 绘图区宽 - 气泡宽 - 16；气泡宽量出来的，不是从被测函数拿的。 */
  const lineOf = () => PLOT_W - q('[data-slot="lcd-tooltip"]').offsetWidth - 16

  test('气泡换边线按气泡实际宽算：右侧剩余 < 气泡宽 + 16 才翻到左边', async () => {
    const c = followHarness()
    await mount(c.node)
    const set = (x: number) => c.set(x)
    const line = lineOf()
    expect(line, '窄气泡的换边线在正中偏右').toBeGreaterThan(PLOT_W / 2)
    expect(await sideAt(set, PLOT_W / 2 + 10), '过了一半但右侧还放得下：不翻').toBe('right')
    expect(await sideAt(set, line), '右侧剩余刚好 = 气泡宽 + 16：不翻').toBe('right')
    expect(await sideAt(set, line + 1), '再右一点：翻').toBe('left')
  })

  test('气泡越宽翻得越早：同一个光标位置，宽气泡已经翻到左边，窄气泡还在右边', async () => {
    const x = 250
    const narrow = followHarness()
    await mount(narrow.node)
    expect(await sideAt((v) => narrow.set(v), x)).toBe('right')
    const wide = followHarness('1.2345 · 这是一段很长很长的说明文字，把气泡撑得很宽')
    await mount(wide.node)
    expect(lineOf()).toBeLessThan(x)
    expect(await sideAt((v) => wide.set(v), x)).toBe('left')
  })

  test('气泡在换边线 ±24px 内来回不换边：线上翻到左，退不满 24px 不换回，再退才换回', async () => {
    const c = followHarness()
    await mount(c.node)
    const set = (x: number) => c.set(x)
    const LINE = lineOf()
    expect(await sideAt(set, 100)).toBe('right')
    expect(await sideAt(set, LINE - 1)).toBe('right')
    expect(await sideAt(set, LINE + 1)).toBe('left')
    // 翻到左以后，在 [线 - 24, 线 + 24] 里来回都不再换
    for (const x of [LINE + 24, LINE, LINE - 12, LINE - 24, LINE - 5, LINE + 10, LINE - 23]) {
      expect(await sideAt(set, x), `x=${x}`).toBe('left')
    }
    expect(await sideAt(set, LINE - 25), '退过了 24px 才换回').toBe('right')
    // 换回右边以后，在死区里来回也不再翻
    for (const x of [LINE - 24, LINE - 10, LINE, LINE - 1]) {
      expect(await sideAt(set, x), `x=${x}`).toBe('right')
    }
    expect(await sideAt(set, LINE + 1)).toBe('left')
  })

  test('气泡让出光标：在右边时整个框在锚点右边，在左边时整个框在锚点左边', async () => {
    const c = followHarness()
    await mount(c.node)
    const plotLeft = q('[data-testid="plot"]').getBoundingClientRect().left
    await sideAt((x) => c.set(x), 100)
    expect(q('[data-slot="lcd-tooltip"]').getBoundingClientRect().left).toBeGreaterThanOrEqual(plotLeft + 100)
    await sideAt((x) => c.set(x), 350)
    expect(q('[data-slot="lcd-tooltip"]').getBoundingClientRect().right).toBeLessThanOrEqual(plotLeft + 350)
  })

  test('气泡不出绘图区：光标正好在换边线上、还没翻时，右边的框整个还在绘图区里', async () => {
    const c = followHarness()
    await mount(c.node)
    const plotRight = q('[data-testid="plot"]').getBoundingClientRect().right
    await sideAt((x) => c.set(x), lineOf())
    expect(plotRight - q('[data-slot="lcd-tooltip"]').getBoundingClientRect().right).toBeGreaterThanOrEqual(0)
  })
})

describe('浮层避让：固定栏、Toast、触发器滚走', () => {
  const Bar = ({ side, height }: { side: 'top' | 'bottom'; height: number }) => (
    <div
      data-overlay-inset={side}
      style={{ position: 'fixed', left: 0, right: 0, [side]: 0, height, background: 'var(--bg-300)', zIndex: 30 }}
    >
      <button type="button" data-testid={`${side}-bar-button`} style={{ margin: 6 }}>
        栏里的按钮
      </button>
    </div>
  )

  test('Toast 停在吸底栏上方 16px；没有栏时离窗口底 16px', async () => {
    await page.viewport(800, 500)
    await mount(
      <>
        <ToastViewport data-testid="toasts">
          <Toast>
            <p>已保存</p>
          </Toast>
        </ToastViewport>
      </>,
    )
    await settled()
    expect(500 - q('[data-testid="toasts"]').getBoundingClientRect().bottom, '没有栏').toBeCloseTo(16, 0)
    await mount(
      <>
        <Bar side="bottom" height={40} />
        <ToastViewport data-testid="toasts">
          <Toast>
            <p>已保存</p>
          </Toast>
        </ToastViewport>
      </>,
    )
    await settled()
    const toasts = q('[data-testid="toasts"]').getBoundingClientRect()
    const bar = q('[data-overlay-inset="bottom"]').getBoundingClientRect()
    expect(bar.top - toasts.bottom, '离吸底栏上沿').toBeCloseTo(16, 0)
  })

  test('Toast 已经挂着、吸底栏后出现：Toast 跟着让到栏上方 16px，不等窗口 resize（评审 #422）', async () => {
    await page.viewport(800, 500)
    const LateBar = () => {
      const [shown, setShown] = useState(false)
      return (
        <>
          <button type="button" data-testid="show-bar" onClick={() => setShown(true)}>
            出栏
          </button>
          {shown ? <Bar side="bottom" height={40} /> : null}
        </>
      )
    }
    await mount(
      <>
        <LateBar />
        <ToastViewport data-testid="toasts">
          <Toast>
            <p>已保存</p>
          </Toast>
        </ToastViewport>
      </>,
    )
    await settled()
    expect(500 - q('[data-testid="toasts"]').getBoundingClientRect().bottom, '栏出现前').toBeCloseTo(16, 0)
    await userEvent.click(q('[data-testid="show-bar"]'))
    await settled()
    const toasts = q('[data-testid="toasts"]').getBoundingClientRect()
    const bar = q('[data-overlay-inset="bottom"]').getBoundingClientRect()
    expect(bar.top - toasts.bottom, '栏出现后离吸底栏上沿').toBeCloseTo(16, 0)
  })

  test('吸顶栏：非模态浮层向下与向上的可用范围都扣掉栏高（离栏下沿 ≥ 16）', async () => {
    await page.viewport(480, 320)
    await mount(
      <>
        <Bar side="top" height={48} />
        <Popover>
          <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 120 })}>
            开
          </PopoverTrigger>
          <PopoverContent>{lines(60)}</PopoverContent>
        </Popover>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const r = q('[data-slot="popover-content"]').getBoundingClientRect()
    expect(r.top, '离吸顶栏下沿 ≥ 16').toBeGreaterThanOrEqual(48 + EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
  })

  test('触发器在吸顶栏里：那根栏不扣，浮层照常出现在触发器下面', async () => {
    await page.viewport(480, 320)
    await mount(
      <>
        <div
          data-overlay-inset="top"
          style={{ position: 'fixed', left: 0, right: 0, top: 0, height: 48, background: 'var(--bg-300)' }}
        >
          <Popover>
            <PopoverTrigger data-testid="anchor" style={{ margin: 8, height: 32 }}>
              栏里的开
            </PopoverTrigger>
            <PopoverContent>{lines(2)}</PopoverContent>
          </Popover>
        </div>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    expect(getComputedStyle(content.parentElement!).visibility, '没有被藏掉').toBe('visible')
    const trigger = q('[data-testid="anchor"]').getBoundingClientRect()
    expect(content.getAttribute('data-side')).toBe('bottom')
    expect(Math.abs(content.getBoundingClientRect().top - trigger.bottom - OFFSET)).toBeLessThanOrEqual(TOL)
  })

  test('触发器滚进吸顶栏下面：关了滚动即关的 Popover 同步隐藏，滚回来又出现', async () => {
    await page.viewport(480, 400)
    await mount(
      <>
        <Bar side="top" height={48} />
        <div style={{ height: 1600, position: 'relative' }}>
          <Popover closeOnScroll={false}>
            <PopoverTrigger
              data-testid="anchor"
              style={{ position: 'absolute', left: 200, top: 300, height: 28, width: 44 }}
            >
              开
            </PopoverTrigger>
            <PopoverContent>{lines(2)}</PopoverContent>
          </Popover>
        </div>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    // UI SDK 的浮层在顶层、没有 Radix 那层定位包装：藏的是内容本身（data-overlay-detached）。
    const wrapper = () => q('[data-slot="popover-content"]')
    expect(getComputedStyle(wrapper()).visibility).toBe('visible')
    window.scrollTo(0, 292) // 触发器顶在 8，底在 36：整个被 48px 的吸顶栏盖住
    await wait(150)
    await frame()
    expect(getComputedStyle(wrapper()).visibility, '触发器在栏下面：浮层同步隐藏').toBe('hidden')
    window.scrollTo(0, 0)
    await wait(150)
    await frame()
    expect(getComputedStyle(wrapper()).visibility, '滚回来：又出现').toBe('visible')
  })

  test('菜单外滚动页面：非模态菜单即刻收起', async () => {
    await page.viewport(480, 400)
    await mount(
      <div style={{ height: 1600, position: 'relative' }}>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            data-testid="anchor"
            style={{ position: 'absolute', left: 200, top: 200, height: 28, width: 44 }}
          >
            开
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>一项</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    expect(document.querySelector('[data-slot="dropdown-menu-content"]')).not.toBeNull()
    window.scrollTo(0, 120)
    await wait(600)
    expect(document.querySelector('[data-slot="dropdown-menu-content"]')).toBeNull()
    window.scrollTo(0, 0)
  })
})
