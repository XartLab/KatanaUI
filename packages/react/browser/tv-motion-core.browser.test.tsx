// SPDX-License-Identifier: MIT
// PR 1 核心动效与基础交互浏览器回归测试（改坏会红）：
// 1) sui-motion.css / chart-kit.css / panel-frame.css 在 [data-motion="reduce"] 下位移归零、过渡时长归零；
// 2) Splitter 拖拽中仅用 transform scale 放大视觉线宽，不改 width/height 触发布局重排；
// 3) PanelFrame 标题栏双击折叠/展开（点击内部动作按钮不误触发），且可连续打断切换；
// 4) DecimalField 的 PageUp/PageDown 十档步进与 Esc 还原进框原文（保留小数位，不破坏原生 textbox / IME）。
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { PanelFrame, PanelFrameBody, PanelFrameHeader } from '../src/blocks/panel-frame/panel-frame.tsx'
import { Splitter } from '../src/index.ts'
import { DecimalField } from '../src/quant/decimal-field.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

beforeEach(() => {
  delete document.documentElement.dataset.motion
})

afterEach(() => {
  document.documentElement.dataset.motion = 'system'
})

describe('减弱动效归零（chart-kit / panel-frame / splitter）', () => {
  test('data-motion="reduce" 下十字线与读数浮窗过渡时长为 0s，full 下保留 --dur-reorder', async () => {
    await mount(
      <div style={{ position: 'relative', width: 200, height: 80 }}>
        <span className="k-plot-cross" data-testid="cross" style={{ left: '50%' }} />
        <div className="k-ck-tip" data-testid="tip" style={{ left: '50%', top: 0 }}>
          100.0
        </div>
      </div>,
    )
    const cross = document.querySelector<HTMLElement>('[data-testid="cross"]')!
    const tip = document.querySelector<HTMLElement>('[data-testid="tip"]')!
    expect(getComputedStyle(cross).transitionDuration).toContain('0.24s')
    expect(getComputedStyle(tip).transitionDuration).toContain('0.24s')

    document.documentElement.dataset.motion = 'reduce'
    expect(getComputedStyle(cross).transitionDuration).toBe('0s, 0s, 0s')
    expect(getComputedStyle(tip).transitionDuration).toBe('0s, 0s, 0s, 0s')
  })

  test('Splitter 拖拽态 ::before 用 transform scaleX(2) 放大而不改 width，过渡走 --dur-hover 且减弱动效归零', async () => {
    await mount(
      <div style={{ display: 'flex', width: 240, height: 60 }}>
        <Splitter axis="row" ratio={0.5} onChange={() => {}} label="分割线" />
      </div>,
    )
    const el = document.querySelector<HTMLElement>('[data-slot="splitter"]')!
    expect(getComputedStyle(el, '::before').width).toBe('1px')
    expect(getComputedStyle(el, '::before').transitionDuration).toBe('0.12s, 0.12s')

    el.setAttribute('data-dragging', '')
    await settled()
    expect(getComputedStyle(el, '::before').width).toBe('1px')
    expect(getComputedStyle(el, '::before').transform).toBe('matrix(2, 0, 0, 1, 0, 0)')

    document.documentElement.dataset.motion = 'reduce'
    expect(getComputedStyle(el, '::before').transitionDuration).toBe('0s, 0s')
    el.removeAttribute('data-dragging')
    expect(getComputedStyle(el, '::before').transform).toBe('none')
    el.setAttribute('data-dragging', '')
    expect(getComputedStyle(el, '::before').transform).toBe('matrix(2, 0, 0, 1, 0, 0)')
  })
})

describe('PanelFrame 标题栏双击折叠与打断', () => {
  test('双击标题文字折叠再双击展开；双击工具栏按钮不误触折叠', async () => {
    let actionClicks = 0
    await mount(
      <div style={{ width: 280 }}>
        <PanelFrame>
          <PanelFrameHeader
            heading="行情图"
            collapsible
            labels={{ collapse: '收起', expand: '展开' }}
            actions={
              <button
                type="button"
                data-testid="panel-action"
                onClick={() => {
                  actionClicks += 1
                }}
              >
                设置
              </button>
            }
          />
          <PanelFrameBody>内容主体</PanelFrameBody>
        </PanelFrame>
      </div>,
    )
    const root = document.querySelector<HTMLElement>('[data-slot="panel-frame"]')!
    const title = root.querySelector<HTMLElement>('h2')!
    const actionBtn = root.querySelector<HTMLButtonElement>('[data-testid="panel-action"]')!

    expect(root.hasAttribute('data-collapsed')).toBe(false)
    await userEvent.dblClick(actionBtn)
    expect(actionClicks).toBeGreaterThanOrEqual(2)
    expect(root.hasAttribute('data-collapsed')).toBe(false)

    await userEvent.dblClick(title)
    expect(root.hasAttribute('data-collapsed')).toBe(true)
    await userEvent.dblClick(title)
    expect(root.hasAttribute('data-collapsed')).toBe(false)
    await settled()
    expect(getComputedStyle(root.querySelector('[data-slot="panel-frame-body"]')!).opacity).toBe('1')
  })
})

describe('DecimalField PageUp/PageDown 十档步进与 Esc 还原原文', () => {
  function Host() {
    const [val, setVal] = useState('100.00')
    return <DecimalField value={val} onValueChange={setVal} step="0.50" unit="USDT" label="限价" />
  }

  test('聚焦后 PageUp +10 档、PageDown -10 档、按 Esc 还原进框时的原文（保留 .00 小数位）', async () => {
    await mount(<Host />)
    const input = document.querySelector<HTMLInputElement>('[data-slot="decimal-field"] input')!
    expect(input.getAttribute('role')).toBeNull()
    await userEvent.click(input)
    expect(input.value).toBe('100.00')

    await userEvent.keyboard('{PageUp}')
    expect(input.value).toBe('105')

    await userEvent.keyboard('{PageUp}')
    expect(input.value).toBe('110')

    await userEvent.keyboard('{PageDown}')
    expect(input.value).toBe('105')

    await userEvent.keyboard('{PageDown}')
    expect(input.value).toBe('100')

    await userEvent.keyboard('{Escape}')
    expect(input.value).toBe('100.00')
  })
})
