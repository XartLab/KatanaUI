# MotionPreference

减少动态效果的显式开关（用户 2026-12-06 定：支持跟随系统，但默认不减少）。三档：full（默认，不看系统）、reduce、system（跟 prefers-reduced-motion）。写 data-motion（CSS 读，往下继承），配好 motion/react 的 MotionConfig，并给 useMotionReduced() 上下文。减少时弹簧退化为 120ms 线性、位移与缩放归零只留淡入淡出、数据刷新直接赋值（motion.md §6、gamefeel.md §1）。

## Provide

`*` marks a required prop.

### MotionPreference

外面包一层 display: contents 的 div（data-motion），不占排版。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` | `MotionPreferenceValue` | `'full'` | full (default): full motion, ignoring the system setting; reduce: reduced motion; system: follow prefers-reduced-motion. |
| `children` | `ReactNode` | — | The content that follows this preference. |

### useMotionReduced()

钩子：最近的 MotionPreference，没有就读根元素的 data-motion，都没有是 full（false）。

### isReduced(value, systemReduce)

纯函数：这一档在当前系统设置下算不算减少。

### reducedMotionOf(value)

纯函数：映射到 motion/react 的 reducedMotion（never / always / user）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Button, MotionPreference } from '@katana-ui/react'

// 默认 full（不写也是它）；跟系统写 value="system"，强制减少写 value="reduce"。
export function MotionPreferenceUsage() {
  return (
    <MotionPreference value="system">
      <Button>Save</Button>
    </MotionPreference>
  )
}
```

## States

- full（默认）：完整动效；系统设了减少也不减少。
- reduce：弹簧 120ms 线性，菜单、弹层、对话框、抽屉只淡入淡出；按下不沉、只有顶边高光变化；数值闪与新条目高亮不播；RollingText 直接换字；跑马灯静止。
- system：系统要求减少时同 reduce，否则同 full。

## Don't

- 不要在件里直接写 prefers-reduced-motion：读 --k-motion（CSS）或 useMotionReduced()（JS），默认才是 full。
- 不要把它当安静模式以外的开关用：只管动效，不改颜色、不藏信息。

## Composition

```
MotionPreference
  div[data-motion] display: contents
    MotionConfig reducedMotion
      children
```
