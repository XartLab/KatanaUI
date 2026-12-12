// SPDX-License-Identifier: MIT
// 消息气泡（#387，灵感 vibedesign.tips 的消息气泡材质与动效）：圆角矩形加贝塞尔尾巴合成一条外轮廓（lib/bubble-shape.ts），
// 实色、玻璃、描边三种材质共用这条轮廓（填充用 clip-path，描边用同一条 path）。出现时从尾尖弹出：transform-origin 就在尾尖，
// 写成动效描述（bubbleMotion）经驱动层（anime）解释执行：snappy 放大、hover 淡入，组内第 i 条晚 i 个 --stagger。连续消息（first / middle / last）尾巴一侧的圆角收小，只有最后一条带尾巴。
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  bubbleOutline,
  bubbleRadii,
  hasTail,
  outlinePath,
  popFrame,
  POP_FROM,
  TAIL_W,
  type BubblePosition,
  type BubbleSide,
} from '../../lib/bubble-shape.ts'
import { cn } from '../../lib/cn.ts'
import type { MotionDescription } from '../../lib/motion-driver/description.ts'
import { playDescription } from '../../lib/motion-driver/play.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'

export type MessageBubbleMaterial = 'solid' | 'glass' | 'outline'

export type MessageBubbleProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The message content: text, links, emoji or any inline node. */
  children: ReactNode
  /** start: the other party (tail bottom-left); end: you (tail bottom-right). */
  side?: BubbleSide
  /** solid fill, frosted glass, or a hairline outline. */
  material?: MessageBubbleMaterial
  /** Place inside a run of consecutive messages; joined corners shrink and only the last one has a tail. */
  position?: BubblePosition
  /** Draw the tail on single / last bubbles (default true). */
  tail?: boolean
  /** Pop in from the tail tip on mount (default true). Remount (change key) to replay. */
  appear?: boolean
  /** Stagger step inside a group: the pop starts index × --stagger later. */
  index?: number
  /** Draw one fixed frame of the pop (0–1) instead of playing: for docs and screenshots. */
  still?: number
}

/** transform-origin 写成 CSS：与 tailTip 同一个点（盒外 TAIL_W、贴底）。 */
export const tailOriginCss = (side: BubbleSide) =>
  side === 'start' ? `${-TAIL_W}px 100%` : `calc(100% + ${TAIL_W}px) 100%`

/** 弹出的动效描述：从尾尖（transform-origin）由 POP_FROM 放大到 1（snappy），不透明度先到（hover）；组内第 index 条晚 index 个 --stagger。 */
export const bubbleMotion = (index = 0): MotionDescription => ({
  version: 1,
  name: 'message-bubble',
  trigger: { kind: 'mount' },
  tracks: [
    { target: 'message-bubble', property: 'scale', from: POP_FROM, to: 1, curve: 'snappy', delay: index },
    { target: 'message-bubble', property: 'opacity', from: 0, to: 1, curve: 'hover', delay: index },
  ],
})

export function MessageBubble({
  children,
  side = 'start',
  material = 'solid',
  position = 'single',
  tail = true,
  appear = true,
  index = 0,
  still,
  className,
  style,
  ...rest
}: MessageBubbleProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const reduced = useMotionReduced()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // borderBoxSize 是小数且不受弹出时的 scale 影响；offsetWidth 取整会让尾尖与 transform-origin 差出亚像素。
    const observer = new ResizeObserver(([entry]) => {
      const size = entry?.borderBoxSize[0]
      if (size) setSize({ w: size.inlineSize, h: size.blockSize })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const appearing = appear && !reduced && still === undefined
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !appearing) return
    return playDescription(el, bubbleMotion(index)).stop
    // oxlint-disable-next-line react/exhaustive-deps -- 只在挂上时弹一次
  }, [appearing])

  const withTail = hasTail(position, tail)
  const radii = bubbleRadii(position, side)
  const { w, h } = size
  // 填充与描边的盒子两边各伸出 TAIL_W，轮廓整体右移 TAIL_W。
  const d = w > 0 && h > 0 ? outlinePath(bubbleOutline(w, h, radii, side, withTail), TAIL_W) : ''
  const frame = still === undefined ? null : popFrame(still)
  const vars = {
    '--k-bubble-radius': `${radii.tl}px ${radii.tr}px ${radii.br}px ${radii.bl}px`,
    transformOrigin: tailOriginCss(side),
    ...(frame ? { scale: String(frame.scale), opacity: frame.opacity } : null),
    ...style,
  } as CSSProperties

  return (
    <div
      {...rest}
      className={cn('k-bubble', className)}
      data-slot="message-bubble"
      data-side={side}
      data-material={material}
      data-position={position}
      data-appear={appearing ? '' : undefined}
      ref={ref}
      style={vars}
    >
      <div
        aria-hidden="true"
        className="k-bubble-fill"
        data-measured={d ? '' : undefined}
        style={d ? { clipPath: `path('${d}')` } : undefined}
      />
      {d && material !== 'solid' ? (
        <svg aria-hidden="true" className="k-bubble-line" viewBox={`0 0 ${w + 2 * TAIL_W} ${h}`}>
          <path d={d} />
        </svg>
      ) : null}
      <div className="k-bubble-body">{children}</div>
    </div>
  )
}
