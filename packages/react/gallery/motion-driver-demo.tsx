// SPDX-License-Identifier: MIT
// 「基础 · 时长与动效 · 动效驱动层」的演示（#409）：anime（RansomNote）、dotLottie（LottieAnimation）同挂在一个时钟上，定格 / 下一帧 / 继续一次对它们都生效。
// 四家同轨（#413）：anime、GSAP、motion 各推一个点，同一个 settle 令牌、同一段位移，审核时间轴下三个点应当始终重合在同一列。
import lottieWasm from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url'
import { animate as motionAnimate } from 'motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { settle } from '../src/lib/motion.ts'
import { animeAnimate } from '../src/lib/motion-driver/anime.ts'
import { motionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines, freezeMotion, resumeMotion, stepMotion } from '../src/lib/motion-driver/control.ts'
import { gsapTo } from '../src/lib/motion-driver/gsap.ts'
import { setLottieWasmUrl } from '../src/lib/motion-driver/lottie.ts'
import { toAnime, toGsap } from '../src/lib/motion-driver/tokens.ts'
import { Button, RansomNote } from '../src/index'
import { LottieAnimation } from '../src/labs/index'
import { LOTTIE_SQUARE } from './lottie-square'
import { ReviewRegion, useReviewEnabled } from './MotionReview'

setLottieWasmUrl(lottieWasm)

/** 四家同轨的位移（px）。 */
export const TRACK_PX = 120

function EngineTracks() {
  const anime = useRef<HTMLSpanElement>(null)
  const gsap = useRef<HTMLSpanElement>(null)
  const motion = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    connectAllEngines()
    const a = animeAnimate([anime.current!], { translateX: TRACK_PX, ...toAnime('settle') })
    const g = gsapTo([gsap.current!], { x: TRACK_PX, ...toGsap('settle') })
    const m = motionAnimate(motion.current!, { x: TRACK_PX }, settle)
    return () => {
      a.stop()
      g.stop()
      m.stop()
    }
  }, [])
  const track = (name: string, ref: React.RefObject<HTMLSpanElement | null>) => (
    <div className="gal-track" data-engine={name}>
      <span className="gal-track-name">{name}</span>
      <span className="gal-track-rail">
        <span className="gal-track-dot" data-track-dot={name} ref={ref} />
      </span>
    </div>
  )
  return (
    <div className="gal-tracks" data-testid="engine-tracks">
      {track('anime', anime)}
      {track('GSAP', gsap)}
      {track('motion', motion)}
    </div>
  )
}

export function MotionDriverDemo() {
  const [frozen, setFrozen] = useState(false)
  const [run, setRun] = useState(0)
  const [now, setNow] = useState(0)
  const reviewing = useReviewEnabled()
  useEffect(() => () => resumeMotion(), [])
  const freeze = () => {
    freezeMotion()
    setFrozen(true)
    setNow(motionClock().now())
  }
  const resume = () => {
    resumeMotion()
    setFrozen(false)
  }
  return (
    <div className="gal-stack" data-gallery-motion="motion-driver">
      <ReviewRegion>
        <div key={run} style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-6)' }}>
          <RansomNote animate="assemble" seed={7} text="No signal" />
          <div style={{ height: 64, width: 64 }}>
            <LottieAnimation data={LOTTIE_SQUARE} label="Square moving left to right" loop />
          </div>
          <EngineTracks />
        </div>
      </ReviewRegion>
      {reviewing ? (
        <span className="k-text-caption text-ink-3">审核时间轴开着：用页底的时间轴拖动、暂停、慢放，右下角逐帧。</span>
      ) : (
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Button onClick={() => setRun((n) => n + 1)} size="sm">
            重播
          </Button>
          {frozen ? (
            <>
              <Button
                onClick={() => {
                  stepMotion()
                  setNow(motionClock().now())
                }}
                size="sm"
              >
                下一帧（16ms）
              </Button>
              <Button onClick={resume} size="sm" variant="primary">
                继续
              </Button>
            </>
          ) : (
            <Button onClick={freeze} size="sm">
              定格
            </Button>
          )}
          <span className="k-text-caption self-center text-ink-3">
            时钟：{frozen ? `manual · ${Math.round(now)}ms` : 'raf'}
          </span>
        </div>
      )}
    </div>
  )
}
