// SPDX-License-Identifier: MIT
// NewsFeed 胶囊带涨跌幅的最坏情况（#455，docs/agents/ui-motion.md「break-ui 的最坏情况做成文档页示例并配组件截图」）：
// 420px 窄容器、chips + change、60 条（超过虚拟化阈值 50，行高由 news-feed-rows.ts 预先算），A 股约定 data-updown="cn"（涨红跌绿）。
// 涨跌幅轮流取正、负、零、四舍五入成零、缺值（null 写「—」）、不给、主板 ±10% 与创业板 ±20% 涨跌停；名字带超长中文简称与 *ST。
// 窄到一排放不下两枚胶囊时胶囊折行、标题列被挤窄，行高照算（browser/news-feed-rows.browser.test.tsx 量几何，组件截图 news-feed 守样子）。
// 数据是虚构的，时间固定在 now。
import { NewsFeed, type NewsFeedLabels, type NewsItem } from '../../src/blocks/index.ts'

const MIN = 60_000
const CHANGES: readonly (number | null | undefined)[] = [
  3.47,
  -0.59,
  0,
  -0.004,
  null,
  10.01,
  -10,
  20,
  -19.98,
  undefined,
]
const NAMES = ['*ST示例乙', '示例丙超长中文简称科技股份有限公司', '星河锂业', '北辰半导体', '海岚电子', '云岭能源']
const TOPICS = ['披露年报', '涨停封板', '跌停打开', '停牌核查', '回购方案', '供货协议', '业绩预告']

/** 60 条：标题从短到长，两枚胶囊（沪市主板一枚、创业板一枚），涨跌幅错开轮换。 */
export function newsChipsWorstItems(now: number): NewsItem[] {
  return Array.from({ length: 60 }, (_, i) => {
    const name = NAMES[i % NAMES.length]!
    const topic = TOPICS[i % TOPICS.length]!
    return {
      id: `worst-${i}`,
      time: now - (i + 1) * MIN,
      channel: i % 2 ? 'top' : 'flash',
      source: ['wire', 'desk', 'exch'][i % 3]!,
      title: `${name}${topic}${'，后续进展待公告'.repeat(i % 4)}`,
      symbols: [
        { code: `60${String(1000 + i).slice(-4)}`, name, change: CHANGES[i % CHANGES.length] },
        {
          code: `30${String(2000 + i).slice(-4)}`,
          name: NAMES[(i + 1) % NAMES.length],
          change: CHANGES[(i + 3) % CHANGES.length],
        },
      ],
    }
  })
}

export function NewsFeedChipsWorstCase({ labels, now }: { labels: NewsFeedLabels; now: number }) {
  return (
    <div data-updown="cn" data-testid="news-symbol-change-worst" style={{ width: 420, height: 360 }}>
      <NewsFeed
        items={newsChipsWorstItems(now)}
        channels={[
          { value: 'flash', label: '快讯' },
          { value: 'top', label: '要闻' },
        ]}
        sources={[
          { value: 'wire', label: '演示通讯社' },
          { value: 'desk', label: '演示研究台' },
          { value: 'exch', label: '演示交易所公告' },
        ]}
        now={now}
        labels={labels}
        symbolStyle="chips"
        chrome="bare"
      />
    </div>
  )
}
