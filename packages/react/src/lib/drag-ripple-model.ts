// SPDX-License-Identifier: MIT
// DragRipple 的数（#391，vibedesign.tips 005）：一条轴上排开的项，拖起第 from 项。
// 拖起后原槽位收起：from 之后的项整体前移「from 到下一项起点」的距离。落点 k 是被拖项插进剩下 n − 1 项里的位置，
// 按被拖项中心与剩下各项原来的中线比：中线在它前面的有几项，k 就是几（用原排布的中线，被拖项没动时落点就是原处，长短不一也成立）。落点线画在第 k − 1 与第 k 项之间的缝里；k = from 等于放回原处，不画线也不涟漪。
// 涟漪：从线数起第 n 项（0 = 挨着线的那项）位移 A × 0.7^n，线前的往前、线后的往后，晚 n 个 --stagger 起步。

/** 轴上的排布：每项起点与长度（px），按原顺序。 */
export type AxisLayout = { starts: readonly number[]; sizes: readonly number[] }

/** 按下后挪多少像素才算拖（同 DataGrid 的 DRAG_THRESHOLD）。 */
export const DRAG_THRESHOLD = 4
/** 涟漪每远一项乘的衰减。 */
export const RIPPLE_DECAY = 0.7
/** 涟漪振幅（px）：卡片 8，图标 10。 */
export const RIPPLE_CARD = 8
export const RIPPLE_ICON = 10
/** 纵向列表里拖起时缩到的比例。 */
export const LIFT_SCALE = 0.9
/** 纵向：拖起时往旁边让开（px）；横向：往上抬起交叉轴长度的这么多倍。 */
export const LIFT_ASIDE = 16
export const LIFT_RAISE = 0.6

const count = (layout: AxisLayout) => layout.starts.length

/** 收起 from 的槽位后每项的起点；from 自己不动。 */
export function collapsedStarts(layout: AxisLayout, from: number): number[] {
  const { starts } = layout
  const shift = from + 1 < starts.length ? starts[from + 1]! - starts[from]! : 0
  return starts.map((s, i) => (i > from ? s - shift : s))
}

/** 剩下的项（去掉 from）的原下标，按顺序。 */
export const remaining = (n: number, from: number) => Array.from({ length: n }, (_, i) => i).filter((i) => i !== from)

/** 落点：被拖项中心在 at 时插进剩下各项的第几位（0…n − 1）。 */
export function dropIndex(layout: AxisLayout, from: number, at: number): number {
  let k = 0
  for (const i of remaining(count(layout), from)) if (layout.starts[i]! + layout.sizes[i]! / 2 < at) k += 1
  return k
}

/** 第 k 个缝的位置（收起后的坐标）；k = from（放回原处）或只有一项时没有线。 */
export function linePosition(layout: AxisLayout, from: number, k: number): number | null {
  const n = count(layout)
  if (n < 2 || k === from) return null
  const starts = collapsedStarts(layout, from)
  const rest = remaining(n, from)
  const end = (i: number) => starts[i]! + layout.sizes[i]!
  const gap = Math.max(0, layout.starts[1]! - (layout.starts[0]! + layout.sizes[0]!))
  if (k <= 0) return starts[rest[0]!]! - gap / 2
  if (k >= rest.length) return end(rest.at(-1)!) + gap / 2
  return (end(rest[k - 1]!) + starts[rest[k]!]!) / 2
}

/** 涟漪位移：离线第 n 项，side −1 在线前、+1 在线后。|值| ≤ amp，随 n 严格衰减。 */
export const rippleOffset = (n: number, side: -1 | 1, amp: number) => side * amp * RIPPLE_DECAY ** Math.max(0, n)

export type ItemShift = { offset: number; ripple: number; step: number }

/** 拖着第 from 项、落点 k 时，每项沿轴的位移（收起 + 涟漪）与错峰步数；被拖项给 0。 */
export function dragShifts(layout: AxisLayout, from: number, k: number, amp: number): ItemShift[] {
  const n = count(layout)
  const starts = collapsedStarts(layout, from)
  const live = linePosition(layout, from, k) !== null
  const out: ItemShift[] = layout.starts.map(() => ({ offset: 0, ripple: 0, step: 0 }))
  remaining(n, from).forEach((i, r) => {
    const before = r < k
    const step = before ? k - 1 - r : r - k
    const ripple = live ? rippleOffset(step, before ? -1 : 1, amp) : 0
    out[i] = { offset: starts[i]! - layout.starts[i]! + ripple, ripple, step: live ? step : 0 }
  })
  return out
}

/** 把第 from 项挪到剩下各项的第 to 位：只动这一项，其余相对次序不变。 */
export function reorder<T>(list: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length) return [...list]
  const rest = list.filter((_, i) => i !== from)
  const at = Math.max(0, Math.min(rest.length, to))
  return [...rest.slice(0, at), list[from]!, ...rest.slice(at)]
}

/** 键盘挪一格：落点在 0…n − 1 里夹住。 */
export const stepTarget = (k: number, delta: number, n: number) => Math.max(0, Math.min(n - 1, k + delta))

/** 松手点在框外（四周再放宽 margin）就算放到外面：取消。 */
export const outside = (
  box: { left: number; top: number; right: number; bottom: number },
  x: number,
  y: number,
  margin: number,
) => x < box.left - margin || x > box.right + margin || y < box.top - margin || y > box.bottom + margin
