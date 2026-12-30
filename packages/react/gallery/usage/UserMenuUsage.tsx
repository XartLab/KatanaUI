// SPDX-License-Identifier: MIT
import { BellIcon, KeyboardIcon, MonitorIcon, MoonIcon, SettingsIcon, SunIcon, SunMoonIcon } from 'lucide-react'
import { useState } from 'react'
import { StatusDot, UserMenu, type AvatarStatusValue } from '../../src/index'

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
