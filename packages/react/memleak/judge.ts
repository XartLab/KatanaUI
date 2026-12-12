// SPDX-License-Identifier: MIT
// 泄漏判定（纯函数）：看每次挂卸平均留下多少，不看总量——总量随次数涨，平均才是「每开一次面板漏多少」。
export type Sample = { heap: number; nodes: number; listeners: number }

/**
 * 稳态下每次挂卸平均多留下的堆超过这个字节数算泄漏。2026-12-11 实测（沙箱 chromium，120 / 300 次）：对照件两次都约 160KB（真泄漏，跟次数无关）；
 * DataGrid 1122 → 746 B、Whiteboard 967 → 549 B、EquityCurve 1190 → 258 B、OrderBook 244 → 57 B（随次数变小，是一次性开销在摊薄，不是泄漏）。
 * 4096 比正常件高 3 倍以上、比对照低 40 倍。
 */
export const HEAP_PER_CYCLE = 4096
/**
 * 稳态下每次挂卸平均多留下的 DOM 节点、事件监听器超过这个数算泄漏。看的是第二段的增量，一次性留下的（React 的事件委托、Radix 的单例）
 * 在第一段就位、不进斜率，所以正常件实测都是 0；120 次里多留 12 个才到 0.1，漏一个节点或一个监听器的件每次就是 1。
 */
export const NODES_PER_CYCLE = 0.1
export const LISTENERS_PER_CYCLE = 0.05

export function judge(before: Sample, after: Sample, cycles: number) {
  const per = {
    heap: (after.heap - before.heap) / cycles,
    nodes: (after.nodes - before.nodes) / cycles,
    listeners: (after.listeners - before.listeners) / cycles,
  }
  const by = {
    heap: per.heap > HEAP_PER_CYCLE,
    nodes: per.nodes > NODES_PER_CYCLE,
    listeners: per.listeners > LISTENERS_PER_CYCLE,
  }
  const leaked = by.heap || by.nodes || by.listeners
  const report = `每次挂卸平均留下：堆 ${Math.round(per.heap)} B（上限 ${HEAP_PER_CYCLE}）、DOM 节点 ${per.nodes.toFixed(2)}（上限 ${NODES_PER_CYCLE}）、监听器 ${per.listeners.toFixed(2)}（上限 ${LISTENERS_PER_CYCLE}）`
  return { leaked, by, per, report }
}
