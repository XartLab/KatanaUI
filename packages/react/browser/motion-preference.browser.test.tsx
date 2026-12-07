// SPDX-License-Identifier: MIT
// 按下（theme/press.css：下沉 2px、顶边高光消失）与减少动态效果的开关（MotionPreference / data-motion 三档）在浏览器里的行为，外加一张按下态的组件截图。
// 用户 2026-12-06 定的三条：按下 = 下沉 2px；默认不减少；开关设 reduce / system 才退化。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { cdp, page } from 'vite-plus/test/browser'
import { useState } from 'react'
import {
  Button,
  ChipGroup,
  MotionPreference,
  Pill,
  Dialog,
  DialogContent,
  DialogTitle,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SplitButton,
  Tabs,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  useMotionReduced,
  type MotionPreferenceValue,
} from '../src/index.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

// render.tsx 给截图环境在根上写了 data-motion="system"；这里测的是不写开关时的默认（full），每个用例先删掉，测完还原。
beforeEach(() => {
  delete document.documentElement.dataset.motion
})
afterEach(async () => {
  document.documentElement.dataset.motion = 'system'
  await emulateReduce(null)
})

/** 用 CDP 模拟系统的「减少动态效果」设置；null 还原成浏览器自己的。 */
const emulateReduce = (value: 'reduce' | 'no-preference' | null) =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: value === null ? [] : [{ name: 'prefers-reduced-motion', value }],
  })
const prop = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim()

/** 真鼠标按下 / 松开（Chrome DevTools Protocol 的 Input.dispatchMouseEvent）：:active 只认真输入，合成的 pointer 事件不触发。 */
const mouse = (type: 'mousePressed' | 'mouseReleased', x: number, y: number) =>
  cdp().send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
const centre = (el: Element) => {
  const box = el.getBoundingClientRect()
  return [box.left + box.width / 2, box.top + box.height / 2] as const
}

const style = (el: Element) => getComputedStyle(el)
/** 在元素中心按住鼠标，读按住时的样式，再松开。 */
async function pressed<T>(el: HTMLElement, read: () => T): Promise<T> {
  const [x, y] = centre(el)
  await mouse('mousePressed', x, y)
  await new Promise((resolve) => setTimeout(resolve, 200))
  const value = read()
  await mouse('mouseReleased', x, y)
  return value
}
const sinkOf = (el: HTMLElement) => style(el).translate

function Samples() {
  const [chips, setChips] = useState<string[]>([])
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button data-testid="btn">Default</Button>
        <Button data-testid="btn-ghost" variant="ghost">
          Ghost
        </Button>
        <Button data-testid="btn-icon" variant="icon" aria-label="Icon">
          +
        </Button>
        <Button data-testid="btn-disabled" disabled>
          Disabled
        </Button>
      </div>
      <ChipGroup label="Chips" items={[{ value: 'a', label: 'Chip' }]} value={chips} onValueChange={setChips} />
      <Tabs defaultValue="1">
        <TabsList aria-label="Tabs">
          <TabsTrigger value="1">One</TabsTrigger>
          <TabsTrigger value="2">Two</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToggleGroup aria-label="Seg" size="sm" value="x" onValueChange={() => {}}>
        <ToggleGroupItem value="x">X</ToggleGroupItem>
        <ToggleGroupItem value="y">Y</ToggleGroupItem>
      </ToggleGroup>
      <Pill onClick={() => {}}>Pill</Pill>
      <SplitButton
        onClick={() => {}}
        actions={[{ key: 'm', label: 'More', onSelect: () => {} }]}
        labels={{ menu: 'More' }}
      >
        Split
      </SplitButton>
    </div>
  )
}

const q = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!

describe('按下：下沉 2px、顶边高光消失（默认 full）', () => {
  test('有底的按钮：静止有顶边高光，按住下沉 2px 且高光消失；松开回到原位', async () => {
    await mount(<Samples />)
    const btn = q('[data-testid="btn"]')
    expect(style(btn).boxShadow).toContain('inset')
    expect(style(btn).scale).toMatch(/^(none|1)$/)
    const during = await pressed(btn, () => ({ sink: sinkOf(btn), shadow: style(btn).boxShadow }))
    expect(during.sink).toBe('0px 2px')
    expect(during.shadow).toBe('none')
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(sinkOf(btn)).toMatch(/^(none|0px)$/)
  })

  test('ghost、芯片、页签、分段项都下沉 2px；ghost 不画高光；icon 与禁用的不沉', async () => {
    await mount(<Samples />)
    const ghost = q('[data-testid="btn-ghost"]')
    expect(style(ghost).boxShadow).toBe('none')
    expect(await pressed(ghost, () => sinkOf(ghost))).toBe('0px 2px')
    const chip = q('.k-chip')
    expect(await pressed(chip, () => sinkOf(chip))).toBe('0px 2px')
    const tab = q('[data-slot="tabs-trigger"]:not([data-state="active"])')
    expect(await pressed(tab, () => sinkOf(tab))).toBe('0px 2px')
    const seg = q(
      '[data-slot="toggle-group-item"][data-state="off"], [data-slot="toggle-group-item"]:not([data-state="on"])',
    )
    expect(await pressed(seg, () => sinkOf(seg))).toBe('0px 2px')
    const icon = q('[data-testid="btn-icon"]')
    expect(await pressed(icon, () => sinkOf(icon))).toMatch(/^(none|0px)$/)
    const disabled = q('[data-testid="btn-disabled"]')
    expect(await pressed(disabled, () => sinkOf(disabled))).toMatch(/^(none|0px)$/)
  })

  test('整块一起沉：Pill 整颗、SplitButton 按主动作整组沉、主动作自己不再叠一次', async () => {
    await mount(<Samples />)
    const pill = q('.k-pill')
    const pillMain = q('.k-pill-main')
    expect(await pressed(pillMain, () => sinkOf(pill))).toBe('0px 2px')
    const split = q('.k-split')
    const main = q('[data-split-main]')
    const both = await pressed(main, () => ({ group: sinkOf(split), self: sinkOf(main) }))
    expect(both.group).toBe('0px 2px')
    expect(both.self).toMatch(/^(none|0px)$/)
    // 等主动作松开后的回弹走完（snappy 约 333ms），再按箭头那半。
    await new Promise((resolve) => setTimeout(resolve, 600))
    const menu = q('[data-split-menu]')
    expect(await pressed(menu, () => sinkOf(split))).toMatch(/^(none|0px)$/)
  })
})

describe('按下规格不吃掉件自己的过渡（#327 e2e）', () => {
  test('clip-corners 按钮仍过渡 --k-cut，并带上下沉与高光的回弹；分段项 sm 也有下沉的过渡', async () => {
    await mount(
      <div style={{ display: 'flex', gap: 8 }}>
        <Button data-testid="clip" effect="clip-corners">
          Clip
        </Button>
        <ToggleGroup aria-label="Seg" size="sm" value="x" onValueChange={() => {}}>
          <ToggleGroupItem value="x">X</ToggleGroupItem>
          <ToggleGroupItem value="y">Y</ToggleGroupItem>
        </ToggleGroup>
      </div>,
    )
    const clip = style(q('[data-testid="clip"]')).transitionProperty
    expect(clip).toContain('--k-cut')
    expect(clip).toContain('translate')
    expect(clip).toContain('box-shadow')
    expect(style(q('[data-slot="toggle-group-item"]')).transitionProperty).toContain('translate')
  })
})

describe('减少动态效果的开关', () => {
  function Readout() {
    return <output data-testid="reduced">{String(useMotionReduced())}</output>
  }
  const at = async (value: MotionPreferenceValue | undefined) => {
    await mount(
      value === undefined ? (
        <div>
          <Readout />
          <Button data-testid="btn">Default</Button>
        </div>
      ) : (
        <MotionPreference value={value}>
          <Readout />
          <Button data-testid="btn">Default</Button>
        </MotionPreference>
      ),
    )
    return q('[data-testid="btn"]')
  }

  test('不设（默认 full）：下沉 2px，弹簧是原来的时长，useMotionReduced 是 false', async () => {
    const btn = await at(undefined)
    expect(q('[data-testid="reduced"]').textContent).toBe('false')
    expect(style(btn).getPropertyValue('--dur-snappy').trim()).not.toBe('120ms')
    expect(await pressed(btn, () => sinkOf(btn))).toBe('0px 2px')
  })

  test('full：同默认', async () => {
    const btn = await at('full')
    expect(q('[data-testid="reduced"]').textContent).toBe('false')
    expect(await pressed(btn, () => sinkOf(btn))).toBe('0px 2px')
  })

  test('reduce：不沉、高光照样消失；弹簧 120ms 线性；数据闪烁时长 0；useMotionReduced 是 true', async () => {
    const btn = await at('reduce')
    expect(q('[data-testid="reduced"]').textContent).toBe('true')
    expect(style(btn).getPropertyValue('--dur-snappy').trim()).toBe('120ms')
    expect(style(btn).getPropertyValue('--ease-snappy').trim()).toBe('linear')
    expect(style(btn).getPropertyValue('--dur-flash').trim()).toBe('0s')
    const during = await pressed(btn, () => ({ sink: sinkOf(btn), shadow: style(btn).boxShadow }))
    expect(during.sink).toMatch(/^(none|0px|0px 0px)$/)
    expect(during.shadow).toBe('none')
  })

  test('system：跟系统；这台浏览器没要求减少，所以同 full', async () => {
    const btn = await at('system')
    const systemReduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    expect(q('[data-testid="reduced"]').textContent).toBe(String(systemReduce))
    expect(await pressed(btn, () => sinkOf(btn))).toBe(systemReduce ? '0px' : '0px 2px')
  })

  test('没有 Provider 时读根元素的 data-motion', async () => {
    document.documentElement.dataset.motion = 'reduce'
    const btn = await at(undefined)
    expect(q('[data-testid="reduced"]').textContent).toBe('true')
    expect(await pressed(btn, () => sinkOf(btn))).toMatch(/^(none|0px|0px 0px)$/)
  })
})

describe('嵌套与浮层（#327 审查）', () => {
  test('reduce 里嵌 full：整组变量回到完整值（弹簧、闪烁、入场、重排、倍数、按下回弹）', async () => {
    await mount(
      <MotionPreference value="reduce">
        <span data-testid="outer" />
        <MotionPreference value="full">
          <span data-testid="inner" />
        </MotionPreference>
      </MotionPreference>,
    )
    const outer = q('[data-testid="outer"]')
    const inner = q('[data-testid="inner"]')
    expect(prop(outer, '--dur-snappy')).toBe('120ms')
    expect(prop(outer, '--press-release-dur')).toBe('120ms')
    expect(prop(inner, '--dur-snappy')).toBe('333ms')
    expect(prop(inner, '--ease-snappy').startsWith('linear(0,')).toBe(true)
    expect(prop(inner, '--dur-gentle')).toBe('497ms')
    expect(prop(inner, '--dur-flash')).toBe('600ms')
    expect(prop(inner, '--dur-enter')).toBe('1200ms')
    expect(prop(inner, '--dur-reorder')).toBe('240ms')
    expect(prop(inner, '--k-motion')).toBe('1')
    expect(prop(inner, '--press-release-dur')).toBe('333ms')
  })

  test('reduce 里嵌 system：系统没要求减少时回到完整值；系统切到减少时跟着减少', async () => {
    await emulateReduce('no-preference')
    await mount(
      <MotionPreference value="reduce">
        <MotionPreference value="system">
          <span data-testid="inner" />
        </MotionPreference>
      </MotionPreference>,
    )
    const inner = q('[data-testid="inner"]')
    expect(prop(inner, '--k-motion')).toBe('1')
    expect(prop(inner, '--dur-snappy')).toBe('333ms')
    await emulateReduce('reduce')
    expect(prop(inner, '--k-motion')).toBe('0')
    expect(prop(inner, '--dur-snappy')).toBe('120ms')
  })

  test('system 档跟着系统设置变：useMotionReduced 与按下下沉同时变', async () => {
    function Readout() {
      return <output data-testid="reduced">{String(useMotionReduced())}</output>
    }
    await emulateReduce('no-preference')
    await mount(
      <MotionPreference value="system">
        <Readout />
        <Button data-testid="btn">Default</Button>
      </MotionPreference>,
    )
    const btn = q('[data-testid="btn"]')
    expect(q('[data-testid="reduced"]').textContent).toBe('false')
    expect(await pressed(btn, () => sinkOf(btn))).toBe('0px 2px')
    await emulateReduce('reduce')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(q('[data-testid="reduced"]').textContent).toBe('true')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(await pressed(btn, () => sinkOf(btn))).toMatch(/^(none|0px|0px 0px)$/)
  })

  test('Portal 出去的浮层拿到同一档：reduce 里的 Popover 内容 --k-motion 为 0，弹簧 120ms', async () => {
    await mount(
      <MotionPreference value="reduce">
        <Popover defaultOpen>
          <PopoverTrigger asChild>
            <Button>Open</Button>
          </PopoverTrigger>
          <PopoverContent data-testid="pop">Body</PopoverContent>
        </Popover>
      </MotionPreference>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    const pop = document.querySelector<HTMLElement>('[data-slot="popover-content"]')!
    expect(pop.closest('[data-testid="frame"]')).toBeNull()
    expect(prop(pop, '--k-motion')).toBe('0')
    expect(prop(pop, '--dur-snappy')).toBe('120ms')
  })
})

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

/** Popover 打开后按 Esc：第一帧内容还在（data-state=closed，在播退场），退场播完才卸载。 */
async function popoverExit(value: MotionPreferenceValue) {
  await mount(
    <MotionPreference value={value}>
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button>Open</Button>
        </PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>
    </MotionPreference>,
  )
  await new Promise((resolve) => setTimeout(resolve, 400))
  const content = () => document.querySelector<HTMLElement>('[data-slot="popover-content"]')
  expect(content()).not.toBeNull()
  content()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await nextFrame()
  expect(content()).not.toBeNull()
  expect(content()!.dataset.state).toBe('closed')
  await new Promise((resolve) => setTimeout(resolve, 600))
  expect(content()).toBeNull()
}

/** Dialog 同上，并核对内容拿到这一档的 --k-motion。 */
async function dialogExit(value: MotionPreferenceValue) {
  await mount(
    <MotionPreference value={value}>
      <Dialog defaultOpen>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    </MotionPreference>,
  )
  await new Promise((resolve) => setTimeout(resolve, 600))
  const content = () => document.querySelector<HTMLElement>('[data-slot="dialog-content"]')
  expect(content()).not.toBeNull()
  expect(getComputedStyle(content()!).getPropertyValue('--k-motion').trim()).toBe(value === 'reduce' ? '0' : '1')
  content()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await nextFrame()
  expect(content()).not.toBeNull()
  expect(content()!.dataset.state).toBe('closed')
  await new Promise((resolve) => setTimeout(resolve, 600))
  expect(content()).toBeNull()
}

describe('浮层退场动画（#333 审查）', () => {
  test('full：Popover 按 Esc 后第一帧内容还在、退场播完才卸载', () => popoverExit('full'))
  test('full：Dialog 按 Esc 后第一帧内容还在、退场播完才卸载', () => dialogExit('full'))
  test('reduce：Popover 按 Esc 后第一帧内容还在、退场播完才卸载', () => popoverExit('reduce'))
  test('reduce：Dialog 按 Esc 后第一帧内容还在、退场播完才卸载', () => dialogExit('reduce'))
})

describe('graphite', () => {
  test('motion-preference', async () => {
    await page.viewport(480, 200)
    await mount(
      <div style={{ display: 'flex', gap: 12 }}>
        <MotionPreference value="full">
          <Button data-testid="shot-full">Full</Button>
        </MotionPreference>
        <MotionPreference value="reduce">
          <Button data-testid="shot-reduce">Reduce</Button>
        </MotionPreference>
        <Button data-testid="shot-rest" variant="primary">
          Rest
        </Button>
      </div>,
    )
    await settled()
    // 按住 Full 那颗截：下沉 2px、无高光；Reduce 与 Rest 是静止态（顶边高光在）。
    const [x, y] = centre(q('[data-testid="shot-full"]'))
    await mouse('mousePressed', x, y)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await expect(page.getByTestId('frame')).toMatchScreenshot('graphite-motion-preference')
    await mouse('mouseReleased', x, y)
  })
})
