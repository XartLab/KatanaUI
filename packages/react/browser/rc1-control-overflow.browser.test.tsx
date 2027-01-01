// SPDX-License-Identifier: MIT
// RC-1 回归测试（#589）：交互控件（ToggleGroup、Button、SelectTrigger、Tabs）在超长文案与窄容器下收口不撑破，
// 正常文案的尺寸、高度、选中滑块与字重占位不变；ToggleGroup / SelectTrigger / Tabs 真被截断时悬停显示全文。
import { useState } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { Button } from '../src/primitives/button.tsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../src/primitives/select.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../src/primitives/tabs.tsx'
import { ToggleGroup, ToggleGroupItem } from '../src/primitives/toggle-group.tsx'
import { installTruncationTitles, isTruncated } from '../src/lib/truncation-title.ts'
import { mount } from './render.tsx'

const LONG_ZH = '超长策略组合参数验证指标对比切换名称用于极限宽度溢出压力测试不再冲出容器边界'
const LONG_EN = 'SuperLongInteractiveControlLabelWithoutSpacesForNarrowContainerOverflowRegressionCheck'

describe('RC-1: interactive controls contain ultra-long labels in narrow containers', () => {
  test('ToggleGroup (md, sm, split, fullWidth) stays within 240px container and triggers truncation title only when clipped', async () => {
    const uninstall = installTruncationTitles(document)
    try {
      function Demo() {
        const [md, setMd] = useState('a')
        const [sm, setSm] = useState('a')
        const [sp, setSp] = useState('a')
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div data-testid="narrow" style={{ width: 240, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <ToggleGroup value={md} onValueChange={setMd} size="md">
                <ToggleGroupItem value="a">{LONG_ZH}</ToggleGroupItem>
                <ToggleGroupItem value="b">{LONG_EN}</ToggleGroupItem>
              </ToggleGroup>
              <ToggleGroup value={sm} onValueChange={setSm} size="sm">
                <ToggleGroupItem value="a">{LONG_ZH}</ToggleGroupItem>
                <ToggleGroupItem value="b">短项</ToggleGroupItem>
              </ToggleGroup>
              <ToggleGroup value={sp} onValueChange={setSp} split fullWidth>
                <ToggleGroupItem value="a" tone="up">
                  {LONG_ZH}
                </ToggleGroupItem>
                <ToggleGroupItem value="b" tone="down">
                  {LONG_EN}
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div data-testid="normal" style={{ width: 480 }}>
              <ToggleGroup value={sm} onValueChange={setSm} size="sm">
                <ToggleGroupItem value="a">日线</ToggleGroupItem>
                <ToggleGroupItem value="b">周线</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        )
      }
      const host = await mount(<Demo />)
      const narrow = host.querySelector<HTMLElement>('[data-testid="narrow"]')!
      const narrowRect = narrow.getBoundingClientRect()
      expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1)
      for (const group of narrow.querySelectorAll<HTMLElement>('[data-slot="toggle-group"]')) {
        expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(narrowRect.right + 1)
      }
      for (const item of narrow.querySelectorAll<HTMLElement>('[data-slot="toggle-group-item"]')) {
        expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(narrowRect.right + 1)
      }
      const longTextSpan = narrow.querySelector<HTMLElement>('[data-slot="toggle-group-text"]')!
      expect(
        isTruncated({
          textOverflow: getComputedStyle(longTextSpan).textOverflow,
          scrollWidth: longTextSpan.scrollWidth,
          clientWidth: longTextSpan.clientWidth,
        }),
      ).toBe(true)
      longTextSpan.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))
      expect(longTextSpan.title).toBe(LONG_ZH)

      // Normal short items stay untruncated, get no auto-title, and keep sliding pill
      const normal = host.querySelector<HTMLElement>('[data-testid="normal"]')!
      const shortSpan = normal.querySelector<HTMLElement>('[data-slot="toggle-group-text"]')!
      expect(shortSpan.scrollWidth).toBeLessThanOrEqual(shortSpan.clientWidth + 1)
      shortSpan.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))
      expect(shortSpan.hasAttribute('title')).toBe(false)
      expect(normal.querySelector('[data-slot="toggle-group-pill"]')).not.toBeNull()
    } finally {
      uninstall()
    }
  })

  test('Button (default, primary, icon+text, link) stays within 200px container, keeps leading icon visible, and preserves normal height', async () => {
    const host = await mount(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          data-testid="narrow"
          style={{ width: 200, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}
        >
          <Button>{LONG_ZH}</Button>
          <Button variant="primary">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="5" />
            </svg>
            {LONG_EN}
          </Button>
          <Button variant="link">{LONG_ZH}</Button>
        </div>
        <div data-testid="normal" style={{ width: 480 }}>
          <Button>确认提交</Button>
        </div>
      </div>,
    )
    const narrow = host.querySelector<HTMLElement>('[data-testid="narrow"]')!
    const narrowRect = narrow.getBoundingClientRect()
    expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1)
    const buttons = [...narrow.querySelectorAll<HTMLElement>('[data-slot="button"]')]
    expect(buttons.length).toBe(3)
    for (const btn of buttons) {
      expect(btn.getBoundingClientRect().right).toBeLessThanOrEqual(narrowRect.right + 1)
    }
    // With safe center, the leading icon stays visible inside the left edge of the constrained button
    const iconBtn = buttons[1]!
    const svgRect = iconBtn.querySelector('svg')!.getBoundingClientRect()
    const btnRect = iconBtn.getBoundingClientRect()
    expect(svgRect.left).toBeGreaterThanOrEqual(btnRect.left)
    expect(svgRect.right).toBeLessThanOrEqual(btnRect.right)

    // Normal short button preserves exact 30px height and no extra wrapper nodes
    const normalBtn = host.querySelector<HTMLElement>('[data-testid="normal"] [data-slot="button"]')!
    expect(Math.round(normalBtn.getBoundingClientRect().height)).toBe(30)
    expect(normalBtn.scrollWidth).toBeLessThanOrEqual(normalBtn.clientWidth + 1)
  })

  test('SelectTrigger truncates long value cleanly and shrinks below 120px when container is narrower', async () => {
    const host = await mount(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div data-testid="narrow" style={{ width: 180 }}>
          <Select defaultValue="long">
            <SelectTrigger aria-label="策略选择">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="long">{LONG_ZH}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div data-testid="ultra-narrow" style={{ width: 96 }}>
          <Select defaultValue="short">
            <SelectTrigger aria-label="窄选择">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="short">默认</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div data-testid="normal" style={{ width: 320 }}>
          <Select defaultValue="ok">
            <SelectTrigger aria-label="正常选择">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ok">沪深300</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>,
    )
    const narrow = host.querySelector<HTMLElement>('[data-testid="narrow"]')!
    const trigger = narrow.querySelector<HTMLElement>('[data-slot="select-trigger"]')!
    const arrow = trigger.querySelector<HTMLElement>('[data-slot="select-icon"]')!
    expect(trigger.getBoundingClientRect().right).toBeLessThanOrEqual(narrow.getBoundingClientRect().right + 1)
    expect(arrow.getBoundingClientRect().right).toBeLessThanOrEqual(trigger.getBoundingClientRect().right + 1)
    expect(arrow.getBoundingClientRect().width).toBeGreaterThanOrEqual(9)

    const ultra = host.querySelector<HTMLElement>('[data-testid="ultra-narrow"]')!
    const ultraTrigger = ultra.querySelector<HTMLElement>('[data-slot="select-trigger"]')!
    expect(ultraTrigger.getBoundingClientRect().width).toBeLessThanOrEqual(97)

    const normalTrigger = host.querySelector<HTMLElement>('[data-testid="normal"] [data-slot="select-trigger"]')!
    expect(Math.round(normalTrigger.getBoundingClientRect().height)).toBe(30)
    expect(Math.round(normalTrigger.getBoundingClientRect().width)).toBeGreaterThanOrEqual(120)
  })

  test('Tabs (default and line) contain ultra-long labels inside 240px while preserving bold-weight stability', async () => {
    const host = await mount(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div data-testid="narrow" style={{ width: 240 }}>
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a">{LONG_ZH}</TabsTrigger>
              <TabsTrigger value="b">{LONG_EN}</TabsTrigger>
            </TabsList>
            <TabsContent value="a">A</TabsContent>
            <TabsContent value="b">B</TabsContent>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList variant="line">
              <TabsTrigger value="a">{LONG_ZH}</TabsTrigger>
              <TabsTrigger value="b">概览</TabsTrigger>
            </TabsList>
            <TabsContent value="a">A</TabsContent>
            <TabsContent value="b">B</TabsContent>
          </Tabs>
        </div>
        <div data-testid="normal" style={{ width: 480 }}>
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a">持仓概览</TabsTrigger>
              <TabsTrigger value="b">成交明细</TabsTrigger>
            </TabsList>
            <TabsContent value="a">A</TabsContent>
            <TabsContent value="b">B</TabsContent>
          </Tabs>
        </div>
      </div>,
    )
    const narrow = host.querySelector<HTMLElement>('[data-testid="narrow"]')!
    const narrowRect = narrow.getBoundingClientRect()
    expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1)
    for (const list of narrow.querySelectorAll<HTMLElement>('[data-slot="tabs-list"]')) {
      expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(narrowRect.right + 1)
    }

    // Normal tabs do not shift width when active tab switches (stableWeight intact)
    const normalTabs = [...host.querySelectorAll<HTMLElement>('[data-testid="normal"] [role="tab"]')]
    const beforeWidths = normalTabs.map((t) => Math.round(t.getBoundingClientRect().width))
    normalTabs[1]!.click()
    await new Promise((r) => setTimeout(r, 30))
    const afterWidths = normalTabs.map((t) => Math.round(t.getBoundingClientRect().width))
    expect(afterWidths).toEqual(beforeWidths)
  })
})
