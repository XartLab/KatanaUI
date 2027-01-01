// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { PAGES } from '../gallery/registry'
import { usageOf } from '../gallery/usage'
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { Command, CommandInput, CommandItem, CommandList } from '../src/primitives/command.tsx'
import { Tag } from '../src/katana/tag.tsx'
import { DataGrid } from '../src/blocks/data-grid/data-grid.tsx'
import { mount } from './render.tsx'
import { AiContextMeterUsage } from '../gallery/usage/AiContextMeterUsage.tsx'
import { AiReasoningUsage } from '../gallery/usage/AiReasoningUsage.tsx'
import { AiToolCallUsage } from '../gallery/usage/AiToolCallUsage.tsx'
import { NotificationCenterUsage } from '../gallery/usage/NotificationCenterUsage.tsx'
import { CollapsibleUsage } from '../gallery/usage/CollapsibleUsage.tsx'
import { MenubarUsage } from '../gallery/usage/MenubarUsage.tsx'
import { NavigationMenuUsage } from '../gallery/usage/NavigationMenuUsage.tsx'
import { FloatingNavbarUsage } from '../gallery/usage/FloatingNavbarUsage.tsx'
import { ExpandableNavbarUsage } from '../gallery/usage/ExpandableNavbarUsage.tsx'
import { AiArtifactUsage } from '../gallery/usage/AiArtifactUsage.tsx'
import { PixelBrushCanvasUsage } from '../gallery/usage/PixelBrushCanvasUsage.tsx'
import { CodeBlockUsage } from '../gallery/usage/CodeBlockUsage.tsx'
import { GooeyPopoverUsage } from '../gallery/usage/GooeyPopoverUsage.tsx'

import { contrastRatio, luminance } from '../src/lib/liquid-glass-model.ts'
import { heatInk, sequentialColor } from '../src/quant/research-color.ts'
import { FlowSankeyUsage } from '../gallery/usage/FlowSankeyUsage.tsx'
import { MatrixHeat } from '../src/quant/matrix-heat.tsx'
import { ThemeHeatMatrix } from '../src/quant/theme-heat-matrix.tsx'

const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
function background(el: Element) {
  const chain: Element[] = []
  for (let p: Element | null = el; p; p = p.parentElement) chain.unshift(p)
  ctx.clearRect(0, 0, 1, 1)
  const paint = (color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
  }
  const sample = () => {
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
    return luminance([r! / 255, g! / 255, b! / 255])
  }
  for (const p of chain) {
    paint(getComputedStyle(p).backgroundColor)
    const pill = p.previousElementSibling
    if (pill?.matches('[data-slot="toggle-group-pill"]')) paint(getComputedStyle(pill).backgroundColor)
  }
  return { bg: sample(), paint, sample }
}
function contrast(el: Element) {
  const { bg, paint, sample } = background(el)
  const style = getComputedStyle(el)
  const inks = style.backgroundClip === 'text' ? (style.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []) : [style.color]
  expect(inks.length).toBeGreaterThan(0)
  return Math.min(
    ...inks.map((ink) => {
      paint(ink)
      return contrastRatio(bg, sample())
    }),
  )
}

const themes = ['graphite', 'paper', 'console', 'contrast', 'crimson', 'midnight', 'dim']
const demos = [
  AiContextMeterUsage,
  AiReasoningUsage,
  AiToolCallUsage,
  NotificationCenterUsage,
  CollapsibleUsage,
  MenubarUsage,
  NavigationMenuUsage,
  FloatingNavbarUsage,
  ExpandableNavbarUsage,
  AiArtifactUsage,
  PixelBrushCanvasUsage,
  CodeBlockUsage,
  GooeyPopoverUsage,
]

test('B02 公开用法里的组件按钮不会用浏览器灰底', async () => {
  const frame = await mount(null)
  const native = document.createElement('button')
  frame.append(native)
  const face = getComputedStyle(native).backgroundColor
  const template = document.createElement('template')
  const remaining = new Set<string>()
  for (const page of PAGES) {
    const { Usage } = usageOf(page.id)!
    // 静态挂载保留选择器上下文，不启动示例的请求和定时器。
    template.innerHTML = renderToStaticMarkup(<Usage />)
    if (!template.content.querySelector('button')) continue
    template.content
      .querySelectorAll('img, iframe, video, audio, source, link, script, image, object, embed')
      .forEach((node) => node.remove())
    frame.replaceChildren(template.content)
    for (const button of frame.querySelectorAll('button:enabled')) {
      if (
        !button.className &&
        !button.closest('[data-slot], [class^="k-"], [class*=" k-"], .gal-row')?.matches(':not(.gal-row)')
      )
        continue
      const computed = getComputedStyle(button)
      if (computed.appearance !== 'none' && computed.backgroundColor === face && button.checkVisibility())
        remaining.add(page.id + ' ' + button.outerHTML.slice(0, 100))
    }
  }
  expect([...remaining]).toEqual([])
})

test('B02 独立按钮在各主题没有浏览器原生底色', async () => {
  const frame = await mount(
    <div style={{ width: 440 }}>
      {demos.map((Demo) => (
        <section key={Demo.name}>
          <Demo />
        </section>
      ))}
    </div>,
  )
  const buttons = [...frame.querySelectorAll('button:enabled')].filter(
    (button) => button.checkVisibility() && button.getBoundingClientRect().width > 0,
  )
  expect(buttons.length).toBeGreaterThanOrEqual(demos.length)
  for (const theme of themes) {
    document.documentElement.dataset.theme = theme
    await Promise.all(
      frame
        .getAnimations({ subtree: true })
        .filter((anim) => anim instanceof CSSTransition)
        .map((anim) => anim.finished.catch(() => {})),
    )
    for (const button of buttons) {
      for (const el of [button, ...button.querySelectorAll('*')]) {
        const text = Array.from(el.childNodes).some(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
        )
        if (
          (text || el instanceof SVGSVGElement) &&
          el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          el.getBoundingClientRect().width > 0
        ) {
          expect
            .soft(
              contrast(el),
              theme +
                ' ' +
                el.outerHTML.slice(0, 200) +
                ' ' +
                getComputedStyle(el).color +
                ' ' +
                getComputedStyle(el).backgroundImage,
            )
            .toBeGreaterThanOrEqual(text ? 4.5 : 3)
        }
      }
      expect(getComputedStyle(button).appearance, button.outerHTML.slice(0, 140)).toBe('none')
    }
  }
})

test('B05 两种矩阵逐格选中，缺值、零和五档数字各自可辨', async () => {
  const values = [null, 0, 1, 2, 4, 6, 10]
  const dates = values.map((_, i) => String(i + 1))
  const labels = {
    grid: '热度',
    theme: '题材',
    rank: String,
    cell: () => '格',
    legend: { low: '低', high: '高' },
    empty: '空',
  }
  for (const col of values.keys()) {
    const selected = { row: 0, col }
    const frame = await mount(
      <div style={{ width: 560 }}>
        <MatrixHeat
          selected={selected}
          columns={dates.map((id) => ({ id, label: id }))}
          rows={[{ id: 'a', label: '甲', cells: values.map((value) => ({ value })) }]}
        />
        <ThemeHeatMatrix
          labels={labels}
          dates={dates}
          selected={selected}
          rows={[{ id: 'a', name: '甲', cells: values.map((count) => (count === null ? null : { count })) }]}
        />
      </div>,
    )
    for (const name of ['matrix-cell', 'theme-heat-cell']) {
      const cells = [...frame.querySelectorAll<HTMLElement>('[data-slot="' + name + '"]')]
      expect(cells).toHaveLength(7)
      expect(getComputedStyle(cells[0]!).backgroundImage).toContain('gradient')
      expect(cells.filter((cell) => getComputedStyle(cell).boxShadow !== 'none')).toEqual([cells[col]])
      for (const theme of themes) {
        document.documentElement.dataset.theme = theme
        const fills = cells.slice(1).map((cell) => getComputedStyle(cell).backgroundColor)
        expect(new Set(fills).size).toBe(6)
        for (const cell of cells.slice(1))
          expect(contrast(cell), theme + ' ' + name + ' ' + cell.textContent).toBeGreaterThanOrEqual(4.5)
      }
    }
  }
})

test('B03 各主题的连续色阶逐格读实际字色和底色', async () => {
  const frame = await mount(
    <div className="k-ps">
      {Array.from({ length: 1001 }, (_, i) => {
        const fill = sequentialColor(i / 1000)
        return (
          <span key={i} style={{ background: fill, color: heatInk(fill) }}>
            {i}
          </span>
        )
      })}
    </div>,
  )
  for (const theme of themes) {
    document.documentElement.dataset.theme = theme
    const ratios = [...frame.querySelectorAll('span')].map(contrast)
    expect(Math.min(...ratios), theme).toBeGreaterThanOrEqual(4.5)
  }
})

test('B06 打开和批选保留各自标记，不遮挡 *ST 或改尺寸', async () => {
  for (const fixed of [false, true]) {
    const frame = await mount(
      <div style={{ width: 320, height: 180 }}>
        <DataGrid
          columns={[{ id: 'v', type: 'text', value: (row) => row.v }]}
          rows={[{ v: '*ST 华微' }, { v: '*ST 华微二' }]}
          rowId={(row) => String(row.v)}
          rowState={{ isOpened: (row) => row.v === '*ST 华微' }}
          layout={[{ id: 'v', label: '值', width: 100, visible: true, fixed }]}
          label="表格"
          interactive
          fit
        />
      </div>,
    )
    const rows = frame.querySelectorAll<HTMLElement>('.k-grid-row')
    expect(rows.length).toBe(2)
    for (const [i, row] of rows.entries()) {
      const cell = row.querySelector('.k-grid-cell')!
      const host = fixed ? cell : row
      const opened = () => getComputedStyle(host).boxShadow
      const size = () => [cell.getBoundingClientRect().width, row.getBoundingClientRect().height]
      const initial = size()
      const before = opened()
      expect(before !== 'none' && !before.includes('rgba(0, 0, 0, 0)')).toBe(i === 0)
      for (const selected of [true, false]) {
        await userEvent.click(row, { modifiers: ['Control'] })
        const marker = getComputedStyle(host, '::before')
        expect(marker.content !== 'none').toBe(selected)
        expect(size()).toEqual(initial)
        if (selected) {
          const range = document.createRange()
          const text = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT).nextNode()!
          expect(text.textContent).toMatch(/^[*]ST/)
          range.setStart(text, 0)
          range.setEnd(text, 1)
          expect(range.getBoundingClientRect().width).toBeGreaterThan(0)
          const right = host.getBoundingClientRect().left + parseFloat(marker.left) + parseFloat(marker.width)
          expect(right).toBeLessThan(range.getBoundingClientRect().left)
          expect(marker.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
        }
        expect(row.getAttribute('aria-selected')).toBe(String(selected))
        expect(opened()).toBe(before)
      }
    }
  }
})

test('B07 鼠标和键盘移动后只有回车执行的行有停留底，无描边', async () => {
  const executed: string[] = []
  const frame = await mount(
    <Command label="命令">
      <CommandInput />
      <CommandList>
        {['甲', '乙', '丙'].map((item) => (
          <CommandItem key={item} value={item} onSelect={() => executed.push(item)}>
            {item}
            <Tag size="sm" outlined>
              股票
            </Tag>
          </CommandItem>
        ))}
      </CommandList>
    </Command>,
  )
  frame.querySelector('input')!.focus()
  const rows = [...frame.querySelectorAll<HTMLElement>('[cmdk-item]')]
  expect(rows).toHaveLength(3)
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'pointer']) {
    if (key === 'pointer') await userEvent.hover(rows[0]!)
    else await userEvent.keyboard('{' + key + '}')
    await Promise.all(
      frame
        .getAnimations({ subtree: true })
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    )
    const active = rows.filter((row) => getComputedStyle(row).backgroundColor !== 'rgba(0, 0, 0, 0)')
    expect(active).toHaveLength(1)
    const item = active[0]!
    expect(item.checkVisibility() && item.offsetHeight > 0).toBe(true)
    expect(getComputedStyle(item).outlineWidth).toBe('0px')
    expect(contrastRatio(background(item).bg, background(rows.find((row) => row !== item)!).bg)).toBeGreaterThanOrEqual(
      1.3,
    )
    expect(contrast(item)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(item.querySelector('.k-tag')!)).toBeGreaterThanOrEqual(4.5)
    await userEvent.keyboard('{Enter}')
    expect(executed.pop()).toBe(item.dataset.value)
  }
})

test('B14 不描边的桑基图标签和金额在三种来源的色带上都达到 4.5', async () => {
  const frame = await mount(
    <div style={{ width: 800 }}>
      <FlowSankeyUsage />
    </div>,
  )
  await Promise.all(
    frame
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSTransition)
      .map((a) => a.finished),
  )
  const links = [...frame.querySelectorAll('.k-fsk-link')]
  expect(links.length).toBeGreaterThan(0)
  const label = getComputedStyle(frame.querySelector('.k-fsk-label')!)
  const amount = getComputedStyle(frame.querySelector('.k-fsk-amount')!)
  for (const theme of themes) {
    document.documentElement.dataset.theme = theme
    expect(label.stroke).toBe('none')
    expect(amount.fill).toBe(label.fill)
    const readings = links.map((link) => {
      const { bg, paint, sample } = background(link)
      const style = getComputedStyle(link)
      ctx.globalAlpha = Number(style.strokeOpacity)
      paint(style.stroke)
      ctx.globalAlpha = 1
      const fill = sample()
      paint(label.fill)
      const ink = sample()
      paint(style.stroke)
      expect(contrastRatio(sample(), ink), theme + ' 高亮').toBeGreaterThanOrEqual(4.5)
      return [contrastRatio(bg, fill), contrastRatio(fill, ink)] as const
    })
    for (const [band, text] of readings) {
      expect(band, theme).toBeGreaterThanOrEqual(3)
      expect(text, theme).toBeGreaterThanOrEqual(4.5)
    }
  }
})
