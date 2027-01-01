// SPDX-License-Identifier: MIT
// #545 从 Arc 搬来的三件与 DragRipple 抓手的结构：服务端渲染成字符串，查角色、读屏名与状态属性。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { CopyButton } from '../katana/copy-button.tsx'
import { STATUS_DOT_MARKS, StatusDot, type StatusDotStatus } from '../katana/status-dot.tsx'
import { DragRipple } from '../motion/transition/drag-ripple.tsx'
import { UserMenu } from './user-menu.tsx'

describe('StatusDot', () => {
  it('五种状态的形状互不相同，不单靠颜色', () => {
    const shapes = Object.values(STATUS_DOT_MARKS).map((mark) => mark.shape)
    expect(new Set(shapes).size).toBe(shapes.length)
  })

  it('每种状态都写出字；只画记号时字留给读屏', () => {
    for (const status of Object.keys(STATUS_DOT_MARKS) as StatusDotStatus[]) {
      expect(renderToStaticMarkup(<StatusDot status={status} label="状态" />)).toContain('>状态</span>')
    }
    expect(renderToStaticMarkup(<StatusDot variant="mark" status="busy" label="出错" />)).toContain(
      '<span class="sr-only">出错</span>',
    )
  })

  it('mark 盖过预设；光圈默认关', () => {
    const html = renderToStaticMarkup(<StatusDot status="online" mark={{ tone: 'info', shape: 'ring' }} label="盘前" />)
    expect(html).toContain('data-tone="info" data-shape="ring"')
    expect(html).not.toContain('data-live')
  })
})

describe('CopyButton', () => {
  it('读屏名是 labels.copy，三个词都在格里占宽，播报区静止时是空的', () => {
    const html = renderToStaticMarkup(
      <CopyButton value="600519" labels={{ copy: '复制代码', copied: '已复制', failed: '复制失败' }} />,
    )
    expect(html).toContain('aria-label="复制代码"')
    expect(html).toContain('<span data-shown="true">复制代码</span><span>已复制</span><span>复制失败</span>')
    expect(html).toContain('role="status"></span>')
  })
})

describe('UserMenu', () => {
  it('触发钮是菜单触发器，读屏名由调用方给；头像形式不写名字', () => {
    const labels = { trigger: '林知远，账户菜单', menu: '账户' }
    const html = renderToStaticMarkup(<UserMenu user={{ name: '林知远' }} labels={labels} />)
    expect(html).toContain('aria-haspopup="menu"')
    expect(html).toContain('<span class="sr-only">林知远，账户菜单 </span>')
    expect(html).not.toContain('k-usermenu-name')
    expect(renderToStaticMarkup(<UserMenu variant="name" user={{ name: '林知远' }} labels={labels} />)).toContain(
      '<span class="k-usermenu-name">林知远</span>',
    )
  })
})

describe('DragRipple 抓手', () => {
  it('给了 labels.handle 才有抓手，名字带第几位；行自己不再是 Tab 停点', () => {
    const list = (handle?: (item: string, p: number, n: number) => string) =>
      renderToStaticMarkup(
        <DragRipple value={['A', 'B']} getKey={(s) => s} label="顺序" labels={{ handle }} renderItem={(s) => s} />,
      )
    const html = list((item, p, n) => `挪动 ${item}，${p}/${n}`)
    expect(html).toContain('aria-label="挪动 B，2/2"')
    expect(html).not.toContain('tabindex')
    expect(list()).not.toContain('<button')
    expect(list()).toContain('tabindex="0"')
  })
})
