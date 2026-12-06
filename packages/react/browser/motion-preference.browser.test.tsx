// SPDX-License-Identifier: MIT
// 按下（theme/press.css：下沉 2px、顶边高光消失）与减少动态效果的开关（MotionPreference / data-motion 三档）在浏览器里的行为，外加一张按下态的组件截图。
// 用户 2026-12-06 定的三条：按下 = 下沉 2px；默认不减少；开关设 reduce / system 才退化。
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { cdp, page } from 'vite-plus/test/browser'
import { useState } from 'react'
import {
  Button,
  ChipGroup,
  MotionPreference,
  Pill,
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

afterEach(() => {
  delete document.documentElement.dataset.motion
})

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
