// SPDX-License-Identifier: MIT
// 全息盘口深度 HoloDepth（#371）：把一串 L2 快照（新的在后）排成 2.5D 的全息线框盘口书——x 是档位、y 是累计量、z 是时间，投在一座投影台上；
// 指针在件上移动时相机在小范围里绕物体转（yaw、pitch 各有上限，settle 弹簧跟手），三层 HUD 卡按「深度 × 指针偏移」反向平移，最近一层虚焦；
// 指针离开回到正中。数据进来就重画（给什么画什么，不内置数据源）。展示件：首页、大屏、营销页用，不放进盯盘界面。
// 改自 XartLab/design-pipeline examples/computed-sheets-kit/build/holo-depth.cjs（青色）与 holo-space.cjs（琥珀、太空底）：
// 那两份是 1920×1080 的静态 SVG 生成器；投影数学与画法搬进 holo-depth-model.ts（纯函数），这里只负责画。
// 相对原件：尺寸跟随容器（ResizeObserver），只在数据、相机或尺寸变化时重算路径；HUD 卡是 HTML（可读、可选中），视差只动 transform；
// 颜色全走 --k-holo-* characteristics；装饰循环（扫描线、闪烁、底座旋转）的周期是 --dur-spin 的倍数，减少动态效果时由 --k-motion 停下；
// 发光层用 <use> 复用同一份几何（原件把整套路径复制三遍）；字体用我们的 --font-mono（原件 Michroma / IBM Plex Mono，不随包带）。
// #373：HUD 部件抽成了公开的 HUD 套件（../hud/）。这里用它们拼：根是 HudStage（指针 → settle 弹簧，相机跟 useHudParallax 转），
// 四张卡是 HudLayer + HudPanel + HudReadout，LAST 与墙的引线是 HudCalloutMark，底座是 HudRingsMark，扫描线与扫光是 HudScan，闪烁是 .k-hud-flicker。外观不变。
import { cn } from '../../lib/cn.ts'
import { useMotionValueEvent } from 'motion/react'
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { HudCalloutMark } from '../hud/hud-callout.tsx'
import { HudPanel, HudReadout, type HudReadoutRow } from '../hud/hud-panel.tsx'
import { HudRingsMark } from '../hud/hud-rings.tsx'
import { HudScan } from '../hud/hud-scan.tsx'
import { HudLayer, HudStage, useHudParallax } from '../hud/hud-stage.tsx'
import {
  BASE_CAMERA,
  bookTotals,
  buildScene,
  HUD_DEPTHS,
  parallaxCamera,
  prepareBook,
  sizeOf,
  type HoloCamera,
  type HoloDepthSnapshot,
  type HoloDepthWall,
  type HoloScene,
  type HoloViewport,
  viewportScale as viewportScaleOf,
} from './holo-depth-model.ts'

export type { HoloDepthSnapshot, HoloDepthWall } from './holo-depth-model.ts'

export type HoloDepthTone = 'cyan' | 'amber'

/** Every visible string. The package ships no language: pass them all. 件里的文字都由调用方传。 */
export type HoloDepthLabels = {
  /** Title in the top-left corner, e.g. `HOLO · DEPTH`. Also the accessible name. 左上角标题，也是读屏名。 */
  title: string
  /** Badge before the note, e.g. `SIM`. Omit for real data. 说明前的标记（模拟数据用），真实数据不传。 */
  simBadge?: string
  /** Note under the title, e.g. `SIMULATED BOOK · NOT MARKET DATA`. 标题下的一行说明。 */
  note?: string
  /** Book card title. 盘口卡标题。 */
  book: string
  bidSize: string
  askSize: string
  imbalance: string
  mid: string
  /** Depth card title and rows. 深度卡标题与读数名。 */
  depth: string
  levels: string
  snapshots: string
  wall: string
  /** Far card title, shown only with `feed` rows. 远处那张卡的标题（给了 feed 才出）。 */
  feed?: string
  /** Near (defocused) card: the most recent mids. 近处虚焦卡：最近几刻的中间价。 */
  tape: string
  /** Callout before the latest mid, e.g. `LAST`. 最新中间价引线前的字。 */
  last: string
  /** Shown instead of the hologram when there is nothing to draw. 画不出来时的说明。 */
  empty: string
}

export interface HoloDepthProps {
  /** L2 snapshots, oldest first. Each has a mid price and per-level sizes (not cumulative). 快照，新的在后。 */
  snapshots: readonly HoloDepthSnapshot[]
  /** Levels drawn on each side (capped at 50). 每侧画几档（最多 50）。 */
  levels: number
  /** Levels to highlight as translucent prisms; the first one with a label gets a callout. 高亮成棱柱墙的档位。 */
  walls?: readonly HoloDepthWall[]
  /** Rows for the far card (e.g. source, messages per second); omit to leave the far layer empty. 远处那张卡的读数（数据源、消息速率之类），不给就不出这张卡。 */
  feed?: readonly (readonly [string, string])[]
  /** Instrument shown in the book card title. 品种，写在盘口卡标题里。 */
  symbol?: string
  /** Every visible string (title, HUD readouts, empty state); required, the package carries no language. 件里的全部文字。 */
  labels: HoloDepthLabels
  /** Colour scheme. 色调：青（默认）或琥珀。 */
  tone?: HoloDepthTone
  /** Backdrop behind the projector: a lab floor, or deep space with a planet limb. Defaults to lab for cyan, space for amber. 底：实验台或太空。 */
  backdrop?: 'lab' | 'space'
  /** Price formatter for the HUD and the LAST callout. Default: 2 decimals. 价格的写法。 */
  formatPrice?: (value: number) => string
  /** Size formatter for the HUD. Default: rounded integer. 量的写法。 */
  formatSize?: (value: number) => string
  /** Extra classes for the root. The root is 100% wide with a 16:9 aspect ratio; override either here. */
  className?: string
}

/** 发光层按 1/3 分辨率画再放大：两层高斯模糊是最贵的一步，糊的东西降分辨率看不出来。 */
const GLOW_DOWNSCALE = 3

const defaultPrice = (value: number) => (Number.isFinite(value) ? value.toFixed(2) : '—')
const defaultSize = (value: number) => (Number.isFinite(value) ? String(Math.round(value)) : '—')
const NO_WALLS: readonly HoloDepthWall[] = []

// 原件里的固定装饰：粒子（rng 种子 2）与琥珀版的星空（种子 77），用原件同一个 Lehmer 生成器，按画布比例存，尺寸变了只缩放。
const lehmer = (seed: number) => {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}
const PARTICLES = (() => {
  const rng = lehmer(2)
  return Array.from({ length: 160 }, () => {
    const z = rng()
    return { fx: rng(), fy: rng(), r: 0.5 + z * z * 4, opacity: 0.15 + 0.45 * rng(), soft: z > 0.7 }
  })
})()
const STARS = (() => {
  const rng = lehmer(77)
  return Array.from({ length: 420 }, () => {
    const fx = rng()
    const fy = rng()
    const b = rng()
    return { fx, fy, r: 0.3 + b * b * 1.6, opacity: 0.2 + 0.8 * b * b }
  })
})()

/** 一张 HUD 卡：HudLayer 吃视差的 transform，HudPanel 斜切与切角框，HudReadout 是读数。memo：相机每帧变时它不用重渲染（位移走 motion value）。 */
const HoloCard = memo(function HoloCard({
  depth,
  place,
  skew,
  title,
  rows,
}: {
  depth: keyof typeof HUD_DEPTHS
  place: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  skew: number
  title: string
  rows: readonly HudReadoutRow[]
}) {
  return (
    <HudLayer
      className="k-holo-hud"
      data-depth={depth}
      data-place={place}
      data-slot="holo-depth-hud"
      depth={HUD_DEPTHS[depth]}
    >
      <HudPanel skew={skew} title={title}>
        <HudReadout rows={rows} />
      </HudPanel>
    </HudLayer>
  )
})

/** 太空底：星、行星边缘与条带、光环（holo-space.cjs，去掉了原件的小行星船与排线阴影）。 */
function SpaceBackdrop({ viewport, scale, clipId }: { viewport: HoloViewport; scale: number; clipId: string }) {
  const { width, height } = viewport
  const gx = width * (-380 / 1920)
  const gy = height * (1500 / 1080)
  const gr = 1100 * scale
  const bands = []
  for (let k = 0; k < 40; k += 1) {
    const y = gy - gr + k * 33 * scale + Math.sin(k) * 6 * scale
    bands.push(
      <path
        key={k}
        className="hd-band"
        d={`M${gx - gr},${y} C${gx},${y - 24 * scale} ${gx + gr / 2},${y + 18 * scale} ${gx + gr},${y}`}
        strokeOpacity={0.25 + ((k * 37) % 50) / 100}
        strokeWidth={0.6 + ((k * 13) % 20) / 10}
      />,
    )
  }
  return (
    <g aria-hidden="true" opacity={0.95}>
      {STARS.map((s, i) => (
        <circle key={i} className="hd-dot" cx={s.fx * width} cy={s.fy * height} r={s.r} opacity={s.opacity} />
      ))}
      <clipPath id={clipId}>
        <circle cx={gx} cy={gy} r={gr} />
      </clipPath>
      <circle className="hd-planet" cx={gx} cy={gy} r={gr} strokeWidth={3} strokeOpacity={0.9} />
      <g clipPath={`url(#${clipId})`}>{bands}</g>
      <circle className="hd-stroke" cx={gx} cy={gy} r={gr + 10 * scale} strokeWidth={18 * scale} strokeOpacity={0.12} />
      <ellipse
        className="hd-stroke"
        cx={gx + 120 * scale}
        cy={gy - 160 * scale}
        rx={gr * 1.55}
        ry={190 * scale}
        strokeOpacity={0.35}
        strokeWidth={2}
        transform={`rotate(-14 ${gx} ${gy})`}
      />
    </g>
  )
}

/** 全息体本身（帘线、肋线、价格线、底座、刻度轴）：只画一份，放在发光层的 defs 里；宽光晕、柔光、芯、色差残影都是引用它的 <use>。 */
function Hologram({ scene, curtainsId }: { scene: HoloScene; curtainsId: string }) {
  return (
    <>
      <HudRingsMark geometry={{ rings: scene.rings, ticks: scene.ticks, spin: scene.spinRing }} part="static" />
      <g id={curtainsId}>
        {scene.curtains.map((c, i) => (
          <path key={i} className="hd-stroke" d={c.d} strokeOpacity={c.opacity} strokeWidth={c.bold ? 1.6 : 0.9} />
        ))}
      </g>
      <path className="hd-stroke" d={scene.ribs} strokeOpacity={0.28} strokeWidth={0.7} />
      <path className="hd-ink" d={scene.price} strokeWidth={2.4} />
      <path className="hd-stroke" d={scene.axisLine} strokeOpacity={0.6} />
      <path className="hd-stroke" d={scene.axisTicks} />
      <path className="hd-wall" d={scene.wallFaces} strokeWidth={0.8} />
      <path className="hd-wall-stem" d={scene.wallStems} />
    </>
  )
}

/** 投影台下的一切（底、线框、粒子、扫描线、标题、HUD 卡）。在 HudStage 里面：相机跟 useHudParallax 的弹簧转。 */
function HoloBody({
  snapshots,
  levels,
  walls,
  feed,
  symbol,
  labels,
  tone,
  backdrop,
  formatPrice,
  formatSize,
  viewport,
}: Required<Pick<HoloDepthProps, 'walls' | 'tone' | 'formatPrice' | 'formatSize'>> &
  Omit<HoloDepthProps, 'walls' | 'tone' | 'formatPrice' | 'formatSize' | 'className'> & { viewport: HoloViewport }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ids = {
    core: `hd-core-${uid}`,
    curtains: `hd-curtains-${uid}`,
    wide: `hd-wide-${uid}`,
    soft: `hd-soft-${uid}`,
    blur: `hd-blur-${uid}`,
    beam: `hd-beam-${uid}`,
    planet: `hd-planet-${uid}`,
  }

  // 舞台的指针（settle 弹簧后）→ 相机。相机变了才重算路径，同一帧里的多次变化合成一次。
  const { x: springX, y: springY } = useHudParallax()
  const [camera, setCamera] = useState<HoloCamera>(BASE_CAMERA)
  const frame = useRef(0)
  const syncCamera = useCallback(() => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const next = parallaxCamera({ x: springX.get(), y: springY.get() })
      setCamera((prev) => (prev.yaw === next.yaw && prev.pitch === next.pitch ? prev : next))
    })
  }, [springX, springY])
  useMotionValueEvent(springX, 'change', syncCamera)
  useMotionValueEvent(springY, 'change', syncCamera)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const book = useMemo(() => prepareBook(snapshots, levels), [snapshots, levels])
  const scene = useMemo(() => buildScene(book, walls, camera, viewport), [book, walls, camera, viewport])
  const totals = useMemo(() => bookTotals(book), [book])

  const scale = scene?.scale ?? viewportScaleOf(viewport)
  // LAST 落点的圈与引线随尺寸缩，但不小于 0.6 倍（小容器里还认得出是个圈）。
  const ring = Math.max(0.6, scale * 1.4)
  const wallLabel = walls.find((w) => w.label)?.label
  const firstWall = walls[0]
  // HUD 的读数只跟数据走：记住，相机每帧变时卡不重渲染。
  const rows = useMemo(
    () => ({
      book: [
        [labels.bidSize, formatSize(totals.bid)],
        [labels.askSize, formatSize(totals.ask)],
        [labels.imbalance, totals.imbalance === null ? '—' : totals.imbalance.toFixed(2)],
        [labels.mid, totals.mid === null ? '—' : formatPrice(totals.mid)],
      ] as const,
      depth: [
        [labels.levels, `${book.levels} × 2`],
        [labels.snapshots, String(book.snapshots.length)],
        [labels.wall, firstWall ? `L${Math.floor(firstWall.level)}` : '—'],
      ] as const,
      tape: book.snapshots
        .slice(-4)
        .toReversed()
        .map((s) => [formatPrice(s.mid), `× ${formatSize(sizeOf(s.bid[0]) + sizeOf(s.ask[0]))}`] as const),
    }),
    [labels, totals, book, firstWall, formatPrice, formatSize],
  )
  const space = (backdrop ?? (tone === 'amber' ? 'space' : 'lab')) === 'space'
  const lastLabel = `${labels.last} ${totals.mid === null ? '—' : formatPrice(totals.mid)}`

  // 不随相机变的两层（太空底、粒子）单独记住：指针动时不重建这几百个节点。
  const backdropLayer = useMemo(
    () => (
      <svg aria-hidden="true" className="k-holo-svg" height={viewport.height} width={viewport.width}>
        {space && viewport.width > 0 ? <SpaceBackdrop clipId={ids.planet} scale={scale} viewport={viewport} /> : null}
      </svg>
    ),
    [space, viewport, scale, ids.planet],
  )
  const particleLayer = useMemo(
    () => (
      <svg aria-hidden="true" className="k-holo-svg" height={viewport.height} width={viewport.width}>
        <defs>
          <filter id={ids.blur} height="140%" width="140%" x="-20%" y="-20%">
            <feGaussianBlur stdDeviation={2} />
          </filter>
        </defs>
        {viewport.width > 0
          ? PARTICLES.map((p, i) => (
              <circle
                key={i}
                className="hd-fill"
                cx={p.fx * viewport.width}
                cy={p.fy * viewport.height}
                filter={p.soft ? `url(#${ids.blur})` : undefined}
                opacity={p.opacity}
                r={p.r * Math.max(0.5, scale)}
              />
            ))
          : null}
      </svg>
    ),
    [viewport, scale, ids.blur],
  )

  return (
    <>
      {/* 分层画（性能）：静的底与粒子、发光（低分辨率）、线框芯、在转的两个环各是一张 svg。
          指针一动只重画发光与芯；转圈只重画自己那一小张；高斯模糊在 1/GLOW_DOWNSCALE 的分辨率上算，糊的东西看不出差别。 */}
      {backdropLayer}
      <div aria-hidden="true" className="k-holo-stage k-hud-flicker">
        {scene ? (
          <svg
            className="k-holo-svg k-holo-glow"
            height={viewport.height / GLOW_DOWNSCALE}
            style={{ scale: GLOW_DOWNSCALE }}
            viewBox={`0 0 ${viewport.width} ${viewport.height}`}
            width={viewport.width / GLOW_DOWNSCALE}
          >
            <defs>
              <linearGradient id={ids.beam} x1="0" x2="0" y1="1" y2="0">
                <stop className="hd-beam-from" offset="0" />
                <stop className="hd-beam-to" offset="1" />
              </linearGradient>
              <filter id={ids.wide} height="160%" width="160%" x="-30%" y="-30%">
                <feGaussianBlur stdDeviation={Math.max(4, 14 * scale)} />
              </filter>
              <filter id={ids.soft} height="140%" width="140%" x="-20%" y="-20%">
                <feGaussianBlur stdDeviation={Math.max(1.2, 3 * scale)} />
              </filter>
              <g id={ids.core}>
                <Hologram curtainsId={ids.curtains} scene={scene} />
              </g>
            </defs>
            <path d={scene.beam} fill={`url(#${ids.beam})`} filter={`url(#${ids.wide})`} opacity={0.55} />
            <ellipse
              className="hd-fill"
              cx={scene.pad.x}
              cy={scene.pad.y}
              filter={`url(#${ids.soft})`}
              opacity={0.8}
              rx={scene.pad.rx}
              ry={scene.pad.ry}
            />
            <use filter={`url(#${ids.wide})`} href={`#${ids.core}`} opacity={0.7} />
            <use filter={`url(#${ids.soft})`} href={`#${ids.core}`} opacity={0.9} />
          </svg>
        ) : null}
        {scene ? (
          <svg className="k-holo-svg k-holo-core" height={viewport.height} width={viewport.width}>
            <path className="hd-stroke" d={scene.grid} strokeOpacity={0.07} strokeWidth={0.8} />
            <use className="hd-ghost" href={`#${ids.curtains}`} opacity={0.35} transform="translate(-2,0)" />
            <use data-slot="holo-depth-core" href={`#${ids.core}`} />
            {scene.axisLabels.map((label, i) => (
              <text key={i} className="hd-axis" textAnchor="end" x={label.x - 8} y={label.y + 4}>
                {formatSize(label.value)}
              </text>
            ))}
            {/* legacy：引线照 #371 原来的排法（每字 8px 估宽、往左翻仍从环右侧出），#373 要求外观不变。 */}
            <HudCalloutMark
              label={lastLabel}
              legacy
              part="static"
              scale={ring}
              width={viewport.width}
              x={scene.last.x}
              y={scene.last.y}
            />
            {scene.wallTip && wallLabel ? (
              <HudCalloutMark
                label={wallLabel}
                legacy
                part="static"
                ring={false}
                variant="accent"
                width={viewport.width}
                x={scene.wallTip.x}
                y={scene.wallTip.y}
              />
            ) : null}
          </svg>
        ) : null}
        {scene ? (
          <svg className="k-holo-svg k-holo-anim" height={viewport.height} width={viewport.width}>
            <HudRingsMark geometry={{ rings: scene.rings, ticks: scene.ticks, spin: scene.spinRing }} part="spin" />
            <HudCalloutMark
              label={lastLabel}
              part="spin"
              scale={ring}
              width={viewport.width}
              x={scene.last.x}
              y={scene.last.y}
            />
          </svg>
        ) : null}
      </div>
      {particleLayer}

      <HudScan />

      <div className="k-holo-title">
        <strong>{labels.title}</strong>
        {labels.note || labels.simBadge ? (
          <span>
            {labels.simBadge ? <b>● {labels.simBadge}</b> : null} {labels.note}
          </span>
        ) : null}
      </div>

      {book.empty ? (
        <p className="k-holo-empty" data-slot="holo-depth-empty" role="status">
          {labels.empty}
        </p>
      ) : (
        <>
          {feed && feed.length > 0 ? (
            <HoloCard depth="far" place="top-right" rows={feed} skew={-6} title={labels.feed ?? ''} />
          ) : null}
          <HoloCard
            depth="mid"
            place="top-left"
            rows={rows.book}
            skew={4}
            title={symbol ? `${labels.book} · ${symbol}` : labels.book}
          />
          <HoloCard depth="mid" place="bottom-right" rows={rows.depth} skew={-4} title={labels.depth} />
          <HoloCard depth="near" place="bottom-left" rows={rows.tape} skew={10} title={labels.tape} />
        </>
      )}
    </>
  )
}

export const HoloDepth = ({
  snapshots,
  levels,
  walls = NO_WALLS,
  feed,
  symbol,
  labels,
  tone = 'cyan',
  backdrop,
  formatPrice = defaultPrice,
  formatSize = defaultSize,
  className,
}: HoloDepthProps) => {
  const rootRef = useRef<HTMLElement>(null)

  // 尺寸跟随容器：只在真正变了时 setState。
  const [viewport, setViewport] = useState<HoloViewport>({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const width = Math.round(el.clientWidth)
      const height = Math.round(el.clientHeight)
      setViewport((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // 空态与否只看数据，不随相机变（HoloBody 里同一份 prepareBook 也记住了）。
  const empty = useMemo(() => prepareBook(snapshots, levels).empty, [snapshots, levels])

  return (
    <HudStage
      ref={rootRef}
      aria-label={labels.title}
      as="section"
      className={cn('k-holo', className)}
      data-empty={empty ?? undefined}
      data-slot="holo-depth"
      tone={tone}
    >
      <HoloBody
        backdrop={backdrop}
        feed={feed}
        formatPrice={formatPrice}
        formatSize={formatSize}
        labels={labels}
        levels={levels}
        snapshots={snapshots}
        symbol={symbol}
        tone={tone}
        viewport={viewport}
        walls={walls}
      />
    </HudStage>
  )
}
