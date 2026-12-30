// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Sunburst } from '../../src/blocks'

const nodes = [
  {
    id: 'ok',
    label: 'OKX',
    children: [
      { id: 'a', label: 'BTC', value: 36500, detail: '+1.4 bp' },
      { id: 'b', label: 'ETH', value: 17500, detail: '−0.9 bp' },
    ],
  },
  {
    id: 'bn',
    label: 'Binance',
    children: [
      { id: 'c', label: 'BTC', value: 23000, detail: '+0.6 bp' },
      { id: 'd', label: 'SOL', value: 12000, detail: '+2.1 bp' },
    ],
  },
  { id: 'bb', label: 'Bybit', children: [{ id: 'e', label: 'ETH', value: 11000, detail: '−1.1 bp' }] },
]
export function SunburstUsage() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 680 }}>
      <Sunburst
        label="成交额 · USDT"
        empty="暂无成交"
        nodes={nodes}
        selected={selected}
        onSelect={setSelected}
        format={(v) => v.toLocaleString('en-US')}
      />
      <p className="gal-note">模拟数据 · 选择交易所查看品种和执行偏差，点圆心或按 Esc 返回上层。</p>
    </div>
  )
}
