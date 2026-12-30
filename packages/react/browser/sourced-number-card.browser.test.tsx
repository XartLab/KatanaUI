// SPDX-License-Identifier: MIT
// #469 带出处的数字卡在真实浏览器里的样子与行为。断言计算后的结果（AGENTS.md「探用户真看到的」）：
// 读屏按 dt / dd 成对、长口径在卡内折行不漏、值不截断、语气跟 data-updown 换色、实色材质在 Graphite 下真的不透、入场时长是 --dur-hover、两主题下字的对比度 ≥ 4.5。
// 组件截图一张，测试名 = 文件名（sourced-number-card）；示例数据，不是财报。
import { describe, expect, onTestFinished, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import {
  SourcedNumberCardKinds,
  SourcedNumberCardTones,
  SourcedNumberCardWorst,
} from '../gallery/pages/sourced-number-card.tsx'
import { SourcedNumberCard } from '../src/katana/sourced-number-card.tsx'
import { Popover, PopoverAnchor, PopoverContent } from '../src/primitives/popover.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const css = (el: Element) => getComputedStyle(el)
const box = (el: Element) => el.getBoundingClientRect()
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
/** 在 host 里放一个探针，读某个 CSS 值在那里解析出的颜色。 */
function resolved(host: Element, value: string): string {
  const probe = document.createElement('i')
  probe.style.color = value
  host.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}
const alpha = (color: string) => Number(color.match(/[\d.]+/g)![3] ?? 1)

describe('SourcedNumberCard', () => {
  test('名与值都是 dt / dd 成对：头一行一对、每行一对；没有行就没有空的 dl', async () => {
    await mount(
      <>
        <SourcedNumberCard
          name="P/E (TTM)"
          value="23.41"
          details={{
            rows: [
              ['Period', '2026 Q3'],
              ['Basis', 'a\nb'],
            ],
          }}
        />
        <SourcedNumberCard name="Bare" value="—" />
      </>,
    )
    const [full, bare] = all('[data-slot="sourced-number-card"]')
    const pairs = [...full!.querySelectorAll('dl')].flatMap((dl) =>
      [...dl.querySelectorAll('dt')].map((dt) => [
        dt.textContent,
        dt.nextElementSibling?.tagName,
        dt.nextElementSibling?.textContent,
      ]),
    )
    expect(pairs).toEqual([
      ['P/E (TTM)', 'DD', '23.41'],
      ['Period', 'DD', '2026 Q3'],
      ['Basis', 'DD', 'a\nb'],
    ])
    expect(bare!.querySelectorAll('dl')).toHaveLength(1)
    expect(bare!.querySelector('ul')).toBeNull()
  })

  test('值一格里的 \\n 换成多行；值等宽数字', async () => {
    await mount(<SourcedNumberCard name="Basis" value="1" details={{ rows: [['Basis', 'one\ntwo\nthree']] }} />)
    const dd = document.querySelector<HTMLElement>('.k-numcard-row dd')!
    const line = parseFloat(css(dd).lineHeight)
    expect(box(dd).height).toBeCloseTo(line * 3, 0)
    expect(css(document.querySelector('.k-numcard-value')!).fontVariantNumeric).toContain('tabular-nums')
    expect(css(dd).fontVariantNumeric).toContain('tabular-nums')
  })

  test('最坏情况：卡宽 360，任何字都不漏出卡；长值不截断、靠右且不压名字；行名一栏不超过 10em', async () => {
    await mount(
      <>
        <SourcedNumberCardWorst />
        <SourcedNumberCardKinds />
      </>,
    )
    const cards = all('[data-slot="sourced-number-card"]')
    for (const card of cards) {
      expect(box(card).width).toBe(360)
      expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
      const right = box(card).right
      for (const el of card.querySelectorAll('dt, dd, li, .k-numcard-foot')) {
        expect(box(el).right, el.textContent!).toBeLessThanOrEqual(right + 0.5)
      }
    }
    const worst = cards[0]!
    const name = worst.querySelector('.k-numcard-name')!
    const value = worst.querySelector<HTMLElement>('.k-numcard-value')!
    expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth)
    // 值贴右边（内边 12），跟名字不叠：要么在名字右边，要么整块换到名字下面
    expect(box(value).right).toBeCloseTo(box(worst).right - 12, 0)
    expect(box(value).left >= box(name).right - 0.5 || box(value).top >= box(name).bottom - 0.5).toBe(true)
    // 行名一栏最宽 10em（caption 11px → 110px），长口径卡里那条超长行名在栏里折行
    for (const card of cards) {
      for (const dt of card.querySelectorAll('.k-numcard-row dt')) {
        expect(box(dt).width, dt.textContent!).toBeLessThanOrEqual(110.5)
      }
    }
  })

  test('窄卡（容器 300）：卡跟着缩；长值整块换到名字下面，仍贴右边', async () => {
    await mount(
      <div style={{ width: 300 }}>
        <SourcedNumberCard name="*ST 华夏幸福基业控股（退市整理期）" value="−1,234,567,890.12345678 元" />
      </div>,
    )
    const card = document.querySelector('[data-slot="sourced-number-card"]')!
    const name = card.querySelector('.k-numcard-name')!
    const value = card.querySelector('.k-numcard-value')!
    expect(box(card).width).toBe(300)
    expect(box(value).top).toBeGreaterThanOrEqual(box(name).bottom - 0.5)
    expect(box(value).right).toBeCloseTo(box(card).right - 12, 0)
  })

  test('语气：不给 tone 是主文字色；up / down 跟 data-updown 走，cn 与 intl 下互换', async () => {
    await mount(
      <>
        <SourcedNumberCard name="n" value="1" />
        <SourcedNumberCardTones updown="cn" />
        <SourcedNumberCardTones updown="intl" />
      </>,
    )
    const plain = document.querySelector('.k-numcard-value')!
    expect(css(plain).color).toBe(resolved(plain, 'var(--k-content-primary-foreground)'))
    const up = all('.k-numcard-value[data-tone="up"]')
    const down = all('.k-numcard-value[data-tone="down"]')
    const red = resolved(document.body, 'var(--status-danger)')
    const green = resolved(document.body, 'var(--status-ok)')
    expect(up.map((el) => css(el).color)).toEqual([red, green])
    expect(down.map((el) => css(el).color)).toEqual([green, red])
  })
})

/** 一个开着的弹层：锚在一个数上，里面放卡。 */
function Open({ material }: { material?: 'glass' | 'solid' }) {
  return (
    <div style={{ padding: 40, height: 260 }}>
      <Popover open>
        <PopoverAnchor asChild>
          <span>12.34</span>
        </PopoverAnchor>
        <PopoverContent
          appearance={{ variant: 'bare', material: material }}
          className="k-mat-overlay"
          data-testid="pop"
        >
          <SourcedNumberCard name="P/E" value="12.34" details={{ rows: [['Period', '2026 Q3']] }} />
        </PopoverContent>
      </Popover>
    </div>
  )
}

describe('材质与入场', () => {
  test('Graphite 下 material 为 solid 时底不透、没有模糊；默认（glass）是半透明加模糊', async () => {
    await mount(<Open material="solid" />)
    const solid = page.getByTestId('pop').element() as HTMLElement
    expect(solid.dataset.material).toBe('solid')
    expect(alpha(css(solid).backgroundColor)).toBe(1)
    expect(css(solid).backgroundColor).toBe(resolved(document.body, 'var(--k-surface-overlay-background)'))
    expect(css(solid).backdropFilter).toBe('none')
    // 边与阴影仍是玻璃的（只换底与模糊）
    expect(css(solid).borderTopColor).toBe(resolved(document.body, 'var(--glass-edge)'))
    expect(css(solid).boxShadow).not.toBe('none')

    await mount(<Open />)
    const glass = page.getByTestId('pop').element() as HTMLElement
    expect(glass.hasAttribute('data-material')).toBe(false)
    expect(alpha(css(glass).backgroundColor)).toBeLessThan(1)
    expect(css(glass).backdropFilter).not.toBe('none')
  })

  test('装着卡的弹层入场时长是 --dur-hover（120ms），panel 皮也是；不装卡的 bare 弹层仍是 gentle', async () => {
    // render.tsx 默认 data-motion="system"：CI 的浏览器报 prefers-reduced-motion: reduce，所有时长退成 120ms，
    // 跟悬停档分不开（CI 上 bare 量出 0.12s）。这条量的是 full 下的时长，先切到 full，测完还原。
    document.documentElement.dataset.motion = 'full'
    onTestFinished(() => {
      document.documentElement.dataset.motion = 'system'
    })
    await mount(<Open material="solid" />)
    const pop = page.getByTestId('pop').element() as HTMLElement
    expect(css(pop).animationDuration).toBe('0.12s')
    await mount(
      <div style={{ padding: 40 }}>
        <Popover open>
          <PopoverAnchor asChild>
            <span>x</span>
          </PopoverAnchor>
          <PopoverContent appearance={{ variant: 'bare' }} data-testid="plain">
            <span>plain</span>
          </PopoverContent>
        </Popover>
      </div>,
    )
    const plain = page.getByTestId('plain').element() as HTMLElement
    expect(css(plain).animationDuration).toBe('0.497s')
    // panel 皮（默认 snappy 333ms）装了卡也换成 120ms
    await mount(
      <div style={{ padding: 40 }}>
        <Popover open>
          <PopoverAnchor asChild>
            <span>x</span>
          </PopoverAnchor>
          <PopoverContent data-testid="panel">
            <SourcedNumberCard name="n" value="1" />
          </PopoverContent>
        </Popover>
      </div>,
    )
    expect(css(page.getByTestId('panel').element() as HTMLElement).animationDuration).toBe('0.12s')
  })
})

/** 计算色 rgb(a) 的相对亮度（WCAG）。 */
function luminance(color: string): number {
  const [r, g, b] = color.match(/[\d.]+/g)!.map(Number)
  const lin = [r!, g!, b!].map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!
}

/** 卡里每段字（含带语气的值，cn 与 intl 两种）对卡底（k-mat-overlay 的实色）的 WCAG 对比度，低于 4.5 的列出来。 */
async function lowContrast(theme: 'graphite' | 'console'): Promise<string[]> {
  await mount(
    <>
      <SourcedNumberCardKinds />
      <SourcedNumberCardTones updown="cn" />
      <SourcedNumberCardTones updown="intl" />
      <SourcedNumberCardWorst />
    </>,
    theme,
  )
  const low: string[] = []
  for (const card of all('[data-slot="sourced-number-card"]')) {
    const under = css(card.parentElement!).backgroundColor
    expect(alpha(under)).toBe(1)
    const back = luminance(under)
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue
      const color = css(node.parentElement!).color
      expect(alpha(color)).toBe(1)
      const fg = luminance(color)
      const ratio = (Math.max(fg, back) + 0.05) / (Math.min(fg, back) + 0.05)
      if (ratio < 4.5) low.push(`${node.textContent.trim().slice(0, 12)} ${ratio.toFixed(2)}`)
    }
  }
  return low
}
test('SourcedNumberCard 里每段字对卡底的对比度 ≥ 4.5（graphite）', async () => {
  expect(await lowContrast('graphite')).toEqual([])
})
test('SourcedNumberCard 里每段字对卡底的对比度 ≥ 4.5（console）', async () => {
  expect(await lowContrast('console')).toEqual([])
})

describe('组件截图', () => {
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      test('sourced-number-card', async () => {
        await page.viewport(1240, 1400)
        await mount(
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 1140 }}>
            <SourcedNumberCardKinds />
            <SourcedNumberCardTones updown="cn" />
            <SourcedNumberCardTones updown="intl" />
            <SourcedNumberCardWorst />
          </div>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-sourced-number-card`)
      })
    })
  }
})
