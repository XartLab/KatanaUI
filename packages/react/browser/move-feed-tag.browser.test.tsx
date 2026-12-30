// SPDX-License-Identifier: MIT
// #468 的正向证明：Tag 的涨跌语气与最大宽度、MoveFeed 的分档、未读点、合并计次、方向色只给主值、筛选条渐隐。
// 断言浏览器算出来的结果（解析后的颜色、包围盒、可见性），不比截图；能力拿掉这里就红。
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { describe, expect, test } from 'vite-plus/test'
import { MoveFeed, type MoveItem } from '../src/cn'
import { Tag } from '../src/katana/tag.tsx'
import { MOVE_LABELS_EN, WORST_MOVES, WORST_NOW } from '../gallery/usage/MoveFeedWorstCase.tsx'
import { mount } from './render.tsx'

const color = (el: Element | null) => getComputedStyle(el!).color
const bg = (el: Element | null) => getComputedStyle(el!).backgroundColor
const q = (sel: string) => document.querySelector(sel)

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    describe('Tag', () => {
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
  })
}

// ---- MoveFeed（#468）----
const MIN = 60_000
const T0 = Date.UTC(2026, 11, 15, 1, 30)
const FEED: MoveItem[] = [
  {
    id: 'a',
    time: '09:40:00',
    at: T0 + 10 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'sealUp',
    value: 10,
    price: 11.05,
  },
  {
    id: 'b',
    time: '10:10:00',
    at: T0 + 40 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'sealUp',
    value: 9.98,
    price: 10.99,
    unread: true,
  },
  {
    id: 'c',
    time: '10:00:00',
    at: T0 + 30 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'openUp',
    value: 8.7,
    price: 10.88,
  },
  {
    id: 'd',
    time: '09:35:00',
    at: T0 + 5 * MIN,
    name: '示例乙',
    code: '309790',
    type: 'dive',
    value: -6.5,
    price: 7.12,
  },
  {
    id: 'e',
    time: '09:36:00',
    at: T0 + 6 * MIN,
    name: '示例丙',
    type: 'priceAlert',
    detail: '上穿 12.30',
    price: 12.31,
  },
  {
    id: 'f',
    time: '09:31:00',
    at: T0 + 1 * MIN,
    name: '示例丁',
    code: '600104',
    type: 'rocket',
    value: 3.2,
    price: 21.5,
  },
  {
    id: 'g',
    time: '09:32:00',
    at: T0 + 2 * MIN,
    name: '示例丁',
    code: '600104',
    type: 'bigBuy',
    value: 2.35e7,
    unit: 'amount',
    price: 21.6,
  },
  {
    id: 'h',
    time: '09:33:00',
    at: T0 + 3 * MIN,
    name: '示例戊',
    code: '000105',
    type: 'volumeSurge',
    value: 1.8e7,
    unit: 'amount',
  },
]

const feedAt = (width: number, extra: Partial<React.ComponentProps<typeof MoveFeed>> = {}) => (
  <div style={{ width }} data-testid="host">
    <MoveFeed items={FEED} display={{ merge: true }} onSelect={() => {}} {...extra} />
  </div>
)
const all = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
const box = (el: Element | null) => el!.getBoundingClientRect()
const shown = (el: Element | null) => {
  const rect = box(el)
  return getComputedStyle(el!).display !== 'none' && rect.width > 0 && rect.height > 0
}

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    describe('MoveFeed', () => {
      test('宽档（640）：一行五列，徽记、名称、主值、附值、时间在各行对齐；附值显示；合并行写 ×N；未读点有包围盒、名称加粗不变宽', async () => {
        await mount(feedAt(640), theme)
        const rows = all('[data-slot="move-row"]')
        expect(rows).toHaveLength(7) // a、b 合成一行
        const edges = (sel: string, side: 'left' | 'right') => new Set(all(sel).map((el) => Math.round(box(el)[side])))
        // 各行的徽记长短不一（打开涨停板 / 回封…），名称仍从同一列开始；主值、附值、时间各自右对齐成一列：subgrid 共用列宽。
        expect(edges('[data-slot="move-type"]', 'left').size).toBe(1)
        expect(edges('.k-move-who', 'left').size).toBe(1)
        expect(edges('[data-slot="move-main"]', 'right').size).toBe(1)
        expect(edges('[data-slot="move-extra"]', 'right').size).toBe(1)
        expect(edges('[data-slot="move-time"]', 'right').size).toBe(1)
        // 同一行里五块从左到右排、在一行上（行高 24）。
        const top = rows[0]!
        const [type, who, main, extra, time] = [
          '[data-slot="move-type"]',
          '.k-move-who',
          '[data-slot="move-main"]',
          '[data-slot="move-extra"]',
          '[data-slot="move-time"]',
        ].map((sel) => box(top.querySelector(sel)))
        expect(type!.right).toBeLessThanOrEqual(who!.left)
        expect(who!.right).toBeLessThanOrEqual(main!.left + 0.5)
        expect(main!.right).toBeLessThanOrEqual(extra!.left + 0.5)
        expect(extra!.right).toBeLessThanOrEqual(time!.left + 0.5)
        expect(box(top).height).toBeLessThan(30)
        // 徽记最大宽：宽档 10em。
        const wide = top.querySelector('[data-slot="move-type"]')!
        expect(Number.parseFloat(getComputedStyle(wide).maxWidth)).toBeCloseTo(
          10 * Number.parseFloat(getComputedStyle(wide).fontSize),
          0,
        )
        // 附值显示；代码显示。
        expect(shown(top.querySelector('[data-slot="move-extra"]'))).toBe(true)
        expect(shown(top.querySelector('.k-move-code'))).toBe(true)
        // 合并：×2 看得见。
        expect(top.dataset.count).toBe('2')
        expect(shown(top.querySelector('[data-slot="move-count"]'))).toBe(true)
        // 未读点：非零包围盒、看得见；名称加粗。
        const dot = top.querySelector('[data-slot="move-unread"]')
        expect(shown(dot)).toBe(true)
        expect(box(dot).width).toBeGreaterThanOrEqual(5)
        const nameText = (row: Element) => row.querySelector('[data-slot="move-name"] > span')!
        expect(Number(getComputedStyle(nameText(top)).fontWeight)).toBeGreaterThanOrEqual(600)
        const read = rows.find((row) => row.dataset.id === 'c')!
        expect(Number(getComputedStyle(nameText(read)).fontWeight)).toBeLessThan(600)
        // 同一个名称，加粗（未读）与不加粗（已读）的名称框一样宽：粗体占位。截图环境里字体的粗细字宽在 11px 下取整后一样宽（合成粗体、
        // 整数字宽），量不出差；这里临时让「未读的字」与占位都多一点字距，模拟粗体变宽，验的是「占位跟着未读的样式走、框不变」这一机制。
        const probe = document.createElement('style')
        probe.textContent =
          '.k-move-item[data-unread] .k-move-name > span, .k-move-name::after { letter-spacing: 3px !important }'
        document.head.append(probe)
        const nameBox = (row: Element) => box(row.querySelector('[data-slot="move-name"]')).width
        // 字本身的宽（span 是 grid 格里的项，会被拉到格宽，要量里面的字）。
        const textBox = (row: Element) => {
          const range = document.createRange()
          range.selectNodeContents(nameText(row))
          return range.getBoundingClientRect().width
        }
        try {
          expect(textBox(top)).toBeGreaterThan(textBox(read) + 0.5) // 粗体真的更宽
          expect(Math.abs(nameBox(read) - nameBox(top))).toBeLessThan(0.5) // 名称框不跟着变
        } finally {
          probe.remove()
        }
      })

      test('方向色只给主值：主值随 data-updown 换色，附值与告警徽记不上涨跌色', async () => {
        await mount(
          <div>
            <section data-testid="intl">{feedAt(640)}</section>
            <section data-testid="cn" data-updown="cn">
              {feedAt(640)}
            </section>
          </div>,
          theme,
        )
        const pick = (scope: string, id: string, sel: string) =>
          document.querySelector(`[data-testid="${scope}"] [data-id="${id}"] ${sel}`)
        const upIntl = color(pick('intl', 'b', '[data-slot="move-main"]'))
        const downIntl = color(pick('intl', 'd', '[data-slot="move-main"]'))
        expect(upIntl).not.toBe(downIntl)
        expect(color(pick('cn', 'b', '[data-slot="move-main"]'))).toBe(downIntl)
        expect(color(pick('cn', 'd', '[data-slot="move-main"]'))).toBe(upIntl)
        // 附值不上色，换涨跌约定也不变。
        const extra = color(pick('intl', 'b', '[data-slot="move-extra"]'))
        expect([upIntl, downIntl]).not.toContain(extra)
        expect(color(pick('cn', 'b', '[data-slot="move-extra"]'))).toBe(extra)
        // 告警徽记是 info：不是涨跌色、不随 data-updown 变；它的主值（条件）也不染涨跌，是普通墨色（#486 评审）。
        const alertTag = color(pick('intl', 'e', '[data-slot="move-type"]'))
        expect([upIntl, downIntl]).not.toContain(alertTag)
        expect(color(pick('cn', 'e', '[data-slot="move-type"]'))).toBe(alertTag)
        const alertMain = color(pick('intl', 'e', '[data-slot="move-main"]'))
        expect([upIntl, downIntl]).not.toContain(alertMain)
        expect(color(pick('cn', 'e', '[data-slot="move-main"]'))).toBe(alertMain)
        expect(pick('intl', 'e', '[data-slot="move-value"]')!.getAttribute('data-direction')).toBe('flat')
      })

      test('未读点不带方向：两种涨跌约定下都不是涨色或跌色（#486 评审：橙红在红涨绿跌下读成「涨」）', async () => {
        await mount(
          <div>
            <section data-testid="intl">{feedAt(640)}</section>
            <section data-testid="cn" data-updown="cn">
              {feedAt(640)}
            </section>
          </div>,
          theme,
        )
        for (const scope of ['intl', 'cn']) {
          const host = document.querySelector(`[data-testid="${scope}"]`)!
          // 把 --pnl-up / --pnl-down 解析成颜色：在同一子树里放一个探针，color 读变量。
          const probe = document.createElement('span')
          host.append(probe)
          probe.style.color = 'var(--pnl-up)'
          const up = getComputedStyle(probe).color
          probe.style.color = 'var(--pnl-down)'
          const down = getComputedStyle(probe).color
          probe.remove()
          expect(up).not.toBe(down)
          for (const dot of host.querySelectorAll('[data-slot="move-unread"]')) {
            const fill = getComputedStyle(dot).backgroundColor
            expect([up, down], scope).not.toContain(fill)
            expect(fill).not.toBe('rgba(0, 0, 0, 0)')
            // 中性：三个通道差不多（不是橙、红、绿这类带色相的）。
            const [r, g, b] = fill.match(/\d+/g)!.map(Number) as [number, number, number]
            expect(Math.max(r, g, b) - Math.min(r, g, b), fill).toBeLessThan(24)
          }
        }
      })

      test('中档（380）：附值收起，主值与代码留着', async () => {
        await mount(feedAt(380), theme)
        const top = all('[data-slot="move-row"]')[0]!
        expect(shown(top.querySelector('[data-slot="move-extra"]'))).toBe(false)
        expect(shown(top.querySelector('[data-slot="move-main"]'))).toBe(true)
        expect(shown(top.querySelector('.k-move-code'))).toBe(true)
        expect(box(top).height).toBeLessThan(30)
        // 徽记最大宽收到 7em。
        const capped = top.querySelector('[data-slot="move-type"]')!
        expect(Number.parseFloat(getComputedStyle(capped).maxWidth)).toBeCloseTo(
          7 * Number.parseFloat(getComputedStyle(capped).fontSize),
          0,
        )
      })

      test('代码要么整个显示要么整个让掉：名称很长时不截成「6004…」；告警条件太长时省略号、全文在 title', async () => {
        const long: MoveItem[] = [
          {
            id: 'l1',
            time: '10:00:00',
            name: '示例船舶重工集团动力股份有限公司',
            code: '600482',
            type: 'sealUp',
            value: 10.01,
            price: 1288.88,
          },
          { id: 'l2', time: '10:01:00', name: '示例甲', code: '605990', type: 'rocket', value: 3.2, price: 11 },
          {
            id: 'l3',
            time: '10:02:00',
            name: '示例丙',
            type: 'priceAlert',
            detail: '上穿 12.30（5 分钟内连续 3 次）',
            price: 12.31,
          },
        ]
        await mount(
          <div style={{ width: 460 }}>
            <MoveFeed items={long} />
          </div>,
          theme,
        )
        let hidden = 0
        for (const code of all('[data-slot="move-code"]')) {
          const outer = box(code)
          const inner = box(code.firstElementChild)
          const whole =
            inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 && inner.bottom <= outer.bottom + 0.5
          const gone = inner.top >= outer.bottom - 0.5
          expect(whole || gone).toBe(true)
          if (gone) hidden += 1
        }
        expect(hidden).toBe(1) // 长名那一行的代码让掉了，短名那一行的照常显示
        const cond = document.querySelector('[data-id="l3"] [data-slot="move-main"]') as HTMLElement
        expect(cond.scrollWidth).toBeGreaterThan(cond.clientWidth)
        expect(cond.title).toBe('上穿 12.30（5 分钟内连续 3 次）')
      })

      test('窄档（280）：一行折两行（上徽记与名称，下主值与时间），代码与附值收起；筛选折行不截胶囊、最多两行', async () => {
        await mount(feedAt(280), theme)
        const top = all('[data-slot="move-row"]')[0]!
        expect(shown(top.querySelector('[data-slot="move-extra"]'))).toBe(false)
        expect(shown(top.querySelector('.k-move-code'))).toBe(false)
        const type = box(top.querySelector('[data-slot="move-type"]'))
        const main = box(top.querySelector('[data-slot="move-main"]'))
        const time = box(top.querySelector('[data-slot="move-time"]'))
        expect(main.top).toBeGreaterThanOrEqual(type.bottom - 1)
        expect(Math.abs(main.top - time.top)).toBeLessThan(2)
        expect(time.right).toBeGreaterThan(main.right)
        // 行不超出 feed。
        const feed = box(document.querySelector('[data-slot="move-feed"]'))
        for (const el of all('.k-move-row')) expect(box(el).right).toBeLessThanOrEqual(feed.right + 0.5)
        // 筛选：不横着滚、没有渐隐，胶囊折成不止一行，每个都在 feed 里。
        const filter = document.querySelector('.k-move-filter') as HTMLElement
        expect(filter.scrollWidth).toBeLessThanOrEqual(filter.clientWidth + 1)
        // 不横着渐隐；竖向最多两行（超出时底边渐隐，见下面的最坏情况）。
        expect(getComputedStyle(filter).maskImage).not.toContain('to right')
        expect(box(filter).height).toBeLessThanOrEqual(2 * box(document.querySelector('.k-move-chip')).height + 4 + 0.5)
        const chips = all('.k-move-chip')
        expect(new Set(chips.map((el) => Math.round(box(el).top))).size).toBeGreaterThan(1)
        for (const el of chips) expect(box(el).right).toBeLessThanOrEqual(feed.right + 0.5)
      })

      test('筛选条放不下时横着滚，被截的那一侧渐隐；滚到头换一侧', async () => {
        await mount(feedAt(520), theme)
        const filter = document.querySelector('.k-move-filter') as HTMLElement
        expect(filter.scrollWidth).toBeGreaterThan(filter.clientWidth)
        await expect.poll(() => filter.dataset.fadeEnd).toBe('true')
        expect(filter.dataset.fadeStart).toBeUndefined()
        expect(getComputedStyle(filter).maskImage).toContain('gradient')
        // 胶囊不折行：都在同一行。
        expect(new Set(all('.k-move-chip').map((el) => Math.round(box(el).top))).size).toBe(1)
        filter.scrollLeft = filter.scrollWidth
        await expect.poll(() => filter.dataset.fadeStart).toBe('true')
        await expect.poll(() => filter.dataset.fadeEnd).toBeUndefined()
        // 渐隐的右边与计数之间至少 8px（#486 评审）。
        const summary = document.querySelector('[data-slot="move-summary"]')!
        expect(box(summary).left - box(filter).right).toBeGreaterThanOrEqual(8 - 0.5)
      })

      test('窄档最坏情况（280、英文类型名）：筛选最多两行、竖着滚且底边渐隐；徽记都不截断', async () => {
        await mount(
          <div style={{ width: 280, height: 360 }}>
            <MoveFeed
              items={WORST_MOVES}
              display={{ merge: true, timeFormat: 'relative', now: WORST_NOW }}
              height="fill"
              labels={MOVE_LABELS_EN}
            />
          </div>,
          theme,
        )
        const filter = document.querySelector('.k-move-filter') as HTMLElement
        const chip = box(document.querySelector('.k-move-chip'))
        const gap = 4
        expect(box(filter).height).toBeLessThanOrEqual(2 * chip.height + gap + 0.5)
        expect(filter.scrollHeight).toBeGreaterThan(filter.clientHeight)
        await expect.poll(() => filter.dataset.fadeBottom).toBe('true')
        expect(getComputedStyle(filter).maskImage).toContain('gradient')
        filter.scrollTop = filter.scrollHeight
        await expect.poll(() => filter.dataset.fadeTop).toBe('true')
        await expect.poll(() => filter.dataset.fadeBottom).toBeUndefined()
        // 列表至少看得见 5 行（评审时只剩 3 行）。
        const list = box(document.querySelector('[data-slot="move-list"]'))
        const rows = all('[data-slot="move-row"]').filter((row) => box(row).bottom <= list.bottom + 0.5)
        expect(rows.length).toBeGreaterThanOrEqual(5)
        // 两行布局里徽记优先：每个都不截断（Limit-up sealed / Limit-up broken / Limit-down sealed 分得清）。
        for (const tag of all('[data-slot="move-type"]'))
          expect(tag.scrollWidth, tag.textContent!).toBeLessThanOrEqual(tag.clientWidth)
      })

      test('height 为 fill：撑满定高的外框，列表在框里滚', async () => {
        await mount(
          <div style={{ width: 640, height: 150 }}>
            <MoveFeed items={FEED} height="fill" />
          </div>,
          theme,
        )
        const feed = document.querySelector('[data-slot="move-feed"]') as HTMLElement
        const list = document.querySelector('[data-slot="move-list"]') as HTMLElement
        expect(Math.round(box(feed).height)).toBe(150)
        expect(box(list).bottom).toBeLessThanOrEqual(box(feed).bottom + 0.5)
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
      })

      test('新来的一条：那一行有一次 --dur-flash 的底色提示，旧行没有', async () => {
        function Live() {
          const [items, setItems] = useState(FEED)
          return (
            <div style={{ width: 640 }}>
              <button
                type="button"
                data-testid="push"
                onClick={() =>
                  setItems((now) => [
                    ...now,
                    { id: 'z', time: '10:30:00', at: T0 + 60 * MIN, name: '示例己', type: 'rocket', value: 4.1 },
                  ])
                }
              >
                push
              </button>
              <MoveFeed items={items} display={{ merge: true }} />
            </div>
          )
        }
        await mount(<Live />, theme)
        const names = (id: string) =>
          document
            .querySelector<HTMLElement>(`[data-id="${id}"]`)!
            .getAnimations({ subtree: true })
            .map((a) => (a as CSSAnimation).animationName)
        expect(names('b')).toEqual([])
        ;(document.querySelector('[data-testid="push"]') as HTMLElement).click()
        await expect.poll(() => names('z')).toEqual(['k-move-fresh'])
        expect(names('b')).toEqual([])
      })

      test('合并行连着来两次：第二次也重新闪一次（Codex 4928383538）', async () => {
        let push = () => {}
        function Live() {
          const [items, setItems] = useState(FEED)
          push = () =>
            setItems((now) => [
              ...now,
              {
                id: `z${now.length}`,
                time: '10:30:00',
                at: T0 + 60 * MIN + now.length,
                name: '示例己',
                type: 'rocket',
                value: 4.1,
              },
            ])
          return (
            <div style={{ width: 640 }}>
              <MoveFeed items={items} display={{ merge: true }} />
            </div>
          )
        }
        await mount(<Live />, theme)
        // 那一行（合并键 rocket|示例己）里所有在跑的 k-move-fresh，不管挂在哪个元素上。
        const flashes = () => {
          const row = [...document.querySelectorAll('[data-slot="move-row"]')].find((li) =>
            li.textContent?.includes('示例己'),
          )
          return (row?.getAnimations({ subtree: true }) ?? []).filter(
            (a) => (a as CSSAnimation).animationName === 'k-move-fresh' && a.playState === 'running',
          )
        }
        flushSync(() => push())
        await expect.poll(() => flashes().length).toBe(1)
        const first = flashes()[0]!
        flushSync(() => push())
        await expect.poll(() => document.querySelector('[data-slot="move-row"]')?.getAttribute('data-count')).toBe('2')
        // 第二次来：有一个新跑起来的闪（不是第一次那个还没播完的）。
        await expect.poll(() => flashes().some((a) => a !== first)).toBe(true)
      })
    })
  })
}
