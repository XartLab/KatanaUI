// SPDX-License-Identifier: MIT
// MoveFeed 的最坏情况（break-ui，#468）：文档页「最坏情况」一节与组件截图（browser/cn-pack 的 move-feed）用同一份。
// 数据都是编的（名称带「示例」），形状照真实行情：*ST / N / C 前缀与 -U 后缀、超长简称、同一只票同一类 999 次、
// 零与缺值、±10% / ±20% / ±30% 涨跌停、8 位小数的币价、英文长类型名（Price alert、Resealed）、空列表、一万条。
// 「现在」写死（WORST_NOW），相对时间不随跑的时刻变，截图稳定。
import { MoveFeed, cnLabelsZh, type MoveFeedLabels, type MoveItem } from '../../src/cn/index.ts'

const MIN = 60_000
/** 2026-12-15 10:30（北京时间）。 */
export const WORST_NOW = Date.UTC(2026, 11, 15, 2, 30)
const at = (minutesAgo: number) => WORST_NOW - minutesAgo * MIN
const clock = (ms: number) => {
  const d = new Date(ms + 8 * 60 * MIN)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
}
const move = (id: string, minutesAgo: number, rest: Omit<MoveItem, 'id' | 'time' | 'at'>): MoveItem => ({
  id,
  time: clock(at(minutesAgo)),
  at: at(minutesAgo),
  ...rest,
})

// 同一只票同一类 999 次（每 7 秒一次，最早约 2 小时前）：合并后一行写 ×999。
const REPEATS: MoveItem[] = Array.from({ length: 999 }, (_, i) =>
  move(`r${i}`, 0.25 + i * (7 / 60), {
    name: 'N 示例飞测-U',
    code: '688361',
    type: 'openUp',
    value: 18.6 - (i % 7) * 0.13,
    price: 61.48,
    unread: i < 3,
  }),
)

export const WORST_MOVES: readonly MoveItem[] = [
  ...REPEATS,
  move('w1', 0, {
    name: '示例船舶重工集团动力股份有限公司',
    code: '600482',
    type: 'sealUp',
    value: 10.01,
    price: 1288.88,
    unread: true,
  }),
  move('w2', 2, { name: '*ST 示例控股', code: '600145', type: 'sealDown', value: -5.0, price: 1.33 }),
  move('w3', 3, {
    name: '示例甲',
    type: 'priceAlert',
    detail: '上穿 12.30（5 分钟内连续 3 次）',
    direction: 'up',
    price: 12.31,
    unread: true,
  }),
  move('w4', 4, { name: 'C 示例新能-UW', code: '301999', type: 'rocket', value: 20.0, price: 0.01 }),
  move('w5', 6, { name: 'PEPE-USDT', symbol: 'PEPE-USDT-SWAP', type: 'rise5m', value: 3.27, price: 0.00001234 }),
  move('w6', 9, { name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'fall5m', value: -0.004, price: 97000.12345678 }),
  move('w7', 14, { name: '示例乙', code: '000102', type: 'dive', value: -20.01, price: null }),
  move('w8', 25, { name: '示例丙', code: '830799', type: 'resealed', value: 29.98 }),
  move('w9', 47, { name: '示例丁', code: '000104', type: 'bigSell', value: null, unit: 'amount' }),
  move('w10', 61, { name: '示例板块（半导体及元件）', code: 'BK0475', type: 'sectorSurge', value: 0 }),
  move('w11', 185, { name: '示例戊', type: 'priceAlert', detail: '穿越 8.88', price: Number.NaN }),
]

/** 一万条：一百只票、四种类型轮流，合并后最多 400 行，列表只画 limit（默认 200）行。 */
export const TEN_THOUSAND: readonly MoveItem[] = Array.from({ length: 10_000 }, (_, i) =>
  move(`t${i}`, i * 0.01, {
    name: `示例${String(i % 100).padStart(2, '0')}`,
    code: String(600000 + (i % 100)),
    type: ['rocket', 'dive', 'bigBuy', 'sealUp'][i % 4]!,
    value: ((i % 41) - 20) / 2,
    price: 10 + (i % 100) / 7,
  }),
)

/** 英文文案：类型名比中文长（Price alert、Resealed、Limit-up broken），看徽记截断与窄格折行。 */
export const MOVE_LABELS_EN: MoveFeedLabels = {
  region: 'Intraday moves',
  filter: 'Filter by move type',
  all: 'All',
  types: {
    rocket: 'Rocket',
    rebound: 'Rebound',
    dive: 'Dive',
    plunge: 'Plunge',
    bigBuy: 'Big buy',
    bigSell: 'Big sell',
    volumeSurge: 'Volume surge',
    sealUp: 'Limit-up sealed',
    sealDown: 'Limit-down sealed',
    openUp: 'Limit-up broken',
    openDown: 'Limit-down broken',
    rise5m: '5m rise',
    fall5m: '5m fall',
    resealed: 'Resealed',
    sectorSurge: 'Sector surge',
    priceAlert: 'Price alert',
  },
  typeChip: (name, count) => `${name} ${count}`,
  summary: (count) => `${count} moves`,
  empty: 'No moves yet',
  row: (time, name, type, value) => `${time} ${name} ${type} ${value}`,
  unavailable: 'Not available',
  ago: { now: 'just now', minutes: (n) => `${n} min ago`, hours: (n) => `${n} h ago` },
  merged: (first, last, count) => `${count} times, from ${first}, last at ${last}`,
  times: (count) => `${count} times`,
  unread: 'Unread',
  extra: (price, item) => (item.type === 'priceAlert' ? `filled ${price}` : price),
}

const ZH: MoveFeedLabels = {
  ...cnLabelsZh.moveFeed,
  extra: (price, item) => (item.type === 'priceAlert' ? `成交 ${price}` : price),
}

/** 文档页与组件截图共用的最坏情况：640 与 280 两种宽度、中英两份文案、空列表、一万条。 */
export function MoveFeedWorstCase() {
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }} data-testid="move-feed-worst">
      <div style={{ width: 640, height: 300 }} data-testid="move-feed-worst-640">
        <MoveFeed
          items={WORST_MOVES}
          merge
          timeFormat="relative"
          now={WORST_NOW}
          height="fill"
          labels={ZH}
          onSelect={() => {}}
        />
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ width: 280, height: 360 }} data-testid="move-feed-worst-280">
          <MoveFeed
            items={WORST_MOVES}
            merge
            timeFormat="relative"
            now={WORST_NOW}
            height="fill"
            labels={MOVE_LABELS_EN}
            onSelect={() => {}}
          />
        </div>
        <div style={{ width: 280 }} data-testid="move-feed-worst-empty">
          <MoveFeed items={[]} labels={MOVE_LABELS_EN} />
        </div>
      </div>
      <div style={{ width: 640 }} data-testid="move-feed-worst-10k">
        <MoveFeed items={TEN_THOUSAND} merge height={120} labels={ZH} />
      </div>
    </div>
  )
}
