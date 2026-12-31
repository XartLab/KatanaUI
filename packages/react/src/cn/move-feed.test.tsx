// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { cnLabelsZh } from './labels.ts'
import { MoveFeed } from './move-feed.tsx'
import {
  ageOf,
  clockText,
  filterBySymbol,
  filterMoves,
  freshIds,
  mergeMoves,
  moveMain,
  moveMoment,
  movePrice,
  moveTone,
  moveValue,
  sortFeed,
  toggleType,
  typeCounts,
  type MoveItem,
} from './move-feed-model.ts'

// #110 第 2 批第 6 项：异动时间流。示例数据，股票与数值都是虚构的。
const ITEMS: MoveItem[] = [
  { id: '1', time: '09:31:05', name: '示例甲', code: '000001', type: 'rocket', value: 3.2 },
  { id: '2', time: '09:45', name: '示例乙', type: 'sealUp', value: 10 },
  { id: '3', time: '09:45', name: '示例丙', type: 'bigSell', value: 1.2e7, unit: 'amount' },
  { id: '4', time: '10:02:30', name: '示例丁', type: 'dive', value: -4.5 },
  { id: '5', time: '乱写', name: '示例戊', type: 'rocket', value: null },
]

describe('异动流的纯函数', () => {
  it('moveTone：涨 / 跌 / 量 / 板，不认识的按量（中性）', () => {
    expect(moveTone('rocket')).toBe('up')
    expect(moveTone('dive')).toBe('down')
    expect(moveTone('bigSell')).toBe('volume')
    expect(moveTone('sealUp')).toBe('board')
    expect(moveTone('自定义')).toBe('volume')
    expect(moveTone('自定义', [{ key: '自定义', label: 'x', tone: 'down' }])).toBe('down')
  })

  it('sortFeed：从新到旧；同一时刻后传入的在上；写不对的时刻沉底；不改原数组', () => {
    const copy = [...ITEMS]
    expect(sortFeed(ITEMS).map((item) => item.id)).toEqual(['4', '3', '2', '1', '5'])
    expect(ITEMS).toEqual(copy)
  })

  it('filterMoves：一个都没选是全部，多选取并集', () => {
    expect(filterMoves(ITEMS, [])).toHaveLength(5)
    expect(filterMoves(ITEMS, ['rocket']).map((item) => item.id)).toEqual(['1', '5'])
    expect(filterMoves(ITEMS, ['rocket', 'dive']).map((item) => item.id)).toEqual(['1', '4', '5'])
    expect(toggleType(['a'], 'b')).toEqual(['a', 'b'])
    expect(toggleType(['a', 'b'], 'a')).toEqual(['b'])
  })

  it('typeCounts 按随包次序给条数；没出现的类型不列', () => {
    expect(typeCounts(ITEMS)).toEqual([
      { type: 'rocket', count: 2 },
      { type: 'dive', count: 1 },
      { type: 'bigSell', count: 1 },
      { type: 'sealUp', count: 1 },
    ])
  })

  it('moveValue：百分数带正负号与方向，金额写万 / 亿，取不到写「—」', () => {
    expect(moveValue({ value: 3.2 })).toEqual({ text: '+3.20%', direction: 'up' })
    expect(moveValue({ value: -4.5 })).toEqual({ text: '-4.50%', direction: 'down' })
    expect(moveValue({ value: 0.001 })).toEqual({ text: '0.00%', direction: 'flat' })
    expect(moveValue({ value: 1.2e7, unit: 'amount' }).text).toBe('1,200万')
    expect(moveValue({ value: null })).toEqual({ text: '—', direction: 'flat' })
  })

  it('clockText 补秒；freshIds 首次渲染没有新的，之后只列没见过的', () => {
    expect(clockText('09:45')).toBe('09:45:00')
    expect(clockText('09:31:05')).toBe('09:31:05')
    expect(clockText('乱写')).toBe('乱写')
    expect(freshIds(null, ITEMS).size).toBe(0)
    expect([...freshIds(new Set(['1', '2']), ITEMS)]).toEqual(['3', '4', '5'])
  })
})

// #468：合并计次、相对时间、主值与附值（口径搬自 KATANAview #2849 的 monitor-feed.test.ts）。示例数据，都是编的。
const MIN = 60_000
const T0 = Date.UTC(2026, 11, 15, 1, 30) // 09:30 北京时间
const SEAL: MoveItem[] = [
  {
    id: 's1',
    time: '09:40:00',
    at: T0 + 10 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'sealUp',
    value: 10,
    price: 11,
  },
  {
    id: 's2',
    time: '10:10:00',
    at: T0 + 40 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'sealUp',
    value: 9.98,
    price: 10.99,
  },
  {
    id: 's3',
    time: '09:55:00',
    at: T0 + 25 * MIN,
    name: '示例甲',
    code: '605990',
    type: 'sealUp',
    value: 9.5,
    unread: true,
  },
  { id: 's4', time: '10:00:00', at: T0 + 30 * MIN, name: '示例甲', code: '605990', type: 'openUp', value: 8.7 },
  { id: 's5', time: '09:35:00', at: T0 + 5 * MIN, name: '示例乙', code: '309790', type: 'rocket', value: 6.5 },
]

describe('#468 合并、相对时间、主值与附值', () => {
  it('mergeMoves：同品种同类型合成一行，行上是最近一次；记最早一次、次数、全部 id（新的在前）与未读；按最近一次排', () => {
    const rows = mergeMoves(SEAL)
    expect(rows.map((row) => [row.key, row.count])).toEqual([
      ['sealUp|605990', 3],
      ['openUp|605990', 1],
      ['rocket|309790', 1],
    ])
    const [top] = rows
    expect(top!.item.id).toBe('s2')
    expect(top!.item.value).toBe(9.98)
    expect(top!.first.id).toBe('s1')
    expect(top!.ids).toEqual(['s2', 's3', 's1'])
    expect(top!.unread).toBe(true)
    expect(rows[1]!.unread).toBe(false)
  })

  it('mergeMoves：品种不分大小写，先认 symbol 再 code 再 name；不同类型不合；关掉合并一条一行', () => {
    const coins: MoveItem[] = [
      { id: 'a', time: '10:00', name: 'BTC', symbol: 'btc-usdt-swap', type: 'rise5m', value: 1 },
      { id: 'b', time: '10:05', name: 'BTC', symbol: 'BTC-USDT-SWAP', type: 'rise5m', value: 2 },
      { id: 'c', time: '10:06', name: 'BTC', symbol: 'BTC-USDT-SWAP', type: 'fall5m', value: -1 },
    ]
    expect(mergeMoves(coins).map((row) => [row.item.id, row.count])).toEqual([
      ['c', 1],
      ['b', 2],
    ])
    expect(mergeMoves(coins, false).map((row) => [row.key, row.count])).toEqual([
      ['c', 1],
      ['b', 1],
      ['a', 1],
    ])
    expect(mergeMoves([])).toEqual([])
  })

  it('moveMoment：给了 at 用 at，否则钟点折成毫秒，读不出是 -1；sortFeed 跟着它排', () => {
    expect(moveMoment({ time: 'x', at: 5 })).toBe(5)
    expect(moveMoment({ time: '00:01' })).toBe(MIN)
    expect(moveMoment({ time: '乱写' })).toBe(-1)
    expect(sortFeed(SEAL).map((item) => item.id)).toEqual(['s2', 's4', 's3', 's1', 's5'])
  })

  it('ageOf：不到一分钟（含钟差导致的负数与读不出的）是刚刚，一小时内按分钟，再往上按小时', () => {
    expect(ageOf(T0, T0 + 59_999)).toEqual({ unit: 'now' })
    expect(ageOf(T0, T0 - 5_000)).toEqual({ unit: 'now' })
    expect(ageOf(Number.NaN, T0)).toEqual({ unit: 'now' })
    expect(ageOf(T0, T0 + MIN)).toEqual({ unit: 'm', value: 1 })
    expect(ageOf(T0, T0 + 59 * MIN)).toEqual({ unit: 'm', value: 59 })
    expect(ageOf(T0, T0 + 60 * MIN)).toEqual({ unit: 'h', value: 1 })
    expect(ageOf(T0, T0 + 25 * 60 * MIN)).toEqual({ unit: 'h', value: 25 })
  })

  it('moveMain：detail 写字、不带方向（不上涨跌色）；否则同 moveValue；movePrice 两到八位小数带千分位，取不到是 null', () => {
    expect(moveMain({ detail: '上穿 12.30', value: 3 })).toEqual({ text: '上穿 12.30', direction: 'flat' })
    expect(moveMain({ detail: '穿越 1' })).toEqual({ text: '穿越 1', direction: 'flat' })
    expect(moveMain({ detail: ' ', value: -2 })).toEqual({ text: '-2.00%', direction: 'down' })
    expect(movePrice(1688)).toBe('1,688.00')
    expect(movePrice(0.00001234)).toBe('0.00001234')
    expect(movePrice(97000.123456789)).toBe('97,000.12345679')
    expect(movePrice(null)).toBeNull()
    expect(movePrice(Number.NaN)).toBeNull()
  })

  it('新增的三种随包类型：回封、板块异动是涨色，价格告警是告警色（不染涨跌）', () => {
    expect(moveTone('resealed')).toBe('up')
    expect(moveTone('sectorSurge')).toBe('up')
    expect(moveTone('priceAlert')).toBe('alert')
  })
})

describe('MoveFeed', () => {
  it('一行一条：类型徽记（Tag）、名称、数值、时间；新的在顶上', () => {
    const html = renderToStaticMarkup(<MoveFeed items={ITEMS} />)
    const ids = [...html.matchAll(/data-slot="move-row" data-id="(\d)"/g)].map((m) => m[1])
    expect(ids).toEqual(['4', '3', '2', '1', '5'])
    expect(html).toContain('10:02:30')
    // 类型徽记是 Tag：涨跌类用涨跌语气，板是 warn，量是 neutral；最大宽度走 CSS 变量（宽档 10em、窄档 7em），全名进 title。
    expect(html).toMatch(/data-slot="move-type" data-tone="down"[^>]*title="高台跳水" data-move-tone="down">高台跳水</)
    expect(html).toMatch(/data-slot="move-type" data-tone="warn"[^>]*data-move-tone="board">封涨停板</)
    expect(html).toMatch(/data-slot="move-type" data-tone="neutral"[^>]*data-move-tone="volume">大笔卖出</)
    expect(html).toContain('style="max-width:var(--k-move-type-max)"')
    expect(html).toMatch(/data-slot="move-value" data-direction="up"><span[^>]*data-slot="move-main">\+3\.20%</)
    // 没给价格就没有附值，不写「—」占位。
    expect(html).not.toContain('move-extra')
  })

  it('默认选中某类型时只列那一类，筛选按钮带条数并标按下', () => {
    const html = renderToStaticMarkup(<MoveFeed items={ITEMS} defaultSelectedTypes={['rocket']} />)
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(2)
    expect(html).toContain('火箭发射 2')
    expect(html).toContain('共 2 条')
    expect(html).toMatch(/data-type="rocket"[^>]*aria-pressed="true"/)
    expect(html).toMatch(/data-type="dive"[^>]*aria-pressed="false"/)
  })

  it('给了 onSelect 行是按钮，selectedId 那一行带联动标记；没条目写空态', () => {
    const html = renderToStaticMarkup(<MoveFeed items={ITEMS} onSelect={() => {}} selectedId="2" />)
    expect(html.match(/class="k-move-row"/g)).toHaveLength(5)
    expect(html).toMatch(/data-id="2"[^>]*data-selected="true"/)
    expect(renderToStaticMarkup(<MoveFeed items={[]} />)).toContain('暂无异动')
  })

  // #245：加密异动（OKX 市场异动）。示例数据，币对与数值都是虚构的。
  const COINS: MoveItem[] = [
    { id: 'c1', time: '10:00:05', name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'rise5m', value: 1.2 },
    { id: 'c2', time: '10:01:10', name: 'ETH-USDT', symbol: 'ETH-USDT-SWAP', type: 'fall5m', value: -2.4 },
    { id: 'c3', time: '10:02:30', name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'fall5m', value: -1.1 },
  ]

  it('5 分钟涨幅 / 跌幅：随包的类型文字与涨跌色调', () => {
    const html = renderToStaticMarkup(<MoveFeed items={COINS} />)
    expect(html).toMatch(/data-slot="move-type" data-tone="up"[^>]*>5 分钟涨幅</)
    expect(html).toMatch(/data-slot="move-type" data-tone="down"[^>]*>5 分钟跌幅</)
    expect(moveTone('rise5m')).toBe('up')
  })

  it('没给 currentSymbol 没有开关；给了就有「当前品种」勾选，默认关、全部显示', () => {
    expect(renderToStaticMarkup(<MoveFeed items={COINS} />)).not.toContain('move-only-current')
    const html = renderToStaticMarkup(<MoveFeed items={COINS} currentSymbol="BTC-USDT-SWAP" />)
    expect(html).toContain('data-slot="move-only-current"')
    expect(html).toContain('当前品种')
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(3)
  })

  it('labels.onlyCurrent 缺省：不画开关也不筛，老调用方照旧能用', () => {
    const { onlyCurrent: _omit, ...labels } = cnLabelsZh.moveFeed
    const html = renderToStaticMarkup(
      <MoveFeed items={COINS} currentSymbol="BTC-USDT-SWAP" onlyCurrent labels={labels} />,
    )
    expect(html).not.toContain('move-only-current')
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(3)
    expect(html).toContain('共 3 条')
  })

  it('只看当前品种：只列这个品种的行，条数与类型计数按筛后的算；不分大小写', () => {
    const html = renderToStaticMarkup(<MoveFeed items={COINS} currentSymbol="btc-usdt-swap" onlyCurrent />)
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(2)
    expect(html).toContain('共 2 条')
    expect(html).toContain('5 分钟涨幅 1')
    expect(html).toContain('5 分钟跌幅 1')
    expect(html).not.toContain('ETH-USDT<')
  })

  it('开着开关却没有 currentSymbol：不筛', () => {
    const html = renderToStaticMarkup(<MoveFeed items={COINS} onlyCurrent />)
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(3)
  })

  it('filterBySymbol：按 symbol、再 code、再 name 比；空 symbol 不筛，不改原数组', () => {
    const copy = [...COINS]
    expect(filterBySymbol(COINS, 'ETH-USDT-SWAP').map((item) => item.id)).toEqual(['c2'])
    expect(filterBySymbol(COINS, ' ')).toHaveLength(3)
    expect(filterBySymbol(COINS, null)).toHaveLength(3)
    expect(filterBySymbol(ITEMS, '000001').map((item) => item.id)).toEqual(['1'])
    expect(filterBySymbol(ITEMS, '示例乙').map((item) => item.id)).toEqual(['2'])
    expect(COINS).toEqual(copy)
  })

  it('#468 merge：同品种同类型合成一行写 ×N，悬停写起止与次数，读屏读「共 N 次」；默认不合', () => {
    const plain = renderToStaticMarkup(<MoveFeed items={SEAL} />)
    expect(plain.match(/data-slot="move-row"/g)).toHaveLength(5)
    expect(plain).not.toContain('move-count')
    const html = renderToStaticMarkup(<MoveFeed items={SEAL} display={{ merge: true }} onSelect={() => {}} />)
    expect(html.match(/data-slot="move-row"/g)).toHaveLength(3)
    expect(html).toMatch(/data-id="s2"[^>]*data-count="3"/)
    expect(html).toContain('<span aria-hidden="true">×3</span><span class="sr-only">共 3 次</span>')
    expect(html).toContain('title="09:40:00 起，最近一次 10:10:00，共 3 次"')
    // 行的读屏名取看得见的字（label in name）：不另写 aria-label；起止与次数在 title 里读作说明。
    expect(html).not.toMatch(/class="k-move-row" aria-label=/)
    // 筛选与总条数按事件数算，不按行数。
    expect(html).toContain('封涨停板 3')
    expect(html).toContain('共 5 条')
  })

  it('#468 selectedId：合并行里任何一条的 id 都算联动的那一行', () => {
    const html = renderToStaticMarkup(
      <MoveFeed items={SEAL} display={{ merge: true }} onSelect={() => {}} selectedId="s1" />,
    )
    expect(html).toMatch(/data-id="s2"[^>]*data-selected="true"/)
    expect(html.match(/aria-pressed="true"/g)?.length).toBeGreaterThanOrEqual(2) // 「全部」筛选 + 这一行
  })

  it('#468 未读：点有读屏名、名称带粗体占位；labels.unread 缺省时点照画但对读屏隐藏', () => {
    const html = renderToStaticMarkup(<MoveFeed items={SEAL} />)
    expect(html).toMatch(/data-id="s3"[^>]*data-unread="true"/)
    expect(html).toContain('data-slot="move-unread" role="img" aria-label="未读"')
    expect(html).toContain('data-label="示例甲"><span>示例甲</span>')
    const { unread: _omit, ...labels } = cnLabelsZh.moveFeed
    const bare = renderToStaticMarkup(<MoveFeed items={SEAL} labels={labels} />)
    expect(bare).toContain('data-slot="move-unread" aria-hidden="true"')
  })

  it('#468 相对时间：按 at 与 now 写刚刚 / 分钟 / 小时，悬停与 dateTime 是绝对时刻；没 at 或没 labels.ago 写钟点', () => {
    const html = renderToStaticMarkup(
      <MoveFeed items={SEAL} display={{ timeFormat: 'relative', now: T0 + 40 * MIN + 30_000 }} />,
    )
    expect(html).toMatch(/data-id="s2"[\s\S]*?title="10:10:00"[\s\S]*?<time[^>]*>刚刚</)
    expect(html).toMatch(/data-id="s5"[\s\S]*?<time[^>]*dateTime="2026-12-15T01:35:00.000Z"[^>]*>35 分钟前</)
    const later = renderToStaticMarkup(
      <MoveFeed items={SEAL} display={{ timeFormat: 'relative', now: T0 + 3 * 60 * MIN }} />,
    )
    expect(later).toContain('>2 小时前<')
    const noAt = renderToStaticMarkup(<MoveFeed items={ITEMS} display={{ timeFormat: 'relative', now: T0 }} />)
    expect(noAt).toContain('>10:02:30<')
    const { ago: _omit, ...labels } = cnLabelsZh.moveFeed
    expect(
      renderToStaticMarkup(<MoveFeed items={SEAL} display={{ timeFormat: 'relative', now: T0 }} labels={labels} />),
    ).toContain('>10:10:00<')
  })

  it('#468 主值与附值：附值写价格、不带方向；告警写条件（detail）与 info 徽记，附值走 labels.extra', () => {
    const alert: MoveItem = {
      id: 'a1',
      time: '10:20:00',
      name: '示例丙',
      type: 'priceAlert',
      detail: '上穿 12.30',
      price: 12.31,
    }
    const html = renderToStaticMarkup(
      <MoveFeed
        items={[...SEAL, alert]}
        labels={{
          ...cnLabelsZh.moveFeed,
          extra: (price, item) => (item.type === 'priceAlert' ? `成交 ${price}` : price),
        }}
      />,
    )
    expect(html).toMatch(/data-slot="move-type" data-tone="info"[^>]*>价格告警</)
    expect(html).toMatch(
      /data-direction="flat"><span[^>]*data-slot="move-main" title="上穿 12.30">上穿 12.30<\/span><span[^>]*data-slot="move-extra">成交 12.31</,
    )
    expect(html).toMatch(/data-slot="move-extra">10.99</)
  })

  it('#468 height：默认 320 的最大高；fill 不写内联高度、根上标 data-height', () => {
    expect(renderToStaticMarkup(<MoveFeed items={ITEMS} />)).toContain('style="max-height:320px"')
    const fill = renderToStaticMarkup(<MoveFeed items={ITEMS} height="fill" />)
    expect(fill).toContain('data-height="fill"')
    expect(fill).not.toContain('max-height')
  })
})

it('MoveFeed：两条 id 一样时照常画，不会一直重渲染', () => {
  const item = { id: 'same', time: '09:31:02', name: '甲', type: 'x', value: 1 }
  expect(
    renderToStaticMarkup(<MoveFeed items={[item, { ...item, value: 2 }]} labels={cnLabelsZh.moveFeed} />),
  ).toContain('甲')
})
