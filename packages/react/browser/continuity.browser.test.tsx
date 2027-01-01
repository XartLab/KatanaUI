// SPDX-License-Identifier: MIT
// 连续性（2026-12-06）的行为检查，不截图：量的是过渡真的在动、起点在哪、兄弟怎么跟、能不能中途掉头、键盘是不是即时、减少动态效果时退成什么。
// 量中间帧的做法：动作之后把相关动画暂停，currentTime 拨到时长的某个比例再读几何（跟 e2e 的 armMidFrame 一个思路）。
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../src/index.ts'
import { morphVars } from '../src/lib/trigger-morph.ts'
import { mount } from './render.tsx'

const q = (selector: string) => document.querySelector<HTMLElement>(selector)!
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
/** 把元素（含子树）上正在跑的动画都停在时长的 f 处。 */
const freeze = (el: Element, f: number, subtree = false) => {
  const all = el.getAnimations({ subtree })
  for (const a of all) {
    a.pause()
    const t = a.effect!.getComputedTiming()
    a.currentTime = (Number(t.delay ?? 0) + Number(t.duration)) * f
  }
  return all
}
const finishAll = () => {
  for (const a of document.getAnimations()) a.finish()
}

function TwoItems() {
  return (
    <div style={{ width: 320 }}>
      <Accordion type="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>甲</AccordionTrigger>
          <AccordionContent>
            <div style={{ height: 80 }}>甲的内容</div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <p data-testid="below">下面的段落</p>
    </div>
  )
}

describe('折叠：高度在流里变，兄弟被推开；内容晚于容器；可打断；键盘即时', () => {
  test('展开的中间帧：下面的段落停在起点与终点之间（被推开，不是跳过去），内容还没完全显出来', async () => {
    await mount(<TwoItems />)
    const below = q('[data-testid="below"]')
    const start = below.getBoundingClientRect().top
    q('[data-slot="accordion-trigger"]').click()
    await expect
      .poll(() =>
        document
          .querySelector('[data-slot="accordion-content"]')
          ?.getAnimations()
          .some((a) => (a as CSSTransition).transitionProperty === 'height'),
      )
      .toBe(true)
    const panel = q('[data-slot="accordion-content"]')
    freeze(panel, 0.35, true)
    const mid = below.getBoundingClientRect().top
    const inner = panel.firstElementChild as HTMLElement
    const midOpacity = Number(getComputedStyle(inner).opacity)
    finishAll()
    await expect.poll(() => below.getBoundingClientRect().top - start).toBeGreaterThan(70)
    const end = below.getBoundingClientRect().top
    expect(mid).toBeGreaterThan(start + 2)
    expect(mid).toBeLessThan(end - 2)
    // 内容晚 40ms 才开始淡入：容器长到三成多时字还是半透明的。
    expect(midOpacity).toBeLessThan(1)
  })

  test('展开到一半再点收起：从当前高度掉头，不先跳到满高或 0', async () => {
    await mount(<TwoItems />)
    const trigger = q('[data-slot="accordion-trigger"]')
    const heightTransition = () =>
      document
        .querySelector('[data-slot="accordion-content"]')
        ?.getAnimations()
        .find((a) => (a as CSSTransition).transitionProperty === 'height')
    trigger.click()
    await expect.poll(() => heightTransition()).toBeTruthy()
    const opening = heightTransition()!
    opening.pause()
    opening.currentTime = Number(opening.effect!.getComputedTiming().duration) * 0.15
    const panel = q('[data-slot="accordion-content"]')
    const before = panel.getBoundingClientRect().height
    // 内容 80 高加底边距 12：停在中途。
    expect(before).toBeGreaterThan(5)
    expect(before).toBeLessThan(88)
    trigger.click()
    await expect.poll(() => panel.hasAttribute('data-ending-style')).toBe(true)
    await expect.poll(() => heightTransition() && heightTransition() !== opening).toBe(true)
    const closing = heightTransition()!
    closing.pause()
    closing.currentTime = 0
    // 掉头的第一帧就是刚才那一刻的高度（transition 从当前值出发）。
    expect(Math.abs(panel.getBoundingClientRect().height - before)).toBeLessThan(3)
  })

  test('键盘（Enter）展开不播过渡，一按就到位；再用指针点又有过渡', async () => {
    await mount(<TwoItems />)
    const trigger = q('[data-slot="accordion-trigger"]')
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const panel = q('[data-slot="accordion-content"]')
    expect(q('[data-slot="accordion-item"]').hasAttribute('data-instant')).toBe(true)
    expect(panel.getAnimations({ subtree: true })).toEqual([])
    await userEvent.click(trigger)
    expect(q('[data-slot="accordion-item"]').hasAttribute('data-instant')).toBe(false)
    expect(
      q('[data-slot="accordion-content"]')
        .getAnimations()
        .map((a) => (a as CSSTransition).transitionProperty),
    ).toContain('height')
  })
})

function Menu({ side, morph = false }: { side?: 'top' | 'bottom'; morph?: boolean }) {
  return (
    <div style={{ padding: '160px 40px' }}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={morph ? 'icon' : 'default'} size={morph ? 'icon' : 'md'} aria-label="打开">
            {morph ? '…' : '打开'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side={side} morph={morph} align="start">
          <DropdownMenuItem>一</DropdownMenuItem>
          <DropdownMenuItem>二</DropdownMenuItem>
          <DropdownMenuItem>三</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const translateY = (el: Element) => Number(getComputedStyle(el).translate.split(' ')[1]?.replace('px', '') ?? 0)

describe('弹层：从触发处来、回触发处去；触发器保持按住；退场真的播', () => {
  test('开在下方：起点在上面（朝触发器），开在上方：起点在下面', async () => {
    // 浮层避让（#382）后菜单离触发器 8px、离视窗 16px：默认 320 高的视口下方放不下 3 项菜单会翻到上面，这条量的是朝向，给足高度。
    await page.viewport(480, 520)
    await mount(<Menu side="bottom" />)
    await userEvent.click(q('[aria-label="打开"]'))
    await expect.poll(() => q('[role="menu"]').getAnimations().length).toBeGreaterThan(0)
    const below = q('[role="menu"]')
    expect(below.dataset.side).toBe('bottom')
    freeze(below, 0.1)
    expect(translateY(below)).toBeLessThan(-1)

    await mount(<Menu side="top" />)
    await userEvent.click(q('[aria-label="打开"]'))
    await expect.poll(() => q('[role="menu"]').getAnimations().length).toBeGreaterThan(0)
    const above = q('[role="menu"]')
    expect(above.dataset.side).toBe('top')
    freeze(above, 0.1)
    expect(translateY(above)).toBeGreaterThan(1)
  })

  test('菜单开着时触发器停在按下那一档的底色上，收起后回到静止', async () => {
    await mount(<Menu />)
    const trigger = q('[aria-label="打开"]')
    const rest = getComputedStyle(trigger).backgroundColor
    await userEvent.click(trigger)
    finishAll()
    const probe = document.createElement('div')
    probe.style.background = 'var(--k-actionable-background-active)'
    document.body.append(probe)
    expect(getComputedStyle(trigger).backgroundColor).toBe(getComputedStyle(probe).backgroundColor)
    expect(getComputedStyle(trigger).backgroundColor).not.toBe(rest)
    probe.remove()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull()
    finishAll()
    await userEvent.unhover(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  test('Esc 收起时菜单留在页上放完退场（以前上下文包在 Portal 里，退场从来没播过）', async () => {
    await mount(<Menu />)
    await userEvent.click(q('[aria-label="打开"]'))
    finishAll()
    await userEvent.keyboard('{Escape}')
    const menu = document.querySelector<HTMLElement>('[role="menu"]')
    expect(menu).not.toBeNull()
    expect(menu!.dataset.state).toBe('closed')
    expect(getComputedStyle(menu!).animationName).toBe('kc-pop-out')
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull()
  })
})

describe('图标按钮展开成菜单（morph）', () => {
  test('morphVars：按钮在菜单坐标里的位移与缩放，圆角按缩放比补偿', () => {
    const v = morphVars(new DOMRect(100, 50, 28, 28), new DOMRect(100, 50, 200, 140), 6)
    expect(v).toEqual({ x: 0, y: 0, sx: 0.14, sy: 0.2, rx: 6 / 0.14, ry: 6 / 0.2 })
  })

  test('第一帧落在按钮上（大小一样），按钮让位；收起放完按钮回来', async () => {
    await mount(<Menu morph />)
    const trigger = q('[aria-label="打开"]')
    const at = trigger.getBoundingClientRect()
    await userEvent.click(trigger)
    await expect.poll(() => q('[role="menu"]').getAnimations().length).toBeGreaterThan(0)
    const menu = q('[role="menu"]')
    expect(trigger.hasAttribute('data-morph-source')).toBe(true)
    expect(getComputedStyle(trigger).opacity).toBe('0')
    // 菜单盖住按钮：上沿、左沿对齐按钮。
    finishAll()
    const rest = menu.getBoundingClientRect()
    expect(Math.abs(rest.top - at.top)).toBeLessThan(1.5)
    expect(Math.abs(rest.left - at.left)).toBeLessThan(1.5)
    // 拨回第一帧：大小就是按钮的大小。
    for (const a of menu.getAnimations()) {
      a.currentTime = 0
      a.pause()
    }
    const first = menu.getBoundingClientRect()
    expect(Math.abs(first.width - at.width)).toBeLessThan(1.5)
    expect(Math.abs(first.height - at.height)).toBeLessThan(1.5)
    for (const a of menu.getAnimations()) a.finish()
    await userEvent.keyboard('{Escape}')
    expect(getComputedStyle(q('[role="menu"]')).animationName).toBe('kc-morph-out')
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull()
    expect(trigger.hasAttribute('data-morph-source')).toBe(false)
  })
})

describe('浮层升起、底层后退', () => {
  const Stage = () => (
    <div data-overlay-stage data-testid="stage" style={{ width: 300, height: 200 }}>
      <Sheet>
        <SheetTrigger asChild>
          <Button>抽屉</Button>
        </SheetTrigger>
        <SheetContent>
          <SheetTitle>详情</SheetTitle>
        </SheetContent>
      </Sheet>
    </div>
  )

  test('抽屉开着时舞台退到 0.985，关上回到 1', async () => {
    await mount(<Stage />)
    const stage = q('[data-testid="stage"]')
    expect(getComputedStyle(stage).scale).toBe('none')
    await userEvent.click(q('[data-testid="stage"] button'))
    await frame()
    expect(stage.getAnimations().map((a) => (a as CSSTransition).transitionProperty)).toContain('scale')
    finishAll()
    expect(Number(getComputedStyle(stage).scale)).toBeCloseTo(0.985, 3)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('[data-slot="sheet-content"]')).toBeNull()
    finishAll()
    expect(['none', '1']).toContain(getComputedStyle(stage).scale)
  })

  test('减少动态效果（--k-motion: 0）：舞台不后退、弹层不位移', async () => {
    document.documentElement.style.setProperty('--k-motion', '0')
    try {
      await mount(<Stage />)
      await userEvent.click(q('[data-testid="stage"] button'))
      finishAll()
      expect(['none', '1']).toContain(getComputedStyle(q('[data-testid="stage"]')).scale)
      await mount(<Menu side="bottom" />)
      await userEvent.click(q('[aria-label="打开"]'))
      await expect.poll(() => q('[role="menu"]').getAnimations().length).toBeGreaterThan(0)
      freeze(q('[role="menu"]'), 0.1)
      expect(Math.abs(translateY(q('[role="menu"]')))).toBeLessThan(0.01)
    } finally {
      document.documentElement.style.removeProperty('--k-motion')
    }
  })
})

describe('页签：底线滑过去，内容带方向进来，方向键即时', () => {
  test('连体：整项含关闭键，切换时同一块底滑动，左右弧不缩放', async () => {
    await mount(
      <Tabs defaultValue="a">
        <TabsList variant="joined" aria-label="窗口">
          <span data-tab-frame="" style={{ position: 'relative' }}>
            <TabsTrigger value="a">日线</TabsTrigger>
            <button type="button">关闭</button>
          </span>
          <TabsTrigger value="b">盘前盘中盘后</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    const pill = q('[data-slot="tabs-pill"]')
    const from = pill.getBoundingClientRect()
    expect(from.width).toBe(q('[data-tab-frame]').offsetWidth)
    for (const side of ['::before', '::after']) {
      expect(getComputedStyle(pill, side).backgroundImage).toContain('radial-gradient')
    }
    await userEvent.click(page.getByRole('tab', { name: '盘前盘中盘后' }))
    await frame()
    freeze(pill, 0.4)
    const mid = pill.getBoundingClientRect().left
    finishAll()
    const to = pill.getBoundingClientRect()
    expect(mid).toBeGreaterThan(from.left)
    expect(mid).toBeLessThan(to.left)
    expect(to.width).toBe(q('[aria-selected="true"]').offsetWidth)
    expect(q('[data-slot="tabs-pill"]')).toBe(pill)
  })

  const Line = () => (
    <Tabs defaultValue="a">
      <TabsList variant="line" aria-label="周期">
        <TabsTrigger value="a">日线</TabsTrigger>
        <TabsTrigger value="b">周线</TabsTrigger>
      </TabsList>
      <TabsContent value="a">日线的内容</TabsContent>
      <TabsContent value="b">周线的内容</TabsContent>
    </Tabs>
  )

  test('线型：只有一条底线，换页签时它滑到新页签下面（中间帧在两者之间）', async () => {
    await mount(<Line />)
    const [a, b] = document.querySelectorAll<HTMLElement>('[role="tab"]')
    const line = q('[data-slot="tabs-line"]')
    expect(document.querySelectorAll('[data-slot="tabs-line"]')).toHaveLength(1)
    const from = line.getBoundingClientRect()
    expect(Math.abs(from.left - a!.getBoundingClientRect().left)).toBeLessThan(1)
    await userEvent.click(page.getByRole('tab', { name: '周线' }))
    await frame()
    freeze(line, 0.4)
    const mid = line.getBoundingClientRect().left
    finishAll()
    const to = line.getBoundingClientRect()
    expect(Math.abs(to.left - b!.getBoundingClientRect().left)).toBeLessThan(1)
    expect(Math.abs(to.width - b!.getBoundingClientRect().width)).toBeLessThan(1)
    expect(mid).toBeGreaterThan(from.left + 1)
    expect(mid).toBeLessThan(to.left - 1)
  })

  test('页签换了 data-slot（SlotOverride）：底线照样画、照样跟着滑', async () => {
    await mount(
      <Tabs defaultValue="a">
        <TabsList variant="line" aria-label="周期" data-slot="period-tabs">
          <TabsTrigger value="a" data-slot="period-tab">
            日线
          </TabsTrigger>
          <TabsTrigger value="b" data-slot="period-tab">
            周线
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">日线的内容</TabsContent>
        <TabsContent value="b">周线的内容</TabsContent>
      </Tabs>,
    )
    const [, b] = document.querySelectorAll<HTMLElement>('[role="tab"]')
    expect(b!.dataset.slot).toBe('period-tab')
    await expect.poll(() => document.querySelectorAll('[data-slot="tabs-line"]').length).toBe(1)
    await userEvent.click(page.getByRole('tab', { name: '周线' }))
    finishAll()
    await expect
      .poll(() => Math.abs(q('[data-slot="tabs-line"]').getBoundingClientRect().left - b!.getBoundingClientRect().left))
      .toBeLessThan(1)
  })

  test('往右的页签走，新内容从右边滑进来；往左从左边；方向键切换不播', async () => {
    await mount(<Line />)
    const [a] = document.querySelectorAll<HTMLElement>('[role="tab"]')
    await userEvent.click(page.getByRole('tab', { name: '周线' }))
    const right = q('[data-slot="tabs-content"][data-state="active"]')
    expect(getComputedStyle(right).animationName).toBe('kc-tab-in')
    expect(getComputedStyle(right).getPropertyValue('--k-tab-x').trim()).toBe('8px')
    finishAll()
    await userEvent.click(page.getByRole('tab', { name: '日线' }))
    const left = q('[data-slot="tabs-content"][data-state="active"]')
    expect(getComputedStyle(left).getPropertyValue('--k-tab-x').trim()).toBe('-8px')
    finishAll()
    a!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(q('[data-slot="tabs-content"][data-state="active"]').textContent).toBe('周线的内容')
    expect(getComputedStyle(q('[data-slot="tabs-content"][data-state="active"]')).animationName).toBe('none')
  })
})
