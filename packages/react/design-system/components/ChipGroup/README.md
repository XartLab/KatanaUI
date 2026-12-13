# ChipGroup

分面筛选用的一排可开关小标签：多选或单选，可带命中数与清除钮。筛选器、自选分组的快速过滤用它。功能参照 Arc，实现原创。

## Provide

`*` marks a required prop.

### ChipGroup

每个芯片是 aria-pressed 的开关，整组 role=group；底座是 UI SDK ToggleGroup。受控：value 与 onValueChange。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `{ value: string; label: string; count?: number; disabled?: boolean }[]` | — | 芯片：count 是命中数，写在字右边（等宽数字），由调用方算好。 |
| `value` | `string[]` | — | 选中的 value。 |
| `onValueChange` | `(value: string[]) => void` | — | 选中项变了。 |
| `label` | `string` | — | 整组的读屏名。 |
| `selection` | `'multiple' \| 'single'` | `'multiple'` | single 最多选一个，点已选的就取消（取消 = 不筛）。 |
| `labels` | `ChipGroupLabels` | — | { clear? }：给了 clear，有选中项时末尾出现清除钮，读屏名与提示用它。旧名 clearLabel 留一个版本（@deprecated）。 |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ChipGroup, type ChipItem } from '@katana-ui/react'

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
```

## States

- 芯片前的小记号（ChipItem.lead，#434）：强度格、色点这类装饰，读屏不读；标签照旧截断。
- 未选：3% 白底 7% 白边（同按钮的 actionable）。
- 选中：实心浅底深字（同分段切换）。
- 禁用：降到 35% 不透明度。
- 有选中项且给了 labels.clear：末尾出现 ×。
- 超长标签：芯片最宽 16em（12px 字约 16 个汉字，--k-chip-max-width 可改），也不超过一排的宽；字省略号截断，数量不缩，悬停 title 与读屏名都是全名。

## Don't

- 不要拿它当导航：它筛数据，不换页面。
- 选项很多（几十个）时用 MultiSelect 或 Combobox，别摆成一面芯片墙。
- 命中数由调用方算：件不碰数据。

## Composition

```
ChipGroup
  ToggleGroup（UI SDK，multiple）
    Item × n（字 + 命中数）
  button.k-chip-clear
```

## Keyboard

- `← →`：在芯片间移动焦点
- `Space / Enter`：切换焦点所在的芯片
- `Tab`：进出整组（组内只停一个）
