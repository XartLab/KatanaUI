// SPDX-License-Identifier: MIT
// 标注轨道（#283，图表契约「标注轨道」；规则取自 Dynatrace Strato 数据可视化规范的标注轨道一节，2026-12-02 读，只取规则）：绘图区下方的事件轨，一轨一行。
// 时刻是圆点、时段是胶囊；同一轨里同一时刻的事件合并成一个圆点并显示个数（≥100 写「99+」）；最多显示 3 条轨，多的折叠成「+N」，点它展开。
// 规则与文档站模式页「图上事件标记」（#270）一致：行高 18px、圆里写个数、不画底色；那一页是 K 线图上按交易日聚合的新闻带（一条轨），这里是通用的多轨版。
// 分类色（#288）：事件带 category 时按分类上色（--series-{i+1}，同「图上事件标记」），合并的圆点不止一类时外面一圈 series-other 细环；不带的照旧用状态色。
// 位置（#288）：放进图的绘图区与横轴之间（EquityCurve 的 annotations）；单独用时放在图下方。
// 文字全由调用方传（label、轨名、+N 的写法），包里不带语言。横向位置按 domain（起止时刻）线性摆，放在与绘图区同宽的容器里（左侧留白 --k-plot-gutter 对齐）。
// 样式在 theme/annotation-track.css；排布是纯函数（annotation-track-model.ts）。
import { useState, type CSSProperties } from 'react'
import { cn } from '../../cn.ts'
import {
  categoryColor,
  countText,
  layoutAnnotations,
  type AnnotationCapsule,
  type AnnotationDot,
  type AnnotationEvent,
  type AnnotationLane,
  type AnnotationTrackInfo,
} from './annotation-track-model.ts'

/** 悬停提示里最多列几条，多的写「+N」。 */
const TITLE_MAX = 6

export type AnnotationTrackProps = {
  events: readonly AnnotationEvent[]
  /** 横轴的起止时刻（毫秒），与上面那张图的一致。 */
  domain: readonly [number, number]
  /** 轨的次序与名字；不给就按事件里首次出现的次序、名字用键。 */
  tracks?: readonly AnnotationTrackInfo[]
  /** 整个轨道的读屏名。 */
  label: string
  /** 折叠的轨数写成什么字；默认「+N」。 */
  moreLabel?: (hidden: number) => string
  /** 展开后收起钮的字；默认「−」。 */
  lessLabel?: string
  defaultExpanded?: boolean
  /** 点圆点或胶囊：拿到这个标记里全部事件的键（合并的圆点是几个）。给了才可点。 */
  onSelect?: (keys: readonly string[]) => void
  className?: string
}

const titleOf = (labels: readonly string[]) =>
  labels.length <= TITLE_MAX
    ? labels.join('\n')
    : `${labels.slice(0, TITLE_MAX).join('\n')}\n+${labels.length - TITLE_MAX}`

/** 有分类时把分类色写进 --k-ann-cat（样式表按 data-category 用它）。 */
const categoryStyle = (category: number | undefined): CSSProperties =>
  category === undefined ? {} : { ['--k-ann-cat' as string]: categoryColor(category) }

function Dot({ item, onSelect }: { item: AnnotationDot; onSelect?: (keys: readonly string[]) => void }) {
  const count = item.keys.length
  const text = item.labels.join(' · ')
  return (
    <li
      className="k-ann-item k-ann-dot"
      data-slot="annotation-dot"
      data-tone={item.tone}
      data-category={item.category}
      data-mixed={item.mixed ? '' : undefined}
      data-count={count > 1 ? count : undefined}
      style={{ left: `${item.at * 100}%`, ...categoryStyle(item.category) }}
      title={titleOf(item.labels)}
      aria-label={text}
    >
      {count > 1 ? countText(count) : null}
      {onSelect && <HitButton label={text} onClick={() => onSelect(item.keys)} />}
    </li>
  )
}

function Capsule({ item, onSelect }: { item: AnnotationCapsule; onSelect?: (keys: readonly string[]) => void }) {
  return (
    <li
      className="k-ann-item k-ann-capsule"
      data-slot="annotation-capsule"
      data-tone={item.tone}
      data-category={item.category}
      style={{
        left: `${item.from * 100}%`,
        width: `${(item.to - item.from) * 100}%`,
        ...categoryStyle(item.category),
      }}
      title={item.label}
      aria-label={item.label}
    >
      <span className="k-ann-text">{item.label}</span>
      {onSelect && <HitButton label={item.label} onClick={() => onSelect([item.key])} />}
    </li>
  )
}

/** 透明的按钮铺满标记（圆点比 44px 小得多，往外多留 4px 好点）。 */
function HitButton({ label, onClick }: { label: string; onClick: () => void }) {
  const style: CSSProperties = {
    position: 'absolute',
    inset: -4,
    border: 0,
    padding: 0,
    background: 'transparent',
    cursor: 'pointer',
  }
  return (
    <button /* motion-ok: 覆盖在标注上的透明点击区，只包一层的 invisible 覆盖按钮 */
      type="button"
      className="k-ann-hit"
      aria-label={label}
      style={style}
      onClick={onClick}
    />
  )
}

function Lane({
  lane,
  label,
  onSelect,
}: {
  lane: AnnotationLane
  label: string
  onSelect?: (keys: readonly string[]) => void
}) {
  return (
    <div className="k-ann-lane" data-slot="annotation-lane" data-track={lane.key}>
      <span className="k-ann-name" title={lane.label}>
        {lane.label}
      </span>
      <ul className="k-ann-plot" aria-label={`${label} · ${lane.label}`}>
        {lane.items.map((item) =>
          item.type === 'dot' ? (
            <Dot key={`d${item.time}`} item={item} onSelect={onSelect} />
          ) : (
            <Capsule key={`c${item.key}`} item={item} onSelect={onSelect} />
          ),
        )}
      </ul>
    </div>
  )
}

export function AnnotationTrack({
  events,
  domain,
  tracks,
  label,
  moreLabel = (hidden) => `+${hidden}`,
  lessLabel = '−',
  defaultExpanded = false,
  onSelect,
  className,
}: AnnotationTrackProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const all = layoutAnnotations(events, domain, { tracks, expanded: true }).shown
  const folded = layoutAnnotations(events, domain, { tracks }).shown
  const shown = expanded ? all : folded
  const overflow = all.length - folded.length
  const hidden = all.slice(folded.length)
  if (shown.length === 0) return null
  return (
    <div
      className={cn('k-ann', className)}
      data-slot="annotation-track"
      role="group"
      aria-label={label}
      data-expanded={expanded ? '' : undefined}
    >
      {shown.map((lane) => (
        <Lane key={lane.key} lane={lane} label={label} onSelect={onSelect} />
      ))}
      {overflow > 0 && (
        <button
          type="button"
          className="k-ann-more k-press-flat"
          data-slot="annotation-more"
          aria-expanded={expanded}
          title={hidden.map((lane) => lane.label).join(' · ') || undefined}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? lessLabel : moreLabel(overflow)}
        </button>
      )}
    </div>
  )
}
