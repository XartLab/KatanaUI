// SPDX-License-Identifier: MIT
// 引线标签的排布（纯函数，不碰 DOM）：每条引线的标签框放在锚点左侧或右侧，同侧的标签排成一列、竖向互不相交，全部落在 bounds 里。
// 做法：分左右两列，左列右对齐到「左侧锚点最左的 x − gap」，右列左对齐到「右侧锚点最右的 x + gap」；两列横向会相交时退成一列竖排。
// 每列按期望的 y（标签中线对齐锚点）排序，前推一遍、后推一遍；放不下的按排序靠后的先藏（hidden）。排序键是 (期望 y, 锚点 x, id)，所以与输入次序无关。
// 性质测试在 leader-model.test.ts。

export type LeaderSide = 'left' | 'right'

export type LeaderItem = {
  /** 稳定且唯一的键。 */
  id: string
  anchor: readonly [number, number]
  /** 标签框的宽高（调用方量好的）。 */
  width: number
  height: number
  /** 省略或 'auto'：锚点在 bounds 左半边放左侧，右半边放右侧。 */
  side?: LeaderSide | 'auto'
}

export type LeaderBounds = { x: number; y: number; width: number; height: number }

export type LeaderPlacement = {
  id: string
  /** 标签框左上角。hidden 时无意义。 */
  x: number
  y: number
  width: number
  height: number
  side: LeaderSide
  /** 放不下（比 bounds 宽，或这一列已经排满）。 */
  hidden: boolean
}

export type LeaderLayoutOptions = {
  /** 标签框与锚点列之间、相邻标签框之间的空隙（px）。默认 8 与 4。 */
  gap?: number
  spacing?: number
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

type Slot = { item: LeaderItem; side: LeaderSide; x: number; want: number; width: number; height: number }

/** 一列竖排：按期望 y 排好后前推、后推；总高放不下的从后往前藏。返回每项的 y 与是否藏起。 */
function stack(slots: Slot[], top: number, bottom: number, spacing: number): Map<string, number | null> {
  const sorted = slots.toSorted(
    (a, b) => a.want - b.want || a.item.anchor[0] - b.item.anchor[0] || compare(a.item.id, b.item.id),
  )
  const out = new Map<string, number | null>()
  const kept: Slot[] = []
  let used = 0
  for (const slot of sorted) {
    const need = used + (kept.length ? spacing : 0) + slot.height
    if (need <= bottom - top) {
      kept.push(slot)
      used = need
    } else out.set(slot.item.id, null)
  }
  const ys = kept.map((slot) => slot.want)
  for (let i = 0; i < kept.length; i++) {
    const floor = i === 0 ? top : ys[i - 1]! + kept[i - 1]!.height + spacing
    ys[i] = Math.max(ys[i]!, floor)
  }
  for (let i = kept.length - 1; i >= 0; i--) {
    const ceil = i === kept.length - 1 ? bottom - kept[i]!.height : ys[i + 1]! - spacing - kept[i]!.height
    ys[i] = Math.min(ys[i]!, ceil)
  }
  kept.forEach((slot, i) => out.set(slot.item.id, ys[i]!))
  return out
}

const finite = (n: number) => Number.isFinite(n)

export function layoutLeaders(
  items: readonly LeaderItem[],
  bounds: LeaderBounds,
  { gap = 8, spacing = 4 }: LeaderLayoutOptions = {},
): LeaderPlacement[] {
  const left = bounds.x
  const right = bounds.x + bounds.width
  const top = bounds.y
  const bottom = bounds.y + bounds.height
  const mid = (left + right) / 2
  const hiddenOf = (item: LeaderItem, side: LeaderSide): LeaderPlacement => ({
    id: item.id,
    x: 0,
    y: 0,
    width: item.width,
    height: item.height,
    side,
    hidden: true,
  })

  const placeable: { item: LeaderItem; side: LeaderSide }[] = []
  const rejected: LeaderPlacement[] = []
  for (const item of items) {
    const [ax, ay] = item.anchor
    const side: LeaderSide =
      item.side === 'left' || item.side === 'right' ? item.side : finite(ax) && ax > mid ? 'right' : 'left'
    const ok =
      finite(ax) &&
      finite(ay) &&
      finite(item.width) &&
      finite(item.height) &&
      item.width >= 0 &&
      item.height >= 0 &&
      item.width <= bounds.width &&
      item.height <= bounds.height
    if (ok) placeable.push({ item, side })
    else rejected.push(hiddenOf(item, side))
  }

  const lefts = placeable.filter((p) => p.side === 'left')
  const rights = placeable.filter((p) => p.side === 'right')
  const leftEdge = Math.min(...lefts.map((p) => p.item.anchor[0])) - gap
  const rightEdge = Math.max(...rights.map((p) => p.item.anchor[0])) + gap
  const clampX = (x: number, width: number) => Math.min(Math.max(x, left), right - width)
  const slotOf = ({ item, side }: { item: LeaderItem; side: LeaderSide }): Slot => ({
    item,
    side,
    x: clampX(side === 'left' ? leftEdge - item.width : rightEdge, item.width),
    want: item.anchor[1] - item.height / 2,
    width: item.width,
    height: item.height,
  })
  const leftSlots = lefts.map(slotOf)
  const rightSlots = rights.map(slotOf)
  const leftMax = Math.max(...leftSlots.map((s) => s.x + s.width))
  const rightMin = Math.min(...rightSlots.map((s) => s.x))
  const columns =
    leftSlots.length && rightSlots.length && leftMax > rightMin
      ? [[...leftSlots, ...rightSlots]]
      : [leftSlots, rightSlots]

  const ys = new Map<string, number | null>()
  for (const column of columns) for (const [id, y] of stack(column, top, bottom, spacing)) ys.set(id, y)

  const placed = [...leftSlots, ...rightSlots].map((slot): LeaderPlacement => {
    const y = ys.get(slot.item.id)
    return y === null || y === undefined
      ? hiddenOf(slot.item, slot.side)
      : { id: slot.item.id, x: slot.x, y, width: slot.width, height: slot.height, side: slot.side, hidden: false }
  })
  const byId = new Map([...placed, ...rejected].map((p) => [p.id, p]))
  return items.map((item) => byId.get(item.id)!)
}
