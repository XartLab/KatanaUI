// SPDX-License-Identifier: MIT
// 文档站的演示数据：固定种子生成，每 0.6 秒往前走一步（像实时行情）。数字都是编的。
import { useEffect, useState } from 'react'
import { hash01, type DotStatusItem, type PatternSource } from '../src/index.ts'

const STATUSES = ['ok', 'ok', 'ok', 'ok', 'ok', 'info', 'warn', 'idle', 'danger'] as const

/** 第 step 步时的演示数据。 */
export function demoInput(step: number, seed = 1) {
  // 每日盈亏：有正有负。
  const pnl = Array.from({ length: 40 }, (_, i) => {
    const k = i + step
    return Math.round((hash01(k, 1, seed) - 0.45) * 200 + Math.sin(k / 5) * 60)
  })
  // 价格：正的随机游走。
  let price = 100
  const prices = Array.from({ length: 64 + step }, (_, i) => (price += (hash01(i, 2, seed) - 0.48) * 2.4)).slice(step)
  // 相关性矩阵：对称、对角线 1、慢慢变。
  const n = 8
  const corr = Array.from({ length: n }, (_, a) =>
    Array.from({ length: n }, (_, b) => {
      if (a === b) return 1
      const [x, y] = a < b ? [a, b] : [b, a]
      return (
        Math.round((Math.sin(x * 1.7 + y * 0.9 + step * 0.15) * 0.8 + (hash01(x, y, seed) - 0.5) * 0.4) * 100) / 100
      )
    }),
  )
  // 状态墙：大多正常，偶尔告警、出错；时不时有一格闪（成交、重连）。
  const items: DotStatusItem[] = Array.from({ length: 128 }, (_, i) => ({
    status: STATUSES[Math.floor(hash01(i, Math.floor(step / 12), seed) * STATUSES.length)],
    flash: Math.floor((step + i * 7) / (9 + (i % 5))) * (hash01(i, 9, seed) < 0.35 ? 1 : 0),
  }))
  return { pnl, prices, corr, items }
}

/** 每 ms 毫秒前进一步的演示数据。 */
export function useDemoStep(ms = 600) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setStep((s) => s + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return step
}

/** 按图案给演示输入：bars 用盈亏、line 用价格、matrix 用相关性、wall 用状态；其他图案什么也不给。 */
export function demoFor(pattern: PatternSource, step: number) {
  const d = demoInput(step)
  switch (pattern) {
    case 'bars':
      return { data: d.pnl }
    case 'line':
      return { data: d.prices }
    case 'matrix':
      return { data: d.corr, range: [-1, 1] as const }
    case 'wall':
      return { items: d.items }
    default:
      return {}
  }
}

export const isDataPattern = (pattern: PatternSource) =>
  pattern === 'bars' || pattern === 'line' || pattern === 'matrix' || pattern === 'wall'
