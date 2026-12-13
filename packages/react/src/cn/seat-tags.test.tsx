// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import {
  SEAT_TAG_KINDS,
  seatKindNet,
  seatNet,
  seatTagKinds,
  seatTagOf,
  type Seat,
  type SeatTagTable,
} from './seat-model.ts'
import { SeatTable } from './seat-table.tsx'

// #435 第 2 项：龙虎榜席位标签与按类别筛。示例数据，席位、昵称与金额都是虚构的。
const TAGS: SeatTagTable = {
  '示例营业部 A': { label: '示例游资甲', kind: 'hot-money' },
  机构专用: { label: '机构', kind: 'institution' },
  沪股通专用: { label: '北向', kind: 'northbound' },
}
const BUY: Seat[] = [
  { id: 'a', name: '示例营业部 A', buy: 1.2e8, sell: 2e6 },
  { name: '机构专用', buy: 9.5e7, sell: 0 },
  { name: '示例营业部 B', buy: 8e7, sell: 3e7, tag: '示例游资乙' },
]
const SELL: Seat[] = [{ name: '沪股通专用', buy: 1e7, sell: 6e7 }, { ...BUY[0]! }]

const amount = fc.option(fc.integer({ min: -1e10, max: 1e10 }), { nil: null })
const seatArb = fc
  .record({
    name: fc.constantFrom('甲', '乙', '丙', '丁', '戊'),
    buy: amount,
    sell: amount,
  })
  .map((seat) => ({ ...seat, id: `seat-${seat.name}` }))
const tableArb = fc.dictionary(
  fc.constantFrom('甲', '乙', '丙', '丁', '戊'),
  fc.record({ label: fc.string({ minLength: 1 }), kind: fc.constantFrom(...SEAT_TAG_KINDS) }),
)

describe('席位标签的纯函数（#435）', () => {
  it('同名机构的买卖各计入一次，重复引用不重计', () => {
    const buyer = { name: '机构专用', buy: 9.52e7, sell: 0 }
    const seller = { name: '机构专用', buy: 0, sell: 1.082e8 }
    const seats = [buyer, seller, buyer]
    expect(seatKindNet(seats, 'institution', TAGS)).toBe(-1.3e7)
    expect(seatTagKinds(seats, TAGS)).toEqual([{ kind: 'institution', count: 2 }])
  })

  it('seatTagOf：表里的优先，其次席位自带的 tag 当游资，都没有是 null', () => {
    expect(seatTagOf(BUY[0]!, TAGS)).toEqual({ label: '示例游资甲', kind: 'hot-money' })
    expect(seatTagOf(BUY[2]!, TAGS)).toEqual({ label: '示例游资乙', kind: 'hot-money' })
    expect(seatTagOf({ name: '无名' }, TAGS)).toBeNull()
    // 原型链上的键不算表里有。
    expect(seatTagOf({ name: 'toString' }, TAGS)).toBeNull()
  })

  it('同名同金额的独立席位分别计入，同一 ID 的跨榜副本只计一次', () => {
    const record = { name: '机构专用', buy: 100, sell: 30 }
    const seats = [record, { ...record }, { ...record, id: 'a' }, { ...record, id: 'b' }, { ...record, id: 'a' }]
    expect(seatTagKinds(seats, TAGS)).toEqual([{ kind: 'institution', count: 4 }])
    expect(seatKindNet(seats, 'institution', TAGS)).toBe(280)
  })

  it('seatTagKinds：固定次序，同一席位两侧上榜只算一次', () => {
    expect(seatTagKinds([...BUY, ...SELL], TAGS)).toEqual([
      { kind: 'hot-money', count: 2 },
      { kind: 'institution', count: 1 },
      { kind: 'northbound', count: 1 },
    ])
  })

  it('性质：各类别的席位数之和 = 有标签的不同席位数', () => {
    fc.assert(
      fc.property(fc.array(seatArb, { maxLength: 12 }), tableArb, (seats, table) => {
        const tagged = new Set(seats.filter((s) => seatTagOf(s, table)).map((s) => s.id))
        const kinds = seatTagKinds(seats, table)
        expect(kinds.reduce((sum, k) => sum + k.count, 0)).toBe(tagged.size)
        expect(kinds.map((k) => k.kind)).toEqual(SEAT_TAG_KINDS.filter((k) => kinds.some((x) => x.kind === k)))
      }),
    )
  })

  it('性质：某类净额 = 该类不同席位（取第一次出现的）净额之和，全取不到是 null', () => {
    fc.assert(
      fc.property(
        fc.array(seatArb, { maxLength: 12 }),
        tableArb,
        fc.constantFrom(...SEAT_TAG_KINDS),
        (seats, table, kind) => {
          const first = new Map<string, Seat>()
          for (const s of seats) if (seatTagOf(s, table)?.kind === kind && !first.has(s.id)) first.set(s.id, s)
          const nets = [...first.values()].map(seatNet).filter((v): v is number => v !== null)
          const expected = nets.length === 0 ? null : nets.reduce((a, b) => a + b, 0)
          expect(seatKindNet(seats, kind, table)).toBe(expected)
        },
      ),
    )
  })

  it('举例：游资净额 = 甲 1.18 亿 + 乙 5000 万，营业部 A 两侧上榜只算一次', () => {
    expect(seatKindNet([...BUY, ...SELL], 'hot-money', TAGS)).toBe(1.18e8 + 5e7)
    expect(seatKindNet([...BUY, ...SELL], 'quant', TAGS)).toBeNull()
  })
})

describe('SeatTable 的标签与筛选（#435）', () => {
  it('有标签就出一行类别芯片，只列出现过的类别并带席位数', () => {
    const html = renderToStaticMarkup(<SeatTable buy={BUY} sell={SELL} tags={TAGS} />)
    expect(html).toContain('k-seat-kinds')
    expect(html).toContain('游资')
    expect(html).toContain('北向')
    expect(html).not.toContain('量化')
    expect(html).not.toContain('data-dim')
  })

  it('没有任何标签时不出芯片行', () => {
    const html = renderToStaticMarkup(<SeatTable buy={[{ name: 'x', buy: 1, sell: 0 }]} sell={[]} />)
    expect(html).not.toContain('k-seat-kinds')
  })

  it('受控筛中「机构」：其余席位整行 data-dim，表下多一行机构净额', () => {
    const html = renderToStaticMarkup(<SeatTable buy={BUY} sell={SELL} tags={TAGS} tagFilter="institution" />)
    expect(html.match(/data-dim="true"/g)?.length).toBe(BUY.length + SELL.length - 1)
    expect(html).toContain('data-slot="seat-kind-net"')
    expect(html).toContain('机构净额')
  })

  it('筛中的类别不在这只票的席位里，当不筛', () => {
    const html = renderToStaticMarkup(<SeatTable buy={BUY} sell={SELL} tags={TAGS} tagFilter="quant" />)
    expect(html).not.toContain('data-dim')
    expect(html).not.toContain('seat-kind-net')
  })
})
