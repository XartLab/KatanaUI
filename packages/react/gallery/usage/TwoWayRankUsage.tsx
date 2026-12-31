// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { EmphasisProvider } from '../../src/index'
import { LimitLadder, TwoWayRank, type LadderLevel, type TwoWayRankItem } from '../../src/quant'

// 演示数据：板块名与金额都是编出来的，不是真实行情。
const OUT: readonly TwoWayRankItem[] = [
  { id: 'o1', name: '示例白酒', value: -28.6, note: { text: '-1.24%', tone: 'down' } },
  { id: 'o2', name: '示例银行', value: -19.3, note: { text: '+0.31%', tone: 'up' } },
  { id: 'o3', name: '示例煤炭', value: -7.8, note: { text: '-0.62%', tone: 'down' } },
  { id: 'o4', name: '其他 21 个', value: -41.2, rest: true },
]
const IN: readonly TwoWayRankItem[] = [
  { id: 'i1', name: '示例网络安全', value: 34.1, note: { text: '+3.80%', tone: 'up' } },
  { id: 'i2', name: '示例机器人', value: 22.7, note: { text: '+2.15%', tone: 'up' } },
  { id: 'i3', name: '示例半导体', value: 9.4, note: { text: '-0.18%', tone: 'down' } },
  { id: 'i4', name: '其他 18 个', value: 30.7, rest: true },
]
const yi = (value: number) => `${Math.abs(value).toFixed(1)} 亿`

export function TwoWayRankUsage() {
  const [picked, setPicked] = useState<string | null>('i1')
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <TwoWayRank
        label="板块资金（演示数据）"
        left={{ title: '流出', tone: 'down', items: OUT, empty: '没有流出' }}
        right={{ title: '流入', tone: 'up', items: IN, empty: '没有流入' }}
        formatValue={yi}
        selected={picked}
        onSelect={(item) => setPicked(item.id === picked ? null : item.id)}
      />
    </div>
  )
}

const LONG: readonly TwoWayRankItem[] = [
  {
    id: 'l1',
    name: '名字特别长长长长长长长长长长长长的示例板块',
    value: 123456.7,
    note: { text: '+19.99%', tone: 'up' },
  },
  { id: 'l2', name: 'A', value: 0.1 },
]

/** 最坏情况：超长的名字与数、一边空、只有一行、200px 宽。 */
export function TwoWayRankWorst() {
  const side = (items: readonly TwoWayRankItem[], tone: 'up' | 'down') => ({
    title: tone === 'up' ? '流入' : '流出',
    tone,
    items,
    empty: '没有',
  })
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 560 }}>
      <TwoWayRank label="一边空" left={side([], 'down')} right={side(LONG, 'up')} formatValue={yi} />
      <TwoWayRank
        label="一行"
        left={side(OUT.slice(0, 1), 'down')}
        right={side(IN.slice(0, 1), 'up')}
        formatValue={yi}
      />
      <div style={{ width: 200 }}>
        <TwoWayRank
          label="很窄"
          left={side(OUT, 'down')}
          right={side(LONG, 'up')}
          formatValue={yi}
          onSelect={() => {}}
        />
      </div>
    </div>
  )
}

const TILE_LEVELS: readonly LadderLevel[] = [
  {
    board: 4,
    promoted: [1, 2],
    items: [
      {
        code: '600001',
        name: '示例科技',
        note: '6 天 4 板',
        change: 10,
        firstSeal: '竞价',
        sealAmount: 5.2e8,
        status: 'sealed',
      },
      {
        code: '600002',
        name: '名字特别长长长长长的示例',
        note: '9 天 4 板',
        change: 3.2,
        firstSeal: '09:41',
        status: 'broken',
      },
    ],
  },
  {
    board: 1,
    items: [
      { code: '300004', name: '示例机器人', change: 19.98, firstSeal: '14:33', sealAmount: 3.6e7, status: 'sealed' },
      { code: '300005', name: '示例电力', change: 8.1, status: 'priedOpen' },
    ],
  },
]

/** 小格子里的连板天梯：名称在前、紧凑行，窄了先收开板与行业两列。 */
export function LadderTileUsage({ width = 420 }: { width?: number }) {
  return (
    <div style={{ width, maxWidth: '100%' }}>
      <EmphasisProvider value="compact">
        <LimitLadder
          locale="zh-CN"
          levels={TILE_LEVELS}
          selected="600001"
          labels={{
            board: '板',
            promoted: (done, total) => `晋级 ${done}/${total}`,
            count: (n) => `${n} 只`,
            status: { sealed: '封住', broken: '炸板', down: '跌停', none: '未封', priedOpen: '炸过' },
            columns: {
              name: '名称',
              change: '涨幅',
              firstSeal: '封板',
              sealAmount: '封单',
              opens: '开板',
              industry: '题材',
            },
            summary: { sealed: '封住', highest: '最高板', promoteRate: '晋级率' },
            list: `连板（演示数据，${width}）`,
            empty: '没有涨停',
          }}
        />
      </EmphasisProvider>
    </div>
  )
}
