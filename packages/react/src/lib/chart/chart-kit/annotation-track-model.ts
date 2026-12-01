// SPDX-License-Identifier: MIT
// 标注轨道的排布（#283，图表契约「标注轨道」，纯函数）：事件按轨分行；同一轨里同一时刻的事件合并成一个圆点并记个数；
// 有时长的事件是胶囊；最多显示 MAX_TRACKS 条轨，多的折叠成「+N」。规则不跟模式页「图上事件标记」打架：圆里写个数、100 条及以上写「99+」、不画底色、行高 18px。
// 分类色（#288）：事件可带 category（分类表的序号 i，从 0 起），颜色取 --series-{i+1}，第 7 类起与负数取 --series-other，同「图上事件标记」；
// 合并的圆点取条数最多的那类（并列取序号小的），里面不止一类时 mixed（外面加一圈 series-other 细环）。给了 category 就按分类上色，状态色（tone）退到读屏与悬停里不上色。
import type { Severity } from '../../severity.ts'

/** 最多显示几条轨（Dynatrace 的标注轨道上限，契约表定的 3）。 */
export const MAX_TRACKS = 3

/** 合并的圆点里最多写到 99，再多写「99+」（同模式页「图上事件标记」）。 */
export const COUNT_CAP = 99

export type AnnotationEvent = {
  key: string
  /** 发生的时刻（毫秒）。 */
  time: number
  /** 有这个且晚于 time：是时段（胶囊），否则是时刻（圆点）。 */
  end?: number
  /** 轨的键；不给归到「默认轨」。 */
  track?: string
  /** 文字由调用方写（悬停与读屏用；胶囊里也显示它）。 */
  label: string
  tone?: Severity
  /** 分类表的序号（从 0 起）：颜色取 --series-{category+1}，≥ 7 与负数取 --series-other。给了就按分类上色，不用 tone 的状态色。 */
  category?: number
}

/** 分类色有几种（series-1..7），再多折进 series-other（同 series-colors 与图例）。 */
export const CATEGORY_COLORS = 7

/** 分类色，按序号（写全名，主题自检能认出是 token）。 */
const CATEGORY_VARS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
] as const

/** 分类序号对应的颜色。 */
export const categoryColor = (category: number): string =>
  Number.isInteger(category) && category >= 0 && category < CATEGORY_COLORS
    ? CATEGORY_VARS[category]!
    : 'var(--series-other)'

/** 几个事件合起来取哪一类：条数最多的那类，并列取序号小的；都没有分类是 undefined。 */
export function dominantCategory(categories: readonly (number | undefined)[]): number | undefined {
  const counts = new Map<number, number>()
  for (const category of categories) if (category !== undefined) counts.set(category, (counts.get(category) ?? 0) + 1)
  let best: number | undefined
  for (const [category, count] of counts)
    if (best === undefined || count > counts.get(best)! || (count === counts.get(best)! && category < best))
      best = category
  return best
}

export type AnnotationTrackInfo = { key: string; label: string }

export type AnnotationDot = {
  type: 'dot'
  /** 同一时刻的几个事件；length 就是圆点上的个数。 */
  keys: readonly string[]
  labels: readonly string[]
  time: number
  /** 横向位置占整宽的比例，0..1。 */
  at: number
  tone: Severity
  /** 合并后的分类（dominantCategory）；没有分类是 undefined。 */
  category?: number
  /** 合并进来的事件不止一类（外面加一圈 series-other 细环）。 */
  mixed?: boolean
}

export type AnnotationCapsule = {
  type: 'capsule'
  key: string
  label: string
  time: number
  end: number
  /** 起止位置占整宽的比例，已裁到 0..1。 */
  from: number
  to: number
  tone: Severity
  category?: number
}

export type AnnotationLane = {
  key: string
  label: string
  items: readonly (AnnotationDot | AnnotationCapsule)[]
}

export type AnnotationLayout = {
  /** 显示的轨（最多 MAX_TRACKS 条，展开时全部）。 */
  shown: readonly AnnotationLane[]
  /** 被折叠的轨。 */
  hidden: readonly AnnotationLane[]
}

const RANK: Record<Severity, number> = { neutral: 0, ok: 1, warn: 2, danger: 3 }
/** 合并时取最重的状态色。 */
export const worstTone = (tones: readonly Severity[]): Severity =>
  tones.reduce<Severity>((worst, tone) => (RANK[tone] > RANK[worst] ? tone : worst), 'neutral')

/** 圆点上写的字：不超过 99 写数，超过写「99+」。 */
export const countText = (count: number): string => (count > COUNT_CAP ? `${COUNT_CAP}+` : String(count))

/**
 * 排布。domain 是横轴的起止时刻；落在 domain 外面的时刻不画，时段裁到 domain 里（整个在外面的不画）。
 * tracks 给了就按它的次序与名字；事件里出现 tracks 没有的键，按首次出现的次序接在后面（名字用键本身），不丢事件。
 * 没有事件的轨（tracks 里写了但没有可见事件）不占行。
 */
export function layoutAnnotations(
  events: readonly AnnotationEvent[],
  domain: readonly [number, number],
  {
    tracks = [],
    expanded = false,
    maxTracks = MAX_TRACKS,
  }: { tracks?: readonly AnnotationTrackInfo[]; expanded?: boolean; maxTracks?: number } = {},
): AnnotationLayout {
  const [start, end] = domain
  const span = end - start
  const ratio = (time: number) => (span > 0 ? (time - start) / span : 0.5)
  const order = new Map<string, string>(tracks.map((track) => [track.key, track.label]))
  const byTrack = new Map<string, AnnotationEvent[]>(tracks.map((track) => [track.key, []]))
  for (const event of events) {
    if (!Number.isFinite(event.time)) continue
    const key = event.track ?? ''
    if (!byTrack.has(key)) {
      byTrack.set(key, [])
      order.set(key, key)
    }
    byTrack.get(key)!.push(event)
  }
  const lanes: AnnotationLane[] = []
  for (const [key, list] of byTrack) {
    const dots = new Map<number, AnnotationEvent[]>()
    const capsules: AnnotationCapsule[] = []
    for (const event of list) {
      if (event.end !== undefined && Number.isFinite(event.end) && event.end > event.time) {
        if (event.end < start || event.time > end) continue
        capsules.push({
          type: 'capsule',
          key: event.key,
          label: event.label,
          time: event.time,
          end: event.end,
          from: Math.max(0, ratio(event.time)),
          to: Math.min(1, ratio(event.end)),
          tone: event.tone ?? 'neutral',
          ...(event.category === undefined ? {} : { category: event.category }),
        })
      } else {
        if (event.time < start || event.time > end) continue
        const same = dots.get(event.time)
        if (same) same.push(event)
        else dots.set(event.time, [event])
      }
    }
    const dotItems: AnnotationDot[] = [...dots].map(([time, group]) => {
      const categories = group.map((event) => event.category)
      const category = dominantCategory(categories)
      const kinds = new Set(categories.filter((value) => value !== undefined))
      return {
        type: 'dot',
        keys: group.map((event) => event.key),
        labels: group.map((event) => event.label),
        time,
        at: ratio(time),
        tone: worstTone(group.map((event) => event.tone ?? 'neutral')),
        ...(category === undefined ? {} : { category }),
        ...(kinds.size > 1 ? { mixed: true } : {}),
      }
    })
    const items = [...capsules, ...dotItems].toSorted((a, b) => a.time - b.time)
    if (items.length > 0) lanes.push({ key, label: order.get(key) ?? key, items })
  }
  const limit = expanded ? lanes.length : Math.max(0, maxTracks)
  return { shown: lanes.slice(0, limit), hidden: lanes.slice(limit) }
}
