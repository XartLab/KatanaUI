// SPDX-License-Identifier: MIT
// SVG 里的名字放不下时的中间截断（#288 最坏情况：40 个字、只在末尾几个字不同的序列名，在山脊图、斜率图里截尾后全都一样）。
// SVG 的 <text> 没有 text-overflow：量字宽，保留末尾几个字（同共用图例的 splitLabel），前面截成「…」。全名由调用方放进 <title>。
import { splitLabel } from '../lib/chart/chart-kit/chart-legend-model.ts'
import { measureText, truncateText } from '../lib/text-measure.ts'

export function truncateMiddle(label: string, font: string, room: number): string {
  if (measureText(label, font) <= room) return label
  const { tail } = splitLabel(label)
  if (tail === '') return truncateText(label, font, room)
  const head = label.slice(0, label.length - tail.length)
  return `${truncateText(head, font, Math.max(0, room - measureText(tail, font)))}${tail}`
}
