// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { PAGES } from '../gallery/registry'
import { usageOf } from '../gallery/usage'
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { Command, CommandInput, CommandItem, CommandList } from '../src/primitives/command.tsx'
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
import { MatrixHeat } from '../src/quant/matrix-heat.tsx'
import { ThemeHeatMatrix } from '../src/quant/theme-heat-matrix.tsx'

const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
function contrast(el: Element) {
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
  const bg = sample()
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

test('B06 打开行与普通行各自加选和取消，打开标记保留', async () => {
  const frame = await mount(
    <div style={{ width: 320, height: 180 }}>
      <DataGrid
        columns={[{ id: 'v', type: 'number', value: (row) => row.v }]}
        rows={[{ v: 1 }, { v: 2 }]}
        rowId={(row) => String(row.v)}
        rowState={{ isOpened: (row) => row.v === 1 }}
        layout={[{ id: 'v', label: '值', width: 100, visible: true, fixed: true }]}
        label="表格"
        interactive
        fit
      />
    </div>,
  )
  const rows = frame.querySelectorAll<HTMLElement>('.k-grid-row')
  expect(rows.length).toBe(2)
  for (const [i, row] of rows.entries()) {
    const opened = () => getComputedStyle(row.querySelector('.k-grid-cell')!).boxShadow
    const before = opened()
    expect(before !== 'none').toBe(i === 0)
    for (const selected of [true, false]) {
      await userEvent.click(row, { modifiers: ['Control'] })
      expect(getComputedStyle(row.querySelector('.is-fixed-first') ?? row, '::before').content.includes('✓')).toBe(
        selected,
      )
      expect(row.getAttribute('aria-selected')).toBe(String(selected))
      expect(opened()).toBe(before)
    }
  }
})

test('B07 每次移动后只有回车执行的行带焦点框', async () => {
  const executed: string[] = []
  const frame = await mount(
    <Command label="命令">
      <CommandInput />
      <CommandList>
        {['甲', '乙', '丙'].map((item) => (
          <CommandItem key={item} value={item} onSelect={() => executed.push(item)}>
            {item}
          </CommandItem>
        ))}
      </CommandList>
    </Command>,
  )
  frame.querySelector('input')!.focus()
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp']) {
    await userEvent.keyboard('{' + key + '}')
    const outlined = [...frame.querySelectorAll<HTMLElement>('[cmdk-item]')].filter(
      (row) => parseFloat(getComputedStyle(row).outlineWidth) >= 2 && row.checkVisibility() && row.offsetHeight > 0,
    )
    expect(outlined).toHaveLength(1)
    await userEvent.keyboard('{Enter}')
    expect(executed.pop()).toBe(outlined[0]!.textContent)
  }
})
