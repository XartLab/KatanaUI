// SPDX-License-Identifier: MIT
import { useState } from 'react'

// 数据重排时下标会指向另一项，移除后再出现也不应恢复旧的悬停读数。
export function useChartTarget(items: readonly { id: string }[]) {
  const [id, setId] = useState<string | null>(null)
  const index = id === null ? -1 : items.findIndex((item) => item.id === id)
  if (id !== null && index < 0) setId(null)
  const set = (next: number | null) => setId(next === null ? null : (items[next]?.id ?? null))
  return [index < 0 ? null : index, set] as const
}
