// SPDX-License-Identifier: MIT
// 文档站「审核时间轴」（#413）：页头开关或 ?devtools=1 打开，GSDevTools 的时间轴接到统一时钟上（做法见 motion-review.ts）。
// 演示区包在 ReviewRegion 里，往回拖时换 key 重建。GSDevTools 按需加载，关着时文档站不引它。
import { Fragment, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { connectAllEngines } from '../src/lib/motion-driver/control.ts'
import { FRAME_MS } from '../src/lib/motion-driver/clock.ts'
import { drivenGsap } from '../src/lib/motion-driver/gsap.ts'
import { Button, Toggle } from '../src/index'
import { createReviewSession, type ReadyInfo, type ReviewSession } from './motion-review'

const listeners = new Set<() => void>()
const emit = () => {
  for (const listener of listeners) listener()
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

let enabled: boolean | undefined
let epoch = 0
let committed = 0

const readEnabled = () => (enabled ??= new URLSearchParams(location.search).get('devtools') === '1')

export function setReviewEnabled(next: boolean) {
  enabled = next
  const url = new URL(location.href)
  if (next) url.searchParams.set('devtools', '1')
  else url.searchParams.delete('devtools')
  history.replaceState(history.state, '', url)
  emit()
}

export const useReviewEnabled = () => useSyncExternalStore(subscribe, readEnabled, () => false)

/** 重建演示区：所有 ReviewRegion 换 key。 */
export function remountRegions() {
  epoch += 1
  emit()
}

/** 演示区：审核时往回拖会整块重建。 */
export function ReviewRegion({ children }: { children: ReactNode }) {
  const key = useSyncExternalStore(
    subscribe,
    () => epoch,
    () => 0,
  )
  useLayoutEffect(() => {
    committed = key
  }, [key])
  return (
    <Fragment key={key}>
      <span data-review-region hidden />
      {children}
    </Fragment>
  )
}

const painted = (canvas: HTMLCanvasElement) => {
  if (!canvas.width || !canvas.height) return false
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 3; i < data.length; i += 4) if (data[i]) return true
  return false
}

/** 重建后的新动画是不是都建好了：React 提交了、过了两帧、dotLottie 的画布画出了第一帧；最多等 2 秒。 */
export function regionsReady({ frames, elapsedMs }: ReadyInfo) {
  if (elapsedMs > 2000) return true
  const hasRegion = document.querySelector('[data-review-region]') !== null
  if (hasRegion && committed !== epoch) return false
  if (frames < 2) return false
  return [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-slot="lottie-animation"]')].every(painted)
}

/** 审核时间轴的长度（秒）：驱动层样板里最长的一段（RansomNote 飞入、dotLottie 一圈）都在 3 秒内。 */
export const REVIEW_S = 3

export type OpenedReview = {
  session: ReviewSession
  proxy: gsap.core.Timeline
  devtools: { kill(): void }
  close: () => void
}

/** 打开审核：载 GSDevTools、时钟进 manual、重建演示区、建代理与面板。autoPump 为假时不开帧循环（测试自己推 session.frame）。 */
export async function openReview({ autoPump = true } = {}): Promise<OpenedReview> {
  const { GSDevTools } = await import('gsap/GSDevTools')
  const { gsap } = drivenGsap()
  gsap.registerPlugin(GSDevTools)
  const clock = connectAllEngines()
  const proxy = gsap.timeline({ id: 'katana-review' })
  proxy.to({}, { duration: REVIEW_S })
  const session = createReviewSession({ clock, timeline: proxy, remount: remountRegions, ready: regionsReady })
  const devtools = GSDevTools.create({ animation: proxy, globalSync: false, id: 'katana-review', keyboard: false })
  let raf = 0
  let last = Number.NaN
  const loop = (stamp: number) => {
    const dt = Number.isNaN(last) ? FRAME_MS : Math.min(stamp - last, 100)
    last = stamp
    session.frame(dt)
    raf = requestAnimationFrame(loop)
  }
  if (autoPump) raf = requestAnimationFrame(loop)
  return {
    session,
    proxy,
    devtools,
    close() {
      cancelAnimationFrame(raf)
      devtools.kill()
      proxy.kill()
      session.dispose()
      remountRegions()
    },
  }
}

/** 各页在审核时间轴下能控到什么。 */
export function reviewNote(pageId: string): { reviewable: boolean; text: string } {
  if (pageId === 'duration')
    return {
      reviewable: true,
      text: '「动效驱动层」演示：anime、GSAP、motion、dotLottie 四家都跟这条时间轴，拖动、慢放、回拖都准。',
    }
  if (pageId === 'ransom-note')
    return { reviewable: true, text: 'RansomNote 经驱动层（anime）：拖动、慢放、回拖都准。' }
  if (pageId === 'scroll-reveal-paragraph')
    return {
      reviewable: true,
      text: 'ScrollRevealParagraph 经驱动层（GSAP ScrollTrigger），但亮度跟滚动位置走：时间轴不动它，滚预览框看。',
    }
  const fx = FX_REVIEW[pageId]
  if (fx) return fx
  return {
    reviewable: false,
    text: '此件未接驱动层：时间轴只管经驱动层的动画，这一页看到的动效不保证跟它对得上（CSS 动画不跟）。',
  }
}

const TICK = '按帧画、订统一时钟：拖动、慢放、回拖都准。'
const DESCRIBED = (engine: string) => `动效描述经驱动层（${engine}）解释执行：拖动、慢放、回拖都准。`
const MOTION = 'motion 走令牌曲线、跟统一时钟：拖动、慢放、回拖都准（要先触发一次）。'
const CSS_ONLY = 'CSS 过渡（时长曲线只用令牌）：时间轴不跟，这一页的动效以浏览器自己的时钟为准。'

/** 拓展 fx（#417）各页在时间轴下能控到什么。 */
const FX_REVIEW: Record<string, { reviewable: boolean; text: string }> = {
  'contour-field': { reviewable: true, text: `ContourField ${TICK}` },
  'chart-ground': { reviewable: true, text: `ChartGround ${TICK}` },
  'fluid-gradient': { reviewable: true, text: `FluidGradient ${TICK}` },
  'shockwave-ring': { reviewable: true, text: `ShockwaveRing ${TICK}` },
  'target-lock': { reviewable: true, text: `TargetLock ${TICK}` },
  'dot-reveal': { reviewable: true, text: `DotReveal ${TICK}` },
  'image-loading': { reviewable: true, text: `ImageLoading ${TICK}「到得快就直接淡入」那一下是 CSS，不跟。` },
  'pixel-grow': { reviewable: true, text: `PixelGrow ${DESCRIBED('anime')}每格的声音按墙上时间排，不跟。` },
  'geometric-title': { reviewable: true, text: `GeometricTitle ${DESCRIBED('anime')}` },
  'icon-motion-card': {
    reviewable: true,
    text: `IconMotionCard 的描边绘入${DESCRIBED('GSAP')}悬停与选中的颜色过渡是 CSS，不跟。`,
  },
  'message-bubble': { reviewable: true, text: `MessageBubble ${DESCRIBED('anime')}` },
  'slash-wipe': { reviewable: true, text: `SlashWipe ${MOTION}` },
  'depth-ring': { reviewable: true, text: `DepthRing ${MOTION}` },
  'book-card': { reviewable: true, text: `BookCard ${MOTION}` },
  'scroll-cards': { reviewable: true, text: 'ScrollCards 跟滚动位置走（滚动时间线）：时间轴不动它，滚预览框看。' },
  'segment-counter': { reviewable: false, text: `SegmentCounter 逐段切换是${CSS_ONLY}` },
  'card-exit': { reviewable: false, text: `CardExit 离场与收高是${CSS_ONLY}` },
  'tactile-press': { reviewable: false, text: `TactilePress 按下是${CSS_ONLY}` },
  'drag-ripple': { reviewable: false, text: `DragRipple 涟漪让位与落位是${CSS_ONLY}` },
  'continuous-corners': { reviewable: false, text: 'ContinuousCorners 是静态面，没有按时间走的动效。' },
  'liquid-glass': { reviewable: false, text: 'LiquidGlass 是静态面，没有按时间走的动效。' },
}

export function ReviewToggle() {
  const on = useReviewEnabled()
  return (
    <Toggle aria-label="审核时间轴" data-slot="review-toggle" onPressedChange={setReviewEnabled} pressed={on} size="sm">
      审核时间轴
    </Toggle>
  )
}

let queue: Promise<void> = Promise.resolve()

/** 打开时挂在页上：底部是 GSDevTools 的时间轴，右下是时钟读数、逐帧按钮与这一页能控到什么。 */
export function MotionReviewPanel({ pageId }: { pageId: string }) {
  const [review, setReview] = useState<OpenedReview>()
  const [view, setView] = useState({ t: 0, rate: 1, settling: true })
  useEffect(() => {
    let alive = true
    let opened: OpenedReview | undefined
    // 开与关排成一队：StrictMode 下开两次、换页时先关后开，旧会话关时把时钟切回 raf，不能落在新会话打开之后。
    queue = queue.then(async () => {
      if (!alive) return
      opened = await openReview()
      setReview(opened)
    })
    return () => {
      alive = false
      queue = queue.then(() => opened?.close())
    }
  }, [])
  useEffect(() => {
    if (!review) return
    const id = setInterval(() => {
      const { session } = review
      setView({ t: Math.round(session.cursor()), rate: session.rate(), settling: session.settling() })
    }, 100)
    return () => clearInterval(id)
  }, [review])
  const note = reviewNote(pageId)
  return (
    <aside aria-label="审核时间轴" className="gal-review" data-reviewable={note.reviewable}>
      <div className="gal-review-row">
        <b>审核时间轴</b>
        <span data-testid="review-readout">
          {view.settling ? '重建中…' : `t = ${view.t}ms`} · {view.rate}×
        </span>
      </div>
      <div className="gal-review-row">
        <Button disabled={!review} onClick={() => review?.session.stepBy(-FRAME_MS)} size="sm">
          上一帧
        </Button>
        <Button disabled={!review} onClick={() => review?.session.stepBy(FRAME_MS)} size="sm">
          下一帧
        </Button>
      </div>
      <p className="gal-review-note" role={note.reviewable ? undefined : 'status'}>
        {note.text}
      </p>
    </aside>
  )
}
