# UserMenu

顶栏头像背后的账户菜单：身份、几个去处、行内开关（主题、在线状态）、退出登录。行内开关选了不收菜单。退出登录返回 Promise 时，菜单等它结束再收。改自 Arc user-menu（MIT）。

## Provide

`*` marks a required prop.

### UserMenu

底座是 DropdownMenu、Avatar、Button。快捷键只显示不绑定，绑定用 Hotkeys。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `user` * | `UserMenuUser` | — | Who is signed in. |
| `items` | `readonly UserMenuItem[]` | `[]` | Account destinations; keep it to three or four. |
| `switches` | `readonly UserMenuSwitch[]` | `[]` | Inline switches, such as theme and presence. |
| `signOut` | `UserMenuSignOut` | — | The sign-out row; leave it out to hide the row. |
| `labels` * | `{ trigger: string; menu: string }` | — | Accessible names: trigger (include the name and the presence) and menu. |
| `variant` | `'avatar' \| 'name'` | `'avatar'` | avatar (default) shows only the photo; name adds the name and a chevron. |
| `open` | `boolean` | — | Whether the menu is open (controlled). |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the menu opens or closes. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BellIcon, KeyboardIcon, MonitorIcon, MoonIcon, SettingsIcon, SunIcon, SunMoonIcon } from 'lucide-react'
import { useState } from 'react'
import { StatusDot, UserMenu, type AvatarStatusValue } from '@katana-ui/react'

const PRESENCE: Record<string, string> = { online: '在线', busy: '忙碌', away: '离开' }

export function UserMenuUsage() {
  const [theme, setTheme] = useState('dark')
  const [status, setStatus] = useState<AvatarStatusValue>('online')
  return (
    <UserMenu
      variant="name"
      user={{ name: '林知远', detail: 'zhiyuan.lin@example.com', badge: '模拟盘', status }}
      labels={{ trigger: `林知远，${PRESENCE[status]}，账户菜单`, menu: '账户' }}
      items={[
        { id: 'settings', label: '账户设置', icon: <SettingsIcon />, shortcut: '⌘,', onSelect: () => {} },
        { id: 'alerts', label: '通知', icon: <BellIcon />, onSelect: () => {} },
        { id: 'keys', label: '快捷键', icon: <KeyboardIcon />, shortcut: '?', onSelect: () => {} },
      ]}
      switches={[
        {
          id: 'status',
          label: '状态',
          icon: <StatusDot variant="mark" status={status} label="" />,
          value: status,
          options: (['online', 'busy', 'away'] as const).map((value) => ({
            value,
            label: PRESENCE[value]!,
            icon: <StatusDot variant="mark" size="sm" status={value} label="" />,
          })),
          onValueChange: (value) => setStatus(value as AvatarStatusValue),
        },
        {
          id: 'theme',
          label: '主题',
          icon: <SunMoonIcon />,
          value: theme,
          options: [
            { value: 'light', label: '浅色', icon: <SunIcon /> },
            { value: 'dark', label: '深色', icon: <MoonIcon /> },
            { value: 'system', label: '跟随系统', icon: <MonitorIcon /> },
          ],
          onValueChange: setTheme,
        },
      ]}
      signOut={{
        label: '退出登录',
        pendingLabel: '正在退出',
        onSelect: () => new Promise((resolve) => setTimeout(resolve, 900)),
      }}
    />
  )
}
```

## States

- variant="avatar"：只有头像；"name"：头像、名字、箭头，开着时箭头转 180°。
- 没有照片或照片加载失败：显示名字的第一个字。
- 退出中：再按无效；满 300ms 图标换成转圈、字换成 pendingLabel，出了至少留 500ms。中途关掉再打开，退出结束时不会把新开的收掉。
- 名字、邮箱、标签太长：各自截断，悬停看全文。

## Don't

- 去处别超过四个，更多的放进设置页。
- 退出失败不会在菜单里说，由调用方另用 Toast 提示。
- 行内开关每组二到四项，更多的用 DropdownMenu 的二级菜单。

## Composition

```
UserMenu
  DropdownMenuTrigger → Button（Avatar、名字、箭头）
  DropdownMenuContent
    身份头
    DropdownMenuItem × items
    行内开关 × switches（radiogroup）
    DropdownMenuItem（退出登录）
```

## Keyboard

- `↓ / ↑`：触发钮上：打开并停在第一项 / 最后一项；菜单里：换行，首尾相接，一组开关只停一次
- `← / →`：在开关里换选项，立即生效
- `Home / End`：第一项 / 最后一项
- `字母`：跳到以它开头的项
- `Enter / Space`：选中
- `Esc`：收起，焦点回触发钮
