# TactilePress

给任意可点元素（Button、图标按钮、卡片）套一块有高度的壳。光从固定方位来（light，顺时针从正上量，默认 330° 左上），影子朝反方向投，偏移 = 高度 × 影子方向；按下时高度降下来，壳子朝影子方向挪「静止高度 − 按下高度」，影子在桌面上的落点不动。raised 软投影（5 → 1px）、keycap 硬边侧壁（5 → 1px）、soft 拟物软 UI（4 → 0，按下变 2px 内凹）。指针与 Enter / 空格都算按下；过渡走 --press-* 令牌。

## Provide

`*` marks a required prop.

### TactilePress

外壳是 span，不抢焦点；按键事件从里面的可点元素冒上来。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | The clickable element(s) inside, e.g. |
| `variant` | `TactileVariant` | `'raised'` | raised: soft drop shadow; keycap: a hard extruded side; soft: neumorphic, pressing turns it into an inset. |
| `light` | `number` | `DEFAULT_LIGHT_DEG` | Where the light comes from, degrees clockwise from straight up (default 330, top-left). |
| `pressed` | `boolean` | — | Show the pressed state without pressing: for docs and screenshots. |
| `radius` | `string` | — | Corner radius of the shell; defaults to the control radius. |
| `className` | `string` | — | Extra class on the outer wrapper. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Button, TactilePress } from '@katana-ui/react'

export function TactilePressUsage() {
  return (
    <div style={{ display: 'flex', gap: 20, padding: 16 }}>
      <TactilePress>
        <Button>Raised</Button>
      </TactilePress>
      <TactilePress variant="keycap">
        <Button>Keycap</Button>
      </TactilePress>
      <TactilePress variant="soft">
        <Button variant="ghost">Soft</Button>
      </TactilePress>
    </div>
  )
}
```

## States

- 静止：影子在 light 的反方向，偏移等于静止高度。
- 按下（data-pressed）：位移 = 高度差，影子换成按下的那组，按下 --press-dur、松开 --press-release-*（snappy 回弹）。
- 禁用（里面的元素 disabled 或 aria-disabled）：不沉。
- 减少动态效果：位移乘 --k-motion 归零，只换影子。

## Don't

- 不要套在下单确认这类结果按钮上：按下没有重量反馈是故意的（press.css）。
- 一屏里光照方向保持一致：不要每个按钮一个 light。

## Composition

```
TactilePress
  span.k-tactile（box-shadow、translate）
    children
```

## Keyboard

- `Enter`：按下壳子（松开时弹回）
- `Space`：按下壳子（松开时弹回）
