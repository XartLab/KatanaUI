// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { PanelFrame, PanelFrameBody, PanelFrameHeader } from './panel-frame.tsx'

const readTheme = (file: string) => readFileSync(new URL(`../../theme/${file}`, import.meta.url), 'utf8')

describe('PanelFrame 静态结构与动效契约', () => {
  it('可折叠面板渲染标题栏、折叠按钮与受控内容区', () => {
    const html = renderToStaticMarkup(
      <PanelFrame>
        <PanelFrameHeader heading="Chart" collapsible labels={{ collapse: '收起', expand: '展开' }} />
        <PanelFrameBody>Body</PanelFrameBody>
      </PanelFrame>,
    )
    expect(html).toContain('data-slot="panel-frame-header"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-label="收起"')
    expect(html).toContain('data-slot="panel-frame-body"')
  })

  it('panel-frame.css 折叠箭头与内容显隐均受 --k-motion 控，仅动 transform/opacity', () => {
    const css = readTheme('panel-frame.css')
    expect(css).toContain('calc(var(--dur-snappy, 333ms) * var(--k-motion))')
    expect(css).toContain('@keyframes k-panel-body-in')
    expect(css).toContain('translate: 0 calc(-4px * var(--k-motion, 1))')
    expect(css).toContain('calc(var(--dur-hover) * var(--k-motion))')
  })
})

describe('核心动效 CSS 契约（改坏会红）', () => {
  it('motion.css 不含重复 tooltip-content 规则且保持现有入退场动画', () => {
    const css = readTheme('motion.css')
    const matches = css.match(/\[data-slot='tooltip-content'\]\[data-open\]/g) ?? []
    expect(matches).toHaveLength(1)
    expect(css).toContain('kc-pop-in')
    expect(css).toContain('kc-pop-out')
  })

  it('sui-motion.css 的导航菜单、富提示与对话框分步位移全部乘 --k-motion 归零', () => {
    const css = readTheme('sui-motion.css')
    expect(css).toContain('translate: calc(40px * var(--k-motion, 1)) 0;')
    expect(css).toContain('translate: calc(-40px * var(--k-motion, 1)) 0;')
    expect(css).toContain('scale: calc(1 - 0.05 * var(--k-motion, 1));')
    expect(css).toContain('filter: blur(calc(8px * var(--k-motion, 1)));')
    expect(css).toContain('translate: 0 calc(8px * var(--k-motion, 1));')
  })

  it('chart-kit.css 十字线与读数浮窗的过渡时长受 --k-motion 控，减弱动效归零', () => {
    const css = readTheme('chart-kit.css')
    expect(css).toContain('left calc(var(--dur-reorder) * var(--k-motion)) var(--ease-snappy)')
    expect(css).toContain('transform calc(var(--dur-reorder) * var(--k-motion)) var(--ease-snappy)')
    expect(css).toContain('opacity calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover)')
  })

  it('splitter.css 拖拽高亮只走 transform scaleX/scaleY 与 opacity，不改 width/height 触发布局重排', () => {
    const css = readTheme('splitter.css')
    expect(css).toContain('transform: scaleX(2);')
    expect(css).toContain('transform: scaleY(2);')
    expect(css).toContain('transform calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover)')
    const dragSection = css.slice(css.indexOf('[data-dragging]'))
    expect(dragSection).not.toMatch(/\bwidth:\s*2px/)
    expect(dragSection).not.toMatch(/\bheight:\s*2px/)
  })
})
