# AgentHandoffs

沿节点间的曲线回放交接。前向和返回分开绘制，拖动时间轨道可检查每次交接。

## Provide

`*` marks a required prop.

### AgentHandoffs

沿节点间的曲线回放交接。前向和返回分开绘制，拖动时间轨道可检查每次交接。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` * | `string` | — | Visible heading and accessible name. |
| `agents` * | `readonly HandoffAgent[]` | — | Nodes in reading order. |
| `handoffs` * | `readonly Handoff[]` | — | Ordered transfers between distinct nodes. |
| `labels` * | `{ play: string; pause: string; replay: string; seek: string; empty?: string }` | — | Accessible control names and optional empty-state text. |
| `playback` | `{ time?: number defaultTime?: number onTimeChange?: (seconds: number) => void duration?: number speed?: number formatTime?: (seconds: number) => string formatValue?: (value: number) => string }` | — | Time values use original seconds. |
| `onSelect` | `(index: number, handoff: Handoff) => void` | — | User committed a step with the rail or keyboard. |
| `className` | `string` | — | Additional class for the root element. |
| `style` | `CSSProperties` | — | Additional styles for the root element. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ActivityIcon, LandmarkIcon, NetworkIcon, ShieldCheckIcon } from 'lucide-react'
import { AgentHandoffs, type Handoff, type HandoffAgent } from '@katana-ui/react/quant'

const agents: HandoffAgent[] = [
  { id: 'strategy', name: '策略端', mark: <ActivityIcon color="var(--series-3)" /> },
  { id: 'router', name: '路由器', glyph: 'merge' },
  { id: 'gateway', name: '网关', mark: <NetworkIcon color="var(--series-4)" /> },
  { id: 'venue', name: '模拟盘', mark: <LandmarkIcon /> },
  { id: 'risk', name: '风控台', mark: <ShieldCheckIcon color="var(--series-6)" /> },
]

const handoffs: Handoff[] = [
  { id: 'batch', from: 'strategy', to: 'router', note: '策略提交第一批委托', value: 2400, unit: '股', seconds: 34 },
  {
    id: 'checks',
    from: 'router',
    to: 'risk',
    note: '合并同向委托，检查可用资金',
    value: 12400,
    unit: '股',
    seconds: 52,
  },
  { id: 'approved', from: 'risk', to: 'gateway', note: '核验通过，转交网关', value: 12400, unit: '股', seconds: 30 },
  { id: 'sent', from: 'gateway', to: 'venue', note: '网关发送买入委托', value: 12400, unit: '股', seconds: 64 },
  { id: 'filled', from: 'venue', to: 'router', note: '收到部分成交回报', value: 8200, unit: '股', seconds: 28 },
  { id: 'open', from: 'router', to: 'strategy', note: '剩余委托继续排队', value: 4200, unit: '股', seconds: 16 },
]

export function AgentHandoffsUsage() {
  const [selected, setSelected] = useState<number>()
  const chosen = selected === undefined ? undefined : handoffs[selected]
  const name = (id: string) => agents.find((agent) => agent.id === id)?.name
  return (
    <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 580 }}>
      <AgentHandoffs
        title="委托交接"
        agents={agents}
        handoffs={handoffs}
        labels={{ play: '播放', pause: '暂停', replay: '重新播放', seek: '交接时间', empty: '暂无交接记录' }}
        playback={{ defaultTime: 130, formatValue: (value) => value.toLocaleString('zh-CN') }}
        onSelect={(index) => setSelected(index)}
      />
      <p className="gal-note">
        模拟数据 ·{' '}
        {chosen
          ? `${name(chosen.from)} → ${name(chosen.to)} · ${chosen.note} · ${chosen.seconds} 秒`
          : '点击播放，拖动时间轨道或用左右方向键查看每次交接。'}
      </p>
    </div>
  )
}
```

## States

- 空格操作播放按钮，方向键调整时间。

## Don't

- 缺少可验证的交接时间时用事件列表。

## Composition

```
AgentHandoffs
  交接回放
```

## Keyboard

- `键盘`：空格操作播放按钮，方向键调整时间。
