// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { cnLabelsZh } from './labels.ts'
import { ThemeCard, ThemeCards, amountBarPercent, themeCardFigures, type ThemeCardData } from './theme-card.tsx'

// #110 第 1 批第 2 项：题材卡。
const PCB: ThemeCardData = {
  key: 'pcb',
  name: '示例题材',
  catalyst: { text: '示例催化：某行业协会发布供应链警报', source: '示例来源' },
  members: [
    { code: '000001', name: '示例甲', time: '09:36:12', streak: 2 },
    { code: '000002', name: '示例乙', time: '09:36', streak: 1 },
    { code: '000003', name: '示例丙', time: null, streak: null },
  ],
}

describe('ThemeCard', () => {
  it('memberMark：成员名前画图；给 null 的那只不画', () => {
    const html = renderToStaticMarkup(
      <ThemeCard
        theme={PCB}
        memberMark={(member) => (member.code === '000001' ? <img src="/a.svg" alt="" /> : null)}
      />,
    )
    expect(html.match(/<img/g)).toHaveLength(1)
    expect(html).toContain('<img src="/a.svg" alt=""/>示例甲')
  })

  it('卡头：序号 01、题材名、「3涨停」「2板」两枚胶囊（涨停数不给就数成员，最高板取成员里的）', () => {
    const html = renderToStaticMarkup(<ThemeCard theme={PCB} index={1} />)
    expect(html).toContain('<span class="k-theme-index">01</span>')
    expect(html).toContain('<h3 class="k-theme-name">示例题材</h3>')
    expect(html).toContain('data-slot="theme-count">3涨停<')
    expect(html).toContain('data-slot="theme-board">2板<')
    expect(themeCardFigures({ ...PCB, members: [] })).toEqual({ count: 0, highest: null })
    expect(themeCardFigures({ ...PCB, limitUpCount: null, highestBoard: 5 })).toEqual({ count: null, highest: 5 })
  })

  it('催化一行带来源：全文与来源放悬停；没有写「—」与原因', () => {
    const html = renderToStaticMarkup(<ThemeCard theme={PCB} />)
    // #434：悬停是 HoverCard（不再是原生 title）；读屏在原位读到全文与来源。
    expect(html).toContain('示例催化：某行业协会发布供应链警报<span class="sr-only"> 来源：示例来源</span>')
    expect(html).not.toContain('title="示例催化')
    const none = renderToStaticMarkup(
      <ThemeCard theme={{ ...PCB, catalyst: null, catalystReason: '示例：今日无催化' }} />,
    )
    expect(none).toContain('data-unavailable="true"')
    expect(none).toContain('title="示例：今日无催化"')
    expect(none).toContain('>—</p>')
  })

  it('来源给了链接：来源名在催化行旁就是链接（键盘与触屏点得到），不只在悬停卡里；没给链接仍是读屏文字', () => {
    const linked = renderToStaticMarkup(
      <ThemeCard theme={{ ...PCB, catalyst: { ...PCB.catalyst!, href: 'https://example.com/n/1' } }} />,
    )
    expect(linked).toMatch(
      /<\/p><a class="k-theme-catalyst-link k-press-flat" data-slot="theme-catalyst-link" href="https:\/\/example.com\/n\/1" target="_blank" rel="noreferrer noopener">来源：示例来源<\/a>/,
    )
    expect(linked).not.toContain('sr-only')
    const plain = renderToStaticMarkup(<ThemeCard theme={PCB} />)
    expect(plain).not.toContain('theme-catalyst-link')
  })

  it('成员表：时间（秒去掉，没有写 —）、名称、连板徽标；卡脚「查看 3 只涨停」；给了回调才是按钮', () => {
    const html = renderToStaticMarkup(<ThemeCard theme={PCB} />)
    expect(html).toContain('<span class="k-theme-time">09:36</span><span class="k-theme-member-name">示例甲</span>')
    expect(html).toContain('<span class="k-theme-time">—</span>')
    expect(html.match(/data-slot="theme-member"/g)).toHaveLength(3)
    expect(html).toContain('data-slot="streak-badge" data-level="2"')
    expect(html).toContain('>查看 3 只涨停<')
    expect(html).not.toContain('<button')
    const withHandlers = renderToStaticMarkup(<ThemeCard theme={PCB} onOpen={() => {}} onSelectMember={() => {}} />)
    expect(withHandlers.match(/<button/g)).toHaveLength(4)
  })

  it('文字走 labels，可整份换', () => {
    const html = renderToStaticMarkup(
      <ThemeCard
        theme={PCB}
        labels={{ ...cnLabelsZh.themeCard, limitUpCount: (n) => `${n} limit-up`, viewAll: (n) => `View ${n}` }}
      />,
    )
    expect(html).toContain('3 limit-up')
    expect(html).toContain('View 3')
  })
})

describe('ThemeCard 选中、成交额、分时（#277）', () => {
  it('给了 onSelect 卡头是按钮，aria-pressed 跟 selected；选中的卡带 data-selected；不给跟以前一样', () => {
    const plain = renderToStaticMarkup(<ThemeCard theme={PCB} index={1} />)
    expect(plain).not.toContain('data-slot="theme-pick"')
    expect(plain).not.toContain('data-selected')
    const off = renderToStaticMarkup(<ThemeCard theme={PCB} index={1} onSelect={() => {}} />)
    expect(off).toContain('data-slot="theme-pick" aria-pressed="false" title="只看 示例题材"')
    expect(off).not.toContain('data-selected')
    const on = renderToStaticMarkup(<ThemeCard theme={PCB} index={1} selected onSelect={() => {}} />)
    expect(on).toContain('data-selected=""')
    expect(on).toContain('aria-pressed="true"')
    // 序号与题材名都在按钮里，胶囊在外面。
    expect(on).toMatch(/<button[^>]*theme-pick[^>]*>.*k-theme-index.*k-theme-name.*<\/button><span class="k-cn-chip"/)
  })

  it('成交额：给了画一行字加条，条长按占比；null 写「—」条是空的；不给不画', () => {
    expect(renderToStaticMarkup(<ThemeCard theme={PCB} />)).not.toContain('data-slot="theme-amount"')
    const half = renderToStaticMarkup(<ThemeCard theme={{ ...PCB, amount: 1_408_330_000 }} amountShare={0.5} />)
    expect(half).toContain('>成交 14.08亿<')
    expect(half).toContain('style="inline-size:50%"')
    const none = renderToStaticMarkup(<ThemeCard theme={{ ...PCB, amount: null }} amountShare={0.5} />)
    expect(none).toContain('>成交 —<')
    expect(none).toContain('style="inline-size:0%"')
    expect([amountBarPercent(10, undefined), amountBarPercent(10, 2), amountBarPercent(10, -1)]).toEqual([100, 100, 0])
    expect([amountBarPercent(0, 1), amountBarPercent(Number.NaN, 1), amountBarPercent(10, 0.3333)]).toEqual([
      0, 0, 33.3,
    ])
  })

  it('成员分时：这张卡里有成员给了 spark 才多一列；没给或不到两个点的那一格写「—」', () => {
    expect(renderToStaticMarkup(<ThemeCard theme={PCB} />)).not.toContain('data-spark')
    const members = [{ ...PCB.members[0]!, spark: [0, 2, 5, 10] }, { ...PCB.members[1]!, spark: [1] }, PCB.members[2]!]
    const html = renderToStaticMarkup(<ThemeCard theme={{ ...PCB, members }} />)
    expect(html).toContain('class="k-theme-members" data-spark=""')
    expect(html).toContain('aria-label="示例甲 分时"')
    expect(html.match(/k-spark-empty k-theme-spark/g)).toHaveLength(2)
  })

  it('ThemeCards：selectedKey 对上的那张选中；成交额条按这一排里最大的定满格', () => {
    const big = { ...PCB, key: 'a', amount: 200 }
    const small = { ...PCB, key: 'b', amount: 50 }
    const none = { ...PCB, key: 'c', amount: null }
    const html = renderToStaticMarkup(<ThemeCards themes={[big, small, none]} selectedKey="b" onSelect={() => {}} />)
    expect(html.match(/data-selected=""/g)).toHaveLength(1)
    expect(html).toMatch(/data-key="b" data-selected=""/)
    expect(html.match(/inline-size:(\d+(?:\.\d+)?)%/g)).toEqual([
      'inline-size:100%',
      'inline-size:25%',
      'inline-size:0%',
    ])
  })
})

describe('ThemeCards', () => {
  it('多张卡横排，序号按显示次序，排序由调用方', () => {
    const second = { ...PCB, key: 'b', name: '示例题材乙' }
    const html = renderToStaticMarkup(<ThemeCards themes={[PCB, second]} />)
    expect(html.match(/data-slot="theme-card"/g)).toHaveLength(2)
    expect(html.indexOf('01')).toBeLessThan(html.indexOf('02'))
    expect(html).toContain('role="list"')
  })
})
