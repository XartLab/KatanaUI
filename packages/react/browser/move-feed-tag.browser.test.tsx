// SPDX-License-Identifier: MIT
// #468 的正向证明：Tag 的涨跌语气与最大宽度、MoveFeed 的分档、未读点、合并计次、方向色只给主值、筛选条渐隐。
// 断言浏览器算出来的结果（解析后的颜色、包围盒、可见性），不比截图；能力拿掉这里就红。
import { describe, expect, test } from 'vite-plus/test'
import { Tag } from '../src/katana/tag.tsx'
import { mount } from './render.tsx'

const color = (el: Element | null) => getComputedStyle(el!).color
const bg = (el: Element | null) => getComputedStyle(el!).backgroundColor
const q = (sel: string) => document.querySelector(sel)

for (const theme of ['graphite', 'console'] as const) {
  describe(`${theme} · Tag`, () => {
    test('up / down 读涨跌色，跟最近的 data-updown 换；info 是状态色，不随 data-updown 变', async () => {
      await mount(
        <div>
          <section data-testid="intl">
            <Tag tone="up" data-testid="up">
              涨停
            </Tag>
            <Tag tone="down" data-testid="down">
              炸板
            </Tag>
            <Tag tone="info" data-testid="info">
              告警
            </Tag>
            <Tag tone="neutral" data-testid="neutral">
              中性
            </Tag>
          </section>
          <section data-updown="cn">
            <Tag tone="up" data-testid="up-cn">
              涨停
            </Tag>
            <Tag tone="down" data-testid="down-cn">
              炸板
            </Tag>
            <Tag tone="info" data-testid="info-cn">
              告警
            </Tag>
          </section>
        </div>,
        theme,
      )
      const t = (id: string) => q(`[data-testid="${id}"]`)
      // 涨跌两色不同，也不是中性色。
      expect(color(t('up'))).not.toBe(color(t('down')))
      expect(color(t('up'))).not.toBe(color(t('neutral')))
      // 换成红涨绿跌：涨色等于默认的跌色，反之亦然；底色也跟着换。
      expect(color(t('up-cn'))).toBe(color(t('down')))
      expect(color(t('down-cn'))).toBe(color(t('up')))
      expect(bg(t('up-cn'))).toBe(bg(t('down')))
      expect(bg(t('up'))).not.toBe('rgba(0, 0, 0, 0)')
      // 告警是状态色：不是涨跌色，也不随 data-updown 变。
      expect(color(t('info'))).toBe(color(t('info-cn')))
      expect([color(t('up')), color(t('down'))]).not.toContain(color(t('info')))
    })

    test('maxWidth：超出截断、全名进 title；基线跟旁边的字对齐；短字不截', async () => {
      await mount(
        <p style={{ margin: 0, font: 'var(--text-caption) var(--font-sans)' }}>
          <span data-testid="before">前</span>
          <Tag tone="info" maxWidth="7em" data-testid="long">
            Price alert triggered twice
          </Tag>
          <Tag tone="up" maxWidth="7em" data-testid="short">
            回封
          </Tag>
          <Tag tone="up" data-testid="free">
            Price alert triggered twice
          </Tag>
        </p>,
        theme,
      )
      const long = q('[data-testid="long"]') as HTMLElement
      const short = q('[data-testid="short"]') as HTMLElement
      const free = q('[data-testid="free"]') as HTMLElement
      const em = Number.parseFloat(getComputedStyle(long).fontSize)
      expect(long.getBoundingClientRect().width).toBeLessThanOrEqual(7 * em + 0.5)
      expect(long.scrollWidth).toBeGreaterThan(long.clientWidth)
      expect(long.title).toBe('Price alert triggered twice')
      expect(short.title).toBe('回封') // 量不出截没截（服务端渲染也要一样），给了 maxWidth 就带 title
      expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth)
      expect(free.getBoundingClientRect().width).toBeGreaterThan(long.getBoundingClientRect().width)
      // 截断的与不截的底边对齐（overflow: hidden 会把截断那个的基线落到底边、整块往上抬）。
      expect(Math.abs(long.getBoundingClientRect().bottom - free.getBoundingClientRect().bottom)).toBeLessThan(0.5)
    })
  })
}
