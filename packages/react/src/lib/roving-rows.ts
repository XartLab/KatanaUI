// SPDX-License-Identifier: MIT
import { useState, type KeyboardEvent } from 'react'

// 只读的行列表（题材成员、封板时间轴）整块只占一个 Tab 站：当前行 tabIndex=0、其余 -1，↑ ↓ 走行，Home / End 到头尾，不环绕。
// 上次聚焦的行是下次 Tab 进来的落脚处；它被删掉了就回到第一行。做法同 limit-ladder 的行与 APG 的 roving tabindex。
export function useRovingRows(keys: readonly string[]) {
  const [active, setActive] = useState<string | null>(null)
  const current = active !== null && keys.includes(active) ? active : (keys[0] ?? null)

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-roving-row]')]
    const at = all.indexOf(document.activeElement as HTMLElement)
    if (at < 0) return
    const to =
      event.key === 'ArrowDown'
        ? at + 1
        : event.key === 'ArrowUp'
          ? at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? all.length - 1
              : null
    if (to === null) return
    event.preventDefault()
    all[Math.max(0, Math.min(all.length - 1, to))]?.focus()
  }

  const rowProps = (key: string) => ({
    tabIndex: key === current ? 0 : -1,
    'data-roving-row': '',
    onFocus: () => setActive(key),
  })

  return { onKeyDown, rowProps }
}
