// SPDX-License-Identifier: MIT
// 卡片删除的离场（#387，灵感 vibedesign.tips 的卡片删除四种离场）：一列带 key 的卡，某个 key 从 children 里消失时，
// 那张先按 variant 离场（缩小淡出、侧滑、折叠高度、碎裂成点阵），再把自己的高度连同下面的间距收到 0，邻居跟着往上补。
// 补位照文档站「设计决策 · 状态切换」的展开样板：先量出当前高度写成 px，再收到 0（--dur-exit / --ease-exit，与 Collapsible 收起同一条）；
// 卡面离场 --dur-exit，碎点飞散 --dur-gentle。离场帧与补位布局在 lib/card-exit-model.ts（单测守着总高度守恒）。减少动态效果时直接摘掉。
import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  exitFrame,
  exitPhases,
  exitTransform,
  shatterDots,
  type CardExitVariant,
  type ShatterDot,
} from '../../lib/card-exit-model.ts'
import { cn } from '../../lib/cn.ts'
import { cssSeconds } from '../../lib/css-duration.ts'
import { exit } from '../../lib/motion.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'

export type CardExitProps = {
  /** Keyed cards; remove one from the array to play its exit. */
  children: ReactNode
  /** How a removed card leaves: shrink, slide, collapse or shatter into dots. */
  variant?: CardExitVariant
  /** Vertical gap between cards (px). */
  gap?: number
  /** Called after a removed card has left and its neighbours closed the gap. */
  onExited?: (key: string) => void
  /** Hold one card at a fixed exit progress (0–1) instead of playing: for docs and screenshots. */
  still?: { itemKey: string; progress: number }
  /** Extra class on the list. */
  className?: string
}

type Item = { key: string; node: ReactElement; exiting: boolean }
/** Children.toArray 给显式 key 加了「.$」前缀，去掉换回调用方写的 key。 */
const ownKey = (node: ReactElement) => String(node.key).replace(/^\.\$/, '')
const MS_PER_SECOND = 1000
const DEFAULT_GAP = 8

/** 从开始离场到摘掉节点的秒数：卡面离场（折叠没有这一段）+ 收高；碎裂还要等碎点飞完。 */
function exitSeconds(el: Element, variant: CardExitVariant): number {
  const out = cssSeconds(el, '--dur-exit', exit.duration)
  if (variant === 'collapse') return out
  if (variant === 'shatter') return out + Math.max(out, cssSeconds(el, '--dur-gentle', exit.duration))
  return 2 * out
}

const signature = (list: readonly Item[]) => list.map((item) => `${item.key}${item.exiting ? '!' : ''}`).join('|')

/** 现在的 children，插回上一轮有、这一轮没有的卡（标成离场），位置跟在它原来的前一张后面。 */
function withLeaving(previous: readonly Item[], fresh: readonly Item[]): Item[] {
  const keys = new Set(fresh.map((item) => item.key))
  const items = [...fresh]
  previous.forEach((item, i) => {
    if (keys.has(item.key)) return
    const before = previous[i - 1]?.key
    const at = before === undefined ? 0 : items.findIndex((it) => it.key === before) + 1
    items.splice(at, 0, { ...item, exiting: true })
  })
  return items
}

export function CardExit({
  children,
  variant = 'shrink',
  gap = DEFAULT_GAP,
  onExited,
  still,
  className,
}: CardExitProps) {
  const reduced = useMotionReduced()
  const current = Children.toArray(children).filter(isValidElement)
  const fresh: Item[] = current.map((node) => ({ key: ownKey(node), node, exiting: false }))
  // 上一轮显示的列表存在 state 里（渲染期按「上一轮」推导，React 的写法）：不在 children 里的留下来做离场，摘掉由 drop 做。
  const [shown, setShown] = useState<Item[]>(fresh)
  const items = reduced ? fresh : withLeaving(shown, fresh)
  if (signature(items) !== signature(shown)) setShown(items)

  const drop = (key: string) => {
    setShown((prev) => prev.filter((item) => item.key !== key || !item.exiting))
    onExited?.(key)
  }

  return (
    <div
      className={cn('k-card-exit', className)}
      data-slot="card-exit"
      data-variant={variant}
      style={{ '--k-exit-gap': `${gap}px` } as CSSProperties}
    >
      {items.map((item) => (
        <Slot
          gap={gap}
          item={item}
          key={item.key}
          onDone={drop}
          still={still && still.itemKey === item.key ? still.progress : undefined}
          variant={variant}
        />
      ))}
    </div>
  )
}

function Slot({
  item,
  variant,
  gap,
  still,
  onDone,
}: {
  item: Item
  variant: CardExitVariant
  gap: number
  still: number | undefined
  onDone: (key: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const [dots, setDots] = useState<ShatterDot[]>([])
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  const exiting = item.exiting

  // 离场的第一帧：量出当前高度写成 px（收高从它开始），碎裂时按卡面大小切点。
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || height || !(exiting || still !== undefined)) return
    setHeight(el.offsetHeight)
    if (variant === 'shatter') setDots(shatterDots(el.offsetWidth, el.offsetHeight))
  }, [exiting, still, variant, height])

  // 写下高度之后再挂 data-collapsing，收高才有起点；到时候摘掉。
  useEffect(() => {
    const el = ref.current
    if (!el || !exiting || height === 0) return
    el.getBoundingClientRect()
    el.dataset.collapsing = ''
    const timer = window.setTimeout(() => done.current(item.key), exitSeconds(el, variant) * MS_PER_SECOND)
    return () => window.clearTimeout(timer)
  }, [exiting, height, item.key, variant])

  const p = still
  const phase = p === undefined ? null : exitPhases(variant, p)
  const frame = phase ? exitFrame(variant, phase.face) : null
  const style = {
    '--k-exit-to': exitTransform(exitFrame(variant, 1)),
    ...(exiting && height ? { height } : null),
    ...(phase && height ? { height: (1 - phase.collapse) * height, marginBlockEnd: -phase.collapse * gap } : null),
  } as CSSProperties

  return (
    <div
      className="k-card-exit-slot"
      data-exiting={exiting ? '' : undefined}
      data-still={p !== undefined ? '' : undefined}
      data-variant={variant}
      aria-disabled={exiting || p !== undefined || undefined}
      inert={exiting || undefined}
      ref={ref}
      style={style}
    >
      <div
        className="k-card-exit-body"
        style={frame ? { transform: exitTransform(frame), opacity: frame.opacity } : undefined}
      >
        {item.node}
      </div>
      {variant === 'shatter' && dots.length && (exiting || p !== undefined) ? (
        <div aria-hidden="true" className="k-card-exit-dots">
          {dots.map((dot, i) => (
            <span
              key={i}
              style={
                {
                  left: dot.x,
                  top: dot.y,
                  '--dx': `${dot.dx}px`,
                  '--dy': `${dot.dy}px`,
                  '--step': dot.step,
                  ...(p === undefined ? null : { translate: `${dot.dx * p}px ${dot.dy * p}px`, opacity: 1 - p }),
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
