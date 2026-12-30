// SPDX-License-Identifier: MIT
// 图例的纯逻辑（图表契约「图例」，XartLab/KatanaUI#281 模块 A）：折进「其他」、点一项显隐、Alt 加点只看这一项、名字的中间截断。
// 颜色不在这里分配：调用方用 series-colors.assignSeries 按完整列表分配，图例只收 color。所以隐藏后其余序列不重新上色。
// 隐去的序列用键的列表表示（hidden），始终按完整列表的次序给出，同一状态只有一种写法，好比对。

/** 有名字的序列最多这么多条，再多的折进「其他」。dataviz.md §2：series-1..7 固定顺序，第 8 个起折进「其他」（与 series-colors 的 SERIES 长度一致）。 */
export const LEGEND_MAX_ITEMS = 7

/** 名字的中间截断：保留末尾这么多个字（按字形算），前面的放不下才省略。Dynatrace 的图例默认中间截断（TimeseriesChart 页，2026-12-02 读）；8 个字形没有出处，待定。 */
export const LEGEND_TAIL_CHARS = 8

/**
 * position=auto 时，图例容器至少这么宽（px）才放右侧，窄了移到下方。Dynatrace 页只写「宽度变窄时移到下方」，没给数（2026-12-02 读），这个数是我们定的。
 * #289 在文档站「真实面板宽度」里按 240 / 360 / 480 / 680 / 1280 五种面板看过：右侧图例最窄 180px（LEGEND_RIGHT_MIN_PX），加 8px 间隔，
 * 绘图区还要放下十二个月份字（每个约 28px，共约 336px）才不叠——336 + 180 + 8 ≈ 524，取到 8 的倍数 560。
 * 原来的 480 在 40 个字的名字下只给绘图区留 292px，月份字挤在一起、定宽高比的散点字缩到一半不到。样式表 theme/chart-legend.css 的容器查询写同一个数，单测对账。
 */
export const LEGEND_RIGHT_MIN_WIDTH = 560

/**
 * 图例放右侧时至少这么宽（px），最多占容器的 25%（Dynatrace 的默认占比）。#289 在五种面板宽度里看过：180px 放得下色块、末尾 8 个字形与前面十来个字，
 * 「multi-factor-…300-v01m」这种只差末尾的名字分得开；再窄只剩末尾，分不出是哪一组策略。样式表 theme/chart-legend.css 写同一个数，单测对账。
 */
export const LEGEND_RIGHT_MIN_PX = 180

export type LegendItem = {
  key: string
  label: string
  /** CSS 颜色（按完整列表分配的 series 色）。 */
  color: string
  /** 图上被强调的那一条（如季节性图的当年，线也更粗）：图例里名字加粗，跟图对得上。 */
  emphasis?: boolean
  /** 这一项色块的形状，覆盖 ChartLegend 的 swatch（如 MAE/MFE 散点赢是圆、亏是方）。 */
  swatch?: 'line' | 'dash' | 'square' | 'dot'
  /** 名字右边的读数（环形图的数与占比）：不截断、等宽数字，读屏名里接在名字后面。 */
  value?: string
}

/** 图例里的一项：一条序列，或折在一起的「其他」。keys 是它管着的序列键。 */
export type LegendEntry = {
  id: string
  /** 'other' 是折叠项。 */
  kind: 'series' | 'other'
  label: string
  color: string
  keys: readonly string[]
  /** 被强调的序列（见 LegendItem.emphasis）；折叠项没有。 */
  emphasis?: boolean
  /** 折叠项里各序列的名字，给提示用；普通项没有。 */
  members?: readonly string[]
  /** 「其他」点开以后，原本折在里面的序列项（排在折叠项后面）。 */
  folded?: boolean
}

/** 折叠项的色：series-other，与 assignSeries 给第 8 条起的颜色一致。 */
export const LEGEND_OTHER_COLOR = 'var(--series-other)'
export const LEGEND_OTHER_ID = '__other__'

/**
 * 超过 max 条时，前 max 条各占一项，其余折成一项「其他」。没给 otherLabel（调用方没给文字）就不折：包里不带语言。
 * otherLabel(count) 写折叠项的名字，如「其他（13）」。
 */
export function foldLegend(
  items: readonly LegendItem[],
  max: number = LEGEND_MAX_ITEMS,
  otherLabel?: (count: number) => string,
): LegendEntry[] {
  const single = (item: LegendItem): LegendEntry => ({
    id: item.key,
    kind: 'series',
    label: item.label,
    color: item.color,
    keys: [item.key],
    emphasis: item.emphasis,
  })
  if (items.length <= max || otherLabel === undefined) return items.map(single)
  const rest = items.slice(max)
  return [
    ...items.slice(0, max).map(single),
    {
      id: LEGEND_OTHER_ID,
      kind: 'other',
      label: otherLabel(rest.length),
      color: LEGEND_OTHER_COLOR,
      keys: rest.map((item) => item.key),
      members: rest.map((item) => item.label),
    },
  ]
}

/**
 * 「其他」点开时的项：前 max 条、折叠项本身（留在原位，再点收回），后面跟着被折的每一条，各是一个普通项（可单独显隐、Alt 加点或长按只看它）。
 * 没点开或不需要折时等于 foldLegend。
 */
export function expandLegend(
  items: readonly LegendItem[],
  max: number = LEGEND_MAX_ITEMS,
  otherLabel?: (count: number) => string,
  expanded = false,
): LegendEntry[] {
  const entries = foldLegend(items, max, otherLabel)
  if (!expanded || entries.at(-1)?.kind !== 'other') return entries
  return [
    ...entries,
    ...items.slice(max).map((item): LegendEntry => ({
      id: item.key,
      kind: 'series',
      label: item.label,
      color: item.color,
      keys: [item.key],
      emphasis: item.emphasis,
      folded: true,
    })),
  ]
}

/**
 * 触屏上「只看这一项」：按住这么久（毫秒）算长按，等于键鼠的 Alt 加点。取 Android ViewConfiguration 的长按超时 500ms，
 * 也是 iOS UILongPressGestureRecognizer 的 minimumPressDuration 默认 0.5s。只认触屏与笔（pointerType 不是 mouse），鼠标照旧用 Alt 加点。
 */
export const LEGEND_LONG_PRESS_MS = 500
/** 按住期间手指移动超过这么多 px 就不算长按（当成滚动或拖动）。取 iOS UILongPressGestureRecognizer 的 allowableMovement 默认 10pt。 */
export const LEGEND_LONG_PRESS_SLOP = 10

/** 一项现在的状态：管着的序列全显示是 on，全隐去是 off，一半一半（外面直接改了 hidden）是 mixed。 */
export function entryState(entry: Pick<LegendEntry, 'keys'>, hidden: readonly string[]): 'on' | 'off' | 'mixed' {
  const off = entry.keys.filter((key) => hidden.includes(key)).length
  return off === 0 ? 'on' : off === entry.keys.length ? 'off' : 'mixed'
}

const inOrder = (all: readonly string[], keep: (key: string) => boolean) => all.filter(keep)

/** 点一项：全显示就隐去它管着的序列，否则（隐去或一半一半）全部显示出来。返回新的 hidden（按 all 的次序）。 */
export function toggleEntry(all: readonly string[], hidden: readonly string[], keys: readonly string[]): string[] {
  const allVisible = keys.every((key) => !hidden.includes(key))
  return inOrder(all, (key) => (keys.includes(key) ? allVisible : hidden.includes(key)))
}

/** Alt 加点：只看这一项（别的全隐去）；已经只剩这一项时再 Alt 加点，全部显示回来。 */
export function soloEntry(all: readonly string[], hidden: readonly string[], keys: readonly string[]): string[] {
  const onlyThese = all.every((key) => (keys.includes(key) ? !hidden.includes(key) : hidden.includes(key)))
  return onlyThese ? [] : inOrder(all, (key) => !keys.includes(key))
}

/** 名字拆成「头、尾」两段做中间截断：尾巴保留 tail 个字形，头放不下时 CSS 给省略号。名字不够长（头为空）就不拆。 */
export function splitLabel(label: string, tail: number = LEGEND_TAIL_CHARS): { head: string; tail: string } {
  const graphemes =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(label), (part) => part.segment)
      : Array.from(label)
  // 至少让头比尾长一点才有拆的意义；短名字整段放头里，由 CSS 在末尾省略。
  if (graphemes.length <= tail * 2) return { head: label, tail: '' }
  return { head: graphemes.slice(0, -tail).join(''), tail: graphemes.slice(-tail).join('') }
}
