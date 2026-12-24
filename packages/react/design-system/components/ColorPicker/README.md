# ColorPicker

色块按钮点开一个面板：饱和度 × 明度面、色相与不透明度滑条、能认任何 CSS 颜色的输入框（Hex、RGB、HSL、OKLCH 轮换）、吸管、与图表底色的对比度、可存可拖的颜色。改自 Arc 免费仓库的 color-picker，行为底座是 UI SDK 的 ColorPicker。

## Provide

`*` marks a required prop.

### ColorPicker

value 认任何 CSS 颜色，onValueChange 一律给小写 hex；background 与 labels.contrast 都给了才画对比度；onSwatchesChange 给了才能存、删、挪颜色。其余 button 属性（disabled、className、children）透传给触发按钮。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Name of the setting, such as "MA20 line". |
| `value` | `string` | — | Any CSS color (controlled). |
| `defaultValue` | `string` | `'#808080'` | Starting color (uncontrolled). |
| `onValueChange` | `(hex: string) => void` | — | Called with a lowercase hex color, eight digits when it is translucent. |
| `background` | `string` | — | The color it will sit on; with it the panel shows the contrast ratio. |
| `swatches` | `readonly string[]` | `[]` | Saved or preset colors under the sliders. |
| `onSwatchesChange` | `(swatches: string[]) => void` | — | Called with the new list after saving, removing or reordering; without it the row is a fixed set of presets. |
| `labels` * | `ColorPickerLabels` | — | Texts of the panel (required). |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ColorPicker } from '@katana-ui/react'

export function ColorPickerUsage() {
  const [color, setColor] = useState('#eebd30')
  const [swatches, setSwatches] = useState(['#eebd30', '#5fae8c', '#f2607c'])
  return (
    <ColorPicker
      label="MA20 line"
      value={color}
      onValueChange={setColor}
      background="#101010"
      swatches={swatches}
      onSwatchesChange={setSwatches}
      labels={{
        area: 'Saturation and brightness',
        areaValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
        hue: 'Hue',
        alpha: 'Opacity',
        input: 'Color value',
        format: (name) => `Format ${name}, switch`,
        eyeDropper: 'Pick from the screen',
        swatches: 'Saved colors',
        save: 'Save this color',
        contrast: { caption: 'On the chart', AAA: 'AAA', AA: 'AA', large: 'Large only', fail: 'Fails' },
      }}
    />
  )
}
```

## States

- 按钮：色块加 hex；children 换掉 hex。
- 半透明：色块与滑条下面垫棋盘格，hex 写 8 位。
- 输入读不懂：回车或离开时退回原值。
- 当前颜色在存色里：那一格画选中圈。

## Don't

- 不要用它选涨跌色：那是主题的配色开关。
- 不要拿回调里的 hex 拼透明度：8 位的后两位就是。

## Composition

```
ColorPicker
  Popover
    button（色块 + hex）
    div（取色面 role=slider）
    div（色相）· div（不透明度）
    button（写法）· input · button（吸管）
    p（对比度）
    button（存色）· div role=listbox（颜色）
```

## Keyboard

- `方向键`：把手走一步；Shift 十步
- `PageUp / PageDown`：走一成
- `Home / End`：到头
- `Enter`：输入框里：收下打的颜色
- `Esc`：输入框里有没收下的字：先退回；否则关面板
- `← →`：存色里：换一格
- `Alt + ← →`：存色里：把这一格往前、往后挪
- `Delete / Backspace`：存色里：删掉这一格
