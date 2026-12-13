// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ChipGroup, type ChipItem } from '../../src/index'

const CHIP_ITEMS: readonly ChipItem[] = [
  { value: 'cn', label: 'A 股', count: 38 },
  { value: 'hk', label: '港股', count: 12 },
  { value: 'us', label: '美股', count: 9 },
  { value: 'fut', label: '期货', count: 0, disabled: true },
  { value: 'crypto', label: '加密', count: 21 },
]

// 最坏情况（break-ui，#313）：超长中文营业部名、约 80 字符的英文名、窄格；下面的名字是写死的示例。
const WORST_ITEMS: readonly ChipItem[] = [
  { value: 'a', label: '国' },
  { value: 'zh', label: '中国国际金融股份有限公司上海分公司浦东新区世纪大道证券营业部', count: 3 },
  { value: 'en', label: 'GOLDMAN SACHS (ASIA) SECURITIES LIMITED SHANGHAI BRANCH OFFICE NO.1234567', count: 128 },
]

export function ChipGroupUsage() {
  const [markets, setMarkets] = useState<string[]>(['cn', 'crypto'])
  const [one, setOne] = useState<string[]>(['hk'])
  const [worst, setWorst] = useState<string[]>(['zh'])
  return (
    <>
      <ChipGroup
        label="市场"
        items={CHIP_ITEMS}
        value={markets}
        onValueChange={setMarkets}
        labels={{ clear: '清除筛选' }}
      />
      <output data-gallery-chips>{markets.join(',') || '无'}</output>

      <ChipGroup
        label="市场（单选）"
        selection="single"
        items={CHIP_ITEMS.slice(0, 3)}
        value={one}
        onValueChange={setOne}
      />
      <output data-gallery-chips-one>{one.join(',') || '无'}</output>

      <div data-gallery-chips-worst style={{ width: 240 }}>
        <ChipGroup
          label="营业部（最坏情况：超长名字，窄格）"
          items={WORST_ITEMS}
          value={worst}
          onValueChange={setWorst}
        />
      </div>
    </>
  )
}
